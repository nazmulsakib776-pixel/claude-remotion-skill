#!/usr/bin/env bash
# Full render -> bhashani-visuals.mp4 (h264, yuv420p, muted: no audio track)
set -e; cd "$(dirname "$0")/.."
npx remotion render src/index.ts Bhashani bhashani-visuals.mp4 --codec h264 --crf 20 --muted --pixel-format yuv420p --concurrency 4 --log=error
