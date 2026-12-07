# 공통 컴포넌트

화면에서 버튼·카드·배지·그라데이션·이음이가 필요하면 새로 만들지 말고 여기 있는 컴포넌트를 씁니다. (`AGENTS.md` F7)
이 폴더는 팀장 전용입니다. 바꿔야 할 점이 있으면 코드를 고치지 말고 팀장에게 알려 주세요.

- 모든 종류·상태를 한 화면에서 보기: <http://localhost:5173/dev/components>
- 기준: Figma "3차 프로젝트" › 컴포넌트 페이지. 컴포넌트 원본과 실제 화면(S-03)이 다르면 **실제 화면**을 따랐습니다.

| 컴포넌트        | 한 줄 설명                                                             |
| --------------- | ---------------------------------------------------------------------- |
| `AppBar`        | 화면 맨 위 제목 줄 (높이 64)                                           |
| `BottomNav`     | 하단 탭 4개. `AppLayout`이 알아서 넣으므로 화면에서 직접 쓰지 않습니다 |
| `Button`        | 모든 버튼                                                              |
| `BottomActions` | 버튼 1~2개를 화면 아래에 고정                                          |
| `Card`          | 흰 카드 (모서리 24)                                                    |
| `LinkCard`      | 다른 화면으로 가는 카드 (모서리 12, 오른쪽 ›)                          |
| `Badge`         | 숫자·점·"실험" 배지                                                    |
| `HeroGradient`  | 화면 맨 위 그라데이션 배경                                             |
| `Ieumi`         | 이음이 모션 영상                                                       |

---

## AppBar

| props    | 값   | 기본값 | 설명                                       |
| -------- | ---- | ------ | ------------------------------------------ |
| `title`  | 글자 | —      | 화면 제목 (24 SemiBold)                    |
| `onBack` | 함수 | 없음   | 넘기면 왼쪽에 뒤로 가기 버튼(‹)이 생깁니다 |
| `right`  | 요소 | 없음   | 오른쪽 자리 (인솔 표시·톱니바퀴 등)        |

```jsx
<AppBar title="오늘의 걸음" right={<SettingsButton />} />
```

## Button

| props                | 값                                                  | 기본값          | 설명                                     |
| -------------------- | --------------------------------------------------- | --------------- | ---------------------------------------- |
| `variant`            | `'primary'` `'secondary'` `'ghost'` `'destructive'` | `'primary'`     | 모양 (아래 표)                           |
| `size`               | `'large'`(56) `'medium'`(48)                        | `'large'`       | 높이                                     |
| `disabled`           | true/false                                          | false           | 비활성                                   |
| `onClick`, `type` 등 |                                                     | `type="button"` | 일반 `<button>` 속성은 그대로 넘어갑니다 |

| variant       | 모양                        | 쓰는 곳                            |
| ------------- | --------------------------- | ---------------------------------- |
| `primary`     | 버건디 채움, 흰 글자        | 화면의 주요 동작. **화면당 1개**   |
| `secondary`   | 흰 바탕, 버건디 테두리·글자 | 보조 동작                          |
| `ghost`       | 글자만 (버건디)             | 덜 중요한 보조 동작                |
| `destructive` | 빨간 채움, 흰 글자          | 연결 끊기처럼 되돌리기 어려운 동작 |

- 너비는 부모를 꽉 채웁니다. 좁게 쓰려면 부모 너비를 정해 주세요.
- 눌렀을 때 모양은 자동입니다 (primary 진한 버건디 / secondary·ghost 연한 버건디 바탕 / destructive 살짝 흐리게).
- 비활성은 회색 채움 + 흐린 글자입니다 (ghost는 바탕 없이 글자만 흐리게).
- `data-state="pressed"`는 확인용 페이지에서 눌림 모양을 고정해 보여주기 위한 값입니다. 화면에서는 쓰지 않습니다.

```jsx
<Button onClick={goRecord}>내 걸음 기록 보기</Button>
<Button variant="secondary" onClick={scrollTop}>맨 위로 돌아가기</Button>
<Button variant="ghost" size="medium">나중에 할게요</Button>
```

## BottomActions

| props      | 값                | 기본값    | 설명                                                                        |
| ---------- | ----------------- | --------- | --------------------------------------------------------------------------- |
| `layout`   | `'stack'` `'row'` | `'stack'` | `stack`: 세로로 쌓기 (주요 버튼을 위에) / `row`: 가로로 나란히 (S-01a 형태) |
| `children` | `Button` 1~2개    | —         |                                                                             |

