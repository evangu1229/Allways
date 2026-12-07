// S-03 오늘의 걸음 가짜 데이터 (Figma 하이파이 UI "S-03 · 오늘의 걸음"의 숫자·문장 그대로)
// 화면에서 직접 import하지 않습니다. api/walk.js를 통해 읽습니다. (AGENTS.md F9)
// 날짜만 Figma 값(12월 3일) 대신 앱을 연 날을 기준으로 계산합니다.

/** @typedef {import('../api/types.js').WalkRecord} WalkRecord */
/** @typedef {import('../api/types.js').WeekDay} WeekDay */

// Date → 'YYYY-MM-DD' (그 지역의 날짜)
function toDateString(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(date, days) {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

// Figma에서 비교 기준일은 기록한 날의 5일 전입니다 (12월 3일 ↔ 11월 28일).
const BASELINE_DAYS_BEFORE = 5;

/** @type {WalkRecord} */
export const todayWalk = {
  date: toDateString(today),
  comparison: {
    message: '오늘은 평소 이맘때보다 많이 걸었어요',
    baselineDate: toDateString(addDays(today, -BASELINE_DAYS_BEFORE)),
  },
  walkMinutes: 42,
  steps: 4532,
  stepsPerMinute: 108,
  // 00–02, 02–04, … 22–24시. 합계 42분 (Figma "Activity Timeline · 시연 예시")
  minutesByTwoHours: [0, 0, 0, 4, 8, 0, 12, 0, 0, 10, 8, 0],
  contactTime: {
    leftSec: 0.61,
    rightSec: 0.63,
    averageSec: 0.62,
    asymmetryPercent: 3,
  },
  heelStrikePercent: 74,
  stepIntervalVariationPercent: 6,
  pressure: {
    left: { forefootInner: 3, forefootOuter: 2, heel: 5 },
    right: { forefootInner: 4, forefootOuter: 1, heel: 5 },
  },
  observation: {
    title: '오른발을 조금 더 오래 디뎠어요.',
    note: '평소와 다른지는 기록을 더 모아야 알 수 있어요.',
  },
  // Figma 상단 바 "방금 전"이 되도록 20초 전으로 둡니다.
  lastRecordedAt: new Date(now.getTime() - 20 * 1000).toISOString(),
};

// 요일별 걸은 날 (월~일). Figma 요일 줄: 월·화·목·금 걸음, 수·토·일 아직.
// 오늘보다 앞선 날은 이 표를 따르고, 오늘은 걸은 날, 오늘 뒤의 날은 아직 안 온 날(false)입니다.
const WALKED_BY_WEEKDAY = [true, true, false, true, true, false, false];

/** @type {WeekDay[]} */
export const weekWalks = (() => {
  const todayIndex = (today.getDay() + 6) % 7; // 월=0 … 일=6
  const monday = addDays(today, -todayIndex);
  return WALKED_BY_WEEKDAY.map((walked, i) => ({
    date: toDateString(addDays(monday, i)),
    walked: i < todayIndex ? walked : i === todayIndex,
    isToday: i === todayIndex,
  }));
})();
