-- Page 02 / B09 prerequisite: extended product metadata (multi-platform, built-with technologies,
-- social links, alternatives), isolated private launch comments, reserved-slug & source-draft enforcement,
-- max-3 category protection & atomic RPCs, and 32 KiB Unicode-safe account draft constraint.
-- Additive migration; preserves existing draft/submission/published records and storage buckets.
begin;

alter table public.products
  add column platforms text[] not null default '{}',
  add column technologies text[] not null default '{}',
  add column social_links jsonb not null default '{}'::jsonb,
  add column alternatives text not null default '';

alter table public.products
  add constraint products_platforms_valid check (
    cardinality(platforms) <= 9
    and coalesce(array_ndims(platforms), 1) = 1
    and array_position(platforms, null) is null
    and platforms <@ array[
      'Web',
      'iOS',
      'Android',
      'Mac',
      'Windows',
      'Linux',
      'Chrome extension',
      'API',
      'CLI'
    ]::text[]
  ),
  add constraint products_technologies_valid check (
    cardinality(technologies) <= 12
    and coalesce(array_ndims(technologies), 1) = 1
    and array_position(technologies, null) is null
    and array_position(technologies, '') is null
    and char_length(array_to_string(technologies, '')) <= 480
  ),
  add constraint products_social_links_valid check (
    jsonb_typeof(social_links) = 'object'
    and octet_length(social_links::text) <= 8192
    and (social_links - array['github', 'x', 'threads', 'instagram', 'facebook', 'reddit']::text[]) = '{}'::jsonb
  ),
  add constraint products_alternatives_length check (char_length(alternatives) <= 500),
  add constraint products_slug_not_reserved check (
    not (
      slug = any (
        array[
          'admin',
          'api',
          'auth',
          'login',
          'signin',
          'signup',
          'submit',
          'dashboard',
          'products',
          'product',
          'categories',
          'category',
          'tags',
          'tag',
          'tech-stack',
          'founders',
          'countries',
          'compare',
          'directories',
          'submit-to-directories',
          'directory-service',
          'resources',
          'submission-guide',
          'directory-submission',
          'tools',
          'alternatives',
          'blog',
          'research',
          'how-it-works',
          'rules',
          'questions',
          'faq',
          'pricing',
          'contact',
          'about',
          'privacy',
          'terms',
          'refunds',
          'refund-policy',
          'cookies',
          'llms-txt',
          'ai-txt',
          'sitemap',
          'robots',
          'upcoming',
          'recent',
          'top',
          'weeks',
          'today',
          'mcp',
          'test-drive',
          'submitfarm',
          'support',
          'help',
          'new',
          'edit',
          'create',
          'delete',
          'null',
          'undefined'
        ]::text[]
      )
    )
  );

create function app_private.validate_product_extended_metadata()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_tech text;
  v_key text;
  v_val jsonb;
  v_url text;
begin
  if new.technologies is not null then
    foreach v_tech in array new.technologies loop
      if v_tech is null
         or pg_catalog.char_length(pg_catalog.btrim(v_tech)) not between 1 and 40
         or v_tech <> pg_catalog.btrim(v_tech) then
        raise exception 'INVALID_TECHNOLOGY' using errcode = '23514';
      end if;
    end loop;
  end if;

  if new.social_links is not null then
    for v_key, v_val in
      select key, value from pg_catalog.jsonb_each(new.social_links)
    loop
      if pg_catalog.jsonb_typeof(v_val) <> 'string' then
        raise exception 'INVALID_SOCIAL_LINK_TYPE' using errcode = '23514';
      end if;
      v_url := v_val #>> '{}';
      if v_url <> '' and (
        pg_catalog.char_length(v_url) > 300
        or v_url !~* '^https?://[^[:space:]]+$'
        or v_url ~* '^https?://[^/]*@'
      ) then
        raise exception 'INVALID_SOCIAL_LINK_URL' using errcode = '23514';
      end if;
    end loop;
  end if;

  return new;
end
$$;

revoke all on function app_private.validate_product_extended_metadata() from public, anon, authenticated;

