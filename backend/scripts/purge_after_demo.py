"""시연이 끝난 뒤 서버 기록을 모두 지웁니다 (D-13 A, 2026-12-09).

    .venv/Scripts/python scripts/purge_after_demo.py          # 지울 행 수만 보여 줌 (지우지 않음)
    .venv/Scripts/python scripts/purge_after_demo.py --yes    # 실제로 지움

- 접속은 backend/.env의 DATABASE_URL을 씁니다. 실행 전에 화면에 찍히는 접속 대상(호스트·DB)을 확인하세요.
- source(real · demo · simulated)와 상관없이 participants를 모두 지웁니다.
  나머지 표는 participants를 지울 때 함께 지워집니다 (on delete cascade).
- 지운 뒤 표 10개가 모두 0행인지 확인하고, 하나라도 남으면 되돌립니다(한 트랜잭션).
- 표 구조(스키마)는 남깁니다. 다음 시연에 그대로 씁니다.

이 스크립트가 지우지 않는 것
- 브라우저에 남은 업로드 큐: 화면의 "내 기록 지우기" 또는 api의 clearSyncQueue()로 지웁니다.
- 브라우저·팀 PC로 내려받은 CSV 파일.
- Supabase가 따로 보관하는 백업 (D-32에서 정할 것).
"""

import argparse
import sys
from pathlib import Path
from urllib.parse import urlsplit

import psycopg

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app.config import settings  # noqa: E402

# 지울 순서와 상관없이 점검용 목록. participants 외에는 cascade로 지워집니다.
TABLES = (
    "participants",
    "share_settings",
    "calibrations",
    "calibration_values",
    "my_walks",
    "sessions",
    "sync_batches",
    "step_records",
    "events",
    "game_results",
)


def target(url: str) -> str:
    """비밀번호를 빼고 접속 대상만 보여 줍니다."""
    parts = urlsplit(url)
    return f"{parts.hostname}:{parts.port or 5432}{parts.path or '/'}"


def counts(conn: psycopg.Connection) -> dict[str, int]:
    return {t: conn.execute(f"select count(*) from {t}").fetchone()[0] for t in TABLES}


def show(title: str, rows: dict[str, int]) -> None:
    print(title)
    for table, n in rows.items():
        print(f"  {table:<20} {n:>8,}")


def main() -> int:
    parser = argparse.ArgumentParser(description="시연 후 서버 기록 전부 삭제 (D-13 A)")
    parser.add_argument("--yes", action="store_true", help="실제로 지웁니다. 없으면 행 수만 보여 줍니다")
    args = parser.parse_args()

    if not settings.database_url:
        print("DATABASE_URL이 없습니다. backend/.env를 확인하세요.", file=sys.stderr)
        return 2

    print(f"접속 대상: {target(settings.database_url)}")
    with psycopg.connect(settings.database_url, prepare_threshold=None, connect_timeout=5) as conn:
        before = counts(conn)
        show("지금 행 수", before)
        if not args.yes:
            print("지우지 않았습니다. 지우려면 --yes를 붙여 다시 실행하세요.")
            return 0

        with conn.transaction():
            deleted = conn.execute("delete from participants").rowcount
            after = counts(conn)
            left = {t: n for t, n in after.items() if n}
            if left:
                show("남은 행이 있어 되돌립니다", left)
                raise SystemExit(1)  # 트랜잭션 블록을 빠져나가며 되돌림
        print(f"participants {deleted}명을 지웠습니다.")
        show("지운 뒤 행 수", counts(conn))
    return 0


if __name__ == "__main__":
    sys.exit(main())
