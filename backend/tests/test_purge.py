"""시연 후 전부 삭제 스크립트 점검 (D-13 A). 지워도 되는 로컬 DB에서만 돕니다."""

import os
import subprocess
import sys
from pathlib import Path

import pytest

from test_api import SEED, TEST_DB

pytestmark = pytest.mark.skipif(not TEST_DB, reason="TEST_DATABASE_URL 없음")

SCRIPT = Path(__file__).resolve().parent.parent / "scripts" / "purge_after_demo.py"


def run(*args):
    env = {**os.environ, "DATABASE_URL": TEST_DB, "PYTHONIOENCODING": "utf-8"}
    return subprocess.run([sys.executable, str(SCRIPT), *args], env=env, capture_output=True, text=True,
                          encoding="utf-8")


def participants():
    import psycopg

    with psycopg.connect(TEST_DB) as conn:
        return conn.execute("select count(*) from participants").fetchone()[0]


@pytest.fixture()
def seeded():
    import psycopg

    with psycopg.connect(TEST_DB, autocommit=True) as conn:
        conn.execute(SEED.read_text(encoding="utf-8"))
    yield
    with psycopg.connect(TEST_DB, autocommit=True) as conn:  # 다른 점검을 위해 데모를 되살림
        conn.execute(SEED.read_text(encoding="utf-8"))


def test_dry_run_keeps_rows(seeded):
    res = run()
    assert res.returncode == 0, res.stderr
    assert "지우지 않았습니다" in res.stdout
    assert "localtest" not in res.stdout  # 비밀번호를 찍지 않음
    assert participants() > 0


def test_yes_deletes_everything(seeded):
    res = run("--yes")
    assert res.returncode == 0, res.stderr
    tail = res.stdout.split("지운 뒤 행 수", 1)[1]
    numbers = [int(line.split()[-1].replace(",", "")) for line in tail.strip().splitlines()]
    assert len(numbers) == 10 and all(n == 0 for n in numbers)
    assert participants() == 0
