-- Run as postgres after migration 012. Supabase Cron executes inside PostgreSQL.
begin;
create extension if not exists pg_cron with schema pg_catalog;
grant usage on schema cron to postgres;
grant all privileges on all tables in schema cron to postgres;
select cron.schedule(
  'submitfarm-activate-free-launches',
  '* * * * *',
  'select * from app_private.activate_scheduled_free_launches()'
);
commit;
