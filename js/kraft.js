/* ===== Training with machines and weights =====
   Start page, areas and suggestions: uebersicht.js and coach.js. Here: k-train (sets + rest timer, cardio with minutes) → k-done, machine sheet, adding.
   Data: cw_sessions [{id, date, end, sec, areas, items:[{mid, vid, perSide, sets:[{kg, reps, w, done}]}]}] (cardio: sets:[{min, lvl, done}]),
         cw_ktrain (running training), cw_kplan {minutes, cmin}, cw_msettings {mid: {seat, back, …, perSide}}. */

S.view = 'hub'; S.stack = ['hub'];
Object.assign(IC, {
  chart: '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16"/><path d="M7 16v-5M12 16V7M17 16v-8"/></svg>',
  swap: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8h13l-3-3M20 16H7l3 3"/></svg>',
  up: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 14l6-6 6 6"/></svg>',
  x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>'
});
/* pictograms inside sheets start moving as soon as the sheet is drawn */
const _renderSheet = renderSheet;
renderSheet = function (fresh) { _renderSheet(fresh); Picto.scan($('#sheets')); };
S.kplan = Object.assign({ minutes: 60, cmin: 20 }, (k => k.v === 2 ? k : {})(Store.get('kplan', {})), { v: 2 });

const sessions = () => Store.get('sessions', []);
const msettings = () => Store.get('msettings', {});
function msGet(mid) { return msettings()[mid] || {}; }
/* _t: time of the last change, so the newer setting wins when syncing */
function msSet(mid, k, v) { const all = msettings(); all[mid] = Object.assign({}, all[mid], { [k]: v, _t: Date.now() }); Store.set('msettings', all); }
const num = v => { const x = parseFloat(String(v).replace(',', '.')); return isFinite(x) ? x : null; };
const kgEff = (s, perSide) => (num(s.kg) || 0) * (perSide ? 2 : 1);
const e1rm = (kg, reps) => kg * (1 + reps / 30);   // Epley
const areaName = a => t('area_' + a);
const fmtKg = x => (Math.round(x * 10) / 10).toLocaleString(I18N.lang === 'ko' ? 'ko-KR' : 'de-DE');

/* last time a machine (+ variant) was trained */
function lastItem(mid, vid) {
  for (const s of sessions().slice().sort((a, b) => b.date - a.date)) {
    const it = s.items.find(i => i.mid === mid && (!vid || i.vid === vid));
    if (it) return Object.assign({ date: s.date }, it);
  }
  return null;
}
function lastSummary(mid, vid) {
  const it = lastItem(mid, vid);
  if (!it) return '';
  const work = it.sets.filter(s => !s.w);
  const top = work.reduce((m, s) => Math.max(m, num(s.kg) || 0), 0);
  const days = Math.round((Date.now() - it.date) / 864e5);
  return t('kLast', { n: work.length, r: work[0] ? work[0].reps : '–', kg: fmtKg(top) + (it.perSide ? ' ' + t('kPerSideS') : ''), d: days === 0 ? t('today') : days === 1 ? t('yesterday') : t('daysAgo', { n: days }) });
}

function saveKplan() { Store.set('kplan', S.kplan); }

function muscleChips(m, v) {
  const { prim, sec } = varMuscles(m, v), N = MUSCLE_NAMES[I18N.lang] || MUSCLE_NAMES.de;
  return prim.map(x => `<span class="mchip p">${esc(N[x])}</span>`).join('') + sec.map(x => `<span class="mchip s">${esc(N[x])}</span>`).join('');
}
const kTop = (title, right) => `<header class="topbar">
    <button class="icon-btn" data-act="back" aria-label="back">${IC.back}</button>
    <h1>${title}</h1>${right || '<span class="icon-btn"></span>'}</header>`;

