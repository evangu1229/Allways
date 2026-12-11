"""API 점검. 지워도 되는 DB에서만 돌립니다 (P01 데모 기록을 지우고 다시 만듭니다).

    TEST_DATABASE_URL=postgresql://... .venv/Scripts/python -m pytest tests

TEST_DATABASE_URL이 없으면 건너뜁니다. 실제 Supabase 프로젝트 주소를 넣지 마세요.
"""

import os
from datetime import date, timedelta
from pathlib import Path

import pytest

TEST_DB = os.environ.get("TEST_DATABASE_URL")
pytestmark = pytest.mark.skipif(not TEST_DB, reason="TEST_DATABASE_URL 없음")

if TEST_DB:
    os.environ["DATABASE_URL"] = TEST_DB
    os.environ["DATA_SOURCE"] = "demo"

SEED = Path(__file__).resolve().parent.parent / "supabase" / "seed_demo.sql"


@pytest.fixture()
def client():
    import psycopg
    from fastapi.testclient import TestClient

    from app.main import app

    with psycopg.connect(TEST_DB, autocommit=True) as conn:
        conn.execute(SEED.read_text(encoding="utf-8"))
        conn.execute("delete from share_settings where participant_id = 'P01'")
    return TestClient(app)


def seoul_today() -> date:
    import psycopg

    with psycopg.connect(TEST_DB) as conn:
        return conn.execute("select (now() at time zone 'Asia/Seoul')::date").fetchone()[0]


def test_health(client):
    assert client.get("/api/health").json() == {"ok": True, "data_source": "demo"}


def test_today_walk(client):
    body = client.get("/api/participants/P01/walks/today").json()
    assert body["walk_date"] == seoul_today().isoformat()
    assert body["steps"] > 0
    assert len(body["minutes_by_two_hours"]) == 12
    assert isinstance(body["contact_left_sec"], float)
    assert 1 <= body["pressure_right_forefoot_inner"] <= 5


def test_rest_day_is_null(client):
    rest_day = seoul_today() - timedelta(days=4)
    res = client.get("/api/participants/P01/walks/today", params={"date": rest_day.isoformat()})
    assert res.status_code == 200 and res.json() is None


def test_week(client):
    today = seoul_today()
    days = client.get("/api/participants/P01/walks/week").json()
    assert len(days) == 7
    assert date.fromisoformat(days[0]["date"]).weekday() == 0  # 월요일부터
    flagged = [d for d in days if d["is_today"]]
    assert len(flagged) == 1 and flagged[0]["date"] == today.isoformat() and flagged[0]["walked"]
    rest_day = (today - timedelta(days=4)).isoformat()
    for d in days:
        if d["date"] == rest_day:
            assert d["walked"] is False
        if d["date"] > today.isoformat():
            assert d["walked"] is False


def test_analysis_progress(client):
    body = client.get("/api/participants/P01/analysis-progress").json()
    assert body["required_steps"] == 20
    assert body["left_steps"] > 250 and body["right_steps"] > 250


def test_share_settings_round_trip(client):
    assert client.get("/api/participants/P01/share-settings").json() == {
        "share_steps": False, "share_walk_days": False, "share_different_days": False,
    }
    new = {"share_steps": True, "share_walk_days": False, "share_different_days": True}
    assert client.put("/api/participants/P01/share-settings", json=new).json() == new
    assert client.get("/api/participants/P01/share-settings").json() == new

    import psycopg

    with psycopg.connect(TEST_DB) as conn:
        detail = conn.execute(
            "select detail from events where participant_id = 'P01' and type = 'share_changed'"
            " order by created_at desc limit 1"
        ).fetchone()[0]
    assert detail == new


def test_rejects_bad_input(client):
    assert client.get("/api/participants/홍길동/walks/today").status_code == 422
    assert client.get("/api/participants/P01/walks/today", params={"date": "어제"}).status_code == 422
    bad = client.put("/api/participants/P01/share-settings", json={"share_steps": "네"})
    assert bad.status_code == 422


def test_delete_records(client):
    assert client.delete("/api/participants/P01/records").status_code == 204
    assert client.get("/api/participants/P01/walks/today").json() is None
    assert client.get("/api/participants/P01/analysis-progress").json()["left_steps"] == 0
    assert not any(d["walked"] for d in client.get("/api/participants/P01/walks/week").json())
    # 지운 뒤에도 공유 설정 저장은 됩니다 (참여자 행을 다시 만듦)
    new = {"share_steps": True, "share_walk_days": True, "share_different_days": False}
    assert client.put("/api/participants/P01/share-settings", json=new).status_code == 200


def test_today_sentences(client):
    from app import sentences as s

    body = client.get("/api/participants/P01/walks/today").json()
    # 시드는 직전 3일 모두 기록이 있음 (4일 전만 쉼) → 비교 문장 3종 중 하나
    assert body["comparison"]["message"] in (s.COMPARISON_MORE, s.COMPARISON_SIMILAR, s.COMPARISON_LESS)
    assert body["comparison"]["baseline_date"] == (seoul_today() - timedelta(days=3)).isoformat()
    obs = body["observation"]
    assert obs["title"] and obs["note"] in (s.NOTE_SIMILAR, *s.NOTE_CHANGES.values())
    assert all(s.is_allowed(t) for t in (body["comparison"]["message"], obs["title"], obs["note"]))


def test_past_day_compares_whole_days(client):
    from app import sentences as s

    # 3일 전 기준으로는 직전 3일(4~6일 전) 중 4일 전이 쉰 날 → 기록 있는 날 2일 → 모으는 중
    day = (seoul_today() - timedelta(days=3)).isoformat()
    body = client.get("/api/participants/P01/walks/today", params={"date": day}).json()
    assert body["comparison"]["message"] == s.COMPARISON_COLLECTING
    assert body["observation"]["note"] == s.NOTE_COLLECTING
