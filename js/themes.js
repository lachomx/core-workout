/* ===== Colours of the app =====
   Loaded in <head> before anything is drawn. cw_theme = {id, accent?}. Five base colours per palette, everything else is mixed from them.
   A free accent colour is only used as far as it stays readable (contrast against ground and button text). */
const Theme = (() => {
  const P = {          //        ground     card       ink        muted      accent     text on accent
    bordeaux: { c: ['#ffffff', '#f3f3f2', '#1b1718', '#6f686a', '#6e1f2b', '#ffffff'], de: 'Bordeaux', ko: '보르도' },
    graphit: { c: ['#ffffff', '#f2f2f3', '#141416', '#68686e', '#1f2023', '#ffffff'], de: 'Graphit', ko: '그래파이트' },
    kiefer: { c: ['#ffffff', '#f1f3f2', '#15201b', '#616c66', '#1f4d3a', '#ffffff'], de: 'Kiefer', ko: '파인' },
    nacht: { c: ['#111214', '#1c1d20', '#f4f4f2', '#a2a3a7', '#d9b98a', '#1b1510'], dark: true, de: 'Nachtstudio', ko: '나이트 스튜디오' }
  };
  const ACCENTS = ['#6e1f2b', '#a8482f', '#8a5a1f', '#1f4d3a', '#3f5d52', '#5b3f63', '#7a4a5c', '#1f2023'];
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const hex = a => '#' + a.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => hex(rgb(a).map((x, i) => x + (rgb(b)[i] - x) * t));
  const lum = h => { const [r, g, b] = rgb(h).map(x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
  const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const ok = h => /^#[0-9a-f]{6}$/i.test(h || '');
  const get = () => { const t = Object.assign({ id: 'bordeaux' }, Store.get('theme', {})); if (!P[t.id]) t.id = 'bordeaux'; if (!ok(t.accent)) delete t.accent; return t; };
  function readable(a, ground, dark) { for (let i = 0; i < 20 && contrast(a, ground) < 5; i++) a = mix(a, dark ? '#ffffff' : '#000000', .1); return a; }
  function vars(t) {
    const p = P[t.id], [bg, card, ink, muted] = p.c, accent = t.accent ? readable(t.accent, bg, p.dark) : p.c[4];
    const on = t.accent ? (contrast(accent, '#ffffff') >= 4.5 ? '#ffffff' : '#14110f') : p.c[5], st = (l, d) => p.dark ? d : l;
    return { bg, card, ink, muted, accent, 'on-accent': on, line: mix(bg, ink, p.dark ? .16 : .12), soft: mix(bg, accent, p.dark ? .16 : .1), 'accent-mid': mix(bg, accent, .5),
      ok: st('#2c7a4b', '#6fc491'), 'ok-soft': mix(bg, st('#2c7a4b', '#6fc491'), .13), bad: st('#b3261e', '#f0857d'), 'bad-soft': mix(bg, st('#b3261e', '#f0857d'), .12), warn: st('#8a5a00', '#e3b95f'), 'warn-soft': mix(bg, st('#b97a00', '#e3b95f'), .15),
      panel: st('#242122', '#1c1d20') };
  }
  function apply() {
    const t = get(), v = vars(t), r = document.documentElement;
    for (const k in v) r.style.setProperty('--' + k, v[k]);
    r.style.colorScheme = P[t.id].dark ? 'dark' : 'light'; r.dataset.theme = t.id;
    const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = v.bg;
  }
  function set(x) { Store.set('theme', x); apply(); }
  return { P, ACCENTS, get, set, apply, vars, contrast, mix };
})();
if (typeof module !== 'undefined') module.exports = Theme; else Theme.apply();
