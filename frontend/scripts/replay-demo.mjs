// 데모 CSV 재생: 걸음 판정(브라우저 코드 그대로) → 1분 묶음 → POST /sync
//
// 쓰는 법 (frontend 폴더에서):
//   node scripts/replay-demo.mjs --dir <CSV 폴더> [--participant P00] [--api http://localhost:8000] [--dry]
//   --dry: 서버로 보내지 않고 판정 결과와 대시보드 걸음표 비교만 출력
//
// - 폴더 안의 <이름>_frames.csv · _events.csv · _steps.csv를 한 연결(세션)로 봅니다.
// - frames를 50Hz로 솎아 판정기에 넣습니다 (D-41 측정 속도). 원시값은 서버로 보내지 않습니다 (REQ-07.2).
// - _steps.csv(대시보드 판정)는 비교용 정답지로만 씁니다.
// - 세션 번호·이벤트 번호는 파일 이름에서 만들어서, 다시 돌려도 서버에 두 번 저장되지 않습니다.
// - CSV의 gap · reconnect 이벤트는 판정기가 측정값에서 다시 만들므로 쓰지 않습니다.
// - 보정 기록이 비어 있는 세션은 같은 참여자의 직전 보정값을 씁니다 (앱이 마지막 보정을 기억하는 것과 같음).
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const dir = opt('dir');
const participant = opt('participant', 'P00');
const api = opt('api', 'http://localhost:8000');
const dry = args.includes('--dry');
const hz = Number(opt('hz', 0)) || null; // 점검용: 판정 속도를 바꿔 볼 때 (기본 config.json)
if (!dir) {
  console.error('사용법: node scripts/replay-demo.mjs --dir <CSV 폴더> [--participant P00] [--api URL] [--dry]');
  process.exit(2);
}

