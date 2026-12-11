"""1분 업로드 · 동기화 버튼 (D-42 A, D-43 A, D-06 A).

브라우저가 걸음 요약과 이벤트를 묶음(batch)으로 보냅니다. 원시값(frames)은 받지 않습니다 (REQ-07.2).
- 같은 batch_id가 다시 오면 아무것도 저장하지 않고 duplicate=true를 돌려줍니다 (재전송 안전).
- 걸음은 (session_id, side, step_no), 이벤트는 event_id가 겹치면 건너뜁니다.
- 늦게 도착한 기록도 기간 제한 없이 받습니다 (2026-12-09 결정).
- 한 묶음 상한: 걸음 MAX_STEPS_PER_BATCH(1000), 이벤트 MAX_EVENTS_PER_BATCH(200). 넘으면 422.
"""

import json
from typing import Annotated, Literal
from uuid import UUID

import psycopg
from fastapi import APIRouter, HTTPException
from pydantic import AwareDatetime, BaseModel, Field, model_validator

from .config import settings
from .db import Conn, ParticipantId, ensure_participant

router = APIRouter()

Side = Literal["left", "right"]
Label = Literal["flat-walk", "slow-walk", "stairs-up", "stairs-down", "standing", "sitting", "shake-drop", "other"]
EventType = Literal[
    "label_start", "label_end", "gap", "reconnect", "calibration", "baseline_set", "change_notice",
    "suggestion_shown", "suggestion_approved", "suggestion_dismissed", "share_changed", "game_input",
    "location_changed",
]
Pressure = Annotated[int, Field(ge=1, le=5)]
Sec = Annotated[float, Field(ge=0, le=99.999)]  # numeric(6,3)


class SyncSession(BaseModel):
    """연결 1회 (TBL-04). 같은 연결의 묶음마다 같이 보냅니다. 처음 오면 만들고, 다음부터는 ended_at만 갱신합니다."""

    session_id: UUID
    calibration_id: UUID | None = None
    fw_version: str | None = Field(None, max_length=80)
    dashboard_version: str | None = Field(None, max_length=80)
    packet_format: str | None = Field(None, max_length=80)
    sample_rate_hz: int = Field(50, ge=1, le=1000)
    r_divider: list[int] | None = Field(None, max_length=8)
    started_at: AwareDatetime
    ended_at: AwareDatetime | None = None


class StepIn(BaseModel):
    """걸음 1회 (TBL-06). 열 이름은 step_records·CSV와 같습니다 (대응표 4절)."""

    side: Side
    step_no: int = Field(ge=0)
    contact_at: AwareDatetime
    contact_at_ms: int = Field(ge=0)
    stance_sec: Sec | None = None
    swing_sec: Sec | None = None
    cycle_sec: Sec | None = None
    strike_type: Literal["heel", "forefoot", "unclear"] | None = None
    inner_outer_ratio: Annotated[float, Field(ge=0, le=99999.999)] | None = None
    impact_peak_g: Annotated[float, Field(ge=0, le=999.999)] | None = None
    pressure_forefoot_inner: Pressure | None = None
    pressure_forefoot_outer: Pressure | None = None
    pressure_heel: Pressure | None = None
    valid: bool
    label: Label | None = None
    detector: str = Field("rule", max_length=80)


class EventIn(BaseModel):
    """상태 변화 1회 (TBL-07). detail 형식은 DB 설계 v3 5절."""

    event_id: UUID
    occurred_at: AwareDatetime
    t_ms: int | None = Field(None, ge=0)
    type: EventType
    detail: dict | None = None
    note: str | None = Field(None, max_length=500)

    @model_validator(mode="after")
    def check_detail(self):
        detail = self.detail or {}
        if self.type == "game_input" and detail.get("result") not in ("hit", "early", "late", "miss"):
            raise ValueError("game_input의 detail.result는 hit · early · late · miss 중 하나여야 합니다")
        if self.type == "location_changed" and detail.get("state") not in ("in", "out"):
            raise ValueError("location_changed의 detail.state는 in · out 중 하나여야 합니다")
        return self


class SyncBatchIn(BaseModel):
    batch_id: UUID  # 브라우저가 만들고, 다시 보낼 때도 같은 값을 씀
    trigger: Literal["auto", "sync-button"]
    session: SyncSession
    covered_from: AwareDatetime | None = None
    covered_to: AwareDatetime | None = None
    disconnected_sec: Annotated[float, Field(ge=0, le=9999999.9)] | None = None
    steps: list[StepIn] = Field(default_factory=list, max_length=settings.max_steps_per_batch)
    events: list[EventIn] = Field(default_factory=list, max_length=settings.max_events_per_batch)


class SyncResult(BaseModel):
    batch_id: UUID
    duplicate: bool  # 이미 받은 묶음이면 true (아무것도 저장하지 않음)
    steps_saved: int
    steps_skipped: int  # 이미 저장된 걸음
    events_saved: int
    events_skipped: int


