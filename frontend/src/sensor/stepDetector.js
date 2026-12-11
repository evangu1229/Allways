// 브라우저 걸음 판정 (규칙, detector = 'rule')
//
// 측정값(원시값)은 이 파일 안에서만 쓰고 서버로 보내지 않습니다 (REQ-07.2). 내보내는 것은 걸음 요약뿐입니다.
// 규칙은 AI 모델링 gait/gait_metrics.py의 rule_contacts · compute_steps와 같고, 실시간용으로 한 샘플씩 처리합니다.
//   1) ADC → 전도도 → 보정값(발 듦 = 0, 두 발로 서기 = 1)으로 정규화
//   2) 세 채널 합 − 자동 기준선(직전 4초 최솟값, 0.5초마다 갱신) > 0.15 → 닿음, < 0.08 → 떨어짐
//   3) 다음 닿음이 오면 앞 걸음의 주기가 정해지므로 그때 걸음 1개를 내보냅니다.
// 착지 유형 판정 구간은 40ms입니다 (D-39, config.json step_detection.strike_window_sec).
// 압력 1~5 단계는 잠정 규칙입니다 (아래 PRESSURE_LEVEL_EDGES).

export const ADC_MAX = 4095; // 12비트
const ADC_VREF = 3.3;
const ACC_LSB_PER_G = 2048;

export const DEFAULT_RULES = {
  sampleRateHz: 50,
  onThreshold: 0.15,
  offThreshold: 0.08,
  baselineWindowSec: 4,
  baselineUpdateSec: 0.5,
  stanceSecRange: [0.2, 2.0], // 유효 걸음: 지지 시간
  cycleSecRange: [0.6, 2.5], //  유효 걸음: 걸음 주기
  strikeThreshold: 0.15,
  strikeWindowSec: 0.04, // D-39
  impactWindowSec: 0.1, // 닿음 ± 100ms 안의 가속도 크기 최댓값
  saturatedStepMax: 0.2, // 지지 중 포화 비율이 이보다 크면 안쪽/바깥쪽 비율을 비움
  gapEventMinSec: 0.2, // 이보다 긴 끊김은 gap 이벤트로 남김 (판단값)
  resetGapSec: 0.5, // 이보다 긴 끊김이면 닿음 상태를 처음부터 다시 셈 (gait/config.py GAP_S)
  // 압력 단계: 지지 중 채널별 최댓값(정규화, 1.0 = 두 발로 섰을 때 그 부위 값)을 아래 경계로 나눔 → 1~5.
  // 잠정값. 한 발로 체중을 다 받고 착지 충격이 더해지므로 걷는 중 최댓값은 서기의 몇 배가 됩니다
  // (데모 데이터 중앙값: 앞발 약 2.9배, 뒤꿈치 약 3.9배). 팀 걸음 테스트 뒤 다시 정합니다.
  pressureLevelEdges: [1, 2, 3, 4],
};

/** ADC → 전도도(µS). 가이드 v3.1: V = ADC/4095×3.3, G = V / (R_div × (3.3 − V)) */
export function conductance(adc, rDivider) {
  const v = (Math.min(Math.max(adc, 0), ADC_MAX - 1) / ADC_MAX) * ADC_VREF;
  return (v / (rDivider * (ADC_VREF - v))) * 1e6;
}

/**
 * 보정 결과(채널별 ADC: 발 듦 · 두 발로 서기)를 전도도 기준값으로 바꿉니다.
 * @param {{ zeroAdc: number[], standAdc: number[] }} side 채널 순서 ① 앞발 안쪽 ② 앞발 바깥쪽 ③ 뒤꿈치
 * @param {number[]} rDivider
 */
function toConductanceCalibration({ zeroAdc, standAdc }, rDivider) {
  return {
    zero: zeroAdc.map((a, k) => conductance(a, rDivider[k])),
    one: standAdc.map((a, k) => conductance(a, rDivider[k])),
  };
}

export function pressureLevel(peak, edges) {
  if (!Number.isFinite(peak)) return null;
  let level = 1;
  for (const edge of edges) if (peak >= edge) level += 1;
  return level;
}

function round(x, digits = 3) {
  if (!Number.isFinite(x)) return null;
  const f = 10 ** digits;
  return Math.round(x * f) / f;
}

function mode(values) {
  const count = new Map();
  for (const v of values) if (v) count.set(v, (count.get(v) ?? 0) + 1);
  let best = null;
  let bestN = 0;
  for (const [v, n] of count) if (n > bestN) [best, bestN] = [v, n];
  return best;
}

