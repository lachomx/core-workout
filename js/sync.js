/* ===== Cloud sync (Supabase, same project and login as the Karteikarten app) =====
   Table public.cw_store: one row per user and key (sessions, log, msettings, challenges, tomb; 'push' is written by challenge.js). Setup: supabase-setup.sql.
   Merge: lists are joined by id (sessions: id, log: date); deleted entries are kept as tombstones in cw_tomb,
   so a delete on one device also deletes on the other. msettings: per machine, the newer write wins (field _t).
   Without a login the app stays fully offline. */
const Sync = (function () {
  const URL_ = 'https://pjearscszkvvbxipgrkm.supabase.co';
  const KEY = 'sb_publishable_KcXfeuzOgTd4HpSuHsF5EA_QgDJMV8H';
  const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm';
  const AUTH = 'cw-auth';
  const KEYS = ['sessions', 'log', 'msettings', 'challenges', 'tomb'];
  let client = null, user = null, timer = null, busy = false, applying = false;
  const st = { state: 'off', last: Store.get('synced', 0), error: '' };

  async function sb() {
    if (client) return client;
    const { createClient } = await import(LIB);
    client = createClient(URL_, KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: AUTH } });
    return client;
  }
  function refresh() { if (S.sheet && S.sheet.type === 'settings') renderSheet(false); }
  function set(p) { Object.assign(st, p); refresh(); }

  /* ---------- merge ---------- */
  function mergeList(key, a, b, tomb) {
    const idf = key === 'log' ? (e => String(e.date)) : (e => String(e.id));
    const map = new Map();
    [...(b || []), ...(a || [])].forEach(e => { if (e && !tomb.has(key + ':' + idf(e))) map.set(idf(e), e); });
    return [...map.values()].sort((x, y) => (y.date || 0) - (x.date || 0));
  }
  function mergeObj(a, b) {
    const out = Object.assign({}, b);
    for (const k in a) if (!out[k] || (a[k]._t || 0) >= (out[k]._t || 0)) out[k] = a[k];
    return out;
  }

  async function run() {
    if (!user) return;
    if (busy) { schedule(1500); return; }
    busy = true; set({ state: 'busy', error: '' });
    try {
      const c = await sb();
      const { data, error } = await c.from('cw_store').select('key,value').in('key', KEYS);
      if (error) throw error;
      const remote = Object.fromEntries((data || []).map(r => [r.key, r.value]));
      const tombArr = [...new Set([...(Store.get('tomb', [])), ...(remote.tomb || [])])].slice(-4000);
      const tomb = new Set(tombArr);
      const merged = {
        tomb: tombArr,
        sessions: mergeList('sessions', Store.get('sessions', []), remote.sessions, tomb),
        log: mergeList('log', Store.get('log', []), remote.log, tomb),
        challenges: mergeList('challenges', Store.get('challenges', []), remote.challenges, tomb),
        msettings: mergeObj(Store.get('msettings', {}), remote.msettings || {})
      };
      applying = true;
      KEYS.forEach(k => Store.set(k, merged[k]));
      applying = false;
      const rows = KEYS.map(k => ({ key: k, value: merged[k], updated_at: new Date().toISOString() }));
      const up = await c.from('cw_store').upsert(rows, { onConflict: 'user_id,key' });
      if (up.error) throw up.error;
      const now = Date.now(); Store.set('synced', now);
      set({ state: 'ok', last: now });
      if (['hub', 'k-stats', 'cal', 'ch-home'].includes(S.view) && !S.sheet) render();
      document.dispatchEvent(new Event('cw-synced'));
    } catch (e) {
      applying = false;
      const msg = String((e && e.message) || e);
      set({ state: 'error', error: /cw_store/.test(msg) ? t('syncNoTable') : msg });
    } finally { busy = false; }
  }
  function schedule(ms) { clearTimeout(timer); timer = setTimeout(run, ms); }

  // every local change of a synced key triggers an upload a few seconds later
  const origSet = Store.set;
  Store.set = function (k, v) {
    origSet.call(Store, k, v);
    if (user && !applying && KEYS.includes(k)) schedule(3000);
  };

  async function init() {
    if (!localStorage.getItem(AUTH)) return;
    try {
      const c = await sb();
      const { data } = await c.auth.getSession();
      user = data.session ? data.session.user : null;
      set({ state: user ? 'ok' : 'off' });
      if (user) { schedule(300); document.dispatchEvent(new Event('cw-login')); }
    } catch (e) { set({ state: 'error', error: t('syncOffline') }); }
  }
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && user) schedule(500); });
  window.addEventListener('online', () => { if (user) schedule(500); });

  return {
    init, now: () => schedule(0),
    client: sb, user: () => user,
    async signIn(email, pw, create) {
      const c = await sb();
      const res = create ? await c.auth.signUp({ email, password: pw }) : await c.auth.signInWithPassword({ email, password: pw });
      if (res.error) throw res.error;
      user = res.data.user || (res.data.session && res.data.session.user);
      if (create && !res.data.session) { user = null; set({ state: 'off', error: t('syncConfirm') }); return; }
      set({ state: 'ok', error: '' }); schedule(0);
      document.dispatchEvent(new Event('cw-login'));
    },
    async signOut() { try { const c = await sb(); await c.auth.signOut(); } catch (e) { } user = null; set({ state: 'off', error: '' }); },
    status: () => Object.assign({ email: user && user.email }, st),
    block() {
      const s = this.status(), loc = I18N.lang === 'ko' ? 'ko-KR' : 'de-DE';
      const last = s.last ? new Date(s.last).toLocaleString(loc, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '–';
      if (s.email) return `<h4 class="label-blue mt">${t('syncTitle')}</h4>
        <p class="sync-st"><b>${esc(s.email)}</b><br>${s.state === 'busy' ? t('syncBusy') : s.state === 'error' ? `<span class="err">${esc(s.error)}</span>` : t('syncLast', { d: last })}</p>
        <div class="sync-btns"><button class="ghost" data-act="sync-now">${t('syncNow')}</button><button class="ghost" data-act="sync-out">${t('syncOut')}</button></div>`;
      return `<h4 class="label-blue mt">${t('syncTitle')}</h4><p class="muted">${t('syncSub')}</p>
        <input class="text-in" type="email" autocomplete="username" data-sync="email" placeholder="${t('syncEmail')}">
        <input class="text-in" type="password" autocomplete="current-password" data-sync="pw" placeholder="${t('syncPw')}">
        ${s.error ? `<p class="err">${esc(s.error)}</p>` : ''}
        <div class="sync-btns"><button class="ghost" data-act="sync-in">${t('syncIn')}</button><button class="ghost" data-act="sync-new">${t('syncNew')}</button></div>`;
    }
  };
})();

async function syncLogin(create) {
  const e = $('input[data-sync="email"]'), p = $('input[data-sync="pw"]');
  if (!e || !e.value || !p || !p.value) { toast(t('syncMissing')); return; }
  try { await Sync.signIn(e.value.trim(), p.value, create); toast(t('syncOn')); }
  catch (err) { Sync.status(); toast(String(err.message || err)); }
}
Object.assign(ACT, {
  'sync-in': () => syncLogin(false),
  'sync-new': () => syncLogin(true),
  'sync-now': () => Sync.now(),
  'sync-out': () => { if (confirm(t('syncOutQ'))) Sync.signOut(); }
});
/* settings sheet: sync block above the version line */
const _settingsSheet = SHEETS.settings;
SHEETS.settings = sh => _settingsSheet(sh).replace('<p class="muted app-version">', Sync.block() + '<p class="muted app-version">');
Sync.init();
