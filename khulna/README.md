# Khulna — detailed documentary visuals (silent, 1280×720, ~300 s)

Remotion project for `khulna-detailed-visuals.mp4`, built section by section from `khulna-detailed-script-v2.md`.

```bash
npm install
node scripts/build-fonts.mjs                # copies Noto Sans/Serif Bengali (fontsource) into public/fonts
python3 scripts/fetch-photos.py             # Commons metadata -> src/photo-meta.json, photos -> public/photos
node scripts/manifest.mjs                   # records which photos are present (missing ones fall back to typography cards)
npm run render                              # -> out/khulna-detailed-visuals.mp4 (muted: no audio track)
python3 scripts/make-credits.py             # regenerates CREDITS.md
```

- `src/story.tsx` — the shot list (text, dates, names follow the script's sections)
- `src/MapShot.tsx` — animated schematic maps (Natural Earth outline; rivers/places are approximate and labelled as such)
- `src/ui.tsx` — Ken Burns photo shots, typography shots, 1971 flag, bottom-right "by NS"
- `CREDITS.md` — photo credits, licences and the verification notes for every named place

## Build notes
The final video was rendered as frame-range segments (see `scripts/render-segments.sh`, `scripts/assemble.sh`) and stitched with ffmpeg stream copy:

```bash
scripts/render-segments.sh A:0-869 H:870-1049 B:1050-2009 I:2010-2429 C:2430-2699 J:2700-3119 D:3120-3539 K:3540-3929 E:3930-6329 L:6330-6629 F:6630-6869 M:6870-7229 G:7230-8579 N:8580-8999
scripts/assemble.sh   # -> khulna-detailed-visuals.mp4 (no audio stream)
```
Photos live in `public/photos/` (keys in `scripts/photos.txt`; verification notes in `scripts/used.txt` and `CREDITS.md`). Shiromoni has no verified photo on Commons, so it is shown with an animated map and typography.
