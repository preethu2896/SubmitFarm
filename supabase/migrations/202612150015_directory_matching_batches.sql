-- B19: immutable private planning snapshots. No external submission or payment path.
begin;

create table public.directory_campaign_batches (
  id uuid primary key,
  campaign_product_id uuid not null references public.directory_campaign_products(id) on delete cascade,
  maker_id uuid not null references public.profiles(id) on delete cascade,
  product_host text not null check (char_length(product_host) between 1 and 253),
  product_revision integer not null check (product_revision > 0),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 256000),
  digest text not null check (digest ~ '^[0-9a-f]{64}$'),
  approved_at timestamptz not null default now(),
  cancelled_at timestamptz
);
create index directory_batches_owner_product_idx on public.directory_campaign_batches (maker_id, campaign_product_id, approved_at desc);
create index directory_batches_owner_host_idx on public.directory_campaign_batches (maker_id, product_host);
alter table public.directory_campaign_batches enable row level security;
revoke all on public.directory_campaign_batches from public, anon, authenticated, service_role;
grant select on public.directory_campaign_batches to authenticated;
create policy directory_batch_owner_read on public.directory_campaign_batches for select to authenticated
  using (maker_id = (select app_private.current_profile_id()));

create table app_private.directory_batch_tasks (
  batch_id uuid not null references public.directory_campaign_batches(id) on delete cascade,
  directory_id text not null,
  intake_key text not null,
  position integer not null check (position > 0),
  state text not null default 'pending' check (state in ('pending','leased','simulated','unknown','cancelled')),
  request_id uuid,
  lease_token uuid,
  lease_until timestamptz,
  primary key (batch_id, directory_id),
  unique (batch_id, intake_key),
  unique (batch_id, position),
  unique (batch_id, request_id)
);
alter table app_private.directory_batch_tasks enable row level security;
revoke all on app_private.directory_batch_tasks from public, anon, authenticated, service_role;

-- Return only the current owner's reservations. No product facts or task credentials leave this RPC.
create function public.my_directory_intakes(p_host text) returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(distinct t.intake_key), '{}'::text[])
  from public.directory_campaign_batches b join app_private.directory_batch_tasks t on t.batch_id = b.id
  where b.maker_id = (select app_private.current_profile_id()) and b.product_host = p_host
    and (b.cancelled_at is null or t.state = 'unknown')
$$;

-- Only the trusted app may construct and approve a server-validated snapshot.
create function public.approve_directory_batch(
  p_owner uuid, p_id uuid, p_product uuid, p_revision integer, p_host text, p_digest text, p_snapshot jsonb
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  product public.directory_campaign_products%rowtype;
  prior public.directory_campaign_batches%rowtype;
  targets jsonb := p_snapshot->'destinations';
  capacity integer;
begin
  -- Serialize approvals for this owner's matching domain, including across distinct B18 products.
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_owner::text || '/' || p_host, 19));
  select * into prior from public.directory_campaign_batches where id = p_id;
  if found then
    if prior.maker_id = p_owner and prior.campaign_product_id = p_product and prior.digest = p_digest then return prior.id; end if;
    raise exception 'BATCH_CONFLICT';
  end if;

  select * into product from public.directory_campaign_products
    where id = p_product and maker_id = p_owner for update;
  if not found or product.revision is distinct from p_revision then raise exception 'PRODUCT_CHANGED'; end if;
  capacity := case product.package_id when 'starter' then 30 when 'growth' then 60 when 'complete' then 100 end;
  if p_snapshot->'product' is distinct from product.data or
      p_snapshot->>'packageId' is distinct from product.package_id or
      p_snapshot->>'productId' is distinct from p_product::text or
      p_snapshot->>'revision' is distinct from p_revision::text or
      p_snapshot->>'mode' is distinct from 'simulation-only' or
      p_snapshot->>'host' is distinct from p_host or
      jsonb_typeof(targets) is distinct from 'array' then raise exception 'INVALID_SNAPSHOT'; end if;
  if jsonb_array_length(targets) not between 1 and capacity or exists (
    select 1 from jsonb_array_elements(targets) as target(data)
    where coalesce(data->>'id', '') !~ '^[a-z0-9][a-z0-9-]{0,100}$' or
      char_length(coalesce(data->>'intake', '')) not between 1 and 2048 or
      data->>'state' is distinct from 'ready' or coalesce(data->>'guideVersion', '') = ''
  ) or (select count(distinct value->>'intake') from jsonb_array_elements(targets)) <> jsonb_array_length(targets) then
    raise exception 'INVALID_DESTINATIONS';
  end if;
  if exists (
    select 1 from public.directory_campaign_batches b join app_private.directory_batch_tasks t on t.batch_id = b.id
    join jsonb_array_elements(targets) as target(data) on t.intake_key = target.data->>'intake'
    where b.maker_id = p_owner and b.product_host = p_host and (b.cancelled_at is null or t.state = 'unknown')
  ) then raise exception 'INTAKE_ALREADY_PLANNED'; end if;

  insert into public.directory_campaign_batches (id, campaign_product_id, maker_id, product_host, product_revision, snapshot, digest)
    values (p_id, p_product, p_owner, p_host, p_revision, p_snapshot, p_digest);
  insert into app_private.directory_batch_tasks (batch_id, directory_id, intake_key, position)
    select p_id, data->>'id', data->>'intake', position::integer
    from jsonb_array_elements(targets) with ordinality as entry(data, position);
  return p_id;
