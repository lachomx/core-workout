/* ===== View "Körper": 3D body, tap a place → sore / hurts / nothing =====
   Data: cw_koerper {marks: {region: {k: 'sore'|'pain', at}}} – stays on this device (not synced). Read by the coach through bodyMarks().
   Drawing: koerper3d.js. The mesh (koerper-netz.js, 1.2 MB) is loaded when the view is opened for the first time. Without WebGL the list below is enough. */
Object.assign(STR.de, {
  reg_neck: 'Nacken', reg_elbow: 'Ellbogen', reg_wrist: 'Handgelenk', reg_fingers: 'Finger und Hand', reg_hip: 'Hüfte', reg_knee: 'Knie', reg_ankle: 'Fuss und Sprunggelenk',
  bodyLead: 'Tippe auf eine Stelle, die Muskelkater hat oder zwickt. Dein Training plant darum herum.', bodyFront: 'Vorne', bodyBack: 'Hinten', bodyTurn: 'Zum Drehen ziehen',
  mkNone: 'Alles gut', mkSore: 'Muskelkater', mkPain: 'Zwickt oder schmerzt', mkNoneS: 'Markierung entfernen', mkSoreS: 'Wird 3 Tage geschont, danach automatisch wieder frei', mkPainS: 'Belastende Übungen bleiben weg, bis du die Markierung entfernst',
  bodyMarked: 'Markiert', bodyNone: 'Nichts markiert. Alle Bereiche sind frei.', bodyClear: 'Alle Markierungen entfernen', bodyList: 'Stelle aus der Liste wählen', helpBtn: 'Was hilft?', sinceToday: 'seit heute', sinceN: 'seit {n} Tagen', since1: 'seit gestern', soreLeft: 'noch etwa {n} h geschont',
  body3dNo: 'Die 3D-Ansicht läuft auf diesem Gerät nicht. Die Liste unten kann dasselbe.', bodyLoading: 'Körper wird geladen …', helpH: 'Hilfe bei Beschwerden'
});
Object.assign(STR.ko, {
  reg_neck: '목', reg_elbow: '팔꿈치', reg_wrist: '손목', reg_fingers: '손가락과 손', reg_hip: '고관절', reg_knee: '무릎', reg_ankle: '발과 발목',
  bodyLead: '근육통이 있거나 불편한 곳을 눌러 주세요. 그 부위를 피해서 운동을 짜 드려요.', bodyFront: '앞', bodyBack: '뒤', bodyTurn: '밀어서 돌리기',
  mkNone: '괜찮아요', mkSore: '근육통', mkPain: '불편하거나 아파요', mkNoneS: '표시 지우기', mkSoreS: '3일 동안 쉬고 그다음 자동으로 풀려요', mkPainS: '표시를 지울 때까지 부담되는 운동을 빼요',
  bodyMarked: '표시한 곳', bodyNone: '표시한 곳이 없어요. 모든 부위를 운동할 수 있어요.', bodyClear: '표시 모두 지우기', bodyList: '목록에서 고르기', helpBtn: '도움이 되는 것', sinceToday: '오늘부터', sinceN: '{n}일째', since1: '어제부터', soreLeft: '약 {n}시간 더 쉬기',
  body3dNo: '이 기기에서는 3D 보기가 안 돼요. 아래 목록으로 똑같이 할 수 있어요.', bodyLoading: '몸을 불러오는 중 …', helpH: '불편할 때 도움말'
});
const REG_GROUPS = [['neck', 'traps', 'shoulders', 'upperback', 'lats', 'lowerback'], ['chest', 'abs', 'obliques', 'biceps', 'triceps', 'elbow', 'forearms', 'wrist', 'fingers'], ['hip', 'hipflex', 'glutes', 'abductors', 'adductors', 'quads', 'hamstrings', 'knee', 'calves', 'ankle']];
const TONE = { neck: .5, shoulders: .45, abs: .4, hipflex: .75, adductors: .5, biceps: .1, triceps: .1, elbow: .6, wrist: .6, traps: .15, upperback: .5, lowerback: .5, glutes: .15, abductors: .5, hamstrings: .45, knee: .7, calves: .1, ankle: .5 };
let body3d = null, bodyAngle = 0;

