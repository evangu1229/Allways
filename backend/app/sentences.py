"""S-03 비교 문장(comparison)과 오늘의 걸음 특징(observation). DB 없이 값만 받아 문장을 고릅니다.

규칙 근거
- 평소 = 오늘을 뺀 직전 3일 (기능명세서 REQ-05.1)
- 문장 = "무엇이 달라졌다 + 언제와 비교했다". 원인·위험·판단은 말하지 않음 (REQ-05.3)
- 금지 표현 검사: 근력 측정, 낙상 예측, 위험도 (REQ-07.1), 의료 진단 표현 (PRD p.22)

숫자 기준은 모두 출발값입니다. 우리 인솔로 팀원 테스트를 한 뒤 바꿉니다 (REQ-05.2).
"""

from dataclasses import dataclass

from .config import settings

# ---------------------------------------------------------------- 기준값 (config/config.json, NFR-06)
_rules = settings.rules
# 걸음 수 비교: 평소 이맘때 평균보다 이만큼(%) 많거나 적으면 "많이 / 적게"
COMPARISON_BAND_PERCENT = _rules["comparison"]["band_percent"]
# 비교에 필요한 기록 있는 날 수. 직전 3일 중 이보다 적으면 "기록을 모으는 중"
COMPARISON_MIN_DAYS = _rules["comparison"]["min_days"]
# 평소(또는 고른 날)와 다르다고 볼 차이. abs = 같은 단위의 차이(%p 등), pct = 기준 대비 %
# 순서가 곧 우선순위: 좌우 차이 → 분당 걸음 → 리듬 → 착지
CHANGE_THRESHOLDS = _rules["change"]["thresholds"]
# 오늘 특징 제목에서 좌우 차이를 말할 최소 크기(%)
OBSERVATION_ASYMMETRY_MIN = _rules["change"]["observation_asymmetry_min"]

# ---------------------------------------------------------------- 금지 표현 (REQ-07.1)
FORBIDDEN_WORDS = ("근력", "낙상", "위험", "진단", "질환", "치료")
SAFE_FALLBACK = "평소와 다른 걸음 변화가 있었어요."  # REQ-07.1 대체 표현


def is_allowed(text: str) -> bool:
    return not any(word in text for word in FORBIDDEN_WORDS)


def safe(text: str) -> str:
    """금지 표현이 섞이면 대체 문장으로 바꿉니다. 템플릿은 테스트로 미리 검사하지만 한 번 더 막습니다."""
    return text if is_allowed(text) else SAFE_FALLBACK


# ---------------------------------------------------------------- 문장 템플릿
COMPARISON_MORE = "오늘은 평소 이맘때보다 많이 걸었어요"
COMPARISON_SIMILAR = "오늘은 평소 이맘때와 비슷하게 걸었어요"
COMPARISON_LESS = "오늘은 평소 이맘때보다 적게 걸었어요"
COMPARISON_COLLECTING = "평소와 비교하려면 며칠 더 걸어 주세요"

TITLE_LONGER_STANCE = "{side}을 조금 더 오래 디뎠어요."
TITLE_HEEL_PERCENT = "뒤꿈치부터 닿은 걸음이 {percent}%였어요."
TITLE_COLLECTING = "오늘 걸음을 모으고 있어요."

NOTE_COLLECTING = "평소와 다른지는 기록을 더 모아야 알 수 있어요."
NOTE_NO_FLAT_WALK = "오늘은 평지 걷기 기록이 아직 없어 평소와 비교하지 않았어요."
NOTE_SIMILAR = "평소와 비슷해요."
NOTE_SIMILAR_MY_WALK = "내 걸음과 비슷해요."
# "{base}보다 …": base = 평소 / 내 걸음 / 어제 / 12월 3일 (S-04도 같은 문장을 씀, REQ-05.3)
CHANGE_PHRASES = {
    ("contact_asymmetry_percent", "up"): "{base}보다 왼발로 디디는 시간이 더 길어졌어요.",
    ("contact_asymmetry_percent", "down"): "{base}보다 오른발로 디디는 시간이 더 길어졌어요.",
    ("steps_per_minute", "up"): "{base}보다 분당 걸음이 많아졌어요.",
    ("steps_per_minute", "down"): "{base}보다 분당 걸음이 적어졌어요.",
    ("step_interval_variation_percent", "up"): "{base}보다 걸음 간격이 더 들쭉날쭉했어요.",
    ("step_interval_variation_percent", "down"): "{base}보다 걸음 간격이 더 일정했어요.",
    ("heel_strike_percent", "up"): "{base}보다 뒤꿈치부터 닿은 걸음이 많아졌어요.",
    ("heel_strike_percent", "down"): "{base}보다 뒤꿈치부터 닿은 걸음이 줄었어요.",
}
NOTE_CHANGES = {key: text.format(base="평소") for key, text in CHANGE_PHRASES.items()}


def change_sentence(metric: str, change: str, base: str) -> str:
    return safe(CHANGE_PHRASES[(metric, change)].format(base=base))


