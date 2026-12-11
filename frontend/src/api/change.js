import { changeOverview, compareDays } from '../mocks/change.js';
import { respond } from './respond.js';
import { isServerMode, participantPath, request } from './server.js';
import { areWalkRecordsCleared, getTodayWalk } from './walk.js';

// ---------------------------------------------------------------- 서버 모드 (API-14~16)
// 서버가 비교·문장을 만들고(REQ-05.3, REQ-07.1 검사), 여기서는 이름만 camelCase로 바꿉니다.
// 아래 상태는 서버 값으로 보여 줍니다. 그 밖의 ?state=(S-04b, S-04e-1, S-04e-2)는 Figma 확인용이라 가짜 데이터.
const SERVER_STATES = new Set(['default', 'S-04a', 'S-04d']);

function toOverview(body) {
  if (body.kind === 'empty') return { kind: 'empty', requiredSteps: body.required_steps };
  const out = {
    kind: body.kind,
    compareDay: body.compare_day,
    compareDate: body.compare_date,
    metrics: body.metrics,
  };
  if (body.progress) {
    out.progress = {
      leftSteps: body.progress.left_steps,
      rightSteps: body.progress.right_steps,
      requiredSteps: body.progress.required_steps,
    };
  }
  if (body.changes) {
    out.changes = body.changes.map((c) => ({
      id: c.id,
      summary: c.summary,
      detail: c.detail,
      barMax: c.bar_max,
      before: c.before,
      after: c.after,
    }));
  }
  if (body.next_step) out.nextStep = body.next_step;
  return out;
}

function toCompareDay(day) {
  return {
    date: day.date,
    label: day.label,
    comparable: day.comparable,
    steps: day.steps,
    walkMinutes: day.walk_minutes,
  };
}

function toDetail(body) {
  const contact = (side) => ({
    leftSec: side.left_sec,
    rightSec: side.right_sec,
    asymmetryPercent: side.asymmetry_percent,
  });
  const rhythm = (side) => ({ averageSec: side.average_sec, variationPercent: side.variation_percent });
  const amount = (side) => ({ steps: side.steps, walkMinutes: side.walk_minutes });
  return {
    kind: 'detail',
    before: body.before,
    after: body.after,
    headline: body.headline,
    contactTime: {
      status: body.contact_time.status,
      description: body.contact_time.description,
      before: contact(body.contact_time.before),
      after: contact(body.contact_time.after),
    },
    rhythm: {
      status: body.rhythm.status,
      description: body.rhythm.description,
      before: rhythm(body.rhythm.before),
      after: rhythm(body.rhythm.after),
    },
    firstContact: {
      status: body.first_contact.status,
      before: { heelPercent: body.first_contact.before.heel_percent },
      after: { heelPercent: body.first_contact.after.heel_percent },
    },
    cadence: {
      status: body.cadence.status,
      before: { stepsPerMinute: body.cadence.before.steps_per_minute },
      after: { stepsPerMinute: body.cadence.after.steps_per_minute },
    },
    amount: { before: amount(body.amount.before), after: amount(body.amount.after) },
  };
}

// 비교할 수 있는 이전 날. 기기 화면에서 [내 기록 지우기]를 하면 하나도 없습니다.
function comparableDays() {
  if (areWalkRecordsCleared()) return [];
  return [...compareDays.days, ...compareDays.olderDays].filter(
    (day) => day.comparable,
  );
}

/**
 * S-04 변화 화면 데이터
 * 변화 탭 첫 화면(default)은 비교할 수 있는 이전 날이 없으면 바로 S-04b(비교할 날 없음)를 돌려줍니다.
 * 걸음 모으는 중(collecting)은 [날짜 바꾸기]로 고른 날(compareDate)로 비교하는 날 이름을 바꿉니다.
 * @param {string} state 화면 상태 (?state= 값)
 * @param {string} [compareDate] 고른 비교할 날 (YYYY-MM-DD)
 * @returns {Promise<import('./types.js').ChangeOverview | import('./types.js').ChangeDetail | import('./types.js').ChangeEmpty | null>} 아직 만들지 않은 상태면 null
 */
export async function getChangeOverview(state, compareDate) {
  if (isServerMode() && SERVER_STATES.has(state)) {
    const query = compareDate ? `?compare_date=${compareDate}` : '';
    return toOverview(await request(participantPath(`/change${query}`)));
  }
  if (state === 'default' && comparableDays().length === 0) {
    return respond(changeOverview['S-04b']);
  }
  const data = changeOverview[state] ?? null;
  const day =
    data?.kind === 'collecting' &&
    comparableDays().find((item) => item.date === compareDate);
  if (!day) return respond(data);
  // "어제 · 12월 3일(목)" → 어제 / 12월 3일(목), "12월 2일(수)" → 12월 2일 / 12월 2일(수)
  const [first, rest] = day.label.split(' · ');
  const [, month, date] = day.date.split('-').map(Number);
  return respond({
    ...data,
    compareDay: rest ? first : `${month}월 ${date}일`,
    compareDate: rest ?? first,
  });
}

