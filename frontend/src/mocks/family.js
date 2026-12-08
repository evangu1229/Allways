// S-10 가족 화면의 Figma 하이파이 UI 시연 데이터. 실제 가족 연결·전송은 하지 않습니다.
export const familyShare = {
  settings: {
    shareSteps: true,
    shareWalkDays: true,
    shareDifferentDays: false,
  },
  week: {
    weeklySteps: 32410,
    walkDays: 5,
    differentDays: 2,
    weekLabel: '11월 30일 ~ 12월 6일',
    // 7일 전부터 오늘까지의 8칸 시연 값. 실제 걸음 집계는 연동 전입니다.
    walkedByDay: [false, true, true, false, true, true, true, false],
  },
};
