/* Workout player: prep → work → rest → work … → finish, fully automatic.
   Timing is based on Date.now() end-times, so it stays correct after the app was in the background. */
window.Player = (function () {
  let st = null, timer = null, actx = null, wake = null;

  const PIC = {
    close: '<svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    closeW: '<svg width="26" height="26" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg>',
    fs: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 9V5a1 1 0 011-1h4M15 4h4a1 1 0 011 1v4M20 15v4a1 1 0 01-1 1h-4M9 20H5a1 1 0 01-1-1v-4"/></svg>',
    music: on => `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>${on ? '' : '<path d="M3 3l18 18" stroke="#ff3b30"/>'}</svg>`,
    spotify: '<svg width="28" height="28" viewBox="0 0 24 24"><circle cx="12" cy="12" r="11" fill="#1DB954"/><path d="M6.5 9.3c3.8-1.1 8-.8 11.2 1M7.2 12.4c3.1-.9 6.5-.6 9.2.9M7.8 15.3c2.5-.6 5.1-.4 7.3.8" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>',
    down: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 9l7 7 7-7"/></svg>',
    prev: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="4" y="5" width="3" height="14" rx="1"/><path d="M20 5.5v13a.8.8 0 01-1.2.7L8.6 12.7a.8.8 0 010-1.4l10.2-6.5a.8.8 0 011.2.7z"/></svg>',
    next: '<svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><rect x="17" y="5" width="3" height="14" rx="1"/><path d="M4 5.5v13a.8.8 0 001.2.7l10.2-6.5a.8.8 0 000-1.4L5.2 4.8A.8.8 0 004 5.5z"/></svg>',
    check: '<svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 12.5l5 5L19.5 7"/></svg>',
    list: '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M8 6h13M8 12h13M8 18h13"/><circle cx="3.5" cy="6" r="1" fill="#fff"/><circle cx="3.5" cy="12" r="1" fill="#fff"/><circle cx="3.5" cy="18" r="1" fill="#fff"/></svg>',
    pencil: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M3 17.2V21h3.8L17.9 9.9l-3.8-3.8L3 17.2zM20.7 7.1a1 1 0 000-1.4l-2.4-2.4a1 1 0 00-1.4 0l-1.9 1.9 3.8 3.8 1.9-1.9z"/></svg>'
  };

  /* ---------- audio / voice / haptics ---------- */
  /* Spotify / other music keeps playing: the audio session is "ambient" (mixes with other apps,
     never pauses them). Voice announcements only duck the music briefly (iOS behaviour).
     Videos are muted, so they never take the audio focus. */
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) { }
  function unlockAudio() {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
    } catch (e) { actx = null; }
  }
  /* original soft sine beeps, just louder (peak 0.9 instead of 0.35) */
  const BEEPS = { tick: [880, 0.12], go: [1046, 0.32], rest: [660, 0.32], done: [1318, 0.5] };
  function beep(kind) {
    if (!S.settings.sound || !actx) return;
    try {
      if (actx.state === 'suspended') actx.resume();
      const [freq, dur] = BEEPS[kind];
      const o = actx.createOscillator(), g = actx.createGain();
      o.type = 'sine'; o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, actx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.9, actx.currentTime + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, actx.currentTime + dur);
      o.connect(g).connect(actx.destination);
      o.start(); o.stop(actx.currentTime + dur + 0.02);
    } catch (e) { }
  }
  /* Voice: pre-recorded clips (voice/<lang>/<key>.m4a, made by stimme/stimmen.sh) played through Web Audio.
     iOS speechSynthesis stops Spotify; Web Audio in an "ambient" session mixes with it, so music keeps playing. */
  const clips = {};
  let voiceSrc = [];
  function clip(key) {
    const url = 'voice/' + I18N.lang + '/' + key + '.m4a?v=' + (window.APP_VERSION || '');
    if (!clips[url]) clips[url] = fetch(url).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
      .then(b => new Promise((ok, no) => actx.decodeAudioData(b, ok, no))).catch(() => null);
    return clips[url];
  }
  function nameKeys(id) {
    const e = exById(id); if (!e) return [];
    return e.side ? [e.id, e.side === 'L' ? 'left' : 'right'] : [e.id];
  }
  function preloadVoice() {
    if (!actx || !S.settings.voice) return;
    ['ready', 'go', 'restnext', 'done', 'c1', 'c2', 'c3', 'left', 'right'].forEach(clip);
    items().forEach(it => nameKeys(it.id).forEach(clip));
  }
  function stopVoice() { voiceSrc.forEach(x => { try { x.stop(); } catch (e) { } }); voiceSrc = []; }
  async function say(keys) {
    if (!S.settings.voice || !actx) return;
    stopVoice();
    const mine = voiceSrc = [];
    const bufs = await Promise.all(keys.map(clip));
    if (voiceSrc !== mine) return;              // a newer announcement started meanwhile
    if (actx.state === 'suspended') actx.resume();
    let at = actx.currentTime + 0.02;
    bufs.forEach(b => {
      if (!b) return;
      const src = actx.createBufferSource(), g = actx.createGain();
      src.buffer = b; g.gain.value = 1.4;
      src.connect(g).connect(actx.destination);
      src.start(at); at += b.duration + 0.12;
      mine.push(src);
    });
  }
  function buzz(p) { if (S.settings.vibrate && navigator.vibrate) try { navigator.vibrate(p); } catch (e) { } }
  async function requestWake() {
    try { if ('wakeLock' in navigator) wake = await navigator.wakeLock.request('screen'); } catch (e) { wake = null; }
  }
  document.addEventListener('visibilitychange', () => {
    if (st && !st.finished && document.visibilityState === 'visible') { requestWake(); tick(); }
  });

  /* ---------- phases ---------- */
  function buildPhases() {
    const items = S.routine.items;
    const ph = [{ k: 'prep', i: 0, dur: S.settings.prep }];
    items.forEach((it, i) => {
      ph.push({ k: 'work', i, dur: workSeconds(it) });
      if (i < items.length - 1 && it.rest > 0) ph.push({ k: 'rest', i: i + 1, from: i, dur: it.rest });
    });
    return ph;
  }
  const cur = () => st.phases[st.idx];
  const items = () => S.routine.items;

  function start() {
    unlockAudio();
    stopTimer();
    st = { phases: buildPhases(), idx: 0, paused: false, elapsed: 0, done: 0, lastNow: Date.now(), finished: false, lastSec: null };
    document.body.classList.add('in-player');
    preloadVoice();
    enter(0);
    requestWake();
    timer = setInterval(tick, 200);
  }

  function enter(idx) {
    st.idx = idx;
    if (st.done) Store.set('pdraft', entry(true));
    const ph = cur();
    st.endAt = Date.now() + ph.dur * 1000;
    st.lastSec = null;
    render();
    const name = exName(items()[ph.i].id);
    if (ph.k === 'prep') say(['ready', ...nameKeys(items()[ph.i].id)]);
    if (ph.k === 'work') { say(['go', ...nameKeys(items()[ph.i].id)]); buzz(120); }
    if (ph.k === 'rest') { say(['restnext', ...nameKeys(items()[ph.i].id)]); buzz([60, 60, 60]); }
  }

  function advance(countDone) {
    const ph = cur();
    if (ph.k === 'work' && countDone) st.done++;
    beep(ph.k === 'work' ? 'rest' : 'go');
    if (st.idx + 1 >= st.phases.length) return finish();
    enter(st.idx + 1);
  }

  function tick() {
    if (!st || st.finished) return;
    const now = Date.now();
    if (!st.paused) st.elapsed += now - st.lastNow;
    st.lastNow = now;
    if (st.paused) return;
    let guard = 0;
    while (!st.finished && now >= st.endAt && guard++ < 200) {
      const overflow = now - st.endAt;
      advance(true);
      if (st.finished) return;
      st.endAt -= overflow;
    }
    updateTime(now);
  }

  function updateTime(now) {
    const ph = cur();
    const remMs = Math.max(0, st.endAt - now);
    const sec = Math.ceil(remMs / 1000);
    const root = document.querySelector('.player');
    if (!root) return;
    root.querySelectorAll('[data-time]').forEach(el => el.textContent = ph.k === 'prep' ? sec : fmt(sec));
    root.querySelectorAll('[data-elapsed]').forEach(el => el.textContent = fmt(st.elapsed / 1000));
    const frac = 1 - remMs / (ph.dur * 1000);
    root.querySelectorAll('[data-prog]').forEach(el => el.style.width = (Math.min(1, Math.max(0, frac)) * 100) + '%');
    if (sec !== st.lastSec) {
      st.lastSec = sec;
      if (sec <= 3 && sec >= 1 && remMs > 0) {
        beep('tick'); buzz(40);
        // spoken "3, 2, 1" before the next exercise starts (end of rest / get-ready)
        if (ph.k !== 'work') say(['c' + sec]);
      }
    }
  }

  function pause() { if (!st || st.paused) return; tick(); st.paused = true; st.remain = st.endAt - Date.now(); markPaused(); }
  function resume() { if (!st || !st.paused) return; st.paused = false; st.endAt = Date.now() + st.remain; st.lastNow = Date.now(); markPaused(); }
  function markPaused() { const r = document.querySelector('.player'); if (r) r.classList.toggle('is-paused', !!st.paused); }

  function finish() {
    st.finished = true;
    stopTimer();
    say(['done']);
    beep('done');
    logWorkout(false);
    render();
  }
  /* calendar entry; an aborted workout counts once at least one exercise was done */
  function logWorkout(partial) {
    if (!st || st.logged) return;
    Store.set('pdraft', null);
    if (!st.done && (partial || st.elapsed < 60000)) return;   // only skipped through: no training
    st.logged = true;
    addLog(entry(partial));
  }
  function addLog(e) { Store.set('log', [e, ...Store.get('log', [])].slice(0, 1000)); }
  function entry(partial) {
    const r = S.routine, nm = r.name ? (typeof r.name === 'string' ? r.name : r.name[I18N.lang]) : '';
    return { date: Date.now(), sec: Math.round(st.elapsed / 1000), done: st.done, n: r.items.length, level: r.level ?? 0, name: nm || undefined, partial: partial || undefined, kind: r.kind || undefined, leg: (!partial && r.legSec) || undefined };
  }
  // the phone closed the app during a workout: what was done until then still counts
  const draft = Store.get('pdraft', null);
  if (draft) { Store.set('pdraft', null); addLog(draft); }

  function exit() {
    if (st && !st.finished) logWorkout(true);
    stopTimer();
    try { wake && wake.release(); } catch (e) { }
    wake = null;
    stopVoice();
    st = null;
    document.getElementById('player-root').innerHTML = '';
    document.body.classList.remove('in-player');
    if (S.routine && S.routine.onExit) S.routine.onExit(); else renderOverview();
  }
  function stopTimer() { if (timer) clearInterval(timer); timer = null; }

  function gotoWork(dir) {
    let j = st.idx + dir;
    while (j >= 0 && j < st.phases.length && st.phases[j].k !== 'work') j += dir;
    if (j < 0 || j >= st.phases.length) {
      if (dir > 0) return finish();
      j = st.phases.findIndex(p => p.k === 'work');
    }
    st.paused = false;
    enter(j);
  }

  /* ---------- rendering ---------- */
  function segments(activeIdx, inWork) {
    const n = items().length;
    let s = '';
    for (let i = 0; i < n; i++) {
      const full = i < activeIdx;
      const curr = inWork && i === activeIdx;
      s += `<i class="${full ? 'full' : ''}">${curr ? '<b data-prog></b>' : ''}</i>`;
    }
    return `<div class="segs">${s}</div>`;
  }

  function sideButtons() {
    return `<div class="p-side">
      <button class="round" data-act="p-fs" aria-label="fullscreen">${PIC.fs}</button>
      <a class="round spotify" href="spotify:" aria-label="${t('spotify')}">${PIC.spotify}</a>
      <button class="round" data-act="p-sound" aria-label="sound">${PIC.music(S.settings.sound || S.settings.voice)}</button>
      <button class="round" data-act="p-collapse" aria-label="pause">${PIC.down}</button>
    </div>`;
  }

  function render() {
    const root = document.getElementById('player-root');
    if (!st) { root.innerHTML = ''; return; }
    const n = items().length;
    if (st.finished) {
      const kcal = Math.round(st.elapsed / 60000 * ([5, 6.5, 8][S.routine.level] ?? 3));   // stretching (level d) ≈ 3 kcal/min
      root.innerHTML = `<div class="player finish">
        <div class="fin-hero">
          <div class="fin-badge">${PIC.check}</div>
          <h2>${t('finishTitle')}</h2><p>${t('finishSub')}</p>
        </div>
        <div class="fin-stats">
          <div><b>${fmt(st.elapsed / 1000)}</b><span>${t('statTime')}</span></div>
          <div><b>${st.done}/${n}</b><span>${t('statEx')}</span></div>
          <div><b>${kcal}</b><span>${t('statKcal')}</span></div>
        </div>
        <div class="p-foot"><button class="primary block" data-act="p-exit">${t('done')}</button></div>
      </div>`;
      return;
    }
    const ph = cur();
    const it = items()[ph.i];
    const ex = exById(it.id);
    const name = esc(exName(it.id));
    const helpBtn = light => `<button class="qbtn ${light ? 'light' : ''}" data-act="p-help" aria-label="help">${IC.q}</button>`;

    if (ph.k === 'rest') {
      root.innerHTML = `<div class="player rest ${st.paused ? 'is-paused' : ''}">
        <div class="rest-top">
          <div class="rest-bar"><button class="round ghostw" data-act="p-close" aria-label="close">${PIC.closeW}</button><button class="icon-btn" data-act="p-list" aria-label="list">${PIC.list}</button></div>
          <div class="rest-title">${t('pauseTitle')}</div>
          <div class="rest-time"><span data-time>${fmt(ph.dur)}</span><button class="edit-link" data-act="p-edit-rest">${PIC.pencil} ${t('edit')}</button></div>
          <div class="rest-btns"><button class="pill-soft" data-act="p-add20">+20s</button><button class="pill-white" data-act="p-skip">${t('skip')}</button></div>
          <div class="rest-next">
            <div class="label">${t('nextN', { n: ph.i + 1, t: n })}</div>
            <div class="row"><span class="nm">${name} ${helpBtn(true)}</span><span class="amt">${fmt(it.amt)}</span></div>
          </div>
        </div>
        <div class="rest-card">${figureSVG(it.id, { anim: true, frame: 0, thumb: true })}</div>
      </div>`;
    } else {
      const isPrep = ph.k === 'prep';
      const big = isPrep ? fmt(it.amt) : `<span data-time>${fmt(ph.dur)}</span>`;
      root.innerHTML = `<div class="player work ${isPrep ? 'prep' : ''} ${st.paused ? 'is-paused' : ''}">
        ${segments(ph.i, !isPrep)}
        <div class="p-head">
          <button class="round" data-act="p-close" aria-label="close">${PIC.close}</button>
          <div class="p-count"><b>${t('exercisesN', { n: ph.i + 1, t: n })}</b><span data-elapsed>${fmt(st.elapsed / 1000)}</span></div>
          <span class="spacer"></span>
        </div>
        ${sideButtons()}
        <div class="p-stage">${figureSVG(it.id, { anim: true, frame: 0, thumb: true })}</div>
        <div class="p-bottom">
          <div class="p-name">${name} ${helpBtn(false)}</div>
          <div class="p-big">${big}</div>
          ${isPrep ? '<div class="rep-bar ghost"></div>' : '<div class="rep-bar"><b data-prog></b></div>'}
          <div class="p-ctrl">
            <button class="circle" data-act="p-prev" aria-label="previous">${PIC.prev}</button>
            <button class="check-pill" data-act="p-check" aria-label="done">${PIC.check}</button>
            <button class="circle" data-act="p-next" aria-label="next">${PIC.next}</button>
          </div>
        </div>
        ${isPrep ? `<div class="prep-overlay">
          <div class="prep-title">${t('getReady')}</div>
          <div class="prep-num" data-time>${ph.dur}</div>
          <div class="prep-sub">${t('exerciseN', { n: 1, t: n })}</div>
          <div class="prep-name">${name} ${helpBtn(true)}</div>
          <button class="pill-start" data-act="p-start">${t('start')}</button>
          <a class="pill-spotify" href="spotify:">${PIC.spotify} ${t('spotify')}</a>
        </div>` : ''}
      </div>`;
    }
    Anim.scan(root);
    updateTime(Date.now());
  }

  /* ---------- player sheets ---------- */
  SHEETS.ppause = () => `<div class="grabber"></div>
    <div class="sheet-head"><h3>${t('paused')}</h3></div>
    <div class="action-list">
      <button class="strong" data-act="p-resume">${t('resume')}</button>
      <button data-act="p-restart">${t('restart')}</button>
      <button class="danger" data-act="p-quit">${t('quit')}</button>
    </div><div class="sheet-foot"></div>`;

  SHEETS.plist = () => {
    const ph = cur();
    return `<div class="grabber"></div>
    <div class="sheet-head"><h3>${t('plan')}</h3></div>
    <div class="sheet-scroll">${items().map((it, i) => `
      <div class="plan-row ${i < ph.i ? 'past' : ''} ${i === ph.i ? 'now' : ''}">
        <div class="thumb xs">${figureSVG(it.id, { thumb: true })}</div>
        <div><b>${esc(exName(it.id))}</b><span>${amtText(it)}</span></div>
      </div>`).join('')}</div>
    <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
  };

  function openPause() {
    pause();
    openSheet({ type: 'ppause', onClose: () => { resume(); } });
  }

  const actions = {
    'p-start': () => advance(false),
    'p-check': () => { if (cur().k === 'work') advance(true); },
    'p-next': () => gotoWork(1),
    'p-prev': () => gotoWork(-1),
    'p-skip': () => advance(false),
    'p-add20': () => { st.endAt += 20000; cur().dur += 20; updateTime(Date.now()); },
    'p-close': openPause,
    'p-collapse': openPause,
    'p-resume': () => closeSheet(),
    'p-restart': () => { S.sheet.onClose = null; closeSheet(); logWorkout(true); start(); },
    'p-quit': () => { S.sheet.onClose = null; closeSheet(); exit(); },
    'p-exit': () => exit(),
    'p-sound': () => {
      const on = !(S.settings.sound || S.settings.voice);
      S.settings.sound = on; S.settings.voice = on; saveSettings();
      if (!on) stopVoice();
      render();
    },
    'p-fs': () => {
      const d = document;
      try {
        if (d.fullscreenElement) d.exitFullscreen();
        else (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen).call(d.documentElement);
      } catch (e) { }
    },
    'p-list': () => openSheet({ type: 'plist' }),
    'p-help': () => {
      pause();
      openSheet({ type: 'detail', uid: items()[cur().i].uid, tab: 'howto', readonly: true, onClose: () => { resume(); render(); } });
    },
    'p-edit-rest': () => {
      const ph = cur();
      openSheet({ type: 'rest', uid: items()[ph.from].uid, ctx: 'player' });
    }
  };

  return {
    start, actions,
    /* shared with the machine training (kraft.js): same audio session, beeps, haptics, wake lock */
    sound: { unlock: unlockAudio, beep, buzz, wake: requestWake, sleep() { try { if (wake) wake.release(); } catch (e) { } wake = null; } },
    adjustRest(deltaSec) {
      if (!st || cur().k !== 'rest') return;
      const nd = Math.max(1, cur().dur + deltaSec);
      const diff = nd - cur().dur;
      cur().dur = nd;
      if (st.paused) st.remain += diff * 1000; else st.endAt += diff * 1000;
      updateTime(Date.now());
    }
  };
})();
