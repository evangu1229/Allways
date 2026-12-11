-- 데모 데이터로 스키마를 작게 점검한다. 값은 모두 가짜(source='demo')이며 실제 측정이 아니다.
\set ON_ERROR_STOP on
\pset pager off
select setseed(0.42);

-- 1) 참여자·보정·연결(세션)·업로드 묶음
insert into participants (participant_id, source) values ('P01', 'demo');

insert into calibrations (calibration_id, participant_id, source, posture, context, checks_passed, calibrated_at)
values ('11111111-1111-1111-1111-111111111111', 'P01', 'demo', 'standing', 'my-walk',
        '{"tiptoe":true,"heel":true,"outer-edge":true}', '2026-12-06 00:50:00+00');

insert into calibration_values
select '11111111-1111-1111-1111-111111111111', sd, ch, 120, 2400
from unnest(array['left','right']) sd, unnest(array['p1_inner','p2_outer','p3_heel']) ch;

-- 4일(12/06~12/09 KST)마다 연결 1회, 업로드 묶음 1개
insert into sessions (session_id, participant_id, source, calibration_id, fw_version, dashboard_version,
                      packet_format, sample_rate_hz, r_divider, started_at, ended_at)
select ('22222222-2222-2222-2222-00000000000' || d)::uuid, 'P01', 'demo',
       '11111111-1111-1111-1111-111111111111', 'fw-demo', 'v2.5-demo', 'new-50hz', 50,
       '{3300,4700,2200}', ts, ts + interval '20 minutes'
from generate_series(0, 3) d,
     lateral (select (date '2026-12-06' + d + time '10:00') at time zone 'Asia/Seoul' as ts) x;

insert into sync_batches (batch_id, participant_id, source, session_id, trigger, covered_from, covered_to)
select ('33333333-3333-3333-3333-00000000000' || d)::uuid, 'P01', 'demo',
       ('22222222-2222-2222-2222-00000000000' || d)::uuid, 'auto', started_at, ended_at
from generate_series(0, 3) d
join sessions s on s.session_id = ('22222222-2222-2222-2222-00000000000' || d)::uuid;

-- 2) 걸음: 날마다 발별 60걸음. 마지막 날(오늘)은 왼발 지지 시간이 길어지게 만듦
insert into step_records (participant_id, source, session_id, batch_id, side, step_no, contact_at, contact_at_ms,
                          stance_sec, swing_sec, cycle_sec, strike_type, valid, label,
                          pressure_forefoot_inner, pressure_forefoot_outer, pressure_heel)
select 'P01', 'demo',
       ('22222222-2222-2222-2222-00000000000' || d)::uuid,
       ('33333333-3333-3333-3333-00000000000' || d)::uuid,
       sd, n,
       s.started_at + make_interval(secs => n * 1.1 + case when sd = 'right' then 0.55 else 0 end),
       (n * 1100 + case when sd = 'right' then 550 else 0 end)::int,
       round((case when sd = 'left' then 0.66 + case when d = 3 then 0.08 else 0 end else 0.64 end
              + (random() - 0.5) * 0.04)::numeric, 3),
       0.44, round((1.10 + (random() - 0.5) * 0.06)::numeric, 3),
       case when random() < 0.8 then 'heel' when random() < 0.5 then 'forefoot' else 'unclear' end,
       true, 'flat-walk',
       3, 2, case when sd = 'left' then 4 else 3 end
from generate_series(0, 3) d
cross join unnest(array['left','right']) sd
cross join generate_series(1, 60) n
join sessions s on s.session_id = ('22222222-2222-2222-2222-00000000000' || d)::uuid;

-- 게임 중 걸음(앉아 있기)과 무효 걸음: 하루 집계에서 빠져야 함
insert into step_records (participant_id, source, session_id, side, step_no, contact_at, contact_at_ms,
                          stance_sec, cycle_sec, valid, label)
