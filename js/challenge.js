/* ===== Challenges (view 'ch-home', sheet 'chnew', flames in the calendar, 18:00 reminder) =====
   Rules and state: js/challenge-core.js (pure, tested in tests/challenge.test.js).
   Data: cw_challenges [{id, date, days, areas, start, c}] (synced; c = colour slot),
         cw_chremind {on, local} (local only; local = day key of the last reminder shown by this device).
   Push while the app is closed: sw.js + Supabase function supabase/functions/challenge-reminder (see supabase/challenge-push.md).
   Without that setup the reminder comes when the app is open at 18:00 or opened later that evening. */

const CH = ChallengeCore;
/* Web Push public key (VAPID, public by design; the private key is a Supabase secret). Empty = only the in-app reminder. Setup: supabase/challenge-push.md */
const PUSH_PUBLIC_KEY = 'BJtwOdDUXkgsiQnYvNyfrC6y7M_LqRegI8XO8lAcKENuA_ar90sUb_4KqKaS9G4txIiTW3jySG61ebEMnk92XsY';
const REMIND_HOUR = 18;
const CH_COLORS = ['#c8642b', '#a33440', '#3f6f5a', '#8a6a2f'];

const challenges = () => Store.get('challenges', []);
const chRemind = () => Object.assign({ on: true, local: '' }, Store.get('chremind', {}));
const chTz = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone; } catch (e) { return undefined; } };
const chToday = () => CH.dayKey(Date.now(), chTz());
const chLabel = ch => CH.label(ch, I18N.lang);
const chColor = ch => CH_COLORS[(ch.c || 0) % CH_COLORS.length];
const chDate = k => new Date(k + 'T12:00:00').toLocaleDateString(I18N.lang === 'ko' ? 'ko-KR' : 'de-DE', { day: 'numeric', month: 'short' });

/* state of every challenge (newest first), computed from the log on every render */
function chStates() {
  const act = CH.activity(Store.get('log', []), Store.get('sessions', []), chTz()), today = chToday();
  return challenges().map(ch => ({ ch, st: CH.state(ch, act, today) }));
}

