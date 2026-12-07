# ALLWays · VS Code 팀 개발 가이드

- 작성: 구연성 (evangu1229)
- 저장소: https://github.com/evangu1229/Allways (Private)
- 팀 규칙은 저장소 맨 위 `AGENTS.md`가 기준입니다. 이 문서는 그 규칙을 VS Code에서 따라 하는 방법입니다.

처음 한 번만 하는 준비(1~4)와 매일 반복하는 작업(5~7)으로 나뉩니다.

---

## 1. 설치 (처음 한 번)

| 프로그램 | 확인 명령 (VS Code 터미널) |
| --- | --- |
| VS Code | — |
| Node.js (LTS) | `node --version` |
| Git | `git --version` |

- Windows PowerShell에서 `npm`이 안 되면 `npm.cmd`로 입력합니다.
- VS Code 확장 프로그램 (`Ctrl+Shift+X`에서 검색)
  - AI 도구: **Codex** 또는 **Claude Code** 중 하나 (각자 본인 계정으로 로그인)
  - **Prettier - Code formatter**, **oxc** (저장소를 열면 오른쪽 아래에 "추천 확장 설치" 알림이 뜹니다)

## 2. Git 사용자 등록 (처음 한 번)

```bash
git config --global user.name "본인 이름"
git config --global user.email "GitHub에-가입한-이메일@example.com"
```

## 3. 저장소 받아오기 (이미 받았다면 건너뛰기)

1. `Ctrl+Shift+P` → **Git: Clone** → 저장소 주소 붙여넣기 → 저장할 폴더 선택
2. **반드시 저장소 맨 위 폴더(`AGENTS.md`가 보이는 폴더)를 엽니다.** 그래야 AI가 팀 규칙을 읽습니다.
3. "이 폴더의 작성자를 신뢰합니까?"가 뜨면 **신뢰**를 누릅니다.

## 4. 최신 main 받고 내 브랜치 만들기 (작업 시작할 때마다)

