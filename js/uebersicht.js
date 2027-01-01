/* ===== Shell of the app: start page, one shared page for every area, tab bar, colours =====
   Views: 'hub' (Training), 'area' (same layout for every area and for the suggestion of the day), 'koerper' (koerper.js), 'k-stats' / 'cal' (Verlauf).
   S.av = { key, areas|null, list:[{mid, vid, why}], spared, skipped } is the open area page. What is suggested comes from coach.js. */
Object.assign(STR.de, {
  tabTrain: 'Training', tabBody: 'Körper', tabHist: 'Verlauf', histStats: 'Statistik', histCal: 'Kalender',
  todayH: 'Vorschlag für heute', todayWhole: 'Ganzkörper', todayNone: 'Heute ist Pause dran', todayNoneSub: 'Alles ist markiert oder erholt sich noch. Dehnen oder lockere Ausdauer passen trotzdem.',
  exMin: '{n} Übungen · {m} min', exMin1: '1 Übung · {m} min', areasH: 'Bereiche', area_cardio: 'Ausdauer', area_stretch: 'Dehnen', area_finger: 'Finger', area_all: 'Ganzkörper',
  stReady: 'Bereit', stRest: 'Erholt sich', stPart: 'Teilweise schonen', stSpare: 'Heute schonen', stLast: 'Zuletzt {d}', stNever: 'Noch nie trainiert',
  spareH: 'Wird geschont', spareSore: '{m} (Muskelkater)', sparePain: '{m} (zwickt)', spareRecent: '{m} (frisch trainiert)', spareEdit: 'Markierungen ändern',
  goal: 'Ziel', goal_muscle: 'Muskelaufbau', goal_strength: 'Maximalkraft', goal_fit: 'Fit und beschwerdefrei',
  goalSub_muscle: '8 bis 12 Wiederholungen, 2 min Pause', goalSub_strength: '4 bis 6 Wiederholungen, 3 min Pause', goalSub_fit: '12 bis 15 Wiederholungen, 75 s Pause',
  goalH: 'Wofür trainierst du?', timeH: 'Zeit', adjust: 'Zeit und Ziel', planH: 'Dein Plan', planEmpty: 'Für diesen Bereich bleibt heute nichts übrig, das deine markierten Stellen schont. Füge selbst etwas hinzu oder nimm einen anderen Bereich.',
  why_new: 'Neu: Gewicht im ersten Satz finden', why_keep: 'Gleiches Gewicht, mehr Wiederholungen', why_up: 'Heute mehr Gewicht', why_down: 'Etwas leichter, sauberer', why_break: 'Nach der Pause leichter einsteigen',
  warmShort: 'Aufwärmen {kg}', noKg: 'Gewicht trägst du beim Training ein', bwOnly: 'Körpergewicht', startTrain: 'Training starten', addEx: 'Übung hinzufügen',
  free: 'Ohne Geräte', gym: 'Mit Geräten', wholeChips: 'Oder gezielt auswählen', cardioPick: 'Womit?', cardioMin: 'Dauer', cardioStart: 'Ausdauer starten',
  mStart: 'Start', mEnd: 'Ende', mShows: 'Bild: {n}', nextKg: 'Nächster Satz: {kg} kg', cMin: 'Minuten', cLvl: 'Stufe', cGo: 'Start', cPause: 'Pause', cDone: 'Eintragen', cOf: 'von {m} min',
  fingerSub: 'Hangboard mit Timer, Plänen und Verlauf', fingerOpen: 'Fingertraining öffnen', stretchSub: 'Programm für Beinrückseite und Hüfte',
  colors: 'Farben', colorsH: 'Farbwelt', accentH: 'Eigene Akzentfarbe', accentOwn: 'Eigene Farbe wählen', accentStd: 'Standard der Farbwelt', accentNote: 'Zu helle oder zu dunkle Farben passt die App so weit an, dass Text lesbar bleibt.', preview: 'Vorschau',
  kFinishT: 'Training beenden?', yesEnd: 'Beenden', cancel: 'Abbrechen', kSwap: 'Andere Übung', lastTime: 'Letztes Mal: {d}'
});
Object.assign(STR.ko, {
  tabTrain: '운동', tabBody: '몸 상태', tabHist: '기록', histStats: '통계', histCal: '캘린더',
  todayH: '오늘의 추천', todayWhole: '전신', todayNone: '오늘은 쉬는 날', todayNoneSub: '모든 부위가 표시되었거나 아직 회복 중이에요. 스트레칭이나 가벼운 유산소는 괜찮아요.',
  exMin: '운동 {n}개 · {m}분', exMin1: '운동 1개 · {m}분', areasH: '부위', area_cardio: '유산소', area_stretch: '스트레칭', area_finger: '손가락', area_all: '전신',
  stReady: '준비됨', stRest: '회복 중', stPart: '일부 쉬기', stSpare: '오늘은 쉬기', stLast: '마지막 {d}', stNever: '아직 기록 없음',
  spareH: '오늘 쉬는 부위', spareSore: '{m} (근육통)', sparePain: '{m} (불편함)', spareRecent: '{m} (최근 운동)', spareEdit: '표시 바꾸기',
  goal: '목표', goal_muscle: '근육 늘리기', goal_strength: '최대 근력', goal_fit: '건강하고 통증 없이',
  goalSub_muscle: '8~12회, 휴식 2분', goalSub_strength: '4~6회, 휴식 3분', goalSub_fit: '12~15회, 휴식 75초',
  goalH: '무엇을 위해 운동하나요?', timeH: '시간', adjust: '시간과 목표', planH: '오늘의 계획', planEmpty: '표시한 부위를 피하면 이 부위에서 할 운동이 없어요. 직접 추가하거나 다른 부위를 골라 주세요.',
  why_new: '처음: 첫 세트에서 무게를 찾아요', why_keep: '같은 무게, 횟수를 늘려요', why_up: '오늘은 더 무겁게', why_down: '조금 가볍게, 더 정확하게', why_break: '쉰 뒤라 가볍게 시작해요',
  warmShort: '워밍업 {kg}', noKg: '무게는 운동할 때 적어요', bwOnly: '맨몸', startTrain: '운동 시작', addEx: '운동 추가',
  free: '기구 없이', gym: '기구로', wholeChips: '원하는 부위 고르기', cardioPick: '어떤 기구로?', cardioMin: '시간', cardioStart: '유산소 시작',
  mStart: '시작', mEnd: '끝', mShows: '사진: {n}', nextKg: '다음 세트: {kg} kg', cMin: '분', cLvl: '단계', cGo: '시작', cPause: '일시정지', cDone: '기록하기', cOf: '/ {m}분',
  fingerSub: '타이머, 계획, 기록이 있는 행보드', fingerOpen: '손가락 운동 열기', stretchSub: '다리 뒤쪽과 고관절 프로그램',
  colors: '색상', colorsH: '색 테마', accentH: '나만의 강조색', accentOwn: '직접 고르기', accentStd: '테마 기본색', accentNote: '너무 밝거나 어두운 색은 글자가 잘 보이도록 자동으로 맞춰요.', preview: '미리보기',
  kFinishT: '운동을 끝낼까요?', yesEnd: '끝내기', cancel: '취소', kSwap: '다른 운동으로', lastTime: '지난번: {d}'
});

