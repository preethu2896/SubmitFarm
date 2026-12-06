-- Read-only post-apply checks. Run as the owner in the identified dev project.
select 'categories' as check_name, count(*)::text as result from public.categories
union all select 'products', count(*)::text from public.products
union all select 'profiles', count(*)::text from public.profiles
union all select 'private_identities', count(*)::text from app_private.identities
union all select 'staff_members', count(*)::text from app_private.staff_members
union all select 'test_helpers', count(*)::text from pg_proc where proname like '_b02_%'
union all select 'rls_enabled_tables', count(*)::text
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  where c.relrowsecurity and (
    (n.nspname = 'public' and c.relname in
      ('profiles', 'products', 'categories', 'product_categories', 'product_assets'))
    or (n.nspname = 'app_private' and c.relname in ('identities', 'staff_members'))
  )
union all select 'browser_can_provision_identity',
  has_function_privilege('authenticated', 'public.provision_profile(text,text,text)', 'EXECUTE')::text
union all select 'browser_can_change_test_count',
  has_column_privilege('authenticated', 'public.products', 'completed_test_count', 'UPDATE')::text
union all select 'postgres_version', current_setting('server_version');
