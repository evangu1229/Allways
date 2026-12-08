# S-03 오늘의 걸음

- 담당: 구연성 (evangu1229)
- 경로: `/walk`

## 화면 상태

주소 끝에 `?state=<state 이름>`을 붙여 상태를 바꿉니다. 값이 없으면 `default`입니다.
"state 이름" 칸은 담당자가 채웁니다.

| Figma 프레임 (하이파이 UI)    | state 이름 |
| ----------------------------- | ---------- |
| S-03 오늘의 걸음              | `default`  |
| S-03a 실험 지표 펼침          | `experimental` |
| S-03-CS01                     | `analyzing` |
| S-03-CS02 FULL CONTENT        | `one-foot` |
| S-03-CS03 센서 측정 확인 필요 | `sensor-check` |
| S-03-ST01                     | `needs-calibration` |
| S-03d-01 쉬어 간 날           | `rest-day` |
| S-03d-02 돌아온 날            | `back`     |
| (Figma 없음) 불러오기 실패    | `error`    |

- `experimental`: 기본 화면에서 접힌 "실험 지표" 카드(아래 화살표)를 누르면 이 상태가 되고, 펼친 카드의 머리줄을 누르면 기본 상태로 돌아갑니다.
- `error`: 데이터를 받지 못했을 때도 자동으로 이 상태가 됩니다. "다시 시도"를 누르면 다시 불러옵니다.
