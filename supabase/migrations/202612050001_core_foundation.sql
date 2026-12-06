-- B02: core foundation for a dedicated Supabase development project.
-- Run as the database owner. Transactional; existing conflicting objects fail closed.
-- Clerk's native third-party integration must validate the JWT before auth.jwt() is trusted.
begin;

create schema app_private;
revoke all on schema app_private from public, anon, authenticated;
grant usage on schema app_private to anon, authenticated, service_role;

create type public.product_status as enum
  ('draft', 'pending_review', 'approved', 'published', 'rejected', 'hidden');
create type public.product_pricing as enum ('Free', 'Freemium', 'Paid', 'Open source');
create type public.asset_status as enum ('pending', 'approved', 'rejected');

-- Public-profile fields only. Email, provider identity and staff membership are not here.
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  handle text not null unique check (handle ~ '^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$'),
  display_name text not null check (char_length(btrim(display_name)) between 1 and 80),
  bio text not null default '' check (char_length(bio) <= 500),
  avatar_url text check (avatar_url is null or
    (char_length(avatar_url) <= 2048 and avatar_url ~ '^https://[^[:space:]]+$')),
  -- Non-null means explicitly public; do not store a privately collected location here.
  country_code text check (country_code is null or country_code ~ '^[A-Z]{2}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table app_private.identities (
  clerk_subject text primary key check
    (char_length(clerk_subject) between 1 and 255 and clerk_subject = btrim(clerk_subject)),
  profile_id uuid not null unique references public.profiles(id) on delete restrict,
  disabled_at timestamptz,
  created_at timestamptz not null default now()
);

create table app_private.staff_members (
  profile_id uuid primary key references public.profiles(id) on delete restrict,
  staff_role text not null check (staff_role = 'admin'),
  created_at timestamptz not null default now()
);

create table public.categories (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null unique check (char_length(btrim(name)) between 1 and 80),
  description text not null default '' check (char_length(description) <= 500),
  guidance text not null default '' check (char_length(guidance) <= 1500)
);

-- No contact emails, private moderation notes, entitlements or payment fields in public rows.
create table public.products (
  id uuid primary key default gen_random_uuid(),
  maker_id uuid not null references public.profiles(id) on delete restrict,
  slug text not null unique check
    (char_length(slug) between 2 and 100 and slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  tagline text not null default '' check (char_length(tagline) <= 120),
  description text not null default '' check (char_length(description) <= 2000),
  website_url text not null check (char_length(website_url) <= 2048
    and website_url ~ '^https?://[^[:space:]]+$'
    and website_url !~ '^https?://[^/]*@'),
  audience text not null default '' check (char_length(audience) <= 500),
  features text[] not null default '{}' check (cardinality(features) <= 20
    and coalesce(array_ndims(features), 1) = 1 and array_position(features, null) is null
    and char_length(array_to_string(features, '')) <= 6000),
  pricing public.product_pricing not null default 'Free',
  platform text not null default 'Web' check (char_length(btrim(platform)) between 1 and 80),
  status public.product_status not null default 'draft',
  is_sample boolean not null default false,
  is_bootstrap boolean not null default false,
  completed_test_count integer not null default 0 check (completed_test_count >= 0),
  outbound_click_count integer not null default 0 check (outbound_click_count >= 0),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint published_timestamp_required check (status <> 'published' or published_at is not null)
);
create index products_maker_idx on public.products (maker_id);
create index products_discovery_idx on public.products
  (status, is_sample, completed_test_count desc, published_at desc, id);

create table public.product_categories (
  product_id uuid not null references public.products(id) on delete cascade,
  category_slug text not null references public.categories(slug) on delete restrict,
  primary key (product_id, category_slug)
);
create index product_categories_slug_idx on public.product_categories (category_slug, product_id);

-- Records only. Storage buckets, object upload and verification are B05, not B02.
create table public.product_assets (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  kind text not null check (kind in ('logo', 'screenshot')),
  storage_bucket text not null default 'product-assets' check (storage_bucket = 'product-assets'),
  object_path text not null unique,
  mime_type text not null check (mime_type in
    ('image/png', 'image/jpeg', 'image/webp', 'image/avif')),
  byte_size integer not null check (byte_size between 1 and 10485760),
  alt_text text not null default '' check (char_length(alt_text) <= 300),
  sort_order integer not null default 0 check (sort_order between 0 and 100),
  status public.asset_status not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint asset_path_in_product check (object_path ~
    ('^' || product_id::text || '/[a-zA-Z0-9_-]+[.](png|jpg|jpeg|webp|avif)$'))
);
create index product_assets_product_idx on public.product_assets (product_id, status, sort_order);

-- Every new table, including private role/identity tables, has explicit RLS and grants.
alter table public.profiles enable row level security;
alter table app_private.identities enable row level security;
alter table app_private.staff_members enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_categories enable row level security;
alter table public.product_assets enable row level security;

revoke all on table public.profiles, public.categories, public.products,
  public.product_categories, public.product_assets from public, anon, authenticated;
revoke all on table app_private.identities, app_private.staff_members
  from public, anon, authenticated;
grant select, insert, update, delete on table public.profiles, public.categories,
  public.products, public.product_categories, public.product_assets,
  app_private.identities, app_private.staff_members to service_role;

-- These narrow SECURITY DEFINER readers avoid recursive RLS and never accept an owner ID
-- from an untrusted caller. Empty search_path prevents object-shadowing attacks.
create function app_private.current_profile_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select i.profile_id from app_private.identities i
  where i.clerk_subject = (select auth.jwt() ->> 'sub') and i.disabled_at is null
$$;

create function app_private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from app_private.staff_members s
    where s.profile_id = app_private.current_profile_id() and s.staff_role = 'admin')
