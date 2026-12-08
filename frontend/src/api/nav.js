import { navBadges } from '../mocks/common.js';
import { respond } from './respond.js';

/**
 * 하단 탭 배지 숫자
 * @returns {Promise<import('./types.js').NavBadges>}
 */
export function getNavBadges() {
  return respond(navBadges);
}
