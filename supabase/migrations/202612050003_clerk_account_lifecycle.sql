-- B03: native-Clerk account context and deletion tombstones; no sign-in configuration or keys.
begin;

create table app_private.identity_blocks (
  clerk_subject text primary key check
    (char_length(clerk_subject) between 1 and 255 and clerk_subject = btrim(clerk_subject)),
  event_id text not null unique check (char_length(event_id) between 1 and 255),
  blocked_at timestamptz not null default now()
);
alter table app_private.identity_blocks enable row level security;
revoke all on table app_private.identity_blocks from public, anon, authenticated;
grant select, insert, update, delete on app_private.identity_blocks to service_role;

create or replace function app_private.current_profile_id() returns uuid
language sql stable security definer set search_path = '' as $$
  select i.profile_id from app_private.identities i
  where i.clerk_subject = (select auth.jwt() ->> 'sub') and i.disabled_at is null
    and not exists (select 1 from app_private.identity_blocks b where b.clerk_subject = i.clerk_subject)
$$;

create function app_private.is_identity_blocked() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from app_private.identity_blocks b
    where b.clerk_subject = (select auth.jwt() ->> 'sub'))
    or exists (select 1 from app_private.identities i
      where i.clerk_subject = (select auth.jwt() ->> 'sub') and i.disabled_at is not null)
$$;
revoke all on function app_private.is_identity_blocked() from public, anon, authenticated;
grant execute on function app_private.is_identity_blocked() to authenticated, service_role;

-- Only the caller's own identity context. Invoker rights, no caller-supplied subject.
create function public.my_account_context()
returns table (profile_id uuid, is_admin boolean, is_blocked boolean)
language sql stable security invoker set search_path = '' as $$
  select app_private.current_profile_id(), app_private.is_admin(), app_private.is_identity_blocked()
$$;
revoke all on function public.my_account_context() from public, anon, authenticated;
grant execute on function public.my_account_context() to authenticated;

create or replace function public.provision_profile(clerk_subject text, profile_handle text, profile_name text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  profile uuid;
begin
  if clerk_subject is null or char_length(clerk_subject) not between 1 and 255
      or clerk_subject <> btrim(clerk_subject) then
    raise exception 'Invalid Clerk subject' using errcode = '22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(clerk_subject, 0));
  if exists (select 1 from app_private.identity_blocks b
    where b.clerk_subject = provision_profile.clerk_subject) then
    raise exception 'Identity disabled' using errcode = '28000';
  end if;
  select i.profile_id into profile from app_private.identities i
    where i.clerk_subject = provision_profile.clerk_subject and i.disabled_at is null;
  if found then return profile; end if;
  if exists (select 1 from app_private.identities i
    where i.clerk_subject = provision_profile.clerk_subject) then
    raise exception 'Identity disabled' using errcode = '28000';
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

-- Verified user.deleted events only. Lock matches provisioning to handle event/bootstrap races.
create function public.disable_clerk_identity(clerk_subject text, event_id text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if clerk_subject is null or char_length(clerk_subject) not between 1 and 255
      or clerk_subject <> btrim(clerk_subject) or event_id is null
      or char_length(event_id) not between 1 and 255 then
    raise exception 'Invalid identity event' using errcode = '22023';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(clerk_subject, 0));
  insert into app_private.identity_blocks (clerk_subject, event_id)
    values (disable_clerk_identity.clerk_subject, disable_clerk_identity.event_id)
    on conflict on constraint identity_blocks_pkey do nothing;
  update app_private.identities i set disabled_at = coalesce(i.disabled_at, now())
    where i.clerk_subject = disable_clerk_identity.clerk_subject;
end
$$;
revoke all on function public.disable_clerk_identity(text, text) from public, anon, authenticated;
grant execute on function public.disable_clerk_identity(text, text) to service_role;

comment on table app_private.identity_blocks is
  'Private deletion tombstones, including deletion-before-provision events. No email/raw webhook payload. Retention/cleanup requires documented review; never automatically re-enable.';
comment on function public.my_account_context() is
  'Authenticated caller-only context through native verified Clerk JWT. No arbitrary owner selector.';
comment on function public.disable_clerk_identity(text, text) is
  'Service-only verified deletion-event handler; revokes identity access, not full product/content erasure.';

commit;
