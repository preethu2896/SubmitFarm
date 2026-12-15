-- Run the whole acceptance script as one query. All fixtures are rolled back.
begin;
select set_config('b18.run', replace(gen_random_uuid()::text, '-', ''), true);
select set_config('b18.source', gen_random_uuid()::text, true),
       set_config('b18.copy', gen_random_uuid()::text, true),
       set_config('b18.manual', gen_random_uuid()::text, true);
select set_config('b18.owner_a', public.provision_profile(
  'user_b18_a_' || current_setting('b18.run'), 'b18-a-' || left(current_setting('b18.run'), 14), 'B18 acceptance A'
)::text, true);
select set_config('b18.owner_b', public.provision_profile(
  'user_b18_b_' || current_setting('b18.run'), 'b18-b-' || left(current_setting('b18.run'), 14), 'B18 acceptance B'
)::text, true);

insert into public.products (id, maker_id, slug, name, website_url, status, published_at)
values (
  current_setting('b18.source')::uuid, current_setting('b18.owner_a')::uuid,
  'b18-source-' || current_setting('b18.run'), 'B18 acceptance source',
  'https://b18-source-' || current_setting('b18.run') || '.example', 'published', now()
);
select set_config('b18.source_snapshot', to_jsonb(p)::text, true)
from public.products p where p.id = current_setting('b18.source')::uuid;

set local role authenticated;
select set_config('request.jwt.claims', jsonb_build_object(
  'sub', 'user_b18_a_' || current_setting('b18.run'), 'role', 'authenticated')::text, true);
insert into public.directory_campaign_products (id, source_product_id, package_id, data)
values (
  current_setting('b18.copy')::uuid, current_setting('b18.source')::uuid, 'growth', '{"name":"Private copy"}'
), (
  current_setting('b18.manual')::uuid, null, 'starter',
  jsonb_build_object('name', 'Directory only', 'website', 'https://b18-manual-' || current_setting('b18.run') || '.example')
);

do $$ begin
  update public.directory_campaign_products set data = '{"name":"Edited privately"}'
  where id = current_setting('b18.copy')::uuid and revision = 1;
  if not found then raise exception 'Owner edit failed'; end if;

  update public.directory_campaign_products set data = '{"name":"Stale edit"}'
  where id = current_setting('b18.copy')::uuid and revision = 1;
  if found then raise exception 'Stale revision was accepted'; end if;

  if not exists (
    select 1 from public.directory_campaign_products
    where id = current_setting('b18.copy')::uuid and source_product_id = current_setting('b18.source')::uuid
      and package_id = 'growth' and revision = 2 and data->>'name' = 'Edited privately'
  ) or not exists (
    select 1 from public.directory_campaign_products
    where id = current_setting('b18.manual')::uuid and source_product_id is null
      and package_id = 'starter' and revision = 1 and data->>'name' = 'Directory only'
  ) then raise exception 'Owner could not reopen both saved records'; end if;

  begin
    update public.directory_campaign_products set source_product_id = null where id = current_setting('b18.copy')::uuid;
    raise exception 'Source identity could be rewritten';
  exception when insufficient_privilege then null; end;
end $$;

select set_config('request.jwt.claims', jsonb_build_object(
  'sub', 'user_b18_b_' || current_setting('b18.run'), 'role', 'authenticated')::text, true);
do $$ begin
  if not exists (select 1 from public.products where id = current_setting('b18.source')::uuid)
    then raise exception 'Missing publicly readable foreign source fixture'; end if;
  if exists (select 1 from public.directory_campaign_products
    where id in (current_setting('b18.copy')::uuid, current_setting('b18.manual')::uuid))
    then raise exception 'Cross-account read'; end if;
  update public.directory_campaign_products set data = '{"name":"Cross-account edit"}'
    where id in (current_setting('b18.copy')::uuid, current_setting('b18.manual')::uuid);
  if found then raise exception 'Cross-account write'; end if;
  begin
    insert into public.directory_campaign_products (id, source_product_id, package_id, data)
    values (gen_random_uuid(), current_setting('b18.source')::uuid, 'complete', '{}');
    raise exception 'Another account bound a publicly readable source';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
select public.disable_clerk_identity('user_b18_a_' || current_setting('b18.run'), 'evt_b18_' || current_setting('b18.run'));
set local role authenticated;
select set_config('request.jwt.claims', jsonb_build_object(
  'sub', 'user_b18_a_' || current_setting('b18.run'), 'role', 'authenticated')::text, true);
do $$ begin
  if exists (select 1 from public.directory_campaign_products
    where id in (current_setting('b18.copy')::uuid, current_setting('b18.manual')::uuid))
    then raise exception 'Disabled account can read'; end if;
end $$;

reset role;
do $$ begin
  if (select to_jsonb(p) from public.products p where p.id = current_setting('b18.source')::uuid)
      is distinct from current_setting('b18.source_snapshot')::jsonb
    then raise exception 'Private preparation edited or removed the source product'; end if;
  if exists (
    select 1 from public.products where id <> current_setting('b18.source')::uuid and (
      maker_id in (current_setting('b18.owner_a')::uuid, current_setting('b18.owner_b')::uuid)
      or id in (current_setting('b18.copy')::uuid, current_setting('b18.manual')::uuid)
      or website_url = 'https://b18-manual-' || current_setting('b18.run') || '.example'
    )
  ) then raise exception 'A private fixture appeared in launch storage'; end if;
end $$;

set local role anon;
do $$ begin
  begin
    perform 1 from public.directory_campaign_products where id = current_setting('b18.copy')::uuid;
    raise exception 'Anonymous campaign read';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
select 'B18 SQL acceptance passed; all fixtures rolled back.' as result;