// api/ 모듈은 import.meta.env(Vite)를 쓰므로 Vite로 불러옵니다.
process.env.VITE_API_BASE_URL = dry ? '' : api;
process.env.VITE_PARTICIPANT_ID = participant;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { createServer } = await import('vite');
const vite = await createServer({ root, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom' });
const load = (p) => vite.ssrLoadModule(p);
const { createStepDetector, rulesFromConfig } = await load('/src/sensor/stepDetector.js');
const { parseCsv, readEvents, readFrames } = await load('/src/sensor/demoReplay.js');
const { buildSyncBatches, sendSyncBatch } = await load('/src/api/sync.js');
const config = JSON.parse(await readFile(path.resolve(root, '../config/config.json'), 'utf8'));

async function uuidFromName(name) {
  const hash = new Uint8Array(await crypto.subtle.digest('SHA-1', new TextEncoder().encode(`allways-demo:${name}`)));
  hash[6] = (hash[6] & 0x0f) | 0x50; // 버전 5 형식
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const h = [...hash.slice(0, 16)].map((b) => b.toString(16).padStart(2, '0')).join('');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20, 32)}`;
}

// 판정 결과 ↔ 대시보드 걸음표 비교 (닿은 시각 ±50ms 안에서 가장 가까운 것끼리)
function compare(detected, reference) {
  const out = {};
  for (const side of ['left', 'right']) {
    const ref = reference.filter((r) => r.side === (side === 'left' ? 'L' : 'R'));
    const det = detected.filter((d) => d.side === side);
    const used = new Set();
    const pairs = [];
    for (const r of ref) {
      const t = Number(r.t_contact_ms);
      let best = -1;
      let bestD = 50;
      det.forEach((d, i) => {
        const dd = Math.abs(d.contactAtMs - t);
        if (!used.has(i) && dd <= bestD) [best, bestD] = [i, dd];
      });
      if (best >= 0) {
        used.add(best);
        pairs.push([r, det[best]]);
      }
    }
    const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    const bothValid = pairs.filter(([r, d]) => r.valid === '1' && d.valid);
    out[side] = {
      dashboard_steps: ref.length,
      detected_steps: det.length,
      matched: pairs.length,
      dashboard_valid: ref.filter((r) => r.valid === '1').length,
      detected_valid: det.filter((d) => d.valid).length,
      valid_agree_pct: pairs.length ? +((100 * pairs.filter(([r, d]) => (r.valid === '1') === d.valid).length) / pairs.length).toFixed(1) : null,
      contact_diff_ms: +mean(pairs.map(([r, d]) => Math.abs(d.contactAtMs - Number(r.t_contact_ms)))).toFixed(1),
      stance_diff_ms: +mean(bothValid.map(([r, d]) => Math.abs(d.stanceSec - Number(r.stance_s)) * 1000)).toFixed(1),
      strike_agree_pct: bothValid.length ? +((100 * bothValid.filter(([r, d]) => r.strike_type === d.strikeType).length) / bothValid.length).toFixed(1) : null,
      stance_mean_sec: { dashboard: +mean(ref.filter((r) => r.valid === '1').map((r) => Number(r.stance_s))).toFixed(3), detected: +mean(det.filter((d) => d.valid).map((d) => d.stanceSec)).toFixed(3) },
    };
  }
  return out;
}

const files = (await readdir(dir)).filter((f) => f.endsWith('_frames.csv')).sort();
let lastCalibration = null;
const report = [];
for (const framesFile of files) {
  const name = framesFile.replace(/_frames\.csv$/, '');
  const read = async (suffix) => parseCsv(await readFile(path.join(dir, `${name}_${suffix}.csv`), 'utf8').catch(() => ''));
  const parsed = readEvents(await read('events'));
  const { meta, calibration } = parsed;
  // 끊김(gap · reconnect)은 판정기가 측정값에서 다시 찾으므로 CSV 것은 빼서 두 번 남지 않게 합니다.
  const fromDetector = new Set(['gap', 'reconnect']);
  const csvEvents = parsed.events.filter((e) => !fromDetector.has(e.type));
  const skipped = [...parsed.skipped, ...parsed.events.filter((e) => fromDetector.has(e.type)).map((e) => `${e.type}(판정기가 다시 만듦)`)];
  const reference = await read('steps');
  const { sourceHz, samples } = readFrames(await read('frames'), hz ?? config.sensor.sample_rate_hz);
  const cal = calibration ?? lastCalibration;
  if (!cal) throw new Error(`${name}: 보정값이 없습니다`);
  const calibrationSource = calibration ? '이 세션' : '직전 세션';
  lastCalibration = cal;

  const startedAt = meta.recordedAt;
  const steps = [];
  const detectorEvents = [];
  let nowMs = 0; // 판정기가 걸음을 내보낸 시각 (1분 묶음을 나눌 때 씀)
  const detector = createStepDetector({
    startedAt,
    calibration: cal,
    rDivider: meta.rDivider.length === 3 ? meta.rDivider : config.sensor.r_divider,
    rules: { ...rulesFromConfig(config), ...(hz ? { sampleRateHz: hz } : {}) },
    onStep: (step) => steps.push({ ...step, emittedAtMs: nowMs }),
    onEvent: (event) => detectorEvents.push({ ...event, emittedAtMs: nowMs }),
  });
  for (const s of samples) {
    nowMs = s.tMs;
    detector.push(s.side, s);
  }
  const endMs = nowMs;
  detector.end();

  const sessionId = await uuidFromName(`${participant}/${name}/session`);
  const allEvents = [];
  for (const [i, e] of [...csvEvents.map((e) => ({ ...e, emittedAtMs: e.tMs })), ...detectorEvents].entries()) {
    allEvents.push({
      eventId: await uuidFromName(`${participant}/${name}/event/${i}/${e.type}/${e.tMs}`),
      occurredAt: new Date(Date.parse(startedAt) + e.tMs).toISOString(),
      tMs: Math.round(e.tMs),
      type: e.type,
      detail: e.detail,
      note: e.note,
      emittedAtMs: e.emittedAtMs,
    });
  }

  // 1분마다 그때까지 나온 것을 묶음으로 (D-43 A), 마지막은 동기화 버튼 (D-42 A)
  const minutes = Math.floor(endMs / 60000) + 1;
  const session = {
    sessionId,
    startedAt,
    fwVersion: meta.fwVersion,
    packetFormat: meta.packetFormat,
    sampleRateHz: hz ?? config.sensor.sample_rate_hz,
    rDivider: meta.rDivider,
  };
  const strip = ({ emittedAtMs: _emittedAtMs, ...rest }) => rest;
  const batches = [];
  for (let m = 0; m < minutes; m += 1) {
    const last = m === minutes - 1;
    const inMinute = (x) => (last ? x.emittedAtMs >= m * 60000 : x.emittedAtMs >= m * 60000 && x.emittedAtMs < (m + 1) * 60000);
    batches.push(
      ...buildSyncBatches({
        session: last ? { ...session, endedAt: new Date(Date.parse(startedAt) + endMs).toISOString() } : session,
        steps: steps.filter(inMinute).map(strip),
        events: allEvents.filter(inMinute).map(strip),
        trigger: last ? 'sync-button' : 'auto',
      }),
    );
  }

  const sent = [];
  if (!dry) {
    for (const b of batches) {
      const r = await sendSyncBatch(b);
      sent.push({ trigger: b.trigger, steps: b.steps.length, events: b.events.length, saved: [r.stepsSaved, r.eventsSaved], skipped: [r.stepsSkipped, r.eventsSkipped], duplicate: r.duplicate });
    }
    const again = await sendSyncBatch(batches[0]); // 같은 묶음 다시 보내기 → 서버가 거름
    sent.push({ resend_first_batch: true, duplicate: again.duplicate });
  }

  report.push({
    session: name,
    session_id: sessionId,
    sample_rate: `${sourceHz}Hz → ${hz ?? config.sensor.sample_rate_hz}Hz`,
    samples_used: samples.length,
    calibration: calibrationSource,
    detected: { steps: steps.length, valid: steps.filter((s) => s.valid).length, gap_events: detectorEvents.length },
    strike_types: steps.filter((s) => s.valid).reduce((a, s) => ({ ...a, [s.strikeType]: (a[s.strikeType] ?? 0) + 1 }), {}),
    pressure_levels_heel: steps.filter((s) => s.valid).reduce((a, s) => ({ ...a, [s.pressureHeel]: (a[s.pressureHeel] ?? 0) + 1 }), {}),
    pressure_levels_inner: steps.filter((s) => s.valid).reduce((a, s) => ({ ...a, [s.pressureForefootInner]: (a[s.pressureForefootInner] ?? 0) + 1 }), {}),
    events_from_csv: csvEvents.length,
    events_skipped: skipped,
    vs_dashboard: compare(steps, reference),
    batches: batches.map((b) => `${b.trigger}:${b.steps.length}걸음/${b.events.length}이벤트`),
    sent: dry ? '보내지 않음 (--dry)' : sent,
  });
}
console.log(JSON.stringify(report, null, 2));
await vite.close();
