-- 로컬 Postgres에서만 사용: Supabase에 원래 있는 역할을 흉내 냄 (Supabase에는 적용하지 말 것)
create role anon nologin;
create role authenticated nologin;
create role service_role nologin bypassrls;
grant usage on schema public to anon, authenticated, service_role;
alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
