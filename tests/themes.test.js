/* node tests/themes.test.js – every palette and any accent colour stays readable */
const assert = require('assert'); let saved = {}; global.Store = { get: (k, f) => saved, set: (k, v) => saved = v };
global.document = { documentElement: { style: { setProperty() { } }, dataset: {} }, querySelector: () => null };
const T = require('../js/themes.js');
const check = (v, n) => { const c = (a, b, min) => assert(T.contrast(v[a], v[b]) >= min, `${n}: ${a} on ${b} ${T.contrast(v[a], v[b]).toFixed(2)}`);
  c('ink', 'bg', 7); c('muted', 'bg', 4.5); c('muted', 'card', 4.5); c('accent', 'bg', 4.5); c('on-accent', 'accent', 4.5); c('ok', 'bg', 4.5); c('bad', 'bg', 4.5); c('warn', 'bg', 4.5); c('accent', 'soft', 3.9); };
let n = 0; for (const id in T.P) { check(T.vars({ id }), id); for (const a of [...T.ACCENTS, '#ffff00', '#ffffff', '#000000', '#00ff88', '#ff0000', '#0000ff', '#808080']) { check(T.vars({ id, accent: a }), id + ' ' + a); n++; } }
saved = { id: 'gibtsnicht', accent: 'kaputt' }; assert.deepEqual(T.get(), { id: 'bordeaux' });
console.log('all palettes ok,', n, 'accent combinations');
