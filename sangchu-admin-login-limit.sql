begin;
create table if not exists public.sangchu_login_limits (
  ip_key text primary key,
  attempts integer not null check (attempts between 1 and 20),
  expires_at timestamptz not null
);
-- Also upgrade an existing installation of the five-attempt limit.
alter table public.sangchu_login_limits drop constraint if exists sangchu_login_limits_attempts_check;
alter table public.sangchu_login_limits add constraint sangchu_login_limits_attempts_check check (attempts between 1 and 20);
alter table public.sangchu_login_limits enable row level security;
revoke all on public.sangchu_login_limits from public, anon, authenticated;
grant select, insert, update, delete on public.sangchu_login_limits to service_role;

create or replace function public.sangchu_reserve_login(p_key text)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_now timestamptz := clock_timestamp();
  v_attempts integer;
begin
  insert into public.sangchu_login_limits as l (ip_key, attempts, expires_at)
  values (p_key, 1, v_now + interval '15 minutes')
  on conflict (ip_key) do update set
    attempts = case when l.expires_at <= v_now then 1 else l.attempts + 1 end,
    expires_at = case when l.expires_at <= v_now or l.attempts = 19
      then v_now + interval '15 minutes' else l.expires_at end
  where l.expires_at <= v_now or l.attempts < 20
  returning attempts into v_attempts;
  return v_attempts is not null;
end;
$$;
revoke all on function public.sangchu_reserve_login(text) from public, anon, authenticated;
grant execute on function public.sangchu_reserve_login(text) to service_role;
commit;
