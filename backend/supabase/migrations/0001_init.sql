-- =====================================================================
-- ALLWays 스마트 인솔 · Supabase 스키마 v3 (초안)
-- 근거: 기능명세서 v2.5 (2026.12.08), 04_화면_백엔드_이름_대응표, AGENTS F12,
--       2026-12-09 결정 (D-01~D-05 권장안, D-37 B, D-39 A, D-41 A, D-42 A,
--       D-43 A, D-44 C(20초), D-45 A, D-07~D-36 권장안 잠정 적용)
-- 원칙:
--   * 원시 측정값(frames)은 저장하지 않는다 (REQ-07.2). 걸음·이벤트·내 걸음·게임 결과만.
--   * 브라우저는 Supabase에 직접 접근하지 않는다. FastAPI만 서버 전용 DB 접속 문자열로 읽고 쓴다 (2026-12-09 결정 A).
--   * 모든 행에 participant_id(가명 'P01')와 source('real'|'demo'|'simulated') (F12).
--   * 시각은 timestamptz(UTC 저장). "하루"는 Asia/Seoul 기준으로 자른다.
--   * 값 목록은 enum 대신 text + CHECK (D-19 A).
--   * participants 행을 지우면 그 사람의 모든 기록이 함께 지워진다 (REQ-07.2 내 기록 지우기).
-- 상태: 실행 검증 전. 로컬 Postgres에서 한 번 돌려 본 뒤 Supabase에 적용할 것.
-- =====================================================================

begin;

-- ---------------------------------------------------------------------
-- TBL-01 participants : 참여자 (가명 ID)            근거 REQ-07.2, F12, D-02 A, D-11 A, D-12 A(기기별 설정값, 2026-12-09)
-- ---------------------------------------------------------------------
create table participants (
  participant_id    text        primary key
                    check (participant_id ~ '^P[0-9]{2,}$'),        -- 'P01'
  source            text        not null default 'real'
                    check (source in ('real', 'demo', 'simulated')),
  research_consent  boolean     not null default false,            -- 연구 활용 동의 (D-11 A)
  created_at        timestamptz not null default now()
  -- 이름·연락처·나이는 받지 않는다 (REQ-07.2)
);

-- ---------------------------------------------------------------------
-- TBL-02 calibrations : 보정 1회                      근거 REQ-04.1, REQ-11(앉은 자세), D-07 A
-- ---------------------------------------------------------------------
create table calibrations (
  calibration_id    uuid        primary key,                       -- 브라우저가 만든 UUID (재전송해도 중복 안 됨)
  participant_id    text        not null references participants on delete cascade,
  source            text        not null check (source in ('real', 'demo', 'simulated')),
  posture           text        not null check (posture in ('standing', 'seated')),
  context           text        not null check (context in ('calibration', 'my-walk', 'game')),
                                                                     -- S-02 / S-12 / S-09-G-02
  checks_passed     jsonb,                                         -- 예: {"tiptoe":true,"heel":true,"outer-edge":true}
  calibrated_at     timestamptz not null,
  created_at        timestamptz not null default now()
);

-- TBL-03 calibration_values : 보정 1회의 발·센서별 값
create table calibration_values (
  calibration_id    uuid        not null references calibrations on delete cascade,
  side              text        not null check (side in ('left', 'right')),
  channel           text        not null check (channel in ('p1_inner', 'p2_outer', 'p3_heel')),
  unloaded_raw      integer,                                       -- 발 들기 (무부하) ADC
  loaded_raw        integer,                                       -- 두 발 서기 / 앉아서 밟기 ADC
  primary key (calibration_id, side, channel)
);

