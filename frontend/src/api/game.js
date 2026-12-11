import { gameChoices } from '../mocks/game.js';
import { getLastDrumHits } from './drum.js';
import { getFishingGame } from './fishing.js';
import { getCyclingGame } from './cycling.js';
import { respond } from './respond.js';
import { isServerMode, participantPath, request } from './server.js';

/** @returns {Promise<import('./types.js').GameChoice[]>} */
export async function getGameChoices() {
  const [fishing, cycling] = await Promise.all([getFishingGame(), getCyclingGame()]);
  const lastHits = getLastDrumHits();
  const fishIds = new Set(fishing.fish.map((fish) => fish.id));
  const collectionCount = new Set(fishing.foundFishIds.filter((id) => fishIds.has(id))).size;
  const stampIds = new Set(cycling.stops.filter((stop) => stop.stampName).map((stop) => stop.id));
  const stampCount = new Set(cycling.checkpoint.stampedStopIds.filter((id) => stampIds.has(id))).size;
  return gameChoices.map((game) => {
    if (game.id === 'drum') return { ...game, lastHits, record: `지난 기록 ${lastHits}회` };
    if (game.id === 'fishing') return { ...game, collectionCount, collectionTotal: fishIds.size, record: `도감 ${collectionCount} / ${fishIds.size}` };
    return { ...game, stampCount, stampTotal: stampIds.size, record: `도장 ${stampCount} / ${stampIds.size}` };
  });
}

/**
 * 게임 한 판 저장 (API-12). 결과 화면까지 간 판만 부릅니다 (D-25 A).
 * 같은 gameResultId로 다시 보내도 두 번 저장되지 않습니다. 목업 모드에서는 저장하지 않습니다.
 * sessionId를 넣으려면 그 연결의 걸음이 먼저 업로드되어 있어야 합니다 (아니면 422).
 * character·latencyMs·detail은 아직 정해지지 않은 항목입니다 [확인 필요].
 * @param {{ gameResultId?: string, game: 'drum'|'fishing'|'cycling', endedAt?: string, sessionId?: string, seatedCalibrationId?: string, character?: string, latencyMs?: number, successCount?: number, attemptCount?: number, drumMaxBpm?: number, drumMeanOffsetMs?: number, fishingLongestHoldSec?: number, detail?: object }} input
 * @returns {Promise<{ gameResultId: string, duplicate: boolean }>}
 */
export async function saveGameResult(input) {
  const gameResultId = input.gameResultId ?? crypto.randomUUID();
  if (!isServerMode()) return respond({ gameResultId, duplicate: false });
  const body = await request(participantPath('/game-results'), {
    method: 'POST',
    body: {
      game_result_id: gameResultId,
      game: input.game,
      session_id: input.sessionId ?? null,
      seated_calibration_id: input.seatedCalibrationId ?? null,
      character: input.character ?? null,
      latency_ms: input.latencyMs ?? null,
      success_count: input.successCount ?? null,
      attempt_count: input.attemptCount ?? null,
      drum_max_bpm: input.drumMaxBpm ?? null,
      drum_mean_offset_ms: input.drumMeanOffsetMs ?? null,
      fishing_longest_hold_sec: input.fishingLongestHoldSec ?? null,
      detail: input.detail ?? null,
      ended_at: input.endedAt ?? new Date().toISOString(),
    },
  });
  return { gameResultId: body.id, duplicate: body.duplicate };
}

/**
 * 게임 결과 최근 것부터 (API-13). 목업 모드면 빈 배열
 * @param {{ game?: 'drum'|'fishing'|'cycling', limit?: number }} [options]
 */
export async function getGameResults({ game, limit = 10 } = {}) {
  if (!isServerMode()) return respond([]);
  const query = new URLSearchParams({ limit: String(limit), ...(game ? { game } : {}) });
  const rows = await request(participantPath(`/game-results?${query}`));
  return rows.map((row) => ({
    gameResultId: row.game_result_id,
    game: row.game,
    sessionId: row.session_id,
    seatedCalibrationId: row.seated_calibration_id,
    character: row.character,
    latencyMs: row.latency_ms,
    successCount: row.success_count,
    attemptCount: row.attempt_count,
    drumMaxBpm: row.drum_max_bpm,
    drumMeanOffsetMs: row.drum_mean_offset_ms,
    fishingLongestHoldSec: row.fishing_longest_hold_sec,
    detail: row.detail,
    endedAt: row.ended_at,
  }));
}
