/* ===== Coach: what to train today and with how much weight (pure logic, no DOM; tests/coach.test.js) =====
   ctx = { machines, muscleArea, sessions, log, marks, goal, minutes, areas|null, now, skip: [mid] }
   marks = { region: {k: 'sore'|'pain', at} }. Regions are muscle ids plus the joints neck, elbow, wrist, fingers, hip, knee, ankle.
   Sources for the rules: recherche/beschwerden/quellen.md. */
const Coach = (() => {
  const DAY = 864e5, SORE_H = 72, REST_H = 44;
  const GOALS = {            // reps per work set, rest in seconds
    muscle: { reps: [12, 10, 8], rest: 120 },
    strength: { reps: [6, 5, 4], rest: 180 },
    fit: { reps: [15, 12, 12], rest: 75 }
  };
  /* load types that are left out while a region hurts (not: everything for that region – training goes on around it) */
  const PAIN_TAGS = {
    neck: ['overhead', 'axial', 'shrug'], shoulders: ['overhead', 'deepshoulder'], elbow: ['elbow', 'hang', 'grip'], wrist: ['grip', 'hang', 'wristload'], fingers: ['grip', 'hang'],
    lowerback: ['axial', 'hinge', 'flex', 'twist'], hip: ['deephip', 'hipflex'], knee: ['deepknee', 'kneeiso', 'impact'], ankle: ['impact', 'calf']
  };
  /* a painful muscle region is treated like its joint */
  const PAIN_AS = { traps: 'neck', forearms: 'elbow', glutes: 'hip', adductors: 'hip', hipflex: 'hip', quads: 'knee', calves: 'ankle', upperback: 'neck' };
  const ORDER = ['legs', 'back', 'chest', 'shoulders', 'abs', 'arms'];
  const num = v => { const x = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(x) ? x : null; };
  const list = ctx => (ctx.sessions || []).filter(s => s && Array.isArray(s.items));
  const mById = (ctx, id) => ctx.machines.find(m => m.id === id);
  const varOf = (m, vid) => m.vars.find(v => v.id === vid) || m.vars[0];
  const muscles = (m, v) => ({ prim: (v && v.prim) || m.prim, sec: (v && v.sec) || m.sec || [] });
  const tagsOf = (m, v) => [...(m.tags || []), ...((v && v.tags) || [])];
  const r25 = x => Math.round(x / 2.5) * 2.5;

  function activeMarks(marks, now) {
    const out = {};
    for (const k in marks || {}) { const m = marks[k]; if (m && (m.k === 'pain' || (m.k === 'sore' && now - m.at < SORE_H * 36e5))) out[k] = m; }
    return out;
  }
  function last(ctx, mid, vid) {
    let best = null;
    list(ctx).forEach(s => s.items.forEach(i => { if (i.mid === mid && (!vid || i.vid === vid) && (i.sets || []).length && (!best || s.date > best.date)) best = { date: s.date, it: i }; }));
    return best;
  }

  /* ---------- weights: warm-up, then rising sets up to the top set ---------- */
  function planSets(ctx, mid, vid, nWork) {
    const m = mById(ctx, mid), g = GOALS[ctx.goal] || GOALS.muscle, n = nWork || 3;
    const reps = Array.from({ length: n }, (_, i) => g.reps[Math.max(0, Math.min(g.reps.length - 1, i + g.reps.length - n))]);
    const mk = (kg, r, w) => ({ kg: kg === '' ? '' : String(kg), reps: r, w: !!w, done: false });
    const l = last(ctx, mid, vid), work = l ? l.it.sets.filter(s => !s.w && num(s.kg) != null && num(s.reps)) : [];
    if (!work.length) return { why: 'new', sets: [mk('', 12, true), ...reps.map(r => mk('', r))] };
    const legs = ctx.muscleArea[muscles(m, varOf(m, vid)).prim[0]] === 'legs', step = legs || m.assist ? 5 : 2.5, target = reps[n - 1];
    const top = work.reduce((a, s) => { const k = num(s.kg), b = num(a.kg); return (m.assist ? k < b : k > b) || (k === b && num(s.reps) > num(a.reps)) ? s : a; });
    let kg = num(top.kg), why = 'keep'; const r = num(top.reps), days = (ctx.now - l.date) / DAY, easier = f => m.assist ? r25(kg + Math.max(5, kg * (1 - f))) : r25(kg * f);
    if (days > 60) { kg = easier(.8); why = 'break'; }
    else if (days > 21) { kg = easier(.9); why = 'break'; }
    else if (r >= target + 2) { kg = Math.max(0, m.assist ? kg - step : kg + step); why = 'up'; }
    else if (r < target - 2) { kg = easier(.95); if (!m.assist && kg >= num(top.kg)) kg = Math.max(0, num(top.kg) - 2.5); why = 'down'; }
    if (!m.assist && num(top.kg) === 0) kg = 0;                                    // body weight stays body weight
    const share = i => 1 - .05 * (n - 1 - i);
    const at = f => m.assist ? r25(kg + (1 - f) * 50) : Math.min(kg, r25(kg * f));
    return { why, kg, sets: [mk(m.assist ? r25(kg + 20) : r25(kg * .5), 12, true), ...reps.map((x, i) => mk(i === n - 1 ? kg : at(share(i)), x))] };
  }
  /* during training: was the finished set far from its target, adapt the next one. null = leave it */
  function nextSet(done, next, target, assist) {
    const kg = num(done.kg), r = num(done.reps), nk = num(next.kg); if (kg == null || !r || nk == null) return null;
    const s = assist ? -1 : 1;
    if (r <= target - 4) return { kg: Math.max(0, r25(assist ? Math.max(nk, kg) + 5 : Math.min(nk, kg) * .9)) };
    if (r >= target + 5) return { kg: Math.max(0, Math.max(s * nk, s * (kg + s * 2.5)) * s) };
    return null;
  }

  /* ---------- state of the body ---------- */
  function lastHard(ctx) {            // muscle → time of the last session with at least 2 work sets for it
    const out = {};
    list(ctx).forEach(s => { const c = {}; s.items.forEach(i => { const m = mById(ctx, i.mid); if (m) muscles(m, varOf(m, i.vid)).prim.forEach(p => c[p] = (c[p] || 0) + (i.sets || []).filter(x => !x.w).length); }); for (const p in c) if (c[p] >= 2) out[p] = Math.max(out[p] || 0, s.date); });
    return out;
  }
  function blocked(ctx, marks, m, v) {  // reason why an exercise is out, or null
    const { prim } = muscles(m, v), tags = tagsOf(m, v);
    for (const p of prim) if (marks[p] && marks[p].k === 'sore') return { why: 'sore', region: p };
    for (const r in marks) if (marks[r].k === 'pain') { const t = PAIN_TAGS[PAIN_AS[r] || r] || []; if (tags.some(x => t.includes(x))) return { why: 'pain', region: r }; if (prim[0] === r && !tags.includes('relief')) return { why: 'pain', region: r }; }
    return null;
  }
  const secPer = ctx => { const g = GOALS[ctx.goal] || GOALS.muscle; return 3 * 45 + 2 * g.rest + 110; };      // work, rests, warm-up set and change of machine
  function areaState(ctx, area) {
    const marks = activeMarks(ctx.marks, ctx.now), hard = lastHard(ctx);
    const own = Object.keys(ctx.muscleArea).filter(k => ctx.muscleArea[k] === area), cand = ctx.machines.filter(m => !m.off).flatMap(m => m.vars.map(v => ({ m, v }))).filter(x => ctx.muscleArea[muscles(x.m, x.v).prim[0]] === area);
    const free = cand.filter(x => !blocked(ctx, marks, x.m, x.v)), marked = Object.keys(marks).filter(k => own.includes(k)), date = Math.max(0, ...own.map(k => hard[k] || 0));
    const state = cand.length && !free.length ? 'spare' : free.length < cand.length ? 'part' : date && ctx.now - date < REST_H * 36e5 ? 'rest' : 'ready';
    return { state, marked, last: date || null };
  }

  /* ---------- suggestion ---------- */
  function suggest(ctx) {
    const marks = activeMarks(ctx.marks, ctx.now), hard = lastHard(ctx), areas = ctx.areas && ctx.areas.length ? ctx.areas : null, spared = [], seen = new Set(), by = {};
    const spare = (muscle, why) => { if (!seen.has(muscle)) { seen.add(muscle); spared.push({ muscle, why }); } };
    Object.keys(marks).forEach(k => spare(k, marks[k].k));
    const uses = {}; list(ctx).forEach(s => { if (ctx.now - s.date < 180 * DAY) s.items.forEach(i => { const k = i.mid + ':' + i.vid; uses[k] = (uses[k] || 0) + 1; uses[i.mid] = (uses[i.mid] || 0) + 1; }); });
    const recent = {};                // hard sets per area in the last 10 days
    list(ctx).forEach(s => { if (ctx.now - s.date < 10 * DAY) s.items.forEach(i => { const m = mById(ctx, i.mid); if (m) { const a = ctx.muscleArea[muscles(m, varOf(m, i.vid)).prim[0]]; recent[a] = (recent[a] || 0) + (i.sets || []).filter(x => !x.w).length; } }); });
    ctx.machines.forEach(m => {
      if (m.off || m.cardio || (ctx.skip || []).includes(m.id)) return;
      let best = null;
      m.vars.forEach(v => {
        const { prim, sec } = muscles(m, v), area = ctx.muscleArea[prim[0]];
        if (areas && !areas.includes(area)) return;
        if (blocked(ctx, marks, m, v)) return;
        if (!areas) { const p = prim.find(x => hard[x] && ctx.now - hard[x] < REST_H * 36e5); if (p) { spare(p, 'recent'); return; } }
        const warn = sec.filter(x => marks[x]), tags = tagsOf(m, v);
        const sc = (m.ok ? 1 : 0) + Math.min(2, (uses[m.id + ':' + v.id] || 0) * .5) + Math.min(.6, (uses[m.id] || 0) * .15) + (tags.includes('iso') ? 0 : .8) + (tags.includes('free') ? -.3 : 0) - (tags.includes('rare') ? 1.5 : 0) - warn.length * 1.2 - m.vars.indexOf(v) * .05;
        if (!best || sc > best.sc) best = { mid: m.id, vid: v.id, area, prim: prim[0], iso: tags.includes('iso'), warn, sc, fam: m.fam || v.fam || m.id };
      });
      if (best) (by[best.area] = by[best.area] || []).push(best);
    });
    Object.values(by).forEach(l => l.sort((a, b) => b.sc - a.sc));
    const max = Math.max(1, Math.min(10, Math.floor(((ctx.minutes || 60) - (ctx.minutes > 20 ? 5 : 0)) * 60 / secPer(ctx)))), items = [];
    const order = (areas || ORDER).filter(a => by[a]).sort((a, b) => areas ? 0 : (recent[a] || 0) - (recent[b] || 0) || ORDER.indexOf(a) - ORDER.indexOf(b));
    for (let round = 0; items.length < max && round < 10; round++) {
      let took = false;
      for (const a of order) {
        if (items.length >= max) break;
        if (!areas && round > 0 && a === 'abs') continue;                            // one abs exercise is enough in a whole-body session
        const had = items.filter(i => i.area === a).map(i => i.prim), pool = by[a].filter(x => items.filter(i => i.fam === x.fam).length < (areas ? 2 : 1)), c = pool.find(x => !items.includes(x) && !had.includes(x.prim)) || pool.find(x => !items.includes(x));
        if (c) { items.push(c); took = true; }
      }
      if (!took) break;
    }
    // big exercises first, abs last
    items.sort((a, b) => (a.area === 'abs') - (b.area === 'abs') || a.iso - b.iso);
    items.forEach(i => { const p = planSets(ctx, i.mid, i.vid); i.plan = p.sets; i.why = p.why; });
    return { items, spared, minutes: Math.round(items.length * secPer(ctx) / 60) + (items.length ? 5 : 0), rest: (GOALS[ctx.goal] || GOALS.muscle).rest };
  }
  return { GOALS, PAIN_TAGS, PAIN_AS, SORE_H, activeMarks, planSets, nextSet, areaState, suggest, last, blocked, tagsOf };
})();
if (typeof module !== 'undefined') module.exports = Coach;