/* ---------- data for the coach ---------- */
const bodyMarks = () => (Store.get('koerper', {}) || {}).marks || {};
const coachCtx = o => Object.assign({ machines: MACHINES, muscleArea: MUSCLE_AREA, sessions: sessions(), log: Store.get('log', []), marks: bodyMarks(), goal: S.settings.goal || 'muscle', minutes: S.kplan.minutes, areas: null, now: Date.now(), skip: [] }, o);
const agoText = ts => { const a = new Date(ts), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); const d = Math.round((b - a) / 864e5); return d <= 0 ? t('today') : d === 1 ? t('yesterday') : t('daysAgo', { n: d }); };
const regName = r => (MUSCLE_NAMES[I18N.lang] || MUSCLE_NAMES.de)[r] || t('reg_' + r);
const exMin = (n, m) => t(n === 1 ? 'exMin1' : 'exMin', { n, m });

const TILES = [
  { k: 'abs', img: 'img/crunch_b.webp' }, { k: 'back', g: 'vertical_traction' }, { k: 'chest', g: 'chest_press' }, { k: 'shoulders', g: 'shoulder_press' }, { k: 'arms', g: 'arm_curl' }, { k: 'legs', g: 'leg_press' },
  { k: 'cardio', g: 'treadmill' }, { k: 'stretch', img: 'img/hs_strap.webp' }, { k: 'finger', g: 'finger_hang' }
];
const tilePic = x => { const V = '?v=' + (window.APP_VERSION || 1); return x.img ? `<div class="fig-img gym"><img src="${x.img}${V}" alt="" width="960" height="640"></div>` : GYM_IMG.includes(x.g) ? `<div class="fig-img gym"><img src="img/g_${x.g}_${x.k === 'finger' ? 'a' : 'b'}.webp${V}" alt="" width="960" height="640"></div>` : `<div class="fig-img none">${IC.dumb}</div>`; };
function lastOf(k) {
  const l = Store.get('log', []), best = f => l.reduce((a, e) => f(e) ? Math.max(a, e.date) : a, 0);
  if (k === 'stretch') return best(e => e.kind === 'dehnen' || e.kind === 'dehnkraft');
  if (k === 'finger') return best(e => e.kind === 'finger');
  if (k === 'cardio') return sessions().reduce((a, s) => s.items.some(i => (machineById(i.mid) || {}).cardio) ? Math.max(a, s.date) : a, 0);
  const m = sessions().reduce((a, s) => s.items.some(i => { const x = machineById(i.mid); return x && mainArea(x, mVar(x, i.vid)) === k; }) ? Math.max(a, s.date) : a, 0);
  return k === 'abs' ? Math.max(m, best(e => !e.kind)) : m;
}
function stateText(k) {
  if (k === 'finger') { const l = lastOf(k); return l ? t('stLast', { d: agoText(l) }) : t('fingerSub'); }
  if (k === 'stretch') { const w = dWeek(dState()); return !w ? t('stretchSub') : w.upkeep ? t('dCardUpkeep') : t('dCardWeek', { n: w.n, of: DEHN_WEEKS }); }
  const st = k === 'cardio' ? { state: 'ready' } : Coach.areaState(coachCtx(), k), l = lastOf(k);
  if (st.state === 'part') return t('stPart'); if (st.state === 'spare') return t('stSpare');
  if (st.state === 'rest') return t('stRest');
  return l ? t('stLast', { d: agoText(l) }) : t('stReady');
}

