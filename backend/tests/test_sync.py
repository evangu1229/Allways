"""API-07 업로드 점검. test_api.py와 같은 조건(TEST_DATABASE_URL)에서만 돕니다."""

import uuid
from datetime import datetime, timedelta, timezone

import pytest

from test_api import TEST_DB, client, seoul_today  # noqa: F401  (client는 fixture)

pytestmark = pytest.mark.skipif(not TEST_DB, reason="TEST_DATABASE_URL 없음")

PID = "P07"


@pytest.fixture()
def fresh(client):  # noqa: F811
    client.delete(f"/api/participants/{PID}/records")
    return client


def make_batch(session_id, start, n_steps, first_step=1, events=None, batch_id=None):
    steps = []
    for i in range(n_steps):
        no = first_step + i
        side = "left" if no % 2 else "right"
        steps.append({
            "side": side, "step_no": no,
            "contact_at": (start + timedelta(seconds=no * 0.55)).isoformat(),
            "contact_at_ms": int(no * 550),
            "stance_sec": 0.62, "swing_sec": 0.48, "cycle_sec": 1.1,
            "strike_type": "heel", "valid": True, "label": "flat-walk",
            "pressure_forefoot_inner": 3, "pressure_forefoot_outer": 2, "pressure_heel": 5,
        })
    return {
        "batch_id": str(batch_id or uuid.uuid4()),
        "trigger": "auto",
        "session": {"session_id": str(session_id), "started_at": start.isoformat(),
                    "fw_version": "fw-test", "sample_rate_hz": 50},
        "covered_from": start.isoformat(),
        "covered_to": (start + timedelta(minutes=1)).isoformat(),
        "steps": steps,
        "events": events or [],
    }


def now_utc():
    return datetime.now(timezone.utc) - timedelta(minutes=5)


def test_saves_and_shows_in_today(fresh):
    session = uuid.uuid4()
    event = {"event_id": str(uuid.uuid4()), "occurred_at": now_utc().isoformat(), "t_ms": 1000,
             "type": "location_changed", "detail": {"state": "out"}}
    res = fresh.post(f"/api/participants/{PID}/sync", json=make_batch(session, now_utc(), 120, events=[event]))
    assert res.status_code == 200, res.text
    assert res.json() | {"batch_id": None} == {
        "batch_id": None, "duplicate": False, "steps_saved": 120, "steps_skipped": 0,
        "events_saved": 1, "events_skipped": 0,
    }
    today = fresh.get(f"/api/participants/{PID}/walks/today").json()
    assert today["steps"] == 120 and today["walk_date"] == seoul_today().isoformat()


def test_same_batch_twice_is_duplicate(fresh):
    batch = make_batch(uuid.uuid4(), now_utc(), 10)
    assert fresh.post(f"/api/participants/{PID}/sync", json=batch).json()["duplicate"] is False
    again = fresh.post(f"/api/participants/{PID}/sync", json=batch).json()
    assert again["duplicate"] is True and again["steps_saved"] == 0
    assert fresh.get(f"/api/participants/{PID}/walks/today").json()["steps"] == 10


def test_resent_steps_in_new_batch_are_skipped(fresh):
    session, start = uuid.uuid4(), now_utc()
    fresh.post(f"/api/participants/{PID}/sync", json=make_batch(session, start, 10))
    # 동기화 버튼: 앞 5걸음은 이미 받은 것, 뒤 5걸음은 새것
    res = fresh.post(f"/api/participants/{PID}/sync", json=make_batch(session, start, 10, first_step=6)).json()
    assert (res["steps_saved"], res["steps_skipped"]) == (5, 5)
    assert fresh.get(f"/api/participants/{PID}/walks/today").json()["steps"] == 15


def test_late_steps_accepted(fresh):
    three_days_ago = datetime.now(timezone.utc) - timedelta(days=3)
    res = fresh.post(f"/api/participants/{PID}/sync", json=make_batch(uuid.uuid4(), three_days_ago, 8))
    assert res.json()["steps_saved"] == 8
    day = (seoul_today() - timedelta(days=3)).isoformat()
    assert fresh.get(f"/api/participants/{PID}/walks/today", params={"date": day}).json()["steps"] == 8


def test_limits(fresh):
    session = uuid.uuid4()
    assert fresh.post(f"/api/participants/{PID}/sync", json=make_batch(session, now_utc(), 1000)).status_code == 200
    too_many = make_batch(session, now_utc(), 1001, first_step=2000)
    assert fresh.post(f"/api/participants/{PID}/sync", json=too_many).status_code == 422


