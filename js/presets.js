/* Ready-made routines modelled on three reference abs workouts (order, intervals and moves).
   Items marked with `*` in the comments were not readable in the source and are filled with moves of the same focus. */
const PRESETS = [
  {
    id: 'adv20', level: 2, work: 45, rest: 15,
    name: { de: 'Fortgeschritten 20 · Rundum-Core', ko: '고급 20분 · 전방위 코어' },
    desc: { de: 'Unterer Bauch → seitlich → Stütz → Finisher, durchgehend unter Spannung.', ko: '하복부 → 옆구리 → 플랭크 → 마무리까지 쉬지 않고 이어지는 고강도 루틴.' },
    items: ['leg_switches', 'scissor_cross', 'straight_leg_rc', 'leg_lower_frog',
      'cross_leg_crunch:R', 'star_crunch:R', 'cross_leg_crunch:L', 'star_crunch:L',
      'seated_leg_ext', 'seated_cross',
      'side_plank:R', 'side_plank_reach:R', 'plank_tuck', 'side_plank:L', 'side_plank_reach:L', 'spider_climber',
      'tabletop_heel_tap', 'crunch', 'extend_tuck', 'alt_leg_vup']
  },
  {
    id: 'daily10', level: 0, work: 50, rest: 10,
    name: { de: 'Täglich 10 · Bauch-Challenge', ko: '매일 10분 · 복근 챌린지' },
    desc: { de: 'Oberer, unterer und seitlicher Bauch in 9 Übungen – ideal für jeden Tag.', ko: '상복부·하복부·옆구리를 9개 동작으로 – 매일 하기 좋은 루틴.' },
    items: ['crunch_reach', 'reverse_crunch', 'toe_touch', 'cross_crunch', 'flutter_kicks',
      'russian_twist', 'plank', 'mountain_climber', 'v_sit_hold']
  },
  {
    id: 'rounds20', level: 1, work: 40, rest: 20,
    name: { de: 'Komplett 20 · 4 Runden', ko: '컴플리트 20분 · 4라운드' },
    desc: { de: 'Runde 1 unterer Bauch, 2 oberer Bauch, 3 seitlich, 4 Finisher – keine Wiederholungen.', ko: '1라운드 하복부, 2 상복부, 3 옆구리, 4 마무리 – 같은 동작 없이 구성.' },
    rounds: [5, 5, 5, 5],
    items: [
      // round 1 – lower abs
      'leg_raise', 'flutter_kicks', 'reverse_crunch', 'scissor_kicks', 'hollow_hold',
      // round 2 – upper abs
      'crunch', 'situp', 'toe_touch', 'crunch_reach' /* * */, 'v_up',
      // round 3 – obliques
      'bicycle', 'russian_twist' /* * */, 'heel_touch' /* * */, 'cross_crunch' /* * */, 'wipers' /* * */,
      // round 4 – total burnout
      'mountain_climber' /* * */, 'plank' /* * */, 'shoulder_tap' /* * */, 'dead_bug' /* * */, 'v_sit_hold' /* * */
    ]
  }
];

function presetSeconds(p, prep) { return prep + p.items.length * p.work + (p.items.length - 1) * p.rest; }

function buildPreset(p) {
  return {
    v: 2, preset: p.id, name: p.name, level: p.level,
    items: p.items.map(id => ({ uid: newUid(), id, amt: p.work, rest: p.rest })),
    mains: p.items.map(id => id.split(':')[0]),
    created: Date.now()
  };
}
