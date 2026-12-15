-- Read-only postflight. Run after migration 015. Expect every row to be true.
with targets as (
  select to_regclass('public.directory_campaign_batches') as batches,
    to_regclass('app_private.directory_batch_tasks') as tasks,
    to_regprocedure('public.my_directory_intakes(text)') as intakes
), api_roles(role_name) as (
  values ('anon'), ('authenticated'), ('service_role')
), write_rpcs(signature) as (
  values ('public.approve_directory_batch(uuid,uuid,uuid,integer,text,text,jsonb)'),
    ('public.cancel_directory_batch(uuid,uuid)')
), simulators(signature) as (
  values ('app_private.claim_directory_simulation(uuid,uuid,uuid)'),
    ('app_private.finish_directory_simulation(uuid,uuid,uuid)')
), checks(label, ready) as (
  select '01 both tables exist with RLS enabled', count(*) = 2
    from pg_class, targets where oid in (batches, tasks) and relkind = 'r' and relrowsecurity
  union all select '02 all seven expected indexes are valid', count(*) = 7
    from pg_index i join pg_class c on c.oid = i.indexrelid, targets
    where i.indrelid in (batches, tasks) and i.indisvalid and i.indisready and c.relname in (
      'directory_campaign_batches_pkey', 'directory_batches_owner_product_idx', 'directory_batches_owner_host_idx',
      'directory_batch_tasks_pkey', 'directory_batch_tasks_batch_id_intake_key_key',
      'directory_batch_tasks_batch_id_position_key', 'directory_batch_tasks_batch_id_request_id_key')
  union all select '03 only the owner-read policy was installed', count(*) = 1 and coalesce(bool_and(
    schemaname = 'public' and tablename = 'directory_campaign_batches' and policyname = 'directory_batch_owner_read'
    and cmd = 'SELECT' and roles = '{authenticated}' and qual like '%current_profile_id%'), false)
    from pg_policies where (schemaname, tablename) in (
      ('public','directory_campaign_batches'), ('app_private','directory_batch_tasks'))
  union all select '04 only authenticated can read batches and API roles cannot write either table', bool_and(
    has_table_privilege(role_name::name, batches, 'SELECT') = (role_name = 'authenticated')
    and has_any_column_privilege(role_name::name, batches, 'SELECT') = (role_name = 'authenticated')
    and not has_any_column_privilege(role_name::name, batches, 'INSERT, UPDATE, REFERENCES')
    and not has_table_privilege(role_name::name, batches, 'DELETE, TRUNCATE')
    and not has_any_column_privilege(role_name::name, tasks, 'SELECT, INSERT, UPDATE, REFERENCES')
    and not has_table_privilege(role_name::name, tasks, 'DELETE, TRUNCATE'))
    from api_roles cross join targets
  union all select '05 intake reads and approval writes have the expected callers', bool_and(
    intakes is not null and to_regprocedure(signature) is not null
    and has_function_privilege(role_name::name, intakes, 'EXECUTE') = (role_name = 'authenticated')
    and has_function_privilege(role_name::name, to_regprocedure(signature), 'EXECUTE') = (role_name = 'service_role'))
    from api_roles cross join write_rpcs cross join targets
  union all select '06 simulation functions exist and API roles cannot invoke them', bool_and(
    to_regprocedure(signature) is not null and not has_function_privilege(role_name::name, to_regprocedure(signature), 'EXECUTE'))
    from api_roles cross join simulators
)
select label, coalesce(ready, false) as ready from checks order by label;
