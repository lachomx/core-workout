/* Run: node --test tests/ */
const test = require('node:test');
const assert = require('node:assert');
const C = require('../js/challenge-core.js');

const TZ = 'Europe/Berlin';
const START = '2026-12-01';
const day = n => C.addDays(START, n - 1);              // day(1) = start day
const at = (n, h = 18) => new Date(day(n) + 'T' + String(h).padStart(2, '0') + ':00:00+01:00').getTime();
const core = days => days.map(n => ({ date: at(n), sec: 600, done: 10, n: 10, level: 0 }));
const ch = (areas, days = 30) => ({ id: 1, days, areas, start: START });
const run = (c, log, sessions, todayN) => C.state(c, C.activity(log, sessions || [], TZ), day(todayN));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);

test('5 Tage am Stück: Serie 5, Joker frei', () => {
  const s = run(ch(['abs']), core(range(1, 5)), [], 5);
  assert.strictEqual(s.count, 5);
  assert.strictEqual(s.jokerLeft, 1);
  assert.deepStrictEqual(s.fire, range(1, 5).map(day));
});

test('Tag 3 ausgelassen, Tag 4 trainiert: Serie läuft weiter, Joker verbraucht', () => {
  const s = run(ch(['abs']), core([1, 2, 4, 5]), [], 5);
  assert.strictEqual(s.count, 4);
  assert.deepStrictEqual(s.jokers, [day(3)]);
  assert.strictEqual(s.jokerLeft, 0);
});

test('Tag 3 und 4 ausgelassen: Serie weg, keine Feuer', () => {
  const s = run(ch(['abs']), core([1, 2]), [], 5);
  assert.strictEqual(s.count, 0);
  assert.deepStrictEqual(s.fire, []);
  assert.deepStrictEqual(s.lastReset, { day: day(4), lost: 2 });
});

test('Joker verbraucht, später wieder ein Tag ausgelassen: Serie weg', () => {
  const s = run(ch(['abs']), core([1, 2, 4, 5, 6, 8, 9]), [], 9);
  assert.deepStrictEqual(s.lastReset, { day: day(7), lost: 5 });
  assert.deepStrictEqual(s.fire, [day(8), day(9)]);   // days 1–6 are gone, 8 and 9 are a new series
});

test('nach dem Reset startet das nächste Training eine neue Serie mit freiem Joker', () => {
  const s = run(ch(['abs']), core([1, 2, 5, 6]), [], 6);
  assert.deepStrictEqual(s.fire, [day(5), day(6)]);
  assert.strictEqual(s.jokerLeft, 1);
});

test('Training im falschen Bereich zählt nicht', () => {
  const sessions = [{ date: at(1), areas: ['legs'] }, { date: at(2), areas: ['legs'] }];
  const s = run(ch(['abs']), [], sessions, 2);
  assert.strictEqual(s.count, 0);
});

test('kombinierte Challenge Brust + Rücken: Rücken-Training zählt', () => {
  const sessions = [{ date: at(1), areas: ['chest'] }, { date: at(2), areas: ['back'] }, { date: at(3), areas: ['back', 'arms'] }];
  const s = run(ch(['chest', 'back'], 100), [], sessions, 3);
  assert.strictEqual(s.count, 3);
});

test('Stretching: Dehn-Einheiten zählen, Bauch-Workouts nicht', () => {
  const log = [{ date: at(1), kind: 'dehnen', done: 6 }, { date: at(2), kind: 'dehnkraft', done: 2 }, { date: at(3), done: 10 }];
  const s = run(ch(['stretch']), log, [], 4);
  assert.strictEqual(s.count, 2);
  assert.deepStrictEqual(s.jokers, [day(3)]);
});

test('heute noch kein Training: kein Fehltag, aber Warnung wenn der Joker weg ist', () => {
  const a = run(ch(['abs']), core([1, 2, 3]), [], 4);
  assert.strictEqual(a.count, 3); assert.strictEqual(a.jokerLeft, 1); assert.strictEqual(a.danger, false);
  const b = run(ch(['abs']), core([1, 3]), [], 4);
  assert.strictEqual(b.count, 2); assert.strictEqual(b.danger, true);
});

test('30 geschaffte Tage: abgeschlossen', () => {
  const s = run(ch(['abs']), core(range(1, 31).filter(n => n !== 10)), [], 35);
  assert.strictEqual(s.status, 'completed');
  assert.strictEqual(s.count, 30);
  assert.strictEqual(s.completed, day(31));
});

test('abgebrochenes Training ohne Übung zählt nicht', () => {
  const s = run(ch(['abs']), [{ date: at(1), partial: true, done: 0 }], [], 1);
  assert.strictEqual(s.count, 0);
});

test('Tagesgrenze in der Zeitzone: 23:30 und 00:30 sind zwei Tage', () => {
  const log = [{ date: at(1, 23) + 30 * 6e4, done: 5 }, { date: at(2, 0) + 30 * 6e4, done: 5 }];
  const s = run(ch(['abs']), log, [], 2);
  assert.strictEqual(s.count, 2);
});

test('Erinnerung: nur wenn heute noch offen, Warnung hat Vorrang', () => {
  const names = c => c.areas.join('+');
  const c1 = ch(['abs']), c2 = Object.assign(ch(['legs']), { id: 2 });
  const act = C.activity(core([1, 3]), [{ date: at(1), areas: ['legs'] }, { date: at(2), areas: ['legs'] }, { date: at(3), areas: ['legs'] }], TZ);
  const list = [c1, c2].map(c => ({ ch: c, st: C.state(c, act, day(4)) }));
  const r = C.reminder(list, 'de', names);
  assert.match(r.body, /sonst ist deine Serie weg/);
  assert.match(r.body, /abs/);
  const doneAct = C.activity(core([1, 2, 3, 4]), [], TZ);
  assert.strictEqual(C.reminder([{ ch: c1, st: C.state(c1, doneAct, day(4)) }], 'de', names), null);
});
