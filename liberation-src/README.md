# Liberation War — district documentary reels

One parameterized Remotion composition (`Documentary`, prop `id`) + a data file (`src/data.ts`) for 10 district stories.
Shared components: map/route/pulse markers (`src/mapscene.tsx`), flag / date typography / film look (`src/fx.tsx`),
and symbolic scenes — flag raising, crowd, radio tower, bridge blast, river escape, parachutes, timeline, memorial (`src/scenes.tsx`).

1080x1920, 30 fps, 100 s, silent (`--muted`). On-screen text is only place names, dates and the "by NS" watermark.

```bash
npm install
node scripts/check.mjs                      # scene durations sum to 100 s per district
node scripts/stills.mjs out/stills all 0.6  # one still per scene, for layout checks
scripts/render.sh jessore 01-jessore        # -> ../liberation/01-jessore.mp4
scripts/render-all.sh                       # all ten
```
