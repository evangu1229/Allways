import { calibrationOverview } from '../mocks/calibration.js';
import { respond } from './respond.js';

/**
 * 센서 보정 안내의 단계 요약 (S-02 첫 화면 "보정 단계" 카드)
 * @returns {Promise<import('./types.js').CalibrationOverviewRow[]>}
 */
export function getCalibrationOverview() {
  return respond(calibrationOverview);
}
