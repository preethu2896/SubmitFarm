begin;

do $$
declare
  maker uuid := public.provision_profile('user_founding_a', 'founding-maker-a', 'Founding Maker A');
  other_maker uuid := public.provision_profile('user_founding_b', 'founding-maker-b', 'Founding Maker B');
  week_one date := date_trunc('week', now() at time zone 'UTC')::date + 14;
  week_two date := week_one + 7;
  zipora record;
  flagged record;
  next_product record;
  draft_id uuid;
  flagged_draft_id uuid;
  next_draft_id uuid;
  result record;
begin
  insert into app_private.launch_weeks(week_start, free_capacity, closed)
    values (week_one - 7, 1, true), (week_one, 1, false), (week_two, 1, false);
  insert into public.account_drafts(maker_id, data) values (maker, '{}') returning id into draft_id;
  insert into public.account_drafts(maker_id, data) values (other_maker, '{}') returning id into flagged_draft_id;
  insert into public.account_drafts(maker_id, data) values (maker, '{}') returning id into next_draft_id;

  select * into zipora from public.submit_draft_product(
    maker, draft_id, 'zipora', 'ZIPora', 'Free PDF, Image & Video Tools',
    'Free web tools for converting and organizing files.', 'https://zipora.online', 'zipora.online',
    'Free', 'Web', array['Web'], '{}', '{}', '', '', array['productivity'], ''
  );
  begin
    perform public.finalize_founding_free_launch(zipora.id, maker, draft_id, 2, 0, null);
    raise exception 'Stale revision accepted';
  exception when serialization_failure then null;
  end;
  select * into result from public.finalize_founding_free_launch(zipora.id, maker, draft_id, 1, 0, null);
  if result.status <> 'approved' or result.launch_week_start is distinct from week_one
    then raise exception 'ZIPora was not approved and booked in the earliest available week'; end if;
  if (select published_at from public.products where id = zipora.id) is not null
    then raise exception 'Booking published the product early'; end if;
  perform public.finalize_founding_free_launch(zipora.id, maker, draft_id, 1, 0, null);
  if (select count(*) from app_private.launch_seat_claims where product_id = zipora.id) <> 1
    then raise exception 'Retry duplicated ZIPora seat'; end if;
  if (select free_remaining from public.read_launch_week_availability() where week_start = week_one) <> 0
    then raise exception 'Booked seat not reflected in public availability'; end if;

  select * into flagged from public.submit_draft_product(
    other_maker, flagged_draft_id, 'founding-flagged', 'Flagged listing', 'Potentially unsafe website',
    'The approved listing requires a moderator decision.', 'https://flagged.example.com', 'flagged.example.com',
    'Free', 'Web', array['Web'], '{}', '{}', '', '', array['productivity'], ''
  );
  select * into result from public.finalize_founding_free_launch(flagged.id, other_maker, flagged_draft_id, 1, 0, 'Redirect check');
  if result.status <> 'pending_review' or result.launch_week_start is not null
    or not exists (select 1 from public.moderation_internal_notes where product_id = flagged.id and note = 'Redirect check')
    then raise exception 'Flagged listing bypassed review or lost its reason'; end if;
  update public.products set status = 'approved' where id = flagged.id;
  if (select launch_week_start from public.products where id = flagged.id) is distinct from week_two
    then raise exception 'Admin approval did not secure the next open week'; end if;

  select * into next_product from public.submit_draft_product(
    maker, next_draft_id, 'second-founding-product', 'Second listing', 'Another legitimate product',
    'A second project from the same founding maker.', 'https://another.example.com', 'another.example.com',
    'Free', 'Web', array['Web'], '{}', '{}', '', '', array['productivity'], ''
  );
  select * into result from public.finalize_founding_free_launch(next_product.id, maker, next_draft_id, 1, 0, null);
  if result.launch_week_start is not null
    or (select free_booking_issue from public.products where id = next_product.id) <> 'premium_required'
    then raise exception 'Two first-product seats allocated to the same maker'; end if;
  update public.products set status = 'hidden' where id = zipora.id;
  if (select free_remaining from public.read_launch_week_availability() where week_start = week_one) <> 1
    then raise exception 'Hiding the listing did not restore availability'; end if;
end;
$$;

set local role authenticated;
do $$ begin
  if has_function_privilege('public.finalize_founding_free_launch(uuid,uuid,uuid,integer,integer,text)', 'EXECUTE')
    then raise exception 'Authenticated clients can bypass review'; end if;
end $$;
reset role;
rollback;
