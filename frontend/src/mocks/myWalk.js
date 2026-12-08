// S-12 내 걸음 만들기 가짜 데이터

/** @type {import('../api/types.js').MyWalkPrepareCheck[]} */
export const prepareChecks = [
  // Figma 프로토타입 "S-12-1 준비" 확인 카드
  { id: 'left', label: '왼발 연결', resultText: '연결됨' },
  { id: 'right', label: '오른발 연결', resultText: '연결됨' },
  { id: 'sensor', label: '센서 ①②③', resultText: '양발 모두 정상' },
];

/** @type {import('../api/types.js').MyWalkSummary} */
export const summary = {
  // Figma 하이파이 UI "S-12-5 완료" 요약 3줄
  stepsPerMinute: 104,
  contactBalanceText: '비슷해요',
  stepIntervalText: '고르게 이어져요',
};
