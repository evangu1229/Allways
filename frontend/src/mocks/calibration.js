// S-02 센서 보정 화면의 가짜 데이터
// 화면에서 직접 import하지 않습니다. api/calibration.js를 통해 읽습니다. (AGENTS.md F9)

/** @type {import('../api/types.js').CalibrationOverviewRow[]} */
export const calibrationOverview = [
  // Figma "S-02 · 센서 보정" › "보정 단계" 카드. 번호는 화면이 동그라미로 붙입니다 (S-12 구성).
  { title: '양발을 차례로 들기', detail: '각 3초' },
  { title: '두 발로 서기', detail: '3초' },
  { title: '센서 반응 확인', detail: '까치발 · 뒤꿈치 · 바깥쪽' },
];

/** @type {import('../api/types.js').CalibrationResult} */
export const calibrationResult = {
  // Figma "S-02-ST01 · 보정 완료" › "완료" 카드
  checkedAreas: '앞발·뒤꿈치·바깥쪽',
  statusLabel: '확인 완료',
};

/** @type {import('../api/types.js').CalibrationStep[]} */
export const calibrationSteps = [
  // Figma "S-02-STEP01 · 왼발 들기". 제목은 S-12 "발 들기 · 왼발" 문구 (팀장 결정)
  {
    id: 'lift-left',
    title: '의자나 벽을 잡고 왼발을 살짝 들어 주세요',
    instruction: '왼발을 살짝 들어 주세요.',
    holdSec: 3,
    nextLabel: '다음: 오른발 들기',
  },
  // Figma "S-02-STEP02 · 오른발 들기". 제목은 S-12 "발 들기 · 오른발" 문구
  {
    id: 'lift-right',
    title: '의자나 벽을 잡고 오른발을 살짝 들어 주세요',
    instruction: '오른발을 살짝 들어 주세요.',
    holdSec: 3,
    nextLabel: '다음: 두 발 서기',
  },
  // Figma "S-02-STEP03 · 두 발 서기". S-12에는 없는 단계라 제목을 발 들기와 같은 말투로 맞춤
  {
    id: 'stand',
    title: '의자나 벽을 잡고 두 발로 편하게 서 주세요',
    instruction: '두 발로 편하게 서 주세요.',
    holdSec: 3,
    nextLabel: '다음: 까치발로 서기',
  },
  // Figma "S-02-STEP04 · 까치발 확인". 제목·안내는 S-12 "두 발 서기 · 확인 동작 1/3" 문구 (팀장 결정)
  {
    id: 'tiptoe',
    title: '까치발로 서 주세요',
    instruction: '의자나 벽을 잡고 뒤꿈치를 살짝 들어요',
    holdSec: 3,
    nextLabel: '다음: 뒤꿈치로 서기',
  },
  // Figma "S-02-STEP05 · 뒤꿈치 확인" (버튼 띄어쓰기는 다른 단계와 맞춤: "다음:발" → "다음: 발")
  // 제목·안내는 S-12 "확인 동작 2/3" 문구
  {
    id: 'heel',
    title: '뒤꿈치로 서 주세요',
    instruction: '의자나 벽을 잡고 발 앞쪽을 살짝 들어요',
    holdSec: 3,
    nextLabel: '다음: 발 바깥쪽으로 서기',
  },
  // Figma "S-02-STEP06 · 바깥쪽 확인". 마지막 단계라 버튼은 "보정 마치기" (팀장 결정,
  // Figma 버튼 글자는 STEP05와 같은 "다음:발 바깥쪽으로 서기"로 잘못 들어가 있음)
  // 제목·안내는 S-12 "확인 동작 3/3" 문구
  {
    id: 'outer-edge',
    title: '발 바깥쪽으로 서 주세요',
    instruction: '의자나 벽을 잡고 발 안쪽을 살짝 들어요',
    holdSec: 3,
    nextLabel: '보정 마치기',
  },
];