values ('P01','demo','22222222-2222-2222-2222-000000000003','left',  900, '2026-12-09 05:00:00+00', 0, 0.3, 0.8, true,  'sitting'),
       ('P01','demo','22222222-2222-2222-2222-000000000003','right', 901, '2026-12-09 05:00:01+00', 0, 3.0, 4.0, false, 'flat-walk');

-- 3) 이벤트·내 걸음·게임·공유
insert into events (event_id, participant_id, source, session_id, occurred_at, t_ms, type, detail) values
 (gen_random_uuid(), 'P01','demo','22222222-2222-2222-2222-000000000003','2026-12-09 01:10:00+00', 600000,
  'change_notice', '{"metric":"contact_asymmetry_percent","baseline":3.1,"current":14.2}'),
 (gen_random_uuid(), 'P01','demo','22222222-2222-2222-2222-000000000003','2026-12-09 01:15:00+00', 900000,
  'suggestion_shown', '{"phase":"pre_arrival"}'),
 (gen_random_uuid(), 'P01','demo','22222222-2222-2222-2222-000000000003','2026-12-09 01:15:20+00', 920000,
  'suggestion_approved', '{"phase":"pre_arrival"}'),
 (gen_random_uuid(), 'P01','demo','22222222-2222-2222-2222-000000000003','2026-12-09 01:16:00+00', 960000,
  'location_changed', '{"state":"in"}'),
 (gen_random_uuid(), 'P01','demo','22222222-2222-2222-2222-000000000003','2026-12-09 06:00:01+00', null,
  'game_input', '{"side":"left","target_ms":12000,"contact_ms":12040,"result":"late"}');

-- 추세 점검용 P02: 3일 동안 분당 걸음 수가 100 → 109 → 120 으로 꾸준히 오름 (+20%, 기준 8% 이상)
insert into participants (participant_id, source) values ('P02', 'demo');
insert into sessions (session_id, participant_id, source, started_at)
select ('44444444-4444-4444-4444-00000000000' || d)::uuid, 'P02', 'demo',
       (date '2026-12-06' + d + time '10:00') at time zone 'Asia/Seoul'
from generate_series(0, 2) d;
insert into step_records (participant_id, source, session_id, side, step_no, contact_at, contact_at_ms,
                          stance_sec, cycle_sec, strike_type, valid, label)
select 'P02', 'demo', ('44444444-4444-4444-4444-00000000000' || d)::uuid, sd, n,
       ((date '2026-12-06' + d + time '10:00') at time zone 'Asia/Seoul') + make_interval(secs => n * 1.2),
       n * 1200, 0.65, (array[1.20, 1.10, 1.00])[d + 1], 'heel', true, 'flat-walk'
from generate_series(0, 2) d cross join unnest(array['left','right']) sd cross join generate_series(1, 40) n;

insert into my_walks (my_walk_id, participant_id, source, calibration_id, stance_left_sec_mean, stance_right_sec_mean,
                      steps_per_minute_mean, heel_strike_percent, steps_used_left, steps_used_right, created_at)
values (gen_random_uuid(), 'P01','demo','11111111-1111-1111-1111-111111111111', 0.66, 0.64, 109, 80, 40, 40, '2026-12-06 00:55:00+00'),
       (gen_random_uuid(), 'P01','demo','11111111-1111-1111-1111-111111111111', 0.67, 0.64, 108, 78, 40, 40, '2026-12-08 00:55:00+00');

insert into game_results (game_result_id, participant_id, source, game, character, latency_ms,
                          success_count, attempt_count, drum_max_bpm, ended_at)
values (gen_random_uuid(), 'P01','demo','drum','ieumi', 42.0, 18, 20, 90, '2026-12-09 06:00:00+00');

insert into share_settings (participant_id, source, share_steps) values ('P01','demo', true);

-- ===================== 점검 =====================
\echo '--- [1] 하루 합계 daily_walks (날마다 120걸음이어야 함, 앉기·무효 걸음 제외)'
select walk_date, steps, walk_minutes, steps_per_minute, contact_left_sec, contact_right_sec,
       contact_asymmetry_percent, heel_strike_percent, step_interval_variation_percent,
       minutes_by_two_hours, pressure_left_heel, pressure_right_heel, pressure_left_forefoot_outer
