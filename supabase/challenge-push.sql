-- Calls the challenge-reminder function every full hour; the function itself sends only where it is 18:00 locally.
-- Replace <CRON_SECRET> with the same value you set via: supabase secrets set CRON_SECRET=...
create extension if not exists pg_cron;
create extension if not exists pg_net;

select cron.unschedule('cw-challenge-reminder') where exists (select 1 from cron.job where jobname = 'cw-challenge-reminder');
select cron.schedule(
  'cw-challenge-reminder',
  '0 * * * *',
  $$ select net.http_post(
       url     := 'https://pjearscszkvvbxipgrkm.supabase.co/functions/v1/challenge-reminder',
       headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', '<CRON_SECRET>'),
       body    := '{}'::jsonb
     ) $$
);
