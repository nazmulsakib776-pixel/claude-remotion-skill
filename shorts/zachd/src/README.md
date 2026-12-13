# ZachD-style history Shorts (25 Mansa Musa, 39 Bakhtiyar Khilji)

True 3D three.js scenes (ZachD-films engine: bloom, DOF, shadows) rendered headless, 1080x1920 @30fps.
SILENT-TIMED: no voice is baked in (only robotic offline Bengali TTS was available). Subtitles and shot cuts are
timed to a natural narration pace (`data/*.json`, exact script text from SCRIPTS_100.md) so a real voice can be dropped in.
Sound effects are synthesised by `sfx.py`.

```
npm install
python3 sfx.py mansa-musa out/mansa-musa.wav
node render.mjs video mansa-musa out/mansa-musa.mp4 4 30
./mux.sh mansa-musa ../25-mansa-musa.mp4        # same for bakhtiyar-khilji -> ../39-bakhtiyar-khilji.mp4
```
Shots: `src/videos/<slug>.js`; shared helpers: `src/common.js`. Preview a frame: `node render.mjs still <slug> 1,6,12 dir`.
