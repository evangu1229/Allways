# sensor/ 깔창 연결

- 담당: 정승환 (gom991002)
- 켜는 법: `frontend/.env.local`에 `VITE_SENSOR_SOURCE=demo`. 지금은 데모 CSV 재생만 있고, 블루투스 입력은 패킷 형식이 정해지면 붙입니다.
- 센서 설정이 없으면 `hasSensorSource()`가 `false`입니다. 화면은 지금처럼 타이머·키보드로 움직이면 됩니다.

| 파일 | 내용 |
| --- | --- |
| `insole.js` | 연결 · 걸음 판정 · 1분 업로드 · 보정 저장 · 내 걸음 저장 · 실시간 닿음 |
| `useInsole.js` | 연결 상태를 화면에서 읽는 hook |
| `stepDetector.js` | 걸음 판정 규칙 (AI 모델링 `gait_metrics.py` 규칙을 옮김) |
| `demoReplay.js` | 대시보드 CSV 읽기 |

## 다른 화면에서 쓰는 법

```js
import { useInsole } from '../../sensor/useInsole.js';
import { getRecentContacts, subscribeInsoleContacts, hasSensorSource } from '../../sensor/insole.js';

const insole = useInsole();
insole.connection;          // 'idle' | 'connecting' | 'connected' | 'disconnected' | 'error'
insole.contact.left;        // 지금 왼발이 닿아 있는지 (S-03 "지금 발이 닿는 모습")
insole.sides.left.hz;       // 수신 속도

getRecentContacts();        // { now, left: [{ from, to }], right: [...] } 최근 10초 닿은 구간 (epoch ms, to=null은 닿아 있는 중)
                            // → S-03 "최근 10초간 발이 닿은 기록"
const stop = subscribeInsoleContacts(({ side, type, at }) => { /* type: 'down' | 'up' */ });
                            // → 게임 발 입력 (지금은 키보드 useFootInput)
```

## 걸음 라벨 (2026-12-09 결정)

- AI 동작 인식은 아직 연결하지 않았습니다. 라벨 없는 유효 걸음은 서버가 평지 걷기로 봅니다.
- 게임 화면(`/game`, `/game/...`)에 있는 동안 판정한 걸음은 `sitting`으로 올라가 하루 걸음·평소에서 빠집니다. 게임 화면이 따로 할 일은 없습니다.
- 다른 화면에서 직접 정하려면 `setInsoleActivity('sitting')`, 되돌리려면 `setInsoleActivity(null)`.

## 클립형 라이트 깔창 (clip_fw_light_l/r.ino v0.1) — 2026-12-09 점검

- 압력 센서가 없고 6축 IMU만 있습니다. 현재 걸음 판정(`stepDetector.js`)과 AI 모델(과제 A·B)은 압력(`p_norm1~3`)을 입력으로 쓰므로 이 데이터로는 돌지 않습니다.
- `clipPacket.js`: 펌웨어 명세대로 패킷(0x11 50Hz · 0x12 100Hz · 0x14 200Hz)과 기기 상태 6바이트를 해석하고, 순번으로 빠진 패킷을 셉니다. 데모 IMU 값으로 왕복 점검: `node scripts/verify-clip-fw.mjs --dir <CSV 폴더>`.
- 좌우는 패킷에 없고 기기 상태(와 기기 이름 CLIP-L / CLIP-R)로 압니다. 발마다 따로 연결합니다.
- 배터리 %는 기기 상태 첫 바이트에 있습니다.
- 클립 데이터로 채울 수 없는 값: 착지 유형(뒤꿈치 %), 압력 5단계, 안쪽/바깥쪽 비율, 센서별 상태, 압력 기반 보정(S-02·S-12). 서버는 이 값이 비어 있어도 받고, 뒤꿈치 %는 모르는 걸음을 빼고 계산합니다 (0%로 보이지 않음).
