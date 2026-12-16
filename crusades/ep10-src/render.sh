#!/bin/bash
# Renders Ep10 in 7 section chunks (so one section can be re-rendered alone), then concatenates to ../ep10-visuals.mp4
# usage: ./render.sh [section numbers...]   (default: all)
cd "$(dirname "$0")"
B=(0 1110 2370 3540 5370 6750 7560 8340)
mkdir -p out
secs=${@:-1 2 3 4 5 6 7}
for s in $secs; do
  a=${B[$((s-1))]}; b=$((${B[$s]}-1))
  npx remotion render src/index.ts Ep10 out/sec$s.mp4 --frames=$a-$b --concurrency=4 --codec=h264 --crf=20 --muted --log=error || exit 1
done
rm -f out/list.txt; for s in 1 2 3 4 5 6 7; do echo "file 'sec$s.mp4'" >> out/list.txt; done
ffmpeg -y -loglevel error -f concat -safe 0 -i out/list.txt -c copy -an -movflags +faststart ../ep10-visuals.mp4
