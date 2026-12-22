/* Original vector "trainer" figures.
   A pose is a set of joints in a 200x130 box (mat top at y≈110):
   h head, s shoulder, p hip, e1/a1 near elbow/hand, e2/a2 far elbow/hand,
   k1/f1 near knee/foot, k2/f2 far knee/foot, b = torso bend (vertical offset of mid-spine). */

const JOINTS = ['h', 's', 'p', 'e1', 'a1', 'e2', 'a2', 'k1', 'f1', 'k2', 'f2'];

function P(base, over) { return Object.assign({}, base, over || {}); }

function fullPose(p) {
  const o = Object.assign({}, p);
  const off = (v, dx, dy) => [v[0] + dx, v[1] + dy];
  o.e2 = o.e2 || off(o.e1, 4, -2);
  o.a2 = o.a2 || off(o.a1, 4, -2);
  o.k2 = o.k2 || off(o.k1, 5, -2);
  o.f2 = o.f2 || off(o.f1, 5, -1);
  o.b = o.b || 0;
  return o;
}

function lerpPose(A, B, t) {
  const o = {};
  for (const j of JOINTS) o[j] = [A[j][0] + (B[j][0] - A[j][0]) * t, A[j][1] + (B[j][1] - A[j][1]) * t];
  o.b = A.b + (B.b - A.b) * t;
  return o;
}

