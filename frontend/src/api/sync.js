// 걸음·이벤트 업로드 (API-07, D-42 A · D-43 A · D-06 A)
// 1) buildSyncBatches()로 묶음을 만들고 (상한을 넘으면 나눔, batchId를 이때 정함)
// 2) 묶음마다 sendSyncBatch()를 부릅니다. 실패하면 같은 묶음을 그대로 다시 보내면 됩니다.
//    batchId가 같으면 서버가 두 번 저장하지 않습니다.
// 보통은 이 두 함수를 직접 부르지 않고 api/syncQueue.js(1분 큐, 실패 시 다시 보내기)를 씁니다.
// 블루투스 수집 코드가 아직 없어 큐에 넣는 화면은 없습니다.
import { respond } from './respond.js';
import { isServerMode, participantPath, request } from './server.js';

// 서버 상한과 같아야 합니다 (backend MAX_STEPS_PER_BATCH · MAX_EVENTS_PER_BATCH)
export const MAX_STEPS_PER_BATCH = 1000;
export const MAX_EVENTS_PER_BATCH = 200;

function chunk(list, size) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

/**
 * 보낼 걸음·이벤트를 상한에 맞춰 묶음으로 나눕니다.
 * @param {{ session: import('./types.js').SyncSession, steps?: import('./types.js').StepRecord[], events?: import('./types.js').WalkEvent[], trigger?: 'auto'|'sync-button', disconnectedSec?: number }} input
 * @returns {import('./types.js').SyncBatch[]} 보낼 것이 없으면 빈 배열
 */
export function buildSyncBatches({ session, steps = [], events = [], trigger = 'auto', disconnectedSec }) {
  const stepChunks = chunk(steps, MAX_STEPS_PER_BATCH);
  const eventChunks = chunk(events, MAX_EVENTS_PER_BATCH);
  const count = Math.max(stepChunks.length, eventChunks.length);
  return Array.from({ length: count }, (_, i) => ({
    batchId: crypto.randomUUID(),
    trigger,
    session,
    steps: stepChunks[i] ?? [],
    events: eventChunks[i] ?? [],
    // 끊긴 시간은 첫 묶음에만 적습니다 (진단용)
    disconnectedSec: i === 0 ? disconnectedSec : undefined,
  }));
}

// 묶음이 덮는 시간 범위 (가장 이른 기록 ~ 가장 늦은 기록)
function coveredRange(batch) {
  const times = [
    ...batch.steps.map((step) => step.contactAt),
    ...batch.events.map((event) => event.occurredAt),
  ].sort((a, b) => Date.parse(a) - Date.parse(b));
  return { from: times[0] ?? null, to: times.at(-1) ?? null };
}

function toServerBatch(batch) {
  const { session } = batch;
  const range = coveredRange(batch);
  return {
    batch_id: batch.batchId,
    trigger: batch.trigger,
    session: {
      session_id: session.sessionId,
      calibration_id: session.calibrationId ?? null,
      fw_version: session.fwVersion ?? null,
      dashboard_version: session.dashboardVersion ?? null,
      packet_format: session.packetFormat ?? null,
      sample_rate_hz: session.sampleRateHz ?? 50,
      r_divider: session.rDivider ?? null,
      started_at: session.startedAt,
      ended_at: session.endedAt ?? null,
    },
    covered_from: range.from,
    covered_to: range.to,
    disconnected_sec: batch.disconnectedSec ?? null,
    steps: batch.steps.map((step) => ({
      side: step.side,
      step_no: step.stepNo,
      contact_at: step.contactAt,
      contact_at_ms: step.contactAtMs,
      stance_sec: step.stanceSec ?? null,
      swing_sec: step.swingSec ?? null,
      cycle_sec: step.cycleSec ?? null,
      strike_type: step.strikeType ?? null,
      inner_outer_ratio: step.innerOuterRatio ?? null,
      impact_peak_g: step.impactPeakG ?? null,
      pressure_forefoot_inner: step.pressureForefootInner ?? null,
      pressure_forefoot_outer: step.pressureForefootOuter ?? null,
      pressure_heel: step.pressureHeel ?? null,
      valid: step.valid,
      label: step.label ?? null,
      detector: step.detector ?? 'rule',
    })),
    events: batch.events.map((event) => ({
      event_id: event.eventId,
      occurred_at: event.occurredAt,
      t_ms: event.tMs ?? null,
      type: event.type,
      detail: event.detail ?? null,
      note: event.note ?? null,
    })),
  };
}

/**
 * 묶음 하나를 서버에 보냅니다. 실패하면 오류를 던집니다. 같은 묶음을 다시 보내도 안전합니다.
 * 서버가 없는 목업 모드에서는 저장하지 않고 받은 개수만 돌려줍니다.
 * @param {import('./types.js').SyncBatch} batch
 * @returns {Promise<import('./types.js').SyncResult>}
 */
export async function sendSyncBatch(batch) {
  if (!isServerMode()) {
    return respond({
      batchId: batch.batchId,
      duplicate: false,
      stepsSaved: batch.steps.length,
      stepsSkipped: 0,
      eventsSaved: batch.events.length,
      eventsSkipped: 0,
    });
  }
  const body = await request(participantPath('/sync'), {
    method: 'POST',
    body: toServerBatch(batch),
  });
  return {
    batchId: body.batch_id,
    duplicate: body.duplicate,
    stepsSaved: body.steps_saved,
    stepsSkipped: body.steps_skipped,
    eventsSaved: body.events_saved,
    eventsSkipped: body.events_skipped,
  };
}
