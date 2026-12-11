"""S-04 변화 API 점검. 시드(seed_demo.sql)는 직전 6일 중 4일 전만 쉬고, 날마다 좌우 각 300~600걸음."""

from datetime import timedelta

import pytest

from test_api import TEST_DB, client, seoul_today  # noqa: F401  (client는 fixture)

pytestmark = pytest.mark.skipif(not TEST_DB, reason="TEST_DATABASE_URL 없음")

BASE = "/api/participants/P01/change"


def test_days(client):  # noqa: F811
    today = seoul_today()
    days = client.get(f"{BASE}/days").json()
    dates = [d["date"] for d in days]
    assert dates[0] == (today - timedelta(days=1)).isoformat()      # 최근 날부터
    assert (today - timedelta(days=4)).isoformat() not in dates       # 쉰 날은 없음
    assert days[0]["label"].startswith("어제 · ") and days[0]["comparable"] and days[0]["steps"] > 0
    older = client.get(f"{BASE}/days", params={"before": dates[-1]}).json()
    assert all(d["date"] < dates[-1] for d in older)


def test_overview_default_is_yesterday(client):  # noqa: F811
    body = client.get(BASE).json()
    assert body["kind"] in ("changed", "similar")
    assert body["compare_day"] == "어제" and body["compare_date_iso"] == (seoul_today() - timedelta(days=1)).isoformat()
    ids = {m["id"] for m in body["metrics"]} | {c["id"] for c in body.get("changes") or []}
    assert ids == {"contact-time", "rhythm", "cadence", "first-contact"}
    for c in body.get("changes") or []:
        assert c["summary"].startswith("어제보다") and c["bar_max"] >= c["after"]["value"]


def test_overview_picked_day(client):  # noqa: F811
    day = seoul_today() - timedelta(days=2)
    body = client.get(BASE, params={"compare_date": day.isoformat()}).json()
    assert body["compare_day"] == f"{day.month}월 {day.day}일"


def test_overview_empty_for_new_person(client):  # noqa: F811
    client.delete("/api/participants/P05/records")
    assert client.get("/api/participants/P05/change").json() == {
        "kind": "empty", "required_steps": 40, "compare_date_iso": None, "compare_day": None, "compare_date": None,
        "progress": None, "changes": None, "metrics": None, "next_step": None,
    }


def test_detail(client):  # noqa: F811
    today = seoul_today()
    before = today - timedelta(days=3)
    body = client.get(f"{BASE}/detail", params={"before": before.isoformat()}).json()
    assert body["kind"] == "detail" and body["after"]["name"] == "오늘"
    assert body["before"]["name"] == f"{before.month}월 {before.day}일"
    assert body["contact_time"]["before"]["left_sec"] > 0
    assert body["amount"]["after"]["steps"] > 0
    assert body["headline"].startswith(body["before"]["name"])


def test_korean_particles():
    from app.change import with_and, with_topic

    assert with_and("어제") == "어제와" and with_and("12월 3일") == "12월 3일과" and with_and("12월 2일") == "12월 2일과"
    assert with_topic("오늘") == "오늘은" and with_topic("12월 5일") == "12월 5일은" and with_and("P1") == "P1과"
