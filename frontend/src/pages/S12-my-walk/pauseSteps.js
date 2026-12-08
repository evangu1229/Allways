// S-12-6 연결 끊김: 끊긴 단계 → 위쪽 단계 막대, 이어서 할 곳(그 단계의 처음)
export const PAUSE_STEPS = {
  prepare: { step: 1, name: '준비', resume: 'prepare' },
  lift: { step: 2, name: '발 들기', resume: 'lift' },
  'lift-right': { step: 2, name: '발 들기', resume: 'lift' },
  tiptoe: { step: 3, name: '두 발 서기', resume: 'tiptoe' },
  heel: { step: 3, name: '두 발 서기', resume: 'tiptoe' },
  outer: { step: 3, name: '두 발 서기', resume: 'tiptoe' },
  walk: { step: 4, name: '걷기', resume: 'walk' },
};