/* ---------- Base poses (head on the left) ---------- */
const PO = {};
PO.SUP = { h: [36, 97], s: [54, 102], p: [104, 104], e1: [78, 106], a1: [100, 107], k1: [132, 78], f1: [156, 106] };
PO.SUP_ARMSUP = P(PO.SUP, { e1: [56, 86], a1: [58, 66] });
PO.SUP_HANDSHEAD = P(PO.SUP, { e1: [52, 86], a1: [38, 94] });
PO.CRUNCH_UP = { h: [58, 80], s: [68, 90], p: [104, 104], e1: [88, 80], a1: [110, 74], k1: [132, 78], f1: [156, 106], b: 3 };
PO.SITUP_UP = { h: [88, 50], s: [94, 64], p: [106, 104], e1: [108, 56], a1: [86, 50], k1: [132, 78], f1: [156, 106] };
PO.TWIST_A = { h: [78, 60], s: [84, 74], p: [104, 104], e1: [104, 84], a1: [120, 88], k1: [126, 80], f1: [148, 96] };
PO.TWIST_B = P(PO.TWIST_A, { e1: [84, 92], a1: [92, 104] });
PO.HEEL_A = { h: [48, 92], s: [62, 98], p: [104, 104], e1: [94, 103], a1: [126, 104], e2: [78, 104], a2: [96, 106], k1: [132, 80], f1: [150, 106] };
PO.HEEL_B = P(PO.HEEL_A, { e1: [78, 104], a1: [96, 106], e2: [94, 101], a2: [128, 102], h: [48, 90] });
PO.LEG_UP = P(PO.SUP, { k1: [108, 72], f1: [112, 40] });
PO.LEG_DOWN = P(PO.SUP, { k1: [136, 100], f1: [166, 96] });
PO.DEADBUG_A = P(PO.SUP, { e1: [58, 84], a1: [60, 64], k1: [106, 76], f1: [134, 76] });
PO.DEADBUG_B = P(PO.SUP, { e1: [36, 96], a1: [16, 100], e2: [60, 84], a2: [62, 64], k1: [136, 96], f1: [168, 94], k2: [108, 76], f2: [136, 76] });
PO.FLUTTER_A = P(PO.SUP, { k1: [134, 94], f1: [164, 84], k2: [134, 100], f2: [166, 98] });
PO.FLUTTER_B = P(PO.SUP, { k1: [134, 100], f1: [166, 98], k2: [134, 94], f2: [164, 84] });
PO.SCISSOR_A = P(PO.SUP, { k1: [128, 84], f1: [150, 62], k2: [136, 98], f2: [166, 92] });
PO.SCISSOR_B = P(PO.SUP, { k1: [136, 98], f1: [166, 92], k2: [128, 84], f2: [150, 62] });
PO.HOLLOW_A = { h: [44, 90], s: [58, 96], p: [104, 104], e1: [38, 86], a1: [18, 80], k1: [134, 98], f1: [164, 90] };
PO.HOLLOW_B = P(PO.HOLLOW_A, { h: [44, 87], s: [58, 93], e1: [38, 83], a1: [18, 77], k1: [134, 96], f1: [164, 87] });
PO.VUP_DOWN = { h: [38, 96], s: [54, 100], p: [104, 104], e1: [34, 98], a1: [14, 98], k1: [136, 102], f1: [166, 100] };
PO.VUP_UP = { h: [74, 64], s: [82, 76], p: [104, 104], e1: [100, 62], a1: [118, 48], k1: [122, 78], f1: [136, 50] };
PO.REVCR_A = P(PO.SUP, { k1: [110, 74], f1: [136, 78] });
PO.REVCR_B = P(PO.SUP, { p: [102, 100], k1: [90, 66], f1: [116, 62] });
PO.BIKE_A = { h: [52, 86], s: [64, 94], p: [104, 104], e1: [84, 84], a1: [52, 82], e2: [60, 80], a2: [50, 84], k1: [94, 76], f1: [118, 84], k2: [136, 96], f2: [166, 92] };
PO.BIKE_B = P(PO.BIKE_A, { e1: [60, 80], a1: [48, 84], e2: [86, 82], a2: [54, 82], k1: [136, 96], f1: [166, 92], k2: [94, 76], f2: [118, 84] });
PO.TOE_A = P(PO.SUP, { e1: [58, 84], a1: [62, 62], k1: [106, 74], f1: [108, 42] });
PO.TOE_B = P(PO.TOE_A, { h: [60, 80], s: [70, 88], e1: [88, 66], a1: [104, 46] });
PO.WIPER_A = P(PO.SUP, { k1: [106, 74], f1: [108, 42] });
PO.WIPER_B = P(PO.SUP, { k1: [122, 82], f1: [142, 66], k2: [126, 84], f2: [148, 70] });
PO.SIDECR_A = { h: [40, 96], s: [56, 100], p: [104, 104], e1: [52, 86], a1: [40, 92], k1: [134, 100], f1: [162, 104] };
PO.SIDECR_B = P(PO.SIDECR_A, { h: [54, 82], s: [64, 90], e1: [70, 76], a1: [56, 80] });
PO.BRIDGE_UP = P(PO.SUP, { p: [104, 84], k1: [134, 70], f1: [156, 106] });
PO.PRONE = { h: [36, 98], s: [54, 104], p: [104, 106], e1: [36, 105], a1: [16, 106], k1: [134, 106], f1: [164, 106] };
PO.SUPERMAN = { h: [40, 90], s: [56, 98], p: [104, 106], e1: [36, 92], a1: [16, 86], k1: [134, 102], f1: [164, 92] };
PO.PLANK = { h: [40, 80], s: [56, 86], p: [110, 90], e1: [58, 108], a1: [76, 108], k1: [138, 96], f1: [168, 104] };
PO.HIGH = { h: [40, 70], s: [56, 76], p: [110, 84], e1: [57, 92], a1: [58, 108], k1: [138, 94], f1: [168, 105] };
PO.MC_A = P(PO.HIGH, { k1: [94, 96], f1: [110, 104] });
PO.MC_B = P(PO.HIGH, { k2: [94, 94], f2: [112, 102] });
PO.TAP_B = P(PO.HIGH, { e1: [72, 88], a1: [58, 78] });
PO.PJACK_B = P(PO.HIGH, { p: [110, 80], k1: [142, 90], f1: [174, 102], k2: [134, 92], f2: [160, 104] });
PO.SIDEPL = { h: [44, 64], s: [56, 74], p: [104, 92], e1: [56, 108], a1: [74, 108], e2: [76, 82], a2: [96, 88], k1: [134, 100], f1: [164, 108] };
PO.SIDEPL_DIP = P(PO.SIDEPL, { p: [104, 103], k1: [134, 106], h: [44, 68], s: [56, 77] });
PO.QUAD = { h: [42, 62], s: [58, 70], p: [110, 70], e1: [58, 90], a1: [58, 108], k1: [112, 108], f1: [140, 108] };
PO.BIRD = P(PO.QUAD, { e1: [40, 66], a1: [20, 62], e2: [60, 90], a2: [60, 108], k1: [134, 68], f1: [162, 64], k2: [112, 108], f2: [140, 108] });
PO.BEAR_A = P(PO.QUAD, { p: [110, 72], k1: [114, 94], f1: [140, 108] });
PO.BEAR_B = P(PO.BEAR_A, { e1: [50, 90], a1: [46, 108], k1: [106, 92], f1: [128, 108] });
PO.CAT = P(PO.QUAD, { b: -12, h: [44, 70] });
PO.COW = P(PO.QUAD, { b: 8, h: [40, 56] });
PO.CHILD = { h: [60, 104], s: [78, 102], p: [124, 96], e1: [54, 108], a1: [30, 108], k1: [96, 108], f1: [128, 108] };
PO.CHILD_B = P(PO.CHILD, { e1: [52, 108], a1: [26, 108], p: [126, 94] });
PO.COBRA = { h: [46, 62], s: [58, 74], p: [104, 106], e1: [60, 92], a1: [62, 108], k1: [134, 106], f1: [164, 106] };
PO.COBRA_LOW = P(PO.COBRA, { h: [44, 74], s: [56, 84], e1: [66, 96], a1: [62, 108] });
PO.LUMBAR = P(PO.SUP, { e1: [42, 104], a1: [22, 106], k1: [134, 104], f1: [166, 104], k2: [126, 86], f2: [112, 100] });
PO.LUMBAR_B = P(PO.LUMBAR, { k2: [124, 90], f2: [110, 102] });
PO.KTC_A = P(PO.SUP, { k1: [96, 72], f1: [120, 76], e1: [92, 88], a1: [100, 74] });
PO.KTC_B = P(PO.KTC_A, { k1: [92, 70], f1: [116, 72] });
PO.SITLEAN_A = { h: [80, 64], s: [86, 78], p: [104, 104], e1: [82, 92], a1: [76, 108], k1: [112, 72], f1: [132, 82] };
PO.SITLEAN_B = P(PO.SITLEAN_A, { k1: [132, 92], f1: [160, 86], h: [76, 66], s: [84, 80] });
PO.JJ_A = { h: [100, 20], s: [100, 36], p: [100, 72], e1: [92, 54], a1: [88, 70], e2: [108, 54], a2: [112, 70], k1: [96, 90], f1: [94, 108], k2: [104, 90], f2: [106, 108] };
PO.JJ_B = P(PO.JJ_A, { e1: [84, 28], a1: [80, 10], e2: [116, 28], a2: [120, 10], k1: [90, 90], f1: [82, 108], k2: [110, 90], f2: [118, 108] });
PO.HK_A = { h: [98, 20], s: [100, 36], p: [100, 72], e1: [94, 52], a1: [86, 44], e2: [106, 54], a2: [108, 70], k1: [84, 70], f1: [90, 90], k2: [100, 90], f2: [100, 108] };
PO.HK_B = P(PO.HK_A, { e1: [106, 54], a1: [108, 70], e2: [94, 52], a2: [86, 44], k1: [100, 90], f1: [100, 108], k2: [84, 70], f2: [90, 90] });
PO.STWIST_A = { h: [100, 20], s: [100, 36], p: [100, 72], e1: [86, 50], a1: [112, 48], e2: [110, 52], a2: [118, 48], k1: [94, 90], f1: [92, 108], k2: [106, 90], f2: [108, 108] };
PO.STWIST_B = P(PO.STWIST_A, { e1: [82, 52], a1: [88, 48], e2: [114, 50], a2: [88, 48] });

