-- 시연용 가짜 데이터 (source = 'demo'). 실제 측정값이 아닙니다.
-- 실행한 날 기준으로 직전 6일 + 오늘을 채웁니다. 다시 실행하면 P01 데모 기록을 지우고 새로 만듭니다.
-- 이 파일은 Supabase SQL Editor 또는 psql에서 실행합니다. 실제 참여자(source='real') 데이터는 건드리지 않습니다.
begin;

delete from participants where participant_id = 'P01' and source = 'demo';
insert into participants (participant_id, source) values ('P01', 'demo');

-- 하루 2번(10시·15시 한국 시간) 연결. 4일 전은 쉬어 간 날. 오늘은 30분 전에 시작한 1번만.
create temp table demo_sessions on commit drop as
select gen_random_uuid() as session_id, d, slot,
       case when d = 0 then now() - interval '30 minutes'
            else ((now() at time zone 'Asia/Seoul')::date - d + slot) at time zone 'Asia/Seoul'
       end as started_at
from generate_series(0, 6) d
cross join (values (time '10:00'), (time '15:00')) s(slot)
where d <> 4 and not (d = 0 and slot = time '15:00');

insert into sessions (session_id, participant_id, source, fw_version, dashboard_version,
                      packet_format, sample_rate_hz, r_divider, started_at, ended_at)
select session_id, 'P01', 'demo', 'fw-demo', 'demo', 'demo-50hz', 50, '{3300,4700,2200}',
       started_at, started_at + interval '20 minutes'
from demo_sessions;

-- 연결마다 발별 300걸음, 한 걸음 주기 약 1.1초. 오늘은 오른발 지지 시간이 조금 깁니다.
insert into step_records (participant_id, source, session_id, side, step_no, contact_at, contact_at_ms,
                          stance_sec, swing_sec, cycle_sec, strike_type, valid, label,
                          pressure_forefoot_inner, pressure_forefoot_outer, pressure_heel)
select 'P01', 'demo', s.session_id, sd, n,
       s.started_at + make_interval(secs => n * 1.1 + case when sd = 'right' then 0.55 else 0 end),
       (n * 1100 + case when sd = 'right' then 550 else 0 end)::int,
       round((case when sd = 'left' then 0.61 else 0.62 + case when s.d = 0 then 0.02 else 0 end end
              + (random() - 0.5) * 0.04)::numeric, 3),
       0.48,
       round((1.10 + (random() - 0.5) * 0.08)::numeric, 3),
       case when random() < 0.74 then 'heel' when random() < 0.5 then 'forefoot' else 'unclear' end,
       random() > 0.02,
       'flat-walk',
       case when sd = 'left' then 3 else 4 end,
       case when sd = 'left' then 2 else 1 end,
       5
from demo_sessions s
cross join unnest(array['left', 'right']) sd
cross join generate_series(1, 300) n;

commit;

-- 확인: 날마다 1행 (4일 전은 없어야 함)
select walk_date, steps, walk_minutes, steps_per_minute, contact_left_sec, contact_right_sec
from daily_walks where participant_id = 'P01' and source = 'demo' order by walk_date;
