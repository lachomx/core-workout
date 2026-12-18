# Challenge-Erinnerung um 18 Uhr per Push

**Status (19.12.2026): eingerichtet** im Supabase-Projekt `karteikarten`:
Tabelle `cw_store` (`supabase/cw-store-setup.sql`), Secrets `VAPID_*` und `CRON_SECRET`, Funktion `challenge-reminder`
(veröffentlicht mit `--use-api`, nimmt `js/challenge-core.js` mit), stündlicher pg_cron-Job `cw-challenge-reminder`.
Der Public Key steht in `js/challenge.js`. Die Schritte unten sind nur nötig, um alles neu aufzusetzen.

Ohne diese Einrichtung kommt die Erinnerung nur, wenn die App um 18 Uhr offen ist
oder danach geöffnet wird. Mit ihr kommt sie auch bei geschlossener App.
Auf dem iPhone braucht es iOS 16.4+ und die App muss über „Zum Home-Bildschirm“ installiert sein.

Einmalig, im Projektordner auf dem Mac (Supabase CLI: `brew install supabase/tap/supabase`):

1. Schlüsselpaar erzeugen:
   ```bash
   npx web-push generate-vapid-keys
   ```
2. Den **Public Key** in `js/challenge.js` bei `PUSH_PUBLIC_KEY = '…'` eintragen.
3. Geheimnisse in Supabase speichern (Private Key nie ins Repo):
   ```bash
   supabase link --project-ref pjearscszkvvbxipgrkm
   supabase secrets set VAPID_PUBLIC_KEY=… VAPID_PRIVATE_KEY=… VAPID_SUBJECT=mailto:deine@adresse CRON_SECRET=$(openssl rand -hex 16)
   ```
4. Funktion veröffentlichen:
   ```bash
   supabase functions deploy challenge-reminder --no-verify-jwt
   ```
5. `supabase/challenge-push.sql` im SQL-Editor ausführen (vorher `<CRON_SECRET>` ersetzen).
6. In der App beim Cloud-Sync anmelden, Challenges öffnen, Erinnerung einschalten, Mitteilungen erlauben.

Testnachricht an alle angemeldeten Geräte (unabhängig vom Trainingsstand): `?test=1`. Echte Erinnerung sofort: `?force=1`.

Test ohne auf 18 Uhr zu warten:
```bash
curl -X POST 'https://pjearscszkvvbxipgrkm.supabase.co/functions/v1/challenge-reminder?force=1' -H 'x-cron-secret: <CRON_SECRET>'
```

Die App schreibt die Geräte-Anmeldung in `cw_store` (key `push`, value `{on, hour, tz, lang, subs, sent}`),
mit denselben Rechten wie der Sync. Die Funktion liest dort mit dem Service-Role-Key.