/* ---------- poses for the video-inspired exercises ---------- */
PO.SWITCH_A = P(PO.SUP, { k1: [108, 72], f1: [112, 40], k2: [136, 100], f2: [166, 96] });
PO.SWITCH_B = P(PO.SUP, { k1: [136, 100], f1: [166, 96], k2: [108, 72], f2: [112, 40] });
PO.SLRC_B = P(PO.LEG_UP, { p: [102, 96], k1: [100, 64], f1: [96, 30] });
PO.FROG = { h: [60, 82], s: [70, 90], p: [104, 104], e1: [88, 82], a1: [104, 76], k1: [96, 72], f1: [120, 80], b: 3 };
PO.STAR_B = { h: [66, 74], s: [76, 84], p: [104, 104], e1: [96, 72], a1: [116, 60], k1: [124, 80], f1: [138, 56], k2: [136, 102], f2: [166, 100] };
PO.SITALT_A = { h: [80, 64], s: [86, 78], p: [104, 104], e1: [82, 92], a1: [76, 108], k1: [112, 72], f1: [132, 82], k2: [132, 92], f2: [160, 86] };
PO.SITALT_B = P(PO.SITALT_A, { k1: [132, 92], f1: [160, 86], k2: [112, 72], f2: [132, 82] });
PO.SITX_A = P(PO.SITALT_A, { e1: [102, 66], a1: [82, 58], e2: [96, 70], a2: [84, 60] });
PO.SITX_B = P(PO.SITALT_B, { e1: [92, 70], a1: [82, 58], e2: [104, 66], a2: [84, 60] });
PO.SIDEPL_UP = P(PO.SIDEPL, { e2: [58, 54], a2: [60, 34] });
PO.SIDEPL_THREAD = P(PO.SIDEPL, { p: [104, 86], e2: [72, 94], a2: [92, 102] });
PO.SPIDER = P(PO.HIGH, { k1: [76, 90], f1: [100, 100] });
PO.TABLE_A = P(PO.SUP, { k1: [106, 76], f1: [134, 78] });
PO.TABLE_B = P(PO.SUP, { k1: [124, 84], f1: [146, 106], k2: [108, 76], f2: [136, 78] });
PO.TUCK = { h: [78, 64], s: [84, 78], p: [104, 104], e1: [100, 76], a1: [116, 72], k1: [110, 70], f1: [130, 80] };
PO.SLVUP = { h: [72, 66], s: [80, 78], p: [104, 104], e1: [98, 62], a1: [114, 46], k1: [120, 74], f1: [132, 42], k2: [136, 102], f2: [166, 100] };
PO.CRUNCH_REACH = P(PO.CRUNCH_UP, { h: [62, 82], s: [72, 92], e1: [94, 92], a1: [120, 94] });
PO.VSIT = { h: [78, 58], s: [84, 72], p: [104, 104], e1: [100, 80], a1: [116, 82], k1: [122, 74], f1: [140, 58] };
PO.VSIT_B = P(PO.VSIT, { h: [80, 60], s: [86, 74], k1: [122, 76], f1: [141, 61] });

