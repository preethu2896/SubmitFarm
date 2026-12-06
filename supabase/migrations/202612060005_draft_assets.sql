-- B05: ownership-scoped private draft assets and Storage bucket setup.
begin;

create table public.draft_assets (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references public.account_drafts(id) on delete cascade,
  maker_id uuid not null default app_private.current_profile_id() references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('logo', 'screenshot')),
  storage_bucket text not null default 'draft-assets' check (storage_bucket = 'draft-assets'),
  object_path text not null unique,
  mime_type text not null check (mime_type in ('image/png', 'image/jpeg', 'image/webp', 'image/avif')),
  byte_size integer not null check (byte_size between 1 and 5242880),
  alt_text text not null default '' check (char_length(alt_text) <= 300),
  status public.asset_status not null default 'pending',
  created_at timestamptz not null default now(),
  constraint draft_asset_path_scoped check (
    object_path ~ ('^' || maker_id::text || '/' || draft_id::text || '/[0-9a-f-]+\.(png|jpg|webp|avif)$')
  )
);

alter table public.draft_assets enable row level security;
revoke all on public.draft_assets from public, anon, authenticated;
grant select, delete on public.draft_assets to authenticated;
grant all on public.draft_assets to service_role;

create policy draft_assets_owner_read on public.draft_assets
  for select to authenticated
  using (
    maker_id = app_private.current_profile_id()
    and exists (
      select 1 from public.account_drafts d
      where d.id = draft_id and d.maker_id = app_private.current_profile_id()
    )
  );

create policy draft_assets_owner_delete on public.draft_assets
  for delete to authenticated
  using (maker_id = app_private.current_profile_id());

create index draft_assets_draft_idx on public.draft_assets (draft_id, kind, created_at);

-- Provision private Supabase Storage bucket when storage schema is present (hosted projects).
do $$
begin
  if exists (select 1 from pg_namespace where nspname = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values (
      'draft-assets',
      'draft-assets',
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
