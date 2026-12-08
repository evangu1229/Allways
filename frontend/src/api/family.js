import { familyShare } from '../mocks/family.js';
import { respond } from './respond.js';

// 저장하기를 눌러도 다시 불러올 때 같은 값이 나오도록, 이 화면을 연 동안만 기억합니다.
let savedSettings = { ...familyShare.settings };

/**
 * S-10a 가족과 나누기: 나눌 내용 설정과 가족에게 보이는 한 주 요약
 * @returns {Promise<import('./types.js').FamilyShare>}
 */
export function getFamilyShare() {
  return respond({ settings: savedSettings, week: familyShare.week });
}

/**
 * 가족에게 나눌 내용을 저장합니다.
 * @param {import('./types.js').FamilyShareSettings} settings
 * @returns {Promise<import('./types.js').FamilyShareSettings>}
 */
export function saveFamilyShareSettings(settings) {
  savedSettings = { ...settings };
  return respond(savedSettings);
}
