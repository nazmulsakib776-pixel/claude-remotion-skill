# history-shorts-src

Five 9:16 Bengali history Shorts (three.js scenes rendered frame-by-frame through Playwright + ffmpeg, same approach as the other `*-src` folders).

- `scripts_bn.json` – exact narration lines extracted by `extract.py` from SCRIPTS_100.md (not edited).
- `tts.py` – offline Bengali TTS (`espeak-ng -v bn`), per-sentence synthesis, word timings -> `data/<slug>.json`, `audio/<slug>.wav`.
- `src/engine.js` – renderer, shot timeline keyed to sentence starts, one-line word-by-word gold subtitles, "by NS" credit. No badge asset exists in the repo, so none is drawn.
- `src/kit.js` – procedural 3D kit (humanoids, horses, camels, elephants, buildings, particles). `src/videos/*.js` – one file per video.
- `render.mjs video <slug> out/<slug>.mp4 3 30` then `./mux.sh <slug> ../<file>.mp4` (adds narration + quiet synthesized bed).
- Setup: `npm install`, `apt-get install espeak-ng`, `python3 extract.py <SCRIPTS_100.md> && python3 tts.py`, `python3 bed.py <slug> <hz>`.