/* ---------- tab bar and heads ---------- */
const TABS = [['hub', 'tabTrain', 'dumb'], ['koerper', 'tabBody', 'body'], ['k-stats', 'tabHist', 'hist']];
Object.assign(IC, {
  dumb: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 7v10M4 9v6M17 7v10M20 9v6M7 12h10"/></svg>',
  body: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="4.6" r="2.1"/><path d="M6 9.2c2 .7 4 1 6 1s4-.3 6-1M9.4 10v5L8.6 21M14.6 10v5l.8 6M9.4 15h5.2"/></svg>',
  hist: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M7 16v-4M12 16V6M17 16v-7"/></svg>',
  settings: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/></svg>'
});
const tabBar = on => `<nav class="tabbar">${TABS.map(([v, l, i]) => `<button class="${on === v ? 'on' : ''}" data-act="tab-go" data-v="${v}" ${on === v ? 'aria-current="page"' : ''}>${IC[i]}<span>${t(l)}</span></button>`).join('')}</nav>`;
const rootTop = title => `<header class="topbar root"><h1>${title}</h1><button class="icon-btn" data-act="settings" aria-label="${t('settings')}">${IC.settings}</button></header>`;
const histSeg = on => `<div class="seg small hist-seg"><button class="${on === 'k-stats' ? 'on' : ''}" data-act="tab-go" data-v="k-stats">${t('histStats')}</button><button class="${on === 'cal' ? 'on' : ''}" data-act="tab-go" data-v="cal">${t('histCal')}</button></div>`;
function setRoot(v) { if (S.sheet) closeSheet(); S.stack = [v]; S.view = v; S.edit = false; render(); $('#app').scrollTo({ top: 0 }); }