- 화면 아래에 고정됩니다. 하단 탭이 있는 화면에서는 탭 바로 위에 붙습니다.
- 버튼에 내용이 가려지지 않도록 버튼 높이만큼 빈 자리를 자동으로 만듭니다. 화면 내용의 **맨 마지막**에 넣어 주세요.

```jsx
<BottomActions>
  <Button>시작하기</Button>
  <Button variant="secondary">다음에 할게요</Button>
</BottomActions>

<BottomActions layout="row">
  <Button variant="secondary">다시 연결</Button>
  <Button variant="destructive">연결 끊기</Button>
</BottomActions>
```

## Card

| props       | 값        | 기본값      | 설명                                     |
| ----------- | --------- | ----------- | ---------------------------------------- |
| `as`        | 태그 이름 | `'section'` | 감쌀 태그                                |
| `className` | 글자      | 없음        | 화면에서 바깥 간격 등을 더할 때          |
| `children`  | 요소      | —           | 안의 내용. 세로로 8 간격을 두고 쌓입니다 |

```jsx
<Card>
  <h3>두 발을 디딘 시간</h3>
  <p>막대는 발을 땅에 댄 시간이에요.</p>
</Card>
```

## LinkCard

| props         | 값   | 기본값 | 설명                                     |
| ------------- | ---- | ------ | ---------------------------------------- |
| `to`          | 경로 | —      | 누르면 이동할 곳. `ROUTES` 상수를 씁니다 |
| `title`       | 글자 | —      | 제목 (버건디 17 SemiBold)                |
| `description` | 글자 | 없음   | 아래 설명 한 줄 (14)                     |

```jsx
<LinkCard
  to={ROUTES.SUMMARY}
  title="오늘 요약"
  description="오늘의 걸음과 평소 대비 변화"
/>
```

## Badge

| props        | 값                                 | 기본값    | 설명                                        |
| ------------ | ---------------------------------- | --------- | ------------------------------------------- |
| `type`       | `'count'` `'dot'` `'experimental'` | `'count'` | 숫자 / 점(10×10) / "실험"                   |
| `count`      | 숫자                               | —         | `type="count"`일 때 보여줄 숫자             |
| `aria-label` | 글자                               | 없음      | `dot`의 의미를 화면 낭독기로 읽어줘야 할 때 |

```jsx
<Badge count={2} />
<Badge type="dot" aria-label="새 기록" />
<Badge type="experimental" />
```

## HeroGradient

| props      | 값       | 기본값            | 설명                                |
| ---------- | -------- | ----------------- | ----------------------------------- |
| `variant`  | 아래 6종 | `'morning-light'` | 그라데이션 종류                     |
| `children` | 요소     | —                 | 그 위에 올라갈 `AppBar`와 화면 내용 |

`morning-light` `ambient-light` `quiet-light` `focus-light` `rose-alert-light` `sunset-glow` — 화면별 기본값은 `AGENTS.md` F7 표를 봅니다.

- 그라데이션은 위쪽 458px에만 깔리고, 아래는 화면 배경색(회색)으로 자연스럽게 이어집니다.
- 화면 전체를 감싸는 가장 바깥 요소로 씁니다.

```jsx
<HeroGradient variant="morning-light">
  <AppBar title="오늘의 걸음" />
  <main>…</main>
</HeroGradient>
```

## Ieumi

| props       | 값         | 기본값 | 설명                                                                     |
| ----------- | ---------- | ------ | ------------------------------------------------------------------------ |
| `motion`    | 모션 이름  | —      | `frontend/src/assets/character/README.md`의 22개 중 하나 (예: `walking`) |
| `loop`      | true/false | true   | false면 한 번만 재생하고 마지막 장면에서 멈춥니다. `appear`만 기본 false |
| `size`      | 숫자(px)   | 140    | 가로·세로 크기                                                           |
| `className` | 글자       | 없음   | 위치·여백을 더할 때                                                      |

- 자동 재생, 소리 없음, 화면 안에서 재생(전체 화면으로 커지지 않음). 배경은 투명합니다.
- 영상이 재생되지 않는 경우(영상 오류, Safari 계열 브라우저)에는 정지 그림이 보입니다. 보통 첫 프레임, `appear`는 마지막 프레임(나타난 뒤 모습)입니다.
- 화면에서 영상 파일을 직접 불러오지 않습니다. 반드시 이 컴포넌트를 씁니다.

```jsx
<Ieumi motion="walking" />
<Ieumi motion="greet" loop={false} size={108} />
```
