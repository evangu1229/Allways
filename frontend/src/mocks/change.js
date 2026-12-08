// S-04 변화 화면의 Figma 하이파이 UI 시연 데이터. 화면 상태(?state=)별로 나눕니다.
// default = S-04a 변화 안내 · 첫 화면(위쪽 요약), S-04a = 변화 안내 전체. 같은 데이터를 씁니다.
const compare = { compareDay: '어제', compareDate: '12월 3일(목)' };

const changedDay = {
  kind: 'changed',
  ...compare,
  changes: [
    {
      id: 'contact-time',
      summary: '어제보다 왼발로 디디는 시간이 더 길어졌어요.',
      detail: '두 발을 디딘 시간 · 좌우 차이',
      barMax: 15,
      before: { value: 3, label: '차이 3%' },
      after: { value: 9, label: '차이 9%' },
    },
    {
      id: 'cadence',
      summary: '어제보다 천천히 걷고 있어요.',
      detail: '분당 걸음 수',
      barMax: 144,
      before: { value: 108, label: '108걸음' },
      after: { value: 96, label: '96걸음' },
    },
  ],
  metrics: [
    { id: 'rhythm', title: '걸음의 리듬', status: 'similar' },
    { id: 'first-contact', title: '먼저 닿는 곳', status: 'similar' },
  ],
  nextStep: '오늘은 평소 걷는 길로 천천히 걸어 보세요.',
};

// S-04c 세부 분석 (P1): 두 날의 지표를 자세히 견줍니다. Figma 값 그대로입니다.
// 이전·이후 날짜를 바꾸면 날짜 이름과 걸은 양만 그 날 값으로 바뀝니다 (api/change.js getChangeDetail).
// 나머지 지표는 Figma에 11월 30일·오늘 값만 있어 그대로 둡니다.
const detailDay = {
  kind: 'detail',
  before: {
    date: '2026-11-30',
    title: '11월 30일(월)',
    name: '11월 30일',
    short: '11. 30',
  },
  after: {
    date: '2026-12-04',
    title: '오늘 · 12월 4일',
    name: '오늘',
    short: '오늘',
  },
  headline: '11월 30일과 두 발을 디딘 시간이 달라졌어요.',
  contactTime: {
    status: 'changed',
    description: '그날은 왼발을 더 오래 디뎠고, 오늘은 두 발이 비슷해요.',
    before: { leftSec: 0.66, rightSec: 0.6, asymmetryPercent: 9 },
    after: { leftSec: 0.61, rightSec: 0.63, asymmetryPercent: 3 },
  },
  rhythm: {
    status: 'changed',
    description: '걸음 사이의 시간 간격을 두 날의 물결로 겹쳐 봐요.',
    before: { averageSec: 0.56, variationPercent: 5 },
    after: { averageSec: 0.64, variationPercent: 6 },
  },
  firstContact: {
    status: 'similar',
    before: { heelPercent: 74 },
    after: { heelPercent: 72 },
  },
  cadence: {
    status: 'similar',
    before: { stepsPerMinute: 104 },
    after: { stepsPerMinute: 108 },
  },
  amount: {
    before: { steps: 3870, walkMinutes: 36 },
    after: { steps: 4532, walkMinutes: 42 },
  },
};

export const changeOverview = {
  default: changedDay,
  // S-04b 비교할 날 없음. 비교할 수 있는 날이 하나도 없으면 default 대신 이 화면이 나옵니다 (api/change.js)
  'S-04b': { kind: 'empty', requiredSteps: 40 },
  'S-04c': detailDay,
  'S-04a': changedDay,
  // S-04d는 S-04a 첫 화면 위에 시트를 띄웁니다
  'S-04d': changedDay,
  'S-04e-1': {
    kind: 'similar',
    ...compare,
    metrics: [
      { id: 'contact-time', title: '두 발을 디딘 시간', status: 'similar' },
      { id: 'rhythm', title: '걸음의 리듬', status: 'similar' },
      { id: 'cadence', title: '분당 걸음 수', status: 'similar' },
      { id: 'first-contact', title: '먼저 닿는 곳', status: 'similar' },
    ],
  },
  'S-04e-2': {
    kind: 'collecting',
    ...compare,
    progress: { leftSteps: 22, rightSteps: 20, requiredSteps: 40 },
    metrics: [
      { id: 'contact-time', title: '두 발을 디딘 시간', status: 'collecting' },
      { id: 'rhythm', title: '걸음의 리듬', status: 'collecting' },
      { id: 'cadence', title: '분당 걸음 수', status: 'collecting' },
      { id: 'first-contact', title: '먼저 닿는 곳', status: 'collecting' },
    ],
  },
};

// S-04d 비교할 날 선택 시트의 날짜 목록 (Figma 값 그대로). 최근 날부터.
export const compareDays = {
  monthLabel: '12월',
  selectedDate: '2026-12-03',
  // S-04c [이후] 칸에서 고를 수 있는 오늘 (S-04c Figma 값)
  today: {
    date: '2026-12-04',
    label: '오늘 · 12월 4일',
    comparable: true,
    steps: 4532,
    walkMinutes: 42,
  },
  days: [
    {
      date: '2026-12-03',
      label: '어제 · 12월 3일(목)',
      comparable: true,
      steps: 4210,
      walkMinutes: 38,
    },
    {
      date: '2026-12-02',
      label: '12월 2일(수)',
      comparable: true,
      steps: 5104,
      walkMinutes: 47,
    },
    {
      date: '2026-12-01',
      label: '12월 1일(화)',
      comparable: false,
      steps: null,
      walkMinutes: null,
    },
    {
      date: '2026-11-30',
      label: '11월 30일(월)',
      comparable: true,
      steps: 3870,
      walkMinutes: 36,
    },
  ],
  // [이전 날 더 보기]로 더 불러올 날. Figma에 값이 없어 비워 둡니다.
  olderDays: [],
};
