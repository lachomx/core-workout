/* ===== State ===== */
const S = {
  settings: Object.assign({ lang: 'de', level: 0, rest: null, prep: 15, sound: true, voice: true, vibrate: true }, Store.get('settings', {})),
  cfg: Object.assign({}, DEFAULT_CFG, Store.get('cfg', {})),
  firstRun: !Store.get('cfg', null),
  routine: Store.get('routine', null),
  history: Store.get('history', []),
  saved: Store.get('saved', []),   // [{ sid, name, routine, at }]
  view: 'hub',                     // 'hub' | 'area' | 'koerper' | 'k-stats' | 'cal' | 'times' | 'pick' | 'overview' | …
  stack: ['hub'],
  wiz: null,                       // level flow: { level, count, work, rest, sel: {id: qty}, order: [ids] }
  likes: Store.get('likes', []),   // liked exercise ids (base ids)
  edit: false,
  sheet: null,      // { type, ...data }
  libCat: 'all', libQuery: ''
};
I18N.lang = S.settings.lang;
document.documentElement.lang = I18N.lang;

const $ = (sel, root) => (root || document).querySelector(sel);
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const fmt = sec => { sec = Math.max(0, Math.round(sec)); return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'); };

function saveSettings() { Store.set('settings', S.settings); }
function saveRoutine() { Store.set('routine', S.routine); }
function saveCfg() { Store.set('cfg', S.cfg); }

function newRoutine(silent) {
  S.routine = generateRoutine(S.cfg, S.settings.level, S.history, S.settings.prep);
  S.history = [S.routine.mains, ...S.history].slice(0, 5);
  Store.set('history', S.history);
  saveRoutine();
  if (!silent) toast(t('newRoutine'));
}

function saveSaved() { Store.set('saved', S.saved); }
/* the keyboard can leave the whole page shifted on iOS */
document.addEventListener('focusout', () => setTimeout(() => { if (!/^(INPUT|SELECT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) window.scrollTo(0, 0); }, 50));
const clone = o => JSON.parse(JSON.stringify(o));

/* home-screen levels: fixed number of exercises, standard 40 s / 20 s */
const LEVELS = [
  { level: 0, count: 10, thumb: 'crunch' },
  { level: 1, count: 15, thumb: 'bicycle' },
  { level: 2, count: 20, thumb: 'v_up' }
];
function levelCfg(L) { return Object.assign({}, DEFAULT_CFG, { cats: MAIN_CATS.slice(), count: L.count }); }

function totals(r) {
  const items = (r || S.routine).items;
  let work = 0, rest = 0;
  items.forEach((it, i) => { work += workSeconds(it); if (i < items.length - 1) rest += it.rest; });
  const prep = items.length ? S.settings.prep : 0;
  return { work, rest, prep, total: work + rest + prep };
}

function amtText(item) { return fmt(item.amt); }

/* ===== Icons ===== */
const IC = {
  back: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  heart: f => `<svg width="30" height="30" viewBox="0 0 24 24" fill="${f ? 'var(--accent)' : 'none'}" stroke="${f ? 'var(--accent)' : 'currentColor'}" stroke-width="2" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.6 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.8 1.4-1.7 2.8-2.8 4.8-2.8 3.6 0 5.7 3.5 4.5 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>`,
  dots: '<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><circle cx="4.5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19.5" cy="12" r="2"/></svg>',
  settings: '<svg width="40" height="30" viewBox="0 0 40 30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M8 4h18M3 14h14M8 24h12"/><circle cx="30" cy="20" r="4.2"/><path d="M30 12.5v2.3M30 25.2v2.3M22.5 20h2.3M35.2 20h2.3M24.7 14.7l1.6 1.6M33.7 23.7l1.6 1.6M24.7 25.3l1.6-1.6M33.7 16.3l1.6-1.6"/></svg>',
  clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  minusCircle: '<svg width="26" height="26" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="var(--bad)"/><path d="M7 12h10" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>',
  handle: '<svg width="24" height="24" viewBox="0 0 24 24" stroke="var(--muted)" stroke-width="2.2" stroke-linecap="round"><path d="M4 8h16M4 12h16M4 16h16"/></svg>',
  plus: '<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  q: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="10"/><path d="M9.3 9.3a2.8 2.8 0 015.4 1c0 1.9-2.7 2.3-2.7 4" stroke-linecap="round"/><circle cx="12" cy="17.6" r=".9" fill="currentColor" stroke="none"/></svg>',
  info: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
  heartSm: f => `<svg width="22" height="22" viewBox="0 0 24 24" fill="${f ? 'var(--accent)' : 'none'}" stroke="${f ? 'var(--accent)' : 'currentColor'}" stroke-width="2" stroke-linejoin="round"><path d="M12 20.5s-7.5-4.6-9.3-9.2C1.5 8 3.6 4.5 7.2 4.5c2 0 3.4 1.1 4.8 2.8 1.4-1.7 2.8-2.8 4.8-2.8 3.6 0 5.7 3.5 4.5 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"/></svg>`,
  pen: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  chev: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>',
  trash: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/></svg>',
  cal: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/><circle cx="8.5" cy="14.5" r="1" fill="#36cf57" stroke="none"/><circle cx="12" cy="14.5" r="1" fill="#e8b400" stroke="none"/><circle cx="15.5" cy="14.5" r="1" fill="#e5482f" stroke="none"/></svg>',
  mat: '<svg width="58" height="34" viewBox="0 0 58 34"><path d="M2 28 L36 18 L52 22 L18 33Z" fill="#8fc3ef"/><rect x="30" y="4" width="22" height="16" rx="8" fill="#4b5563" transform="rotate(-14 41 12)"/><ellipse cx="50" cy="9" rx="4" ry="7.5" fill="#6b9fd0" transform="rotate(-14 50 9)"/></svg>'
};

/* ===== Home ===== */
/* views of the machine training and the hub live in kraft.js / statistik.js */
const KVIEWS = {};
function render() {
  if (KVIEWS[S.view]) KVIEWS[S.view]();
  else if (S.view === 'times' && S.wiz) renderTimes();
  else if (S.view === 'pick' && S.wiz) renderPick();
  else if (S.view === 'overview') renderOverview();
  else if (S.view === 'cal') renderCal();
  else KVIEWS.hub();
}

/* levels, own workout and saved workouts: the part "without machines" of the area Bauch (uebersicht.js) */
function homeBody() {
  const prep = S.settings.prep;
  const bars = l => `<span class="lv-bars">${[0, 1, 2].map(i => `<i class="${i <= l ? 'on' : ''}"></i>`).join('')}</span>`;
  const levels = LEVELS.map(L => {
    const m = Math.ceil(planSeconds(levelCfg(L), prep) / 60);
    return `<button class="lv-card" data-act="start-level" data-v="${L.level}">
      <div class="thumb sm">${figureSVG(L.thumb, { thumb: true })}</div>
      <div class="lv-info"><b>${t('lv' + L.level)}</b><span>${t('levelMeta', { n: L.count, m })}</span>${bars(L.level)}</div>
      <span class="lv-go">${IC.chev}</span>
    </button>`;
  }).join('');
  const saved = S.saved.map(s => {
    const n = s.routine.items.length, m = Math.ceil(totals(s.routine).total / 60);
    const first = (s.routine.items.find(i => !['warmup', 'stretch'].includes(exById(i.id).cat)) || s.routine.items[0] || {}).id;
    return `<div class="saved-row">
      <button class="saved-open" data-act="open-saved" data-sid="${s.sid}">
        <div class="thumb xs">${first ? figureSVG(first, { thumb: true }) : ''}</div>
        <div class="lib-info"><b>${esc(s.name)}</b><span>${t('savedMeta', { n, m })} · ${t('lv' + s.routine.level)}</span></div>
      </button>
      <button class="del-saved" data-act="del-saved" data-sid="${s.sid}" aria-label="delete">${IC.trash}</button>
    </div>`;
  }).join('');

  return `
    <h3 class="home-label">${t('basics')}</h3>
    <div class="lv-list">${levels}</div>
    <button class="custom-card" data-act="custom">
      <span class="custom-ic">${IC.pen}</span>
      <span class="lv-info"><b>${t('custom')}</b><span>${t('customSub')}</span></span>
      <span class="lv-go">${IC.chev}</span>
    </button>
    <h3 class="home-label">${t('saved')} ${S.saved.length ? `<span>(${S.saved.length})</span>` : ''}</h3>
    <div class="saved-list">${saved || `<p class="saved-empty">${t('savedEmpty')}</p>`}</div>`;
}

/* ===== Training calendar (same idea as the Fingerboard app): one dot per workout, colour = level ===== */
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
function calLog() { return Store.get('log', []); }
const calLv = e => e.kind === 'ausgleich' ? 'd' : e.level ?? 0;
const calName = e => e.kind === 'finger' ? t('area_finger') + ' · ' + e.name : e.name || t('lv' + (e.level ?? 0));
function renderCal() {
  const log = calLog(), today = ymd(new Date()), loc = I18N.lang === 'ko' ? 'ko-KR' : 'de-DE';
  if (!S.calSel) S.calSel = today;
  if (!S.calMonth) S.calMonth = S.calSel.slice(0, 7);
  const byDay = {};
  log.forEach(e => { const k = ymd(new Date(e.date)); (byDay[k] = byDay[k] || []).push(e); });
  const [y, m] = S.calMonth.split('-').map(Number), first = new Date(y, m - 1, 1);
  const lead = (first.getDay() + 6) % 7, days = new Date(y, m, 0).getDate();
  const marks = typeof calMarks === 'function' ? calMarks() : {};   // challenge flames (challenge.js)
  let cells = '';
  for (let i = 0; i < Math.ceil((lead + days) / 7) * 7; i++) {
    const d = new Date(y, m - 1, 1 + i - lead), k = ymd(d), es = byDay[k] || [];
    const cls = ['cd', d.getMonth() !== m - 1 ? 'out' : '', es.length ? 'done' : '', k === today ? 'today' : '', k === S.calSel ? 'sel' : ''].join(' ');
    cells += `<button class="${cls}" data-act="cal-sel" data-d="${k}"><span class="num">${d.getDate()}</span>${es.length ? `<span class="cdots">${es.slice(0, 4).map(e => `<i class="lv-${calLv(e)}"></i>`).join('')}</span>` : ''}${marks[k] ? `<span class="cfire">${marks[k].slice(0, 3).join('')}</span>` : ''}</button>`;
  }
  const inMonth = log.filter(e => ymd(new Date(e.date)).startsWith(S.calMonth));
  const mins = Math.round(inMonth.reduce((a, e) => a + (e.sec || 0), 0) / 60);
  // streak: consecutive weeks (Mon–Sun) with at least one workout, counting back from this week
  const wk = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.getTime(); };
  const weeks = new Set(log.map(e => wk(e.date)));
  let streak = 0, w0 = wk(Date.now());
  if (!weeks.has(w0)) w0 = wk(w0 - 3 * 864e5);   // not 7 × 24 h: clocks change
  while (weeks.has(w0)) { streak++; w0 = wk(w0 - 3 * 864e5); }
  const sel = byDay[S.calSel] || [];
  const selDate = new Date(S.calSel + 'T12:00:00').toLocaleDateString(loc, { weekday: 'long', day: 'numeric', month: 'long' });
  const list = sel.length ? sel.map(e => {
    const tm = new Date(e.date).toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
    return `<div class="cal-entry"><i class="lv-${calLv(e)}"></i><div><b>${esc(calName(e))}</b>
      <span>${tm} · ${fmt(e.sec || 0)} · ${t('calEx', { n: e.done ?? 0, t: e.n ?? e.done ?? 0 })}${e.partial ? ' · ' + t('calPartial') : ''}</span></div>
      <button class="del-saved" data-act="cal-del" data-date="${e.date}" aria-label="delete">${IC.trash}</button></div>`;
  }).join('') : `<p class="saved-empty">${t('calNone')}</p>`;
  $('#app').innerHTML = `
${rootTop(t('tabHist'))}
  <main class="cal-page pad">${histSeg('cal')}
    <div class="cal-stats">
      <div><b>${inMonth.length}</b><span>${t('calMonthN')}</span></div>
      <div><b>${mins}</b><span>${t('calMin')}</span></div>
      <div><b>${streak}</b><span>${t('calStreak')}</span></div>
    </div>
    <div class="cal-h"><button data-act="cal-mon" data-d="-1" aria-label="prev">‹</button><b>${first.toLocaleDateString(loc, { month: 'long', year: 'numeric' })}</b><button data-act="cal-mon" data-d="1" aria-label="next">›</button></div>
    <div class="cal">${t('calWd').split(',').map(x => `<div class="wd">${x}</div>`).join('')}${cells}</div>
    <div class="cal-leg"><span><i class="lv-0"></i>${t('lv0')}</span><span><i class="lv-1"></i>${t('lv1')}</span><span><i class="lv-2"></i>${t('lv2')}</span><span><i class="lv-k"></i>${t('calMachine')}</span><span><i class="lv-d"></i>${t('area_stretch')}</span><span><i class="lv-f"></i>${t('area_finger')}</span></div>
    ${typeof calLegendCh === 'function' ? calLegendCh() : ''}
    <h3 class="home-label">${selDate}</h3>
    <div class="cal-list">${list}</div>
    <div class="tab-spacer"></div>
  </main>${tabBar('k-stats')}`;
}

/* ===== Navigation =====
   S.stack holds the screens: home → times → pick → overview (or home → overview).
   Every step pushes a browser history entry, so ‹, browser back and the iOS swipe all go one step back. */
function go(view) {
  if (S.sheet) closeSheet();
  if (S.view === view) { render(); return; }
  S.stack.push(view);
  S.view = view; S.edit = false;
  render(); $('#app').scrollTo({ top: 0 });
  try { history.pushState({ d: S.stack.length }, ''); } catch (e) { }
}
function goBack() {
  if (S.stack.length > 1) { try { history.back(); return; } catch (e) { } }
  popView();
}
function popView() {
  if (S.stack.length > 1) S.stack.pop();
  if (S.sheet) closeSheet();
  S.view = S.stack[S.stack.length - 1] || 'hub'; S.edit = false;
  render(); $('#app').scrollTo({ top: 0 });
}
window.addEventListener('popstate', () => {
  if (!document.body.classList.contains('in-player')) return popView();
  // back swipe during a workout: keep the step and ask, instead of losing it
  try { history.pushState({ d: S.stack.length }, ''); } catch (e) { }
  if ($('.player.finish')) Player.actions['p-exit'](); else if (!S.sheet) Player.actions['p-close']();
});
function showOverview() {
  // overview is always the last step: drop it if it is already on the stack
  if (S.view === 'overview') { S.edit = false; render(); $('#app').scrollTo({ top: 0 }); return; }
  go('overview');
}

/* ===== Step 1: times for a level ===== */
function wizUnits() { return Object.entries(S.wiz.sel).reduce((a, [id, q]) => a + q * (EX_MAP[id].side ? 2 : 1), 0); }
function wizSeconds() { const w = S.wiz, n = w.count; return S.settings.prep + n * w.work + (n - 1) * w.rest; }

function renderTimes() {
  const w = S.wiz;
  $('#app').innerHTML = `
  <header class="topbar">
    <button class="icon-btn" data-act="back" aria-label="back">${IC.back}</button>
    <h1>${t('lv' + w.level)}</h1>
    <span class="icon-btn"></span>
  </header>
  <main class="wiz">
    <section class="hero">
      <p class="step-no">1 / 3</p>
      <h2>${t('stepTimes')}</h2>
      <p class="home-sub">${t('timesSub', { n: w.count })}</p>
    </section>
    <div class="wiz-card">
      ${stepper('wiz', 'work', fmt(w.work), t('perExercise'))}
      ${stepper('wiz', 'rest', fmt(w.rest), t('restBetween'))}
    </div>
    <div class="plan-card static">
      <div class="plan-tiles">
        <div><b>${w.count}</b><span>${t('exercises')}</span></div>
        <div><b>${fmt(w.count * w.work)}</b><span>${t('time')}</span></div>
        <div><b>≈ ${Math.ceil(wizSeconds() / 60)} ${t('min')}</b><span>${t('planTotal')}</span></div>
      </div>
    </div>
    <div class="bottom-spacer"></div>
  </main>
  <footer class="bottombar solo">
    <button class="primary" data-act="times-next">${t('next')}</button>
  </footer>`;
}

/* ===== Step 2: pick exercises ===== */
const PICK_CATS = ['rectus', 'lower', 'oblique', 'plank', 'stability', 'posterior', 'warmup', 'stretch'];

function pickRow(e) {
  const q = S.wiz.sel[e.id] || 0, liked = S.likes.includes(e.id);
  return `<div class="pick-row${q ? ' on' : ''}">
    <button class="pick-main" data-act="pick-toggle" data-id="${e.id}">
      <span class="pick-box">${q ? IC.check : ''}</span>
      <div class="thumb xs">${figureSVG(e.side ? e.id + ':L' : e.id, { thumb: true })}</div>
      <span class="lib-info"><b>${esc(e[I18N.lang].n)}</b><span>${e.side ? t('countsTwo') : t('cat_' + e.cat)}</span></span>
    </button>
    <button class="pick-ic" data-act="ex-info" data-id="${e.id}" aria-label="info">${IC.info}</button>
    <button class="pick-ic like${liked ? ' on' : ''}" data-act="like" data-id="${e.id}" aria-label="like">${IC.heartSm(liked)}</button>
    ${q ? `<div class="qty">
      <button data-act="pick-qty" data-id="${e.id}" data-d="-1" aria-label="minus">−</button>
      <output>${q}×</output>
      <button data-act="pick-qty" data-id="${e.id}" data-d="1" aria-label="plus">+</button>
    </div>` : ''}
  </div>`;
}

function renderPick() {
  const w = S.wiz, c = wizUnits(), n = w.count;
  const likedEx = S.likes.map(id => EX_MAP[id]).filter(Boolean);
  const sections = PICK_CATS.map(cat => {
    const list = EXERCISES.filter(e => e.cat === cat);
    if (!list.length) return '';
    return `<section class="pick-sec" id="sec-${cat}"><h3 class="home-label">${t('cat_' + cat)} <span>(${list.length})</span></h3>${list.map(pickRow).join('')}</section>`;
  }).join('');
  const status = c === n ? t('pickReady') : c > n ? t('tooMany', { k: c - n }) : t('missing', { k: n - c });
  $('#app').innerHTML = `
  <header class="topbar">
    <button class="icon-btn" data-act="back" aria-label="back">${IC.back}</button>
    <h1>${t('pickTitle')}</h1>
    <span class="icon-btn"></span>
  </header>
  <div class="pick-head">
    <div class="pick-count"><b class="${c === n ? 'ok' : c > n ? 'over' : ''}">${t('picked', { c, n })}</b><span>${status}</span></div>
    <div class="pick-bar"><i style="width:${Math.min(100, c / n * 100)}%" class="${c > n ? 'over' : ''}"></i></div>
    <div class="cat-chips">
      <button data-act="pick-suggest">${t('suggest')}</button>
      <button data-act="pick-clear">${t('clear')}</button>
      ${['liked', ...PICK_CATS].map(k => `<button class="jump" data-act="jump" data-v="${k}">${k === 'liked' ? '♥ ' + t('liked') : t('cat_' + k)}</button>`).join('')}
    </div>
  </div>
  <main class="pick">
    <p class="home-sub pick-hint">${t('pickHint', { n })}</p>
    <section class="pick-sec" id="sec-liked"><h3 class="home-label">♥ ${t('liked')} ${likedEx.length ? `<span>(${likedEx.length})</span>` : ''}</h3>
      ${likedEx.length ? likedEx.map(pickRow).join('') : `<p class="saved-empty">${t('likedEmpty')}</p>`}</section>
    ${sections}
    <div class="bottom-spacer"></div>
  </main>
  <footer class="bottombar solo">
    <button class="primary" data-act="pick-done" ${c === n ? '' : 'disabled'}>${t('confirmPick')} · ${c}/${n}</button>
  </footer>`;
}

/* keep scroll position when the pick list re-renders */
function rerenderPick() { const y = $('#app').scrollTop; renderPick(); $('#app').scrollTo(0, y); }

/* routine from the selection: warm-ups first, stretches last; extra copies are spread
   (first every exercise once in pick order, then the second copies, …) */
function routineFromPick() {
  const w = S.wiz;
  const order = w.order.filter(id => w.sel[id]);
  const rank = id => { const c = EX_MAP[id].cat; return c === 'warmup' ? 0 : c === 'stretch' ? 2 : 1; };
  const items = [], mains = [];
  [0, 1, 2].forEach(r => {
    const ids = order.filter(id => rank(id) === r);
    const maxQ = Math.max(0, ...ids.map(id => w.sel[id]));
    for (let k = 0; k < maxQ; k++) ids.forEach(id => {
      if (w.sel[id] > k) { items.push(...makeItems(EX_MAP[id], w.work, w.rest)); if (r === 1 && k === 0) mains.push(id); }
    });
  });
  return { v: 2, seed: 0, level: w.level, items, mains, created: Date.now() };
}

function suggestPick() {
  const w = S.wiz;
  const cfg = Object.assign({}, DEFAULT_CFG, { cats: MAIN_CATS.slice(), count: w.count - wizUnits(), work: w.work, rest: w.rest });
  if (cfg.count <= 0) return;
  // liked exercises first, then the generator fills the rest
  for (const id of S.likes) {
    const e = EX_MAP[id];
    const size = e.side ? 2 : 1;
    if (w.sel[id] || size > cfg.count) continue;
    w.sel[id] = 1; w.order.push(id); cfg.count -= size;
    if (!cfg.count) return;
  }
  // the generator fills the rest with exercises that are not picked yet (never raises a chosen count)
  for (let tries = 0; tries < 6 && wizUnits() < w.count; tries++) {
    cfg.count = w.count - wizUnits();
    const r = generateRoutine(cfg, w.level, S.history, S.settings.prep);
    for (const it of r.items) {
      const id = it.id.split(':')[0];
      if (it.id.endsWith(':R') || w.sel[id]) continue;
      if ((EX_MAP[id].side ? 2 : 1) > w.count - wizUnits()) continue;
      w.sel[id] = 1; w.order.push(id);
    }
  }
}

const savedEntry = () => S.routine.sid && S.saved.find(s => s.sid === S.routine.sid);

/* ===== Overview ===== */
function renderOverview() {
  const r = S.routine;
  const lvName = t('lv' + r.level);
  const tt = totals();
  const isFav = !!savedEntry();
  const n = r.items.length;
  let rows = '';
  r.items.forEach((it, i) => {
    rows += `<div class="ex-row${S.edit ? ' editing' : ''}" data-idx="${i}" ${S.edit ? '' : `data-act="open-detail" data-uid="${it.uid}"`}>
      ${S.edit ? `<button class="del-btn" data-act="remove" data-uid="${it.uid}" aria-label="remove">${IC.minusCircle}</button>` : ''}
      <div class="thumb">${figureSVG(it.id, { thumb: true })}</div>
      <div class="ex-info"><div class="ex-name">${esc(exName(it.id))}</div><div class="ex-amt">${amtText(it)}</div></div>
      <div class="drag-handle" aria-label="drag">${IC.handle}</div>
    </div>`;
    if (!S.edit && i < n - 1) {
      rows += `<button class="rest-row" data-act="open-rest" data-uid="${it.uid}">${IC.clock}<span>${t('pause')} ${fmt(it.rest)}</span></button>`;
    }
  });

  $('#app').innerHTML = `
  <header class="topbar">
    <button class="icon-btn" data-act="back" aria-label="back">${IC.back}</button>
    <h1>${r.name ? esc(r.name[I18N.lang]) : esc(t('area')) + ' ' + esc(lvName)}</h1>
    <button class="icon-btn" data-act="fav" aria-label="favorite">${IC.heart(isFav)}</button>
    <button class="icon-btn" data-act="menu" aria-label="menu">${IC.dots}</button>
  </header>
  <main class="overview">
    <section class="hero">
      <h2>${r.name ? esc(r.name[I18N.lang]) : esc(t('area')) + ' · ' + esc(lvName)}</h2>
      <div class="stats">
        <button class="stat" data-act="level"><b>${esc(lvName)}</b><span>${t('level')}</span></button>
        <div class="stat"><b>${Math.ceil(tt.total / 60)} ${t('min')}</b><span>${t('time')}</span></div>
        <div class="stat"><b>${esc(t('area'))}</b><span>${t('target')}</span></div>
      </div>
      <p class="breakdown">${t('breakdown', { w: fmt(tt.work), r: fmt(tt.rest), p: fmt(tt.prep) })}</p>
      <button class="plan-card" data-act="setup">
        <div class="plan-tiles">
          <div><b>${S.cfg.minutes} ${t('min')}</b><span>${t('planTotal')}</span></div>
          <div><b>${fmt(S.cfg.work)}</b><span>${t('planWork')}</span></div>
          <div><b>${fmt(S.cfg.rest)}</b><span>${t('planRest')}</span></div>
        </div>
        <div class="plan-types"><span>${typeSummary()}</span><em>${t('customize')} ›</em></div>
      </button>
    </section>
    <div class="section-head">
      <h3 class="section-title">${t('exercises')} <span>(${n})</span></h3>
      ${S.edit ? `<button class="edit-done" data-act="toggle-edit">${t('menuDone')}</button>` : ''}
    </div>
    ${n > 1 ? `<p class="drag-hint">${IC.handle}<span>${t('dragHint')}</span></p>` : ''}
    <div class="ex-list" id="ex-list">${rows || `<p class="empty">${t('emptyRoutine')}</p>`}</div>
    <button class="add-btn" data-act="library">${t('addExercise')}</button>
    <div class="bottom-spacer"></div>
  </main>
  <footer class="bottombar">
    <button class="settings-btn" data-act="settings">${IC.settings}<span>${t('settings')}</span></button>
    <button class="primary" data-act="begin" ${n ? '' : 'disabled'}>${t('begin')}</button>
  </footer>`;
}

/* ===== Sheets ===== */
function openSheet(sheet) { S.sheet = sheet; renderSheet(true); }
function closeSheet() {
  const bd = $('.sheet-backdrop');
  if (!bd) { S.sheet = null; return; }
  bd.classList.add('closing');
  setTimeout(() => { if (S.sheet) return; $('#sheets').innerHTML = ''; document.body.classList.remove('lock'); }, 180);   // a new sheet may already be open
  const wasPlayerRest = S.sheet && S.sheet.onClose;
  S.sheet = null;
  if (wasPlayerRest) wasPlayerRest();
}

function renderSheet(fresh) {
  const sh = S.sheet;
  if (!sh) return;
  const html = SHEETS[sh.type](sh);
  if (fresh || !$('.sheet')) {
    $('#sheets').innerHTML = `<div class="sheet-backdrop" data-act="backdrop"><div class="sheet sheet-${sh.type}">${html}</div></div>`;
  } else {
    const body = $('.sheet .sheet-scroll');
    const st = body ? body.scrollTop : 0;
    $('.sheet').innerHTML = html;
    const nb = $('.sheet .sheet-scroll'); if (nb) nb.scrollTop = st;
  }
  document.body.classList.add('lock');
  Anim.scan($('#sheets'));
}

function stepper(uid, field, value, label, ctx) {
  return `<div class="stepper-row">
    <span class="label-blue">${label}</span>
    <div class="stepper">
      <button data-act="step" data-uid="${uid}" data-f="${field}" data-d="-1" ${ctx ? `data-ctx="${ctx}"` : ''} aria-label="minus">−</button>
      <output data-out="${uid}-${field}">${value}</output>
      <button data-act="step" data-uid="${uid}" data-f="${field}" data-d="1" ${ctx ? `data-ctx="${ctx}"` : ''} aria-label="plus">+</button>
    </div></div>`;
}

const findItem = uid => S.routine.items.find(i => i.uid === uid);

function tipsBlock(L) {
  if (!L.t || !L.t.length) return '';
  return `<h4 class="label-blue mt">${t('tips')}</h4><ul class="tips">${L.t.map(p => `<li>${esc(p)}</li>`).join('')}</ul>`;
}

const SHEETS = {
  exinfo(sh) {
    const e = EX_MAP[sh.id];
    if (!e) return '';
    const L = e[I18N.lang], liked = S.likes.includes(e.id);
    return `<div class="grabber"></div>
      <div class="sheet-head"><h3>${esc(L.n)}</h3><button class="pick-ic like${liked ? ' on' : ''}" data-act="like" data-id="${e.id}" aria-label="like">${IC.heartSm(liked)}</button></div>
      <div class="sheet-scroll">
        <div class="video-card">${figureSVG(e.side ? e.id + ':L' : e.id, { anim: true, frame: 0 })}</div>
        <div class="chips"><span class="chip"><i></i>${esc(t('cat_' + e.cat))}</span>${e.side ? `<span class="chip"><i></i>${esc(t('countsTwo'))}</span>` : ''}</div>
        <h4 class="label-blue mt">${t('howto')}</h4>
        <ol class="steps">${L.i.map(p => `<li>${esc(p)}</li>`).join('')}</ol>
        ${tipsBlock(L)}
        ${muscleMap(e.mus)}
      </div>
      <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
  },
  detail(sh) {
    const it = findItem(sh.uid);
    if (!it) return '';
    const e = exById(it.id);
    const L = e[I18N.lang];
    const tab = sh.tab || 'video';
    const isLast = S.routine.items[S.routine.items.length - 1] === it;
    const amtRow = stepper(it.uid, 'amt', fmt(it.amt), t('duration'));
    let body = '';
    if (tab === 'video') {
      body = `${amtRow}${isLast ? '' : stepper(it.uid, 'rest', fmt(it.rest), t('restAfter'))}
        <h4 class="label-blue mt">${t('howto')}</h4>
        ${L.i.map(p => `<p class="howto">${esc(p)}</p>`).join('')}${tipsBlock(L)}`;
    } else if (tab === 'muscles') {
      body = `<p class="howto">${esc(L.i[L.i.length - 1])}</p>
        <div class="equip">${e.equip === 'mat' ? IC.mat + `<span>${t('mat')}</span>` : `<span>${t('noEquip')}</span>`}</div>
        <h4 class="label-blue mt">${t('target')}</h4>
        <div class="chips"><span class="chip"><i></i>${esc(t('area'))}</span>${e.cat !== 'rectus' && e.cat !== 'warmup' ? `<span class="chip"><i></i>${esc(t('cat_' + e.cat))}</span>` : ''}</div>
        ${muscleMap(e.mus)}`;
    } else {
      body = `<ol class="steps">${L.i.map(p => `<li>${esc(p)}</li>`).join('')}</ol>${tipsBlock(L)}`;
    }
    return `<div class="grabber"></div>
      <div class="sheet-head"><h3>${esc(exName(it.id))}</h3>${sh.readonly ? '' : `<button class="link" data-act="remove" data-uid="${it.uid}">${t('remove')}</button>`}</div>
      <div class="sheet-scroll">
        ${tab === 'video' || tab === 'howto' ? `<div class="video-card">${figureSVG(it.id, { anim: true, frame: 0 })}</div>` : ''}
        <div class="seg">
          <button class="${tab === 'video' ? 'on' : ''}" data-act="tab" data-tab="video">${t('tabVideo')}</button>
          <button class="${tab === 'muscles' ? 'on' : ''}" data-act="tab" data-tab="muscles">${t('tabMuscles')}</button>
          <button class="${tab === 'howto' ? 'on' : ''}" data-act="tab" data-tab="howto">${t('tabHowto')}</button>
        </div>
        ${body}
      </div>
      <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
  },

  rest(sh) {
    const it = findItem(sh.uid);
    if (!it) return '';
    return `<div class="grabber"></div>
      <div class="sheet-head"><h3>${t('restEdit')}</h3></div>
      <div class="sheet-scroll">
        <p class="muted">${esc(exName(it.id))} → ${esc(exName(S.routine.items[S.routine.items.indexOf(it) + 1].id))}</p>
        ${stepper(it.uid, 'rest', fmt(it.rest), t('pause'), sh.ctx)}
      </div>
      <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
  },

  settings() {
    const st = S.settings;
    const toggle = (k, label) => `<label class="toggle-row"><span>${label}</span><input type="checkbox" data-set="${k}" ${st[k] ? 'checked' : ''}><i></i></label>`;
    return `<div class="grabber"></div>
      <div class="sheet-head"><h3>${t('settings')}</h3></div>
      <div class="sheet-scroll">
        <button class="row-link" data-act="colors-open"><span>${t('colors')}</span><i class="dot"></i>${IC.chev}</button>
        <button class="row-link" data-act="goal-open"><span>${t('goal')}</span><b>${t('goal_' + (st.goal || 'muscle'))}</b>${IC.chev}</button>
        <h4 class="label-blue">${t('language')}</h4>
        <div class="seg small">
          <button class="${st.lang === 'de' ? 'on' : ''}" data-act="lang" data-v="de">Deutsch</button>
          <button class="${st.lang === 'ko' ? 'on' : ''}" data-act="lang" data-v="ko">한국어</button>
        </div>
        <h4 class="label-blue">${t('level')}</h4>
        <div class="seg small">${[0, 1, 2].map(l => `<button class="${st.level === l ? 'on' : ''}" data-act="set-level" data-v="${l}">${t('lv' + l)}</button>`).join('')}</div>
        ${stepper('cfg', 'prep', fmt(st.prep), t('prep'))}
        <div class="toggles">
          ${toggle('sound', t('sound'))}
          ${toggle('voice', t('voice'))}
          ${toggle('vibrate', t('vibrate'))}
        </div>
        <p class="muted app-version">Version ${esc(window.APP_VERSION || '–')}</p>
      </div>
      <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
  },

  setup() {
    const c = S.cfg, prep = S.settings.prep;
    const n = planCount(c, prep);
    const chip = (v, on, label) => `<button class="tchip ${on ? 'on' : ''}" data-act="cfg-cat" data-v="${v}">${on ? IC.check : ''}${label}</button>`;
    return `<div class="grabber"></div>
      <div class="sheet-head"><h3>${t('setupTitle')}</h3></div>
      <div class="sheet-scroll">
        <h4 class="label-blue">${t('presets')}</h4>
        <div class="presets">${PRESETS.map(p => `
          <button class="preset ${S.routine.preset === p.id ? 'on' : ''}" data-act="load-preset" data-id="${p.id}">
            <b>${esc(p.name[I18N.lang])}</b>
            <span class="meta">${t('presetMeta', { m: Math.round(presetSeconds(p, prep) / 60), w: p.work, r: p.rest, n: p.items.length })} · ${t('lv' + p.level)}</span>
            <span class="pdesc">${esc(p.desc[I18N.lang])}</span>
          </button>`).join('')}
        </div>
        <h4 class="label-blue mt">${t('orBuild')}</h4>
        ${stepper('cfg', 'minutes', c.minutes + ' ' + t('min'), t('totalTime'))}
        ${stepper('cfg', 'work', fmt(c.work), t('perExercise'))}
        ${stepper('cfg', 'rest', fmt(c.rest), t('restBetween'))}
        <h4 class="label-blue mt">${t('exTypes')}</h4>
        <div class="type-chips">
          ${MAIN_CATS.map(k => chip(k, c.cats.includes(k), t('cat_' + k))).join('')}
          ${chip('warm', c.warm, t('cat_warmup'))}
          ${chip('stretch', c.stretch, t('cat_stretch'))}
        </div>
        <p class="plan-summary">${t('approx', { n, m: Math.ceil(planSeconds(c, prep) / 60) })}</p>
        <button class="ghost" data-act="cfg-apply">${t('applyTimes')}</button>
      </div>
      <div class="sheet-foot"><button class="primary block" data-act="cfg-generate">${t('create')}</button></div>`;
  },

  menu() {
    return `<div class="grabber"></div>
      <div class="action-list">
        <button data-act="setup">${t('menuNew')}</button>
        <button data-act="toggle-edit">${S.edit ? t('menuDone') : t('menuEdit')}</button>
        <button data-act="level">${t('menuLevel')}</button>
        <button data-act="lang" data-v="${S.settings.lang === 'de' ? 'ko' : 'de'}">${t('menuLang')}</button>
      </div>
      <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
  },

  save() {
    const ex = savedEntry();
    const r = S.routine;
    const def = ex ? ex.name : (r.name ? r.name[I18N.lang] : t('area') + ' · ' + t('lv' + r.level));
    return `<div class="grabber"></div>
      <div class="sheet-head"><h3>${t('saveTitle')}</h3>${ex ? `<button class="link" data-act="unsave">${t('unsave')}</button>` : ''}</div>
      <div class="sheet-scroll">
        <h4 class="label-blue">${t('saveName')}</h4>
        <input class="search save-name" id="save-name" maxlength="40" value="${esc(def)}" style="margin-top:12px">
        <p class="muted">${t('savedMeta', { n: r.items.length, m: Math.ceil(totals().total / 60) })} · ${t('lv' + r.level)}</p>
      </div>
      <div class="sheet-foot"><button class="primary block" data-act="save-confirm">${t('save')}</button></div>`;
  },

  level() {
    return `<div class="grabber"></div>
      <div class="sheet-head"><h3>${t('pickLevel')}</h3></div>
      <div class="action-list">${[0, 1, 2].map(l => `<button class="${S.settings.level === l ? 'sel' : ''}" data-act="set-level" data-v="${l}">${t('lv' + l)}${S.settings.level === l ? IC.check : ''}</button>`).join('')}</div>
      <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
  },

  library() {
    const cats = ['all', 'rectus', 'oblique', 'lower', 'plank', 'stability', 'posterior', 'warmup', 'stretch'];
    return `<div class="grabber"></div>
      <div class="sheet-head"><h3>${t('library')}</h3></div>
      <div class="lib-tools">
        <input type="search" class="search" placeholder="${t('search')}" value="${esc(S.libQuery)}" data-input="lib-search">
        <div class="cat-chips">${cats.map(c => `<button class="${S.libCat === c ? 'on' : ''}" data-act="lib-cat" data-v="${c}">${c === 'all' ? t('catAll') : t('cat_' + c)}</button>`).join('')}</div>
      </div>
      <div class="sheet-scroll" id="lib-list">${libraryList()}</div>
      <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
  }
};

function libraryList() {
  const q = S.libQuery.trim().toLowerCase();
  const inRoutine = new Set(S.routine.items.map(i => i.id.split(':')[0]));
  const list = EXERCISES.filter(e => (S.libCat === 'all' || e.cat === S.libCat) &&
    (!q || e.de.n.toLowerCase().includes(q) || e.ko.n.toLowerCase().includes(q)));
  return list.map(e => {
    const has = inRoutine.has(e.id);
    const amt = fmt(S.cfg.work);
    return `<div class="lib-row">
      <div class="thumb sm">${figureSVG(e.side ? e.id + ':L' : e.id, { thumb: true })}</div>
      <div class="lib-info"><b>${esc(e[I18N.lang].n)}</b><span>${t('cat_' + e.cat)} · ${amt}${e.side ? ' · L/R' : ''}</span>
        ${has ? `<em>${IC.check} ${t('inRoutine')}</em>` : ''}</div>
      <button class="add-round" data-act="lib-add" data-id="${e.id}" aria-label="${t('addExercise')}">${IC.plus}</button>
    </div>`;
  }).join('') || `<p class="empty">—</p>`;
}

function typeSummary() {
  const c = S.cfg;
  const parts = c.cats.length === MAIN_CATS.length ? [t('catAll')] : c.cats.map(k => t('cat_' + k));
  if (c.warm) parts.push(t('cat_warmup'));
  if (c.stretch) parts.push(t('cat_stretch'));
  return esc(parts.join(' · '));
}

/* ===== Toast ===== */
let toastTimer;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

/* ===== Actions ===== */
function rerender() { render(); if (S.sheet) renderSheet(false); }

const ACT = {
  'scroll-top': () => $('#app').scrollTo({ top: 0, behavior: 'smooth' }),
  'go-home': () => {
    // leave via history when we pushed an entry, so the browser back stack stays clean
    if (history.state && history.state.v === 'overview') history.back(); else showHome();
  },
  back: () => goBack(),
  cal: () => { S.calSel = null; S.calMonth = null; go('cal'); },
  'cal-sel': el => { S.calSel = el.dataset.d; if (S.calSel.slice(0, 7) !== S.calMonth) S.calMonth = S.calSel.slice(0, 7); renderCal(); },
  'cal-mon': el => { const [y, m] = S.calMonth.split('-').map(Number); S.calMonth = ymd(new Date(y, m - 1 + (+el.dataset.d), 1)).slice(0, 7); renderCal(); },
  'cal-del': el => {
    if (!confirm(t('calDelQ'))) return;
    const d = el.dataset.date;
    Store.set('log', calLog().filter(e => String(e.date) !== d));
    // a machine training also has its sets in cw_sessions
    if (Store.get('sessions', []).some(x => String(x.date) === d)) Store.set('sessions', Store.get('sessions', []).filter(x => String(x.date) !== d));
    Finger.remove(d);
    Store.set('tomb', [...Store.get('tomb', []), 'log:' + d, 'sessions:' + d].slice(-2000));
    renderCal();
  },
  'go-home': () => goBack(),
  'start-level': el => {
    const L = LEVELS.find(x => x.level === +el.dataset.v);
    S.settings.level = L.level; saveSettings();
    S.wiz = { level: L.level, count: L.count, work: S.cfg.work || 40, rest: S.cfg.rest ?? 20, sel: {}, order: [] };
    go('times');
  },
  'times-next': () => go('pick'),
  'pick-toggle': el => {
    const w = S.wiz, id = el.dataset.id;
    if (w.sel[id]) { delete w.sel[id]; w.order = w.order.filter(x => x !== id); }
    else { w.sel[id] = 1; w.order.push(id); }
    rerenderPick();
  },
  'pick-qty': el => {
    const w = S.wiz, id = el.dataset.id;
    w.sel[id] = Math.min(9, (w.sel[id] || 0) + +el.dataset.d);
    if (w.sel[id] <= 0) { delete w.sel[id]; w.order = w.order.filter(x => x !== id); }
    rerenderPick();
  },
  'pick-suggest': () => {
    if (wizUnits() >= S.wiz.count) { toast(t('pickReady')); return; }
    suggestPick(); rerenderPick();
  },
  'pick-clear': () => { S.wiz.sel = {}; S.wiz.order = []; rerenderPick(); },
  jump: el => {
    const sec = document.getElementById('sec-' + el.dataset.v);
    const head = $('.pick-head');
    if (sec) $('#app').scrollTo({ top: sec.offsetTop - (head ? head.offsetHeight + 60 : 120), behavior: 'smooth' });
  },
  like: el => {
    const id = el.dataset.id;
    S.likes = S.likes.includes(id) ? S.likes.filter(x => x !== id) : [...S.likes, id];
    Store.set('likes', S.likes);
    if (S.view === 'pick') rerenderPick();
    if (S.sheet) renderSheet(false);
  },
  'ex-info': el => openSheet({ type: 'exinfo', id: el.dataset.id }),
  'pick-done': () => {
    const w = S.wiz;
    if (wizUnits() !== w.count) return;
    S.routine = routineFromPick();
    S.history = [S.routine.mains, ...S.history].slice(0, 5);
    Store.set('history', S.history);
    S.cfg = Object.assign({}, S.cfg, { work: w.work, rest: w.rest, minutes: Math.ceil(wizSeconds() / 60) });
    saveCfg(); saveRoutine();
    go('overview');
  },
  custom: () => openSheet({ type: 'setup' }),
  'open-saved': el => {
    const s = S.saved.find(x => x.sid === el.dataset.sid);
    if (!s) return;
    S.routine = clone(s.routine);
    S.routine.items.forEach(i => i.uid = newUid());
    S.routine.sid = s.sid;
    S.settings.level = S.routine.level; saveSettings();
    saveRoutine();
    showOverview();
  },
  'del-saved': el => {
    const s = S.saved.find(x => x.sid === el.dataset.sid);
    if (!s || !confirm(t('confirmDelete', { n: s.name }))) return;
    S.saved = S.saved.filter(x => x !== s); saveSaved();
    toast(t('favRemoved'));
    render();
  },
  'save-confirm': () => {
    const name = ($('#save-name').value || '').trim() || t('area');
    const ex = savedEntry();
    S.routine.name = { de: name, ko: name };
    if (!S.routine.sid) S.routine.sid = newUid();
    const copy = clone(S.routine);
    if (ex) { ex.name = name; ex.routine = copy; ex.at = Date.now(); toast(t('savedUpdated')); }
    else { S.saved.unshift({ sid: S.routine.sid, name, routine: copy, at: Date.now() }); toast(t('favSaved')); }
    saveSaved(); saveRoutine();
    closeSheet(); renderOverview();
  },
  unsave: () => {
    const ex = savedEntry();
    if (ex) { S.saved = S.saved.filter(x => x !== ex); saveSaved(); toast(t('favRemoved')); }
    delete S.routine.sid; saveRoutine();
    closeSheet(); renderOverview();
  },
  'open-detail': el => openSheet({ type: 'detail', uid: el.dataset.uid, tab: 'video' }),
  'open-rest': el => openSheet({ type: 'rest', uid: el.dataset.uid }),
  tab: el => { S.sheet.tab = el.dataset.tab; renderSheet(false); },
  close: () => closeSheet(),
  backdrop: (el, ev) => { if (ev.target === el) closeSheet(); },
  settings: () => openSheet({ type: 'settings' }),
  menu: () => openSheet({ type: 'menu' }),
  level: () => openSheet({ type: 'level' }),
  library: () => openSheet({ type: 'library' }),
  fav: () => openSheet({ type: 'save' }),
  'new-routine': () => { closeSheet(); newRoutine(); showOverview(); },
  'toggle-edit': () => { S.edit = !S.edit; if (S.sheet && S.sheet.type === 'menu') closeSheet(); renderOverview(); },
  'set-level': el => {
    S.settings.level = +el.dataset.v; saveSettings();
    newRoutine(); S.edit = false;
    rerender();
    if (S.sheet && S.sheet.type === 'level') closeSheet();
  },
  lang: el => {
    S.settings.lang = el.dataset.v; I18N.lang = el.dataset.v; saveSettings();
    document.documentElement.lang = I18N.lang;
    if (S.sheet && S.sheet.type === 'menu') closeSheet();
    rerender();
  },
  remove: el => {
    const it = findItem(el.dataset.uid);
    if (!it) return;
    S.routine.items = S.routine.items.filter(i => i !== it);
    saveRoutine();
    if (S.sheet && S.sheet.type === 'detail') closeSheet();
    toast(t('removed', { n: exName(it.id) }));
    renderOverview();
  },
  step: el => {
    const d = +el.dataset.d, f = el.dataset.f, uid = el.dataset.uid;
    if (uid === 'wiz') {
      const w = S.wiz;
      if (f === 'work') w.work = Math.min(180, Math.max(10, w.work + d * 5));
      if (f === 'rest') w.rest = Math.min(90, Math.max(0, w.rest + d * 5));
      renderTimes(); return;
    }
    if (uid === 'cfg') {
      const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
      if (f === 'prep') { S.settings.prep = clamp(S.settings.prep + d * 5, 5, 30); saveSettings(); }
      if (f === 'minutes') S.cfg.minutes = clamp(S.cfg.minutes + d, 3, 60);
      if (f === 'work') S.cfg.work = clamp(S.cfg.work + d * 5, 10, 180);
      if (f === 'rest') S.cfg.rest = clamp(S.cfg.rest + d * 5, 0, 90);
      saveCfg(); rerender(); return;
    }
    const it = findItem(uid);
    if (!it) return;
    if (f === 'amt') it.amt = Math.min(300, Math.max(5, it.amt + d * 5));
    if (f === 'rest') {
      const nv = Math.min(120, Math.max(0, it.rest + d * 5));
      if (el.dataset.ctx === 'player' && window.Player) Player.adjustRest(nv - it.rest);
      it.rest = nv;
    }
    saveRoutine(); rerender();
  },
  setup: () => openSheet({ type: 'setup' }),
  'load-preset': el => {
    const p = PRESETS.find(x => x.id === el.dataset.id);
    S.routine = buildPreset(p);
    S.history = [S.routine.mains, ...S.history].slice(0, 5);
    Store.set('history', S.history);
    Object.assign(S.cfg, { work: p.work, rest: p.rest, minutes: Math.round(presetSeconds(p, S.settings.prep) / 60) });
    S.settings.level = p.level;
    saveCfg(); saveSettings(); saveRoutine();
    closeSheet(); showOverview();
    toast(t('presetLoaded', { n: p.name[I18N.lang] }));
  },
  'cfg-cat': el => {
    const v = el.dataset.v, c = S.cfg;
    if (v === 'warm' || v === 'stretch') c[v] = !c[v];
    else if (c.cats.includes(v)) {
      if (c.cats.length === 1) { toast(t('needOneType')); return; }
      c.cats = c.cats.filter(k => k !== v);
    } else c.cats = MAIN_CATS.filter(k => k === v || c.cats.includes(k));
    saveCfg(); rerender();
  },
  'cfg-apply': () => {
    S.routine.items.forEach(i => { i.amt = S.cfg.work; i.rest = S.cfg.rest; });
    saveRoutine(); rerender(); toast(t('timesApplied'));
  },
  'cfg-generate': () => {
    closeSheet(); newRoutine(); showOverview();
  },
  'lib-cat': el => { S.libCat = el.dataset.v; renderSheet(false); },
  'lib-add': el => {
    const e = EX_MAP[el.dataset.id];
    const items = makeItems(e, S.cfg.work, S.cfg.rest);
    const list = S.routine.items;
    // insert before the cool-down stretches (unless adding a stretch)
    let at = list.length;
    if (e.cat !== 'stretch') {
      const firstStretch = list.findIndex(i => exById(i.id).cat === 'stretch');
      if (firstStretch >= 0) at = firstStretch;
    }
    list.splice(at, 0, ...items);
    saveRoutine();
    toast(t('added', { n: e[I18N.lang].n }));
    renderOverview();
    $('#lib-list').innerHTML = libraryList();
  },
  begin: () => { if (S.routine.items.length) Player.start(); }
};

document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]');
  if (!el) return;
  const fn = ACT[el.dataset.act] || (window.Player && Player.actions[el.dataset.act]);
  if (fn) fn(el, ev);
});

document.addEventListener('input', ev => {
  if (ev.target.dataset.input === 'lib-search') {
    S.libQuery = ev.target.value;
    $('#lib-list').innerHTML = libraryList();
  }
});
document.addEventListener('change', ev => {
  const k = ev.target.dataset.set;
  if (k) { S.settings[k] = ev.target.checked; saveSettings(); }
});

/* ===== Drag to reorder =====
   Mouse: press a row and move.  Touch: long-press a row (or grab the ≡ handle at once), then drag.
   The page auto-scrolls near the top/bottom edge, and the mouse wheel keeps working while dragging. */
const DR = { pending: null, active: null, suppressClick: false };

document.addEventListener('pointerdown', ev => {
  if (ev.button > 0 || S.sheet || document.body.classList.contains('in-player')) return;
  const row = ev.target.closest('#ex-list .ex-row');
  if (!row || ev.target.closest('.del-btn')) return;
  const p = { row, idx: +row.dataset.idx, x0: ev.clientX, y0: ev.clientY, lastY: ev.clientY, id: ev.pointerId, type: ev.pointerType, timer: null };
  DR.pending = p;
  if (ev.target.closest('.drag-handle')) { ev.preventDefault(); startDrag(); return; }
  if (ev.pointerType !== 'mouse') p.timer = setTimeout(() => { if (DR.pending === p) startDrag(); }, 320);
});

function startDrag() {
  const p = DR.pending;
  if (!p) return;
  DR.pending = null;
  clearTimeout(p.timer);
  const rows = [...document.querySelectorAll('#ex-list .ex-row')];
  DR.active = {
    idx: p.idx, target: p.idx, row: p.row, rows,
    tops: rows.map(r => r.offsetTop), h: p.row.offsetHeight,
    y0: p.y0, s0: $('#app').scrollTop, lastY: p.lastY
  };
  p.row.classList.add('dragging');
  document.body.classList.add('reordering');
  if (p.type !== 'mouse' && navigator.vibrate) try { navigator.vibrate(15); } catch (e) { }
  moveDrag(p.lastY);
  requestAnimationFrame(autoScroll);
}

function moveDrag(clientY) {
  const d = DR.active;
  if (!d) return;
  d.lastY = clientY;
  const dy = clientY - d.y0 + ($('#app').scrollTop - d.s0);
  d.row.style.transform = `translateY(${dy}px) scale(1.02)`;
  const center = d.tops[d.idx] + d.h / 2 + dy;
  let target = 0, best = Infinity;
  d.tops.forEach((tp, i) => { const dist = Math.abs(tp + d.h / 2 - center); if (dist < best) { best = dist; target = i; } });
  d.target = target;
  d.rows.forEach((r, i) => {
    if (i === d.idx) return;
    let to = i;
    if (target > d.idx && i > d.idx && i <= target) to = i - 1;
    if (target < d.idx && i < d.idx && i >= target) to = i + 1;
    r.style.transform = to !== i ? `translateY(${d.tops[to] - d.tops[i]}px)` : '';
  });
}

function autoScroll() {
  const d = DR.active;
  if (!d) return;
  const top = 100, bottom = window.innerHeight - 150;
  let v = 0;
  if (d.lastY < top) v = -Math.min(14, Math.ceil((top - d.lastY) / 7));
  else if (d.lastY > bottom) v = Math.min(14, Math.ceil((d.lastY - bottom) / 7));
  if (v) { $('#app').scrollBy(0, v); moveDrag(d.lastY); }
  requestAnimationFrame(autoScroll);
}

document.addEventListener('pointermove', ev => {
  const p = DR.pending;
  if (p && ev.pointerId === p.id) {
    p.lastY = ev.clientY;
    const dist = Math.hypot(ev.clientX - p.x0, ev.clientY - p.y0);
    if (p.type === 'mouse' && dist > 6) startDrag();
    else if (p.type !== 'mouse' && dist > 10) { clearTimeout(p.timer); DR.pending = null; } // a normal scroll
  }
  if (DR.active) { ev.preventDefault(); moveDrag(ev.clientY); }
});
// while dragging with a finger, stop the page from scrolling under it
document.addEventListener('touchmove', ev => { if (DR.active) ev.preventDefault(); }, { passive: false });
// mouse-wheel / auto scroll: keep the dragged row under the pointer
$('#app').addEventListener('scroll', () => { if (DR.active) moveDrag(DR.active.lastY); }, { passive: true });
document.addEventListener('contextmenu', ev => { if (ev.target.closest('#ex-list .ex-row')) ev.preventDefault(); });

function endDrag() {
  const p = DR.pending;
  if (p) { clearTimeout(p.timer); DR.pending = null; }
  const d = DR.active;
  if (!d) return;
  DR.active = null;
  document.body.classList.remove('reordering');
  DR.suppressClick = true;
  setTimeout(() => { DR.suppressClick = false; }, 400);
  if (d.target !== d.idx) {
    const [m] = S.routine.items.splice(d.idx, 1);
    S.routine.items.splice(d.target, 0, m);
    saveRoutine();
  }
  renderOverview();
}
document.addEventListener('pointerup', endDrag);
document.addEventListener('pointercancel', endDrag);
// a drag must not also open the exercise detail
document.addEventListener('click', ev => {
  if (DR.suppressClick) { ev.stopImmediatePropagation(); ev.preventDefault(); DR.suppressClick = false; }
}, true);

/* ===== Boot ===== */
// v2 routines are time-based; older (rep-based) saves are regenerated
if (!S.routine || !S.routine.items || S.routine.v !== 2) newRoutine(true);
// migrate the old single favourite (cw_fav) into the saved list
const oldFav = Store.get('fav', null);
if (oldFav && oldFav.v === 2 && !S.saved.length) {
  const name = oldFav.name ? oldFav.name[I18N.lang] : t('area') + ' · ' + t('lv' + oldFav.level);
  oldFav.sid = newUid();
  S.saved = [{ sid: oldFav.sid, name, routine: oldFav, at: Date.now() }]; saveSaved();
}
if (oldFav) Store.set('fav', null);
if (S.firstRun) saveCfg();
// the app always opens on the hub (start screen); kraft.js and the other files load after this one
document.addEventListener('DOMContentLoaded', () => render());