/* ---------- training ---------- */
function newSets(mid, vid, n) {
  if (machineById(mid).cardio) { const l = lastItem(mid); return [{ min: '', goal: S.kplan.cmin || 20, lvl: l && l.sets[0] ? l.sets[0].lvl : '', done: false }]; }
  return Coach.planSets(coachCtx(), mid, vid, n).sets.map(x => Object.assign(x, { g: x.reps }));      // g = target, the coach compares it with what was done
}
function startTraining() {
  const areas = [...new Set(S.av.list.map(i => { const m = machineById(i.mid); return mainArea(m, mVar(m, i.vid)); }))], ctx = coachCtx();
  const run = { start: Date.now(), areas, rest: (Coach.GOALS[ctx.goal] || Coach.GOALS.muscle).rest, cur: 0, restEnd: 0,
    items: S.av.list.map(it => ({ mid: it.mid, vid: it.vid, why: machineById(it.mid).cardio ? '' : Coach.planSets(ctx, it.mid, it.vid, 3).why, perSide: !!(msGet(it.mid).perSide ?? machineById(it.mid).plates === 'side'), sets: newSets(it.mid, it.vid, 3) })) };
  Store.set('ktrain', run);
  try { Player.sound.unlock(); Player.sound.wake(); } catch (e) { }
  S.stack = ['hub', 'k-train']; S.view = 'k-train';
  try { history.pushState({ d: 2 }, ''); } catch (e) { }
  render(); $('#app').scrollTo({ top: 0 });
}
const run = () => Store.get('ktrain', null);
function saveRun(r) { Store.set('ktrain', r); }

function renderKTrain() {
  const r = run();
  if (!r) { S.stack = ['hub']; S.view = 'hub'; renderHub(); return; }
  const it = r.items[r.cur], m = machineById(it.mid), v = mVar(m, it.vid), ms = msGet(it.mid);
  const setup = (m.setup || []).filter(k => ms[k]).map(k => `${t('setup_' + k)}: <b>${esc(ms[k])}</b>`).join(' · ');
  const dots = r.items.map((x, i) => `<button class="kdot ${i === r.cur ? 'on' : ''} ${x.sets.some(s => s.done) ? 'done' : ''}" data-act="k-goto" data-i="${i}" aria-label="${i + 1}"></button>`).join('');
  const sets = it.sets.map((s, i) => `<div class="set-row ${s.done ? 'done' : ''}">
      <button class="set-no ${s.w ? 'w' : ''}" data-act="k-warm" data-i="${i}" aria-label="warmup">${s.w ? 'W' : i + 1}</button>
      <div class="set-field"><button data-act="k-inc" data-i="${i}" data-f="kg" data-d="-1">−</button>
        <input inputmode="decimal" data-kin="kg" data-i="${i}" value="${esc(s.kg)}" placeholder="kg"><button data-act="k-inc" data-i="${i}" data-f="kg" data-d="1">+</button></div>
      <div class="set-field reps"><button data-act="k-inc" data-i="${i}" data-f="reps" data-d="-1">−</button>
        <input inputmode="numeric" data-kin="reps" data-i="${i}" value="${esc(s.reps)}"><button data-act="k-inc" data-i="${i}" data-f="reps" data-d="1">+</button></div>
      <button class="set-ok" data-act="k-done-set" data-i="${i}" aria-label="done">${IC.check}</button>
    </div>`).join('');
  const last = m.cardio ? '' : lastSummary(it.mid, it.vid), isLast = r.cur === r.items.length - 1;
  $('#app').innerHTML = `${kTop(t('exerciseN', { n: r.cur + 1, t: r.items.length }), `<button class="link-btn" data-act="k-finish">${t('kEnd')}</button>`)}
  <main class="ktrain">
    <div class="kdots">${dots}</div>
    <button class="k-pic" data-act="k-info-cur">${gymMedia(it.mid, it.vid, { anim: true })}<span class="k-help">${IC.info}</span></button>
    <div class="pad">
      <h2 class="k-name">${esc(mName(m))}</h2>
      <p class="k-var">${esc(varText(v).n)}${varText(v).n && v.side ? ' · ' + t('kEachSide') : ''}</p>
      <div class="mchips">${muscleChips(m, v)}</div>
      ${setup ? `<p class="k-setup" data-act="k-info-cur">${setup}</p>` : (m.setup && m.setup.length ? `<button class="k-setup add" data-act="k-info-cur">${t('kSetupAdd')}</button>` : '')}
      ${last ? `<p class="k-last big">${esc(last)}</p>` : ''}${it.why && it.why !== 'new' ? `<p class="k-why">${t('why_' + it.why)}</p>` : ''}
      ${m.cardio ? cardioBox(it) : `      <div class="set-head"><span>${t('kSet')}</span><span>${m.assist ? t('kAssistS') + ' ' : ''}${t('kKg')}${it.perSide ? ' · ' + t('kPerSideS') : ''}</span><span>${t('kReps')}</span><span></span></div>
      <div class="sets">${sets}</div>
      <div class="set-tools">
        <button class="ghost sm" data-act="k-addset">${t('kAddSet')}</button>
        <label class="toggle-row inline"><span>${t('kPerSide')}</span><input type="checkbox" data-kin="perSide" ${it.perSide ? 'checked' : ''}><i></i></label>
      </div>
      <p class="muted k-hint">${m.assist ? t('kAssistHint') + ' ' : ''}${t('kWarmHint')}</p>`}
    </div>
    <div class="home-spacer tall"></div>
  </main>
  <footer class="bottombar two">
    <button class="ghost" data-act="k-goto" data-i="${r.cur - 1}" ${r.cur ? '' : 'disabled'}>‹</button>
    <button class="primary" data-act="${isLast ? 'k-finish' : 'k-goto'}" data-i="${r.cur + 1}">${isLast ? t('kFinish') : t('kNext')}</button>
  </footer>
  <div id="k-rest"></div>`;
  Picto.scan($('#app'));
  restTick(); cTick();
}

