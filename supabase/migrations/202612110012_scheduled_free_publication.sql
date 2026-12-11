begin;

alter table public.products
  add column launch_activation_issue text
    check (launch_activation_issue in ('cancelled', 'eligibility', 'missed_start'));

alter table app_private.launch_seat_claims add column activated_at timestamptz;

create index launch_confirmed_due on app_private.launch_seat_claims(week_start, product_id)
  where released_at is null and activated_at is null and expires_at is null
    and product_id is not null and plan = 'free';

-- Run after products_assign_founding_free_week when a released booking is retried.
create function app_private.clear_previous_launch_issue()
returns trigger language plpgsql set search_path = '' as $$
begin
  if new.launch_week_start is not null and new.launch_week_start is distinct from old.launch_week_start then
    new.launch_activation_issue := null;
  end if;
  return new;
end;
$$;
revoke all on function app_private.clear_previous_launch_issue() from public, anon, authenticated;
create trigger products_clear_previous_launch_issue before update on public.products
  for each row execute function app_private.clear_previous_launch_issue();

-- Only the database owner/cron runs this. Tests pass a fixed clock to exercise the UTC transition.
create function app_private.activate_scheduled_free_launches(p_run_at timestamptz default pg_catalog.clock_timestamp())
returns table (published integer, needs_attention integer)
language plpgsql security definer set search_path = '' as $$
declare
  booking record;
  issue text;
begin
  published := 0;
  needs_attention := 0;

  for booking in
    select p.id, p.maker_id, p.status, p.is_sample, p.is_bootstrap, p.founding_free_requested,
      p.published_at, p.launch_week_start, p.canonical_url, p.name, p.tagline, p.description,
      c.id as claim_id, c.maker_id as claim_maker_id, c.week_start,
      c.week_start::timestamp at time zone 'UTC' as opens_at
    from public.products p
    join app_private.launch_seat_claims c on c.product_id = p.id
    where c.plan = 'free' and c.released_at is null and c.activated_at is null and c.expires_at is null
      and c.week_start <= (p_run_at at time zone 'UTC')::date
    order by c.week_start, p.id
    limit 250
    for update of p skip locked
  loop
    perform 1 from app_private.launch_seat_claims c
      where c.id = booking.claim_id and c.released_at is null and c.activated_at is null for update;
    if not found then continue; end if;

    if booking.status = 'published' and booking.published_at is not null then
      update app_private.launch_seat_claims set activated_at = booking.published_at where id = booking.claim_id;
      continue;
    end if;

    issue := null;
    if p_run_at >= booking.opens_at + interval '5 minutes' then
      issue := 'missed_start';
    elsif booking.status <> 'approved' or booking.is_sample or booking.is_bootstrap
      or not booking.founding_free_requested or booking.published_at is not null
      or booking.claim_maker_id is distinct from booking.maker_id
      or booking.launch_week_start is distinct from booking.week_start
      or booking.canonical_url is null or pg_catalog.char_length(pg_catalog.btrim(booking.name)) < 2
      or pg_catalog.char_length(pg_catalog.btrim(booking.tagline)) < 5
      or pg_catalog.char_length(pg_catalog.btrim(booking.description)) < 20
      or not exists (select 1 from public.product_categories pc where pc.product_id = booking.id)
      or exists (select 1 from public.product_assets a where a.product_id = booking.id and a.status = 'pending')
      or exists (
        select 1 from public.products p where p.maker_id = booking.maker_id and p.id <> booking.id
          and not p.is_sample and p.published_at is not null
      )
    then
      issue := 'eligibility';
    else
      perform 1 from app_private.identities i
        where i.profile_id = booking.maker_id and i.disabled_at is null for share;
      if not found then issue := 'eligibility'; end if;
    end if;

    if issue is not null then
      update app_private.launch_seat_claims set released_at = p_run_at where id = booking.claim_id;
      update public.products
        set launch_activation_issue = issue,
            launch_week_start = case when issue = 'missed_start' then null else launch_week_start end
        where id = booking.id;
      needs_attention := needs_attention + 1;
    else
      update public.products
        set status = 'published', published_at = p_run_at, launch_activation_issue = null
        where id = booking.id;
      update app_private.launch_seat_claims set activated_at = p_run_at where id = booking.claim_id;
      published := published + 1;
    end if;
  end loop;
  return next;
end;
$$;
revoke all on function app_private.activate_scheduled_free_launches(timestamptz)
  from public, anon, authenticated, service_role;

create function public.cancel_founding_free_booking(p_product_id uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  maker uuid := app_private.current_profile_id();
  booked_week date;
  checked_at timestamptz;
begin
  select p.launch_week_start into booked_week from public.products p
    where p.id = p_product_id and p.maker_id = maker and p.status = 'approved'
      and p.published_at is null and p.founding_free_requested and not p.is_sample
    for update;
  checked_at := pg_catalog.clock_timestamp();
  if not found or booked_week is null or checked_at >= (booked_week::timestamp at time zone 'UTC') - interval '24 hours'
    then return false; end if;

  update app_private.launch_seat_claims set released_at = checked_at
    where product_id = p_product_id and maker_id = maker and week_start = booked_week
      and plan = 'free' and activated_at is null and released_at is null and expires_at is null;
  if not found then return false; end if;
  update public.products set launch_week_start = null, launch_activation_issue = 'cancelled'
    where id = p_product_id;
  return true;
end;
$$;
revoke all on function public.cancel_founding_free_booking(uuid) from public, anon, service_role;
grant execute on function public.cancel_founding_free_booking(uuid) to authenticated;

commit;
