begin;
select public.provision_profile('user_b18_a','b18-owner-a','Owner A');
select public.provision_profile('user_b18_b','b18-owner-b','Owner B');

insert into public.products (id, maker_id, slug, name, website_url, status, published_at)
values (
  'b1800000-0000-4000-8000-000000000001',
  (select profile_id from app_private.identities where clerk_subject = 'user_b18_a'),
  'b18-owned-product', 'Owned product', 'https://owned.example', 'published', now()
);

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"user_b18_a","role":"authenticated"}',true);
insert into public.directory_campaign_products (id, source_product_id, package_id, data)
values
  ('b1800000-0000-4000-8000-000000000002', 'b1800000-0000-4000-8000-000000000001', 'growth', '{"name":"Private copy"}'),
  ('b1800000-0000-4000-8000-000000000003', null, 'starter', '{"name":"Directory only"}');
update public.directory_campaign_products set data = '{"name":"Edited privately"}'
where id = 'b1800000-0000-4000-8000-000000000002' and revision = 1;
update public.directory_campaign_products set data = '{"name":"Stale edit"}' where revision = 1 and source_product_id is not null;
do $$ begin
  if (select count(*) from public.directory_campaign_products) <> 2
     or not exists (select 1 from public.directory_campaign_products where package_id = 'growth'
       and revision = 2 and data->>'name' = 'Edited privately') then raise exception 'Owner save failed'; end if;
  begin
    update public.directory_campaign_products set source_product_id = null;
    raise exception 'Source identity could be rewritten';
  exception when insufficient_privilege then null; end;
end $$;

select set_config('request.jwt.claims','{"sub":"user_b18_b","role":"authenticated"}',true);
do $$ begin
  if not exists (select 1 from public.products where slug = 'b18-owned-product')
    then raise exception 'Missing publicly readable foreign source fixture'; end if;
  if exists (select 1 from public.directory_campaign_products) then raise exception 'Cross-account read'; end if;
  update public.directory_campaign_products set data = '{"name":"Cross-account edit"}';
  if found then raise exception 'Cross-account write'; end if;
  begin
    insert into public.directory_campaign_products (id, source_product_id, package_id, data)
    values ('b1800000-0000-4000-8000-000000000004', 'b1800000-0000-4000-8000-000000000001', 'complete', '{}');
    raise exception 'Another account bound a publicly readable source';
  exception when insufficient_privilege then null; end;
end $$;

reset role;
select public.disable_clerk_identity('user_b18_a', 'evt_b18_disabled');
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"user_b18_a","role":"authenticated"}',true);
do $$ begin
  if exists (select 1 from public.directory_campaign_products) then raise exception 'Disabled account can read'; end if;
end $$;

reset role;
do $$ begin
  if (select count(*) from public.products) <> 1
    or not exists (select 1 from public.products where name = 'Owned product' and status = 'published')
    then raise exception 'Private preparation created or edited a launch product'; end if;
end $$;
set local role anon;
do $$ begin
  begin
    perform * from public.directory_campaign_products;
    raise exception 'Anonymous campaign read';
  exception when insufficient_privilege then null; end;
end $$;
reset role;
rollback;
