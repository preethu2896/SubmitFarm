begin;

create table app_private.weekly_votes (
  product_id uuid not null references public.products(id) on delete cascade,
  voter_id uuid not null references public.profiles(id) on delete cascade,
  week_start date not null references app_private.launch_weeks(week_start),
  primary key (product_id, voter_id)
);
create index weekly_votes_week_product on app_private.weekly_votes(week_start, product_id);

create table app_private.weekly_vote_limits (
  voter_id uuid primary key references public.profiles(id) on delete cascade,
  minute_start timestamptz not null,
  actions integer not null
);

create table app_private.closed_vote_weeks (
  week_start date primary key references app_private.launch_weeks(week_start),
  closed_at timestamptz not null
);

create table app_private.weekly_vote_results (
  week_start date not null references app_private.closed_vote_weeks(week_start),
  product_id uuid not null,
  vote_count integer not null check (vote_count >= 0),
  final_rank integer not null check (final_rank > 0),
  primary key (week_start, product_id),
  unique (week_start, final_rank)
);

alter table app_private.weekly_votes enable row level security;
alter table app_private.weekly_vote_limits enable row level security;
alter table app_private.closed_vote_weeks enable row level security;
alter table app_private.weekly_vote_results enable row level security;
revoke all on app_private.weekly_votes, app_private.weekly_vote_limits,
  app_private.closed_vote_weeks, app_private.weekly_vote_results from public, anon, authenticated;

create function app_private.count_weekly_launch_votes(p_week_start date)
returns table (product_id uuid, vote_count integer, rank_order integer)
language sql stable security definer set search_path = '' as $$
  select p.id, count(v.voter_id)::integer,
    row_number() over (order by count(v.voter_id) desc, c.activated_at, p.id)::integer
  from app_private.launch_seat_claims c
  join public.products p on p.id = c.product_id
  left join app_private.weekly_votes v on v.product_id = p.id and v.week_start = c.week_start
  where c.week_start = p_week_start and c.activated_at is not null and c.released_at is null
    and p.status = 'published' and not p.is_sample and p.published_at <= pg_catalog.now()
  group by p.id, c.activated_at
  order by count(v.voter_id) desc, c.activated_at, p.id
$$;
revoke all on function app_private.count_weekly_launch_votes(date) from public, anon, authenticated;

create function public.set_weekly_launch_vote(p_product_id uuid, p_voted boolean)
returns table (voted boolean, vote_count integer)
language plpgsql security definer set search_path = '' as $$
declare
  voter uuid := app_private.current_profile_id();
  product public.products%rowtype;
  booked_week date;
  checked_at timestamptz;
  minute_bucket timestamptz;
begin
  if voter is null or p_voted is null then raise exception 'VOTER_UNAVAILABLE'; end if;
  perform 1 from app_private.identities i where i.profile_id = voter and i.disabled_at is null for share;
  if not found then raise exception 'VOTER_UNAVAILABLE'; end if;

  select p.* into product from public.products p where p.id = p_product_id for share;
  if not found or product.status <> 'published' or product.is_sample or product.published_at > pg_catalog.now() then
    raise exception 'PRODUCT_UNAVAILABLE';
  end if;
  if product.maker_id = voter then raise exception 'SELF_VOTE'; end if;

  select c.week_start into booked_week from app_private.launch_seat_claims c
    where c.product_id = p_product_id and c.activated_at is not null and c.released_at is null;
  if not found then raise exception 'PRODUCT_UNAVAILABLE'; end if;

  perform 1 from app_private.launch_weeks w where w.week_start = booked_week for share;
  checked_at := pg_catalog.clock_timestamp();
  if checked_at < (booked_week::timestamp at time zone 'UTC')
    or checked_at >= ((booked_week + 7)::timestamp at time zone 'UTC')
    or exists (select 1 from app_private.closed_vote_weeks w where w.week_start = booked_week) then
    raise exception 'VOTING_CLOSED';
  end if;

  minute_bucket := pg_catalog.date_trunc('minute', checked_at);
  insert into app_private.weekly_vote_limits as limits(voter_id, minute_start, actions)
    values (voter, minute_bucket, 1)
    on conflict (voter_id) do update set
      actions = case when limits.minute_start = excluded.minute_start then limits.actions + 1 else 1 end,
      minute_start = excluded.minute_start
    where limits.minute_start <> excluded.minute_start or limits.actions < 40;
  if not found then raise exception 'VOTE_RATE_LIMITED'; end if;

  if p_voted then
    insert into app_private.weekly_votes (product_id, voter_id, week_start)
      values (p_product_id, voter, booked_week) on conflict do nothing;
  else
    delete from app_private.weekly_votes v where v.product_id = p_product_id and v.voter_id = voter
      and v.week_start = booked_week;
  end if;

  return query select p_voted, count(*)::integer from app_private.weekly_votes v
    where v.product_id = p_product_id and v.week_start = booked_week;
