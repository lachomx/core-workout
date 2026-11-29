/* Builds a fresh, time-based core routine that fits the chosen total duration,
   and avoids repeating recent routines.
   cfg = { minutes, work (sec per exercise), rest (sec), cats: [...], warm: bool, stretch: bool } */
const MAIN_CATS = ['rectus', 'oblique', 'lower', 'plank', 'stability', 'posterior'];
const DEFAULT_CFG = { minutes: 15, work: 40, rest: 20, cats: MAIN_CATS.slice(), warm: true, stretch: true };

function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

let _uid = 0;
function newUid() { return 'u' + Date.now().toString(36) + (_uid++).toString(36) + Math.random().toString(36).slice(2, 5); }

/* how many exercises fit: prep + n·work + (n−1)·rest ≤ total */
function planCount(cfg, prep) {
  if (cfg.count) return cfg.count;   // fixed number of exercises (level presets on the home screen)
  const T = cfg.minutes * 60 - prep;
  return Math.max(1, Math.floor((T + cfg.rest) / (cfg.work + cfg.rest)));
}
function planSeconds(cfg, prep) {
  const n = planCount(cfg, prep);
  return prep + n * cfg.work + (n - 1) * cfg.rest;
}

function makeItems(ex, work, rest) {
  if (ex.side) return ['L', 'R'].map(s => ({ uid: newUid(), id: ex.id + ':' + s, amt: work, rest }));
  return [{ uid: newUid(), id: ex.id, amt: work, rest }];
}

function shuffle(arr, rng) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

function buildRoutine(cfg, level, seed, lastMains, prep) {
  const rng = mulberry32(seed);
  const n = planCount(cfg, prep);
  const W = cfg.work, R = cfg.rest;
  let warmN = cfg.warm ? (n >= 8 ? 2 : 1) : 0;
  let strN = cfg.stretch ? (n >= 12 ? 3 : n >= 6 ? 2 : 1) : 0;
  if (n <= 3) { warmN = Math.min(warmN, n > 1 ? 1 : 0); strN = 0; }
  const mainN = Math.max(1, n - warmN - strN);
  const items = [], mains = [];

  // warm-up (standing moves)
  const warm = shuffle(EXERCISES.filter(e => e.cat === 'warmup' && e.minLv <= level), rng).slice(0, warmN);
  warm.forEach(e => items.push(...makeItems(e, W, R)));

  // main block — scored sequential pick from the chosen types
  const cats = cfg.cats.length ? cfg.cats : MAIN_CATS;
  let base = EXERCISES.filter(e => cats.includes(e.cat) && e.minLv <= level);
  if (!base.length) base = EXERCISES.filter(e => cats.includes(e.cat));
  let pool = base.slice(), count = 0;
  const prev = [];
  while (count < mainN) {
    if (!pool.length) pool = base.filter(e => e !== prev[prev.length - 1]);  // few types chosen → second round
    const left = mainN - count;
    let fits = pool.filter(e => !e.side || left >= 2);
    if (!fits.length) fits = base.filter(e => !e.side || left >= 2);
    if (!fits.length) break;
    let best = null, bestScore = -Infinity;
    for (const e of fits) {
      let s = rng();
      const p1 = prev[prev.length - 1], p2 = prev[prev.length - 2];
      if (p1 && e.pos === p1.pos) s += 0.35;                        // fewer floor transitions
      if (p1 && e.cat === p1.cat) s -= 0.25;
      if (p1 && p2 && e.cat === p1.cat && e.cat === p2.cat && cats.length > 1) s -= 5;
      if (lastMains.includes(e.id)) s -= 0.55;                      // avoid last routine
      if (prev.includes(e)) s -= 2;                                 // repeats only when needed
      if (s > bestScore) { bestScore = s; best = e; }
    }
    pool = pool.filter(e => e !== best);
    prev.push(best);
    mains.push(best.id);
    const its = makeItems(best, W, R);
    items.push(...its);
    count += its.length;
  }

  // cool-down stretches
  let remaining = strN;
  for (const e of shuffle(EXERCISES.filter(e => e.cat === 'stretch'), rng)) {
    if (remaining <= 0) break;
    const size = e.side ? 2 : 1;
    if (size > remaining) continue;
    items.push(...makeItems(e, W, R));
    remaining -= size;
  }
  return { v: 2, seed, level, items, mains, created: Date.now() };
}

function similarity(a, b) {
  if (!a.length || !b.length) return 0;
  const sb = new Set(b);
  const inter = a.filter(x => sb.has(x)).length;
  let sameOrder = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) if (a[i] === b[i]) sameOrder++;
  return Math.max(inter / Math.max(a.length, b.length), sameOrder / Math.min(a.length, b.length));
}

/* history: array of previous `mains` arrays (most recent first) */
function generateRoutine(cfg, level, history, prep) {
  const lastMains = history[0] || [];
  let best = null, bestSim = Infinity;
  for (let tries = 0; tries < 40; tries++) {
    const seed = (Math.random() * 2 ** 31) | 0;
    const r = buildRoutine(cfg, level, seed, lastMains, prep);
    const sim = history.length ? Math.max(...history.map(h => similarity(r.mains, h))) : 0;
    if (sim <= 0.6) return r;
    if (sim < bestSim) { bestSim = sim; best = r; }
  }
  return best;
}