end
$$;

create function public.cancel_directory_batch(p_owner uuid, p_id uuid) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  update public.directory_campaign_batches set cancelled_at = coalesce(cancelled_at, clock_timestamp())
    where id = p_id and maker_id = p_owner;
  if not found then return false; end if;
  update app_private.directory_batch_tasks set state = case when state = 'leased' then 'unknown' else 'cancelled' end
    where batch_id = p_id and state in ('pending', 'leased');
  return true;
end
$$;

-- Private contract for a local PostgreSQL simulator. No app, MCP, or service role can call it.
create function app_private.claim_directory_simulation(p_owner uuid, p_batch uuid, p_request uuid)
returns app_private.directory_batch_tasks
language plpgsql set search_path = '' as $$
declare
  batch public.directory_campaign_batches%rowtype;
  task app_private.directory_batch_tasks%rowtype;
begin
  if p_request is null then return null; end if;
  select * into batch from public.directory_campaign_batches where id = p_batch and maker_id = p_owner for update;
  if not found or batch.cancelled_at is not null then return null; end if;
  perform 1 from public.directory_campaign_products
    where id = batch.campaign_product_id and revision = batch.product_revision for share;
  if not found then return null; end if;

  update app_private.directory_batch_tasks set state = 'unknown'
    where batch_id = p_batch and state = 'leased' and lease_until <= clock_timestamp();
  select * into task from app_private.directory_batch_tasks where batch_id = p_batch and request_id = p_request;
  if found then return task; end if;
  if exists (select 1 from app_private.directory_batch_tasks where batch_id = p_batch and state = 'leased') then return null; end if;

  update app_private.directory_batch_tasks set state = 'leased', request_id = p_request,
    lease_token = gen_random_uuid(), lease_until = clock_timestamp() + interval '2 minutes'
  where batch_id = p_batch and position = (
    select min(position) from app_private.directory_batch_tasks where batch_id = p_batch and state = 'pending'
  )
  returning * into task;
  if not found then return null; end if;
  return task;
end
$$;

create function app_private.finish_directory_simulation(p_owner uuid, p_batch uuid, p_lease uuid) returns text
language plpgsql set search_path = '' as $$
declare
  batch public.directory_campaign_batches%rowtype;
  current_revision boolean;
  outcome text;
begin
  select * into batch from public.directory_campaign_batches where id = p_batch and maker_id = p_owner for update;
  if not found then return null; end if;
  perform 1 from public.directory_campaign_products
    where id = batch.campaign_product_id and revision = batch.product_revision for share;
  current_revision := found;
  update app_private.directory_batch_tasks
    set state = case when lease_until > clock_timestamp() and batch.cancelled_at is null and current_revision
      then 'simulated' else 'unknown' end
    where batch_id = p_batch and lease_token = p_lease and state = 'leased';
  select state into outcome from app_private.directory_batch_tasks where batch_id = p_batch and lease_token = p_lease;
  return outcome;
end
$$;

revoke all on function public.my_directory_intakes(text) from public, anon, authenticated, service_role;
grant execute on function public.my_directory_intakes(text) to authenticated;
revoke all on function public.approve_directory_batch(uuid,uuid,uuid,integer,text,text,jsonb),
  public.cancel_directory_batch(uuid,uuid) from public, anon, authenticated, service_role;
grant execute on function public.approve_directory_batch(uuid,uuid,uuid,integer,text,text,jsonb),
  public.cancel_directory_batch(uuid,uuid) to service_role;
revoke all on function app_private.claim_directory_simulation(uuid,uuid,uuid),
  app_private.finish_directory_simulation(uuid,uuid,uuid) from public, anon, authenticated, service_role;

commit;