// 받침이 있으면 '과', 없으면 '와'. 예: "11월 30일과", "어제와"
function withAnd(word) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  return `${word}${code >= 0 && code < 11172 && code % 28 === 0 ? '와' : '과'}`;
}

function toDetailDayName(day, todayDate) {
  if (day.date === todayDate) {
    return { date: day.date, title: day.label, name: '오늘', short: '오늘' };
  }
  const [, month, date] = day.date.split('-').map(Number);
  return {
    date: day.date,
    title: day.label,
    name: `${month}월 ${date}일`,
    short: `${month}. ${date}`,
  };
}

/**
 * S-04c 세부 분석: 이전·이후 날짜를 고른 결과
 * @param {string} [beforeDate] 이전 날 (YYYY-MM-DD). 없으면 기본값(11월 30일)
 * @param {string} [afterDate] 이후 날 (YYYY-MM-DD). 없으면 오늘
 * @returns {Promise<import('./types.js').ChangeDetail>}
 */
export async function getChangeDetail(beforeDate, afterDate) {
  if (isServerMode()) {
    const query = new URLSearchParams({
      ...(beforeDate ? { before: beforeDate } : {}),
      ...(afterDate ? { after: afterDate } : {}),
    });
    return toDetail(await request(participantPath(`/change/detail?${query}`)));
  }
  const base = changeOverview['S-04c'];
  const { today } = compareDays;
  const all = [today, ...compareDays.days, ...compareDays.olderDays];
  const find = (date) => all.find((day) => day.date === date && day.comparable);
  const beforeDay = find(beforeDate);
  const afterDay = find(afterDate);

  const before = beforeDay
    ? toDetailDayName(beforeDay, today.date)
    : base.before;
  const after = afterDay ? toDetailDayName(afterDay, today.date) : base.after;
  const amountOf = (day, fallback) =>
    day ? { steps: day.steps, walkMinutes: day.walkMinutes } : fallback;

  return respond({
    ...base,
    before,
    after,
    headline: `${withAnd(before.name)} 두 발을 디딘 시간이 달라졌어요.`,
    amount: {
      before: amountOf(beforeDay, base.amount.before),
      after: amountOf(afterDay, base.amount.after),
    },
  });
}

/**
 * S-04d 비교할 날 선택 시트의 날짜 목록
 * @param {{ includeToday?: boolean }} [options] includeToday: 맨 위에 오늘도 넣기 (S-04c [이후] 칸)
 * @returns {Promise<import('./types.js').CompareDayList>}
 */
export async function getCompareDays({ includeToday = false } = {}) {
  if (isServerMode()) {
    const days = (await request(participantPath('/change/days'))).map(toCompareDay);
    const list = [...days];
    if (includeToday) {
      const today = await getTodayWalk();
      const date = today?.date ?? new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Seoul' });
      const [, month, day] = date.split('-').map(Number);
      list.unshift({
        date,
        label: `오늘 · ${month}월 ${day}일`,
        comparable: Boolean(today),
        steps: today?.steps ?? null,
        walkMinutes: today?.walkMinutes ?? null,
      });
    }
    const first = days.find((d) => d.comparable) ?? days[0];
    const [, month] = (first?.date ?? list[0]?.date ?? '2000-01-01').split('-').map(Number);
    return { monthLabel: `${month}월`, selectedDate: first?.date ?? null, days: list };
  }
  const { monthLabel, selectedDate, today } = compareDays;
  const days = areWalkRecordsCleared() ? [] : compareDays.days;
  return respond({
    monthLabel,
    selectedDate,
    days: includeToday ? [today, ...days] : days,
  });
}

/**
 * [이전 날 더 보기]: 지금 목록보다 이전 날
 * @param {string} beforeDate 지금 목록의 가장 이른 날 (YYYY-MM-DD)
 * @returns {Promise<import('./types.js').CompareDay[]>} 더 없으면 빈 배열
 */
export async function getOlderCompareDays(beforeDate) {
  if (isServerMode()) {
    return (await request(participantPath(`/change/days?before=${beforeDate}`))).map(toCompareDay);
  }
  return respond(compareDays.olderDays.filter((day) => day.date < beforeDate));
}