STEP_COLUMNS = [name for name in StepIn.model_fields]
STEP_TYPES = {
    "side": "text", "step_no": "int", "contact_at": "timestamptz", "contact_at_ms": "int",
    "stance_sec": "numeric", "swing_sec": "numeric", "cycle_sec": "numeric", "strike_type": "text",
    "inner_outer_ratio": "numeric", "impact_peak_g": "numeric", "pressure_forefoot_inner": "smallint",
    "pressure_forefoot_outer": "smallint", "pressure_heel": "smallint", "valid": "boolean",
    "label": "text", "detector": "text",
}
STEP_RECORD = ", ".join(f"{c} {STEP_TYPES[c]}" for c in STEP_COLUMNS)
STEP_LIST = ", ".join(STEP_COLUMNS)

DB_INPUT_ERRORS = (
    psycopg.errors.CheckViolation,
    psycopg.errors.ForeignKeyViolation,
    psycopg.errors.NumericValueOutOfRange,
)


@router.post("/api/participants/{participant_id}/sync")
def sync_batch(participant_id: ParticipantId, body: SyncBatchIn, conn: Conn) -> SyncResult:
    """API-07 걸음·이벤트 묶음 저장. 한 묶음은 한 트랜잭션입니다 (중간에 실패하면 아무것도 남지 않음)."""
    try:
        return _save(conn, participant_id, body)
    except DB_INPUT_ERRORS as error:
        # 예: 없는 calibration_id. 트랜잭션은 get_conn이 되돌립니다.
        raise HTTPException(status_code=422, detail=f"저장할 수 없는 값입니다: {error.diag.message_primary}") from error


def _save(conn: psycopg.Connection, participant_id: str, body: SyncBatchIn) -> SyncResult:
    source = settings.data_source
    ensure_participant(conn, participant_id)

    s = body.session
    owner = conn.execute("select participant_id from sessions where session_id = %s", (s.session_id,)).fetchone()
    if owner and owner["participant_id"] != participant_id:
        raise HTTPException(status_code=409, detail="다른 참여자의 연결(session_id)입니다.")
    conn.execute(
        "insert into sessions (session_id, participant_id, source, calibration_id, fw_version, dashboard_version,"
        "                      packet_format, sample_rate_hz, r_divider, started_at, ended_at)"
        " values (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)"
        " on conflict (session_id) do update set ended_at = coalesce(excluded.ended_at, sessions.ended_at)",
        # dashboard_version을 보내지 않으면 지금 서버의 config.json 버전을 남김 (NFR-06)
        (s.session_id, participant_id, source, s.calibration_id, s.fw_version,
         s.dashboard_version or settings.rules["version"],
         s.packet_format, s.sample_rate_hz, s.r_divider, s.started_at, s.ended_at),
    )

    new_batch = conn.execute(
        "insert into sync_batches (batch_id, participant_id, source, session_id, trigger,"
        "                          covered_from, covered_to, disconnected_sec)"
        " values (%s, %s, %s, %s, %s, %s, %s, %s)"
        " on conflict (batch_id) do nothing returning batch_id",
        (body.batch_id, participant_id, source, s.session_id, body.trigger,
         body.covered_from, body.covered_to, body.disconnected_sec),
    ).fetchone()
    if new_batch is None:
        return SyncResult(batch_id=body.batch_id, duplicate=True,
                          steps_saved=0, steps_skipped=0, events_saved=0, events_skipped=0)

    steps_saved = 0
    if body.steps:
        steps_json = json.dumps([step.model_dump(mode="json") for step in body.steps])
        steps_saved = conn.execute(
            f"with ins as ("
            f"  insert into step_records (participant_id, source, session_id, batch_id, {STEP_LIST})"
            f"  select %s, %s, %s, %s, {STEP_LIST} from jsonb_to_recordset(%s::jsonb) as r({STEP_RECORD})"
            f"  on conflict (session_id, side, step_no) do nothing returning 1"
            f") select count(*)::int as n from ins",
            (participant_id, source, s.session_id, body.batch_id, steps_json),
        ).fetchone()["n"]

    events_saved = 0
    if body.events:
        events_json = json.dumps([event.model_dump(mode="json") for event in body.events])
        events_saved = conn.execute(
            "with ins as ("
            "  insert into events (event_id, participant_id, source, session_id, batch_id, occurred_at, t_ms, type, detail, note)"
            "  select event_id, %s, %s, %s, %s, occurred_at, t_ms, type, detail, note"
            "  from jsonb_to_recordset(%s::jsonb)"
            "    as r(event_id uuid, occurred_at timestamptz, t_ms int, type text, detail jsonb, note text)"
            "  on conflict (event_id) do nothing returning 1"
            ") select count(*)::int as n from ins",
            (participant_id, source, s.session_id, body.batch_id, events_json),
        ).fetchone()["n"]

    conn.execute(
        "update sync_batches set step_count = %s, event_count = %s where batch_id = %s",
        (steps_saved, events_saved, body.batch_id),
    )
    return SyncResult(
        batch_id=body.batch_id, duplicate=False,
        steps_saved=steps_saved, steps_skipped=len(body.steps) - steps_saved,
        events_saved=events_saved, events_skipped=len(body.events) - events_saved,
    )
