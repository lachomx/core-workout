/* Presses every button of every view and sheet, in German and Korean. Run it in the browser console of a LOCAL copy (it overwrites the local data of that origin):
     await import('/tests/klicktest.js'); await klicktest()          → {clicks, errors: []}
     await klicktest({ empty: true })                              the same as a new user without any data
   Every click starts from a fresh copy of the same state, so an order of clicks is not tested here. */
window.klicktest = async function (opt = {}) {
  const errors = [], seen = new Set(), now = Date.now(), D = 864e5; let clicks = 0, where = '';
  const err = m => { const k = where.slice(0, 2) + m; if (!seen.has(k)) { seen.add(k); errors.push(where + ' → ' + m); } };
  const onErr = e => err('ERROR ' + (e.message || (e.reason && (e.reason.stack || e.reason)))); addEventListener('error', onErr); addEventListener('unhandledrejection', onErr);
  const keep = { confirm: window.confirm, alert: window.alert, prompt: window.prompt, push: history.pushState, back: history.back, play: Player.start };
  window.confirm = () => true; window.alert = () => { }; window.prompt = () => 'Test'; history.pushState = () => { }; history.back = () => popView();
  const work = (kg, r) => [{ kg: kg / 2 + '', reps: 12, w: true, done: true }, { kg: kg * .9 + '', reps: 12, w: false, done: true }, { kg: kg * .95 + '', reps: 10, w: false, done: true }, { kg: kg + '', reps: r, w: false, done: true }];
  const ses = [3, 10, 17, 24, 31].map((d, i) => ({ id: 's' + i, date: now - d * D, end: now - d * D + 36e5, sec: 3600, areas: ['back', 'chest', 'legs'], items: [{ mid: 'low_row', vid: 'narrow', sets: work(50 - i * 2, 10) }, { mid: 'leg_press', vid: 'std', sets: work(120 - i * 5, 9) }, { mid: 'chest_press', vid: 'horizontal', sets: work(40 - i, 8) }] }));
  ses.push({ id: 'c', date: now - 2 * D, end: now - 2 * D + 12e5, sec: 1200, areas: ['cardio'], items: [{ mid: 'bike', vid: 'std', sets: [{ min: 20, lvl: '6', done: true }] }] });
  const log = [...ses.map(s => ({ date: s.date, sec: s.sec, done: 3, n: 3, level: 'k', kind: 'kraft', name: 'Test', sid: s.id })), { date: now - D, sec: 600, done: 10, n: 10, level: 1, name: 'Bauch' }, { date: now - 4 * D, sec: 900, done: 9, n: 9, level: 'd', kind: 'dehnen', leg: 240, name: 'Dehnen' }];
  const reset = lang => {
    Object.keys(localStorage).filter(k => k.startsWith('cw_')).forEach(k => localStorage.removeItem(k));
    S.libCat = 'all'; S.libQuery = '';
    if (!opt.empty) { Store.set('sessions', ses); Store.set('log', log); Store.set('koerper', { marks: { biceps: { k: 'sore', at: now - 2e7 }, knee: { k: 'pain', at: now - 9 * D } } }); Store.set('dehnen', { start: now - 15 * D, extra: true, tests: [{ date: now - 14 * D, aL: 60, aR: 62, pL: 70, pR: 72, slump: 'neg' }, { date: now - 15 * D, aL: 58, aR: 60, pL: 66, pR: 70 }] });
    Store.set('challenges', [{ id: 'x1', days: 30, areas: ['abs'], start: ymd(new Date(now - 3 * D)) }]); }
    Object.assign(S.settings, { lang, goal: 'muscle', absMode: 'free' }); I18N.lang = lang; document.documentElement.lang = lang; S.kplan = { minutes: 60, cmin: 20, v: 2 }; S.sheet = null; S.statArea = 'all'; S.av = null; S.wiz = null; S.edit = false;
    $('#sheets').innerHTML = ''; $('#player-root').innerHTML = ''; document.body.className = ''; S.saved = []; S.likes = []; newRoutine(true); S.saved = [{ sid: 'q', name: 'Gespeichert', routine: clone(S.routine), at: now }]; S.stack = ['hub']; S.view = 'hub';
  };
  const V = v => () => { S.stack = ['hub', v]; S.view = v; render(); }, sheet = (v, s) => () => { V(v)(); openSheet(s()); };
  const train = list => () => { openArea('all'); if (list) S.av.list = list; startTraining(); };
  const STATES = {
    hub: () => setRoot('hub'), koerper: () => setRoot('koerper'), stats: () => setRoot('k-stats'), cal: () => setRoot('cal'), all: () => openArea('all'),
    ...Object.fromEntries(['abs', 'back', 'chest', 'shoulders', 'arms', 'legs', 'cardio', 'finger'].map(k => ['area ' + k, () => openArea(k)])), 'abs gym': () => openArea('abs', { mode: 'gym' }),
    dehnen: V('d-home'), 'dehnen neu': () => { Store.set('dehnen', {}); V('d-home')(); }, 'challenges': V('ch-home'),
    ...Object.fromEntries(Object.keys(HELP).map(k => ['hilfe ' + k, () => { S.help = k; V('help')(); }])), relief: () => { S.help = 'neck'; ACT['help-gym'](); },
    train: train(), 'train cardio': train([{ mid: 'bike', vid: 'std' }]), 'train resume': () => { train()(); setRoot('hub'); },
    done: () => { train()(); const r = run(); r.items[0].sets.forEach(s => { s.kg = '30'; s.done = true; }); saveRun(r); finishTraining(); },
    times: () => { openArea('abs'); ACT['start-level']({ dataset: { v: '0' } }); }, pick: () => { openArea('abs'); ACT['start-level']({ dataset: { v: '0' } }); ACT['times-next']({ dataset: {} }); }, overview: V('overview'), 'overview edit': () => { V('overview')(); S.edit = true; render(); },
    ...Object.fromEntries([['settings', 'hub'], ['goal', 'hub'], ['colors', 'hub'], ['dsitz', 'd-home'], ['dinfo', 'd-home'], ['dtest', 'd-home'], ['marklist', 'koerper'], ['menu', 'overview'], ['setup', 'overview'], ['library', 'overview'], ['level', 'overview'], ['save', 'overview']].map(([t, v]) => ['sheet ' + t, sheet(v, () => t === 'dtest' ? (S.dtest = { slump: null }, { type: t }) : { type: t })])),
    'sheet mark': sheet('koerper', () => ({ type: 'mark', r: 'knee' })), 'sheet mstat': sheet('k-stats', () => ({ type: 'mstat', mid: 'low_row', vid: 'narrow' })), 'sheet kadd': () => { openArea('back'); S.kaddArea = 'all'; openSheet({ type: 'kadd' }); },
    ...Object.fromEntries(MACHINES.map(m => ['machine ' + m.id, sheet('hub', () => ({ type: 'machine', mid: m.id, vid: m.vars[0].id }))]))
  };
  const KEYS = new Set(Object.keys(STR.de).filter(k => /[A-Z_0-9]/.test(k)));
  const look = () => {
    document.querySelectorAll('#app, #sheets, #player-root').forEach(r => {
      const tx = r.innerText || ''; if (/undefined|NaN|\[object|null/.test(tx)) err('TEXT ' + (tx.match(/.{0,30}(undefined|NaN|\[object|null).{0,20}/) || [''])[0]);
      if (/\{[a-z]{1,4}\}/.test(tx)) err('PLACEHOLDER ' + tx.match(/.{0,20}\{[a-z]{1,4}\}.{0,10}/)[0]);
      r.querySelectorAll('*').forEach(e => { for (const c of e.childNodes) if (c.nodeType === 3 && KEYS.has(c.data.trim())) err('KEY ' + c.data.trim()); });
      if (I18N.lang === 'ko') r.querySelectorAll('button,p,h1,h2,h3,b,span').forEach(e => { if (!e.children.length && /[äöüß]|\b(und|der|die|nicht|mit)\b/.test(e.textContent)) err('GERMAN ' + e.textContent.slice(0, 50)); });
      r.querySelectorAll('button').forEach(b => { if (!b.dataset.act && !b.onclick) err('NO ACTION ' + b.outerHTML.slice(0, 90)); else if (b.dataset.act && !ACT[b.dataset.act] && !(Player.actions && Player.actions[b.dataset.act])) err('UNKNOWN ' + b.dataset.act); if (!(b.innerText || '').trim() && !b.getAttribute('aria-label') && !b.querySelector('b,span,img')) err('NO LABEL ' + b.outerHTML.slice(0, 90)); });
      const w = document.documentElement.clientWidth; if (document.documentElement.scrollWidth > w + 1) err('WIDE ' + document.documentElement.scrollWidth);
    });
  };
  const SKIP = new Set(['finger-open', ...(opt.skip || [])]), tick = ms => new Promise(r => setTimeout(r, ms));
  for (const lang of opt.langs || ['de', 'ko']) for (const [name, go] of Object.entries(STATES)) {
    if (opt.only && !name.match(opt.only)) continue;
    where = lang + ' ' + name; reset(lang); try { go(); } catch (e) { err('SETUP ' + (e.stack || e)); continue; } await tick(2); look();
    const sig = b => b.dataset.act + '|' + (b.className || '') + '|' + (b.closest('#sheets') ? 's' : 'a'), all = [...document.querySelectorAll('#app button[data-act], #sheets button[data-act]')], cnt = {}, list = [];
    all.forEach((b, i) => { const k = sig(b); cnt[k] = (cnt[k] || 0) + 1; if (cnt[k] <= 2 && !SKIP.has(b.dataset.act) && !b.disabled) list.push([i, b.dataset.act]); });
    if (/^machine/.test(name)) list.length = Math.min(list.length, 3);
    for (const [i, act] of list) {
      reset(lang); where = lang + ' ' + name; try { go(); } catch (e) { err('SETUP2 ' + e); break; }
      const b = document.querySelectorAll('#app button[data-act], #sheets button[data-act]')[i]; if (!b) { err('GONE ' + act); continue; }
      where = lang + ' ' + name + ' · ' + act; clicks++; try { b.click(); } catch (e) { err('CLICK ' + (e.stack || e)); } await tick(2); look();
      if (document.body.classList.contains('in-player')) { const P = Player.actions; for (const a of ['p-start', 'p-pause', 'p-pause', 'p-next', 'p-prev', 'p-close']) if (P && P[a]) { where = lang + ' player · ' + a; try { P[a]({ dataset: {} }); } catch (e) { err('PLAYER ' + (e.stack || e)); } await tick(2); look(); } try { Player.actions['p-quit'] && Player.actions['p-quit']({ dataset: {} }); } catch (e) { err('QUIT ' + e); } }
    }
  }
  reset('de'); setRoot('hub'); Object.assign(window, { confirm: keep.confirm, alert: keep.alert, prompt: keep.prompt }); history.pushState = keep.push; history.back = keep.back; removeEventListener('error', onErr); removeEventListener('unhandledrejection', onErr);
  return { clicks, errors };
};
