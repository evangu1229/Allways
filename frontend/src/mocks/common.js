// 여러 화면이 함께 쓰는 가짜 데이터 (공통 · 누구나 수정, AGENTS.md F4)
// 화면에서 직접 import하지 않습니다. api/device.js, api/nav.js를 통해 읽습니다. (AGENTS.md F9)

/** @type {import('../api/types.js').DeviceStatus} */
export const deviceStatus = {
  // Figma S-03 상단 바 "Insole Indicator": 양발 켜짐
  connection: 'both',
  // Figma S-03 "지금 발이 닿는 모습 · 시연": 왼발 땅에 닿음, 오른발 들려 있음
  footContact: { left: true, right: false },
};

/** @type {import('../api/types.js').NavBadges} */
export const navBadges = {
  // Figma "Bottom Nav · 걸음": 변화 탭 배지 2
  change: 2,
};