/** 한쪽 발의 판정기 */
class SideDetector {
  constructor(side, calibration, rDivider, rules, emitStep, emitEvent, emitContact) {
    this.side = side;
    this.cal = toConductanceCalibration(calibration, rDivider);
    this.rDivider = rDivider;
    this.rules = rules;
    this.emitStep = emitStep;
    this.emitEvent = emitEvent;
    this.emitContact = emitContact;
    this.dtMs = 1000 / rules.sampleRateHz;
    this.blockSize = Math.max(1, Math.round(rules.baselineUpdateSec * rules.sampleRateHz));
    this.blockCount = Math.round(rules.baselineWindowSec / rules.baselineUpdateSec);
    this.stepNo = 0;
    this.resetSegment();
  }

  resetSegment() {
    this.inBlock = 0;
    this.blockMin = Infinity;
    this.blockMins = [];
    this.contact = false;
    this.recent = []; // 닿기 전 100ms (착지 충격용)
    this.pending = null; // 닿았지만 다음 닿음을 아직 못 본 걸음
    this.prevT = null;
  }

  normalize(adc) {
    return adc.map((a, k) => {
      const g = conductance(a, this.rDivider[k]);
      const span = this.cal.one[k] - this.cal.zero[k];
      return span > 0 ? (g - this.cal.zero[k]) / span : NaN; // 기준값이 뒤집히면 결측 (gait/ours.py와 같음)
    });
  }

  baseline() {
    if (this.blockMins.length === 0) return this.blockMin; // 맨 처음 0.5초: 지금까지의 최솟값
    return Math.min(...this.blockMins);
  }

  /** @param {{ tMs: number, adc: number[], acc?: number[], label?: string }} s */
  push(s) {
    const { rules } = this;
    if (this.prevT !== null) {
      const jump = s.tMs - this.prevT;
      if (jump > 1.5 * this.dtMs) {
        const gapSec = (jump - this.dtMs) / 1000;
        if (gapSec >= rules.gapEventMinSec) {
          this.emitEvent({ type: 'gap', tMs: this.prevT + this.dtMs, detail: { side: this.side, gap_sec: round(gapSec, 2) } });
        }
        if (this.pending) this.pending.broken = true; // 끊김이 낀 걸음은 무효
        if (gapSec > rules.resetGapSec) {
          this.finish(null);
          if (this.contact) this.emitContact(this.side, false, this.prevT);
          this.resetSegment();
        }
      }
    }
    this.prevT = s.tMs;

    const norm = this.normalize(s.adc);
    const total = norm[0] + norm[1] + norm[2];
    const sample = {
      tMs: s.tMs,
      norm,
      sat: s.adc.map((a) => a >= ADC_MAX),
      accG: s.acc ? Math.hypot(...s.acc) / ACC_LSB_PER_G : NaN,
      label: s.label ?? null,
    };

    // 자동 기준선 (직전 4초의 0.5초 블록 최솟값 중 최소)
    if (Number.isFinite(total)) this.blockMin = Math.min(this.blockMin, total);
    const base = this.baseline();
    this.inBlock += 1;
    if (this.inBlock === this.blockSize) {
      this.blockMins.push(this.blockMin);
      if (this.blockMins.length > this.blockCount) this.blockMins.shift();
      this.blockMin = Infinity;
      this.inBlock = 0;
    }
    const v = total - (Number.isFinite(base) ? base : 0);

    const was = this.contact;
    if (!Number.isFinite(v)) this.contact = false;
    else if (was && v < rules.offThreshold) this.contact = false;
    else if (!was && v > rules.onThreshold) this.contact = true;

    if (was !== this.contact) this.emitContact(this.side, this.contact, s.tMs);
    if (!was && this.contact) this.onContact(sample);
    else if (was && !this.contact && this.pending && this.pending.tOff === null) this.pending.tOff = s.tMs;

    if (this.pending) {
      if (!Number.isFinite(total)) this.pending.broken = true;
      if (this.pending.tOff === null) this.pending.stance.push(sample);
      if (s.tMs <= this.pending.tOn + rules.impactWindowSec * 1000) this.pending.impact.push(sample.accG);
    }
    this.recent.push(sample);
    while (this.recent.length && this.recent[0].tMs < s.tMs - rules.impactWindowSec * 1000) this.recent.shift();
  }

  onContact(sample) {
    if (this.pending) this.finish(sample.tMs);
    this.pending = {
      tOn: sample.tMs,
      tOff: null,
      stance: [],
      impact: this.recent.map((r) => r.accG),
      broken: false,
    };
  }

