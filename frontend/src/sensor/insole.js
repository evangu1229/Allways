// 깔창 연결 한 곳 (S-01 · S-02 · S-12가 같이 씀)
//
// 하는 일
// - 측정값 받기: 지금은 데모 재생만 있습니다 (frontend/.env.local의 VITE_SENSOR_SOURCE=demo).
//   블루투스 수집이 생기면 startDemo() 자리에 블루투스 입력을 붙이고 나머지는 그대로 씁니다.
// - 걸음 판정(stepDetector.js) → 1분마다 업로드 큐에 넣고 보내기 (D-43 A). 원시값은 서버로 보내지 않습니다 (REQ-07.2).
// - 보정 저장(API-08)과 내 걸음 저장(API-10)
//
// 센서가 없으면(VITE_SENSOR_SOURCE 없음) hasSensorSource()가 false이고, 화면은 지금처럼 타이머·키보드로 움직입니다.
// 서버가 없으면(목업 모드) 판정은 하지만 업로드·저장은 하지 않습니다 (api/ 규칙).
//
// 걸음 라벨 (2026-12-09 결정)
// - AI 동작 인식은 아직 연결하지 않았습니다. 라벨 없는 유효 걸음은 서버가 평지 걷기로 봅니다 (VW-02 · FN-01).
// - 게임 화면(/game…)에 있는 동안 판정한 걸음은 'sitting'으로 붙여, 앉아서 구른 발이 하루 걸음·평소에 섞이지 않게 합니다.
//   다른 화면에서 직접 정하려면 setInsoleActivity('sitting' | null).
//
// 실시간 닿음 (S-03 "지금 발이 닿는 모습" · "최근 10초간 발이 닿은 기록", 게임 발 입력)
// - useInsole().contact = { left, right } (지금 닿아 있는지)
// - getRecentContacts() = 최근 10초 닿은 구간, subscribeInsoleContacts(fn) = 닿음·떨어짐 하나하나
import { saveCalibration } from '../api/calibration.js';
import { getDashboardConfig } from '../api/config.js';
import { saveMyWalk } from '../api/myWalk.js';
import { enqueueSync, flushSyncQueue } from '../api/syncQueue.js';
import { ROUTES } from '../app/routes.js';
import { parseCsv, readEvents, readFrames } from './demoReplay.js';
import { DEFAULT_RULES, createStepDetector, rulesFromConfig } from './stepDetector.js';

const SOURCE = import.meta.env.VITE_SENSOR_SOURCE ?? '';
// 데모 CSV 위치 (public/ 아래). <이름>_frames.csv · <이름>_events.csv
const DEMO_BASE = import.meta.env.VITE_SENSOR_DEMO || '/demo/P00_20261201-123000';
const TICK_MS = 100; // 재생 간격
const UPLOAD_MS = 60 * 1000; // 1분 업로드 (D-43 A)
const CHANNELS = ['p1_inner', 'p2_outer', 'p3_heel'];
const SIDES = ['left', 'right'];

export function hasSensorSource() {
  return SOURCE === 'demo';
}

const emptySide = () => ({ connected: false, lastAt: null, hz: null });
let state = {
  connection: 'idle', // 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error'
  sides: { left: emptySide(), right: emptySide() },
  validSteps: { left: 0, right: 0 }, // 이 연결에서 판정한 유효 걸음 (화면 표시용)
  calibrationId: null,
  lastValidStepAt: null, // 마지막 유효 걸음을 판정한 시각 (ms)
  walking: false, // 최근 1.5초 안에 유효 걸음이 있었는지 (이음이 걷기 표시용)
  contact: { left: false, right: false }, // 지금 발이 닿아 있는지
  error: null,
};
const listeners = new Set();

function setState(patch) {
  state = { ...state, ...patch };
  listeners.forEach((listener) => listener());
}

export function getInsoleState() {
  return state;
}

