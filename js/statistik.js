/* ===== Statistics (view 'k-stats', sheet 'mstat') =====
   Volume = kg × reps of all work sets (warm-up sets 'W' do not count); "pro Seite" doubles the kg.
   Strength per machine = estimated 1RM of the best set (Epley). Core workouts without machine count as minutes. */

S.statArea = 'all';
const WEEK = 7 * 864e5;
function weekStart(ts) { const d = new Date(ts); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d.getTime(); }
function weeks(n) { const w0 = weekStart(Date.now()), out = []; for (let i = n - 1; i >= 0; i--) out.push(weekStart(w0 - i * WEEK + WEEK / 2)); return out; }   // via mid-week: clocks change
const dm = ts => { const d = new Date(ts); return d.getDate() + '.' + (d.getMonth() + 1) + '.'; };

/* every work set with its area, machine and date */
function workSets(area) {
  const out = [];
  sessions().forEach(s => s.items.forEach(it => {
    const m = machineById(it.mid); if (!m) return;
    const v = mVar(m, it.vid), a = mainArea(m, v);
    if (area !== 'all' && a !== area) return;
    it.sets.forEach(x => { if (!x.w && num(x.reps)) out.push({ date: s.date, sid: s.id, mid: it.mid, vid: it.vid, a, as: !!m.assist, kg: kgEff(x, it.perSide), reps: num(x.reps) }); });
  }));
  return out;
}
/* assisted machines (more kg = easier) do not count as volume */
const volOf = x => x.as ? 0 : x.kg * x.reps;
function coreLog() { return Store.get('log', []).filter(e => !e.kind); }

/* single-series bar chart: thin bars, rounded tops, recessive grid, tap a bar for its value */
function barChart(id, vals, labels, unit) {
  const W = 340, H = 150, padL = 34, padB = 22, max = Math.max(1, ...vals);
  const nice = (() => { const p = Math.pow(10, Math.floor(Math.log10(max))); return Math.ceil(max / p) * p; })();
  const bw = (W - padL) / vals.length, barW = Math.min(16, bw * .55);
  const y = v => (H - padB) - v / nice * (H - padB - 8);
  const grid = [0, .5, 1].map(f => `<line x1="${padL}" x2="${W}" y1="${y(nice * f)}" y2="${y(nice * f)}" stroke="var(--line)"/>
    <text x="${padL - 6}" y="${y(nice * f) + 4}" text-anchor="end" font-size="10" fill="var(--muted)">${fmtKg(nice * f)}</text>`).join('');
  const bars = vals.map((v, i) => {
    const x = padL + i * bw + (bw - barW) / 2, h = Math.max(v ? 3 : 0, (H - padB) - y(v)), top = (H - padB) - h;
    const tip = `${labels[i]}: ${fmtKg(v)} ${unit}`;
    return `<g data-act="chart-tip" data-c="${id}" data-tip="${esc(tip)}"><rect x="${padL + i * bw}" y="0" width="${bw}" height="${H}" fill="transparent"/>
      ${v ? `<path d="M${x} ${H - padB} V${top + 4} q0 -4 4 -4 h${barW - 8} q4 0 4 4 V${H - padB}Z" fill="${i === vals.length - 1 ? 'var(--accent)' : 'var(--accent-mid)'}"/>` : ''}
      ${i % 3 === (vals.length - 1) % 3 ? `<text x="${padL + i * bw + bw / 2}" y="${H - 6}" text-anchor="middle" font-size="10" fill="var(--muted)">${labels[i]}</text>` : ''}</g>`;
  }).join('');
  const lastTip = `${labels[labels.length - 1]}: ${fmtKg(vals[vals.length - 1])} ${unit}`;
  return `<p class="chart-tip" id="tip-${id}">${esc(lastTip)}</p><svg viewBox="0 0 ${W} ${H}" class="chart">${grid}${bars}</svg>`;
}
/* line chart of one series (points ≥ 8 px, 2 px line) */
function lineChart(id, pts, unit) {
  const W = 340, H = 160, padL = 34, padB = 22, padR = 10;
  if (!pts.length) return '';
  const ys = pts.map(p => p.v), lo = Math.min(...ys), hi = Math.max(...ys), span = Math.max(1, hi - lo);
  const y0 = Math.max(0, lo - span * .25), y1 = hi + span * .25;
  const X = i => pts.length === 1 ? (padL + W - padR) / 2 : padL + i * (W - padL - padR) / (pts.length - 1);
  const Y = v => (H - padB) - (v - y0) / (y1 - y0) * (H - padB - 10);
  const grid = [y0, (y0 + y1) / 2, y1].map(v => `<line x1="${padL}" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${padL - 6}" y="${Y(v) + 4}" text-anchor="end" font-size="10" fill="var(--muted)">${Math.round(v)}</text>`).join('');
  const d = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.v).toFixed(1)).join(' ');
  const dots = pts.map((p, i) => `<g data-act="chart-tip" data-c="${id}" data-tip="${esc(dm(p.date) + ': ' + fmtKg(p.v) + ' ' + unit + (p.note ? ' · ' + p.note : ''))}">
      <circle cx="${X(i)}" cy="${Y(p.v)}" r="14" fill="transparent"/><circle cx="${X(i)}" cy="${Y(p.v)}" r="4.5" fill="var(--accent)" stroke="var(--bg)" stroke-width="2"/></g>`).join('');
  const lab = [0, pts.length - 1].filter((v, i, a) => a.indexOf(v) === i).map(i => `<text x="${X(i)}" y="${H - 6}" text-anchor="${i ? 'end' : 'start'}" font-size="10" fill="var(--muted)">${dm(pts[i].date)}</text>`).join('');
  const last = pts[pts.length - 1];
  return `<p class="chart-tip" id="tip-${id}">${esc(dm(last.date) + ': ' + fmtKg(last.v) + ' ' + unit + (last.note ? ' · ' + last.note : ''))}</p>
    <svg viewBox="0 0 ${W} ${H}" class="chart">${grid}<path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round"/>${dots}${lab}</svg>`;
}
function spark(vals) {
  if (vals.length < 2) return '<svg viewBox="0 0 70 26" class="spark"></svg>';
  const lo = Math.min(...vals), hi = Math.max(...vals), sp = Math.max(1e-6, hi - lo);
  const d = vals.map((v, i) => (i ? 'L' : 'M') + (i * 70 / (vals.length - 1)).toFixed(1) + ' ' + (22 - (v - lo) / sp * 18).toFixed(1)).join(' ');
  return `<svg viewBox="0 0 70 26" class="spark"><path d="${d}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>`;
}
/* best set per session of one machine (+ variant) */
function machineHistory(mid, vid) {
  const by = {}, as = !!machineById(mid).assist;   // assisted machines: least assistance is best
  workSets('all').filter(x => x.mid === mid && (!vid || x.vid === vid)).forEach(x => {
    const e = as ? x.kg : e1rm(x.kg, x.reps), b = by[x.sid];
    if (!b || (as ? e < b.v : e > b.v)) by[x.sid] = { date: x.date, v: e, kg: x.kg, reps: x.reps };
  });
  return Object.values(by).sort((a, b) => a.date - b.date);
}

