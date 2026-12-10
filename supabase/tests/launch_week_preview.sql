begin;
select public.provision_profile('user_launch_badge_a', 'badge-owner-a', 'Badge Owner');
select public.provision_profile('user_launch_badge_b', 'badge-owner-b', 'Other Maker');

insert into app_private.launch_weeks (week_start, free_capacity, premium_capacity)
select date_trunc('week', now() at time zone 'UTC')::date + 14, 2, 2;
insert into app_private.launch_seat_claims (week_start, plan, expires_at, released_at)
select week_start, claim.plan, claim.expires_at, claim.released_at
from app_private.launch_weeks
cross join (values
  ('free', null::timestamptz, null::timestamptz),
  ('free', now() - interval '1 hour', null),
  ('premium', null, now())
) as claim(plan, expires_at, released_at);

set local role anon;
do $$ begin
  if not exists (select 1 from public.read_launch_week_availability()
    where not is_live and not closed and free_remaining = 1 and premium_remaining = 2)
  then raise exception 'Launch seat accounting failed'; end if;
  if has_function_privilege('public.record_draft_badge_check(uuid,uuid,integer,boolean,timestamptz)', 'EXECUTE')
  then raise exception 'Anon can write verification'; end if;
end $$;

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"user_launch_badge_a","role":"authenticated"}',true);
insert into public.account_drafts(data) values ('{"slug":"test-badge"}');
do $$ begin
  if has_function_privilege('public.record_draft_badge_check(uuid,uuid,integer,boolean,timestamptz)', 'EXECUTE')
  then raise exception 'Owner can forge verification'; end if;
end $$;
reset role;

do $$
declare d public.account_drafts%rowtype;
begin
  select * into strict d from public.account_drafts;
  if public.record_draft_badge_check(d.id, d.maker_id, 2, true, now())
  then raise exception 'Wrong revision accepted'; end if;
  if not public.record_draft_badge_check(d.id, d.maker_id, 1, true, now())
  then raise exception 'Matching draft was not recorded'; end if;
end $$;

set local role authenticated;
do $$ begin
  if not exists (select 1 from public.draft_badge_checks where badge_found)
  then raise exception 'Owner cannot read verification'; end if;
end $$;
select set_config('request.jwt.claims','{"sub":"user_launch_badge_b","role":"authenticated"}',true);
do $$ begin
  if exists (select 1 from public.draft_badge_checks)
  then raise exception 'Verification leaked cross owner'; end if;
end $$;
select set_config('request.jwt.claims','{"sub":"user_launch_badge_a","role":"authenticated"}',true);
update public.account_drafts set data = '{"slug":"new-badge"}';
do $$ begin
  if exists (select 1 from public.draft_badge_checks)
  then raise exception 'Verification leaked to a later draft revision'; end if;
end $$;
reset role;
rollback;
