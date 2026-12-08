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
export const STEP_MOTION = Object.freeze({
  'lift-left': 'lift-left',
  'lift-right': 'lift-right',
  // Figma는 가만히 서 있는 정지 그림. 같은 모션이 없어 두 발을 땅에 둔 채 끄덕이는 nod를 씁니다 (팀장 결정).
  stand: 'nod',
});