-- ---------------------------------------------------------------------
-- TBL-04 sessions : 연결 1회 = 기록 묶음, 출처 열을 한 번만 저장   근거 REQ-03.2 출처 열, NFR-06, D-08 A
-- ---------------------------------------------------------------------
create table sessions (
  session_id        uuid        primary key,                       -- 브라우저가 연결할 때 만듦
  participant_id    text        not null references participants on delete cascade,
  source            text        not null check (source in ('real', 'demo', 'simulated')),
  calibration_id    uuid        references calibrations on delete set null,
  fw_version        text,
  dashboard_version text,                                          -- config.json 버전 (NFR-06)
  packet_format     text,                                          -- 50Hz 새 형식 코드 (D-41 A, 코드값 [확인 필요])
  sample_rate_hz    smallint    not null default 50,
  r_divider         integer[],                                     -- 예: {3300,4700,2200}
  started_at        timestamptz not null,
  ended_at          timestamptz,
  created_at        timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- TBL-05 sync_batches : 업로드 1회 (1분 자동 / 동기화 버튼)   근거 D-42 A, D-43 A, D-44
--   batch_id는 브라우저가 만든다. 같은 batch_id가 다시 오면 FastAPI가 무시한다.
-- ---------------------------------------------------------------------
create table sync_batches (
  batch_id          uuid        primary key,
  participant_id    text        not null references participants on delete cascade,
  source            text        not null check (source in ('real', 'demo', 'simulated')),
  session_id        uuid        references sessions on delete cascade,
  trigger           text        not null check (trigger in ('auto', 'sync-button')),
  covered_from      timestamptz,
  covered_to        timestamptz,
  step_count        integer     not null default 0,
  event_count       integer     not null default 0,
  disconnected_sec  numeric(8,1),                                  -- 이 구간에서 끊겨 있던 시간 (진단용, 화면에 안 냄)
  received_at       timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- TBL-06 step_records : 걸음 1회                       근거 REQ-03.2 steps, REQ-04.2, 대응표 4절, D-16 A, D-17 A
-- ---------------------------------------------------------------------
create table step_records (
  step_id           bigint      generated always as identity primary key,
  participant_id    text        not null references participants on delete cascade,
  source            text        not null check (source in ('real', 'demo', 'simulated')),
  session_id        uuid        not null references sessions on delete cascade,
  batch_id          uuid        references sync_batches on delete set null,
  side              text        not null check (side in ('left', 'right')),
  step_no           integer     not null,
  contact_at        timestamptz not null,                          -- 닿은 시각 (하루 집계용)
  contact_at_ms     integer     not null,                          -- 연결 시작부터 ms (CSV와 대조용)
  stance_sec        numeric(6,3),
  swing_sec         numeric(6,3),
  cycle_sec         numeric(6,3),
  strike_type       text        check (strike_type in ('heel', 'forefoot', 'unclear')),
  inner_outer_ratio numeric(8,3),                                  -- 화면에 내지 않음
  impact_peak_g     numeric(6,3),
  pressure_forefoot_inner smallint check (pressure_forefoot_inner between 1 and 5),  -- 부위별 눌림 1~5단계 (InsoleMap)
  pressure_forefoot_outer smallint check (pressure_forefoot_outer between 1 and 5),  -- 단계 나누는 방법 [확인 필요]
  pressure_heel           smallint check (pressure_heel between 1 and 5),
  valid             boolean     not null,
  label             text        check (label in (
                      'flat-walk', 'slow-walk', 'stairs-up', 'stairs-down',
                      'standing', 'sitting', 'shake-drop', 'other')),  -- 영문 코드 [확인 필요]
  detector          text        not null default 'rule',            -- 누가 판정했나 (D-01: 지금은 규칙만)
  created_at        timestamptz not null default now(),
  unique (session_id, side, step_no)                               -- 재전송 중복 방지
);
create index step_records_participant_time on step_records (participant_id, contact_at);

-- ---------------------------------------------------------------------
-- TBL-07 events : 상태 변화 1회                        근거 REQ-03.2 events, REQ-05.2, REQ-06.1, REQ-11, D-05 A, D-18 A
--   변화 안내(change_notice), 외출 제안(suggestion_*), 게임 입력(game_input)도 여기에 둔다.
-- ---------------------------------------------------------------------
create table events (
  event_id          uuid        primary key,                       -- 브라우저가 만든 UUID (재전송 중복 방지)
  participant_id    text        not null references participants on delete cascade,
  source            text        not null check (source in ('real', 'demo', 'simulated')),
  session_id        uuid        references sessions on delete cascade,
  batch_id          uuid        references sync_batches on delete set null,
  occurred_at       timestamptz not null,
  t_ms              integer,                                       -- 연결 시작부터 ms (CSV와 대조용)
  type              text        not null check (type in (
                      'label_start', 'label_end', 'gap', 'reconnect', 'calibration',
                      'baseline_set', 'change_notice', 'suggestion_shown',
                      'suggestion_approved', 'suggestion_dismissed', 'share_changed',
                      'game_input',
                      'location_changed')),                        -- 집 안/밖 (REQ-07.2). detail {"state":"in"|"out"}, 좌표 저장 안 함
  detail            jsonb,                                         -- 종류별 형식은 README 5절
  note              text,
  created_at        timestamptz not null default now(),
  check (type <> 'game_input'
         or detail ->> 'result' in ('hit', 'early', 'late', 'miss')),
  check (type <> 'location_changed'
         or detail ->> 'state' in ('in', 'out'))
);
create index events_participant_type_time on events (participant_id, type, occurred_at);

-- ---------------------------------------------------------------------
-- TBL-08 my_walks : 내 걸음 (S-12, 이전 것도 남김)       근거 REQ-05.4 내 걸음 데이터셋, REQ-05.1
-- ---------------------------------------------------------------------
create table my_walks (
  my_walk_id                          uuid        primary key,
  participant_id                      text        not null references participants on delete cascade,
  source                              text        not null check (source in ('real', 'demo', 'simulated')),
  calibration_id                      uuid        references calibrations on delete set null,
  name                                text        not null default '내 걸음',
  stance_left_sec_mean                numeric(6,3),
  stance_left_sec_sd                  numeric(6,3),
  stance_right_sec_mean               numeric(6,3),
  stance_right_sec_sd                 numeric(6,3),
  contact_asymmetry_percent_mean      numeric(6,2),
  contact_asymmetry_percent_sd        numeric(6,2),
  step_interval_variation_percent     numeric(6,2),                -- 리듬 변동계수
  steps_per_minute_mean               numeric(6,2),
  steps_per_minute_sd                 numeric(6,2),
  heel_strike_percent                 numeric(5,2),
  forefoot_strike_percent             numeric(5,2),
  unclear_strike_percent              numeric(5,2),
  steps_used_left                     integer,
  steps_used_right                    integer,
  shoe_note                           text,                        -- 신발·깔창 메모
  created_at                          timestamptz not null default now()
);
create index my_walks_participant_time on my_walks (participant_id, created_at desc);

-- ---------------------------------------------------------------------
-- TBL-09 game_results : 게임 한 판 (결과 화면까지 간 판만)  근거 REQ-11 결과 기록, D-25 A, D-45 A
-- ---------------------------------------------------------------------
create table game_results (
  game_result_id          uuid        primary key,
  participant_id          text        not null references participants on delete cascade,
  source                  text        not null check (source in ('real', 'demo', 'simulated')),
  session_id              uuid        references sessions on delete set null,
  seated_calibration_id   uuid        references calibrations on delete set null,
  game                    text        not null check (game in ('drum', 'fishing', 'cycling')),
  character               text,                                    -- 캐릭터 목록 [확인 필요]
  latency_ms              numeric(7,1),                            -- 지연 측정값 (측정 방법 [확인 필요])
  success_count           integer,
  attempt_count           integer,
  drum_max_bpm            smallint,
  drum_mean_offset_ms     numeric(7,1),                            -- 박자·닿음 평균 차이 (지연 보정 후)
  fishing_longest_hold_sec numeric(6,2),
  detail                  jsonb,                                   -- 미결 항목(자전거 지표 등)
  ended_at                timestamptz not null,
  created_at              timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- TBL-10 share_settings : 가족 공유 범위 (목업)            근거 REQ-12, types.js FamilyShareSettings, D-26 A
-- ---------------------------------------------------------------------
create table share_settings (
  participant_id        text        primary key references participants on delete cascade,
  source                text        not null check (source in ('real', 'demo', 'simulated')),
  share_steps           boolean     not null default false,
  share_walk_days       boolean     not null default false,
  share_different_days  boolean     not null default false,
  updated_at            timestamptz not null default now()
);

-- =====================================================================
-- 뷰 (저장하지 않고 요청할 때 계산, D-04 A)
-- =====================================================================

-- VW-01 daily_walks : 가명 ID × 날짜 1행 (리포트는 하루 합계만, D-37 B)   근거 대응표 2절
--   걸음 수·시간은 앉아 있기(게임) 라벨을 뺀 유효 걸음으로 계산 [확인 필요]
--   walk_minutes = 유효 걸음 주기의 합 ÷ 2(양발) ÷ 60. 쉬는 시간은 주기 범위(0.6~2.5초) 밖이라 빠짐
--   pressure_* = 발·부위별 1~5단계의 평균을 반올림. landing_angle_* 는 만들지 않음 (2026-12-09 결정)
create view daily_walks with (security_invoker = true) as
with s as (
  select r.*,
         (r.contact_at at time zone 'Asia/Seoul')                     as local_at,
         ((r.contact_at at time zone 'Asia/Seoul'))::date              as walk_date
  from step_records r
  where r.valid and coalesce(r.label, '') <> 'sitting'
)
select
  participant_id,
  source,
  walk_date,
  round(coalesce(sum(cycle_sec), 0) / 2 / 60)::int                   as walk_minutes,
  count(*)::int                                                      as steps,
  round(120.0 / nullif(avg(cycle_sec), 0))::int                      as steps_per_minute,
  array(
    select round(coalesce(sum(s2.cycle_sec), 0) / 2 / 60)::int
    from generate_series(0, 11) g(k)
    left join s s2
      on s2.participant_id = s.participant_id and s2.source = s.source
     and s2.walk_date = s.walk_date
     and extract(hour from s2.local_at)::int / 2 = g.k
    group by g.k order by g.k
  )                                                                  as minutes_by_two_hours,
  round(avg(pressure_forefoot_inner) filter (where side = 'left'))::smallint  as pressure_left_forefoot_inner,
  round(avg(pressure_forefoot_outer) filter (where side = 'left'))::smallint  as pressure_left_forefoot_outer,
  round(avg(pressure_heel)           filter (where side = 'left'))::smallint  as pressure_left_heel,
  round(avg(pressure_forefoot_inner) filter (where side = 'right'))::smallint as pressure_right_forefoot_inner,
  round(avg(pressure_forefoot_outer) filter (where side = 'right'))::smallint as pressure_right_forefoot_outer,
  round(avg(pressure_heel)           filter (where side = 'right'))::smallint as pressure_right_heel,
  round(avg(stance_sec) filter (where side = 'left'), 3)             as contact_left_sec,
  round(avg(stance_sec) filter (where side = 'right'), 3)            as contact_right_sec,
  round(avg(stance_sec), 3)                                          as contact_average_sec,
  round(
    ( avg(stance_sec) filter (where side = 'left')
    - avg(stance_sec) filter (where side = 'right') )
    / nullif(( avg(stance_sec) filter (where side = 'left')
             + avg(stance_sec) filter (where side = 'right') ) / 2, 0) * 100
  , 1)                                                               as contact_asymmetry_percent,
  round(100.0 * count(*) filter (where strike_type = 'heel') / nullif(count(strike_type), 0), 1)  -- 착지 유형을 모르는 걸음(클립형 IMU만)은 분모에서 뺌
                                                                     as heel_strike_percent,
  round(stddev_samp(cycle_sec) / nullif(avg(cycle_sec), 0) * 100, 1) as step_interval_variation_percent,
  max(contact_at)                                                    as last_recorded_at
from s
group by participant_id, source, walk_date;

-- VW-02 usual_metrics_by_day : 평소 계산의 재료. 평지 걷기 유효 걸음만, 하루 × 지표   근거 REQ-05.1
--   * 라벨이 없는 유효 걸음도 평지 걷기로 봄 (2026-12-09 결정: AI 동작 인식을 서비스에 연결하기 전까지)
create view usual_metrics_by_day with (security_invoker = true) as
select
  participant_id,
  source,
  ((contact_at at time zone 'Asia/Seoul'))::date                     as walk_date,
  count(*) filter (where side = 'left')::int                         as steps_left,
  count(*) filter (where side = 'right')::int                        as steps_right,
  avg(stance_sec) filter (where side = 'left')                       as stance_left_sec,
  avg(stance_sec) filter (where side = 'right')                      as stance_right_sec,
  ( avg(stance_sec) filter (where side = 'left')
  - avg(stance_sec) filter (where side = 'right') )
  / nullif(( avg(stance_sec) filter (where side = 'left')
           + avg(stance_sec) filter (where side = 'right') ) / 2, 0) * 100
                                                                     as contact_asymmetry_percent,
  stddev_samp(cycle_sec) / nullif(avg(cycle_sec), 0) * 100           as step_interval_variation_percent,
  120.0 / nullif(avg(cycle_sec), 0)                                  as steps_per_minute,
  100.0 * count(*) filter (where strike_type = 'heel') / nullif(count(strike_type), 0) as heel_strike_percent
from step_records
where valid and coalesce(label, 'flat-walk') = 'flat-walk'
group by participant_id, source, ((contact_at at time zone 'Asia/Seoul'))::date;

-- FN-01 usual_3days(참여자, 오늘) : 오늘을 뺀 직전 3일 평소       근거 REQ-05.1, D-03 A, D-22 A, D-23 B
--   * 직전 3일 중 기록이 있고 좌우 각 40걸음 이상인 날만 씀
--   * mean/sd 는 걸음 단위(또는 좌우 각 20걸음 묶음)로 계산 → 아래 st·blk·spread
--   * trend : 3일이 모두 있고, 같은 방향으로 두 번 움직였고, 1일째→3일째 변화가 최소폭 이상이면 'up' / 'down'
--             최소폭이 없으면 변화가 없어도 3번 중 1번은 우연히 추세로 뜸 (3개 순서 6가지 중 2가지가 한 방향)
--   * p_trend_min : 최소폭. FastAPI가 config.json 값을 넘김 (NFR-06). 기본값은 REQ-05.2 변화 기준 (2026-12-09 결정)
--       pct = 1일째 값 대비 %, abs = 같은 단위의 차이(%p 등). 우리 인솔로 오차를 잰 뒤 교체할 출발값
--   * day_count < 3 이면 FastAPI가 내 걸음(current_my_walk)을 임시 평소로 씀 (REQ-05.1 S-12-5)
create function usual_3days(p_participant text, p_today date, p_source text default 'real',
                            p_trend_min jsonb default '{
                              "steps_per_minute":                {"pct": 8},
                              "contact_asymmetry_percent":       {"abs": 5},
                              "step_interval_variation_percent": {"abs": 2},
                              "stance_left_sec":                 {"pct": 10},
                              "stance_right_sec":                {"pct": 10},
                              "heel_strike_percent":             {"abs": 20}
                            }'::jsonb)
returns table (metric text, mean_value numeric, sd_value numeric, day_count int, trend text)
language sql stable security invoker
set search_path = public
as $$
  with d as (
    select * from usual_metrics_by_day
    where participant_id = p_participant
      and source = p_source
      and walk_date between p_today - 3 and p_today - 1
      and steps_left >= 40 and steps_right >= 40
  ),
  m as (
    select walk_date, x.metric, x.v
    from d
    cross join lateral (values
      ('stance_left_sec',                 d.stance_left_sec),
      ('stance_right_sec',                d.stance_right_sec),
      ('contact_asymmetry_percent',       d.contact_asymmetry_percent),
      ('step_interval_variation_percent', d.step_interval_variation_percent),
      ('steps_per_minute',                d.steps_per_minute),
      ('heel_strike_percent',             d.heel_strike_percent)
    ) as x(metric, v)
  ),
  t as (
    select metric, walk_date, v,
           v - lag(v) over (partition by metric order by walk_date) as dv
    from m
  ),
  te as (                                                          -- 추세 재료: 날 수, 방향, 1일째·3일째 값
    select metric,
           count(*)::int                                       as n_days,
           bool_and(dv > 0) filter (where dv is not null)      as all_up,
           bool_and(dv < 0) filter (where dv is not null)      as all_down,
           (array_agg(v order by walk_date))[1]                as v_first,
           (array_agg(v order by walk_date desc))[1]           as v_last
    from t
    group by metric
  ),
  tr as (
    select te.metric, te.n_days,
           case
             when te.n_days = 3
              and (te.all_up or te.all_down)
              and (   abs(te.v_last - te.v_first) >= (p_trend_min -> te.metric ->> 'abs')::numeric
                   or abs(te.v_last - te.v_first) / nullif(abs(te.v_first), 0) * 100
                        >= (p_trend_min -> te.metric ->> 'pct')::numeric)
             then case when te.all_up then 'up' else 'down' end
             else 'none'
           end as trend
    from te
  ),
  -- 평균·표준편차: 하루 평균 3개가 아니라 걸음 단위로 계산 (2026-12-09 결정)
  --   * 지지 시간·분당 걸음 수 : 걸음 1개 = 값 1개
  --   * 좌우 차이·리듬 변동계수·뒤꿈치 착지 비율 : 걸음 1개로는 정의되지 않으므로
  --     좌우 각 20걸음 묶음 1개 = 값 1개 (REQ-04.2 "최근 좌우 각 20걸음", REQ-05.2 "20걸음마다"와 같은 단위)
  st as (
    select r.side, r.stance_sec, r.cycle_sec, r.strike_type,
           ((r.contact_at at time zone 'Asia/Seoul'))::date as wd,
           row_number() over (partition by ((r.contact_at at time zone 'Asia/Seoul'))::date, r.side
                              order by r.contact_at) as rn
    from step_records r
    where r.participant_id = p_participant
      and r.source = p_source
      and r.valid and coalesce(r.label, 'flat-walk') = 'flat-walk'  -- 라벨 없음 = 평지 걷기 (VW-02와 같음)
      and ((r.contact_at at time zone 'Asia/Seoul'))::date in (select walk_date from d)
  ),
  blk as (
    select wd, (rn - 1) / 20 as b,
           avg(stance_sec) filter (where side = 'left')  as l,
           avg(stance_sec) filter (where side = 'right') as r,
           stddev_samp(cycle_sec) / nullif(avg(cycle_sec), 0) * 100 as cv,
           100.0 * count(*) filter (where strike_type = 'heel') / nullif(count(strike_type), 0) as heel
    from st
    group by wd, (rn - 1) / 20
    having count(*) filter (where side = 'left') = 20
       and count(*) filter (where side = 'right') = 20
  ),
  spread as (
    select 'stance_left_sec' as metric, stance_sec::numeric as v from st where side = 'left'
    union all select 'stance_right_sec', stance_sec from st where side = 'right'
    union all select 'steps_per_minute', 120.0 / nullif(cycle_sec, 0) from st
    union all select 'contact_asymmetry_percent', (l - r) / nullif((l + r) / 2, 0) * 100 from blk
    union all select 'step_interval_variation_percent', cv from blk
    union all select 'heel_strike_percent', heel from blk
  ),
  s as (
    select metric, avg(v) as mv, stddev_samp(v) as sv from spread group by metric
  )
  select tr.metric,
         round(s.mv, 3),
         round(s.sv, 3),
         tr.n_days,
         tr.trend
  from tr
  left join s using (metric)
$$;

-- VW-03 current_my_walk : 가명 ID별 가장 최근 내 걸음        근거 REQ-05.4 (이전 것은 남김)
create view current_my_walk with (security_invoker = true) as
select distinct on (participant_id) *
from my_walks
order by participant_id, created_at desc;

-- VW-04 kpi_daily_wear : KPI-01 하루 착용률의 재료 (유효 걸음 ≥ 100인 날)   근거 REQ-13
create view kpi_daily_wear with (security_invoker = true) as
select participant_id, source, walk_date, steps, (steps >= 100) as worn
from daily_walks;

-- VW-05 kpi_weekly_steps : KPI-11 주간 걸음 수                   근거 REQ-13
create view kpi_weekly_steps with (security_invoker = true) as
select participant_id, source,
       date_trunc('week', walk_date)::date as week_start,
       sum(steps)::int                     as steps
from daily_walks
group by participant_id, source, date_trunc('week', walk_date);

-- VW-06 kpi_suggestion_approval : KPI-08 제안 승인율             근거 REQ-13, REQ-06.1
create view kpi_suggestion_approval with (security_invoker = true) as
select participant_id, source,
       count(*) filter (where type = 'suggestion_shown')::int    as shown,
       count(*) filter (where type = 'suggestion_approved')::int as approved,
       round(100.0 * count(*) filter (where type = 'suggestion_approved')
             / nullif(count(*) filter (where type = 'suggestion_shown'), 0), 1) as approval_percent
from events
group by participant_id, source;

-- =====================================================================
-- 접근 막기: 브라우저용 키(anon)로는 아무것도 못 읽고 못 쓰게 함.
-- FastAPI는 DB 접속 문자열(소유자 권한)로 접속하며 RLS를 건너뛴다 (접속 문자열은 backend/.env에만).
-- =====================================================================
alter table participants       enable row level security;
alter table calibrations       enable row level security;
alter table calibration_values enable row level security;
alter table sessions           enable row level security;
alter table sync_batches       enable row level security;
alter table step_records       enable row level security;
alter table events             enable row level security;
alter table my_walks           enable row level security;
alter table game_results       enable row level security;
alter table share_settings     enable row level security;
-- 정책(policy)을 하나도 만들지 않으므로 anon·authenticated 역할은 모든 행이 막힌다.

revoke all on all tables in schema public from anon, authenticated;
revoke execute on function usual_3days(text, date, text, jsonb) from public, anon, authenticated;

-- service_role에도 명시적으로 권한을 줌 (지금 FastAPI는 쓰지 않음. Supabase 대시보드·REST 접근 대비)
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant execute on function usual_3days(text, date, text, jsonb) to service_role;

commit;