from daily_walks where participant_id = 'P01' order by walk_date;

\echo '--- [2] 오늘(12/09) 기준 직전 3일 평소 usual_3days (P01: 잡음뿐이라 추세 none이어야 함)'
select * from usual_3days('P01', date '2026-12-09', 'demo') order by metric;
\echo '    P02: 분당 걸음 수가 3일 연속 크게 올라 steps_per_minute만 up이어야 함'
select metric, mean_value, day_count, trend from usual_3days('P02', date '2026-12-09', 'demo') order by metric;
\echo '    기준을 30%로 올리면 P02도 none이어야 함 (config.json 값 전달 확인)'
select metric, trend from usual_3days('P02', date '2026-12-09', 'demo',
       '{"steps_per_minute":{"pct":30}}') where metric = 'steps_per_minute';

\echo '--- [3] 기록이 1일뿐인 날(12/07) 기준: day_count < 3 → FastAPI가 내 걸음 사용'
select metric, day_count from usual_3days('P01', date '2026-12-07', 'demo') order by metric;
\echo '    현재 내 걸음 (최신 1건이어야 함)'
select participant_id, created_at, stance_left_sec_mean from current_my_walk;

\echo '--- [4] KPI 뷰'
select * from kpi_weekly_steps;
select * from kpi_suggestion_approval;
select walk_date, worn from kpi_daily_wear order by walk_date;

\echo '--- [5] 재전송 중복 방지: 같은 걸음을 다시 넣으면 무시되어야 함 (0건 추가)'
insert into step_records (participant_id, source, session_id, side, step_no, contact_at, contact_at_ms, valid)
values ('P01','demo','22222222-2222-2222-2222-000000000003','left', 1, now(), 0, true)
on conflict (session_id, side, step_no) do nothing;

\echo '--- [6] 잘못된 값은 막혀야 함 (side = L)'
\set ON_ERROR_STOP off
insert into step_records (participant_id, source, session_id, side, step_no, contact_at, contact_at_ms, valid)
values ('P01','demo','22222222-2222-2222-2222-000000000003','L', 999, now(), 0, true);
\echo '    잘못된 가명 ID (홍길동) 도 막혀야 함'
insert into participants (participant_id) values ('홍길동');
\echo '    game_input result = bad, 압력 단계 7 도 막혀야 함'
insert into events (event_id, participant_id, source, occurred_at, type, detail)
values (gen_random_uuid(), 'P01', 'demo', now(), 'game_input', '{"result":"bad"}');
update step_records set pressure_heel = 7 where step_id = 1;

\echo '--- [7] 브라우저 키(anon)로는 읽기가 막혀야 함'
set role anon;
select count(*) from step_records;
select * from usual_3days('P01', date '2026-12-09', 'demo');
reset role;
\echo '    서버 키(service_role)로는 읽혀야 함'
set role service_role;
select count(*) as service_role_can_read from step_records;
reset role;
\set ON_ERROR_STOP on

\echo '--- [8] 내 기록 지우기: P01 삭제 → P01 행은 모두 0건, P02 걸음 240건은 그대로여야 함'
delete from participants where participant_id = 'P01';
select 'calibrations' t, count(*) from calibrations where participant_id = 'P01' union all
select 'calibration_values', count(*) from calibration_values union all
select 'sessions', count(*) from sessions where participant_id = 'P01' union all
select 'sync_batches', count(*) from sync_batches where participant_id = 'P01' union all
select 'step_records', count(*) from step_records where participant_id = 'P01' union all
select 'events', count(*) from events where participant_id = 'P01' union all
select 'my_walks', count(*) from my_walks where participant_id = 'P01' union all
select 'game_results', count(*) from game_results where participant_id = 'P01' union all
select 'share_settings', count(*) from share_settings where participant_id = 'P01' union all
select 'P02 step_records (240)', count(*) from step_records where participant_id = 'P02';
