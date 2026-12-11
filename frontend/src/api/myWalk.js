import { prepareChecks, summary } from '../mocks/myWalk.js';
import { getDashboardConfig } from './config.js';
import { respond } from './respond.js';
import { isServerMode, participantPath, request } from './server.js';
import { flushSyncQueue } from './syncQueue.js';

/**
 * S-12-1 준비: 시작 전에 확인하는 항목 (양발 연결, 센서)
 * @returns {Promise<import('./types.js').MyWalkPrepareCheck[]>}
 */
export function getMyWalkPrepareChecks() {
  return respond(prepareChecks);
}

// my_walks 한 행(snake_case) → camelCase
function toMyWalk(row) {
  return {
    myWalkId: row.my_walk_id,
    calibrationId: row.calibration_id,
    name: row.name,
    stanceLeftSecMean: row.stance_left_sec_mean,
    stanceLeftSecSd: row.stance_left_sec_sd,
    stanceRightSecMean: row.stance_right_sec_mean,
    stanceRightSecSd: row.stance_right_sec_sd,
    contactAsymmetryPercentMean: row.contact_asymmetry_percent_mean,
    contactAsymmetryPercentSd: row.contact_asymmetry_percent_sd,
    stepIntervalVariationPercent: row.step_interval_variation_percent,
    stepsPerMinuteMean: row.steps_per_minute_mean,
    stepsPerMinuteSd: row.steps_per_minute_sd,
    heelStrikePercent: row.heel_strike_percent,
    forefootStrikePercent: row.forefoot_strike_percent,
    unclearStrikePercent: row.unclear_strike_percent,
    stepsUsedLeft: row.steps_used_left,
    stepsUsedRight: row.steps_used_right,
    shoeNote: row.shoe_note,
    createdAt: row.created_at,
  };
}

/**
 * 가장 최근 내 걸음 (API-11). 없거나 목업 모드면 null
 */
export async function getCurrentMyWalk() {
  if (!isServerMode()) return respond(null);
  const row = await request(participantPath('/my-walks/current'));
  return row && toMyWalk(row);
}

/**
 * 내 걸음 만들기 (API-10, S-12-5). 걸은 걸음을 먼저 업로드(flushSyncQueue)한 뒤 서버가 통계를 계산합니다.
 * 걸음이 모자라면(발마다 config.json my_walk.steps_per_side) 서버가 422로 거절해 오류를 던집니다.
 * @param {{ myWalkId?: string, sessionId: string, walkedFrom?: string, walkedTo?: string, calibrationId?: string, name?: string, shoeNote?: string }} input
 */
export async function saveMyWalk(input) {
  const myWalkId = input.myWalkId ?? crypto.randomUUID();
  if (!isServerMode()) return respond({ myWalkId, duplicate: false, myWalk: null });
  const flushed = await flushSyncQueue();
  if (flushed.pending > 0) throw new Error('걸음을 아직 다 보내지 못했습니다. 인터넷 연결을 확인해 주세요.');
  const body = await request(participantPath('/my-walks'), {
    method: 'POST',
    body: {
      my_walk_id: myWalkId,
      session_id: input.sessionId,
      walked_from: input.walkedFrom ?? null,
      walked_to: input.walkedTo ?? null,
      calibration_id: input.calibrationId ?? null,
      name: input.name ?? '내 걸음',
      shoe_note: input.shoeNote ?? null,
    },
  });
  return { myWalkId: body.id, duplicate: body.duplicate, myWalk: toMyWalk(body.my_walk) };
}

/**
 * S-12-5 완료: 만들어진 내 걸음 요약
 * 서버 모드에서 저장된 내 걸음이 있으면 그 값으로, 없으면(블루투스 수집 전) 가짜 데이터로 보여 줍니다.
 * @returns {Promise<import('./types.js').MyWalkSummary>}
 */
export async function getMyWalkSummary() {
  const walk = isServerMode() ? await getCurrentMyWalk() : null;
  if (!walk) return respond(summary);
  const config = await getDashboardConfig();
  const minAsym = config.change.observation_asymmetry_min;
  const asym = walk.contactAsymmetryPercentMean ?? 0;
  let contactBalanceText = '비슷해요';
  if (Math.abs(asym) >= minAsym) contactBalanceText = asym > 0 ? '왼발이 조금 더 길어요' : '오른발이 조금 더 길어요';
  const variation = walk.stepIntervalVariationPercent;
  return {
    stepsPerMinute: Math.round(walk.stepsPerMinuteMean ?? 0),
    contactBalanceText,
    // "고르게" 같은 판단을 할 기준값이 아직 없어 숫자로 보여 줍니다 [확인 필요]
    stepIntervalText: variation == null ? '기록이 모자라요' : `간격 변동 ${Math.round(variation)}%`,
  };
}
