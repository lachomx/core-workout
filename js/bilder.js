/* Realistic exercise images (made with Codex, see bilder-ki/).
   id → [start, end] or [single] for holds. Files live in img/ as WebP (3:2, head on the left).
   Exercises without an entry keep their SVG stick figure. ":R" sides are mirrored in CSS. */
const FIG_IMG = {
  crunch: ['img/crunch_a.webp', 'img/crunch_q.webp', 'img/crunch_m.webp', 'img/crunch_b.webp'],
  plank: ['img/plank.webp'],
  side_plank: ['img/side_plank.webp']
};

/* Seamless motion loops (animated WebP from the Krea MP4 – plays on iPhone even in Low Power Mode; MP4 also supported) made with Krea from the start and end image above, see bilder-ki/).
   Used where a figure is animated (detail view, player); lists keep the still image. */
const FIG_VID = {
  crunch: 'vid/crunch.mp4'
};
