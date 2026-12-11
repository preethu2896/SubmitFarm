begin;

do $$
declare
  monday date := date_trunc('week', now() at time zone 'UTC')::date;
  entry record;
  owner_id uuid;
  activated timestamptz;
begin
  insert into app_private.launch_weeks(week_start) values (monday - 7), (monday);
  for entry in select * from (values
    ('bf110000-0000-4000-8000-000000000001'::uuid, 'zipora', 'ZIPora', monday),
    ('bf110000-0000-4000-8000-000000000002'::uuid, 'obs', 'OBS Studio', monday),
    ('bf110000-0000-4000-8000-000000000003'::uuid, 'calcom', 'Cal.com', monday),
    ('bf110000-0000-4000-8000-000000000004'::uuid, 'anytype', 'Anytype', monday - 7),
    ('bf110000-0000-4000-8000-000000000005'::uuid, 'unfair', 'Unfair', monday)
  ) as product(id, slug, name, week_start) loop
    owner_id := public.provision_profile('user_vote_' || entry.slug, 'votes-' || entry.slug, entry.name);
    activated := entry.week_start::timestamp at time zone 'UTC';
    insert into public.products(id, maker_id, slug, name, website_url, status, published_at, launch_week_start)
      values (entry.id, owner_id, entry.slug, entry.name, 'https://' || entry.slug || '.example.com',
        case when entry.slug = 'unfair' then 'hidden'::public.product_status else 'published' end, activated, entry.week_start);
    insert into app_private.launch_seat_claims(week_start, plan, product_id, maker_id, activated_at)
      values (entry.week_start, 'free', entry.id, owner_id, activated);
  end loop;
  perform public.provision_profile('user_vote_tester1', 'votes-tester-one', 'First tester');
  perform public.provision_profile('user_vote_tester2', 'votes-tester-two', 'Second tester');
  perform public.provision_profile('user_vote_disabled', 'votes-disabled', 'Disabled tester');
  update app_private.identities set disabled_at = now() where clerk_subject = 'user_vote_disabled';
end $$;

set local role anon;
do $$ begin
  if has_function_privilege('public.set_weekly_launch_vote(uuid,boolean)', 'EXECUTE')
    or has_function_privilege('public.read_my_weekly_votes()', 'EXECUTE') then
    raise exception 'Anonymous visitor can vote or read personal vote state';
  end if;
end $$;
reset role;

select set_config('request.jwt.claims','{"sub":"user_vote_zipora","role":"authenticated"}',true);
set local role authenticated;
do $$ begin
  if not exists (select 1 from public.read_my_weekly_votes()
    where product_id = 'bf110000-0000-4000-8000-000000000001' and is_own and not voted) then
    raise exception 'Own launch is missing from the vote boundary';
  end if;
  begin
    perform public.set_weekly_launch_vote('bf110000-0000-4000-8000-000000000001', true);
    raise exception 'Allowed a self vote';
  exception when raise_exception then
    if sqlerrm <> 'SELF_VOTE' then raise; end if;
  end;
end $$;

select set_config('request.jwt.claims','{"sub":"user_vote_tester1","role":"authenticated"}',true);
do $$
declare
  zipora uuid := 'bf110000-0000-4000-8000-000000000001';
begin
  if (select vote_count from public.set_weekly_launch_vote(zipora, true)) <> 1 then
    raise exception 'First vote was not recorded';
  end if;
  if (select vote_count from public.set_weekly_launch_vote(zipora, true)) <> 1 then
    raise exception 'Repeat request counted twice';
  end if;
  if (select vote_count from public.set_weekly_launch_vote(zipora, false)) <> 0 then
    raise exception 'Open-week vote could not be removed';
  end if;
  if (select vote_count from public.set_weekly_launch_vote(zipora, true)) <> 1 then
    raise exception 'Recast vote did not restore exactly one vote';
  end if;
  perform public.set_weekly_launch_vote('bf110000-0000-4000-8000-000000000002', true);
  perform public.set_weekly_launch_vote('bf110000-0000-4000-8000-000000000003', true);
  begin
    perform public.set_weekly_launch_vote('bf110000-0000-4000-8000-000000000004', true);
    raise exception 'Accepted a vote after the prior UTC week ended';
  exception when raise_exception then
    if sqlerrm <> 'VOTING_CLOSED' then raise; end if;
  end;
  begin
    perform public.set_weekly_launch_vote('bf110000-0000-4000-8000-000000000005', true);
    raise exception 'Accepted a vote for a hidden product';
  exception when raise_exception then
    if sqlerrm <> 'PRODUCT_UNAVAILABLE' then raise; end if;
  end;
end $$;

select set_config('request.jwt.claims','{"sub":"user_vote_tester2","role":"authenticated"}',true);
do $$ begin
  if (select vote_count from public.set_weekly_launch_vote('bf110000-0000-4000-8000-000000000003', true)) <> 2
    then raise exception 'Distinct users cannot both vote for a product'; end if;
  if exists (select 1 from public.read_my_weekly_votes()
    where product_id = 'bf110000-0000-4000-8000-000000000001' and voted)
    then raise exception 'A user saw another user’s vote as their own'; end if;
end $$;

select set_config('request.jwt.claims','{"sub":"user_vote_disabled","role":"authenticated"}',true);
do $$ begin
  begin
    perform public.set_weekly_launch_vote('bf110000-0000-4000-8000-000000000001', true);
    raise exception 'Accepted a restricted account vote';
  exception when raise_exception then
    if sqlerrm <> 'VOTER_UNAVAILABLE' then raise; end if;
  end;
end $$;
reset role;

do $$
declare
  monday date := date_trunc('week', now() at time zone 'UTC')::date;
  boundary timestamptz := (monday + 7)::timestamp at time zone 'UTC';
begin
  perform app_private.close_weekly_launch_votes(boundary - interval '1 microsecond');
  if exists (select 1 from public.read_closed_launch_weeks() where week_start = monday)
    then raise exception 'Current standings closed before the boundary'; end if;
  if app_private.close_weekly_launch_votes(boundary) <> 1
    or app_private.close_weekly_launch_votes(boundary) <> 0
    then raise exception 'The boundary did not freeze results exactly once'; end if;
  if (select string_agg(slug || ':' || vote_count, ',' order by rank_order)
    from public.read_weekly_launch_votes(monday)) is distinct from 'calcom:2,zipora:1,obs:1'
    then raise exception 'Saved counts or deterministic rank order are wrong'; end if;
end $$;

select set_config('request.jwt.claims','{"sub":"user_vote_tester1","role":"authenticated"}',true);
set local role authenticated;
do $$ begin
  begin
    perform public.set_weekly_launch_vote('bf110000-0000-4000-8000-000000000001', false);
    raise exception 'Closed result still accepts retractions';
  exception when raise_exception then
    if sqlerrm <> 'VOTING_CLOSED' then raise; end if;
  end;
end $$;
reset role;

delete from app_private.weekly_votes;
set local role anon;
do $$ begin
  if (select vote_count from public.read_weekly_launch_votes(date_trunc('week', now() at time zone 'UTC')::date)
      where slug = 'calcom') <> 2 then raise exception 'Public archive depends on mutable vote rows'; end if;
end $$;
reset role;
rollback;
