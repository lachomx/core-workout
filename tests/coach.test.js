/* node tests/coach.test.js – rules of js/coach.js (suggestions, recovery, load planning) */
const assert = require('assert');
const C = require('../js/coach.js');
const DAY = 864e5, NOW = new Date('2027-01-10T18:00:00').getTime();
const M = (id, prim, sec, x) => Object.assign({ id, prim, sec: sec || [], ok: true, vars: [{ id: 'std' }] }, x);
const AREA = { chest: 'chest', shoulders: 'shoulders', triceps: 'arms', biceps: 'arms', lats: 'back', upperback: 'back', lowerback: 'back', quads: 'legs', glutes: 'legs', hamstrings: 'legs', abs: 'abs', obliques: 'abs', forearms: 'arms' };
const CAT = [
  M('press', ['chest'], ['triceps', 'shoulders'], { tags: ['push'] }), M('fly', ['chest'], [], { tags: ['push', 'iso'] }),
  M('row', ['upperback'], ['biceps'], { tags: ['pull'] }), M('pull', ['lats'], ['biceps'], { tags: ['pull', 'overhead'] }),
  M('ohp', ['shoulders'], ['triceps'], { tags: ['push', 'overhead'] }), M('raise', ['shoulders'], [], { tags: ['iso'] }),
  M('legpress', ['quads', 'glutes'], [], { tags: ['knee'] }), M('squat', ['quads', 'glutes'], ['lowerback'], { tags: ['knee', 'axial'] }), M('legcurl', ['hamstrings'], [], { tags: ['iso'] }),
  M('crunch', ['abs'], [], { tags: ['flex'] }), M('curl', ['biceps'], ['forearms'], { tags: ['iso', 'elbow'] }), M('dipA', ['triceps'], ['chest'], { assist: true }),
  M('nophoto', ['chest'], [], { ok: true, off: true })
];
const ses = (daysAgo, items) => ({ id: NOW - daysAgo * DAY, date: NOW - daysAgo * DAY, items });
const it = (mid, sets, x) => Object.assign({ mid, vid: 'std', sets: sets.map(([kg, reps, w]) => ({ kg: String(kg), reps, w: !!w, done: true })) }, x);
const ctx = x => Object.assign({ machines: CAT, muscleArea: AREA, sessions: [], log: [], marks: {}, goal: 'muscle', minutes: 60, now: NOW }, x);
const T = {
  'no history: no invented weight'() { const p = C.planSets(ctx(), 'press', 'std'); assert(p.sets.every(s => s.kg === '')); assert.equal(p.why, 'new'); assert(p.sets[0].w); },
  'rising sets, warm-up first, top set last'() {
    const p = C.planSets(ctx({ sessions: [ses(5, [it('press', [[40, 12], [45, 10], [50, 8]])])] }), 'press', 'std'), k = p.sets.map(s => +s.kg);
    assert(p.sets[0].w && k[0] <= 30); for (let i = 1; i < k.length; i++) assert(k[i] >= k[i - 1]); assert.equal(k[k.length - 1], 50); assert.equal(p.why, 'keep');
  },
  'two reps above the target: weight goes up'() { const p = C.planSets(ctx({ sessions: [ses(5, [it('press', [[45, 10], [50, 10]])])] }), 'press', 'std'); assert.equal(+p.sets.at(-1).kg, 52.5); assert.equal(p.why, 'up'); },
  'legs go up in bigger steps'() { const p = C.planSets(ctx({ sessions: [ses(5, [it('legpress', [[100, 12]])])] }), 'legpress', 'std'); assert.equal(+p.sets.at(-1).kg, 105); },
  'clearly missed: weight goes down'() { const p = C.planSets(ctx({ sessions: [ses(5, [it('press', [[50, 4]])])] }), 'press', 'std'); assert(+p.sets.at(-1).kg < 50); assert.equal(p.why, 'down'); },
  'after a long break lighter'() { const p = C.planSets(ctx({ sessions: [ses(40, [it('press', [[50, 12]])])] }), 'press', 'std'); assert.equal(+p.sets.at(-1).kg, 45); assert.equal(p.why, 'break'); },
  'assisted machine: progress = less help, warm-up = more help'() { const p = C.planSets(ctx({ sessions: [ses(5, [it('dipA', [[40, 12]])])] }), 'dipA', 'std'); assert(+p.sets[0].kg > 40); assert.equal(+p.sets.at(-1).kg, 35); },
  'assisted machine never below zero'() { const p = C.planSets(ctx({ sessions: [ses(5, [it('dipA', [[0, 15]])])] }), 'dipA', 'std'); assert(p.sets.every(s => +s.kg >= 0)); },
  'light old warm-up sets do not count as top set'() { const p = C.planSets(ctx({ sessions: [ses(5, [it('press', [[60, 12, true], [50, 8]])])] }), 'press', 'std'); assert.equal(+p.sets.at(-1).kg, 50); },
  'comma numbers and empty weights'() { const p = C.planSets(ctx({ sessions: [ses(5, [it('press', [['42,5', 8]])])] }), 'press', 'std'); assert.equal(+p.sets.at(-1).kg, 42.5); const q = C.planSets(ctx({ sessions: [ses(5, [it('press', [['', 8]])])] }), 'press', 'std'); assert(q.sets.every(s => s.kg === '')); },
  'goal changes the repetitions'() { const r = g => C.planSets(ctx({ goal: g, sessions: [ses(5, [it('press', [[50, 8]])])] }), 'press', 'std').sets.at(-1).reps; assert(r('strength') < r('muscle') && r('muscle') < r('fit')); },
  'whole body: all big areas, no double exercise, fits the time'() { const d = C.suggest(ctx()); const a = new Set(d.items.map(i => i.area)); ['legs', 'back', 'chest'].forEach(x => assert(a.has(x), x)); assert.equal(new Set(d.items.map(i => i.mid)).size, d.items.length); assert(d.items.length >= 5 && d.items.length <= 8); assert(d.minutes <= 66); },
  'sore area is left out and named'() { const d = C.suggest(ctx({ marks: { chest: { k: 'sore', at: NOW - DAY } } })); assert(!d.items.some(i => i.area === 'chest')); assert(d.spared.some(s => s.muscle === 'chest' && s.why === 'sore')); },
  'soreness fades after 72 h, complaints stay'() { const m = { chest: { k: 'sore', at: NOW - 4 * DAY }, knee: { k: 'pain', at: NOW - 20 * DAY } }; const a = C.activeMarks(m, NOW); assert(!a.chest && a.knee); },
  'helper muscle sore: exercise loses against others'() { const d = C.suggest(ctx({ areas: ['back'], marks: { biceps: { k: 'sore', at: NOW } } })); assert(d.items.every(i => i.warn && i.warn.includes('biceps'))); },
  'complaint: forbidden load types never appear'() { for (const [r, tag] of [['lowerback', 'axial'], ['shoulders', 'overhead'], ['elbow', 'elbow']]) { const d = C.suggest(ctx({ marks: { [r]: { k: 'pain', at: NOW } } })); d.items.forEach(i => assert(!CAT.find(m => m.id === i.mid).tags?.includes(tag), r + ' ' + i.mid)); } },
  'trained yesterday: these muscles rest, others of the area stay possible'() { const d = C.suggest(ctx({ sessions: [ses(1, [it('legpress', [[100, 10], [100, 10], [100, 10]])])] })); assert(!d.items.some(i => ['legpress', 'squat'].includes(i.mid))); assert(d.spared.some(s => s.why === 'recent')); },
  'chosen area wins over the rest rule, not over soreness'() { const s = [ses(1, [it('legpress', [[100, 10], [100, 10]])])]; assert(C.suggest(ctx({ sessions: s, areas: ['legs'] })).items.length); assert.equal(C.suggest(ctx({ areas: ['chest'], marks: { chest: { k: 'sore', at: NOW } } })).items.length, 0); },
  'often used exercises come first'() { const s = [6, 13, 20, 27].map(d => ses(d, [it('fly', [[30, 10]])])); assert.equal(C.suggest(ctx({ sessions: s, areas: ['chest'], minutes: 12 })).items[0].mid, 'fly'); },
  'same movement pattern at most twice'() { const fam = ['a', 'b', 'c', 'd'].map(x => M(x, ['chest'], [], { fam: 'hp' })); assert.equal(C.suggest(ctx({ machines: [...fam, CAT[1]], areas: ['chest'], minutes: 90 })).items.length, 3); },
  'switched-off machines are never suggested'() { assert(!C.suggest(ctx({ areas: ['chest'], minutes: 90 })).items.some(i => i.mid === 'nophoto')); },
  'everything sore: empty list, no crash'() { const marks = {}; Object.keys(AREA).forEach(k => marks[k] = { k: 'sore', at: NOW }); assert.equal(C.suggest(ctx({ marks })).items.length, 0); },
  'broken old data does not crash'() { C.suggest(ctx({ sessions: [{ date: NOW, items: [{ mid: 'gone', vid: 'x', sets: [] }] }, { date: NOW }, null], marks: { chest: null } })); },
  'state of an area'() { assert.equal(C.areaState(ctx(), 'legs').state, 'ready'); assert.equal(C.areaState(ctx({ marks: { quads: { k: 'sore', at: NOW } } }), 'legs').state, 'part'); assert.equal(C.areaState(ctx({ marks: { chest: { k: 'sore', at: NOW } } }), 'chest').state, 'spare'); },
  'next set after a hard or easy set'() { assert(C.nextSet({ kg: 50, reps: 4 }, { kg: 50, reps: 10 }, 10).kg < 50); assert(C.nextSet({ kg: 50, reps: 16 }, { kg: 50, reps: 10 }, 10).kg > 50); assert.equal(C.nextSet({ kg: 50, reps: 10 }, { kg: 52.5, reps: 10 }, 10), null); }
};
let bad = 0; for (const [n, f] of Object.entries(T)) { try { f(); console.log('ok   ' + n); } catch (e) { bad++; console.log('FAIL ' + n + '\n     ' + (e.message || e).split('\n')[0]); } }
console.log(bad ? bad + ' failed' : 'all ' + Object.keys(T).length + ' passed'); process.exit(bad ? 1 : 0);
