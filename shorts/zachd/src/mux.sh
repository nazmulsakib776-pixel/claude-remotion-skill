#!/bin/bash
# silent-timed final: rendered video + synthesised SFX bed (no voice). usage: mux.sh <slug> <final.mp4>
set -e; cd "$(dirname "$0")"
ffmpeg -loglevel error -y -i out/$1.mp4 -i out/$1.wav -map 0:v -map 1:a -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 192k -af "loudnorm=I=-18:TP=-1.5,apad" -t "$(python3 -c "import json;print(json.load(open('data/$1.json'))['duration'])")" "$2"
