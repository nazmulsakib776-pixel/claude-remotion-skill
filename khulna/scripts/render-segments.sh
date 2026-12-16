#!/usr/bin/env bash
# Render frame ranges as segments (same encoder settings), then stitch with ffmpeg concat (stream copy).
# usage: scripts/render-segments.sh A:0-869 B:1050-2009 ...
set -e
cd "$(dirname "$0")/.."; mkdir -p out/seg
for spec in "$@"; do
  name=${spec%%:*}; range=${spec#*:}
  [ -f out/seg/$name.mp4 ] && [ -z "$FORCE" ] && { echo "skip $name"; continue; }
  npx remotion render src/index.ts Khulna out/seg/$name.mp4 --frames=$range --codec h264 --crf 20 --muted --pixel-format yuv420p --concurrency 3 --log=error
  echo "done $name $range"
done
