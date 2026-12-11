"""문장 규칙 점검. DB 없이 돕니다."""

import pytest

from app import sentences as s


@pytest.mark.parametrize("text", s.ALL_TEMPLATES)
def test_templates_pass_forbidden_check(text):
    assert s.is_allowed(text)


def test_safe_replaces_forbidden():
    assert s.safe("낙상 위험이 커졌어요") == s.SAFE_FALLBACK
    assert s.safe("평소와 비슷해요.") == "평소와 비슷해요."


@pytest.mark.parametrize(
    ("today", "usual", "expected"),
    [
        (1200, [1000, 1000, 1000], s.COMPARISON_MORE),       # +20% 경계는 "많이"
        (1199, [1000, 1000, 1000], s.COMPARISON_SIMILAR),
        (800, [1000, 1000, 1000], s.COMPARISON_LESS),        # −20% 경계는 "적게"
        (801, [1000, 1000, 1000], s.COMPARISON_SIMILAR),
        (500, [1000, 1000], s.COMPARISON_COLLECTING),        # 기록 있는 날 2일
        (0, [], s.COMPARISON_COLLECTING),
        (10, [0, 0, 0], s.COMPARISON_MORE),
        (0, [0, 0, 0], s.COMPARISON_SIMILAR),
    ],
)
def test_comparison(today, usual, expected):
    assert s.comparison_message(today, usual) == expected


def test_title_order():
    assert s.observation_title(-6.0, 74.0) == "오른발을 조금 더 오래 디뎠어요."
    assert s.observation_title(5.0, 74.0) == "왼발을 조금 더 오래 디뎠어요."
    assert s.observation_title(4.9, 73.6) == "뒤꿈치부터 닿은 걸음이 74%였어요."
    assert s.observation_title(None, None) == s.TITLE_COLLECTING


USUAL = {
    "contact_asymmetry_percent": 0.0,
    "steps_per_minute": 110.0,
    "step_interval_variation_percent": 3.0,
    "heel_strike_percent": 70.0,
}


def test_note_needs_three_days():
    assert s.observation_note(dict(USUAL), USUAL, 2) == s.NOTE_COLLECTING


def test_note_without_flat_walk_today():
    assert s.observation_note(None, USUAL, 3) == s.NOTE_NO_FLAT_WALK


def test_note_similar():
    today = {**USUAL, "contact_asymmetry_percent": 4.9, "steps_per_minute": 118.0}
    assert s.observation_note(today, USUAL, 3) == s.NOTE_SIMILAR


def test_note_first_change_wins():
    # 좌우 차이와 착지가 모두 기준을 넘으면 좌우 차이를 말함
    today = {**USUAL, "contact_asymmetry_percent": -5.0, "heel_strike_percent": 95.0}
    assert s.observation_note(today, USUAL, 3) == "평소보다 오른발로 디디는 시간이 더 길어졌어요."


def test_note_percent_rule():
    today = {**USUAL, "steps_per_minute": 119.0}
    assert s.observation_note(today, USUAL, 3) == "평소보다 분당 걸음이 많아졌어요."


def test_note_uses_my_walk_when_usual_missing():
    my_walk = {**USUAL, "steps_per_minute": 100.0}
    assert s.observation_note(dict(USUAL), {}, 1, my_walk) == "내 걸음보다 분당 걸음이 많아졌어요."
    assert s.observation_note(dict(USUAL), {}, 1, dict(USUAL)) == s.NOTE_SIMILAR_MY_WALK
    assert s.observation_note(dict(USUAL), {}, 1, None) == s.NOTE_COLLECTING


def test_my_walk_stats():
    from app.records import my_walk_stats

    steps = []
    for i in range(40):
        steps.append({"side": "left", "stance_sec": 0.66, "cycle_sec": 1.0, "strike_type": "heel"})
        steps.append({"side": "right", "stance_sec": 0.60, "cycle_sec": 1.2, "strike_type": "forefoot" if i % 4 else "heel"})
    st = my_walk_stats(steps)
    assert st["steps_used_left"] == 40 and st["steps_used_right"] == 40
    assert st["contact_asymmetry_percent_mean"] == round((0.66 - 0.60) / 0.63 * 100, 2)
    assert st["contact_asymmetry_percent_sd"] == 0  # 20걸음 묶음 2개가 같은 값
    assert st["heel_strike_percent"] == 62.5 and st["forefoot_strike_percent"] == 37.5
