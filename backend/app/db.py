"""Supabase(Postgres) 접속. 요청마다 연결을 열고 닫습니다.

- DATABASE_URL은 Supabase 대시보드 [Connect]의 접속 문자열입니다. backend/.env에만 둡니다.
- 이 접속은 DB 소유자 권한이라 RLS를 건너뜁니다(service_role 키와 같은 위치). 브라우저에 절대 넘기지 않습니다.
- Supabase pooler(트랜잭션 모드)는 prepared statement를 지원하지 않아 prepare_threshold=None으로 끕니다.
"""

from collections.abc import Iterator
from typing import Annotated

import psycopg
from fastapi import Depends, HTTPException, Path
from psycopg.rows import dict_row

from .config import settings


def get_conn() -> Iterator[psycopg.Connection]:
    if not settings.database_url:
        raise HTTPException(status_code=503, detail="DATABASE_URL이 설정되지 않았습니다 (backend/.env).")
    try:
        conn = psycopg.connect(
            settings.database_url,
            row_factory=dict_row,
            prepare_threshold=None,
            connect_timeout=5,
        )
    except psycopg.OperationalError as error:
        raise HTTPException(status_code=503, detail="DB에 연결하지 못했습니다.") from error
    try:
        with conn:  # 예외 없이 끝나면 commit, 예외면 rollback
            yield conn
    finally:
        conn.close()


Conn = Annotated[psycopg.Connection, Depends(get_conn)]
# 가명 ID만 받습니다 (participants CHECK와 같은 규칙, REQ-07.2)
ParticipantId = Annotated[str, Path(pattern=r"^P[0-9]{2,}$", examples=["P01"])]


def ensure_participant(conn: psycopg.Connection, participant_id: str) -> None:
    conn.execute(
        "insert into participants (participant_id, source) values (%s, %s)"
        " on conflict (participant_id) do nothing",
        (participant_id, settings.data_source),
    )