/* ---------- own poses: every exercise has its own figure (end pose and pair are unique) ---------- */
// warm-up (standing)
PO.SXC_A = { h: [100, 20], s: [100, 36], p: [100, 72], e1: [86, 30], a1: [96, 22], e2: [114, 30], a2: [104, 22], k1: [96, 90], f1: [94, 108], k2: [104, 90], f2: [106, 108] };
PO.SXC_B = { h: [94, 27], s: [97, 42], p: [100, 72], b: -3, e1: [98, 58], a1: [92, 32], e2: [113, 40], a2: [101, 30], k1: [90, 62], f1: [98, 84], k2: [104, 90], f2: [106, 108] };
PO.MARCH_A = { h: [100, 20], s: [100, 36], p: [100, 72], e1: [92, 52], a1: [84, 62], e2: [106, 54], a2: [112, 68], k1: [90, 82], f1: [96, 100], k2: [102, 90], f2: [102, 108] };
PO.MARCH_B = P(PO.MARCH_A, { e1: [106, 54], a1: [112, 68], e2: [92, 52], a2: [84, 62], k1: [102, 90], f1: [102, 108], k2: [90, 82], f2: [96, 100] });
// upper abs
PO.CURL_A = { h: [36, 97], s: [54, 102], p: [104, 104], e1: [80, 105], a1: [96, 107], k1: [132, 78], f1: [156, 106], k2: [136, 102], f2: [168, 102] };
PO.CURL_B = P(PO.CURL_A, { h: [46, 84], s: [59, 94], b: 2 });
PO.SITWIST_B = { h: [94, 54], s: [98, 68], p: [106, 104], e1: [122, 72], a1: [96, 52], e2: [102, 60], a2: [90, 50], k1: [132, 78], f1: [156, 106] };
PO.ROCK_A = { h: [44, 97], s: [58, 101], p: [104, 104], e1: [38, 94], a1: [18, 91], k1: [134, 92], f1: [164, 80] };
PO.ROCK_B = { h: [46, 82], s: [59, 90], p: [104, 105], e1: [40, 78], a1: [20, 70], k1: [134, 102], f1: [164, 101] };
PO.FROGCR_A = P(PO.SUP_HANDSHEAD, { k1: [124, 90], f1: [134, 104] });
PO.FROGCR_B = P(PO.FROGCR_A, { h: [54, 84], s: [66, 92], e1: [66, 78], a1: [52, 82], b: 3 });
// obliques
PO.XCR_B = { h: [56, 82], s: [66, 92], p: [104, 104], e1: [92, 82], a1: [62, 80], e2: [58, 84], a2: [52, 90], k1: [132, 78], f1: [156, 106], b: 3 };
PO.CLC_A = P(PO.SUP_HANDSHEAD, { k2: [110, 66], f2: [131, 77] });
PO.CLC_B = { h: [58, 82], s: [68, 92], p: [104, 104], e1: [98, 80], a1: [64, 80], e2: [60, 84], a2: [52, 90], k1: [132, 78], f1: [156, 106], k2: [110, 66], f2: [131, 77], b: 3 };
PO.SP_A = P(PO.SIDEPL, { p: [104, 94], e2: [80, 86], a2: [102, 92] });
PO.SP_B = P(PO.SIDEPL, { p: [104, 90], e2: [80, 84], a2: [102, 90] });
PO.SPK_A = { h: [50, 68], s: [62, 78], p: [106, 98], e1: [62, 108], a1: [80, 108], e2: [82, 88], a2: [104, 94], k1: [130, 107], f1: [146, 104] };
PO.SPK_B = P(PO.SPK_A, { h: [50, 64], s: [62, 75], p: [106, 92], e2: [82, 84], a2: [104, 88] });
PO.SJK_A = { h: [40, 96], s: [56, 100], p: [104, 104], e1: [52, 86], a1: [40, 92], e2: [70, 104], a2: [88, 106], k1: [134, 102], f1: [164, 104] };
PO.SJK_B = { h: [58, 80], s: [68, 90], p: [104, 104], e1: [78, 76], a1: [60, 78], e2: [78, 100], a2: [94, 104], k1: [132, 90], f1: [160, 80] };
PO.BKW_A = P(PO.SUP, { e1: [48, 104], a1: [26, 106], k1: [106, 76], f1: [134, 78] });
PO.BKW_B = P(PO.BKW_A, { k1: [116, 92], f1: [140, 100], k2: [119, 95], f2: [143, 103] });
PO.PHD_B = P(PO.PLANK, { h: [40, 82], p: [110, 101], k1: [138, 105], f1: [168, 107], k2: [137, 107], f2: [165, 108], b: 5 });
// lower abs
PO.SLL_A = P(PO.SUP, { k1: [108, 72], f1: [112, 40], k2: [111, 72], f2: [117, 41] });
PO.SLL_B = P(PO.SLL_A, { k1: [136, 98], f1: [166, 94] });
PO.SX_A = P(PO.SUP, { e1: [82, 106], a1: [100, 108], k1: [134, 92], f1: [164, 86], k2: [134, 94], f2: [164, 90] });
PO.SX_B = P(PO.SX_A, { k1: [134, 94], f1: [164, 90], k2: [134, 92], f2: [164, 86] });
// plank / deep core
PO.PLANK_H = P(PO.PLANK, { p: [110, 89], h: [40, 79] });
PO.HIGH_H = P(PO.HIGH, { p: [110, 83], h: [40, 69] });
PO.UD_B = { h: [40, 74], s: [56, 80], p: [110, 87], e1: [58, 94], a1: [59, 108], e2: [62, 106], a2: [80, 108], k1: [138, 95], f1: [168, 104] };
PO.REACH_B = P(PO.HIGH, { e1: [38, 74], a1: [18, 72], e2: [60, 92], a2: [62, 108] });
PO.RP_A = { h: [66, 60], s: [72, 74], p: [100, 104], e1: [66, 90], a1: [62, 107], k1: [134, 104], f1: [164, 106] };
PO.RP_B = { h: [54, 64], s: [66, 76], p: [104, 84], e1: [62, 92], a1: [56, 107], k1: [134, 95], f1: [166, 104], b: -6 };
PO.BDH_A = P(PO.BIRD, { a1: [18, 60], f1: [163, 62] });
PO.BDH_B = P(PO.BIRD, { a1: [19, 63], f1: [162, 65], b: 1 });
PO.HS_A = P(PO.SUP, { k2: [128, 76], f2: [152, 106] });
PO.HS_B = P(PO.HS_A, { k1: [136, 102], f1: [168, 105] });
PO.SV_A = P(PO.QUAD, { b: 4 });
PO.SV_B = P(PO.QUAD, { b: -5, h: [42, 64] });
PO.BST_B = P(PO.BEAR_A, { e1: [72, 84], a1: [58, 76] });
// lower back & glutes
PO.SLB_A = P(PO.SUP, { k2: [134, 96], f2: [164, 90] });
PO.SLB_B = P(PO.BRIDGE_UP, { k2: [130, 72], f2: [158, 60] });
PO.BM_A = P(PO.BRIDGE_UP, { k2: [124, 58], f2: [146, 74] });
PO.BM_B = P(PO.BRIDGE_UP, { k1: [124, 58], f1: [146, 74], k2: [134, 70], f2: [156, 106] });
PO.SW_A = P(PO.SUPERMAN, { e1: [36, 88], a1: [16, 80], e2: [38, 96], a2: [18, 96], k1: [134, 104], f1: [164, 100], k2: [134, 100], f2: [164, 88] });
PO.SW_B = P(PO.SW_A, { e1: [36, 95], a1: [16, 96], e2: [38, 88], a2: [18, 80], k1: [134, 100], f1: [164, 88], k2: [134, 104], f2: [164, 100] });
// stretch
PO.SCP_A = P(PO.CHILD, { a1: [32, 106] });
PO.SCP_B = P(PO.CHILD, { h: [64, 100], e1: [58, 104], a1: [42, 98], e2: [62, 102], a2: [46, 96] });
// stretching program (Dehnen): far leg flat, near leg raised straight with a strap
PO.HSS_A = P(PO.SUP, { e1: [76, 84], a1: [96, 70], k1: [122, 72], f1: [141, 39], k2: [138, 104], f2: [170, 103] });
PO.HSS_B = P(PO.HSS_A, { e1: [74, 82], a1: [94, 66], k1: [118, 70], f1: [132, 35] });
PO.HSP_A = P(PO.SUP, { e1: [78, 86], a1: [100, 72], k1: [124, 73], f1: [146, 43], k2: [138, 104], f2: [170, 103] });
PO.HSP_B = P(PO.HSP_A, { e1: [76, 82], a1: [98, 66], k1: [117, 70], f1: [129, 37] });
PO.AHL_A = P(PO.SUP, { e1: [80, 80], a1: [104, 62], k1: [119, 70], f1: [131, 36], k2: [138, 104], f2: [170, 103] });
PO.AHL_B = P(PO.AHL_A, { e1: [78, 106], a1: [100, 107], k1: [121, 71], f1: [136, 38] });
// seated on a chair (prop), slump slider: knee bent + chin down ↔ knee straight + head up
PO.NSL_A = { h: [118, 25], s: [107, 36], p: [102, 78], e1: [98, 58], a1: [92, 76], k1: [140, 80], f1: [142, 109], k2: [138, 82], f2: [141, 109], b: -3 };
PO.NSL_B = P(PO.NSL_A, { h: [110, 19], k1: [140, 79], f1: [176, 72] });
// quadruped rock back with a flat lower back
PO.QRB_A = P(PO.QUAD, { b: 1, h: [41, 61] });
PO.QRB_B = { h: [70, 72], s: [86, 80], p: [134, 77], e1: [70, 95], a1: [58, 108], k1: [112, 108], f1: [140, 108], b: 2 };

