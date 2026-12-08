// S-02 동작 단계의 순서와 이음이 모션 (Figma 하이파이 UI STEP01~06)
// 순서는 화면 흐름이라 화면 쪽에 둡니다. 단계 글자는 api/getCalibrationSteps()에서 받습니다.
export const STEP_ORDER = Object.freeze([
  'lift-left',
  'lift-right',
  'stand',
  'tiptoe',
  'heel',
  'outer-edge',
]);

// 단계별 이음이 모션 (Figma "이음이 GIF · 10_왼발_들어_올리기" 등)
// 발 들기는 S-12와 같게 마주 보고 따라 하도록 거울처럼 씁니다:
// 왼발 화면에 "11 오른발 들어 올리기", 오른발 화면에 "10 왼발 들어 올리기" (팀장 결정)
export const STEP_MOTION = Object.freeze({
  'lift-left': 'lift-right',
  'lift-right': 'lift-left',
  // Figma는 가만히 서 있는 정지 그림. 같은 모션이 없어 두 발을 땅에 둔 채 끄덕이는 nod를 씁니다 (팀장 결정).
  stand: 'nod',
  tiptoe: 'tiptoe',
  heel: 'heel-stand',
  'outer-edge': 'outer-edge-stand',
});

// 센서 반응 확인 단계 (STEP04~06). 나머지는 자세 유지 단계입니다.
export const CHECK_STEPS = Object.freeze(['tiptoe', 'heel', 'outer-edge']);

// 확인 단계의 깔창 그림 상태 (InsoleMap의 state 값. Figma "Insole C-4 · 앞발" 등)
export const STEP_INSOLE = Object.freeze({
  tiptoe: 'forefoot',
  heel: 'heel',
  'outer-edge': 'outer',
});

// 다음 단계 state. 마지막 단계(STEP06) 다음은 보정 완료입니다 (Figma 프로토타입: STEP06 → ST01).
export function nextStateOf(stepId) {
  const index = STEP_ORDER.indexOf(stepId);
  return STEP_ORDER[index + 1] ?? 'done';
}