ALL_TEMPLATES = (
    COMPARISON_MORE, COMPARISON_SIMILAR, COMPARISON_LESS, COMPARISON_COLLECTING,
    TITLE_LONGER_STANCE.format(side="왼발"), TITLE_LONGER_STANCE.format(side="오른발"),
    TITLE_HEEL_PERCENT.format(percent=74), TITLE_COLLECTING,
    NOTE_COLLECTING, NOTE_NO_FLAT_WALK, NOTE_SIMILAR, NOTE_SIMILAR_MY_WALK, SAFE_FALLBACK,
    *(t.format(base=b) for t in CHANGE_PHRASES.values() for b in ("평소", "내 걸음", "어제", "12월 3일")),
)


# ---------------------------------------------------------------- comparison
def comparison_message(today_steps: int, usual_steps: list[int]) -> str:
    """오늘 지금까지 걸음 수 ↔ 직전 3일 중 기록 있는 날의 같은 시각까지 걸음 수.

    usual_steps: 기록 있는 날마다 같은 시각까지의 걸음 수. COMPARISON_MIN_DAYS보다 적으면 비교하지 않음.
    """
    if len(usual_steps) < COMPARISON_MIN_DAYS:
        return safe(COMPARISON_COLLECTING)
    mean = sum(usual_steps) / len(usual_steps)
    if mean == 0:
        return safe(COMPARISON_MORE if today_steps > 0 else COMPARISON_SIMILAR)
    diff_percent = (today_steps - mean) / mean * 100
    if diff_percent >= COMPARISON_BAND_PERCENT:
        return safe(COMPARISON_MORE)
    if diff_percent <= -COMPARISON_BAND_PERCENT:
        return safe(COMPARISON_LESS)
    return safe(COMPARISON_SIMILAR)


# ---------------------------------------------------------------- observation
@dataclass(frozen=True)
class Observation:
    title: str
    note: str


def observation_title(asymmetry_percent: float | None, heel_strike_percent: float | None) -> str:
    """오늘 값에서 눈에 띄는 것 하나. 좌우 디딘 시간 차이 → 착지 유형 순서.

    asymmetry_percent = (왼발 - 오른발) / 평균 × 100 (daily_walks와 같은 정의). 양수면 왼발이 더 김.
    """
    if asymmetry_percent is not None and abs(asymmetry_percent) >= OBSERVATION_ASYMMETRY_MIN:
        return safe(TITLE_LONGER_STANCE.format(side="왼발" if asymmetry_percent > 0 else "오른발"))
    if heel_strike_percent is not None:
        return safe(TITLE_HEEL_PERCENT.format(percent=round(heel_strike_percent)))
    return safe(TITLE_COLLECTING)


def direction(metric: str, today: float, mean: float) -> str | None:
    """today가 mean보다 기준 이상 크면 'up', 작으면 'down', 아니면 None."""
    rule = CHANGE_THRESHOLDS[metric]
    diff = today - mean
    if "abs" in rule:
        big = abs(diff) >= rule["abs"]
    else:
        big = mean != 0 and abs(diff) / abs(mean) * 100 >= rule["pct"]
    if not big:
        return None
    return "up" if diff > 0 else "down"


def first_change(today: dict, base: dict) -> tuple[str, str] | None:
    """기준을 처음 넘는 (지표, 'up'|'down'). 좌우 차이 → 분당 걸음 → 리듬 → 착지 순서."""
    for metric in CHANGE_THRESHOLDS:
        today_value, base_value = today.get(metric), base.get(metric)
        if today_value is None or base_value is None:
            continue
        change = direction(metric, float(today_value), float(base_value))
        if change:
            return metric, change
    return None


def observation_note(today_flat: dict | None, usual: dict[str, float], usual_days: int,
                     my_walk: dict[str, float] | None = None) -> str:
    """오늘 평지 걷기 지표 ↔ 3일 평소. 차이가 기준을 넘는 첫 지표 하나만 말합니다.

    today_flat: usual_metrics_by_day의 오늘 행 (없으면 None)
    usual: usual_3days()의 metric → mean_value
    usual_days: usual_3days()의 day_count (좌우 각 40걸음 이상인 날 수)
    my_walk: 가장 최근 내 걸음의 같은 지표. 평소가 3일 미만이면 임시 평소로 씀 (REQ-05.1 S-12-5)
    """
    if usual_days >= COMPARISON_MIN_DAYS:
        base, base_name, similar = usual, "평소", NOTE_SIMILAR
    elif my_walk:
        base, base_name, similar = my_walk, "내 걸음", NOTE_SIMILAR_MY_WALK
    else:
        return safe(NOTE_COLLECTING)
    if not today_flat:
        return safe(NOTE_NO_FLAT_WALK)
    found = first_change(today_flat, base)
    if found:
        return change_sentence(*found, base_name)
    return safe(similar)


def build_observation(asymmetry_percent, heel_strike_percent, today_flat, usual, usual_days,
                      my_walk=None) -> Observation:
    return Observation(
        title=observation_title(asymmetry_percent, heel_strike_percent),
        note=observation_note(today_flat, usual, usual_days, my_walk),
    )