create trigger products_validate_extended_metadata
  before insert or update of technologies, social_links on public.products
  for each row execute function app_private.validate_product_extended_metadata();

create unique index products_active_source_draft_idx
  on public.products (source_draft_id)
  where source_draft_id is not null
    and status in ('draft', 'pending_review', 'approved', 'published', 'rejected');

-- Dedicated isolated table for private maker launch comments (never readable by anon or other makers).
create table public.product_launch_comments (
  product_id uuid primary key references public.products(id) on delete cascade,
  comment text not null default '' check (char_length(comment) <= 1500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger product_launch_comments_touch
  before update on public.product_launch_comments
  for each row execute function app_private.touch_updated_at();

alter table public.product_launch_comments enable row level security;

revoke all on table public.product_launch_comments from public, anon, authenticated;
grant select, delete on table public.product_launch_comments to authenticated;
grant insert (product_id, comment) on table public.product_launch_comments to authenticated;
grant update (comment) on table public.product_launch_comments to authenticated;
grant all on table public.product_launch_comments to service_role;

create policy product_launch_comments_select
  on public.product_launch_comments
  for select to authenticated
  using (app_private.owns_product(product_id) or (select app_private.is_admin()));

create policy product_launch_comments_insert
  on public.product_launch_comments
  for insert to authenticated
  with check (app_private.can_edit_product(product_id));

create policy product_launch_comments_update
  on public.product_launch_comments
  for update to authenticated
  using (app_private.can_edit_product(product_id))
  with check (app_private.can_edit_product(product_id));

create policy product_launch_comments_delete
  on public.product_launch_comments
  for delete to authenticated
  using (app_private.can_edit_product(product_id));

comment on table public.product_launch_comments is
  'Private maker launch comments captured during preparation/review; isolated from public/anon queries. Public display deferred until B11/B12.';

-- Category limit enforcement trigger (locks product rows deterministically and guards cross-product UPDATE).
create function app_private.enforce_max_three_product_categories()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' and old.product_id <> new.product_id then
    if old.product_id < new.product_id then
      perform 1 from public.products where id = old.product_id for update;
      perform 1 from public.products where id = new.product_id for update;
    else
      perform 1 from public.products where id = new.product_id for update;
      perform 1 from public.products where id = old.product_id for update;
    end if;
  else
    perform 1 from public.products where id = new.product_id for update;
  end if;

  if (
    select pg_catalog.count(*)
    from public.product_categories pc
    where pc.product_id = new.product_id
      and (tg_op <> 'UPDATE' or old.product_id <> new.product_id or pc.category_slug <> old.category_slug)
  ) >= 3 then
    raise exception 'MAXIMUM_THREE_CATEGORIES' using errcode = '23514';
  end if;

  return new;
end
$$;

revoke all on function app_private.enforce_max_three_product_categories() from public, anon, authenticated;

create trigger product_categories_max_three
  before insert or update on public.product_categories
  for each row execute function app_private.enforce_max_three_product_categories();

-- Atomic service-only category replacement RPC (rolls back DELETE if INSERT fails).
create function public.replace_product_categories(
  p_product_id uuid,
  p_categories text[]
)
returns text[]
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_distinct text[];
begin
  if p_product_id is null then
    raise exception 'INVALID_PRODUCT_ID' using errcode = '22023';
  end if;
  if p_categories is null
     or coalesce(pg_catalog.array_ndims(p_categories), 1) <> 1
     or pg_catalog.array_position(p_categories, null) is not null then
    raise exception 'INVALID_CATEGORIES' using errcode = '23514';
  end if;

  select pg_catalog.array_agg(cat order by first_ord)
  into v_distinct
  from (
    select cat, pg_catalog.min(ord) as first_ord
    from pg_catalog.unnest(p_categories) with ordinality as t(cat, ord)
    where pg_catalog.char_length(pg_catalog.btrim(cat)) > 0
    group by cat
  ) dedup;

  if v_distinct is null or pg_catalog.cardinality(v_distinct) not between 1 and 3 then
    raise exception 'CATEGORIES_OUT_OF_RANGE' using errcode = '23514';
  end if;

  perform 1 from public.products where id = p_product_id for update;
  if not found then
    raise exception 'PRODUCT_NOT_FOUND' using errcode = 'P0002';
  end if;

  delete from public.product_categories where product_id = p_product_id;
  insert into public.product_categories (product_id, category_slug)
  select p_product_id, cat from pg_catalog.unnest(v_distinct) as cat;

  return v_distinct;
end
$$;

revoke all on function public.replace_product_categories(uuid, text[]) from public, anon, authenticated;
grant execute on function public.replace_product_categories(uuid, text[]) to service_role;

-- Atomic new submission from an account_draft (product + categories + private launch comment + audit event).
create function public.submit_draft_product(
  p_maker_id uuid,
  p_source_draft_id uuid,
  p_slug text,
  p_name text,
  p_tagline text,
  p_description text,
  p_website_url text,
  p_canonical_url text,
  p_pricing text,
  p_platform text,
  p_platforms text[],
  p_technologies text[],
  p_social_links jsonb,
  p_audience text,
  p_alternatives text,
  p_categories text[],
  p_launch_comment text default ''
)
returns table(
  id uuid,
  slug text,
  name text,
  status public.product_status,
  canonical_url text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_product_id uuid;
  v_comment text;
begin
  perform 1
  from public.account_drafts d
  where d.id = p_source_draft_id
    and d.maker_id = p_maker_id
  for share;

  if not found then
    raise exception 'DRAFT_NOT_FOUND' using errcode = 'P0002';
  end if;

  insert into public.products (
    maker_id,
    slug,
    name,
    tagline,
    description,
    website_url,
    canonical_url,
    source_draft_id,
    pricing,
    platform,
    platforms,
    technologies,
    social_links,
    audience,
    alternatives,
    status,
    is_sample,
    is_bootstrap,
    completed_test_count,
    outbound_click_count,
    published_at
  )
  values (
    p_maker_id,
    p_slug,
    p_name,
    p_tagline,
    p_description,
    p_website_url,
    p_canonical_url,
    p_source_draft_id,
    p_pricing::public.product_pricing,
    p_platform,
    coalesce(p_platforms, '{}'),
    coalesce(p_technologies, '{}'),
    coalesce(p_social_links, '{}'::jsonb),
    coalesce(p_audience, ''),
    coalesce(p_alternatives, ''),
    'draft',
    false,
    false,
    0,
    0,
    null
  )
  returning products.id into v_product_id;

  perform public.replace_product_categories(v_product_id, p_categories);

  v_comment := pg_catalog.btrim(coalesce(p_launch_comment, ''));
  if pg_catalog.char_length(v_comment) > 0 then
    insert into public.product_launch_comments (product_id, comment)
    values (v_product_id, v_comment);
  end if;

  return query
  select p.id, p.slug, p.name, p.status, p.canonical_url
  from public.products p
  where p.id = v_product_id;
end
$$;

revoke all on function public.submit_draft_product(
  uuid, uuid, text, text, text, text, text, text, text, text, text[], text[], jsonb, text, text, text[], text
) from public, anon, authenticated;
grant execute on function public.submit_draft_product(
  uuid, uuid, text, text, text, text, text, text, text, text, text[], text[], jsonb, text, text, text[], text
) to service_role;

-- Finalize two-phase draft submission into pending_review only after asset transfer & count verification complete.
create function public.finalize_draft_product_submission(
  p_product_id uuid,
  p_maker_id uuid,
  p_expected_asset_count integer
)
returns table(
  id uuid,
  slug text,
  name text,
  status public.product_status,
  canonical_url text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_asset_count integer;
begin
  if p_expected_asset_count is null or p_expected_asset_count < 0 then
    raise exception 'INVALID_ASSET_COUNT' using errcode = '22023';
  end if;

  perform 1
  from public.products p
  where p.id = p_product_id
    and p.maker_id = p_maker_id
    and p.status = 'draft'
  for update;

  if not found then
    raise exception 'PRODUCT_LOCKED' using errcode = 'P0002';
  end if;

  select pg_catalog.count(*)::integer
  into v_asset_count
  from public.product_assets a
  where a.product_id = p_product_id;

  if v_asset_count <> p_expected_asset_count then
    raise exception 'INCOMPLETE_ASSET_TRANSFER' using errcode = '23514';
  end if;

  update public.products
  set status = 'pending_review'
  where products.id = p_product_id;

  insert into public.moderation_events (
    product_id,
    actor_id,
    action,
    from_status,
    to_status,
    maker_note
  )
  values (
    p_product_id,
    p_maker_id,
    'submitted',
    null,
    'pending_review',
    ''
  );

  return query
  select p.id, p.slug, p.name, p.status, p.canonical_url
  from public.products p
  where p.id = p_product_id;
end
$$;

revoke all on function public.finalize_draft_product_submission(uuid, uuid, integer) from public, anon, authenticated;
grant execute on function public.finalize_draft_product_submission(uuid, uuid, integer) to service_role;

-- Atomic maker resubmission for an existing draft or rejected product.
create function public.resubmit_product_revision(
  p_product_id uuid,
  p_maker_id uuid,
  p_slug text,
  p_name text,
  p_tagline text,
  p_description text,
  p_website_url text,
  p_canonical_url text,
  p_pricing text,
  p_platform text,
  p_platforms text[],
  p_technologies text[],
  p_social_links jsonb,
  p_audience text,
  p_alternatives text,
  p_categories text[],
  p_launch_comment text default ''
)
returns table(
  id uuid,
  slug text,
  name text,
  status public.product_status,
  canonical_url text
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_from_status public.product_status;
  v_comment text;
begin
  select p.status
  into v_from_status
  from public.products p
  where p.id = p_product_id
    and p.maker_id = p_maker_id
    and p.status in ('draft', 'rejected')
  for update;

  if not found then
    return;
  end if;

  update public.products
  set slug = p_slug,
      name = p_name,
      tagline = p_tagline,
      description = p_description,
      website_url = p_website_url,
      canonical_url = p_canonical_url,
      pricing = p_pricing::public.product_pricing,
      platform = p_platform,
      platforms = coalesce(p_platforms, '{}'),
      technologies = coalesce(p_technologies, '{}'),
      social_links = coalesce(p_social_links, '{}'::jsonb),
      audience = coalesce(p_audience, ''),
      alternatives = coalesce(p_alternatives, ''),
      status = 'pending_review'
  where products.id = p_product_id;

  perform public.replace_product_categories(p_product_id, p_categories);

  v_comment := pg_catalog.btrim(coalesce(p_launch_comment, ''));
  if pg_catalog.char_length(v_comment) > 0 then
    insert into public.product_launch_comments (product_id, comment)
    values (p_product_id, v_comment)
    on conflict (product_id) do update
      set comment = excluded.comment;
  else
    delete from public.product_launch_comments
    where product_id = p_product_id;
  end if;

  insert into public.moderation_events (
    product_id,
    actor_id,
    action,
    from_status,
    to_status,
    maker_note
  )
  values (
    p_product_id,
    p_maker_id,
    'submitted',
    v_from_status,
    'pending_review',
    ''
  );

  return query
  select p.id, p.slug, p.name, p.status, p.canonical_url
  from public.products p
  where p.id = p_product_id;
end
$$;

revoke all on function public.resubmit_product_revision(
  uuid, uuid, text, text, text, text, text, text, text, text, text[], text[], jsonb, text, text, text[], text
) from public, anon, authenticated;
grant execute on function public.resubmit_product_revision(
  uuid, uuid, text, text, text, text, text, text, text, text, text[], text[], jsonb, text, text, text[], text
) to service_role;

-- Atomic admin edit RPC (product metadata + categories + private launch comment + audit trail).
create function public.admin_edit_product_revision(
  p_product_id uuid,
  p_actor_id uuid,
  p_name text,
  p_tagline text,
  p_description text,
  p_website_url text,
  p_canonical_url text,
  p_pricing text,
  p_platform text,
  p_platforms text[],
  p_technologies text[],
  p_social_links jsonb,
  p_audience text,
  p_alternatives text,
  p_features text[],
  p_categories text[],
  p_launch_comment text,
  p_maker_note text default '',
  p_internal_note text default ''
)
returns table(
  id uuid,
  name text,
  tagline text,
  description text,
  website_url text,
  canonical_url text,
  pricing public.product_pricing,
  platform text,
  platforms text[],
  technologies text[],
  social_links jsonb,
  audience text,
  alternatives text,
  launch_comment text,
  features text[],
  status public.product_status
)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status public.product_status;
  v_comment text;
  v_event_id uuid;
  v_internal text;
begin
  select p.status
  into v_status
  from public.products p
  where p.id = p_product_id
  for update;

  if not found then
    return;
  end if;

  update public.products
  set name = p_name,
      tagline = p_tagline,
      description = p_description,
      website_url = p_website_url,
      canonical_url = p_canonical_url,
      pricing = p_pricing::public.product_pricing,
      platform = p_platform,
      platforms = coalesce(p_platforms, products.platforms),
      technologies = coalesce(p_technologies, products.technologies),
      social_links = coalesce(p_social_links, products.social_links),
      audience = coalesce(p_audience, ''),
      alternatives = coalesce(p_alternatives, ''),
      features = coalesce(p_features, '{}')
  where products.id = p_product_id;

  perform public.replace_product_categories(p_product_id, p_categories);

  v_comment := pg_catalog.btrim(coalesce(p_launch_comment, ''));
  if pg_catalog.char_length(v_comment) > 0 then
    insert into public.product_launch_comments (product_id, comment)
    values (p_product_id, v_comment)
    on conflict (product_id) do update
      set comment = excluded.comment;
  else
    delete from public.product_launch_comments
    where product_id = p_product_id;
  end if;

  insert into public.moderation_events (
    product_id,
    actor_id,
    action,
    from_status,
    to_status,
    maker_note
  )
  values (
    p_product_id,
    p_actor_id,
    'edited',
    v_status,
    v_status,
    coalesce(p_maker_note, '')
  )
  returning moderation_events.id into v_event_id;

  v_internal := pg_catalog.btrim(coalesce(p_internal_note, ''));
  if pg_catalog.char_length(v_internal) > 0 then
    insert into public.moderation_internal_notes (
      event_id,
      product_id,
      author_id,
      note
    )
    values (
      v_event_id,
      p_product_id,
      p_actor_id,
      v_internal
    );
  end if;

  return query
  select
    p.id,
    p.name,
    p.tagline,
    p.description,
    p.website_url,
    p.canonical_url,
    p.pricing,
    p.platform,
    p.platforms,
    p.technologies,
    p.social_links,
    p.audience,
    p.alternatives,
    coalesce(c.comment, '') as launch_comment,
    p.features,
    p.status
  from public.products p
  left join public.product_launch_comments c on c.product_id = p.id
  where p.id = p_product_id;
end
$$;

revoke all on function public.admin_edit_product_revision(
  uuid, uuid, text, text, text, text, text, text, text, text[], text[], jsonb, text, text, text[], text[], text, text, text
) from public, anon, authenticated;
grant execute on function public.admin_edit_product_revision(
  uuid, uuid, text, text, text, text, text, text, text, text[], text[], jsonb, text, text, text[], text[], text, text, text
) to service_role;

grant insert (platforms, technologies, social_links, alternatives)
  on public.products to authenticated;
grant update (platforms, technologies, social_links, alternatives)
  on public.products to authenticated;

create index products_technologies_gin on public.products using gin (technologies);
create index products_platforms_gin on public.products using gin (platforms);

-- Expand account draft JSONB byte cap to 32,768 bytes so max-length Page 02 Unicode payloads persist cleanly.
do $$
declare
  v_conname text;
begin
  for v_conname in
    select conname
    from pg_constraint
    where conrelid = 'public.account_drafts'::regclass
      and contype = 'c'
      and (
        conname = 'account_drafts_data_check'
        or pg_get_constraintdef(oid) like '%12000%'
      )
  loop
    execute format('alter table public.account_drafts drop constraint %I', v_conname);
  end loop;
end
$$;

alter table public.account_drafts
  add constraint account_drafts_data_check
  check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 32768);

commit;
