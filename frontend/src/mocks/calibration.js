// S-02 센서 보정 화면의 가짜 데이터
// 화면에서 직접 import하지 않습니다. api/calibration.js를 통해 읽습니다. (AGENTS.md F9)

/** @type {import('../api/types.js').CalibrationOverviewRow[]} */
export const calibrationOverview = [
  // Figma "S-02 · 센서 보정" › "보정 단계" 카드
  { title: '1. 양발을 차례로 들기', detail: '각 3초' },
  { title: '2. 두 발로 서기', detail: '3초' },
  { title: '3. 센서 반응 확인', detail: '까치발 · 뒤꿈치 · 바깥쪽' },
];