  /** 앞 걸음을 마무리해서 내보냅니다. tNext = 다음 닿음 시각(ms), 없으면 null */
  finish(tNext) {
    const p = this.pending;
    this.pending = null;
    if (!p || p.tOff === null || p.stance.length < 2) return;
    const { rules } = this;
    const dt = this.dtMs / 1000;
    const stanceSec = (p.tOff - p.tOn) / 1000;
    const cycleSec = tNext === null ? null : (tNext - p.tOn) / 1000;
    const swingSec = tNext === null ? null : (tNext - p.tOff) / 1000;

    // 채널별 충격량 · 최댓값 · 포화 비율
    const impulse = [0, 0, 0];
    const peak = [-Infinity, -Infinity, -Infinity];
    const satCount = [0, 0, 0];
    for (const s of p.stance) {
      for (let k = 0; k < 3; k += 1) {
        impulse[k] += s.norm[k] * dt;
        peak[k] = Math.max(peak[k], s.norm[k]);
        if (s.sat[k]) satCount[k] += 1;
      }
    }
    const satRatio = satCount.map((n) => n / p.stance.length);

    // 착지 유형: 가장 먼저 기준을 넘은 부위. 40ms 안에 다른 부위도 넘으면 구분 불가(unclear)
    const firstOver = (fn) => p.stance.findIndex((s) => fn(s) > rules.strikeThreshold);
    const th = firstOver((s) => s.norm[2]);
    const tf = firstOver((s) => Math.max(s.norm[0], s.norm[1]));
    let strikeType = null;
    const firsts = [th, tf].filter((i) => i >= 0);
    if (firsts.length) {
      const win = Math.round(rules.strikeWindowSec * rules.sampleRateHz);
      const t0 = Math.min(...firsts);
      const heelIn = th >= 0 && th <= t0 + win;
      const foreIn = tf >= 0 && tf <= t0 + win;
      strikeType = heelIn && foreIn ? 'unclear' : heelIn ? 'heel' : 'forefoot';
    }

    const ratioOk = Math.max(satRatio[0], satRatio[1]) <= rules.saturatedStepMax && impulse[1] > 0;
    const impact = p.impact.filter(Number.isFinite);

    const [sMin, sMax] = rules.stanceSecRange;
    const [cMin, cMax] = rules.cycleSecRange;
    const valid =
      !p.broken &&
      stanceSec >= sMin &&
      stanceSec <= sMax &&
      cycleSec !== null &&
      cycleSec >= cMin &&
      cycleSec <= cMax;

    this.stepNo += 1;
    this.emitStep({
      side: this.side,
      stepNo: this.stepNo,
      contactAtMs: Math.round(p.tOn),
      stanceSec: round(stanceSec),
      swingSec: round(swingSec),
      cycleSec: round(cycleSec),
      strikeType,
      innerOuterRatio: ratioOk ? round(impulse[0] / impulse[1]) : null,
      impactPeakG: impact.length ? round(Math.max(...impact)) : null,
      pressureForefootInner: pressureLevel(peak[0], rules.pressureLevelEdges),
      pressureForefootOuter: pressureLevel(peak[1], rules.pressureLevelEdges),
      pressureHeel: pressureLevel(peak[2], rules.pressureLevelEdges),
      valid,
      label: mode(p.stance.map((s) => s.label)) ?? undefined,
      detector: 'rule',
    });
  }
}

/**
 * 양발 걸음 판정기를 만듭니다.
 * @param {{
 *   startedAt: string,                       연결 시작 시각 (ISO). tMs = 이 시각부터의 ms
 *   calibration: { left: {zeroAdc:number[], standAdc:number[]}, right: {zeroAdc:number[], standAdc:number[]} },
 *   rDivider: number[],
 *   rules?: Partial<typeof DEFAULT_RULES>,
 *   onStep: (step: import('../api/types.js').StepRecord) => void,
 *   onEvent?: (event: { type: string, tMs: number, detail: object }) => void,
 *   onContact?: (side: 'left'|'right', down: boolean, tMs: number) => void,  발이 닿거나 떨어질 때 (실시간 표시 · 게임 입력용)
 * }} options
 */
export function createStepDetector({ startedAt, calibration, rDivider, rules = {}, onStep, onEvent = () => {}, onContact = () => {} }) {
  const merged = { ...DEFAULT_RULES, ...rules };
  const t0 = Date.parse(startedAt);
  const emitStep = (step) => onStep({ ...step, contactAt: new Date(t0 + step.contactAtMs).toISOString() });
  const sides = {
    left: new SideDetector('left', calibration.left, rDivider, merged, emitStep, onEvent, onContact),
    right: new SideDetector('right', calibration.right, rDivider, merged, emitStep, onEvent, onContact),
  };
  return {
    rules: merged,
    /** 측정값 1개. side는 'left' | 'right' */
    push(side, sample) {
      sides[side].push(sample);
    },
    /** 연결을 끝낼 때. 다음 닿음이 없는 마지막 걸음은 무효로 내보냅니다. */
    end() {
      sides.left.finish(null);
      sides.right.finish(null);
    },
  };
}

/** config.json → 판정 규칙 (값이 있는 것만 덮어씀) */
export function rulesFromConfig(config) {
  if (!config) return {};
  const out = {};
  if (config.sensor?.sample_rate_hz) out.sampleRateHz = config.sensor.sample_rate_hz;
  if (config.step_detection?.strike_window_sec) out.strikeWindowSec = config.step_detection.strike_window_sec;
  if (config.step_detection?.pressure_level_edges) out.pressureLevelEdges = config.step_detection.pressure_level_edges;
  return out;
}