/* ---------- cardio: a clock that counts up (Date.now based), minutes and level ---------- */
const cMs = it => (it.acc || 0) + (it.t0 ? Date.now() - it.t0 : 0);
function cardioBox(it) {
  const s = it.sets[0];
  return `<div class="cardio ${s.done ? 'done' : ''}"><b class="c-time" id="c-time">${fmt(cMs(it) / 1000)}</b><span class="muted">${t('cOf', { m: s.goal })}</span><div class="c-bar"><i style="width:${Math.min(100, cMs(it) / 600 / s.goal)}%"></i></div>
    <div class="c-btns"><button class="secondary" data-act="c-run">${it.t0 ? t('cPause') : t('cGo')}</button><button class="secondary" data-act="c-done" ${s.done ? 'disabled' : ''}>${t('cDone')}</button></div>
    <div class="dgrid"><label class="dfield"><span>${t('cMin')}</span><input inputmode="numeric" data-kin="cmin" value="${esc(s.min)}" placeholder="${s.goal}"></label><label class="dfield"><span>${t('cLvl')}</span><input inputmode="decimal" data-kin="lvl" value="${esc(s.lvl ?? '')}" placeholder="–"></label></div></div>`;
}
let cTimer = null;
function cTick() {
  clearTimeout(cTimer); const r = run(), el = $('#c-time'); if (!r || !el) return;
  const it = r.items[r.cur]; if (!it.t0) return;
  el.textContent = fmt(cMs(it) / 1000); const bar = $('.c-bar i'); if (bar) bar.style.width = Math.min(100, cMs(it) / 600 / it.sets[0].goal) + '%';
  cTimer = setTimeout(cTick, 500);
}
function cStop(it) { if (it.t0) { it.acc = cMs(it); it.t0 = 0; } }

