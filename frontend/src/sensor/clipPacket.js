// 클립형 라이트 깔창(IMU만, 압력 없음) 패킷 해석 — 펌웨어 clip_fw_light_l/r.ino v0.1 (FW 0x01) 명세 그대로
//
// 보행 데이터 (Notify, 리틀엔디언): [형식 uint8][순번 uint16][측정값 N개]
//   측정값 1개 = 가속도 int16 x3 + 자이로 int16 x3 = 12바이트
//   0x14: 200Hz 4개 (51바이트) · 0x12: 100Hz 2개 (27바이트) · 0x11: 50Hz 1개 (15바이트)
// 기기 상태 (Read + Notify, 6바이트): [배터리 %][충전 중][펌웨어 버전][좌우 0=L 1=R][현재 패킷 형식][측정 범위 코드]
// 좌우는 패킷에 없고 기기 상태(와 기기 이름 CLIP-L / CLIP-R)로 압니다. 발마다 따로 연결합니다.
// 가속도 ±16g → 1 LSB = 0.488mg (= 2048 LSB/g), 자이로 ±2000°/s → 1 LSB = 70mdps (펌웨어 주석 값)

export const CLIP_FORMATS = Object.freeze({
  0x11: { hz: 50, count: 1 },
  0x12: { hz: 100, count: 2 },
  0x14: { hz: 200, count: 4 },
});
export const CLIP_SAMPLE_BYTES = 12;
export const CLIP_ACC_LSB_PER_G = 2048;
export const CLIP_GYRO_DPS_PER_LSB = 0.07;

/**
 * 보행 데이터 패킷 1개 해석. 형식을 모르거나 길이가 맞지 않으면 null (버립니다).
 * @param {Uint8Array | DataView} input
 * @returns {{ format: number, hz: number, seq: number, samples: { acc: number[], gyro: number[] }[] } | null}
 */
export function parseClipPacket(input) {
  const view = input instanceof DataView ? input : new DataView(input.buffer, input.byteOffset, input.byteLength);
  if (view.byteLength < 3) return null;
  const format = view.getUint8(0);
  const spec = CLIP_FORMATS[format];
  if (!spec || view.byteLength !== 3 + spec.count * CLIP_SAMPLE_BYTES) return null;
  const samples = [];
  for (let n = 0; n < spec.count; n += 1) {
    const at = 3 + n * CLIP_SAMPLE_BYTES;
    const read = (k) => view.getInt16(at + 2 * k, true);
    samples.push({ acc: [read(0), read(1), read(2)], gyro: [read(3), read(4), read(5)] });
  }
  return { format, hz: spec.hz, seq: view.getUint16(1, true), samples };
}

/**
 * 기기 상태 6바이트 해석
 * @param {Uint8Array | DataView} input
 */
export function parseClipStatus(input) {
  const view = input instanceof DataView ? input : new DataView(input.buffer, input.byteOffset, input.byteLength);
  if (view.byteLength !== 6) return null;
  return {
    batteryPercent: view.getUint8(0),
    charging: view.getUint8(1) === 1,
    fwVersion: view.getUint8(2),
    side: view.getUint8(3) === 0 ? 'left' : 'right',
    format: view.getUint8(4),
    rangeCode: view.getUint8(5),
  };
}

/** 순번(uint16, 65535 다음 0)으로 빠진 패킷을 셉니다. 발마다 하나씩 만듭니다. */
export function createSeqTracker() {
  let expected = null;
  return {
    /** @returns {number} 이 패킷 앞에서 빠진 패킷 수 (같은 순번이 다시 오거나 순서가 뒤바뀌면 0) */
    push(seq) {
      if (expected === null) {
        expected = (seq + 1) & 0xffff;
        return 0;
      }
      const lost = (seq - expected) & 0xffff;
      if (lost > 0x8000) return 0; // 늦게 온 옛 패킷
      expected = (seq + 1) & 0xffff;
      return lost;
    },
  };
}

/** 가속도 raw → g, 자이로 raw → °/s */
export const accToG = (raw) => raw / CLIP_ACC_LSB_PER_G;
export const gyroToDps = (raw) => raw * CLIP_GYRO_DPS_PER_LSB;
