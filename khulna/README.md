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

## Status (work in progress)
Segment renders A–G (all non-photo shots) are complete, but the final MP4 is **not** committed: `upload.wikimedia.org` rate-limited (HTTP 429) the build machine's IP, so only the Rupsha photo (`public/photos/rupsha1.jpg`) could be downloaded. Metadata for the other verified Commons photos is in `src/photo-meta.json`.
To finish on a machine/IP that can reach Commons:
```bash
python3 scripts/fetch-photos.py && node scripts/manifest.mjs
FORCE=1 scripts/render-segments.sh H:870-1049 I:2010-2429 J:2700-3119 K:3540-3929 L:6330-6629 M:6870-7229 N:8580-8999
# (A:0-869 B:1050-2009 C:2430-2699 D:3120-3539 E:3930-6329 F:6630-6869 G:7230-8579 are photo-independent)
scripts/assemble.sh
```