function renderStats() {
  const area = S.statArea, ws = weeks(12), now = Date.now();
  const sets = workSets(area);
  const vol = ws.map(w => sets.filter(x => x.date >= w && x.date < w + WEEK).reduce((a, x) => a + volOf(x), 0));
  const lab = ws.map(dm);
  const last4 = now - 28 * 864e5, prev4 = now - 56 * 864e5;
  const s4 = sets.filter(x => x.date >= last4), sp4 = sets.filter(x => x.date >= prev4 && x.date < last4);
  const v4 = s4.reduce((a, x) => a + volOf(x), 0), vp4 = sp4.reduce((a, x) => a + volOf(x), 0);
  const core = area === 'all' ? calLog() : area === 'abs' ? coreLog() : [];   // 'all' = every training of the calendar
  const nTrain = (area === 'all' ? 0 : new Set(s4.map(x => x.sid)).size) + core.filter(e => e.date >= last4).length;
  const delta = vp4 ? Math.round((v4 / vp4 - 1) * 100) : null;
  const chips = ['all', ...AREAS].map(a => `<button class="${area === a ? 'on' : ''}" data-act="stat-area" data-v="${a}">${a === 'all' ? t('catAll') : areaName(a)}</button>`).join('');

  // development per area (only in "Alle")
  let areaRows = '';
  if (area === 'all') {
    const all = workSets('all');
    areaRows = AREAS.map(a => {
      const c = all.filter(x => x.a === a && x.date >= last4).reduce((s, x) => s + volOf(x), 0);
      const p = all.filter(x => x.a === a && x.date >= prev4 && x.date < last4).reduce((s, x) => s + volOf(x), 0);
      if (!c && !p) return '';
      const d = p ? Math.round((c / p - 1) * 100) : null;
      return `<button class="stat-row" data-act="stat-area" data-v="${a}"><b>${areaName(a)}</b><span>${fmtKg(c)} kg</span>
        <em class="${d == null ? '' : d >= 0 ? 'up' : 'down'}">${d == null ? t('statNew') : (d >= 0 ? '▲ +' : '▼ ') + d + ' %'}</em></button>`;
    }).join('');
  }
  // machines of this area
  const mids = [...new Set(sets.map(x => x.mid + '|' + x.vid))];
  const mrows = mids.map(k => {
    const [mid, vid] = k.split('|'), m = machineById(mid), v = mVar(m, vid), h = machineHistory(mid, vid);
    const first = h[0], last = h[h.length - 1], d = h.length > 1 ? Math.round((last.v / first.v - 1) * 100) : null;
    return { last: last.date, html: `<button class="stat-m" data-act="stat-m" data-mid="${mid}" data-vid="${vid}">
      <div class="thumb xs">${gymMedia(mid, vid, { thumb: true })}</div>
      <div class="lib-info"><b>${esc(mName(m))}</b><span>${esc(varText(v).n)} · ${t('statBest', { kg: fmtKg(last.kg), r: last.reps })}</span></div>
      ${spark(h.map(x => x.v))}<em class="${d == null ? '' : (m.assist ? d <= 0 : d >= 0) ? 'up' : 'down'}">${d == null ? '' : (d >= 0 ? '+' : '') + d + ' %'}</em></button>` };
  }).sort((a, b) => b.last - a.last).map(x => x.html).join('');

  const coreMin = core.length ? ws.map(w => Math.round(core.filter(e => e.date >= w && e.date < w + WEEK).reduce((a, e) => a + (e.sec || 0), 0) / 60)) : null;
  $('#app').innerHTML = `${rootTop(t('tabHist'))}
  <main class="stats-page pad">${histSeg('k-stats')}
    <div class="cat-chips">${chips}</div>
    <p class="muted stat-range">${t('statLast4')}</p>
    <div class="cal-stats"><div><b>${nTrain}</b><span>${t('statTrainings')}</span></div><div><b>${s4.length}</b><span>${t('kSets')}</span></div>
      <div><b>${fmtKg(v4)}</b><span>${t('kVolume')}${delta == null ? '' : `<br><em class="${delta >= 0 ? 'up' : 'down'}">${delta >= 0 ? '+' : ''}${delta} %</em>`}</span></div></div>
    <h3 class="home-label">${t('statVolWeek')}</h3>
    ${sets.length ? barChart('vol', vol, lab, 'kg') : `<p class="saved-empty">${t('statEmpty')}</p>`}
    ${coreMin && coreMin.some(Boolean) ? `<h3 class="home-label">${t(area === 'all' ? 'statMin' : 'statCore')}</h3>${barChart('core', coreMin, lab, t('min'))}` : ''}
    ${areaRows ? `<h3 class="home-label">${t('statAreas')}</h3><div class="stat-rows">${areaRows}</div>` : ''}
    ${mrows ? `<h3 class="home-label">${t('statMachines')}</h3><p class="muted">${t('statE1rm')}</p><div class="stat-ms">${mrows}</div>` : ''}
    <div class="tab-spacer"></div>
  </main>${tabBar('k-stats')}`;
}