/* ---------- SVG rendering ---------- */
const MAT = '<path d="M8 112 L192 109 L197 117 L3 120 Z" fill="#3b3b3b"/><path d="M3 120 L197 117 L197 119.5 L3 122.5 Z" fill="#262626"/>';

const CHAIR = '<rect x="78" y="80" width="36" height="6" rx="2" fill="#8d8d8d"/><path d="M82 86v24M110 86v24" stroke="#8d8d8d" stroke-width="4"/>';

function figData(q) {
  const L = (a, b, c) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}L${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  const mid = [(q.s[0] + q.p[0]) / 2, (q.s[1] + q.p[1]) / 2 + q.b];
  const neckEnd = [q.s[0] + (q.h[0] - q.s[0]) * 0.55, q.s[1] + (q.h[1] - q.s[1]) * 0.55];
  return {
    fa: L(q.s, q.e2, q.a2),
    fl: L(q.p, q.k2, q.f2),
    to: `M${q.s[0].toFixed(1)} ${q.s[1].toFixed(1)}Q${mid[0].toFixed(1)} ${mid[1].toFixed(1)} ${q.p[0].toFixed(1)} ${q.p[1].toFixed(1)}`,
    ne: `M${q.s[0].toFixed(1)} ${q.s[1].toFixed(1)}L${neckEnd[0].toFixed(1)} ${neckEnd[1].toFixed(1)}`,
    nl: L(q.p, q.k1, q.f1),
    na: L(q.s, q.e1, q.a1),
    hd: q.h,
    sh: [q.f1, q.f2]
  };
}

