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
});
