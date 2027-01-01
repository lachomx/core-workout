/* ===== Challenge rules (pure functions, no DOM) =====
   Used by the app (js/challenge.js), the tests (tests/challenge.test.js) and the daily push
   (supabase/functions/challenge-reminder). Nothing is counted and stored: the state is always derived
   from the training log, so devices and the push server can never disagree.

   Rules
   - A day counts when at least one training of one of the challenge's areas was logged that day
     (combined challenge "Brust + Rücken": chest OR back is enough).
   - The series starts with the first counted day on or after the start date.
   - One missed day per series is allowed (joker). The next missed day ends the series:
     progress and flames disappear, the joker is free again and the next training starts a new series.
   - Today is never a missed day: until midnight you can still train.
   - The challenge is completed when 30 / 100 days are counted. */
(function (root) {
  const AREAS = ['abs', 'back', 'chest', 'shoulders', 'arms', 'legs', 'stretch'];
  const LENGTHS = [30, 100];
  const JOKERS = 1;

  /* 'YYYY-MM-DD' of a timestamp in a time zone (default: the device's) */
  function dayKey(ts, tz) {
    const p = new Intl.DateTimeFormat('en-CA', { timeZone: tz || undefined, year: 'numeric', month: '2-digit', day: '2-digit' })
      .formatToParts(new Date(ts));
    const g = k => p.find(x => x.type === k).value;
    return g('year') + '-' + g('month') + '-' + g('day');
  }
  /* calendar arithmetic on day keys (UTC, so daylight saving time cannot shift a day) */
  function addDays(key, n) {
    const [y, m, d] = key.split('-').map(Number);
    const x = new Date(Date.UTC(y, m - 1, d + n));
    return x.getUTCFullYear() + '-' + String(x.getUTCMonth() + 1).padStart(2, '0') + '-' + String(x.getUTCDate()).padStart(2, '0');
  }
  function daysBetween(a, b) {
    const u = k => { const [y, m, d] = k.split('-').map(Number); return Date.UTC(y, m - 1, d); };
    return Math.round((u(b) - u(a)) / 864e5);
  }

  /* areas trained per day, from the app's synced data:
     log [{date, kind, done, ...}]: ONLY no kind = Bauch workout, 'dehnen' / 'dehnkraft' = stretching,
     'kraft' entries are skipped because sessions [{date, areas:[...]}] carry their areas. */
  function activity(log, sessions, tz) {
    const out = {};
    const add = (ts, a) => { const k = dayKey(ts, tz); (out[k] = out[k] || new Set()).add(a); };
    (log || []).forEach(e => {
      if (!e || !e.date) return;
      if (e.partial && !e.done) return;           // opened and stopped at once
      if (e.kind === 'kraft') return;
      if (e.kind === 'dehnen' || e.kind === 'dehnkraft') add(e.date, 'stretch');
      else if (!e.kind) add(e.date, 'abs');         // 'finger' and 'ausgleich' are no Bauch workout
    });
    (sessions || []).forEach(s => { if (s && s.date) (s.areas || []).forEach(a => add(s.date, a)); });
    return out;
  }

  /* state of one challenge {id, days, areas, start (day key)} on day `today` */
  function state(ch, act, today) {
    const hit = d => !!act[d] && ch.areas.some(a => act[d].has(a));
    let run = null, completed = null, lastReset = null;
    for (let d = ch.start; d <= today; d = addDays(d, 1)) {
      if (!run) { if (hit(d)) run = { start: d, fire: [d], jokers: [] }; }
      else if (hit(d)) run.fire.push(d);
      else if (d === today) { /* still open */ }
      else if (run.jokers.length < JOKERS) run.jokers.push(d);
      else { lastReset = { day: d, lost: run.fire.length }; run = null; }
      if (run && run.fire.length >= ch.days) { completed = run.fire[run.fire.length - 1]; break; }
    }
    const fire = run ? run.fire : [], jokers = run ? run.jokers : [];
    const doneToday = hit(today);
    return {
      status: completed ? 'completed' : 'active',
      completed,
      count: fire.length,
      days: ch.days,
      fire,
      jokers,
      jokerLeft: run ? JOKERS - jokers.length : JOKERS,
      doneToday,
      // series exists, joker used and nothing trained yet today: one more missed day ends it
      danger: !completed && !!run && jokers.length >= JOKERS && !doneToday,
      lastReset,
      runStart: run ? run.start : null
    };
  }

  /* text of the 18:00 reminder, or null if no reminder is needed (de / ko) */
  const MSG = {
    de: {
      title: 'Challenge',
      danger: '🔥 Heute trainieren, sonst ist deine Serie weg! ({name}, {n}/{d})',
      open: '🔥 Tag {next} von {d}: {name} wartet auf dich.',
      start: '🔥 Starte heute deine Challenge: {name}.'
    },
    ko: {
      title: '챌린지',
      danger: '🔥 오늘 운동하지 않으면 연속 기록이 사라져요! ({name}, {n}/{d})',
      open: '🔥 {d}일 중 {next}일째: {name}이(가) 기다려요.',
      start: '🔥 오늘 챌린지를 시작하세요: {name}.'
    }
  };
  const AREA_NAMES = {
    de: { abs: 'Bauch', back: 'Rücken', chest: 'Brust', shoulders: 'Schultern', arms: 'Arme', legs: 'Beine', stretch: 'Stretching' },
    ko: { abs: '복근', back: '등', chest: '가슴', shoulders: '어깨', arms: '팔', legs: '하체', stretch: '스트레칭' }
  };
  /* "Bauch + Stretching" and "30 Tage Bauch + Stretching" */
  function areasLabel(ch, lang) { const N = AREA_NAMES[lang] || AREA_NAMES.de; return ch.areas.map(a => N[a] || a).join(' + '); }
  function label(ch, lang) { return (lang === 'ko' ? ch.days + '일 ' : ch.days + ' Tage ') + areasLabel(ch, lang); }
  function fill(s, v) { for (const k in v) s = s.replace('{' + k + '}', v[k]); return s; }
  function reminder(list, lang, names) {
    names = names || (c => areasLabel(c, lang));
    const L = MSG[lang] || MSG.de;
    const open = list.filter(x => x.st.status === 'active' && !x.st.doneToday);
    if (!open.length) return null;
    const pick = open.find(x => x.st.danger) || open.slice().sort((a, b) => b.st.count - a.st.count)[0];
    const v = { name: names(pick.ch), n: pick.st.count, d: pick.ch.days, next: pick.st.count + 1 };
    const body = pick.st.danger ? fill(L.danger, v) : pick.st.count ? fill(L.open, v) : fill(L.start, v);
    return { title: L.title, body, tag: 'cw-challenge' };
  }

  const api = { AREAS, LENGTHS, JOKERS, dayKey, addDays, daysBetween, activity, state, reminder, label, areasLabel, AREA_NAMES };
  root.ChallengeCore = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
