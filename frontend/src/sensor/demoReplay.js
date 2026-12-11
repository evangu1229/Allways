// 대시보드 CSV(frames · events) → 판정기 입력 (데모 재생)
//
// 인솔 없이 걸음 판정 → 업로드 큐 → /sync를 점검하기 위한 것입니다. 실제 블루투스 수집이 생기면
// 입력만 블루투스 패킷으로 바뀌고, 판정기(stepDetector.js)와 업로드는 그대로 씁니다.
// CSV 형식: 가이드 v3.1 frames · events (출처 열 포함).

// 대시보드의 한글 라벨 → 서버 라벨 코드 (DB 설계 v3 6절)
export const LABEL_CODES = {
  '평지 걷기': 'flat-walk',
  '천천히 걷기': 'slow-walk',
  '계단 오르기': 'stairs-up',
  '계단 내리기': 'stairs-down',
  '서 있기': 'standing',
  '앉아 있기': 'sitting',
  '흔들기·떨어뜨리기 모사': 'shake-drop',
  '흔들기': 'shake-drop',
  '기타': 'other',
};
const CODES = new Set(Object.values(LABEL_CODES));

export function labelCode(text) {
  const t = (text ?? '').trim();
  if (!t) return undefined;
  if (CODES.has(t)) return t;
  return LABEL_CODES[t] ?? 'other';
}

// 대시보드 지표 이름 → 서버 지표 이름 (change_notice · baseline_set)
const METRIC_NAMES = {
  asym: 'contact_asymmetry_percent',
  rhythm_cv: 'step_interval_variation_percent',
  cadence: 'steps_per_minute',
  heel_ratio: 'heel_strike_percent',
};

/** 따옴표를 지원하는 간단한 CSV 파서. 첫 줄은 열 이름. */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  const src = text.replace(/^﻿/, '');
  for (let i = 0; i < src.length; i += 1) {
    const c = src[i];
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') {
      row.push(cell);
      cell = '';
    } else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i += 1;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  if (cell !== '' || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const [header, ...body] = rows.filter((r) => r.length > 1 || r[0] !== '');
  return body.map((r) => Object.fromEntries(header.map((h, k) => [h.trim(), r[k] ?? ''])));
}

/** "L:32.0-1448.8/28.3-1599.8/36.1-1750.1 R:…" → { left: {zeroAdc, standAdc}, right: … } */
export function parseCalibrationDetail(detail) {
  const out = {};
  for (const part of (detail ?? '').trim().split(/\s+/)) {
    const m = part.match(/^([LR]):(.+)$/);
    if (!m) continue;
    const pairs = m[2].split('/').map((p) => p.split('-').map(Number));
    if (pairs.length !== 3 || pairs.some((p) => p.length !== 2 || p.some((x) => !Number.isFinite(x)))) continue;
    out[m[1] === 'L' ? 'left' : 'right'] = { zeroAdc: pairs.map((p) => p[0]), standAdc: pairs.map((p) => p[1]) };
  }
  return out.left && out.right ? out : null;
}

function keyValues(text) {
  const out = {};
  for (const part of (text ?? '').split(';')) {
    const i = part.indexOf('=');
    if (i <= 0) continue;
    const key = part.slice(0, i).trim();
    const raw = part.slice(i + 1).trim();
    const num = Number(raw);
    out[key] = raw !== '' && Number.isFinite(num) ? num : raw;
  }
  return out;
}

/** CSV 이벤트 한 줄 → 서버 detail 형식 (DB 설계 v3 5절) */
function eventDetail(type, detail) {
  switch (type) {
    case 'label_start':
    case 'label_end':
      return { label: labelCode(detail) ?? 'other' };
    case 'calibration':
      return { posture: 'standing' };
    case 'change_notice': {
      const kv = keyValues(detail);
      return { metric: METRIC_NAMES[kv.metric] ?? kv.metric, baseline: kv.base, current: kv.now };
    }
    case 'baseline_set': {
      const kv = keyValues(detail);
      const out = {};
      for (const [k, v] of Object.entries(kv)) out[METRIC_NAMES[k] ?? k] = v;
      return out;
    }
    default: {
      const kv = keyValues(detail);
      return Object.keys(kv).length ? kv : undefined;
    }
  }
}

const SERVER_EVENT_TYPES = new Set([
  'label_start', 'label_end', 'gap', 'reconnect', 'calibration', 'baseline_set', 'change_notice',
  'suggestion_shown', 'suggestion_approved', 'suggestion_dismissed', 'share_changed', 'game_input',
  'location_changed',
]);

/**
 * events CSV → { meta, calibration, events }. 서버가 모르는 type은 빼고 skipped에 남깁니다.
 * @param {Record<string,string>[]} rows
 */
export function readEvents(rows) {
  const first = rows[0] ?? {};
  const meta = {
    recordedAt: first.recorded_at,
    fwVersion: first.fw_version || undefined,
    dashboardVersion: first.dashboard_version || undefined,
    packetFormat: first.packet_format || undefined,
    rDivider: (first.r_divider || '').split('/').map(Number).filter(Number.isFinite),
    participant: first.participant,
  };
  let calibration = null;
  const events = [];
  const skipped = [];
  for (const r of rows) {
    if (r.type === 'calibration') calibration = parseCalibrationDetail(r.detail) ?? calibration;
    if (!SERVER_EVENT_TYPES.has(r.type)) {
      skipped.push(r.type);
      continue;
    }
    events.push({ type: r.type, tMs: Number(r.t_ms), detail: eventDetail(r.type, r.detail), note: r.note || undefined });
  }
  return { meta, calibration, events, skipped };
}

/**
 * frames CSV → 발별 측정값 목록 (시각 순). targetHz가 원본보다 낮으면 솎아 냅니다 (예: 100Hz → 50Hz).
 * @returns {{ sourceHz: number, samples: { side: 'left'|'right', tMs: number, seq: number, adc: number[], acc: number[], label?: string }[] }}
 */
export function readFrames(rows, targetHz = 50) {
  const bySide = { L: [], R: [] };
  for (const r of rows) if (bySide[r.side]) bySide[r.side].push(r);
  const dts = [];
  for (const list of Object.values(bySide)) {
    for (let i = 1; i < Math.min(list.length, 200); i += 1) dts.push(Number(list[i].t_ms) - Number(list[i - 1].t_ms));
  }
  dts.sort((a, b) => a - b);
  const sourceDt = dts[Math.floor(dts.length / 2)] || 1000 / targetHz;
  const sourceHz = Math.round(1000 / sourceDt);
  const stepMs = 1000 / targetHz;
  const samples = [];
  for (const [code, list] of Object.entries(bySide)) {
    const side = code === 'L' ? 'left' : 'right';
    for (const r of list) {
      const t = Number(r.t_ms);
      if (sourceHz > targetHz && Math.round(t) % Math.round(stepMs) !== 0) continue; // 50Hz 격자에 맞는 샘플만
      samples.push({
        side,
        tMs: t,
        seq: Number(r.seq),
        adc: [Number(r.p1_inner), Number(r.p2_outer), Number(r.p3_heel)],
        acc: [Number(r.acc_x), Number(r.acc_y), Number(r.acc_z)],
        label: labelCode(r.label),
      });
    }
  }
  samples.sort((a, b) => a.tMs - b.tMs || (a.side < b.side ? -1 : 1));
  return { sourceHz, samples };
}
