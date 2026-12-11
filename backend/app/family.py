"""S-10 가족 화면의 한 주 요약 (REQ-12).

- 기간은 화면(api/family.js getFamilyDateRange)과 같은 '7일 전부터 오늘까지' 8칸입니다.
- 걸음 수 · 걸은 날은 daily_walks (유효 걸음, 앉아 있기 제외)와 같은 기준입니다.
- 평소와 달랐던 날 (2026-12-09 결정): 그날이 비교할 수 있는 날(평지 걷기 좌우 각 40걸음)이고,
  그 전에 비교할 수 있었던 가장 최근 날과 견줘 S-04 변화 기준(config.json change.thresholds)으로
  달라진 지표가 하나라도 있는 날. S-04 변화 안내와 같은 규칙입니다.
- 무엇이 달랐는지(문장)는 돌려주지 않고 날 수만 돌려줍니다 (S-10b "어떤 점이 달랐는지는 보내지 않아요").
- 나눌 내용 설정(share_settings)을 보고 숨기는 일은 화면이 합니다.
"""

from datetime import date, timedelta

import psycopg
from fastapi import APIRouter, Query
from pydantic import BaseModel

from . import sentences
from .change import METRIC_IDS, comparable_steps, seoul_today
from .config import settings
from .db import Conn, ParticipantId

router = APIRouter()

WEEK_DAYS = 8  # 7일 전 ~ 오늘
LOOKBACK_DAYS = 60  # 비교할 이전 날을 찾는 범위 (S-04 latest_comparable과 같음)


class FamilyWeek(BaseModel):
    date_from: date
    date_to: date
    weekly_steps: int
    walk_days: int
    different_days: int
    walked_by_day: list[bool]  # date_from부터 날짜순 8칸
    different_by_day: list[bool]  # 같은 8칸, 평소와 달랐던 날


def different_days(conn: psycopg.Connection, participant_id: str, days: list[date]) -> set[date]:
    """days 중 '평소와 달랐던 날'. 한 번의 조회로 계산합니다."""
    if not days:
        return set()
    rows = conn.execute(
        "select walk_date, steps_left, steps_right, contact_asymmetry_percent, steps_per_minute,"
        "       step_interval_variation_percent, heel_strike_percent"
        " from usual_metrics_by_day"
        " where participant_id = %s and source = %s and walk_date between %s and %s",
        (participant_id, settings.data_source, min(days) - timedelta(days=LOOKBACK_DAYS), max(days)),
    ).fetchall()
    need = comparable_steps()
    comparable = sorted(
        (r["walk_date"], {k: float(v) if v is not None else None for k, v in r.items() if k != "walk_date"})
        for r in rows
        if r["steps_left"] >= need and r["steps_right"] >= need
    )
    out = set()
    for i, (d, now) in enumerate(comparable):
        if d not in days or i == 0:
            continue
        before = comparable[i - 1][1]
        for metric in METRIC_IDS:
            if now[metric] is not None and before[metric] is not None and sentences.direction(
                    metric, now[metric], before[metric]):
                out.add(d)
                break
    return out


@router.get("/api/participants/{participant_id}/family/week")
def family_week(
    participant_id: ParticipantId, conn: Conn, on: date | None = Query(None, alias="date"),
) -> FamilyWeek:
    """API-17 가족에게 보이는 한 주 요약 (S-10a 미리 보기 · S-10b)."""
    today = on or seoul_today(conn)
    days = [today - timedelta(days=WEEK_DAYS - 1 - i) for i in range(WEEK_DAYS)]
    rows = conn.execute(
        "select walk_date, steps from daily_walks"
        " where participant_id = %s and source = %s and walk_date between %s and %s",
        (participant_id, settings.data_source, days[0], days[-1]),
    ).fetchall()
    steps = {r["walk_date"]: int(r["steps"] or 0) for r in rows}
    different = different_days(conn, participant_id, days)
    return FamilyWeek(
        date_from=days[0],
        date_to=days[-1],
        weekly_steps=sum(steps.values()),
        walk_days=sum(1 for d in days if steps.get(d, 0) > 0),
        different_days=len(different),
        walked_by_day=[steps.get(d, 0) > 0 for d in days],
        different_by_day=[d in different for d in days],
    )