end;
$$;
revoke all on function public.set_weekly_launch_vote(uuid, boolean) from public, anon, service_role;
grant execute on function public.set_weekly_launch_vote(uuid, boolean) to authenticated;

create function public.read_my_weekly_votes()
returns table (product_id uuid, voted boolean, is_own boolean)
language sql stable security definer set search_path = '' as $$
  select p.id, v.voter_id is not null, p.maker_id = viewer.id
  from (select app_private.current_profile_id() as id) viewer
  cross join public.products p
  join app_private.launch_seat_claims c on c.product_id = p.id
  left join app_private.weekly_votes v on v.product_id = p.id and v.voter_id = viewer.id and v.week_start = c.week_start
  where viewer.id is not null and c.week_start = pg_catalog.date_trunc('week', pg_catalog.now() at time zone 'UTC')::date
    and c.activated_at is not null and c.released_at is null
    and p.status = 'published' and not p.is_sample and p.published_at <= pg_catalog.now()
$$;
revoke all on function public.read_my_weekly_votes() from public, anon, service_role;
grant execute on function public.read_my_weekly_votes() to authenticated;

create function app_private.close_weekly_launch_votes(p_run_at timestamptz default pg_catalog.clock_timestamp())
returns integer language plpgsql security definer set search_path = '' as $$
declare
  week_to_close date;
  closed_count integer := 0;
begin
  for week_to_close in
    select w.week_start from app_private.launch_weeks w
    where ((w.week_start + 7)::timestamp at time zone 'UTC') <= p_run_at
      and not exists (select 1 from app_private.closed_vote_weeks f where f.week_start = w.week_start)
      and exists (select 1 from app_private.launch_seat_claims c where c.week_start = w.week_start and c.activated_at is not null)
    order by w.week_start
    for update of w skip locked
  loop
    insert into app_private.closed_vote_weeks (week_start, closed_at)
      values (week_to_close, p_run_at) on conflict do nothing;
    if not found then continue; end if;
    insert into app_private.weekly_vote_results (week_start, product_id, vote_count, final_rank)
      select week_to_close, p.product_id, p.vote_count, p.rank_order
      from app_private.count_weekly_launch_votes(week_to_close) p;
    closed_count := closed_count + 1;
  end loop;
  return closed_count;
end;
$$;
revoke all on function app_private.close_weekly_launch_votes(timestamptz) from public, anon, authenticated, service_role;

create function public.read_weekly_launch_votes(p_week_start date)
returns table (product_id uuid, slug text, name text, vote_count integer, rank_order integer)
language sql stable security definer set search_path = '' as $$
  select p.id, p.slug, p.name, tally.vote_count, tally.rank_order
  from app_private.count_weekly_launch_votes(p_week_start) tally
  join public.products p on p.id = tally.product_id
  where p_week_start = pg_catalog.date_trunc('week', pg_catalog.now() at time zone 'UTC')::date
    and not exists (select 1 from app_private.closed_vote_weeks w where w.week_start = p_week_start)
  union all
  select p.id, p.slug, p.name, r.vote_count, r.final_rank
  from app_private.weekly_vote_results r
  join public.products p on p.id = r.product_id
  where r.week_start = p_week_start and p.status = 'published' and not p.is_sample
    and p.published_at <= pg_catalog.now()
  order by rank_order
$$;
revoke all on function public.read_weekly_launch_votes(date) from public;
grant execute on function public.read_weekly_launch_votes(date) to anon, authenticated;

create function public.read_closed_launch_weeks()
returns table (week_start date)
language sql stable security definer set search_path = '' as $$
  select w.week_start from app_private.closed_vote_weeks w order by w.week_start desc
$$;
revoke all on function public.read_closed_launch_weeks() from public;
grant execute on function public.read_closed_launch_weeks() to anon, authenticated;

commit;
