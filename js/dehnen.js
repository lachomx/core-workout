/* ===== Section "Dehnen" (stretching program) =====
   Built from recherche/dehnen/programm-entwurf.md (rule IDs R… from recherche/dehnen/regeln-dehnen.md).
   10 weeks build-up, then upkeep. Sessions run in the normal Player (exercises with cat 'flex').
   Session n of the week: even → PNF instead of static (R10/R11); odd → plus nerve sliders (R17–R19)
   and, if switched on, the two unsupported blocks D (active hold) and E (rock back).
   Gym block C is a card with a "done" button (rep-based, not for the timed player).
   Data: cw_dehnen {start, extra, tests:[{date, aL, aR, pL, pR, slump}]} – local only, nothing personal in the code.
   Log entries (cw_log, synced): kind 'dehnen' (player session, leg = stretch seconds per leg) and 'dehnkraft' (gym day). */

const DEHN_WEEKS = 10;
const DEHN_GOAL = { stretch: 5, gym: 2, legMin: 10, upkeep: 3 };
const DAY = 864e5;

const dState = () => Object.assign({ start: null, extra: true, tests: [] }, Store.get('dehnen', {}));
const dSave = s => Store.set('dehnen', s);

/* program week (1-based) and the time window of the current week */
function dWeek(s) {
  if (!s.start) return null;
  const n = Math.floor((Date.now() - s.start) / (7 * DAY));
  return { n: n + 1, from: s.start + n * 7 * DAY, to: s.start + (n + 1) * 7 * DAY, upkeep: n + 1 > DEHN_WEEKS };
}
function dWeekLog(w) {
  const log = Store.get('log', []).filter(e => e.date >= w.from && e.date < w.to);
  const st = log.filter(e => e.kind === 'dehnen' && !e.partial);
  return { stretch: st.length, gym: log.filter(e => e.kind === 'dehnkraft').length, leg: st.reduce((a, e) => a + (e.leg || 0), 0) };
}

/* exercise list of the next session */
function dSession(s, w, wl) {
  const n = wl.stretch + 1, odd = n % 2 === 1, items = [];
  const add = (id, amt, rest) => items.push({ uid: newUid(), id, amt, rest });
  let leg = 0;
  if (odd) { for (let r = 0; r < 4; r++) { add('hs_strap:L', 30, 10); add('hs_strap:R', 30, 10); } leg = 120; }
  else { for (let r = 0; r < 4; r++) { add('hs_pnf:L', 40, 10); add('hs_pnf:R', 40, 10); } leg = 140; }   // ~35 s stretch per round after the 5 s push
  if (odd) {
    [20, 30, 40].forEach(sec => { add('nerve_slider:L', sec, 10); add('nerve_slider:R', sec, 10); });
    if (s.extra) { add('active_hold:L', 40, 10); add('active_hold:R', 40, 15); add('quad_rockback', 30, 15); add('quad_rockback', 30, 0); }
  }
  items[items.length - 1].rest = 0;
  return { items, leg, pnf: !odd, sliders: odd };
}

/* eccentric progression (R15/R16, Marusic 2020) */
const dNordic = wk => wk <= 1 ? '2 × 5' : wk === 2 ? '2 × 6' : wk === 3 ? '3 × 6' : '3 × 8';

/* hub card */
function dehnCard() {
  const s = dState(), w = dWeek(s);
  const sub = !w ? t('dCardNew') : w.upkeep ? t('dCardUpkeep') : t('dCardWeek', { n: w.n, of: DEHN_WEEKS });
  return `<button class="custom-card dehn-card" data-act="d-open">
      <span class="custom-ic">${figureSVG('hs_strap', { thumb: true })}</span>
      <span class="lv-info"><b>${t('dTitle')}</b><span>${sub}</span></span>
      <span class="lv-go">${IC.chev}</span></button>`;
}

function dBar(v, goal) { return `<span class="dbar"><i style="width:${Math.min(100, Math.round(v / goal * 100))}%"></i></span>`; }

