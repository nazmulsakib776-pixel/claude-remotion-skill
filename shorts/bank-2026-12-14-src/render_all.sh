#!/bin/bash
# render every video (video-only mp4 into out/), 30 fps, 4 workers each
cd "$(dirname "$0")"
for s in "$@"; do rm -rf tmp/$s; node render.mjs video $s out/$s.mp4 4 30 1 2>&1 | grep -v "GL Driver" | tail -2; echo "DONE $s $(date +%T)"; done