/* ---------- start page ---------- */
function renderHub() {
  const run = Store.get('ktrain', null), sg = Coach.suggest(coachCtx());
  const tiles = TILES.map(x => `<button class="tile" data-act="hub-area" data-v="${x.k}"><div class="tile-pic">${tilePic(x)}</div><b>${areaName(x.k)}</b><span>${stateText(x.k)}</span></button>`).join('');
  const today = sg.items.length ? `<button class="today-card" data-act="hub-area" data-v="all">
      <div class="today-pics">${sg.items.slice(0, 3).map(i => gymMedia(i.mid, i.vid, { thumb: true })).join('')}</div>
      <div class="today-txt"><b>${t('todayWhole')}</b><span>${exMin(sg.items.length, sg.minutes)} · ${t('goal_' + (S.settings.goal || 'muscle'))}</span></div><span class="lv-go">${IC.chev}</span></button>`
    : `<div class="today-card none"><div class="today-txt"><b>${t('todayNone')}</b><span>${t('todayNoneSub')}</span></div></div>`;
  $('#app').innerHTML = `${rootTop('Core Workout')}
  <main class="home hub">
    ${run ? `<button class="resume-card" data-act="k-resume"><b>${t('kResume')}</b><span>${t('kResumeSub', { n: run.items.length, a: run.areas.map(areaName).join(' + ') || t('todayWhole') })}</span>${IC.chev}</button>` : ''}
    <h2 class="sec first">${t('todayH')}</h2>${today}${spareLine(sg.spared)}
    <h2 class="sec">${t('areasH')}</h2><div class="tiles">${tiles}</div>
    <div class="hub-more"></div>
    <div class="tab-spacer"></div>
  </main>${tabBar('hub')}`;
}
function spareLine(sp) {
  if (!sp.length) return '';
  const k = { sore: 'spareSore', pain: 'sparePain', recent: 'spareRecent' };
  return `<button class="spare" data-act="tab-go" data-v="koerper"><b>${t('spareH')}</b><span>${sp.slice(0, 4).map(x => esc(t(k[x.why], { m: regName(x.muscle) }))).join(', ')}${sp.length > 4 ? ' …' : ''}</span></button>`;
}