터미널(`` Ctrl+` ``)에서:

```bash
git switch main
git pull
git switch -c feat/<내 GitHub ID>/<화면>
```

- 브랜치 이름 예: `feat/minjuyang726/s04-change`, `feat/HJ2828/s12-my-walk`
- VS Code 왼쪽 아래에 내 브랜치 이름이 보이는지 항상 확인합니다.

그다음 프론트엔드를 설치하고 실행합니다.

```bash
cd frontend
npm install
npm run dev
```

- 브라우저에서 `http://localhost:5173` 접속 → 걸음 화면이 보이면 성공
- 폰 화면으로 보려면 F12 → 왼쪽 위 휴대폰 아이콘 → iPhone 크기 선택
- 끌 때는 터미널에서 `Ctrl+C`

## 5. AI로 내 화면 개발하기 (매일)

1. AI 도구 패널에서 첫 메시지로 규칙을 확인시킵니다.

> `AGENTS.md`를 끝까지 읽고 프론트엔드 규칙을 요약해줘. 나는 **S-04 변화** 담당이야. 내가 수정할 수 있는 폴더가 어디인지도 말해줘.

2. Figma 화면을 기준으로 **상태 하나씩** 만들어 달라고 요청합니다. 스크린샷을 함께 첨부하면 훨씬 정확합니다.

> S-04a 변화 안내 화면을 만들어줘. 첨부한 Figma 스크린샷과 똑같이 맞춰줘.
> 공통 컴포넌트와 `tokens.css` 변수를 쓰고, 데이터는 `api/` 함수로 가져와.
> 만들기 전에 내가 준비할 에셋이나 정해야 할 게 있으면 먼저 물어봐.

3. 브라우저에서 직접 확인합니다. (예: `http://localhost:5173/change?state=no-compare`)
4. Figma와 다르면 어디가 다른지 구체적으로 말해서 고치게 합니다.
   - 좋은 예: "카드 사이 간격이 Figma보다 넓어. 12px로 줄여줘."
   - 나쁜 예: "디자인이 좀 이상해."
5. **AI가 내 폴더 밖의 파일(공통 컴포넌트, tokens.css, 라우터)을 고쳤다면 되돌리게 하고**, 필요한 변경은 팀장에게 요청합니다.

## 6. 커밋하고 올리기 (상태 하나 완성할 때마다)

VS Code 왼쪽 **소스 제어** 아이콘(`Ctrl+Shift+G`)을 씁니다.

1. 바뀐 파일 목록 확인 → **내 폴더 파일만 바뀌었는지** 확인
2. 메시지 칸에 팀 규칙대로 입력: `feat: S-04 비교할 날 없음 상태 추가`
3. **커밋** → "스테이징된 변경 내용이 없습니다"가 뜨면 **예**
4. **분기 게시(Publish Branch)** 또는 **변경 내용 동기화(Sync)** → GitHub에 올라갑니다.

## 7. PR 올리고 합치기 (정해진 시간, 예: 매일 오후 5시)

1. PR 전에 최신 main을 내 브랜치에 합칩니다.

```bash
git switch main
git pull
git switch feat/<내 GitHub ID>/<화면>
git merge main
```

2. AI에게 셀프 리뷰를 맡깁니다.

> `AGENTS.md`의 Code Review Rules와 F11 셀프 리뷰 항목으로 내 브랜치 변경을 리뷰해줘. 코드는 고치지 말고 결과만 알려줘.

3. GitHub 저장소 페이지 → **Compare & pull request**
   - 제목: `feat: S-04 변화 안내·비교할 날 없음 상태`
   - 본문: 템플릿(무엇을 / 왜 / 확인 방법 / AI 리뷰 결과)을 채웁니다. 확인 방법에는 `?state=`가 붙은 주소와 스크린샷을 넣습니다.
4. 팀원 1명이 승인하면 **PR을 올린 사람이 merge**합니다.

### 충돌(Conflict)이 나면

- 규칙대로 내 폴더만 고쳤다면 거의 생기지 않습니다.
- 생기면 PR을 올린 사람이 자기 브랜치에서 해결합니다. 충돌 파일을 열고 **병합 편집기에서 확인(Resolve in Merge Editor)**
  - 남의 폴더 파일이면 → main 쪽 내용 유지
  - 내 폴더 파일이면 → 내 내용 유지
- 애매하면 AI에게: "merge 충돌이 났어. 양쪽 내용을 보여주고 어떻게 합칠지 제안해줘. 고치기 전에 먼저 물어봐."

---

## 자주 막히는 것

| 증상 | 해결 |
| --- | --- |
| `Port 5173 is in use` | 다른 터미널에서 이미 켜져 있음. 그 터미널에서 `Ctrl+C` 후 다시 실행 |
| `npm` 명령을 못 찾음 | `cd frontend`로 들어갔는지 확인 / Windows는 `npm.cmd` |
| npm 실행 시 '스크립트를 실행할 수 없으므로' 보안 오류 | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`를 한 번 실행(질문에 Y). 급하면 `npm.cmd run dev` |
| 화면이 하얗게 나옴 | F12 → Console 탭의 빨간 오류를 복사해 AI에게 전달 |
| AI가 규칙을 안 지킴 | "`AGENTS.md` 다시 읽고 이번 작업이 규칙에 맞는지 점검해줘" |
| 푸시가 거부됨 | main에 직접 푸시하려 했을 가능성. 왼쪽 아래 브랜치 이름 확인 |
| 남의 화면이 깨짐 | 내가 공통 파일을 건드렸는지 소스 제어에서 확인. 건드렸으면 되돌리기 |

## 절대 하지 않기

- main에 직접 push, force push
- 담당 폴더 밖 파일 수정 (공통 파일은 팀장에게 요청)
- `.env`, 비밀번호, API 키, `docs/00_source/`의 원본 파일 커밋
- 한 번에 화면 여러 개를 AI에게 맡기기
