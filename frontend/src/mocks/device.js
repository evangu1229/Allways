// S-01 기기 화면 가짜 데이터

/** @type {import('../api/types.js').InsolePairing} */
export const insolePairing = {
  // Figma "S-01c-1 연결 전": 왼발은 연결됨, 오른발은 찾는 중
  insoles: [
    { side: 'left', deviceName: 'INSOLE-L', status: 'connected' },
    { side: 'right', deviceName: 'INSOLE-R', status: 'searching' },
  ],
};