export function subscribeInsole(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// ---------------------------------------------------------------- 연결 중 상태 (화면에 안 보이는 것)
let run = null; // { timers, session, detector, steps, events, rules, meta, demoCalibration, ... }
let connecting = null;

function newSegment(calibration, calibrationId) {
  // 연결 구간 1개 = 서버 sessions 한 행. 보정이 바뀌면 새 구간을 시작합니다 (판정 기준이 달라지므로).
  const startedAt = new Date().toISOString();
  const session = {
    sessionId: crypto.randomUUID(),
    startedAt,
    calibrationId: calibrationId ?? undefined,
    fwVersion: run.meta.fwVersion,
    packetFormat: run.meta.packetFormat,
    sampleRateHz: run.rules.sampleRateHz,
    rDivider: run.rDivider,
  };
  const segmentStartMs = run.clockMs; // 재생 시계 기준
  run.session = session;
  run.segmentStartMs = segmentStartMs;
  run.calibration = calibration;
  run.detector = createStepDetector({
    startedAt,
    calibration,
    rDivider: run.rDivider,
    rules: run.rules,
    onStep: (step) => {
      run.steps.push(step);
      if (step.valid) {
        const validSteps = { ...state.validSteps, [step.side]: state.validSteps[step.side] + 1 };
        setState({ validSteps, lastValidStepAt: Date.now(), walking: true });
      }
    },
    onEvent: (event) => addEvent(event.type, event.detail, event.tMs),
    onContact: (side, down, tMs) => recordContact(side, down, Date.parse(startedAt) + tMs),
  });
}

// ---------------------------------------------------------------- 걸음 라벨 (화면 맥락)
let activityOverride = null;

/** 화면이 걸음 라벨을 직접 정할 때 ('sitting' 등). null이면 주소로 정합니다. */
export function setInsoleActivity(label) {
  activityOverride = label ?? null;
}

function activityLabel() {
  if (activityOverride) return activityOverride;
  const path = globalThis.location?.pathname ?? '';
  return path === ROUTES.GAME || path.startsWith(`${ROUTES.GAME}/`) ? 'sitting' : undefined;
}

// ---------------------------------------------------------------- 실시간 닿음
const RECENT_MS = 10 * 1000;
const recent = { left: [], right: [] }; // [{ from, to }] (epoch ms, to = null이면 아직 닿아 있음)
const contactListeners = new Set();

function recordContact(side, down, at) {
  const list = recent[side];
  if (down) list.push({ from: at, to: null });
  else if (list.length && list[list.length - 1].to === null) list[list.length - 1].to = at;
  while (list.length && list[0].to !== null && list[0].to < at - RECENT_MS) list.shift();
  setState({ contact: { ...state.contact, [side]: down } });
  contactListeners.forEach((listener) => listener({ side, type: down ? 'down' : 'up', at }));
}

/**
 * 최근 windowMs 동안 발이 닿아 있던 구간 (S-03 "최근 10초간 발이 닿은 기록")
 * @returns {{ now: number, left: {from:number, to:number|null}[], right: {from:number, to:number|null}[] }} epoch ms
 */
export function getRecentContacts(windowMs = RECENT_MS) {
  const now = Date.now();
  const pick = (list) => list.filter((c) => c.to === null || c.to >= now - windowMs).map((c) => ({ ...c }));
  return { now, left: pick(recent.left), right: pick(recent.right) };
}

/** 발이 닿거나 떨어질 때마다 불립니다 ({ side, type: 'down'|'up', at }). 반환값을 부르면 구독을 끊습니다. */
export function subscribeInsoleContacts(listener) {
  contactListeners.add(listener);
  return () => contactListeners.delete(listener);
}

function addEvent(type, detail, tMs) {
  if (!run) return;
  const at = tMs === undefined ? Date.now() : Date.parse(run.session.startedAt) + tMs;
  run.events.push({
    eventId: crypto.randomUUID(),
    occurredAt: new Date(at).toISOString(),
    tMs: tMs === undefined ? Math.max(0, Math.round(Date.now() - Date.parse(run.session.startedAt))) : Math.round(tMs),
    type,
    detail,
  });
}

/** 판정한 걸음·이벤트를 큐에 넣고 보냅니다. 목업 모드면 아무것도 하지 않습니다. */
async function upload(trigger, { ended = false } = {}) {
  if (!run) return;
  const steps = run.steps.splice(0);
  const events = run.events.splice(0);
  const session = ended ? { ...run.session, endedAt: new Date().toISOString() } : run.session;
  if (steps.length || events.length || ended) await enqueueSync({ session, steps, events, trigger });
  await flushSyncQueue().catch(() => null);
}

function median(xs) {
  if (!xs.length) return NaN;
  const s = [...xs].sort((a, b) => a - b);
  return s[Math.floor(s.length / 2)];
}

// ---------------------------------------------------------------- 데모 재생
async function loadDemo() {
  const read = async (suffix) => {
    const res = await fetch(`${DEMO_BASE}_${suffix}.csv`);
    if (!res.ok) throw new Error(`데모 파일을 열지 못했습니다: ${DEMO_BASE}_${suffix}.csv (${res.status})`);
    return parseCsv(await res.text());
  };
  const [frameRows, eventRows] = await Promise.all([read('frames'), read('events')]);
  const { meta, calibration } = readEvents(eventRows);
  const { samples } = readFrames(frameRows, run.rules.sampleRateHz);
  // 실제 블루투스에는 라벨이 없으므로 데모에서도 쓰지 않습니다.
  for (const s of samples) s.label = undefined; // 라벨은 재생할 때 화면 맥락으로 붙입니다
  return { meta, calibration, samples };
}

function startDemo(samples) {
  const dt = 1000 / run.rules.sampleRateHz;
  const duration = samples[samples.length - 1].tMs + dt;
  const t0 = performance.now();
  let index = 0;
  let loopOffset = 0; // 끝까지 재생하면 처음부터 이어서 (같은 연결 안에서 시간은 계속 흐름)
  const counts = { left: 0, right: 0 };
  let lastUiUpdate = 0;
  const tick = () => {
    const elapsed = performance.now() - t0;
    const label = activityLabel();
    while (samples[index].tMs + loopOffset <= elapsed) {
      const s = samples[index];
      const tMs = s.tMs + loopOffset;
      run.clockMs = tMs;
      run.detector.push(s.side, { ...s, label, tMs: tMs - run.segmentStartMs });
      run.capture?.push(s);
      counts[s.side] += 1;
      index += 1;
      if (index === samples.length) {
        index = 0;
        loopOffset += duration;
      }
    }
    if (state.walking && Date.now() - state.lastValidStepAt > 1500) setState({ walking: false });
    // 화면 갱신은 1초에 한 번 (마지막 수신 시각 · 수신 속도)
    if (elapsed - lastUiUpdate >= 1000 || !state.sides.left.connected || !state.sides.right.connected) {
      const span = (elapsed - lastUiUpdate) / 1000;
      const now = new Date().toISOString();
      const sides = {};
      for (const side of SIDES) {
        sides[side] = counts[side]
          ? { connected: true, lastAt: now, hz: lastUiUpdate ? Math.round(counts[side] / span) : run.rules.sampleRateHz }
          : state.sides[side];
      }
      counts.left = 0;
      counts.right = 0;
      lastUiUpdate = elapsed;
      setState({ sides });
    }
  };
  run.timers.push(setInterval(tick, TICK_MS));
}

// ---------------------------------------------------------------- 연결 · 끊기
/** 깔창 연결 (S-01c-1). 이미 연결 중이면 그 결과를 기다립니다. */
export function connectInsole() {
  if (!hasSensorSource()) return Promise.resolve(false);
  if (run) return Promise.resolve(true);
  if (connecting) return connecting;
  connecting = (async () => {
    setState({ connection: 'connecting', error: null, sides: { left: emptySide(), right: emptySide() }, validSteps: { left: 0, right: 0 } });
    const config = await getDashboardConfig().catch(() => null);
    const rules = { ...DEFAULT_RULES, ...rulesFromConfig(config) };
    run = { timers: [], steps: [], events: [], rules, clockMs: 0, meta: {}, rDivider: config?.sensor?.r_divider ?? [3300, 4700, 2200] };
    try {
      const demo = await loadDemo();
      if (!demo.calibration) throw new Error('데모 파일에 보정값이 없습니다');
      run.meta = demo.meta;
      if (demo.meta.rDivider?.length === 3) run.rDivider = demo.meta.rDivider;
      run.demoCalibration = demo.calibration;
      newSegment(demo.calibration, null);
      run.timers.push(setInterval(() => upload('auto'), UPLOAD_MS));
      startDemo(demo.samples);
      setState({ connection: 'connected' });
      return true;
    } catch (error) {
      run.timers.forEach(clearInterval);
      run = null;
      setState({ connection: 'error', error: String(error.message ?? error) });
      if (import.meta.env.DEV) console.warn('[깔창] 연결하지 못했어요', error);
      return false;
    } finally {
      connecting = null;
    }
  })();
  return connecting;
}

/** 깔창 연결 끊기 (S-01 [연결 끊기]). 남은 걸음을 보내고 멈춥니다. */
export async function disconnectInsole() {
  if (!run) return;
  run.timers.forEach(clearInterval);
  run.detector.end();
  await upload('auto', { ended: true });
  run = null;
  recent.left.length = 0;
  recent.right.length = 0;
  setState({ connection: 'disconnected', sides: { left: emptySide(), right: emptySide() }, contact: { left: false, right: false } });
}

/** 동기화 버튼 (D-42 A): 마지막 업로드 이후 남은 것을 지금 보냅니다. */
export function syncInsoleNow() {
  return upload('sync-button');
}

// ---------------------------------------------------------------- 보정 (S-02 · S-12)
// 화면의 타이머가 도는 동안 측정값을 모아 채널별 중앙값을 남깁니다.
// phase: 'lift-left'(왼발 무부하) · 'lift-right'(오른발 무부하) · 'stand'(두 발로 서기)
const captured = {};

export function startCalibrationCapture(phase) {
  if (!run) return;
  run.capture = { phase, rows: [], push(s) { this.rows.push(s); } };
}

export function endCalibrationCapture(phase) {
  if (!run?.capture || run.capture.phase !== phase) return;
  const rows = run.capture.rows;
  run.capture = null;
  const pick = (side) => rows.filter((r) => r.side === side).map((r) => r.adc);
  const med = (list) => [0, 1, 2].map((k) => median(list.map((a) => a[k])));
  if (phase === 'lift-left') captured.left = { ...captured.left, zeroAdc: med(pick('left')) };
  if (phase === 'lift-right') captured.right = { ...captured.right, zeroAdc: med(pick('right')) };
  if (phase === 'stand') {
    captured.left = { ...captured.left, standAdc: med(pick('left')) };
    captured.right = { ...captured.right, standAdc: med(pick('right')) };
  }
}

/**
 * 보정을 마치고 서버에 저장한 뒤, 새 보정값으로 판정을 이어갑니다.
 * 데모 재생에서는 화면 동작과 녹화가 맞지 않으므로 녹화 파일의 보정값을 씁니다.
 * @param {'calibration'|'my-walk'} context S-02면 'calibration', S-12면 'my-walk'
 * @returns {Promise<string|null>} calibrationId (연결이 없으면 null)
 */
export async function finishCalibration(context) {
  if (!run) return null;
  const complete = (s) => s?.zeroAdc?.every(Number.isFinite) && s?.standAdc?.every(Number.isFinite);
  const calibration = SOURCE === 'demo' || !complete(captured.left) || !complete(captured.right)
    ? run.demoCalibration
    : { left: captured.left, right: captured.right };
  let calibrationId = null;
  try {
    const saved = await saveCalibration({
      posture: 'standing',
      context,
      checksPassed: { tiptoe: true, heel: true, outer_edge: true }, // [확인 필요] 실제 눌림 확인 전
      values: SIDES.flatMap((side) =>
        CHANNELS.map((channel, k) => ({
          side,
          channel,
          unloadedRaw: Math.round(calibration[side].zeroAdc[k]),
          loadedRaw: Math.round(calibration[side].standAdc[k]),
        })),
      ),
    });
    calibrationId = saved.calibrationId;
  } catch (error) {
    if (import.meta.env.DEV) console.warn('[깔창] 보정값을 저장하지 못했어요', error);
  }
  // 지금까지의 걸음은 이전 구간으로 보내고, 새 보정값으로 새 구간 시작
  run.detector.end();
  await upload('auto', { ended: true });
  newSegment(calibration, calibrationId);
  addEvent('calibration', calibrationId ? { calibration_id: calibrationId, posture: 'standing' } : { posture: 'standing' });
  // 유효 걸음 수는 연결 내내 이어서 셉니다 (걷기 화면이 보정 저장보다 먼저 열려도 기준이 어긋나지 않게)
  setState({ calibrationId });
  return calibrationId;
}

// ---------------------------------------------------------------- 내 걸음 (S-12-4 · S-12-5)
let walk = null; // { from, base: {left,right}, saving }

/** S-12-4 걷기를 시작할 때. 이때부터 센 유효 걸음으로 내 걸음을 만듭니다. */
export function startMyWalkCount() {
  walk = { from: new Date().toISOString(), base: { ...state.validSteps }, to: null, saving: null };
}

/** 걷기 화면에서 센 걸음 { left, right, total } */
export function myWalkCount(current = state) {
  if (!walk) return { left: 0, right: 0, total: 0 };
  const left = Math.max(0, current.validSteps.left - walk.base.left);
  const right = Math.max(0, current.validSteps.right - walk.base.right);
  return { left, right, total: left + right };
}

/** [내 걸음 완성]을 누른 때 */
export function stopMyWalkCount() {
  if (walk && !walk.to) walk.to = new Date().toISOString();
}

/**
 * S-12-5: 걸음을 먼저 보내고 내 걸음을 저장합니다. 여러 번 불러도 한 번만 저장합니다.
 * @returns {Promise<object|null>} 저장 결과 (연결·걷기 기록이 없으면 null)
 */
export function saveMyWalkFromInsole() {
  if (!run || !walk) return Promise.resolve(null);
  if (!walk.saving) {
    const { session } = run;
    const { from } = walk;
    const to = walk.to ?? new Date().toISOString();
    walk.saving = (async () => {
      await upload('sync-button');
      const result = await saveMyWalk({ sessionId: session.sessionId, walkedFrom: from, walkedTo: to, calibrationId: session.calibrationId });
      if (result.myWalkId) addEvent('baseline_set', { my_walk_id: result.myWalkId });
      return result;
    })();
  }
  return walk.saving;
}
