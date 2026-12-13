#!/bin/bash
# mux.sh <slug> <out.mp4> : video (out/<slug>.mp4) + exact-text TTS narration + quiet bed
set -e; cd "$(dirname "$0")"
slug=$1; out=$2
ffmpeg -y -v error -i out/$slug.mp4 -i audio/$slug.wav -i audio/${slug}_bed.wav \
 -filter_complex "[1:a]loudnorm=I=-15:TP=-1.5:LRA=7,aresample=44100[n];[2:a]volume=0.16,aresample=44100[b];[n][b]amix=inputs=2:duration=first:normalize=0[a]" \
 -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "$out"
