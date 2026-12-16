#!/bin/bash
# usage: scripts/render.sh <id> <file> [concurrency]
cd "$(dirname "$0")/.."
npx remotion render src/index.ts Documentary "../liberation/$2.mp4" --props="{\"id\":\"$1\"}" --codec h264 --crf 29 --muted --concurrency "${3:-4}" --log=error
