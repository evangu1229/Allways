"""보정·내 걸음·게임 결과·기준값 API 점검. test_api.py와 같은 조건(TEST_DATABASE_URL)에서만 돕니다."""

import uuid
from datetime import datetime, timedelta, timezone

import pytest

from test_api import TEST_DB, client  # noqa: F401  (client는 fixture)
from test_sync import make_batch

pytestmark = pytest.mark.skipif(not TEST_DB, reason="TEST_DATABASE_URL 없음")

PID = "P08"


@pytest.fixture()
def fresh(client):  # noqa: F811
    client.delete(f"/api/participants/{PID}/records")
    client.delete("/api/participants/P06/records")
    return client


def now():
    return datetime.now(timezone.utc) - timedelta(minutes=10)


def calibration(cid=None, posture="standing"):
    return {
        "calibration_id": str(cid or uuid.uuid4()), "posture": posture, "context": "calibration",
        "checks_passed": {"tiptoe": True, "heel": True, "outer-edge": True},
        "calibrated_at": now().isoformat(),
        "values": [{"side": s, "channel": c, "unloaded_raw": 120, "loaded_raw": 2400}
                   for s in ("left", "right") for c in ("p1_inner", "p2_outer", "p3_heel")],
    }


def test_config(client):  # noqa: F811
    body = client.get("/api/config").json()
    assert body["version"] and body["comparison"]["band_percent"] == 20
    assert body["sync"]["max_steps_per_batch"] == 1000


def test_calibration_save_latest_duplicate(fresh):
    body = calibration()
    res = fresh.post(f"/api/participants/{PID}/calibrations", json=body)
    assert res.status_code == 200, res.text
    assert res.json() == {"id": body["calibration_id"], "duplicate": False}
    assert fresh.post(f"/api/participants/{PID}/calibrations", json=body).json()["duplicate"] is True
    latest = fresh.get(f"/api/participants/{PID}/calibrations/latest").json()
    assert latest["calibration_id"] == body["calibration_id"] and len(latest["values"]) == 6
    assert fresh.get(f"/api/participants/{PID}/calibrations/latest", params={"posture": "seated"}).json() is None
    # 다른 참여자가 같은 ID로 보내면 409
    assert fresh.post("/api/participants/P06/calibrations", json=body).status_code == 409


def test_calibration_rejects_duplicate_sensor(fresh):
    body = calibration()
    body["values"].append(body["values"][0])
    assert fresh.post(f"/api/participants/{PID}/calibrations", json=body).status_code == 422


def test_session_can_point_to_calibration(fresh):
    cal = calibration()
    fresh.post(f"/api/participants/{PID}/calibrations", json=cal)
    batch = make_batch(uuid.uuid4(), now(), 4)
    batch["session"]["calibration_id"] = cal["calibration_id"]
    assert fresh.post(f"/api/participants/{PID}/sync", json=batch).status_code == 200


def upload_walk(client, n_steps):  # noqa: F811
    session = uuid.uuid4()
    res = client.post(f"/api/participants/{PID}/sync", json=make_batch(session, now(), n_steps))
    assert res.status_code == 200, res.text
    return session


def test_my_walk_from_uploaded_steps(fresh):
    session = upload_walk(fresh, 90)  # 좌우 각 45걸음
    body = {"my_walk_id": str(uuid.uuid4()), "session_id": str(session), "shoe_note": "운동화"}
    res = fresh.post(f"/api/participants/{PID}/my-walks", json=body)
    assert res.status_code == 200, res.text
    walk = res.json()["my_walk"]
    assert walk["steps_used_left"] == 45 and walk["steps_used_right"] == 45
    assert walk["stance_left_sec_mean"] == 0.62 and walk["heel_strike_percent"] == 100
    assert round(walk["steps_per_minute_mean"]) == round(120 / 1.1)
    assert walk["contact_asymmetry_percent_mean"] == 0
    # 다시 보내면 같은 행, 새로 만들지 않음
    again = fresh.post(f"/api/participants/{PID}/my-walks", json=body).json()
    assert again["duplicate"] is True and again["my_walk"]["my_walk_id"] == body["my_walk_id"]
    current = fresh.get(f"/api/participants/{PID}/my-walks/current").json()
    assert current["my_walk_id"] == body["my_walk_id"] and current["shoe_note"] == "운동화"


def test_my_walk_needs_enough_steps(fresh):
    session = upload_walk(fresh, 30)  # 좌우 각 15걸음 < 20 (config my_walk.steps_per_side)
    res = fresh.post(f"/api/participants/{PID}/my-walks",
                     json={"my_walk_id": str(uuid.uuid4()), "session_id": str(session)})
    assert res.status_code == 422 and "모자랍니다" in res.json()["detail"]


def test_my_walk_needs_uploaded_session(fresh):
    res = fresh.post(f"/api/participants/{PID}/my-walks",
                     json={"my_walk_id": str(uuid.uuid4()), "session_id": str(uuid.uuid4())})
    assert res.status_code == 422


def test_my_walk_is_temporary_usual(fresh):
    from app import sentences as s

    session = upload_walk(fresh, 90)
    fresh.post(f"/api/participants/{PID}/my-walks", json={"my_walk_id": str(uuid.uuid4()), "session_id": str(session)})
    today = fresh.get(f"/api/participants/{PID}/walks/today").json()
    # 평소(3일)는 없지만 내 걸음이 있으므로 "모으는 중"이 아니라 내 걸음과 비교
    assert today["observation"]["note"] == s.NOTE_SIMILAR_MY_WALK


def game(game="drum", **extra):
    return {"game_result_id": str(uuid.uuid4()), "game": game, "success_count": 18, "attempt_count": 20,
            "ended_at": now().isoformat(), **extra}


def test_game_results(fresh):
    drum = game(drum_max_bpm=96, drum_mean_offset_ms=-35.5)
    assert fresh.post(f"/api/participants/{PID}/game-results", json=drum).json()["duplicate"] is False
    assert fresh.post(f"/api/participants/{PID}/game-results", json=drum).json()["duplicate"] is True
    fresh.post(f"/api/participants/{PID}/game-results",
               json=game("fishing", fishing_longest_hold_sec=4.2, detail={"fish": "mackerel"}))
    rows = fresh.get(f"/api/participants/{PID}/game-results", params={"game": "drum"}).json()
    assert len(rows) == 1 and rows[0]["drum_max_bpm"] == 96
    assert len(fresh.get(f"/api/participants/{PID}/game-results").json()) == 2


@pytest.mark.parametrize("bad", [
    game("fishing", drum_max_bpm=90),        # 드럼 값은 드럼에만
    game(success_count=21, attempt_count=20),
    game(session_id=str(uuid.uuid4())),      # 업로드되지 않은 연결
])
def test_game_result_rejects(fresh, bad):
    assert fresh.post(f"/api/participants/{PID}/game-results", json=bad).status_code == 422
