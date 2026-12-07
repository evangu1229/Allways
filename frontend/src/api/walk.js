import { todayWalk, weekWalks } from '../mocks/walk.js';
import { respond } from './respond.js';

/**
 * 오늘의 걸음 기록
 * @returns {Promise<import('./types.js').WalkRecord>}
 */
export function getTodayWalk() {
  return respond(todayWalk);
}

/**
 * 이번 주(월~일) 요일별 걸은 날
 * @returns {Promise<import('./types.js').WeekDay[]>}
 */
export function getWeekWalks() {
  return respond(weekWalks);
}