SHEETS.mstat = sh => {
  const m = machineById(sh.mid), v = mVar(m, sh.vid), h = machineHistory(sh.mid, sh.vid);
  const rows = sessions().filter(s => s.items.some(i => i.mid === sh.mid && i.vid === sh.vid)).slice(0, 12).map(s => {
    const it = s.items.find(i => i.mid === sh.mid && i.vid === sh.vid);
    return `<div class="cal-entry"><div><b>${new Date(s.date).toLocaleDateString(I18N.lang === 'ko' ? 'ko-KR' : 'de-DE', { day: 'numeric', month: 'short', year: 'numeric' })}</b>
      <span>${it.sets.map(x => (x.w ? 'W ' : '') + (x.kg || 0) + '×' + x.reps).join(' · ')}${it.perSide ? ' · ' + t('kPerSideS') : ''}</span></div></div>`;
  }).join('');
  return `<div class="grabber"></div><div class="sheet-head"><h3>${esc(mName(m))}</h3></div>
    <div class="sheet-scroll"><p class="sticker-name">${esc(varText(v).n)}</p>
      <h4 class="label-blue mt">${t(m.assist ? 'statAssistT' : 'statE1rmT')}</h4>${lineChart('m', h.map(x => ({ date: x.date, v: x.v, note: fmtKg(x.kg) + ' kg × ' + x.reps })), 'kg')}
      <p class="muted">${t('statE1rm')}</p>
      <h4 class="label-blue mt">${t('statHistory')}</h4>${rows}</div>
    <div class="sheet-foot"><button class="primary block" data-act="close">${t('close')}</button></div>`;
};

Object.assign(ACT, {
  'stat-area': el => { S.statArea = el.dataset.v; renderStats(); $('#app').scrollTo({ top: 0 }); },
  'stat-m': el => openSheet({ type: 'mstat', mid: el.dataset.mid, vid: el.dataset.vid }),
  'chart-tip': el => { const p = document.getElementById('tip-' + el.dataset.c); if (p) p.textContent = el.dataset.tip; }
});
KVIEWS['k-stats'] = renderStats;
