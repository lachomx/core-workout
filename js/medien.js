/* ===== Pictures and loops of the gym exercises (made by bilder-ki/gym_einbauen.py) =====
   img/g_KEY_a.webp = start, _b.webp = end, vid/g_KEY.mp4 = loop (only if it passed the check). Without a picture the pictogram is shown. */
const GYM_IMG = ['ab_crunch', 'abdominal_crunch', 'abductor', 'adductor', 'arm_curl', 'assisted_chin', 'assisted_dip', 'bench_press', 'bike', 'cable_crunch', 'cable_external_rotation', 'cable_facepull', 'cable_pushdown', 'cable_woodchop', 'calf_raise', 'chest_press', 'db_bench', 'db_curl', 'db_row', 'db_shoulder_press', 'decline_bench', 'dip', 'elliptical', 'finger_hang', 'goblet_squat', 'hack_squat', 'hip_thrust', 'incline_bench', 'kettlebell_swing', 'knee_raise', 'lat_machine', 'lateral_raise', 'leg_curl', 'leg_extension', 'leg_press', 'low_row', 'lower_back', 'multi_abductor', 'pectoral', 'pendulum_kickback', 'pullup', 'rear_delt', 'romanian_deadlift', 'rotary_torso', 'rower', 'shoulder_press', 'ski_erg', 'smith_squat', 'squat', 'stairs', 'treadmill', 'vertical_traction', 'wrist_extension']; /*IMG*/
const GYM_VID = ['lower_back']; /*VID*/
/* machine or machine:variant → KEY, where the name differs. false = the picture would show another movement */
const GYM_KEY = {
  'assisted_dip_chin:chin': 'assisted_chin', 'assisted_dip_chin:dip': 'assisted_dip', hip_thrust_tg: 'hip_thrust',
  'cable:pushdown': 'cable_pushdown', 'cable:crunch': 'cable_crunch', 'cable:woodchop': 'cable_woodchop', 'cable:facepull': 'cable_facepull', 'cable:external_rotation': 'cable_external_rotation',
  'pullup_station:chin': 'pullup', 'pullup_station:dip': 'dip', 'knee_raise:straight': false, 'knee_raise:oblique': false
};
/* endless movements: start and end look the same, so only one still */
const GYM_ONE = ['treadmill', 'stairs', 'bike', 'elliptical'];
function gymKey(mid, vid) { const k = GYM_KEY[mid + ':' + vid] ?? GYM_KEY[mid] ?? mid; return k && GYM_IMG.includes(k) ? k : null; }
/* o.thumb = small still, o.anim = loop (or start and end in turn) */
function gymMedia(mid, vid, o) {
  const k = gymKey(mid, vid), V = '?v=' + (window.APP_VERSION || 1), m = machineById(mid);
  if (!k) return DRAW[m.draw] ? pictoSVG(mid, vid, o) : `<div class="fig-img none">${IC.dumb}</div>`;
  const img = s => `<img src="img/g_${k}_${s}.webp${V}" alt="" ${o && o.anim ? '' : 'loading="lazy"'} decoding="async" width="960" height="640">`;
  if (!o || !o.anim) return `<div class="fig-img gym">${img(o && o.end ? 'b' : 'a')}</div>`;
  const main = m.vars[0].id, note = vid && vid !== main && !GYM_KEY[mid + ':' + vid] && varText(m.vars[0]).n ? `<span class="gym-note">${t('mShows', { n: esc(varText(m.vars[0]).n) })}</span>` : '';
  if (GYM_VID.includes(k)) return `<div class="fig-img gym">${img('a')}<video src="vid/g_${k}.mp4${V}" muted loop playsinline autoplay preload="auto" disablepictureinpicture></video>${note}</div>`;
  if (GYM_ONE.includes(k)) return `<div class="fig-img gym">${img('a')}</div>`;
  return `<div class="fig-img gym two">${img('a')}${img('b')}<span class="gym-ph"><i>${t('mStart')}</i><i>${t('mEnd')}</i></span>${note}</div>`;
}