@pytest.mark.parametrize("change", [
    lambda b: b["steps"][0].update(side="L"),
    lambda b: b["steps"][0].update(pressure_heel=7),
    lambda b: b["steps"][0].update(label="running"),
    lambda b: b["steps"][0].update(contact_at="2026-12-09T10:00:00"),  # 시간대 없음
    lambda b: b.update(trigger="manual"),
    lambda b: b["events"].append({"event_id": str(uuid.uuid4()), "occurred_at": now_utc().isoformat(),
                                  "type": "game_input", "detail": {"result": "bad"}}),
    lambda b: b["session"].update(calibration_id=str(uuid.uuid4())),  # 없는 보정 → DB가 거부
])
def test_rejects_bad_values(fresh, change):
    batch = make_batch(uuid.uuid4(), now_utc(), 3)
    change(batch)
    res = fresh.post(f"/api/participants/{PID}/sync", json=batch)
    assert res.status_code == 422, res.text
    # 거부된 묶음은 아무것도 남기지 않음
    assert fresh.get(f"/api/participants/{PID}/walks/today").json() is None


def test_other_participants_session_conflict(fresh):
    session = uuid.uuid4()
    fresh.post(f"/api/participants/{PID}/sync", json=make_batch(session, now_utc(), 2))
    res = fresh.post("/api/participants/P08/sync", json=make_batch(session, now_utc(), 2, first_step=50))
    assert res.status_code == 409
    fresh.delete("/api/participants/P08/records")


def upload_day(client, start, n_steps, label=None, cycle_sec=1.1):
    batch = make_batch(uuid.uuid4(), start, n_steps)
    for step in batch["steps"]:
        step["label"] = label
        step["cycle_sec"] = cycle_sec
    res = client.post(f"/api/participants/{PID}/sync", json=batch)
    assert res.status_code == 200, res.text


def test_unlabeled_steps_count_as_flat_walk(fresh):
    # 2026-12-09 결정: AI 동작 인식 연결 전까지 라벨 없는 유효 걸음 = 평지 걷기 (VW-02 · FN-01)
    upload_day(fresh, now_utc() - timedelta(days=1), 90)  # 좌우 각 45걸음
    upload_day(fresh, now_utc(), 90)
    body = fresh.get(f"/api/participants/{PID}/change").json()
    assert body["kind"] in ("changed", "similar") and body["compare_day"] == "어제"


def test_family_week_counts_different_days(fresh):
    upload_day(fresh, now_utc() - timedelta(days=2), 90)
    upload_day(fresh, now_utc() - timedelta(days=1), 90)                  # 그 전날과 같음 → 같은 날
    upload_day(fresh, now_utc(), 90, cycle_sec=0.9)                       # 분당 걸음 109 → 133 → 달라진 날
    upload_day(fresh, now_utc() - timedelta(days=3), 10, label="flat-walk")  # 40걸음 미만 → 비교 안 됨
    week = fresh.get(f"/api/participants/{PID}/family/week").json()
    assert len(week["walked_by_day"]) == 8 and week["walked_by_day"][-1] is True
    assert week["walk_days"] == 4 and week["weekly_steps"] == 90 * 3 + 10
    assert week["different_days"] == 1 and week["different_by_day"][-1] is True


def test_steps_without_strike_type_do_not_count_as_zero_heel(fresh):
    # 클립형 깔창(IMU만)은 착지 유형을 알 수 없음 → 뒤꿈치 %는 0%가 아니라 비어 있어야 함
    for days_ago in (1, 0):
        batch = make_batch(uuid.uuid4(), now_utc() - timedelta(days=days_ago), 90)
        for step in batch["steps"]:
            step.pop("strike_type")
            for key in ("pressure_forefoot_inner", "pressure_forefoot_outer", "pressure_heel"):
                step.pop(key)
        assert fresh.post(f"/api/participants/{PID}/sync", json=batch).status_code == 200
    today = fresh.get(f"/api/participants/{PID}/walks/today").json()
    assert today["heel_strike_percent"] is None and "0%" not in today["observation"]["title"]
    metrics = {m["id"]: m["status"] for m in fresh.get(f"/api/participants/{PID}/change").json()["metrics"]}
    assert metrics["first-contact"] == "collecting"
