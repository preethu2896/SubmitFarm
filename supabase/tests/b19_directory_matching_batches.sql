-- Run the whole acceptance script as one query. All records are rolled back.
begin;
select set_config('b19.run', replace(gen_random_uuid()::text, '-', ''), true);
select set_config('b19.product_a', gen_random_uuid()::text, true),
       set_config('b19.product_b', gen_random_uuid()::text, true),
       set_config('b19.batch_a', gen_random_uuid()::text, true),
       set_config('b19.batch_b', gen_random_uuid()::text, true),
       set_config('b19.host', 'b19-' || current_setting('b19.run') || '.example', true);
select set_config('b19.subject_a', 'user_b19_a_' || current_setting('b19.run'), true),
       set_config('b19.subject_b', 'user_b19_b_' || current_setting('b19.run'), true);
select set_config('b19.owner', public.provision_profile(
  current_setting('b19.subject_a'), 'b19-a-' || left(current_setting('b19.run'), 16), 'B19 acceptance A'
)::text, true);
select set_config('b19.other', public.provision_profile(
  current_setting('b19.subject_b'), 'b19-b-' || left(current_setting('b19.run'), 16), 'B19 acceptance B'
)::text, true);
insert into public.directory_campaign_products (id, maker_id, package_id, data) values
  (current_setting('b19.product_a')::uuid, current_setting('b19.owner')::uuid, 'starter', jsonb_build_object('name', 'Product', 'website', 'https://' || current_setting('b19.host'))),
  (current_setting('b19.product_b')::uuid, current_setting('b19.owner')::uuid, 'starter', jsonb_build_object('name', 'Other draft', 'website', 'https://www.' || current_setting('b19.host')));

select set_config('b19.plan', jsonb_build_object(
  'productId', id, 'revision', revision, 'product', data, 'packageId', package_id,
  'host', current_setting('b19.host'), 'mode', 'simulation-only',
  'destinations', jsonb_build_array(
    jsonb_build_object('id','first','intake','example.test/a','state','ready','guideVersion','1'),
    jsonb_build_object('id','second','intake','example.test/b','state','ready','guideVersion','1')
  )
)::text, true)
from public.directory_campaign_products where id = current_setting('b19.product_a')::uuid;

set local role service_role;
do $$
declare
  owner uuid := current_setting('b19.owner')::uuid;
  other_owner uuid := current_setting('b19.other')::uuid;
  product uuid := current_setting('b19.product_a')::uuid;
  batch uuid := current_setting('b19.batch_a')::uuid;
  plan jsonb := current_setting('b19.plan')::jsonb;
begin
  if public.approve_directory_batch(owner, batch, product, 1, current_setting('b19.host'), repeat('a',64), plan) <> batch
    or public.approve_directory_batch(owner, batch, product, 1, current_setting('b19.host'), repeat('a',64), plan) <> batch then
    raise exception 'Approval replay did not return the original batch';
  end if;
  if public.cancel_directory_batch(other_owner, batch) then raise exception 'Cross-account cancellation'; end if;
  begin
    perform public.approve_directory_batch(other_owner, gen_random_uuid(), product, 1, current_setting('b19.host'), repeat('b',64), plan);
    raise exception 'Approved a foreign product';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'PRODUCT_CHANGED' then raise; end if;
  end;
  begin
    perform public.approve_directory_batch(owner, gen_random_uuid(), product, 1, current_setting('b19.host'), repeat('b',64), plan);
    raise exception 'Approved a second batch using an existing intake';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'INTAKE_ALREADY_PLANNED' then raise; end if;
  end;
  begin
    perform app_private.claim_directory_simulation(owner, batch, gen_random_uuid());
    raise exception 'Service role could claim a simulation';
  exception when insufficient_privilege then null; end;
end
$$;
reset role;

set local role authenticated;
select set_config('request.jwt.claims', jsonb_build_object('sub', current_setting('b19.subject_a'), 'role', 'authenticated')::text, true);
do $$ begin
  if not exists (select 1 from public.directory_campaign_batches where id = current_setting('b19.batch_a')::uuid)
    or cardinality(public.my_directory_intakes(current_setting('b19.host'))) <> 2 then raise exception 'Missing owner batch'; end if;
  begin
    update public.directory_campaign_batches set snapshot = '{}' where id = current_setting('b19.batch_a')::uuid;
    raise exception 'Owner could mutate an immutable approval';
  exception when insufficient_privilege then null; end;
end $$;
select set_config('request.jwt.claims', jsonb_build_object('sub', current_setting('b19.subject_b'), 'role', 'authenticated')::text, true);
do $$ begin
  if exists (select 1 from public.directory_campaign_batches where id = current_setting('b19.batch_a')::uuid)
    or cardinality(public.my_directory_intakes(current_setting('b19.host'))) <> 0 then raise exception 'Cross-account batch exposure'; end if;