/* ---------- one page for every area ---------- */
function openArea(key, o) {
  const areas = key === 'all' ? null : [key];
  S.av = Object.assign({ key, areas, list: [], spared: [], skipped: [], mode: key === 'abs' ? (S.settings.absMode || 'free') : 'gym' }, o);
  if (!S.av.list.length) refill();
  go('area');
}
function refill() { const s = Coach.suggest(coachCtx({ areas: S.av.areas })); S.av.list = s.items.map(i => ({ mid: i.mid, vid: i.vid })); S.av.spared = s.spared; S.av.skipped = []; }
const planOf = it => Coach.planSets(coachCtx(), it.mid, it.vid, 3);
function planText(it) {
  const p = planOf(it), m = machineById(it.mid);
  if (p.why === 'new') return t('noKg');
  const w = p.sets.filter(s => !s.w), a = [...new Set(w.map(s => num(s.kg)))];
  if (a.length === 1 && a[0] === 0) return t('bwOnly') + ' · ' + w.map(s => s.reps).join(', ');
  return w.map(s => fmtKg(num(s.kg)) + ' × ' + s.reps).join('   ') + (m.assist ? ' (' + t('kAssistS') + ')' : '');
}
const planMinutes = n => { const g = Coach.GOALS[S.settings.goal] || Coach.GOALS.muscle; return n ? Math.round(n * (3 * 45 + 2 * g.rest + 110) / 60) + 5 : 0; };
function exRow(it, i) {
  const m = machineById(it.mid), v = mVar(m, it.vid), why = planOf(it).why;
  return `<div class="k-row"><button class="k-open" data-act="k-info" data-i="${i}"><div class="thumb sm">${gymMedia(it.mid, it.vid, { thumb: true })}</div>
      <div class="lib-info"><b>${esc(mName(m))}</b>${varText(v).n ? `<span>${esc(varText(v).n)}</span>` : ''}<span class="k-plan">${esc(planText(it))}</span>${why === 'new' ? '' : `<span class="k-why">${t('why_' + why)}</span>`}</div></button>
    <div class="k-row-btns"><button data-act="k-swap" data-i="${i}" aria-label="${t('kSwap')}">${IC.swap}</button><button data-act="k-del" data-i="${i}" aria-label="${t('remove')}">${IC.x}</button></div></div>`;
}
function renderArea() {
  const a = S.av; if (!a) { setRoot('hub'); return; }
  const tile = TILES.find(x => x.k === a.key), first = a.list[0], title = a.title || areaName(a.key);
  const hero = `<div class="area-hero">${tile ? tilePic(tile) : first ? gymMedia(first.mid, first.vid, {}) : ''}</div>`;
  const seg = a.key === 'abs' ? `<div class="seg small"><button class="${a.mode === 'free' ? 'on' : ''}" data-act="abs-mode" data-v="free">${t('free')}</button><button class="${a.mode === 'gym' ? 'on' : ''}" data-act="abs-mode" data-v="gym">${t('gym')}</button></div>` : '';
  let body, foot = '';
  if (a.key === 'finger') {
    body = `<p class="lead">${t('fingerSub')}</p>`; foot = `<button class="primary" data-act="finger-open">${t('fingerOpen')}</button>`;
  } else if (a.key === 'cardio') {
    const marks = Coach.activeMarks(bodyMarks(), Date.now()), bad = m => Coach.blocked(coachCtx(), marks, m, m.vars[0]), list = MACHINES.filter(m => m.cardio);
    if (!a.pick || bad(machineById(a.pick))) a.pick = (list.find(m => !bad(m)) || list[0]).id;
    body = `${adjustRow('cardio')}<h3 class="sec in">${t('cardioPick')}</h3><div class="k-list">${list.map(m => { const b = bad(m), l = lastItem(m.id); return `<div class="k-row"><button class="k-open pickable ${a.pick === m.id ? 'on' : ''}" data-act="c-pick" data-v="${m.id}"><div class="thumb sm">${gymMedia(m.id, 'std', { thumb: true })}</div><div class="lib-info"><b>${esc(mName(m))}</b><span>${b ? esc(t('sparePain', { m: regName(b.region) })) : esc(I18N.lang === 'ko' ? m.useKo : m.useDe)}</span>${l ? `<span class="k-why">${t('lastTime', { d: agoText(l.date) })}</span>` : ''}</div><i class="radio"></i></button><div class="k-row-btns"><button data-act="k-show" data-mid="${m.id}" aria-label="${t('howto')}">${IC.info}</button></div></div>`; }).join('')}</div>`;
    foot = `<button class="primary" data-act="c-start">${t('cardioStart')}</button>`;
  } else if (a.key === 'abs' && a.mode === 'free') {
    body = homeBody();
  } else {
    const chips = a.key === 'all' ? `<h3 class="sec in">${t('wholeChips')}</h3><div class="type-chips">${AREAS.map(x => `<button class="tchip ${a.areas && a.areas.includes(x) ? 'on' : ''}" data-act="all-area" data-v="${x}">${areaName(x)}</button>`).join('')}</div>` : '';
    body = `${a.lead ? `<p class="lead">${a.lead}</p>` : ''}${adjustRow()}${spareLine(a.spared)}<h3 class="sec in">${t('planH')}<small>${exMin(a.list.length, planMinutes(a.list.length))}</small></h3>
      <div class="k-list">${a.list.map(exRow).join('') || `<p class="saved-empty">${t('planEmpty')}</p>`}</div><button class="add-btn" data-act="k-add">${t('addEx')}</button>${chips}`;
    foot = `<button class="primary" data-act="k-start" ${a.list.length ? '' : 'disabled'}>${t('startTrain')}</button>`;
  }
  $('#app').innerHTML = `${kTop('')}<main class="area">${hero}<div class="area-in"><h2 class="area-h">${esc(title)}</h2><p class="area-st">${a.key === 'all' || a.key === 'finger' || a.key.startsWith('relief') ? '' : stateText(a.key)}</p>${seg}${body}</div><div class="bottom-spacer"></div></main>${foot ? `<footer class="bottombar solo">${foot}</footer>` : ''}`;
}
function adjustRow(c) {
  const min = c ? (S.kplan.cmin || 20) : S.kplan.minutes, b = (d, s) => `<button data-act="${c ? 'c-min' : 'a-min'}" data-d="${d}" aria-label="${d < 0 ? 'minus' : 'plus'}">${s}</button>`;
  return `<div class="adjust"><div class="stepper-row"><span>${c ? t('cardioMin') : t('timeH')}</span><div class="stepper">${b(-1, '−')}<output>${min} min</output>${b(1, '+')}</div></div>
    ${c ? '' : `<button class="row-link" data-act="goal-open"><span>${t('goal')}</span><b>${t('goal_' + (S.settings.goal || 'muscle'))}</b>${IC.chev}</button>`}</div>`;
}
const _seg = (on, act, v, l) => `<button class="${on ? 'on' : ''}" data-act="${act}" data-v="${v}">${l}</button>`;
const sheetBox = (h, body, foot) => `<div class="grabber"></div><div class="sheet-head"><h3>${h}</h3></div><div class="sheet-scroll">${body}</div><div class="sheet-foot">${foot || `<button class="primary block" data-act="close">${t('close')}</button>`}</div>`;
SHEETS.goal = () => sheetBox(t('goalH'), `<div class="opts">${['muscle', 'strength', 'fit'].map(g => `<button class="opt ${(S.settings.goal || 'muscle') === g ? 'on' : ''}" data-act="goal-set" data-v="${g}"><span><b>${t('goal_' + g)}</b><small>${t('goalSub_' + g)}</small></span><i class="radio"></i></button>`).join('')}</div>`);

