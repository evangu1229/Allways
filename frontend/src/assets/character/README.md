# 이음이 모션 (WebM)

- 원본: `LG_mascot_animation_22_v5.zip`의 `WebM_웹용` 폴더 22개 (PowerPoint용 GIF는 올리지 않음)
- 형식: VP9 WebM, 720×720, 30fps, **배경 투명(알파)**, 길이 1.5~7.4초
- 파일 이름은 Mac·Windows 간 한글 파일명 문제를 피하려고 영어로 바꿨습니다. 아래 표로 원래 이름과 대응합니다.

## 사용법

화면에서 영상 파일을 직접 불러오지 말고 공통 컴포넌트 `Ieumi`를 씁니다. (`AGENTS.md` F7)

```jsx
<Ieumi motion="tiptoe" />            // 반복 재생
<Ieumi motion="greet" loop={false} /> // 한 번만 재생
```

## 모션 목록

| 번호 | 파일 | motion 이름 | 원래 이름 | 주로 쓰는 화면 |
| --- | --- | --- | --- | --- |
| 01 | `01-appear.webm` | `appear` | 등장 | S-09-D 드럼 곡 고르기(등장) |
| 02 | `02-dance-rhythm.webm` | `dance-rhythm` | 리듬에 맞춰 춤추기 | S-09-D 드럼 카운트다운·박자·성공 |
| 03 | `03-greet.webm` | `greet` | 인사하기 | S-09G-01 준비·인사, S-09-D-08 드럼 결과 |
| 04 | `04-look-around.webm` | `look-around` | 주위 살펴보기 | S-09-F 낚시 오늘의 바다·기다리기 |
| 05 | `05-surprised.webm` | `surprised` | 놀라기 | S-09-F 낚시 입질 |
| 06 | `06-nod.webm` | `nod` | 고개 끄덕이기 | S-09-D-06 드럼 박자 놓침 |
| 07 | `07-wink.webm` | `wink` | 윙크하기 | S-09-D 곡 고르기·박자 올라감 |
| 08 | `08-loading.webm` | `loading` | 로딩 중 | 측정 중·불러오는 중 (S-09G-02 등) |
| 09 | `09-walking.webm` | `walking` | 걷는 중 | S-12-4 걷기 |
| 10 | `10-lift-left.webm` | `lift-left` | 왼발 들어 올리기 | S-02 왼발 들기, S-12-2 발 들기 |
| 11 | `11-lift-right.webm` | `lift-right` | 오른발 들어 올리기 | S-02 오른발 들기, S-09-F 낚시 던지기 |
| 12 | `12-lift-lower-left.webm` | `lift-lower-left` | 왼발 들어 올렸다 내리기 | S-02 왼발 들기 |
| 13 | `13-lift-lower-right.webm` | `lift-lower-right` | 오른발 들어 올렸다 내리기 | S-02 오른발 들기, S-09G-02 자세 맞추기 |
| 14 | `14-alternate-lift.webm` | `alternate-lift` | 왼발 오른발 차례로 들었다 내리기 | — |
| 15 | `15-alternate-lift-slow.webm` | `alternate-lift-slow` | 왼발 오른발 차례로 들었다 내리기 간격 | — |
| 16 | `16-bounce.webm` | `bounce` | 방방 뛰기 | S-09-D 킥 콤보 |
| 17 | `17-left-lower-relift.webm` | `left-lower-relift` | 왼발 든 상태에서 내렸다 다시 올리기 | — |
| 18 | `18-right-lower-relift.webm` | `right-lower-relift` | 오른발 든 상태에서 내렸다 다시 올리기 | S-09-F 낚시 던지기·끌어올리기 |
| 19 | `19-cycling.webm` | `cycling` | 자전거 타기 | S-09C 자전거 |
| 20 | `20-tiptoe.webm` | `tiptoe` | 까치발 서기 | S-12 까치발, S-02-STEP04 |
| 21 | `21-heel-stand.webm` | `heel-stand` | 뒤꿈치로 서기 | S-12 뒤꿈치, S-02-STEP05 |
| 22 | `22-outer-edge-stand.webm` | `outer-edge-stand` | 발 바깥쪽으로 서기 | S-12 바깥쪽, S-02-STEP06 |

- "주로 쓰는 화면"은 Figma 하이파이 UI의 화면 메모를 기준으로 적었습니다. Figma와 다르면 Figma를 따릅니다.

## 주의

- **아이폰 Safari는 투명 배경 WebM을 제대로 보여주지 못합니다.** 배경이 검게 나오거나 재생되지 않을 수 있습니다. 시연은 Chrome(노트북·안드로이드) 기준으로 확인합니다.
- `poster/`에는 모션마다 첫 프레임 그림(360×360 투명 PNG)이 같은 이름으로 있습니다(appear만 마지막 프레임). 영상이 재생되지 않으면 `Ieumi`가 이 그림을 멈춘 상태로 보여줍니다. Chrome에서 WebM 첫 프레임을 그대로 저장해 만들었습니다.
- `01-appear.webm`(등장)은 0초 빈 화면 → 0.3초쯤 점 → 0.6초쯤 캐릭터가 나타나는 연출입니다. `Ieumi`는 appear를 **기본으로 한 번만 재생**(`loop` false)하고, `poster/01-appear.png`는 첫 프레임이 아니라 **마지막 프레임**(나타난 뒤 모습)입니다.
- 아이폰 시연이 필요하면 HEVC 알파 영상(.mov)을 따로 만들어 `Ieumi` 컴포넌트에서 기기에 따라 골라 쓰게 합니다. [확인 필요]
- 모션을 추가하거나 바꾸면 이 표와 `Ieumi` 컴포넌트의 motion 목록을 같이 고칩니다.
