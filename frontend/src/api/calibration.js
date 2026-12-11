import {
  calibrationOverview,
  calibrationResult,
  calibrationSteps,
} from '../mocks/calibration.js';
import { respond } from './respond.js';
import { isServerMode, participantPath, request } from './server.js';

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

/**
 * 보정 1회 저장 (API-08). 블루투스 수집 코드가 보정을 마치면 부릅니다.
 * 받은 calibrationId를 연결(SyncSession.calibrationId)·내 걸음·게임 결과에 붙입니다.
 * 같은 calibrationId로 다시 보내도 두 번 저장되지 않습니다. 목업 모드에서는 저장하지 않습니다.
 * @param {{ calibrationId?: string, posture: 'standing'|'seated', context: 'calibration'|'my-walk'|'game', checksPassed?: Record<string, boolean>, calibratedAt?: string, values: { side: 'left'|'right', channel: 'p1_inner'|'p2_outer'|'p3_heel', unloadedRaw?: number, loadedRaw?: number }[] }} input
 * @returns {Promise<{ calibrationId: string, duplicate: boolean }>}
 */
export async function saveCalibration(input) {
  const calibrationId = input.calibrationId ?? crypto.randomUUID();
  if (!isServerMode()) return respond({ calibrationId, duplicate: false });
  const body = await request(participantPath('/calibrations'), {
    method: 'POST',
    body: {
      calibration_id: calibrationId,
      posture: input.posture,
      context: input.context,
      checks_passed: input.checksPassed ?? null,
      calibrated_at: input.calibratedAt ?? new Date().toISOString(),
      values: input.values.map((v) => ({
        side: v.side,
        channel: v.channel,
        unloaded_raw: v.unloadedRaw ?? null,
        loaded_raw: v.loadedRaw ?? null,
      })),
    },
  });
  return { calibrationId: body.id, duplicate: body.duplicate };
}

/**
 * 가장 최근 보정 (API-09). 없거나 목업 모드면 null
 * @param {'standing'|'seated'} [posture]
 */
export async function getLatestCalibration(posture = 'standing') {
  if (!isServerMode()) return respond(null);
  const row = await request(participantPath(`/calibrations/latest?posture=${posture}`));
  if (!row) return null;
  return {
    calibrationId: row.calibration_id,
    posture: row.posture,
    context: row.context,
    checksPassed: row.checks_passed,
    calibratedAt: row.calibrated_at,
    values: row.values.map((v) => ({
      side: v.side,
      channel: v.channel,
      unloadedRaw: v.unloaded_raw,
      loadedRaw: v.loaded_raw,
    })),
  };
}