end $$;
reset role;

set local role anon;
do $$ begin
  begin
    perform 1 from public.directory_campaign_batches;
    raise exception 'Anonymous batch access';
  exception when insufficient_privilege then null; end;
end $$;
reset role;

-- Simulate claims inside local PostgreSQL only. No HTTP or external write can occur.
do $$
declare
  owner uuid := current_setting('b19.owner')::uuid;
  other_owner uuid := current_setting('b19.other')::uuid;
  batch uuid := current_setting('b19.batch_a')::uuid;
  request_a uuid := gen_random_uuid();
  request_b uuid := gen_random_uuid();
  first app_private.directory_batch_tasks%rowtype;
  second app_private.directory_batch_tasks%rowtype;
  replay app_private.directory_batch_tasks%rowtype;
begin
  if (app_private.claim_directory_simulation(other_owner, batch, gen_random_uuid())).directory_id is not null
    then raise exception 'Cross-account simulation claim'; end if;
  first := app_private.claim_directory_simulation(owner, batch, request_a);
  replay := app_private.claim_directory_simulation(owner, batch, request_a);
  if first.state is distinct from 'leased' or first.directory_id is distinct from 'first'
    or first.lease_token is null or replay.lease_token is distinct from first.lease_token then raise exception 'Claim or retry failed'; end if;
  if (app_private.claim_directory_simulation(owner, batch, request_b)).directory_id is not null
    then raise exception 'Second active lease was issued'; end if;
  if app_private.finish_directory_simulation(owner, batch, first.lease_token) is distinct from 'simulated'
    or app_private.finish_directory_simulation(owner, batch, first.lease_token) is distinct from 'simulated'
    then raise exception 'Completion was not idempotent'; end if;

  second := app_private.claim_directory_simulation(owner, batch, request_b);
  if second.state is distinct from 'leased' or second.directory_id is distinct from 'second' then raise exception 'Missing second task'; end if;
  update app_private.directory_batch_tasks set lease_until = clock_timestamp() - interval '1 second'
    where batch_id = batch and directory_id = 'second';
  replay := app_private.claim_directory_simulation(owner, batch, request_b);
  if replay.state is distinct from 'unknown' or replay.lease_token is distinct from second.lease_token
    or (app_private.claim_directory_simulation(owner, batch, gen_random_uuid())).directory_id is not null
    then raise exception 'Expired task was reissued'; end if;
  if not public.cancel_directory_batch(owner, batch) or not public.cancel_directory_batch(owner, batch)
    then raise exception 'Cancellation was not idempotent'; end if;
  if (app_private.claim_directory_simulation(owner, batch, gen_random_uuid())).directory_id is not null
    then raise exception 'Cancelled batch remained claimable'; end if;
end
$$;

do $$
declare
  owner uuid := current_setting('b19.owner')::uuid;
  product uuid := current_setting('b19.product_b')::uuid;
  batch uuid := current_setting('b19.batch_b')::uuid;
  plan jsonb;
begin
  select jsonb_build_object('productId',id,'revision',revision,'product',data,'packageId',package_id,
    'host',current_setting('b19.host'),'mode','simulation-only','destinations',
    jsonb_build_array(jsonb_build_object('id','alias','intake','example.test/b','state','ready','guideVersion','1')))
    into plan from public.directory_campaign_products where id = product;
  begin
    perform public.approve_directory_batch(owner, batch, product, 1, current_setting('b19.host'), repeat('b',64), plan);
    raise exception 'Approved an alias for an unresolved outcome';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'INTAKE_ALREADY_PLANNED' then raise; end if;
  end;
  plan := jsonb_set(plan, '{destinations,0,intake}', '"example.test/c"');
  perform public.approve_directory_batch(owner, batch, product, 1, current_setting('b19.host'), repeat('b',64), plan);
  update public.directory_campaign_products set data = data || '{"edited":true}' where id = product;
  if (app_private.claim_directory_simulation(owner, batch, gen_random_uuid())).directory_id is not null
    then raise exception 'Stale product revision remained claimable'; end if;
  begin
    perform public.approve_directory_batch(owner, gen_random_uuid(), product, 1, current_setting('b19.host'), repeat('c',64), plan);
    raise exception 'Approved a stale product revision';
  exception when sqlstate 'P0001' then
    if sqlerrm <> 'PRODUCT_CHANGED' then raise; end if;
  end;
end
$$;
do $$ begin
  if exists (
    select 1 from public.products
    where maker_id in (current_setting('b19.owner')::uuid, current_setting('b19.other')::uuid)
      or website_url in ('https://' || current_setting('b19.host'), 'https://www.' || current_setting('b19.host'))
  ) then raise exception 'A private B19 fixture appeared in launch storage'; end if;
end $$;
rollback;
select 'B19 SQL acceptance passed; all fixtures rolled back.' as result;