/* ---------- rest timer (Date.now based, survives background) ---------- */
let restTimer = null, restLastSec = -1;
function startRest(r) {
  r.restEnd = Date.now() + r.rest * 1000; r.restTotal = r.rest; saveRun(r);
  try { Player.sound.beep('rest'); } catch (e) { }
  restLastSec = -1; restTick();
}
function restTick() {
  const r = run(), box = $('#k-rest');
  clearTimeout(restTimer);
  if (!box) return;
  if (!r || !r.restEnd || r.restEnd <= Date.now()) {
    if (r && r.restEnd) {   // rest is over: beep only if the timer was on screen
      const shown = !!box.innerHTML;
      r.restEnd = 0; saveRun(r);
      if (shown) { try { Player.sound.beep('go'); Player.sound.buzz([180, 90, 180]); } catch (e) { } }
    }
    box.innerHTML = ''; return;
  }
  const left = Math.ceil((r.restEnd - Date.now()) / 1000);
  if (left <= 3 && left !== restLastSec) { try { Player.sound.beep('tick'); } catch (e) { } }
  restLastSec = left;
  const it = r.items[r.cur], nx = it.sets.find(s => !s.done);
  const next = nx ? t('kNextSet', { n: it.sets.indexOf(nx) + 1, kg: num(nx.kg) != null ? fmtKg(num(nx.kg)) : '–', r: nx.reps }) : (r.items[r.cur + 1] ? t('kNextEx', { n: mName(machineById(r.items[r.cur + 1].mid)) }) : '');
  const pct = Math.max(0, Math.min(1, left / (r.restTotal || r.rest)));
  // build the panel once, then only update the numbers (so the slide-in animation runs only once)
  if (!box.querySelector('.krest')) box.innerHTML = `<div class="krest"><div class="krest-bar"><i></i></div>
      <span class="krest-l">${t('pauseTitle')}</span><b class="krest-t"></b><span class="krest-next"></span>
      <div class="krest-btns"><button data-act="k-rest-adj" data-d="-15">−15</button><button data-act="k-rest-skip">${t('skip')}</button><button data-act="k-rest-adj" data-d="15">+15</button></div></div>`;
  box.querySelector('.krest-bar i').style.width = (pct * 100).toFixed(1) + '%';
  box.querySelector('.krest-t').textContent = fmt(left);
  box.querySelector('.krest-next').textContent = next;
  restTimer = setTimeout(restTick, 250);
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && S.view === 'k-train') { try { Player.sound.wake(); } catch (e) { } restTick(); } });

function finishTraining() {
  const r = run(); if (!r) return;
  const items = r.items.map(it => ({ mid: it.mid, vid: it.vid, perSide: it.perSide, sets: it.sets.filter(s => s.done && (machineById(it.mid).cardio ? num(s.min) : num(s.reps))).map(({ g, goal, ...s }) => s) })).filter(it => it.sets.length);
  clearTimeout(restTimer);
  Store.set('ktrain', null);
  try { Player.sound.sleep(); } catch (e) { }
  if (!items.length) { toast(t('kNothing')); S.stack = ['hub']; S.view = 'hub'; render(); return; }
  const now = Date.now();
  // records before this session (for the "new best" badge)
  const prevBest = {};
  sessions().forEach(s => s.items.forEach(i => i.sets.filter(x => !x.w).forEach(x => {
    const k = i.mid + ':' + i.vid; prevBest[k] = Math.max(prevBest[k] || 0, e1rm(kgEff(x, i.perSide), num(x.reps) || 0));
  })));
  const ses = { id: r.start, date: r.start, end: now, sec: Math.round((now - r.start) / 1000), areas: r.areas, items };
  Store.set('sessions', [ses, ...sessions()].slice(0, 2000));
  const log = Store.get('log', []);
  log.unshift({ date: r.start, sec: ses.sec, done: items.length, n: r.items.length, level: 'k', kind: 'kraft', name: r.areas.length > 2 ? t('todayWhole') : r.areas.map(areaName).join(' + ') });
  Store.set('log', log.slice(0, 1000));
  S.kdone = { ses, prevBest };
  S.stack = ['hub', 'k-done']; S.view = 'k-done';
  render(); $('#app').scrollTo({ top: 0 });
}

