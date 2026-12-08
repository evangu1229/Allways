// 화면에서 데이터를 읽을 때는 이 파일에서 함수를 가져옵니다. mocks/를 직접 import하지 않습니다. (AGENTS.md F9)
// 예: import { getTodayWalk } from '../../api/index.js';
export {
  getAnalysisProgress,
  getTodayWalk,
  getWeekWalks,
} from './walk.js';
export { getDeviceStatus, getInsolePairing } from './device.js';
export { getMyWalkPrepareChecks, getMyWalkSummary } from './myWalk.js';
export { getNavBadges } from './nav.js';