$$;

create function app_private.product_is_public(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.products p where p.id = target
    and p.status = 'published' and not p.is_sample and p.published_at <= now())
$$;

create function app_private.profile_is_public(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.products p where p.maker_id = target
    and p.status = 'published' and not p.is_sample and p.published_at <= now())
$$;

create function app_private.owns_product(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.products p
    where p.id = target and p.maker_id = app_private.current_profile_id())
$$;

create function app_private.can_edit_product(target uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.products p where p.id = target
    and p.maker_id = app_private.current_profile_id() and p.status in ('draft', 'rejected'))
$$;

alter table public.products alter column maker_id set default app_private.current_profile_id();

create function app_private.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  return new;
end
$$;
create trigger profiles_touch before update on public.profiles
  for each row execute function app_private.touch_updated_at();
create trigger products_touch before update on public.products
  for each row execute function app_private.touch_updated_at();
create trigger product_assets_touch before update on public.product_assets
  for each row execute function app_private.touch_updated_at();

revoke all on function app_private.current_profile_id(), app_private.is_admin(),
  app_private.product_is_public(uuid), app_private.profile_is_public(uuid),
  app_private.owns_product(uuid), app_private.can_edit_product(uuid),
  app_private.touch_updated_at() from public, anon, authenticated;
grant execute on function app_private.current_profile_id(), app_private.is_admin(),
  app_private.owns_product(uuid), app_private.can_edit_product(uuid)
  to authenticated, service_role;
grant execute on function app_private.product_is_public(uuid), app_private.profile_is_public(uuid)
  to anon, authenticated, service_role;

