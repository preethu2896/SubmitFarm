begin;

do $$
declare
  utc_monday date := date_trunc('week', now() at time zone 'UTC')::date;
  target_week date := utc_monday - 7;
  future_week date := utc_monday + 28;
  opens timestamptz := target_week::timestamp at time zone 'UTC';
  fixture record;
  maker uuid;
  product uuid;
  counts record;
begin
  insert into app_private.launch_weeks(week_start)
    values (target_week - 7), (target_week), (future_week);

  for fixture in select * from (values
    ('zipora', 'ZIPora', 'https://zipora.online', target_week, false),
    ('obs', 'OBS Studio', 'https://obsproject.com', target_week, false),
    ('anytype', 'Anytype', 'https://anytype.io', future_week, false),
    ('calcom', 'Cal.com', 'https://cal.com', future_week, false),
    ('unfair', 'Unfair', 'https://unfair.so', target_week, true),
    ('figma', 'Figma', 'https://figma.com', target_week - 7, false)
  ) as input(slug, name, website, week, disable_identity) loop
    maker := public.provision_profile('user_sched_' || fixture.slug, 'maker-' || fixture.slug, fixture.name);
    insert into public.products(maker_id, slug, name, tagline, description, website_url, canonical_url,
      status, founding_free_requested, launch_week_start)
    values (maker, fixture.slug, fixture.name, 'Independently made software',
      'Rollback-only fixture for scheduled publication.', fixture.website, replace(fixture.website, 'https://', ''),
      'approved', true, fixture.week) returning id into product;
    insert into public.product_categories(product_id, category_slug) values (product, 'productivity');
    insert into app_private.launch_seat_claims(week_start, plan, product_id, maker_id)
      values (fixture.week, 'free', product, maker);
    if fixture.disable_identity then
      update app_private.identities set disabled_at = now() where profile_id = maker;
    end if;
  end loop;

  select * into counts from app_private.activate_scheduled_free_launches(opens - interval '1 microsecond');
  if counts.published <> 0 or counts.needs_attention <> 1
    then raise exception 'A future booking published or an old missed booking was not detected'; end if;
  if not exists (select 1 from public.products where slug = 'figma' and launch_activation_issue = 'missed_start'
      and launch_week_start is null and published_at is null)
    then raise exception 'The missed booking was falsely published or cannot be rebooked'; end if;

  select * into counts from app_private.activate_scheduled_free_launches(opens);
  if counts.published <> 2 or counts.needs_attention <> 1
    then raise exception 'Expected two live launches and one blocked account'; end if;
  if (select count(*) from public.products where slug in ('zipora', 'obs') and status = 'published'
      and launch_week_start = target_week and published_at = opens) <> 2
    then raise exception 'ZIPora and the other eligible product did not publish correctly'; end if;
  if not exists (select 1 from public.products where slug = 'unfair' and status = 'approved'
    and launch_activation_issue = 'eligibility' and published_at is null)
    then raise exception 'A disabled maker was published'; end if;
  if not exists (select 1 from public.products where slug = 'anytype' and status = 'approved' and published_at is null)
    then raise exception 'A future booking was changed'; end if;

  select * into counts from app_private.activate_scheduled_free_launches(opens + interval '1 minute');
  if counts.published <> 0 or counts.needs_attention <> 0
    then raise exception 'Retry was not idempotent'; end if;
  if (select count(*) from app_private.launch_seat_claims where activated_at = opens and released_at is null) <> 2
    then raise exception 'Retry overwrote an activation or released a published seat'; end if;
end;
$$;

set local role anon;
do $$ begin
  if (select count(*) from public.products where slug in ('zipora', 'obs', 'unfair', 'figma', 'anytype')) <> 2
    then raise exception 'Anonymous catalog visibility differs from activated products'; end if;
  if has_function_privilege('public.cancel_founding_free_booking(uuid)', 'EXECUTE')
    or has_function_privilege('app_private.activate_scheduled_free_launches(timestamptz)', 'EXECUTE')
    then raise exception 'Anonymous role can mutate bookings or activate products'; end if;
end $$;
reset role;

select set_config('request.jwt.claims','{"sub":"user_sched_anytype","role":"authenticated"}', true);
set local role authenticated;
do $$
declare
  own_id uuid;
  zipora_id uuid;
begin
  select id into own_id from public.products where slug = 'anytype';
  select id into zipora_id from public.products where slug = 'zipora';
  if public.cancel_founding_free_booking(zipora_id) then raise exception 'Non-owner can cancel'; end if;
  if not public.cancel_founding_free_booking(own_id) then raise exception 'Owner cannot cancel before cutoff'; end if;
  if public.cancel_founding_free_booking(own_id) then raise exception 'Already released seat can be cancelled'; end if;
  if has_function_privilege('app_private.activate_scheduled_free_launches(timestamptz)', 'EXECUTE')
    then raise exception 'Authenticated role can activate products'; end if;
end;
$$;
reset role;

do $$ begin
  if not exists (select 1 from public.products p join app_private.launch_seat_claims c on c.product_id = p.id
     where p.slug = 'anytype' and p.launch_activation_issue = 'cancelled' and p.launch_week_start is null and c.released_at is not null)
    then raise exception 'Cancellation did not clear booking and free the seat'; end if;
end $$;
rollback;
