-- B06: product moderation, duplicate canonical URL protection, audit trail, reports, and product-assets bucket.
begin;

alter table public.products
  add column canonical_url text,
  add column source_draft_id uuid references public.account_drafts(id) on delete set null;

alter table public.products
  add constraint products_canonical_url_shape check (
    canonical_url is null or (
      char_length(canonical_url) between 3 and 2048
      and canonical_url = lower(btrim(canonical_url))
      and canonical_url !~ '[[:space:]]'
    )
  );

create unique index products_active_canonical_url_idx
  on public.products (canonical_url)
  where canonical_url is not null
    and not is_sample
    and status in ('pending_review', 'approved', 'published');

create index products_status_created_idx
  on public.products (status, created_at desc, id);

create index products_source_draft_idx
  on public.products (source_draft_id)
  where source_draft_id is not null;

-- Maker-visible and admin-visible moderation event trail (never anonymous/public).
create table public.moderation_events (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null check (action in (
    'submitted',
    'edited',
    'approved',
    'rejected',
    'hidden',
    'restored',
    'asset_approved',
    'asset_rejected',
    'report_resolved',
    'ownership_transferred'
  )),
  from_status public.product_status,
  to_status public.product_status,
  maker_note text not null default '' check (char_length(maker_note) <= 1000),
  created_at timestamptz not null default now()
);

create index moderation_events_product_idx
  on public.moderation_events (product_id, created_at desc);

-- Strictly internal staff review notes; isolated from makers and the public.
create table public.moderation_internal_notes (
  id uuid primary key default gen_random_uuid(),
  event_id uuid references public.moderation_events(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  note text not null check (char_length(btrim(note)) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index moderation_internal_notes_product_idx
  on public.moderation_internal_notes (product_id, created_at desc);

-- Duplicate, ownership, spam, and broken-link reports. Visible only to the reporter and staff admins.
create table public.product_reports (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  reporter_id uuid not null default app_private.current_profile_id() references public.profiles(id) on delete cascade,
  reason text not null check (reason in (
    'duplicate',
    'ownership_claim',
    'spam',
    'broken_link',
    'misleading',
    'other'
  )),
  details text not null check (char_length(btrim(details)) between 10 and 1500),
  evidence_url text check (
    evidence_url is null or (
      char_length(evidence_url) <= 2048
      and evidence_url ~ '^https?://[^[:space:]]+$'
      and evidence_url !~ '^https?://[^/]*@'
    )
  ),
  status text not null default 'open' check (status in ('open', 'reviewing', 'resolved', 'dismissed')),
  resolution_note text not null default '' check (char_length(resolution_note) <= 1000),
  resolved_by uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index product_reports_open_unique_idx
  on public.product_reports (product_id, reporter_id, reason)
  where status in ('open', 'reviewing');

create index product_reports_status_idx
  on public.product_reports (status, created_at desc);

create trigger product_reports_touch before update on public.product_reports
  for each row execute function app_private.touch_updated_at();

alter table public.moderation_events enable row level security;
alter table public.moderation_internal_notes enable row level security;
alter table public.product_reports enable row level security;

revoke all on table public.moderation_events, public.moderation_internal_notes, public.product_reports from public, anon, authenticated;

grant select on table public.moderation_events to authenticated;
grant select on table public.moderation_internal_notes to authenticated;
grant select on table public.product_reports to authenticated;
grant insert (product_id, reason, details, evidence_url) on table public.product_reports to authenticated;

grant all on table public.moderation_events, public.moderation_internal_notes, public.product_reports to service_role;

create policy moderation_events_owner_or_admin_read on public.moderation_events
  for select to authenticated
  using (app_private.owns_product(product_id) or (select app_private.is_admin()));

create policy moderation_internal_notes_admin_read on public.moderation_internal_notes
  for select to authenticated
  using ((select app_private.is_admin()));

create policy product_reports_reporter_or_admin_read on public.product_reports
  for select to authenticated
  using (reporter_id = (select app_private.current_profile_id()) or (select app_private.is_admin()));

create policy product_reports_authenticated_insert on public.product_reports
  for insert to authenticated
  with check (
    reporter_id = (select app_private.current_profile_id())
    and status = 'open'
    and resolution_note = ''
    and resolved_by is null
    and resolved_at is null
  );

-- Provision private Supabase Storage bucket for moderated product assets when storage schema exists.
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'product-assets',
      'product-assets',
      false,
      5242880,
      array['image/png', 'image/jpeg', 'image/webp', 'image/avif']
    )
    on conflict (id) do update
    set public = false,
        file_size_limit = 5242880,
        allowed_mime_types = array['image/png', 'image/jpeg', 'image/webp', 'image/avif'];
  end if;
end $$;

commit;