function bodyMarkup(q) {
  const d = figData(q);
  return `<g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path class="fa" d="${d.fa}" stroke="#303030" stroke-width="7.5"/>
    <path class="fl" d="${d.fl}" stroke="#303030" stroke-width="11"/>
    <path class="ne" d="${d.ne}" stroke="#e3a985" stroke-width="7"/>
    <path class="to" d="${d.to}" stroke="#121212" stroke-width="17"/>
    <path class="nl" d="${d.nl}" stroke="#151515" stroke-width="11.5"/>
    <path class="na" d="${d.na}" stroke="#151515" stroke-width="8"/>
  </g>
  <circle class="s1" cx="${d.sh[0][0]}" cy="${d.sh[0][1]}" r="3.6" fill="#fff" stroke="#151515" stroke-width="2"/>
  <circle class="hd" cx="${d.hd[0]}" cy="${d.hd[1]}" r="8.6" fill="#eab48f"/>
  <path class="hr" d="${hairPath(q)}" fill="#c96a32"/>`;
}

/* small hair cap on the side of the head facing away from the body */
function hairPath(q) {
  const [hx, hy] = q.h, dx = hx - q.s[0], dy = hy - q.s[1];
  const len = Math.hypot(dx, dy) || 1, ux = dx / len, uy = dy / len;
  const cx = hx + ux * 3.2, cy = hy + uy * 3.2;
  const px = -uy, py = ux;
  const a = [cx + px * 8, cy + py * 8], b = [cx - px * 8, cy - py * 8], c = [hx + ux * 11, hy + uy * 11];
  return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}Z`;
}

function setFigPose(refs, q) {
  const d = figData(q);
  refs.fa.setAttribute('d', d.fa); refs.fl.setAttribute('d', d.fl);
  refs.ne.setAttribute('d', d.ne); refs.to.setAttribute('d', d.to);
  refs.nl.setAttribute('d', d.nl); refs.na.setAttribute('d', d.na);
  refs.hd.setAttribute('cx', d.hd[0]); refs.hd.setAttribute('cy', d.hd[1]);
  refs.s1.setAttribute('cx', d.sh[0][0]); refs.s1.setAttribute('cy', d.sh[0][1]);
  refs.hr.setAttribute('d', hairPath(q));
}

/* id may be "side_plank:R" → mirrored */
/* photo version: 1–4 stacked frames (start … end). Animated: Anim cross-fades them in order
   and back (start → … → end → … → start). Static: start frame for frame 0, else the end frame. */
function figureIMG(ex, id, files, opts) {
  const vid = opts.anim && !opts.noVideo && typeof FIG_VID !== 'undefined' && FIG_VID[id.split(':')[0]];
  if (vid && /\.webp$/.test(vid)) {
    // animated WebP: plays like an image, so iOS autoplay rules / Low Power Mode cannot block it.
    // While the workout is paused the still start image underneath shows instead.
    return `<div class="fig-img${ex.side === 'R' ? ' mirror' : ''}" aria-hidden="true">
      <img src="${files[0]}" alt="" decoding="async"><img class="fig-anim" src="${vid}" alt="" decoding="async"></div>`;
  }
  if (vid) {
    return `<div class="fig-img${ex.side === 'R' ? ' mirror' : ''}" aria-hidden="true">
      <video src="${vid}" poster="${vid.replace('.mp4', '.webp')}" muted loop playsinline autoplay preload="auto" data-animvid="${id}"></video></div>`;
  }
  const anim = opts.anim && files.length > 1;
  const show = anim ? 0 : (opts.frame != null && opts.frame < files.length - 1 ? 0 : files.length - 1);
  const imgs = files.map((f, i) => `<img src="${f}" alt="" decoding="async" style="opacity:${i === show ? 1 : 0}">`).join('');
  return `<div class="fig-img${ex.side === 'R' ? ' mirror' : ''}" ${anim ? `data-animimg="${id}"` : ''} aria-hidden="true">${imgs}</div>`;
}

function figureSVG(id, opts) {
  opts = opts || {};
  const ex = exById(id);
  if (!ex) return '';
  const files = typeof FIG_IMG !== 'undefined' && FIG_IMG[id.split(':')[0]];
  if (files && files.length) return figureIMG(ex, id, files, opts);
  const poses = ex.poses.map(n => fullPose(PO[n]));
  const q = poses[opts.frame != null ? opts.frame : poses.length - 1];
  const mirror = ex.side === 'R';
  let vb = '0 0 200 130';
  if (opts.thumb) {
    // square crop around the figure (all frames), keeping the mat at the bottom
    let x0 = 999, x1 = -999, y0 = 999;
    poses.forEach(pp => JOINTS.forEach(j => {
      const x = mirror ? 200 - pp[j][0] : pp[j][0];
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, pp[j][1]);
    }));
    const side = Math.max(x1 - x0 + 44, 124 - y0 + 16, 76);
    const cx = (x0 + x1) / 2;
    vb = `${(cx - side / 2).toFixed(1)} ${(126 - side).toFixed(1)} ${side.toFixed(1)} ${side.toFixed(1)}`;
  }
  return `<svg class="fig" viewBox="${vb}" preserveAspectRatio="xMidYMid meet" ${opts.anim ? `data-anim="${id}"` : ''} aria-hidden="true">
    <rect x="-20" y="-20" width="240" height="170" fill="#ececec"/>${MAT}${ex.prop === 'chair' ? CHAIR : ''}
    <g class="body" ${mirror ? 'transform="translate(200,0) scale(-1,1)"' : ''}>${bodyMarkup(q)}</g></svg>`;
}

/* One rAF loop drives every animated figure on screen */
const Anim = {
  list: [], running: false,
  scan(root) {
    (root || document).querySelectorAll('video[data-animvid]').forEach(v => {
      if (v._anim) return;
      v._anim = { svg: v, video: v };
      this.list.push(v._anim);
      // iPhone in Low Power Mode (or a failed load) blocks video: fall back to the image cross-fade
      const fallback = () => {
        const box = v.parentElement, ex = exById(v.dataset.animvid);
        if (!box || !box.isConnected || !ex || box._fellBack) return;
        box._fellBack = true;
        box.outerHTML = figureIMG(ex, v.dataset.animvid, FIG_IMG[v.dataset.animvid.split(':')[0]], { anim: true, noVideo: true });
        Anim.scan(document);
      };
      v.addEventListener('error', fallback);
      const p = v.play(); if (p && p.catch) p.catch(err => { if (err && err.name === 'NotAllowedError') fallback(); });
    });
    (root || document).querySelectorAll('.fig-img[data-animimg]').forEach(el => {
      if (el._anim) return;
      const ex = exById(el.dataset.animimg);
      if (!ex) return;
      el._anim = { svg: el, imgs: [...el.querySelectorAll('img')], period: ex.period || Math.max(1200, (ex.spr || 1.6) * 1000), t0: performance.now(), phase: 0 };
      this.list.push(el._anim);
    });
    (root || document).querySelectorAll('svg[data-anim]').forEach(svg => {
      if (svg._anim) return;
      const ex = exById(svg.dataset.anim);
      if (!ex) return;
      const g = svg.querySelector('.body');
      const refs = {};
      ['fa', 'fl', 'ne', 'to', 'nl', 'na', 'hd', 's1', 'hr'].forEach(c => refs[c] = g.querySelector('.' + c));
      const A = fullPose(PO[ex.poses[0]]), B = fullPose(PO[ex.poses[1] || ex.poses[0]]);
      svg._anim = { svg, refs, A, B, period: ex.period || Math.max(1200, (ex.spr || 1.6) * 1000), t0: performance.now(), phase: 0 };
      this.list.push(svg._anim);
    });
    if (!this.running) { this.running = true; requestAnimationFrame(this.tick); }
  },
  tick(now) {
    Anim.list = Anim.list.filter(a => a.svg.isConnected);
    for (const a of Anim.list) {
      if (a.video) {
        const paused = !!a.svg.closest('.is-paused');
        if (paused && !a.video.paused) a.video.pause();
        else if (!paused && a.video.paused) { const p = a.video.play(); if (p && p.catch) p.catch(() => { }); }
        continue;
      }
      if (a.svg.closest('.is-paused')) { a.t0 = now - a.phase * a.period; continue; }
      a.phase = ((now - a.t0) / a.period) % 1;
      const tt = 0.5 - 0.5 * Math.cos(a.phase * Math.PI * 2);
      if (a.imgs) {
        // position along the frames; the next frame fades in on top of the current one
        const x = tt * (a.imgs.length - 1), k = Math.min(Math.floor(x), a.imgs.length - 2), f = x - k;
        a.imgs.forEach((im, i) => { im.style.opacity = i === k ? 1 : i === k + 1 ? f.toFixed(3) : 0; });
      } else setFigPose(a.refs, lerpPose(a.A, a.B, tt));
    }
    if (Anim.list.length) requestAnimationFrame(Anim.tick); else Anim.running = false;
  }
};

/* Muscle map: front + back silhouettes, highlighted regions in blue */
function muscleMap(muscles) {
  const on = m => muscles.includes(m) ? 'var(--blue)' : '#cfcfcf';
  const base = '#cfcfcf';
  const body = (x, back) => `
    <g transform="translate(${x},0)" stroke="#fff" stroke-width="1.6" stroke-linejoin="round">
      <ellipse cx="60" cy="22" rx="13" ry="16" fill="${base}"/>
      <path d="M53 37 h14 v8 h-14z" fill="${base}"/>
      <path d="M30 46 Q60 38 90 46 L88 60 L32 60 Z" fill="${back ? on('shoulders') : base}"/>
      <ellipse cx="27" cy="54" rx="9" ry="11" fill="${on('shoulders')}"/>
      <ellipse cx="93" cy="54" rx="9" ry="11" fill="${on('shoulders')}"/>
      <path d="M19 64 L31 62 L28 104 L20 104 Z" fill="${base}"/>
      <path d="M101 64 L89 62 L92 104 L100 104 Z" fill="${base}"/>
      <path d="M20 106 L28 106 L25 138 L17 138 Z" fill="${base}"/>
      <path d="M100 106 L92 106 L95 138 L103 138 Z" fill="${base}"/>
      <path d="M14 140 l14 0 l-2 12 l-12 0z" fill="${base}"/>
      <path d="M106 140 l-14 0 l2 12 l12 0z" fill="${base}"/>
      ${back ? `
        <path d="M33 62 L58 62 L58 96 L40 100 Z" fill="${base}"/>
        <path d="M87 62 L62 62 L62 96 L80 100 Z" fill="${base}"/>
        <path d="M40 102 L58 98 L58 118 L42 118 Z" fill="${on('lowerback')}"/>
        <path d="M80 102 L62 98 L62 118 L78 118 Z" fill="${on('lowerback')}"/>
        <path d="M38 120 L59 120 L59 142 Q46 146 37 138 Z" fill="${on('glutes')}"/>
        <path d="M82 120 L61 120 L61 142 Q74 146 83 138 Z" fill="${on('glutes')}"/>
      ` : `
        <path d="M33 62 L58 62 L58 78 L36 76 Z" fill="${base}"/>
        <path d="M87 62 L62 62 L62 78 L84 76 Z" fill="${base}"/>
        ${[0, 1, 2, 3].map(r => `<rect x="46" y="${80 + r * 10.5}" width="13" height="9.5" rx="2" fill="${on('abs')}"/><rect x="61" y="${80 + r * 10.5}" width="13" height="9.5" rx="2" fill="${on('abs')}"/>`).join('')}
        <path d="M36 78 L44 80 L44 122 L38 116 Q34 98 36 78 Z" fill="${on('obliques')}"/>
        <path d="M84 78 L76 80 L76 122 L82 116 Q86 98 84 78 Z" fill="${on('obliques')}"/>
        <path d="M38 120 L58 126 L56 140 L37 136 Z" fill="${on('hipflex')}"/>
        <path d="M82 120 L62 126 L64 140 L83 136 Z" fill="${on('hipflex')}"/>
      `}
      <path d="M37 ${back ? 144 : 138} L58 ${back ? 146 : 142} L56 200 L42 200 Z" fill="${on('legs')}"/>
      <path d="M83 ${back ? 144 : 138} L62 ${back ? 146 : 142} L64 200 L78 200 Z" fill="${on('legs')}"/>
      <path d="M42 202 L56 202 L54 252 L45 252 Z" fill="${base}"/>
      <path d="M78 202 L64 202 L66 252 L75 252 Z" fill="${base}"/>
      <path d="M42 254 l12 0 l2 8 l-16 0z" fill="${base}"/>
      <path d="M78 254 l-12 0 l-2 8 l16 0z" fill="${base}"/>
    </g>`;
  return `<svg viewBox="0 0 280 266" class="muscle-map" aria-hidden="true">${body(10, false)}${body(150, true)}</svg>`;
}
