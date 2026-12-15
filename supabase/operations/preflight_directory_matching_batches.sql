-- Read-only catalog checks. All rows must be true before applying migration 015.
with required_columns(relation, name, data_type) as (
  values ('public.profiles','id','uuid'), ('public.directory_campaign_products','id','uuid'),
    ('public.directory_campaign_products','maker_id','uuid'), ('public.directory_campaign_products','revision','integer'),
    ('public.directory_campaign_products','package_id','text'), ('public.directory_campaign_products','data','jsonb')
), checks(label, ready) as (
  select '01 target tables, row types and indexes available', not exists (
    select 1 from unnest(array['public.directory_campaign_batches','public.directory_campaign_batches_pkey',
      'public.directory_batches_owner_product_idx','public.directory_batches_owner_host_idx',
      'app_private.directory_batch_tasks','app_private.directory_batch_tasks_pkey',
      'app_private.directory_batch_tasks_batch_id_intake_key_key',
      'app_private.directory_batch_tasks_batch_id_position_key',
      'app_private.directory_batch_tasks_batch_id_request_id_key']) as names(name)
    where to_regclass(name) is not null or to_regtype(name) is not null)
  union all select '02 new function signatures available', not exists (
    select 1 from unnest(array['public.my_directory_intakes(text)',
      'public.approve_directory_batch(uuid,uuid,uuid,integer,text,text,jsonb)',
      'public.cancel_directory_batch(uuid,uuid)','app_private.claim_directory_simulation(uuid,uuid,uuid)',
      'app_private.finish_directory_simulation(uuid,uuid,uuid)']) as signatures(signature)
    where to_regprocedure(signature) is not null)
  union all select '03 B18 and profile columns have expected types', bool_and(exists (
    select 1 from pg_attribute where attrelid = to_regclass(relation) and attname = name
      and atttypid = to_regtype(data_type) and not attisdropped)) from required_columns
  union all select '04 referenced UUID primary keys exist', count(*) = 2 from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attname = 'id'
    where c.contype = 'p' and c.conrelid in (to_regclass('public.profiles'), to_regclass('public.directory_campaign_products'))
      and c.conkey = array[a.attnum]
  union all select '05 B18 RLS and owner policies are enabled', exists (
    select 1 from pg_class where oid = to_regclass('public.directory_campaign_products') and relrowsecurity)
    and (select count(*) = 3 from pg_policies where schemaname = 'public' and tablename = 'directory_campaign_products')
    and (select count(*) = 3 from pg_policies where schemaname = 'public' and tablename = 'directory_campaign_products'
      and roles = '{authenticated}' and (
        (policyname = 'campaign_product_owner_read' and cmd = 'SELECT' and qual like '%current_profile_id%') or
        (policyname = 'campaign_product_owner_insert' and cmd = 'INSERT' and with_check like '%current_profile_id%') or
        (policyname = 'campaign_product_owner_update' and cmd = 'UPDATE' and qual like '%current_profile_id%'
          and with_check like '%current_profile_id%')))
  union all select '06 B18 revision trigger is enabled', exists (
    select 1 from pg_trigger t join pg_proc p on p.oid = t.tgfoid
    where t.tgrelid = to_regclass('public.directory_campaign_products') and t.tgname = 'directory_campaign_product_revision'
      and t.tgenabled in ('O', 'A') and t.tgtype = 19
      and p.oid = to_regprocedure('app_private.advance_draft_revision()') and p.prosrc like '%old.revision + 1%')
  union all select '07 active identity helper and account RPC exist', exists (
    select 1 from pg_proc where oid = to_regprocedure('app_private.current_profile_id()') and prorettype = 'uuid'::regtype
      and prosecdef and prosrc like '%disabled_at is null%' and prosrc like '%identity_blocks%')
    and to_regprocedure('public.my_account_context()') is not null
    and to_regprocedure('public.provision_profile(text,text,text)') is not null
  union all select '08 expected API roles and B18 access', to_regrole('anon') is not null and to_regrole('service_role') is not null
    and has_schema_privilege('authenticated', to_regnamespace('app_private'), 'USAGE')
    and has_function_privilege('authenticated', to_regprocedure('app_private.current_profile_id()'), 'EXECUTE')
    and has_function_privilege('authenticated', to_regprocedure('public.my_account_context()'), 'EXECUTE')
    and has_table_privilege('authenticated', to_regclass('public.directory_campaign_products'), 'SELECT')
    and not has_any_column_privilege('anon', to_regclass('public.directory_campaign_products'), 'SELECT, INSERT, UPDATE')
    and not has_column_privilege('authenticated', to_regclass('public.directory_campaign_products'), 'revision', 'UPDATE')
  union all select '09 SQL Editor role can create and reference dependencies',
    has_schema_privilege(current_user, to_regnamespace('public'), 'USAGE')
    and has_schema_privilege(current_user, to_regnamespace('public'), 'CREATE')
    and has_schema_privilege(current_user, to_regnamespace('app_private'), 'USAGE')
    and has_schema_privilege(current_user, to_regnamespace('app_private'), 'CREATE')
    and has_column_privilege(current_user, to_regclass('public.profiles'), 'id', 'REFERENCES')
    and has_column_privilege(current_user, to_regclass('public.directory_campaign_products'), 'id', 'REFERENCES')
    and has_table_privilege(current_user, to_regclass('public.directory_campaign_products'), 'SELECT')
    and has_table_privilege(current_user, to_regclass('public.directory_campaign_products'), 'UPDATE')
  union all select '10 built-in UUID and transaction lock functions exist',
    to_regprocedure('pg_catalog.gen_random_uuid()') is not null
    and to_regprocedure('pg_catalog.pg_advisory_xact_lock(bigint)') is not null
    and to_regprocedure('pg_catalog.hashtextextended(text,bigint)') is not null
)
select label, coalesce(ready, false) as ready from checks order by label;
