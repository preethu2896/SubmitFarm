-- B04: private drafts only. Does not publish products or grant launch credits.
begin;
create table public.account_drafts (
  id uuid primary key default gen_random_uuid(),
  maker_id uuid not null default app_private.current_profile_id() references public.profiles(id),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 12000),
  import_key uuid,
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(maker_id, import_key)
);
alter table public.account_drafts enable row level security;
revoke all on public.account_drafts from public, anon, authenticated;
grant select, delete on public.account_drafts to authenticated;
grant insert (data, import_key), update (data) on public.account_drafts to authenticated;
grant all on public.account_drafts to service_role;
create policy drafts_owner_read on public.account_drafts for select to authenticated using (maker_id = app_private.current_profile_id());
create policy drafts_owner_insert on public.account_drafts for insert to authenticated with check (maker_id = app_private.current_profile_id());
create policy drafts_owner_update on public.account_drafts for update to authenticated using (maker_id = app_private.current_profile_id()) with check (maker_id = app_private.current_profile_id());
create policy drafts_owner_delete on public.account_drafts for delete to authenticated using (maker_id = app_private.current_profile_id());
create function app_private.advance_draft_revision() returns trigger language plpgsql set search_path = '' as $$
begin new.revision := old.revision + 1; new.updated_at := now(); return new; end $$;
create trigger account_draft_revision before update on public.account_drafts for each row execute function app_private.advance_draft_revision();
create index account_drafts_owner on public.account_drafts(maker_id, updated_at desc);
commit;
