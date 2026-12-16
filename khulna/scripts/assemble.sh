#!/usr/bin/env bash
# Stitch rendered segments (frame order) into khulna-detailed-visuals.mp4 — stream copy, no audio.
set -e
cd "$(dirname "$0")/.."
ORDER="A H B I C J D K E L F M G N"
: > out/concat.txt
for s in $ORDER; do [ -f out/seg/$s.mp4 ] || { echo "missing segment $s"; exit 1; }; echo "file 'seg/$s.mp4'" >> out/concat.txt; done
ffmpeg -v error -y -f concat -safe 0 -i out/concat.txt -c copy -an -movflags +faststart khulna-detailed-visuals.mp4
ffprobe -v error -show_entries stream=index,codec_type,codec_name,width,height,r_frame_rate,pix_fmt -show_entries format=duration,size -of default=nw=1 khulna-detailed-visuals.mp4
