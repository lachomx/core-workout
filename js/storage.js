/* Safe localStorage wrapper (private mode / blocked storage never breaks the app) */
const Store = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem('cw_' + key);
      return v == null ? fallback : JSON.parse(v);
    } catch (e) { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem('cw_' + key, JSON.stringify(value)); } catch (e) { /* ignore */ }
  }
};
