// S-09C 자전거 가짜 데이터 (숫자·문구는 Figma 하이파이 UI S-09-C-01 ~ 07 그대로)
// 화면은 이 파일을 직접 읽지 않고 api/cycling.js를 거칩니다. (AGENTS.md F9)
export const cyclingMock = {
  // 여행 길의 멈추는 곳 (지도 순서). 도장은 쉼터 3곳에서만 받습니다.
  // scenery: 이 쉼터로 가는 길이 시작될 때의 풍경 (지난 쉼터의 풍경)
  // enterScenery, enterAt: 페달 enterAt번째부터 바뀌는 풍경 (쉼터를 떠나 3번 밟으면 다음 풍경, 사용자 결정)
  // teaser: 도장 카드의 "다음: ○○ 쉼터 · (teaser)"
  stops: [
    { id: 'STOP-0', key: 'start', name: '출발' },
    {
      id: 'STOP-1',
      key: 'river',
      name: '강변 쉼터',
      stampName: '강변',
      scenery: 'river',
    },
    {
      id: 'STOP-2',
      key: 'blossom',
      name: '꽃길 쉼터',
      stampName: '꽃길',
      scenery: 'river',
      enterScenery: 'blossom',
      enterAt: 3,
      teaser: '벚꽃이 피어 있어요',
    },
    {
      id: 'STOP-3',
      key: 'sea',
      name: '바다 쉼터',
      stampName: '바다',
      scenery: 'blossom',
      enterScenery: 'sea',
      enterAt: 3,
      teaser: '등대가 보여요',
    },
    { id: 'STOP-4', key: 'goal', name: '도착' },
  ],
  // 쉼터 하나까지 밟는 페달 수 (Figma: 페달 9번 + 쉼터까지 11번 = 20)
  pedalsPerStop: 20,
  // 이만큼 페달이 없으면 "천천히 쉬어 가요"
  pauseAfterMs: 3000,
  // 오늘 날짜 (도장에 찍힘)
  today: '12.03',
  // 지난번에 밟은 페달 수 (결과 "지난번보다 페달 5번 더": 40 - 35)
  lastPedals: 35,
  // 지난번에 "여기서 쉬기"로 저장한 곳 (지도: 도장 1 / 3)
  checkpoint: {
    stampedStopIds: ['STOP-1'],
    stampDates: { 'STOP-1': '12.02' },
  },
  // 풍경별 아래 안내 카드 문구
  guides: {
    river: { title: '번갈아 쿵쿵', description: '왼발 · 오른발 내 속도로' },
    blossom: { title: '꽃길에 들어섰어요', description: '벚꽃이 피어 있어요' },
    sea: {
      title: '바닷바람 맞으며',
      description: '등대까지 {remain}번 남았어요',
    },
    paused: {
      title: '천천히 쉬어 가요',
      description: '다시 밟으면 이어서 가요',
    },
  },
  // 새 풍경에 들어설 때 잠깐 뜨는 알림 (꽃길은 Figma CS-03, 바닷길은 같은 형식으로 추가 — 사용자 결정)
  enterToast: { blossom: '꽃길에 들어섰어요!', sea: '바닷길에 들어섰어요!' },
  // 주소로 상태에 바로 들어왔을 때 보여 줄 예시 판 (Figma 프레임 숫자)
  // stamped: 받은 도장 / next: 가는 쉼터 / pedals: 이번 구간 페달 / todayPedals: 오늘 밟은 페달
  // todayFrom: 오늘 출발한 곳 / lastFoot: 마지막으로 디딘 발 (다음에 디딜 발이 강조됨)
  samples: {
    'ride-river': {
      stamped: ['STOP-1'],
      next: 2,
      pedals: 9,
      todayPedals: 9,
      todayFrom: 1,
      lastFoot: 'right',
    },
    'ride-blossom': {
      stamped: ['STOP-1'],
      next: 2,
      pedals: 15,
      todayPedals: 15,
      todayFrom: 1,
      lastFoot: 'left',
    },
    paused: {
      stamped: ['STOP-1'],
      next: 2,
      pedals: 15,
      todayPedals: 15,
      todayFrom: 1,
      lastFoot: 'left',
    },
    stamp: {
      stamped: ['STOP-1', 'STOP-2'],
      next: 3,
      pedals: 0,
      todayPedals: 20,
      todayFrom: 1,
      lastFoot: null,
    },
    'ride-sea': {
      stamped: ['STOP-1', 'STOP-2'],
      next: 3,
      pedals: 4,
      todayPedals: 24,
      todayFrom: 1,
      lastFoot: 'right',
    },
    result: {
      stamped: ['STOP-1', 'STOP-2'],
      next: 3,
      pedals: 0,
      todayPedals: 40,
      todayFrom: 1,
      lastFoot: null,
    },
  },
};