function setMark(r, k) {
  const d = Store.get('koerper', {}) || {}; d.marks = Object.assign({}, d.marks);
  if (k) d.marks[r] = { k, at: d.marks[r] && d.marks[r].k === k ? d.marks[r].at : Date.now() }; else delete d.marks[r];
  Store.set('koerper', d);
}
const liveMarks = () => Coach.activeMarks(bodyMarks(), Date.now());
function bodyColor(r) {
  const m = liveMarks()[r], dark = !!Theme.P[Theme.get().id].dark;
  return m ? (m.k === 'pain' ? '#c8321f' : '#e3a33a') : Theme.mix(dark ? '#8b8a8d' : '#ddd8d3', dark ? '#55545a' : '#a79f99', TONE[r] || 0);   // neighbours differ a little, so the places are visible
}
function bodyMarkedHtml() {
  const mk = liveMarks(), ids = Object.keys(mk).sort((a, b) => (mk[a].k === 'pain' ? 0 : 1) - (mk[b].k === 'pain' ? 0 : 1));
  if (!ids.length) return `<p class="saved-empty">${t('bodyNone')}</p>`;
  const since = at => { const a = new Date(at), b = new Date(); a.setHours(0, 0, 0, 0); b.setHours(0, 0, 0, 0); const n = Math.round((b - a) / 864e5); return n <= 0 ? t('sinceToday') : n === 1 ? t('since1') : t('sinceN', { n }); };
  return `<div class="marks">${ids.map(r => `<div class="mark"><button class="mark-open" data-act="b-pick" data-v="${r}"><i class="dot ${mk[r].k}"></i><span class="lib-info"><b>${esc(regName(r))}</b><span>${t(mk[r].k === 'pain' ? 'mkPain' : 'mkSore')}, ${mk[r].k === 'pain' ? since(mk[r].at) : t('soreLeft', { n: Math.max(1, Math.round(Coach.SORE_H - (Date.now() - mk[r].at) / 36e5)) })}</span></span></button>${mk[r].k === 'pain' ? `<button class="pill" data-act="help-open" data-v="${r}">${t('helpBtn')}</button>` : `<button class="icon-btn" data-act="b-mark" data-r="${r}" data-v="" aria-label="${t('mkNoneS')}">${IC.x}</button>`}</div>`).join('')}</div>
    <button class="ghost" data-act="b-clear">${t('bodyClear')}</button>`;
}
function renderKoerper() {
  if (body3d) { body3d.destroy(); body3d = null; }
  $('#app').innerHTML = `${rootTop(t('tabBody'))}<main class="home body-page">
    <p class="lead">${t('bodyLead')}</p>
    <div class="body-stage"><canvas id="body3d" aria-label="${t('bodyLead')}"></canvas><p class="body-msg">${t('bodyLoading')}</p></div>
    <div class="body-legend"><span><i class="dot sore"></i>${t('mkSore')}</span><span><i class="dot pain"></i>${t('mkPain')}</span></div>
    <div class="body-tools"><div class="seg small"><button class="${Math.cos(bodyAngle) >= 0 ? 'on' : ''}" data-act="b-turn" data-v="0">${t('bodyFront')}</button><button class="${Math.cos(bodyAngle) < 0 ? 'on' : ''}" data-act="b-turn" data-v="1">${t('bodyBack')}</button></div></div>
    <h2 class="sec">${t('bodyMarked')}</h2><div id="body-marked" class="in-pad">${bodyMarkedHtml()}</div>
    <div class="in-pad"><button class="row-link card" data-act="b-list"><span>${t('bodyList')}</span>${IC.chev}</button></div>
    <h2 class="sec">${t('helpH')}</h2><div class="in-pad help-list">${Object.keys(HELP).map(r => `<button class="row-link" data-act="help-open" data-v="${r}"><span>${esc(helpName(r))}</span>${IC.chev}</button>`).join('')}</div>
    <div class="tab-spacer"></div></main>${tabBar('koerper')}`;
  loadMesh().then(() => {
    const cv = $('#body3d'); if (!cv || S.view !== 'koerper' || body3d) return;
    body3d = Body3D.mount(cv, { colors: bodyColor, dark: !!Theme.P[Theme.get().id].dark, angle: bodyAngle, onPick: r => openSheet({ type: 'mark', r }), onTurn: a => { bodyAngle = a; turnButtons(); }, onLost: bodyLost });
    bodyMsg(body3d ? t('bodyTurn') : t('body3dNo')); if (!body3d) $('.body-stage').classList.add('no3d');
  }).catch(() => { if (S.view === 'koerper') { bodyMsg(t('body3dNo')); const s = $('.body-stage'); if (s) s.classList.add('no3d'); } });
}
/* phones drop the 3D view in the background: build it again, give up after three times in a row */
let lostN = 0, lostAt = 0;
function bodyLost() {
  body3d = null; lostN = Date.now() - lostAt < 2e4 ? lostN + 1 : 1; lostAt = Date.now();
  if (lostN > 3) return bodyMsg(t('body3dNo'));
  const again = () => { if (document.hidden) return document.addEventListener('visibilitychange', again, { once: true }); if (S.view === 'koerper' && !body3d) render(); };
  setTimeout(again, 300);
}
const bodyMsg = x => { const el = $('.body-msg'); if (el) el.textContent = x; };
const turnButtons = () => document.querySelectorAll('.body-tools button').forEach((b, i) => b.classList.toggle('on', (Math.cos(bodyAngle) >= 0) === (i === 0)));
let meshP = null;
function loadMesh() {
  if (typeof BODY_MESH !== 'undefined') return Promise.resolve();
  return meshP = meshP || new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'js/koerper-netz.js?v=' + (window.APP_VERSION || 1); s.onload = ok; s.onerror = () => { meshP = null; s.remove(); no(new Error('mesh')); }; document.head.appendChild(s); });
}
SHEETS.mark = sh => {
  const cur = (liveMarks()[sh.r] || {}).k || '', o = (k, a, b) => `<button class="opt ${cur === k ? 'on' : ''}" data-act="b-mark" data-r="${sh.r}" data-v="${k}"><i class="dot ${k || 'none'}"></i><span><b>${t(a)}</b><small>${t(b)}</small></span><i class="radio"></i></button>`;
  return sheetBox(esc(regName(sh.r)), `<div class="opts">${o('sore', 'mkSore', 'mkSoreS')}${o('pain', 'mkPain', 'mkPainS')}${o('', 'mkNone', 'mkNoneS')}</div><button class="ghost" data-act="help-open" data-v="${sh.r}">${t('helpBtn')}</button>`);
};
SHEETS.marklist = () => { const mk = liveMarks(); return sheetBox(t('bodyList'), REG_GROUPS.map(g => `<div class="type-chips">${g.map(r => `<button class="tchip ${mk[r] ? 'mk-' + mk[r].k : ''}" data-act="b-pick" data-v="${r}">${esc(regName(r))}</button>`).join('')}</div>`).join('')); };
function afterMark() { const el = $('#body-marked'); if (el) el.innerHTML = bodyMarkedHtml(); if (body3d) body3d.colors(bodyColor); }
Object.assign(ACT, {
  'b-pick': el => openSheet({ type: 'mark', r: el.dataset.v }),
  'b-mark': el => { setMark(el.dataset.r, el.dataset.v); if (S.sheet) closeSheet(); afterMark(); },
  'b-clear': () => { Store.set('koerper', { marks: {} }); afterMark(); },
  'b-list': () => openSheet({ type: 'marklist' }),
  'b-turn': el => { bodyAngle = el.dataset.v === '1' ? Math.PI : 0; if (body3d) body3d.turn(bodyAngle); turnButtons(); }
});
KVIEWS.koerper = renderKoerper;
