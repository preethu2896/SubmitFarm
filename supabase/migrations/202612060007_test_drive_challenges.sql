-- B07 trusted issuance. Completion and credits are B08.
begin;
create table public.test_challenges (
 id uuid primary key,
 tester_id uuid not null references public.profiles(id) on delete cascade,
 product_id uuid not null references public.products(id) on delete cascade,
 clerk_session_id text not null check (char_length(clerk_session_id) between 1 and 255),
 nonce_hash text not null check (nonce_hash ~ '^[0-9a-f]{64}$'),
 challenge_signature text not null check (char_length(challenge_signature) between 32 and 128),
 target_url text not null check (target_url ~ '^https?://[^[:space:]]+$'),
 minimum_seconds integer not null default 15 check (minimum_seconds = 15),
 status text not null default 'active' check (status in ('active','expired','invalidated','consumed')),
 started_at timestamptz not null,
 minimum_ready_at timestamptz not null,
 expires_at timestamptz not null,
 consumed_at timestamptz,
 invalidated_at timestamptz,
 check (minimum_ready_at = started_at + interval '15 seconds'),
 check (expires_at = started_at + interval '30 minutes')
);
create unique index test_challenges_one_active on public.test_challenges(tester_id) where status = 'active';
alter table public.test_challenges enable row level security;
revoke all on public.test_challenges from public, anon, authenticated;
grant select (id,tester_id,product_id,target_url,minimum_seconds,status,started_at,minimum_ready_at,expires_at,consumed_at,invalidated_at)
 on public.test_challenges to authenticated;
grant select,insert,update,delete on public.test_challenges to service_role;
create policy test_challenges_owner_read on public.test_challenges for select to authenticated
 using (tester_id = app_private.current_profile_id());
create function public.issue_test_challenge(
 p_id uuid,p_tester_id uuid,p_product_id uuid,p_clerk_session_id text,
 p_nonce_hash text,p_signature text,p_started_at timestamptz,p_expires_at timestamptz
) returns table (session_id uuid,target_url text,minimum_seconds integer,started_at timestamptz,minimum_ready_at timestamptz,expires_at timestamptz)
language plpgsql security definer set search_path = '' as $$
declare target public.products%rowtype;
begin
 if p_started_at is null or p_expires_at is null
  or abs(extract(epoch from (clock_timestamp() - p_started_at))) > 5
  or p_expires_at <> p_started_at + interval '30 minutes' then
  raise exception 'INVALID_CHALLENGE_CLOCK' using errcode = '22023';
 end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_tester_id::text,7));
 if not exists (select 1 from app_private.identities i where i.profile_id = p_tester_id
  and i.disabled_at is null and not exists (select 1 from app_private.identity_blocks b where b.clerk_subject = i.clerk_subject)) then
  raise exception 'ACCOUNT_DISABLED';
 end if;
 select * into target from public.products p where p.id = p_product_id for share;
 if not found then raise exception 'PRODUCT_NOT_FOUND'; end if;
 if target.maker_id = p_tester_id then raise exception 'SELF_TEST_FORBIDDEN'; end if;
 if target.status <> 'published' or target.is_sample or target.published_at is null
  or target.published_at > clock_timestamp() then raise exception 'TARGET_NOT_ELIGIBLE'; end if;
 if exists (select 1 from public.test_challenges c where c.tester_id = p_tester_id
  and c.product_id = p_product_id and c.status = 'consumed'
  and (c.consumed_at at time zone 'UTC')::date = (clock_timestamp() at time zone 'UTC')::date) then
  raise exception 'ALREADY_TESTED_TODAY';
 end if;
 update public.test_challenges c set status = 'invalidated',invalidated_at = clock_timestamp()
  where c.tester_id = p_tester_id and c.status = 'active';
 return query insert into public.test_challenges as c
  (id,tester_id,product_id,clerk_session_id,nonce_hash,challenge_signature,target_url,started_at,minimum_ready_at,expires_at)
  values (p_id,p_tester_id,p_product_id,p_clerk_session_id,p_nonce_hash,p_signature,target.website_url,
   p_started_at,p_started_at + interval '15 seconds',p_expires_at)
  returning c.id,c.target_url,c.minimum_seconds,c.started_at,c.minimum_ready_at,c.expires_at;
end
$$;
revoke all on function public.issue_test_challenge(uuid,uuid,uuid,text,text,text,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.issue_test_challenge(uuid,uuid,uuid,text,text,text,timestamptz,timestamptz) to service_role;
commit;
