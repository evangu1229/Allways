// 클립형 펌웨어(clip_fw_light_l/r.ino) 패킷 ↔ 브라우저 해석기 왕복 점검 (데모 CSV의 IMU 값 사용)
//
// 펌웨어의 sendPacket() / put16()을 그대로 옮긴 인코더로 데모 측정값을 패킷으로 만들고,
// sensor/clipPacket.js가 원래 값을 그대로 돌려주는지, 순번 되감기·빠진 패킷을 맞게 세는지 확인합니다.
//   node scripts/verify-clip-fw.mjs --dir <CSV 폴더>
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createSeqTracker, parseClipPacket, parseClipStatus } from '../src/sensor/clipPacket.js';
import { parseCsv } from '../src/sensor/demoReplay.js';

const dir = process.argv[process.argv.indexOf('--dir') + 1];
const name = 'P00_20261201-123000';
const rows = parseCsv(await readFile(path.join(dir, `${name}_frames.csv`), 'utf8'));

// ---- 펌웨어 sendPacket() 그대로: [fmt][seq lo][seq hi] + 샘플마다 acc x3, gyr x3 (int16 LE)
function encode(fmt, seq, samples) {
  const out = [fmt, seq & 0xff, seq >> 8];
  const put16 = (v) => out.push(v & 0xff, (v >> 8) & 0xff);
  for (const s of samples) {
    s.acc.forEach(put16);
    s.gyro.forEach(put16);
  }
  return Uint8Array.from(out);
}

const left = rows
  .filter((r) => r.side === 'L')
  .map((r) => ({
    acc: [r.acc_x, r.acc_y, r.acc_z].map(Number),
    gyro: [r.gyro_x, r.gyro_y, r.gyro_z].map(Number),
  }));
const fits = left.every((s) => [...s.acc, ...s.gyro].every((v) => v >= -32768 && v <= 32767));

const result = { samples: left.length, fitsInt16: fits, formats: {} };
for (const [fmt, count, label] of [[0x12, 2, '0x12 100Hz 2개'], [0x11, 1, '0x11 50Hz 1개'], [0x14, 4, '0x14 200Hz 4개 (레이아웃만, 데모는 100Hz)']]) {
  const tracker = createSeqTracker();
  let seq = 65500; // 65535 → 0 되감기를 지나게
  let bytes = 0;
  let packets = 0;
  let mismatches = 0;
  let lost = 0;
  const source = fmt === 0x11 ? left.filter((_, i) => i % 2 === 0) : left;
  for (let i = 0; i + count <= source.length; i += count) {
    const group = source.slice(i, i + count);
    const pkt = encode(fmt, seq, group);
    bytes = pkt.length;
    packets += 1;
    const parsed = parseClipPacket(pkt);
    if (!parsed || parsed.seq !== seq || parsed.samples.length !== count) mismatches += 1;
    else if (parsed.samples.some((s, k) => s.acc.some((v, a) => v !== group[k].acc[a]) || s.gyro.some((v, a) => v !== group[k].gyro[a]))) mismatches += 1;
    lost += tracker.push(seq);
    seq = (seq + 1) & 0xffff;
  }
  result.formats[label] = { packetBytes: bytes, packets, mismatches, lostCounted: lost };
}

// ---- 빠진 패킷: 데모 12:40 세션의 오른발 공백(20패킷 = 0.4초)과 같은 상황을 만들어 셈
{
  const tracker = createSeqTracker();
  let lost = 0;
  const sequence = [...Array(10).keys()].map((n) => 100 + n).concat([...Array(10).keys()].map((n) => 130 + n)); // 110~129 빠짐
  for (const s of sequence) lost += tracker.push(s);
  const wrap = createSeqTracker();
  wrap.push(65535);
  result.gapCheck = { lostPackets: lost, expected: 20, wrapNoLoss: wrap.push(0) === 0, duplicateIgnored: wrap.push(0) === 0 };
}

// ---- 잘못된 패킷은 버림, 상태 6바이트 해석
result.rejects = {
  unknownFormat: parseClipPacket(Uint8Array.from([0x13, 0, 0, ...Array(24).fill(0)])) === null,
  wrongLength: parseClipPacket(encode(0x12, 1, [left[0]]).slice(0, 20)) === null,
  tooShort: parseClipPacket(Uint8Array.from([0x12, 0])) === null,
};
result.status = parseClipStatus(Uint8Array.from([82, 0, 0x01, 1, 0x14, 0x01]));

console.log(JSON.stringify(result, null, 2));
const bad = Object.values(result.formats).some((f) => f.mismatches || f.lostCounted)
  || result.gapCheck.lostPackets !== 20 || !result.gapCheck.wrapNoLoss || !Object.values(result.rejects).every(Boolean) || !fits;
console.log(bad ? '결과: 실패' : '결과: 통과');
process.exit(bad ? 1 : 0);
