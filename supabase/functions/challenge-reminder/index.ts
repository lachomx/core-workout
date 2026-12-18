/* Daily challenge reminder (Web Push), called every hour by pg_cron (supabase/challenge-push.sql).
   For every user with an enabled 'push' row in cw_store it checks whether it is 18:00 in the user's time zone,
   derives the challenge state from the synced log with the same rules as the app (js/challenge-core.js)
   and sends one push per device, at most once a day. Expired subscriptions (404/410) are removed.
   Secrets (supabase secrets set …): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:…), CRON_SECRET. */
import webpush from 'npm:web-push@3.6.7';
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import '../../../js/challenge-core.js';

// deno-lint-ignore no-explicit-any
const C = (globalThis as any).ChallengeCore;
const env = (k: string) => Deno.env.get(k) ?? '';

function hourIn(tz: string) {
  return Number(new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', hourCycle: 'h23' }).format(new Date()));
}

Deno.serve(async (req) => {
  if (!env('CRON_SECRET') || req.headers.get('x-cron-secret') !== env('CRON_SECRET')) return new Response('forbidden', { status: 403 });
  webpush.setVapidDetails(env('VAPID_SUBJECT'), env('VAPID_PUBLIC_KEY'), env('VAPID_PRIVATE_KEY'));
  const sb = createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), { auth: { persistSession: false } });
  const force = new URL(req.url).searchParams.get('force') === '1';   // manual test: send now, ignore hour and "sent today"
  const test = new URL(req.url).searchParams.get('test') === '1';     // test message to every device, whatever the training state

  const { data: rows, error } = await sb.from('cw_store').select('user_id,value').eq('key', 'push');
  if (error) return new Response(error.message, { status: 500 });
  let sent = 0;
  for (const row of rows ?? []) {
    const v = row.value ?? {};
    if (!v.on || !(v.subs ?? []).length) continue;
    const tz = v.tz || 'Europe/Berlin';
    const today = C.dayKey(Date.now(), tz);
    if (!force && !test && (hourIn(tz) !== (v.hour ?? 18) || v.sent === today)) continue;

    const { data: d } = await sb.from('cw_store').select('key,value').eq('user_id', row.user_id).in('key', ['challenges', 'log', 'sessions', 'tomb']);
    const get = (k: string) => (d ?? []).find((x) => x.key === k)?.value ?? [];
    const tomb = new Set(get('tomb'));
    const list = get('challenges').filter((c: { id: number }) => !tomb.has('challenges:' + c.id));
    const act = C.activity(get('log'), get('sessions'), tz);
    const msg = test
      ? { title: 'Core Workout', body: v.lang === 'ko' ? '🔥 테스트 알림: 푸시가 작동해요!' : '🔥 Testnachricht: Push funktioniert!', tag: 'cw-test' }
      : C.reminder(list.map((ch: unknown) => ({ ch, st: C.state(ch, act, today) })), v.lang || 'de');

    const keep = [];
    for (const sub of v.subs) {
      if (!msg) { keep.push(sub); continue; }
      try { await webpush.sendNotification(sub, JSON.stringify(msg), { TTL: 6 * 3600 }); keep.push(sub); sent++; }
      catch (e) { const code = (e as { statusCode?: number }).statusCode; if (code !== 404 && code !== 410) keep.push(sub); }
    }
    await sb.from('cw_store').update({ value: { ...v, subs: keep, sent: test ? v.sent : today } }).eq('user_id', row.user_id).eq('key', 'push');
  }
  return Response.json({ sent });
});
