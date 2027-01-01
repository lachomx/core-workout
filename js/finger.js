/* ===== Finger training in calendar, statistics and sync =====
   The finger app (finger/index.html, same origin) keeps its history in fw.history. Every entry is copied into cw_log as kind 'finger',
   id = start time. Deleted entries stay away through cw_tomb. Pure part tested in tests/finger.test.js. */
const Finger = (() => {
  const KEY = 'fw.history';
  const used = s => s.sec > 0 || s.done;
  function merge(log, hist, tomb) {
    const have = new Set(log.map(e => String(e.date))), dead = new Set(tomb);
    const add = (Array.isArray(hist) ? hist : []).filter(h => h && h.date && Array.isArray(h.ex) && !have.has(String(h.date)) && !dead.has('log:' + h.date)).map(h => ({
      date: h.date, sec: Math.round(h.dur || 0), done: h.ex.filter(x => x.sets.some(used)).length, n: h.ex.length, level: 'f', kind: 'finger', name: h.name, partial: h.partial || undefined
    }));
    return add.length ? [...log, ...add].sort((a, b) => b.date - a.date) : log;
  }
  const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  /* true = something new came in */
  function pull() {
    const log = Store.get('log', []), all = merge(log, read(), Store.get('tomb', []));
    if (all === log) return false;
    Store.set('log', all.slice(0, 1000)); return true;
  }
  function remove(date) { const h = read(); if (h.some(x => String(x.date) === date)) localStorage.setItem(KEY, JSON.stringify(h.filter(x => String(x.date) !== date))); }
  return { merge, pull, remove };
})();
if (typeof module !== 'undefined') module.exports = Finger;
else {
  Finger.pull();
  // coming back from the finger page without a reload (browser back, app switch)
  const again = () => { if (document.visibilityState === 'visible' && Finger.pull() && !S.sheet && ['hub', 'k-stats', 'cal', 'area'].includes(S.view)) render(); };
  window.addEventListener('pageshow', again); document.addEventListener('visibilitychange', again);
}