/* ---------- colours ---------- */
SHEETS.colors = () => {
  const c = Theme.get(), L = I18N.lang === 'ko' ? 'ko' : 'de';
  const pal = Object.entries(Theme.P).map(([id, p]) => `<button class="pal ${c.id === id ? 'on' : ''}" data-act="pal" data-v="${id}" style="--a:${p.c[0]};--b:${p.c[1]};--c:${p.c[2]};--d:${p.c[4]};--e:${p.c[5]}"><span class="pal-p"><i class="l1"></i><i class="l2"></i><i class="btn"></i></span><b>${p[L]}</b></button>`).join('');
  const sw = Theme.ACCENTS.map(a => `<button class="sw ${c.accent === a ? 'on' : ''}" data-act="acc" data-v="${a}" style="--s:${a}" aria-label="${a}"></button>`).join('');
  return sheetBox(t('colorsH'), `<div class="pals">${pal}</div><h4 class="sec in">${t('accentH')}</h4><div class="sws">${sw}<label class="sw own ${c.accent && !Theme.ACCENTS.includes(c.accent) ? 'on' : ''}" style="--s:${c.accent || Theme.P[c.id].c[4]}"><input type="color" id="acc-own" value="${c.accent || Theme.P[c.id].c[4]}" aria-label="${t('accentOwn')}">${IC.plus}</label></div>
    ${c.accent ? `<button class="ghost" data-act="acc" data-v="">${t('accentStd')}</button>` : ''}<p class="muted">${t('accentNote')}</p>`);
};
document.addEventListener('input', ev => { if (ev.target.id === 'acc-own') { Theme.set(Object.assign(Theme.get(), { accent: ev.target.value })); ev.target.parentElement.style.setProperty('--s', ev.target.value); } });
document.addEventListener('change', ev => { if (ev.target.id === 'acc-own') { rerender(); } });

