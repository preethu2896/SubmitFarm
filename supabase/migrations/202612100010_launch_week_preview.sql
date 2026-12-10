-- Read-only launch inventory and private draft badge checks. No booking or checkout.
begin;

create table app_private.launch_weeks (
  week_start date primary key check (extract(isodow from week_start) = 1),
  free_capacity integer not null default 35 check (free_capacity >= 0),
  premium_capacity integer not null default 10 check (premium_capacity >= 0),
  closed boolean not null default false
);
create table app_private.launch_seat_claims (
  id uuid primary key default gen_random_uuid(),
  week_start date not null references app_private.launch_weeks(week_start),
  plan text not null check (plan in ('free', 'premium')),
  expires_at timestamptz,
  released_at timestamptz
);
create index launch_seat_claims_week_plan on app_private.launch_seat_claims(week_start, plan)
  where released_at is null;
revoke all on app_private.launch_weeks, app_private.launch_seat_claims from public, anon, authenticated;

create function public.read_launch_week_availability()
returns table (week_start date, is_live boolean, closed boolean, free_remaining integer, premium_remaining integer)
language sql stable security definer set search_path = '' as $$
  select w.week_start,
    w.week_start = bounds.current_week,
    w.closed or pg_catalog.now() >= (w.week_start::timestamp at time zone 'UTC') - interval '24 hours',
    greatest(0, w.free_capacity - (count(c.id) filter (where c.plan = 'free'))::integer),
    greatest(0, w.premium_capacity - (count(c.id) filter (where c.plan = 'premium'))::integer)
  from app_private.launch_weeks w
  cross join (select date_trunc('week', pg_catalog.now() at time zone 'UTC')::date as current_week) bounds
  left join app_private.launch_seat_claims c on c.week_start = w.week_start
    and c.released_at is null and (c.expires_at is null or c.expires_at > pg_catalog.now())
  where w.week_start between bounds.current_week and bounds.current_week + 147
  group by w.week_start, bounds.current_week
  order by w.week_start;
$$;
revoke all on function public.read_launch_week_availability() from public;
grant execute on function public.read_launch_week_availability() to anon, authenticated;

create table public.draft_badge_checks (
  draft_id uuid primary key references public.account_drafts(id) on delete cascade,
  revision integer not null check (revision > 0),
  badge_found boolean not null,
  checked_at timestamptz not null default now()
);
alter table public.draft_badge_checks enable row level security;
revoke all on public.draft_badge_checks from public, anon, authenticated;
grant select on public.draft_badge_checks to authenticated;
grant select, insert, update on public.draft_badge_checks to service_role;
create policy draft_badge_owner_read on public.draft_badge_checks for select to authenticated
  using (exists (
    select 1 from public.account_drafts d
    where d.id = draft_id and d.revision = draft_badge_checks.revision
      and d.maker_id = app_private.current_profile_id()
  ));

-- The draft row lock serializes the version check with edits and deletion.
create function public.record_draft_badge_check(p_draft_id uuid, p_maker_id uuid, p_revision integer, p_badge_found boolean, p_checked_at timestamptz)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  perform 1 from public.account_drafts d
  where d.id = p_draft_id and d.maker_id = p_maker_id and d.revision = p_revision
  for update;
  if not found then return false; end if;

  insert into public.draft_badge_checks as existing (draft_id, revision, badge_found, checked_at)
  values (p_draft_id, p_revision, p_badge_found, p_checked_at)
  on conflict (draft_id) do update set revision = excluded.revision,
    badge_found = excluded.badge_found, checked_at = excluded.checked_at
  where existing.revision < excluded.revision or existing.checked_at <= excluded.checked_at;
  return found;
end;
$$;
revoke all on function public.record_draft_badge_check(uuid, uuid, integer, boolean, timestamptz) from public, anon, authenticated;
grant execute on function public.record_draft_badge_check(uuid, uuid, integer, boolean, timestamptz) to service_role;
commit;
