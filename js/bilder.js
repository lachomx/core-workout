/* Realistic exercise images (made with Codex, see bilder-ki/).
   id → [start, end] or [single] for holds. Files live in img/ as WebP (3:2, head on the left).
   Exercises without an entry keep their SVG stick figure. ":R" sides are mirrored in CSS. */
const FIG_IMG = {
  crunch: ['img/crunch_a.webp', 'img/crunch_q.webp', 'img/crunch_m.webp', 'img/crunch_b.webp'],
  plank: ['img/plank.webp'],
  side_plank: ['img/side_plank.webp'],
  leg_raise: ['img/leg_raise.webp'],
  v_up: ['img/v_up.webp'],
  bicycle: ['img/bicycle.webp'],
  russian_twist: ['img/russian_twist.webp'],
  scissor_kicks: ['img/scissor_kicks.webp'],
  toe_touch: ['img/toe_touch.webp'],
  cross_crunch: ['img/cross_crunch.webp'],
  knee_tuck: ['img/knee_tuck.webp'],
  v_sit_hold: ['img/v_sit_hold.webp'],
  hollow_hold: ['img/hollow_hold.webp'],
  heel_touch: ['img/heel_touch.webp'],
  seated_cross: ['img/seated_cross.webp'],
  side_hip_dip: ['img/side_hip_dip.webp']
};

/* Seamless motion loops (MP4) made with the photo puppet (bilder-ki/puppe/ANLEITUNG.md); russian_twist is still a Krea clip.
   vid/<id>.webp = first frame, shown while the video loads. Raise ?v= when a video changes, otherwise phones keep the old file.
   Used where a figure is animated (detail view, player); lists keep the still image. */
const FIG_VID = {
  crunch: 'vid/crunch.mp4?v=2',
  leg_raise: 'vid/leg_raise.mp4?v=2',
  russian_twist: 'vid/russian_twist.mp4',
  scissor_kicks: 'vid/scissor_kicks.mp4?v=2',
  knee_tuck: 'vid/knee_tuck.mp4?v=2',
  v_up: 'vid/v_up.mp4?v=2'
};
