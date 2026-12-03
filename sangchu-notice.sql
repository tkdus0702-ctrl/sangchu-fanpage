create table if not exists public.sangchu_notices (
 id text primary key, source text not null check(source in ('soop','cafe','manual')), platform text not null check(platform in ('soop','cafe')), member text not null, board text not null, title text not null, url text not null, published_at timestamptz not null, source_pinned boolean not null default false, restricted boolean not null default false, hidden boolean not null default false, pin_override boolean, title_override text, member_override text
);
create table if not exists public.sangchu_notice_sync (
 source_key text primary key, checked_at timestamptz not null default now(), error text
);
alter table public.sangchu_notices enable row level security;
alter table public.sangchu_notice_sync enable row level security;
revoke all on public.sangchu_notices, public.sangchu_notice_sync from anon, authenticated;
grant select, insert, update, delete on public.sangchu_notices, public.sangchu_notice_sync to service_role;
create index if not exists sangchu_notices_date_idx on public.sangchu_notices(published_at desc);

begin;
create table if not exists public.sangchu_notice_sync_lock (
  id integer primary key check (id = 1),
  owner_token uuid not null,
  expires_at timestamptz not null
);
alter table public.sangchu_notice_sync_lock enable row level security;
revoke all on public.sangchu_notice_sync_lock from public, anon, authenticated;
grant select, insert, update, delete on public.sangchu_notice_sync_lock to service_role;

create or replace function public.sangchu_claim_notice_sync(p_token uuid)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare acquired uuid;
begin
  insert into public.sangchu_notice_sync_lock as l (id, owner_token, expires_at)
  values (1, p_token, clock_timestamp() + interval '3 minutes')
  on conflict (id) do update set owner_token = excluded.owner_token,
    expires_at = clock_timestamp() + interval '3 minutes'
  where l.expires_at <= clock_timestamp()
  returning owner_token into acquired;
  return acquired is not null;
end;
$$;
create or replace function public.sangchu_release_notice_sync(p_token uuid)
returns void language sql security invoker set search_path = '' as $$
  delete from public.sangchu_notice_sync_lock where id = 1 and owner_token = p_token;
$$;
revoke all on function public.sangchu_claim_notice_sync(uuid), public.sangchu_release_notice_sync(uuid) from public, anon, authenticated;
grant execute on function public.sangchu_claim_notice_sync(uuid), public.sangchu_release_notice_sync(uuid) to service_role;
commit;
