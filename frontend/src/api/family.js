import { familyShare } from '../mocks/family.js';
import { respond } from './respond.js';

// 저장하기를 눌러도 다시 불러올 때 같은 값이 나오도록, 이 화면을 연 동안만 기억합니다.
let savedSettings = { ...familyShare.settings };

// 한국 날짜 기준, 7일 전부터 오늘까지(양끝 포함 8칸).
export function getFamilyDateRange(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Seoul', year: 'numeric', month: 'numeric', day: 'numeric',
  }).formatToParts(now);
  const value = (type) => Number(parts.find((part) => part.type === type).value);
  const today = Date.UTC(value('year'), value('month') - 1, value('day'));
  const dates = Array.from({ length: 8 }, (_, index) => new Date(today + (index - 7) * 86400000));
  const format = (date) => `${date.getUTCMonth() + 1}월 ${date.getUTCDate()}일`;
  const names = ['일', '월', '화', '수', '목', '금', '토'];
  return {
    weekLabel: `${format(dates[0])} ~ ${format(dates.at(-1))}`,
    dayLabels: dates.map((date) => names[date.getUTCDay()]),
    dayDates: dates.map((date) => date.toISOString().slice(0, 10)),
  };
}

/**
 * S-10a 가족과 나누기: 나눌 내용 설정과 가족에게 보이는 한 주 요약
 * @returns {Promise<import('./types.js').FamilyShare>}
 */
export function getFamilyShare() {
  return respond({ settings: savedSettings, week: { ...familyShare.week, ...getFamilyDateRange() } });
}

/**
 * 가족에게 나눌 내용을 저장합니다.
 * @param {import('./types.js').FamilyShareSettings} settings
 * @returns {Promise<import('./types.js').FamilyShareSettings>}
 */
export function saveFamilyShareSettings(settings) {
  savedSettings = { ...settings };
  return respond(savedSettings);
}