function renderDehnen() {
  const s = dState(), w = dWeek(s);
  const top = `<header class="topbar"><button class="icon-btn" data-act="back" aria-label="back">${IC.back}</button><h1>${t('dTitle')}</h1>
    <button class="icon-btn" data-act="d-info" aria-label="info"><span class="dinfo-btn">i</span></button></header>`;
  if (!w) {
    $('#app').innerHTML = `${top}<main class="home pad dehn">
      <section class="hero"><h2>${t('dStartH')}</h2><p class="home-sub">${t('dStartSub')}</p></section>
      <div class="dbox">${['dB_A', 'dB_B', 'dB_C', 'dB_DE', 'dB_T'].map(k => `<p>${t(k)}</p>`).join('')}</div>
      <button class="secondary block mt" data-act="d-sitz">${t('dSitzBtn')}</button>
      <p class="muted">${t('dSafety')}</p>
      <button class="primary block" data-act="d-begin">${t('dStartBtn')}</button>
      <div class="home-spacer"></div></main>`;
    return;
  }
  const wl = dWeekLog(w), ses = dSession(s, w, wl);
  const goal = w.upkeep ? DEHN_GOAL.upkeep : DEHN_GOAL.stretch;
  const total = ses.items.reduce((a, i) => a + i.amt + i.rest, 0);
  const names = [...new Set(ses.items.map(i => i.id.split(':')[0]))];
  const rows = names.map(id => `<button class="lib-row" data-act="ex-info" data-id="${id}"><div class="thumb xs">${figureSVG(id, { thumb: true })}</div>
      <div class="lib-info"><b>${esc(EX_MAP[id][I18N.lang].n)}</b><span>${t('dUse_' + id)}</span></div></button>`).join('');
  const lastTest = s.tests[0], testDue = !lastTest ? w.n >= 1 : Date.now() - lastTest.date >= 28 * DAY;
  const tests = s.tests.length ? s.tests.map((x, i) => {
    const b = s.tests[s.tests.length - 1], d = (v, v0) => (i < s.tests.length - 1 && v != null && v0 != null) ? ` <em>${v - v0 >= 0 ? '+' : ''}${v - v0}°</em>` : '';
    return `<div class="cal-entry"><div><b>${new Date(x.date).toLocaleDateString(I18N.lang === 'ko' ? 'ko-KR' : 'de-DE', { day: 'numeric', month: 'short', year: 'numeric' })}</b>
      <span>${t('dAct')} L ${x.aL ?? '–'}°${d(x.aL, b.aL)} · R ${x.aR ?? '–'}°${d(x.aR, b.aR)}</span>
      <span>${t('dPas')} L ${x.pL ?? '–'}°${d(x.pL, b.pL)} · R ${x.pR ?? '–'}°${d(x.pR, b.pR)}${x.slump ? ' · Slump ' + t(x.slump === 'pos' ? 'dPos' : 'dNeg') : ''}</span></div>
      <button class="link" data-act="d-test-del" data-i="${i}">${IC.x}</button></div>`;
  }).join('') : `<p class="muted">${t('dNoTests')}</p>`;
  $('#app').innerHTML = `${top}<main class="home pad dehn">
    <section class="hero"><h2>${w.upkeep ? t('dUpkeepH') : t('dWeekH', { n: w.n, of: DEHN_WEEKS })}</h2>
      <p class="home-sub">${w.upkeep ? t('dUpkeepSub') : t('dWeekSub')}</p></section>
    <div class="dweeks">${Array.from({ length: DEHN_WEEKS }, (_, i) => `<i class="${i + 1 < w.n ? 'past' : i + 1 === w.n ? 'now' : ''}"></i>`).join('')}</div>
    <div class="dstats">
      <div><b>${wl.stretch}/${goal}</b><span>${t('dUnits')}</span>${dBar(wl.stretch, goal)}</div>
      <div><b>${(wl.leg / 60).toFixed(1).replace('.', I18N.lang === 'ko' ? '.' : ',')}/${DEHN_GOAL.legMin}</b><span>${t('dLegMin')}</span>${dBar(wl.leg / 60, DEHN_GOAL.legMin)}</div>
      <div><b>${wl.gym}/${DEHN_GOAL.gym}</b><span>${t('dGym')}</span>${dBar(wl.gym, DEHN_GOAL.gym)}</div>
    </div>
    <h4 class="label-blue mt">${t('dToday', { n: wl.stretch + 1 })}</h4>
    <p class="muted">${t(ses.pnf ? 'dTodayPnf' : 'dTodayStatic')}${ses.sliders ? ' ' + t('dTodaySl') : ''} · ${t('dApprox', { m: Math.round(total / 60) })}</p>
    <div class="lib-list">${rows}</div>
    <button class="primary block mt" data-act="d-go">${t('dGo')}</button>
    <p class="muted dsafe">${t('dSafety')}</p>
    <button class="secondary block mt" data-act="d-sitz">${t('dSitzBtn')}</button>

    <h4 class="label-blue mt">${t('dGymH')}</h4>
    <div class="dbox">
      <p><b>${t('dRdl')}</b> · 3 × 8 · ${t('dSlow')}</p>
      <p><b>${t('dNordic')}</b> · ${dNordic(Math.min(w.n, DEHN_WEEKS))}</p>
      <p class="muted">${t('dGymNote')}</p>
      <button class="secondary block" data-act="d-gym">${t('dGymDone')}</button>
    </div>

    <h4 class="label-blue mt">${t('dTestH')}</h4>
    ${testDue ? `<p class="dhint">${t('dTestDue')}</p>` : ''}
    <div class="dtests">${tests}</div>
    <button class="secondary block" data-act="d-test">${t('dTestAdd')}</button>
    <p class="muted">${t('dTestNote')}</p>

    <label class="toggle-row"><span>${t('dExtra')}</span><input type="checkbox" data-dset="extra" ${s.extra ? 'checked' : ''}><i></i></label>
    <button class="link dreset" data-act="d-reset">${t('dReset')}</button>
    <div class="home-spacer"></div></main>`;
}

