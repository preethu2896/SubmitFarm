-- Run as postgres after migration 013 and after setting up Supabase Cron for migration 012.
select cron.schedule(
  'submitfarm-close-weekly-votes',
  '* * * * *',
  'select app_private.close_weekly_launch_votes()'
);
