import { prepareChecks, summary } from '../mocks/myWalk.js';
import { respond } from './respond.js';

/**
 * S-12-1 준비: 시작 전에 확인하는 항목 (양발 연결, 센서)
 * @returns {Promise<import('./types.js').MyWalkPrepareCheck[]>}
 */
export function getMyWalkPrepareChecks() {
  return respond(prepareChecks);
}

/**
 * S-12-5 완료: 만들어진 내 걸음 요약
 * @returns {Promise<import('./types.js').MyWalkSummary>}
 */
export function getMyWalkSummary() {
  return respond(summary);
}
