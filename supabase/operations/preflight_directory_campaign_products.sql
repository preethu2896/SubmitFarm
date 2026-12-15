-- Read-only catalog checks. Every row should be true before applying migration 014.
with required_columns(rel, col, typ) as (
  values ('public.profiles','id','uuid'), ('public.products','id','uuid'), ('public.products','maker_id','uuid'),
    ('public.products','is_sample','boolean'), ('public.products','website_url','text'), ('public.products','name','text'),
    ('public.products','tagline','text'), ('public.products','description','text'), ('public.products','audience','text'),
    ('public.products','pricing','public.product_pricing'), ('public.account_drafts','revision','integer'),
    ('public.account_drafts','updated_at','timestamptz')
), checks(label, ready) as (
  select '01 campaign table and index names available',
    to_regclass('public.directory_campaign_products') is null and to_regclass('public.directory_campaign_products_pkey') is null
    and to_regclass('public.directory_campaign_products_owner_idx') is null and to_regclass('public.directory_campaign_products_source_idx') is null
  union all select '02 required columns and types', bool_and(exists (
    select 1 from pg_attribute where attrelid = to_regclass(rel) and attname = col and atttypid = to_regtype(typ) and not attisdropped)) from required_columns
  union all select '03 UUID primary keys on profiles and products', count(*) = 2 from pg_constraint c
    join pg_attribute a on a.attrelid = c.conrelid and a.attname = 'id'
    where c.contype = 'p' and c.conrelid in (to_regclass('public.profiles'), to_regclass('public.products')) and c.conkey = array[a.attnum]
  union all select '04 products RLS and authenticated ownership policy', exists (
    select 1 from pg_class where oid = to_regclass('public.products') and relrowsecurity) and exists (
    select 1 from pg_policies where schemaname = 'public' and tablename = 'products' and cmd = 'SELECT'
      and 'authenticated' = any(roles) and qual like '%current_profile_id%')
  union all select '05 owner identity helper signature and active identity guards', exists (
    select 1 from pg_proc where oid = to_regprocedure('app_private.current_profile_id()') and prorettype = 'uuid'::regtype
      and prosecdef and prosrc like '%disabled_at is null%' and prosrc like '%identity_blocks%')
  union all select '06 account context and acceptance functions available',
    to_regprocedure('public.my_account_context()') is not null and to_regprocedure('public.provision_profile(text,text,text)') is not null
    and to_regprocedure('public.disable_clerk_identity(text,text)') is not null
  union all select '07 revision helper and enabled existing draft trigger', exists (
    select 1 from pg_proc p join pg_trigger t on t.tgfoid = p.oid
    where p.oid = to_regprocedure('app_private.advance_draft_revision()') and p.prorettype = 'trigger'::regtype
      and p.prosrc like '%old.revision + 1%' and p.prosrc like '%new.updated_at%'
      and t.tgrelid = to_regclass('public.account_drafts') and t.tgname = 'account_draft_revision' and t.tgenabled in ('O','A'))
  union all select '08 SQL Editor role has DDL permissions', has_schema_privilege(current_user, 'public', 'CREATE')
    and has_schema_privilege(current_user, 'app_private', 'USAGE')
    and has_column_privilege(current_user, to_regclass('public.products'), 'id', 'REFERENCES')
    and has_column_privilege(current_user, to_regclass('public.profiles'), 'id', 'REFERENCES')
    and has_function_privilege(current_user, to_regprocedure('app_private.advance_draft_revision()'), 'EXECUTE')
  union all select '09 authenticated owner-read permissions and anon role', to_regrole('anon') is not null
    and has_schema_privilege('authenticated', 'public', 'USAGE') and has_schema_privilege('authenticated', 'app_private', 'USAGE')
    and has_function_privilege('authenticated', to_regprocedure('app_private.current_profile_id()'), 'EXECUTE')
    and has_function_privilege('authenticated', to_regprocedure('public.my_account_context()'), 'EXECUTE')
    and has_column_privilege('authenticated', to_regclass('public.products'), 'maker_id', 'SELECT')
    and has_column_privilege('authenticated', to_regclass('public.products'), 'is_sample', 'SELECT')
    and has_column_privilege('authenticated', to_regclass('public.profiles'), 'id', 'SELECT')
)
select label, coalesce(ready, false) as ready from checks order by label;
