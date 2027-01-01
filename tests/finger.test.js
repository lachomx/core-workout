/* Run: node --test tests/finger.test.js */
const test = require('node:test'), assert = require('node:assert');
const F = require('../js/finger.js'), C = require('../js/challenge-core.js');
const h = (date, o) => Object.assign({ id: 'x' + date, date, dur: 612.4, name: 'Easy Workout', ex: [{ sets: [{ sec: 10, done: 1 }] }, { sets: [{ sec: 0, done: 0 }] }] }, o);

test('Fingertraining kommt einmal in den Verlauf', () => {
  const a = F.merge([{ date: 5 }], [h(9), h(3)], []);
  assert.deepStrictEqual(a.map(e => e.date), [9, 5, 3]);
  assert.deepStrictEqual([a[0].sec, a[0].done, a[0].n, a[0].kind], [612, 1, 2, 'finger']);
  assert.strictEqual(F.merge(a, [h(9), h(3)], []), a);
});
test('Gelöschtes kommt nicht zurück, kaputte Daten stören nicht', () => {
  const l = []; assert.strictEqual(F.merge(l, [h(9), null, { date: 4 }], ['log:9']), l);
  assert.strictEqual(F.merge(l, null, []), l);
});
test('Finger und Ausgleich zählen nicht als Bauchtraining', () => {
  const t = Date.UTC(2026, 11, 1, 12);
  assert.deepStrictEqual(C.activity([{ date: t, kind: 'finger', done: 3 }, { date: t, kind: 'ausgleich', done: 3 }], [], 'Europe/Berlin'), {});
});
