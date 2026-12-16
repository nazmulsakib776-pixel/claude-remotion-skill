# মজলুম জননেতা ভাসানী — documentary visuals (silent, 1280×720, 300 s)

Remotion project for `bhashani-visuals.mp4`, built from `script-v1.md` (14 scenes, timing proportional to the script sections).

```bash
npm install
node scripts/extract-geo.mjs      # Natural Earth outlines -> src/geo.json
python3 scripts/fetch-photos.py   # Commons photos listed in scripts/photos.txt -> public/photos (slow: Wikimedia rate-limits)
python3 scripts/fetch-meta.py     # Commons author/licence metadata -> src/photo-meta.json
node scripts/manifest.mjs         # lists photos present (a missing photo falls back to typography)
scripts/render.sh                 # -> bhashani-visuals.mp4 (muted, no audio track)
python3 scripts/make-credits.py   # regenerates CREDITS.md
node scripts/stills.mjs out/s 300 900 ...   # QA stills at given frame numbers
```

- `src/story.tsx` — the shot list (14 scenes) · `src/Map.tsx` — schematic maps · `src/ui.tsx` — photo/typography primitives, bottom-right "by NS" · `src/Credits.tsx` — closing card with photo credits
- `CREDITS.md` — every image source, licence, author and the verification note
