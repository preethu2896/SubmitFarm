begin;

alter table public.products
  add column founding_free_requested boolean not null default false,
  add column launch_week_start date,
  add column free_booking_issue text check (free_booking_issue in ('premium_required', 'no_seats'));

create table app_private.founding_launch_policy (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default true
);
alter table app_private.founding_launch_policy enable row level security;
revoke all on app_private.founding_launch_policy from public, anon, authenticated;
insert into app_private.founding_launch_policy default values;

alter table app_private.launch_seat_claims enable row level security;
alter table app_private.launch_seat_claims
  add column product_id uuid references public.products(id) on delete cascade,
  add column maker_id uuid references public.profiles(id) on delete cascade;

create unique index launch_active_product_claim on app_private.launch_seat_claims(product_id)
  where released_at is null and product_id is not null;
create unique index launch_active_first_free_claim on app_private.launch_seat_claims(maker_id)
  where released_at is null and maker_id is not null and plan = 'free';

create function app_private.assign_founding_free_week()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  candidate record;
  current_week date := pg_catalog.date_trunc('week', pg_catalog.now() at time zone 'UTC')::date;
begin
  if not old.founding_free_requested and not new.founding_free_requested then
    return new;
  end if;

  if new.status in ('hidden', 'rejected') or new.maker_id <> old.maker_id then
    update app_private.launch_seat_claims
      set released_at = pg_catalog.now()
      where product_id = new.id and released_at is null;
    new.launch_week_start := null;
    new.free_booking_issue := null;
    if new.maker_id <> old.maker_id then
      new.founding_free_requested := false;
    end if;
    return new;
  end if;

  if new.status <> 'approved' or new.launch_week_start is not null or new.is_sample then
    return new;
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('founding-free:maker:' || new.maker_id::text, 0));
  if not exists (
    select 1 from app_private.identities i where i.profile_id = new.maker_id and i.disabled_at is null
  ) then
    return new;
  end if;
  if exists (
    select 1 from public.products p
    where p.maker_id = new.maker_id and p.id <> new.id and not p.is_sample
      and (p.published_at is not null or p.status = 'published')
  ) or exists (
    select 1 from app_private.launch_seat_claims c
    where c.maker_id = new.maker_id and c.plan = 'free' and c.released_at is null
  ) then
    new.free_booking_issue := 'premium_required';
    return new;
  end if;

  new.free_booking_issue := 'no_seats';
  for candidate in
    select w.week_start, w.free_capacity from app_private.launch_weeks w
    where w.week_start > current_week and w.week_start <= current_week + 147 and not w.closed
      and pg_catalog.now() < (w.week_start::timestamp at time zone 'UTC') - interval '24 hours'
    order by w.week_start for update of w
  loop
    if (select count(*) from app_private.launch_seat_claims c
        where c.week_start = candidate.week_start and c.plan = 'free' and c.released_at is null
          and (c.expires_at is null or c.expires_at > pg_catalog.now())) < candidate.free_capacity then
      insert into app_private.launch_seat_claims (week_start, plan, product_id, maker_id)
      values (candidate.week_start, 'free', new.id, new.maker_id);
      new.launch_week_start := candidate.week_start;
      new.free_booking_issue := null;
      exit;
    end if;
  end loop;
  return new;
end;
$$;
revoke all on function app_private.assign_founding_free_week() from public, anon, authenticated;

create trigger products_assign_founding_free_week
before update of status, maker_id on public.products
for each row execute function app_private.assign_founding_free_week();

create function public.finalize_founding_free_launch(
  p_product_id uuid, p_maker_id uuid, p_draft_id uuid, p_revision integer,
  p_expected_asset_count integer, p_flag text
) returns table (id uuid, slug text, name text, status public.product_status, launch_week_start date)
language plpgsql security definer set search_path = '' as $$
declare
  current_product public.products%rowtype;
  listing_host text;
  review_flag text := p_flag;
begin
  select * into current_product from public.products p
  where p.id = p_product_id and p.maker_id = p_maker_id and p.source_draft_id = p_draft_id
    and not p.is_sample for update;
  if not found or not exists (
    select 1 from app_private.identities i where i.profile_id = p_maker_id and i.disabled_at is null
  ) then
    raise exception 'PRODUCT_LOCKED' using errcode = 'P0002';
  end if;
  perform 1 from public.account_drafts d
    where d.id = p_draft_id and d.maker_id = p_maker_id and d.revision = p_revision for share;
  if not found then
    raise exception 'DRAFT_REVISION_CHANGED' using errcode = '40001';
  end if;

  if current_product.status = 'draft' then
    if not exists (select 1 from app_private.founding_launch_policy where enabled) then
      raise exception 'FOUNDING_LAUNCH_DISABLED' using errcode = 'P0001';
    end if;
    listing_host := pg_catalog.regexp_replace(pg_catalog.split_part(current_product.canonical_url, '/', 1), ':[0-9]+$', '');
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended('founding-free:host:' || listing_host, 0));
    if review_flag is null and exists (
      select 1 from public.products p
      where p.id <> p_product_id and not p.is_sample and p.status in ('pending_review', 'approved', 'published')
        and pg_catalog.regexp_replace(pg_catalog.split_part(p.canonical_url, '/', 1), ':[0-9]+$', '') = listing_host
    ) then
      review_flag := 'Another active listing uses this host. Confirm whether these are distinct products.';
    end if;

    perform 1 from public.finalize_draft_product_submission(p_product_id, p_maker_id, p_expected_asset_count);
    if review_flag is not null then
      update public.products p set founding_free_requested = true where p.id = p_product_id;
      insert into public.moderation_internal_notes(product_id, note) values (p_product_id, review_flag);
    else
      update public.products p set founding_free_requested = true, status = 'approved' where p.id = p_product_id;
      insert into public.moderation_events(product_id, action, from_status, to_status, maker_note)
      values (p_product_id, 'approved', 'pending_review', 'approved', 'Passed automated founding launch checks.');
    end if;
  elsif current_product.founding_free_requested and current_product.status = 'approved'
        and current_product.launch_week_start is null then
    update public.products p set status = 'approved' where p.id = p_product_id;
  end if;

  return query select p.id, p.slug, p.name, p.status, p.launch_week_start
  from public.products p where p.id = p_product_id;
end;
$$;
revoke all on function public.finalize_founding_free_launch(uuid, uuid, uuid, integer, integer, text)
  from public, anon, authenticated;
grant execute on function public.finalize_founding_free_launch(uuid, uuid, uuid, integer, integer, text)
  to service_role;

commit;