SHEETS.dtest = () => {
  const f = (k, ph) => `<label class="dfield"><span>${t(k)}</span><input type="number" inputmode="numeric" min="0" max="180" data-dt="${k}" placeholder="${ph}"></label>`;
  return `<div class="grabber"></div><div class="sheet-head"><h3>${t('dTestH')}</h3></div>
    <div class="sheet-scroll"><p class="muted">${t('dTestHow')}</p>
      <div class="dgrid">${f('dAL', '°')}${f('dAR', '°')}${f('dPL', '°')}${f('dPR', '°')}</div>
      <div class="dseg"><span>Slump</span><button data-act="d-slump" data-v="pos">${t('dPos')}</button><button data-act="d-slump" data-v="neg">${t('dNeg')}</button></div></div>
    <div class="sheet-foot"><button class="primary block" data-act="d-test-save">${t('save')}</button></div>`;
};

SHEETS.dinfo = () => `<div class="grabber"></div><div class="sheet-head"><h3>${t('dInfoH')}</h3></div>
  <div class="sheet-scroll dinfo">${t('dInfo').split('\n').map(l => `<p>${l}</p>`).join('')}</div>
  <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;

SHEETS.dsitz = () => `<div class="grabber"></div><div class="sheet-head"><h3>${t('dSitzH')}</h3></div>
  <div class="sheet-scroll dinfo">${t('dSitz').split('\n').map(l => `<p>${l}</p>`).join('')}</div>
  <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;

Object.assign(ACT, {
  'd-sitz': () => openSheet({ type: 'dsitz' }),
  'd-open': () => go('d-home'),
  'd-info': () => openSheet({ type: 'dinfo' }),
  'd-begin': () => { const s = dState(); s.start = Date.now(); dSave(s); render(); },
  'd-reset': () => { if (!confirm(t('dResetQ'))) return; const s = dState(); s.start = null; dSave(s); render(); },
  'd-go': () => {
    const s = dState(), w = dWeek(s); if (!w) return;
    const ses = dSession(s, w, dWeekLog(w));
    S._dPrev = S.routine;   // the Bauch routine comes back after the stretching session
    S.routine = { items: ses.items, level: 'd', kind: 'dehnen', legSec: ses.leg, name: { de: t('dTitle'), ko: STR.ko.dTitle }, onExit: dAfterPlayer };
    Player.start();
  },
  'd-gym': () => {
    const log = Store.get('log', []);
    log.unshift({ date: Date.now(), sec: 0, done: 2, n: 2, level: 'd', kind: 'dehnkraft', name: t('dGymLog') });
    Store.set('log', log.slice(0, 1000));
    toast(t('dGymSaved')); render();
  },
  'd-test': () => { S.dtest = { slump: null }; openSheet({ type: 'dtest' }); },
  'd-slump': el => { S.dtest.slump = el.dataset.v; el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el)); },
  'd-test-save': () => {
    const v = k => { const el = $(`[data-dt="${k}"]`); const x = el && parseInt(el.value, 10); return isFinite(x) ? x : null; };
    const x = { date: Date.now(), aL: v('dAL'), aR: v('dAR'), pL: v('dPL'), pR: v('dPR'), slump: S.dtest && S.dtest.slump };
    if ([x.aL, x.aR, x.pL, x.pR].every(n => n == null)) { toast(t('dTestEmpty')); return; }
    const s = dState(); s.tests.unshift(x); dSave(s); closeSheet(); render();
  },
  'd-test-del': el => { if (!confirm(t('dDelQ'))) return; const s = dState(); s.tests.splice(+el.dataset.i, 1); dSave(s); render(); }
});

function dAfterPlayer() {
  if (S._dPrev) { S.routine = S._dPrev; S._dPrev = null; }
  S.view = 'd-home'; if (S.stack[S.stack.length - 1] !== 'd-home') S.stack.push('d-home');
  render();
}

document.addEventListener('change', ev => {
  const el = ev.target.closest('[data-dset]'); if (!el) return;
  const s = dState(); s[el.dataset.dset] = el.checked; dSave(s); render();
});

Object.assign(KVIEWS, { 'd-home': renderDehnen });