-- Trusted identity provisioning for the future Clerk integration only. No browser RPC access.
create function public.provision_profile(clerk_subject text, profile_handle text, profile_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  profile uuid;
begin
  if clerk_subject is null or char_length(clerk_subject) not between 1 and 255
      or clerk_subject <> btrim(clerk_subject) then
    raise exception 'Invalid Clerk subject' using errcode = '22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(clerk_subject, 0));
  select i.profile_id into profile from app_private.identities i
    where i.clerk_subject = provision_profile.clerk_subject;
  if found then
    -- Do not overwrite profile data or re-enable a disabled identity on login retries.
    return profile;
  end if;
  insert into public.profiles (handle, display_name) values (profile_handle, profile_name)
    returning id into profile;
  insert into app_private.identities (clerk_subject, profile_id)
    values (provision_profile.clerk_subject, profile);
  return profile;
end
$$;
revoke all on function public.provision_profile(text, text, text) from public, anon, authenticated;
grant execute on function public.provision_profile(text, text, text) to service_role;

grant select on public.profiles, public.categories, public.products,
  public.product_categories, public.product_assets to anon, authenticated;
grant update (handle, display_name, bio, avatar_url, country_code) on public.profiles to authenticated;
grant insert (slug, name, tagline, description, website_url, audience, features, pricing, platform)
  on public.products to authenticated;
grant update (slug, name, tagline, description, website_url, audience, features, pricing, platform)
  on public.products to authenticated;
grant insert (product_id, category_slug), delete on public.product_categories to authenticated;
grant insert (product_id, kind, object_path, mime_type, byte_size, alt_text, sort_order)
  on public.product_assets to authenticated;
grant update (alt_text, sort_order) on public.product_assets to authenticated;
grant delete on public.product_assets to authenticated;

create policy categories_read on public.categories for select to anon, authenticated using (true);

create policy profiles_public_read on public.profiles for select to anon
  using (app_private.profile_is_public(id));
create policy profiles_authenticated_read on public.profiles for select to authenticated
  using (id = (select app_private.current_profile_id()) or
    (select app_private.is_admin()) or app_private.profile_is_public(id));
create policy profiles_owner_update on public.profiles for update to authenticated
  using (id = (select app_private.current_profile_id()))
  with check (id = (select app_private.current_profile_id()));

create policy products_public_read on public.products for select to anon
  using (status = 'published' and not is_sample and published_at <= now());
create policy products_authenticated_read on public.products for select to authenticated
  using (maker_id = (select app_private.current_profile_id()) or
    (select app_private.is_admin()) or
    (status = 'published' and not is_sample and published_at <= now()));
create policy products_owner_insert on public.products for insert to authenticated
  with check (maker_id = (select app_private.current_profile_id())
    and status = 'draft' and not is_sample and not is_bootstrap
    and completed_test_count = 0 and outbound_click_count = 0 and published_at is null);
create policy products_owner_update on public.products for update to authenticated
  using (maker_id = (select app_private.current_profile_id()) and status in ('draft', 'rejected'))
  with check (maker_id = (select app_private.current_profile_id()) and status in ('draft', 'rejected'));

create policy product_categories_public_read on public.product_categories for select to anon
  using (app_private.product_is_public(product_id));
create policy product_categories_authenticated_read on public.product_categories for select to authenticated
  using (app_private.owns_product(product_id) or (select app_private.is_admin())
    or app_private.product_is_public(product_id));
create policy product_categories_owner_insert on public.product_categories for insert to authenticated
  with check (app_private.can_edit_product(product_id));
create policy product_categories_owner_delete on public.product_categories for delete to authenticated
  using (app_private.can_edit_product(product_id));

create policy product_assets_public_read on public.product_assets for select to anon
  using (status = 'approved' and app_private.product_is_public(product_id));
create policy product_assets_authenticated_read on public.product_assets for select to authenticated
  using (app_private.owns_product(product_id) or (select app_private.is_admin())
    or (status = 'approved' and app_private.product_is_public(product_id)));
create policy product_assets_owner_insert on public.product_assets for insert to authenticated
  with check (status = 'pending' and app_private.can_edit_product(product_id));
create policy product_assets_owner_update on public.product_assets for update to authenticated
  using (status = 'pending' and app_private.can_edit_product(product_id))
  with check (status = 'pending' and app_private.can_edit_product(product_id));
create policy product_assets_owner_delete on public.product_assets for delete to authenticated
  using (status = 'pending' and app_private.can_edit_product(product_id));

comment on schema app_private is 'Not an exposed API schema. Private identities/staff and narrow policy helpers.';
comment on function public.provision_profile(text, text, text) is
  'Service-only. Caller must verify the Clerk identity first; never pass an unverified browser subject.';
comment on column public.products.website_url is
  'Stored URL shape only. Not SSRF validation or domain ownership proof; future scraper must validate DNS/redirects.';
comment on table public.product_assets is
  'Pending metadata records only. Storage/actual file verification and approval are separate trusted B05 operations.';

commit;
