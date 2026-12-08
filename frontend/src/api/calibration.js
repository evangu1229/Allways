import {
  calibrationOverview,
  calibrationResult,
  calibrationSteps,
} from '../mocks/calibration.js';
import { respond } from './respond.js';

/**
 * 센서 보정 안내의 단계 요약 (S-02 첫 화면 "보정 단계" 카드)
 * @returns {Promise<import('./types.js').CalibrationOverviewRow[]>}
 */
export function getCalibrationOverview() {
  return respond(calibrationOverview);
}

/**
 * 센서 보정 결과 (S-02-ST01 보정 완료 카드)
 * @returns {Promise<import('./types.js').CalibrationResult>}
 */
export function getCalibrationResult() {
  return respond(calibrationResult);
}

/**
 * 센서 보정 동작 단계 (S-02-STEP01~06). 순서대로 돌려줍니다.
 * @returns {Promise<import('./types.js').CalibrationStep[]>}
 */
export function getCalibrationSteps() {
  return respond(calibrationSteps);
}