/* ---------- actions ---------- */
Object.assign(ACT, {
  'tab-go': el => { const v = el.dataset.v; if (v === 'cal') { S.calSel = null; S.calMonth = null; } setRoot(v); },
  'hub-area': el => { const k = el.dataset.v; if (k === 'stretch') go('d-home'); else openArea(k); },
  'abs-mode': el => { S.av.mode = S.settings.absMode = el.dataset.v; saveSettings(); renderArea(); },
  'finger-open': () => { location.href = 'finger/index.html?v=' + (window.APP_VERSION || 1); },
  'all-area': el => { const a = S.av, v = el.dataset.v, l = a.areas || []; a.areas = l.includes(v) ? l.filter(x => x !== v) : [...l, v]; if (!a.areas.length) a.areas = null; refill(); const y = $('#app').scrollTop; renderArea(); $('#app').scrollTo(0, y); },
  'a-min': el => { S.kplan.minutes = Math.max(15, Math.min(120, S.kplan.minutes + 5 * +el.dataset.d)); saveKplan(); if (!S.av.fixed) refill(); renderArea(); },
  'c-min': el => { S.kplan.cmin = Math.max(5, Math.min(120, (S.kplan.cmin || 20) + 5 * +el.dataset.d)); saveKplan(); renderArea(); },
  'c-pick': el => { S.av.pick = el.dataset.v; const y = $('#app').scrollTop; renderArea(); $('#app').scrollTo(0, y); },
  'c-start': () => { S.av.list = [{ mid: S.av.pick, vid: 'std' }]; ACT['k-start'](); },
  'goal-open': () => openSheet({ type: 'goal' }),
  'goal-set': el => { S.settings.goal = el.dataset.v; saveSettings(); if (S.view === 'area' && S.av && !S.av.fixed && !['abs-free', 'cardio', 'finger'].includes(S.av.key)) refill(); rerender(); },
  'colors-open': () => openSheet({ type: 'colors' }),
  pal: el => { Theme.set({ id: el.dataset.v }); rerender(); },
  acc: el => { const c = Theme.get(); if (el.dataset.v) c.accent = el.dataset.v; else delete c.accent; Theme.set(c); rerender(); },
  'k-show': el => openSheet({ type: 'machine', mid: el.dataset.mid, vid: 'std' }),
  'k-info': el => { const it = S.av.list[+el.dataset.i]; openSheet({ type: 'machine', mid: it.mid, vid: it.vid, ctx: 'list', idx: +el.dataset.i }); },
  'k-swap': el => {
    const a = S.av, i = +el.dataset.i, cur = a.list[i], m = machineById(cur.mid), area = mainArea(m, mVar(m, cur.vid));
    const find = skip => Coach.suggest(coachCtx({ areas: [area], minutes: 120, skip })).items[0], inList = a.list.map(x => x.mid);
    a.skipped.push(cur.mid); let c = find([...inList, ...a.skipped]);
    if (!c) { a.skipped = [cur.mid]; c = find(inList); }
    if (!c) { toast(t('kNoAlt')); return; }
    a.list[i] = { mid: c.mid, vid: c.vid }; const y = $('#app').scrollTop; renderArea(); $('#app').scrollTo(0, y);
    toast(t('kSwapped', { a: mName(m), b: mName(machineById(c.mid)) }));
  },
  'k-del': el => { S.av.list.splice(+el.dataset.i, 1); const y = $('#app').scrollTop; renderArea(); $('#app').scrollTo(0, y); },
  'k-add': () => { S.kaddArea = S.av.areas && S.av.areas.length === 1 ? S.av.areas[0] : 'all'; openSheet({ type: 'kadd' }); },
  'k-add-one': el => { S.av.list.push({ mid: el.dataset.mid, vid: el.dataset.vid }); const y = $('#app').scrollTop; renderArea(); $('#app').scrollTo(0, y); renderSheet(false); toast(t('added', { n: mName(machineById(el.dataset.mid)) })); }
});
Object.assign(KVIEWS, { hub: renderHub, area: renderArea });