function renderKDone() {
  const d = S.kdone; if (!d) { S.view = 'hub'; S.stack = ['hub'];
  renderHub(); return; }
  const { ses, prevBest } = d;
  let vol = 0, nsets = 0;
  const rows = ses.items.map(it => {
    const m = machineById(it.mid), v = mVar(m, it.vid);
    const work = it.sets.filter(s => !s.w);
    let best = null;
    // assisted machines (more kg = easier) give no volume and no "new best"
    work.forEach(s => { nsets++; if (m.assist || m.cardio) return; const e = e1rm(kgEff(s, it.perSide), num(s.reps)); vol += kgEff(s, it.perSide) * num(s.reps); if (!best || e > best.e) best = { e, s }; });
    const pr = best && prevBest[it.mid + ':' + it.vid] != null && best.e > prevBest[it.mid + ':' + it.vid] + .01;
    return `<div class="done-row"><div class="thumb xs">${gymMedia(it.mid, it.vid, { thumb: true })}</div>
      <div class="lib-info"><b>${esc(mName(m))}</b><span>${m.cardio ? it.sets[0].min + ' min' + (it.sets[0].lvl ? ' · ' + t('cLvl') + ' ' + esc(it.sets[0].lvl) : '') : it.sets.map(s => (s.w ? 'W ' : '') + (s.kg || 0) + '×' + s.reps).join(' · ')}</span></div>
      ${pr ? `<span class="pr">${t('kPR')}</span>` : ''}</div>`;
  }).join('');
  $('#app').innerHTML = `<header class="topbar"><span class="icon-btn"></span><h1>${t('finishTitle')}</h1><span class="icon-btn"></span></header>
  <main class="kdone pad">
    <div class="cal-stats"><div><b>${fmt(ses.sec)}</b><span>${t('time')}</span></div><div><b>${nsets}</b><span>${t('kSets')}</span></div><div><b>${fmtKg(vol)}</b><span>${t('kVolume')}</span></div></div>
    <div class="done-list">${rows}</div>
    <div class="home-spacer tall"></div>
  </main>
  <footer class="bottombar solo"><button class="primary" data-act="k-home">${t('kDoneBtn')}</button></footer>`;
}

