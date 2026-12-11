import { respond } from './respond.js';
import { outingDefault } from '../mocks/outing.js';
import { isServerMode } from './server.js';
import { getTodayWalk } from './walk.js';

// S-06 귀가 연결. 가전(ThinQ)·알림 문구는 목업입니다 (실제 가전 제어 없음, PRD MVP 범위).
// 서버 모드에서는 오늘 걸음 수·걸은 시간·분당 걸음과 걸음 변화 문장만 서버 값으로 바꿉니다.
// 서버 요청이 실패하면 오류를 던집니다. 화면의 오류 처리는 S-06 담당이 정합니다.
export async function getOuting() {
  if (!isServerMode()) return respond(outingDefault);
  const today = await getTodayWalk();
  // 오늘 기록이 없으면 0으로 둡니다 (가짜 걸음 수를 실제처럼 보이지 않게)
  const gaitChange = today ? today.observation.note : '오늘 걸음 기록이 아직 없어요.';
  return {
    ...structuredClone(outingDefault),
    steps: today?.steps ?? 0,
    walkMinutes: today?.walkMinutes ?? 0,
    stepsPerMinute: today?.stepsPerMinute ?? 0,
    care: { ...outingDefault.care, gaitChange },
    arrival: { ...outingDefault.arrival, gaitChange },
  };
}