IC.flame = (c, s, ghost) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" class="flame${ghost ? ' fl-ghost' : ''}" aria-hidden="true">
  <path d="M12.6 1.8c.5 3.3 4.9 5.6 4.9 11.1a5.5 5.5 0 01-11 .3c0-2.6 1.3-4.3 2.6-5.4 0 1.7.7 2.8 1.7 3.3-.4-3.4.2-6.6 1.8-9.3z" fill="${ghost ? 'none' : c}" stroke="${ghost ? '#b3b3b8' : c}" stroke-width="${ghost ? 1.6 : 1}" stroke-linejoin="round"/>
  ${ghost ? '' : '<path d="M12.3 12.2c.3 1.7 2.4 2.6 2.4 4.9a2.7 2.7 0 01-5.4.2c0-1.3.6-2.2 1.3-2.8.1.7.4 1.2.8 1.4-.2-1.4.2-2.6.9-3.7z" fill="#ffd166"/>'}</svg>`;

/* ---------- hub card ---------- */
function chCard() {
  const run = chStates().filter(x => x.st.status === 'active' && x.st.count).sort((a, b) => b.st.count - a.st.count)[0];
  const sub = run ? t('chCardRun', { name: CH.areasLabel(run.ch, I18N.lang), n: run.st.count, d: run.ch.days }) : t('chCardSub');
  return `<button class="custom-card ch-card-hub" data-act="ch-open">
      <span class="custom-ic">${IC.flame(CH_COLORS[0], 30)}</span>
      <span class="lv-info"><b>${t('chTitle')}</b><span>${esc(sub)}</span></span>
      <span class="lv-go">${IC.chev}</span></button>`;
}
const _hubView = KVIEWS.hub;
KVIEWS.hub = function () {
  _hubView();
  const anchor = $('.hub-more');
  if (anchor) anchor.insertAdjacentHTML('beforeend', chCard());
};

/* ---------- challenge page ---------- */
function chBlock({ ch, st }) {
  const col = chColor(ch), pct = Math.round(st.count / ch.days * 100);
  let line;
  if (st.status === 'completed') line = `<span class="ch-ok">${t('chDoneOn', { d: chDate(st.completed) })}</span>`;
  else if (!st.count && st.lastReset) line = `<span class="ch-warn">${t('chLost', { d: chDate(st.lastReset.day), n: st.lastReset.lost })}</span>`;
  else if (!st.count) line = `<span>${st.doneToday ? t('chToday') : t('chWaiting')}</span>`;
  else if (st.doneToday) line = `<span class="ch-ok">✓ ${t('chToday')}</span>`;
  else if (st.danger) line = `<span class="ch-warn">${t('chDanger')}</span>`;
  else line = `<span>${t('chOpen')}</span>`;
  // last up to 10 days of the series as a strip of flames
  const strip = [];
  if (st.count) for (let i = 9; i >= 0; i--) {
    const d = CH.addDays(st.completed || chToday(), -i);
    if (st.runStart && d < st.runStart) continue;
    strip.push(st.fire.includes(d) ? IC.flame(col, 18) : st.jokers.includes(d) ? IC.flame(col, 18, true) : '<i class="ch-gap"></i>');
  }
  return `<div class="ch-box ${st.status}" style="--c:${col}">
    <div class="ch-head">${IC.flame(col, 26)}<b>${esc(chLabel(ch))}</b>
      <button class="del-saved" data-act="ch-del" data-id="${ch.id}" aria-label="delete">${IC.trash}</button></div>
    <div class="ch-bar"><i style="width:${pct}%"></i></div>
    <div class="ch-meta"><b>${st.status === 'completed' ? t('chDone') : t('chProgress', { n: st.count, d: ch.days })}</b>
      ${st.status === 'active' ? `<em class="${st.jokerLeft ? '' : 'used'}">${st.jokerLeft ? t('chJoker') : t('chJokerUsed')}</em>` : ''}</div>
    ${strip.length ? `<div class="ch-strip">${strip.join('')}</div>` : ''}
    <p class="ch-line">${line}</p>
  </div>`;
}
function chRemindHint() {
  if (!('Notification' in window) || !('serviceWorker' in navigator)) return t('chRemindNo');
  if (Notification.permission === 'denied') return t('chRemindOff');
  if (PUSH_PUBLIC_KEY && 'PushManager' in window) return Sync.user() ? t('chRemindPush') : t('chRemindLocal') + ' ' + t('chRemindLogin');
  return t('chRemindLocal');
}
function renderChallenges() {
  const list = chStates().sort((a, b) => (a.st.status === 'completed') - (b.st.status === 'completed') || b.ch.id - a.ch.id);
  const r = chRemind();
  $('#app').innerHTML = `${kTop(t('chTitle'))}
  <main class="home ch-page">
    <p class="home-sub ch-intro">${t('chIntro')}</p>
    <div class="ch-list">${list.map(chBlock).join('') || `<p class="saved-empty">${t('chEmpty')}</p>`}</div>
    <button class="custom-card" data-act="ch-new">
      <span class="custom-ic">${IC.plus}</span>
      <span class="lv-info"><b>${t('chNew')}</b><span>${t('chNewSub')}</span></span>
      <span class="lv-go">${IC.chev}</span></button>
    <div class="pad ch-settings">
      <div class="toggles"><label class="toggle-row"><span>${t('chRemind')}</span><input type="checkbox" data-chremind="on" ${r.on ? 'checked' : ''}><i></i></label></div>
      ${r.on ? `<p class="muted">${chRemindHint()}</p>` : ''}
      <h4 class="label-blue mt">${t('chRules')}</h4>
      <ul class="tips"><li>${t('chRule1')}</li><li>${t('chRule2')}</li><li>${t('chRule3')}</li></ul>
    </div>
    <div class="home-spacer"></div>
  </main>`;
}
KVIEWS['ch-home'] = renderChallenges;

/* ---------- new challenge sheet ---------- */
SHEETS.chnew = sh => {
  const len = CH.LENGTHS.map(n => `<button class="tchip ${sh.days === n ? 'on' : ''}" data-act="ch-len" data-v="${n}">${t('chDays', { n })}</button>`).join('');
  const areas = CH.AREAS.map(a => `<button class="tchip ${sh.areas.includes(a) ? 'on' : ''}" data-act="ch-area" data-v="${a}">${sh.areas.includes(a) ? IC.check : ''}${esc(CH.AREA_NAMES[I18N.lang === 'ko' ? 'ko' : 'de'][a])}</button>`).join('');
  const preview = sh.areas.length ? chLabel({ days: sh.days, areas: CH.AREAS.filter(a => sh.areas.includes(a)) }) : '';
  return `<div class="grabber"></div><div class="sheet-head"><h3>${t('chNew')}</h3></div>
    <div class="sheet-scroll">
      <h4 class="label-blue mt">${t('chLen')}</h4><div class="tchips">${len}</div>
      <h4 class="label-blue mt">${t('chAreas')}</h4><div class="tchips">${areas}</div>
      <p class="muted">${t('chAreasHint')}</p>
      ${preview ? `<p class="ch-preview">${IC.flame(CH_COLORS[0], 22)} ${esc(preview)}</p>` : ''}
    </div>
    <div class="sheet-foot"><button class="primary block" data-act="ch-create" ${sh.areas.length ? '' : 'disabled'}>${t('chStart')}</button></div>`;
};

function chCreate() {
  const sh = S.sheet;
  if (!sh.areas.length) { toast(t('chPickArea')); return; }
  const all = challenges(), live = chStates().filter(x => x.st.status === 'active').map(x => x.ch.c || 0);
  const c = [0, 1, 2, 3].find(i => !live.includes(i)) ?? all.length % CH_COLORS.length;
  const now = Date.now();
  all.unshift({ id: now, date: now, days: sh.days, areas: CH.AREAS.filter(a => sh.areas.includes(a)), start: chToday(), c });
  Store.set('challenges', all);
  closeSheet(); toast(t('chStarted')); render();
  if (chRemind().on) chAskPermission();
}

Object.assign(ACT, {
  'ch-open': () => go('ch-home'),
  'ch-new': () => openSheet({ type: 'chnew', days: 30, areas: [] }),
  'ch-len': el => { S.sheet.days = +el.dataset.v; renderSheet(false); },
  'ch-area': el => { const a = S.sheet.areas, v = el.dataset.v; S.sheet.areas = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; renderSheet(false); },
  'ch-create': chCreate,
  'ch-del': el => {
    if (!confirm(t('chDelQ'))) return;
    const id = el.dataset.id;
    Store.set('challenges', challenges().filter(c => String(c.id) !== id));
    Store.set('tomb', [...Store.get('tomb', []), 'challenges:' + id].slice(-2000));
    render();
  }
});
document.addEventListener('change', ev => {
  if (ev.target.dataset.chremind !== 'on') return;
  const r = chRemind(); r.on = ev.target.checked; Store.set('chremind', r);
  if (r.on) chAskPermission(); else chPushSave(false);
  render();
});

/* ---------- calendar: flames on the days of the current series ---------- */
function calMarks() {
  const by = {};
  chStates().forEach(({ ch, st }) => {
    st.fire.forEach(d => (by[d] = by[d] || []).push(IC.flame(chColor(ch), 13)));
    st.jokers.forEach(d => (by[d] = by[d] || []).push(IC.flame(chColor(ch), 13, true)));
  });
  return by;
}
function calLegendCh() {
  const list = chStates().filter(x => x.st.count);
  if (!list.length) return '';
  return `<div class="cal-leg ch-leg">${list.map(({ ch, st }) => `<span>${IC.flame(chColor(ch), 14)}${esc(chLabel(ch))} · ${st.count}/${ch.days}</span>`).join('')}
    ${list.some(x => x.st.jokers.length) ? `<span>${IC.flame('#999', 14, true)}${t('chJokerLeg')}</span>` : ''}</div>`;
}

/* ---------- reminder ---------- */
function chReminderMsg() {
  const list = chStates();
  return list.length ? CH.reminder(list, I18N.lang) : null;
}
let swReg = null;
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').then(r => { swReg = r; }).catch(() => { });
}
/* start without network: the first visit loads its files before the service worker is there, so the page stores them itself (sw.js keeps them fresh later) */
async function saveOffline() {
  if (!('caches' in window) || !('serviceWorker' in navigator) || Store.get('offline', 0)) return;
  const loaded = performance.getEntriesByType('resource').map(e => e.name).filter(u => u.startsWith(location.origin) && !/\.(mp4|txt)/.test(u));
  const c = await caches.open('cw-app');
  await Promise.all([...new Set(['./', 'index.html', 'finger/index.html', ...loaded].map(u => new URL(u, location.href).href))].map(async u => {
    const r = await fetch(u), x = new URL(u); if (!r.ok) throw new Error(u);
    await c.put(x.origin + x.pathname, r);
  }));
  Store.set('offline', 1);
}
window.addEventListener('load', () => setTimeout(() => saveOffline().catch(() => { }), 1000));   // failed: tried again at the next start
async function chShow(msg) {
  try {
    const reg = swReg || (navigator.serviceWorker && await navigator.serviceWorker.ready);
    if (reg) { await reg.showNotification(msg.title, { body: msg.body, tag: msg.tag, icon: 'icon.svg', badge: 'icon.svg' }); return; }
  } catch (e) { }
  try { new Notification(msg.title, { body: msg.body, tag: msg.tag, icon: 'icon.svg' }); } catch (e) { toast(msg.body); }
}
/* in-app reminder: once a day, from 18:00, while the app is open */
function chLocalCheck() {
  const r = chRemind();
  if (!r.on || !challenges().length || new Date().getHours() < REMIND_HOUR) return;
  const today = chToday();
  if (r.local === today) return;
  const msg = chReminderMsg();
  r.local = today; Store.set('chremind', r);
  if (!msg) return;
  if ('Notification' in window && Notification.permission === 'granted') chShow(msg);
  else toast(msg.body);
}
async function chAskPermission() {
  if (!('Notification' in window)) return;
  try { if (Notification.permission === 'default') await Notification.requestPermission(); } catch (e) { }
  if (Notification.permission === 'granted') chPushSave(true);
  if (S.view === 'ch-home' && !S.sheet) render();
}

/* server push: store this device's subscription in cw_store (key 'push'), read by the 18:00 function */
const b64ToBytes = s => { const p = '='.repeat((4 - s.length % 4) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, c => c.charCodeAt(0)); };
async function chPushSave(on) {
  if (!PUSH_PUBLIC_KEY || !('PushManager' in window) || !Sync.user()) return;
  try {
    const reg = swReg || await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (on && !sub && Notification.permission === 'granted') sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToBytes(PUSH_PUBLIC_KEY) });
    const c = await Sync.client();
    const { data } = await c.from('cw_store').select('value').eq('key', 'push').maybeSingle();
    const prev = (data && data.value) || {};
    const subs = (prev.subs || []).filter(x => !sub || x.endpoint !== sub.endpoint);
    if (sub) subs.push(sub.toJSON());
    const value = Object.assign({}, prev, { on: !!on, hour: REMIND_HOUR, tz: chTz(), lang: I18N.lang, subs: subs.slice(-10) });
    await c.from('cw_store').upsert({ key: 'push', value, updated_at: new Date().toISOString() }, { onConflict: 'user_id,key' });
  } catch (e) { /* stays with the in-app reminder */ }
}

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') chLocalCheck(); });
document.addEventListener('cw-synced', chLocalCheck);
document.addEventListener('cw-login', () => { const r = chRemind(); if (r.on && 'Notification' in window && Notification.permission === 'granted') chPushSave(true); });
setInterval(chLocalCheck, 60 * 1000);
setTimeout(chLocalCheck, 5000);   // after the first cloud sync, so a training on another device already counts