/* ---------- machine sheet (info, variants, muscles, own settings) ---------- */
SHEETS.machine = sh => {
  const m = machineById(sh.mid), v = mVar(m, sh.vid), L = varText(v), ms = msGet(m.id), N = MUSCLE_NAMES[I18N.lang] || MUSCLE_NAMES.de;
  const { prim, sec } = varMuscles(m, v);
  const vchips = m.vars.length > 1 ? `<div class="type-chips">${m.vars.map(x => `<button class="tchip ${x.id === v.id ? 'on' : ''}" data-act="k-var" data-v="${x.id}">${esc(varText(x).n)}</button>`).join('')}</div>` : '';
  const setup = (m.setup || []).map(k => `<label class="set-input"><span>${t('setup_' + k)}</span><input data-kin="ms" data-mid="${m.id}" data-k="${k}" value="${esc(ms[k] || '')}" placeholder="${t('setupPh')}"></label>`).join('');
  return `<div class="grabber"></div>
    <div class="sheet-head"><h3>${esc(mName(m))}</h3></div>
    <div class="sheet-scroll">
      <p class="sticker-name">${esc(m.sticker)}${m.brand ? ' · ' + esc(m.brand) : ''}${m.ok ? '' : ` · <em class="unconf">${t('kNoPhoto')}</em>`}</p>
      <div class="k-pic in-sheet">${gymMedia(m.id, v.id, { anim: true })}</div>
      ${vchips}
      <h4 class="label-blue mt">${t('howto')}</h4><ol class="howto">${L.i.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
      ${tipsBlock(L)}
      <h4 class="label-blue mt">${t('tabMuscles')}</h4>
      <div class="muscle-wrap">${muscleMapPro(prim, sec)}</div>
      <p class="muscle-list"><b>${prim.map(x => esc(N[x])).join(', ')}</b>${sec.length ? ' · ' + sec.map(x => esc(N[x])).join(', ') : ''}</p>
      ${setup ? `<h4 class="label-blue mt">${t('kMySetup')}</h4><div class="set-inputs">${setup}</div>` : ''}
    </div>
    <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
};
SHEETS.kadd = () => {
  const inList = S.av.list.map(x => x.mid);
  const f = S.kaddArea || 'all';
  const areas = f === 'all' ? AREAS : [f];
  const list = MACHINES.filter(m => !m.off && !m.cardio && m.vars.some(v => areaScore(m, v, areas) >= 2)).map(m => {
    const v = m.vars.find(x => areaScore(m, x, areas) >= 2) || m.vars[0], on = inList.includes(m.id);
    return `<div class="lib-row"><div class="thumb xs">${gymMedia(m.id, v.id, { thumb: true })}</div>
      <div class="lib-info"><b>${esc(mName(m))}${m.ok ? '' : ' <em class="unconf">?</em>'}</b><span class="mchips">${muscleChips(m, v)}</span></div>
      ${on ? `<span class="muted">${IC.check}</span>` : `<button class="add-round" data-act="k-add-one" data-mid="${m.id}" data-vid="${v.id}" aria-label="add">${IC.plus}</button>`}</div>`;
  }).join('');
  const chip = (k, l) => `<button class="${f === k ? 'on' : ''}" data-act="k-add-area" data-v="${k}">${l}</button>`;
  return `<div class="grabber"></div><div class="sheet-head"><h3>${t('kAddTitle')}</h3></div>
    <div class="sheet-scroll"><div class="cat-chips">${chip('all', t('catAll'))}${AREAS.map(a => chip(a, areaName(a))).join('')}</div>
    <div class="lib-list">${list}</div></div>
    <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
};
/* ---------- actions ---------- */
function curIt() { const r = run(); return r && r.items[r.cur]; }
Object.assign(ACT, {
  'k-add-area': el => { S.kaddArea = el.dataset.v; renderSheet(false); },
  'k-info-cur': () => { const r = run(), it = r.items[r.cur]; openSheet({ type: 'machine', mid: it.mid, vid: it.vid, ctx: 'train', onClose: () => renderKTrain() }); },
  'k-var': el => {
    const sh = S.sheet; sh.vid = el.dataset.v;
    if (sh.ctx === 'list') { S.av.list[sh.idx].vid = sh.vid; renderArea(); }
    if (sh.ctx === 'train') {
      const r = run(), it = r.items[r.cur];
      if (it.vid !== sh.vid) { it.vid = sh.vid; if (!it.sets.some(s => s.done)) it.sets = newSets(it.mid, it.vid, it.sets.length); saveRun(r); }
    }
    renderSheet(false); Picto.scan($('#sheets'));
  },
  'k-start': () => {
    if (run() && !confirm(t('kReplace'))) return;
    startTraining();
  },
  'k-resume': () => { S.stack = ['hub', 'k-train']; S.view = 'k-train'; try { history.pushState({ d: 2 }, ''); Player.sound.unlock(); Player.sound.wake(); } catch (e) { } render(); },
  'k-goto': el => {
    const r = run(), i = +el.dataset.i; if (i < 0 || i >= r.items.length) return;
    r.cur = i; saveRun(r); renderKTrain(); $('#app').scrollTo({ top: 0 });
  },
  'k-inc': el => {
    const r = run(), s = r.items[r.cur].sets[+el.dataset.i], f = el.dataset.f, d = +el.dataset.d;
    if (f === 'kg') s.kg = String(Math.max(0, Math.round(((num(s.kg) || 0) + d * 2.5) * 10) / 10));
    else s.reps = Math.max(0, (num(s.reps) || 0) + d);
    saveRun(r);
    const inp = $(`input[data-kin="${f}"][data-i="${el.dataset.i}"]`); if (inp) inp.value = s[f];
  },
  'k-warm': el => { const r = run(), s = r.items[r.cur].sets[+el.dataset.i]; s.w = !s.w; saveRun(r); renderKTrain(); },
  'k-addset': () => {
    const r = run(), it = r.items[r.cur], l = it.sets[it.sets.length - 1] || { kg: '', reps: 10 };
    it.sets.push({ kg: l.kg, reps: l.reps, w: false, done: false }); saveRun(r); renderKTrain();
  },
  'k-done-set': el => {
    try { Player.sound.unlock(); } catch (e) { }
    const r = run(), it = r.items[r.cur], i = +el.dataset.i, s = it.sets[i];
    if (!s.done && !num(s.reps)) { toast(t('kNeedReps')); return; }   // without reps the set would not be saved
    s.done = !s.done;
    if (s.done) {
      const nx = it.sets[i + 1];
      if (nx && !nx.done && nx.kg === '' && s.kg !== '') nx.kg = s.w ? '' : s.kg;
      else if (nx && !nx.done && !s.w && s.g) {            // far from the target: the coach adapts the next set
        const c = Coach.nextSet(s, nx, s.g, machineById(it.mid).assist);
        if (c && String(c.kg) !== String(nx.kg)) { nx.kg = String(c.kg); toast(t('nextKg', { kg: fmtKg(c.kg) })); }
      }
      saveRun(r);
      const more = it.sets.some(x => !x.done) || r.cur < r.items.length - 1;
      renderKTrain();
      if (more) startRest(run());
    } else { saveRun(r); renderKTrain(); }
  },
  'c-run': () => { try { Player.sound.unlock(); Player.sound.wake(); } catch (e) { } const r = run(), it = r.items[r.cur]; if (it.t0) cStop(it); else it.t0 = Date.now(); saveRun(r); renderKTrain(); },
  'c-done': () => { const r = run(), it = r.items[r.cur], s = it.sets[0]; cStop(it); if (!num(s.min)) s.min = Math.round(cMs(it) / 6e4) || s.goal; s.done = true; saveRun(r); renderKTrain(); },
  'k-rest-adj': el => { const r = run(); r.restEnd = Math.max(Date.now() + 1000, r.restEnd + (+el.dataset.d) * 1000); r.restTotal = Math.max(r.restTotal || r.rest, Math.ceil((r.restEnd - Date.now()) / 1000)); saveRun(r); restTick(); },
  'k-rest-skip': () => { const r = run(); r.restEnd = 0; saveRun(r); $('#k-rest').innerHTML = ''; clearTimeout(restTimer); },
  'k-finish': () => {
    const r = run();
    // a cardio clock that ran counts, even if nobody tapped „Eintragen“
    r.items.forEach(it => { const s = it.sets[0]; if (machineById(it.mid).cardio && !s.done && cMs(it) >= 6e4) { if (!num(s.min)) s.min = Math.round(cMs(it) / 6e4); s.done = true; } });
    const done = r.items.some(it => it.sets.some(s => s.done));
    if (!confirm(done ? t('kFinishQ') : t('kDiscardQ'))) return;
    saveRun(r);
    finishTraining();
  },
  'k-home': () => { S.kdone = null; S.stack = ['hub']; S.view = 'hub'; render(); $('#app').scrollTo({ top: 0 }); },
  'k-stats': () => go('k-stats')
});

/* inputs in the training screen and the machine sheet */
document.addEventListener('input', ev => {
  const el = ev.target, k = el.dataset && el.dataset.kin;
  if (!k) return;
  if (k === 'kg' || k === 'reps') {
    const r = run(); if (!r) return;
    r.items[r.cur].sets[+el.dataset.i][k] = k === 'reps' ? (num(el.value) ?? '') : el.value.replace(/[^0-9.,]/g, '');
    saveRun(r);
  } else if (k === 'cmin' || k === 'lvl') {
    const r = run(); if (!r) return; const s = r.items[r.cur].sets[0]; s[k === 'cmin' ? 'min' : 'lvl'] = k === 'cmin' ? (num(el.value) ?? '') : el.value.slice(0, 8);
    if (k === 'cmin') s.done = !!num(s.min); saveRun(r);
  } else if (k === 'ms') msSet(el.dataset.mid, el.dataset.k, el.value.trim());
});
document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.dataset && el.dataset.kin === 'perSide') {
    const r = run(), it = r.items[r.cur]; it.perSide = el.checked; saveRun(r); msSet(it.mid, 'perSide', el.checked); renderKTrain();
  }
});

Object.assign(KVIEWS, { 'k-train': renderKTrain, 'k-done': renderKDone });
