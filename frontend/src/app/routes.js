// 화면 경로 상수 (AGENTS.md F5)
// 다른 화면으로 이동할 때는 주소 문자열 대신 이 상수를 사용합니다.
export const ROUTES = Object.freeze({
  WALK: '/walk',
  SUMMARY: '/walk/summary',
  MY_WALK: '/my-walk',
  CALIBRATION: '/calibration',
  CHANGE: '/change',
  GAME: '/game',
  GAME_DRUM: '/game/drum',
  GAME_FISHING: '/game/fishing',
  GAME_CYCLING: '/game/cycling',
  DEVICE: '/device',
  FAMILY: '/family',
  OUTING: '/outing',
  // 개발 확인용 (실제 화면 아님): 공통 컴포넌트 모음
  DEV_COMPONENTS: '/dev/components',
});

// 하단 탭이 보이는 화면 (AGENTS.md F5 표의 "하단 탭" 칸). 나머지 화면에서는 숨깁니다.
export const ROUTES_WITH_BOTTOM_NAV = Object.freeze([
  ROUTES.WALK,
  ROUTES.SUMMARY,
  ROUTES.CHANGE,
  ROUTES.GAME,
  // 낚시: Figma S-09-F 프레임에 모두 하단 탭이 있어 추가 (2026-12-08 결정, F5 표와 다름 — 팀장 확인 요청)
  ROUTES.GAME_FISHING,
  ROUTES.DEVICE,
]);
