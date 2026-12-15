-- B18: private preparation only. No launch, checkout, or directory execution.
begin;

create table public.directory_campaign_products (
  id uuid primary key,
  maker_id uuid not null default app_private.current_profile_id()
    references public.profiles(id) on delete cascade,
  source_product_id uuid references public.products(id) on delete set null,
  package_id text not null check (package_id in ('starter', 'growth', 'complete')),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 32000),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index directory_campaign_products_owner_idx
  on public.directory_campaign_products (maker_id, updated_at desc);
create index directory_campaign_products_source_idx
  on public.directory_campaign_products (source_product_id) where source_product_id is not null;

alter table public.directory_campaign_products enable row level security;
revoke all on public.directory_campaign_products from public, anon, authenticated;
grant select on public.directory_campaign_products to authenticated;
grant insert (id, source_product_id, package_id, data), update (package_id, data)
  on public.directory_campaign_products to authenticated;

create policy campaign_product_owner_read on public.directory_campaign_products
  for select to authenticated using (maker_id = (select app_private.current_profile_id()));
create policy campaign_product_owner_insert on public.directory_campaign_products
  for insert to authenticated with check (
    maker_id = (select app_private.current_profile_id())
    and (source_product_id is null or exists (
      select 1 from public.products p
      where p.id = source_product_id and p.maker_id = directory_campaign_products.maker_id and not p.is_sample
    ))
  );
create policy campaign_product_owner_update on public.directory_campaign_products
  for update to authenticated
  using (maker_id = (select app_private.current_profile_id()))
  with check (maker_id = (select app_private.current_profile_id()));

create trigger directory_campaign_product_revision
  before update on public.directory_campaign_products
  for each row execute function app_private.advance_draft_revision();

commit;
