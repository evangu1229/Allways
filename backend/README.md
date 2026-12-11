# ALLWays 백엔드 (FastAPI → Supabase)

브라우저 → **FastAPI(이 폴더)** → Supabase. 브라우저는 Supabase에 직접 접근하지 않습니다.
API 명세는 [docs/gom991002/05_백엔드_API_1차.md](../docs/gom991002/05_백엔드_API_1차.md)에 있습니다.

| 파일 | 내용 |
| --- | --- |
| `app/main.py` | 읽기 API (S-03 오늘의 걸음과 비교 문장·이번 주·분석 진행도, S-10 공유 설정, S-01 내 기록 지우기) |
| `app/sync.py` | 업로드 API (걸음·이벤트 묶음, 한 번에 걸음 1,000 · 이벤트 200까지) |
| `app/family.py` | S-10 가족 화면 한 주 요약 (API-17: 걸음 수·걸은 날·평소와 달랐던 날 수) |
| `app/sentences.py` | S-03 평소 비교 문장·오늘의 걸음 특징 (문장 규칙, 금지 표현 검사) |
| `scripts/purge_after_demo.py` | 시연 후 서버 기록 전부 삭제 (D-13 A). 기본은 행 수만 보여 주고, `--yes`일 때 지움 |
| `app/db.py`, `app/config.py` | DB 접속, `.env` 읽기 |
| `supabase/migrations/0001_init.sql` | Supabase에 적용할 스키마 (DB 설계 v3 그대로) |
| `supabase/seed_demo.sql` | 시연용 가짜 데이터 (`source='demo'`, P01, 실행한 날 기준 7일) |
| `tests/` | API 점검 (지워도 되는 로컬 DB에서만) |

## 1. Supabase 준비 (처음 한 번)

1. Supabase 대시보드 → SQL Editor에서 `supabase/migrations/0001_init.sql` 전체를 실행합니다.
2. 시연 데이터가 필요하면 같은 곳에서 `supabase/seed_demo.sql`을 실행합니다.
3. 대시보드 [Connect] → **Session pooler** 접속 문자열을 복사합니다.

## 2. 서버 실행

```bash
cd backend
python -m venv .venv
.venv/Scripts/python -m pip install -r requirements.txt   # macOS·Linux는 .venv/bin/python
cp .env.example .env        # DATABASE_URL에 위 접속 문자열을 넣습니다
.venv/Scripts/python -m uvicorn app.main:app --reload --port 8000
```

- `http://localhost:8000/api/health`가 `{"ok": true, ...}`이면 연결된 것입니다. `http://localhost:8000/docs`에서 API를 눌러 볼 수 있습니다.
- `.env`는 커밋하지 않습니다. DB 비밀번호가 들어 있습니다.

## 3. 화면을 서버에 붙이기

`frontend/.env.example`을 `frontend/.env.local`로 복사하고 `npm run dev`를 다시 시작합니다.
`VITE_API_BASE_URL`이 없으면 화면은 지금처럼 가짜 데이터로 열립니다.

## 4. 점검

```bash
docker run -d --name allways-pg -e POSTGRES_PASSWORD=localtest -p 55432:5432 postgres:16
docker exec -i allways-pg psql -U postgres < tests/local_supabase_roles.sql
docker exec -i allways-pg psql -U postgres < supabase/migrations/0001_init.sql
TEST_DATABASE_URL=postgresql://postgres:localtest@localhost:55432/postgres .venv/Scripts/python -m pytest tests
```

`tests/local_supabase_roles.sql`은 Supabase 역할을 흉내 내는 로컬 전용 파일입니다. Supabase에는 실행하지 않습니다.
테스트는 P01 데모 기록을 지우고 다시 만들기 때문에, `TEST_DATABASE_URL`에 실제 Supabase 주소를 넣지 않습니다.

## 5. 접속 방식 (2026-12-09 결정)

- FastAPI는 **Postgres 접속 문자열(`DATABASE_URL`)** 로 Supabase에 접속합니다. service_role 키·REST 방식은 쓰지 않습니다.
- 이 접속은 RLS를 건너뛰므로 서버(`backend/.env`)에만 둡니다. 브라우저 키(anon) 차단은 그대로입니다.
- 이유: 같은 코드를 로컬 Postgres로 점검할 수 있습니다.
