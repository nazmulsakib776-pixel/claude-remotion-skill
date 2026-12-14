#!/bin/bash
# waits for each render, then muxes NN-slug.mp4 and extracts start/mid/end frames into out/chk/
cd "$(dirname "$0")"; mkdir -p out/chk
i=0
for s in mehmed-ships hezarfen-flight bengal-giraffe lubna-library jazari-robots nur-jahan-coin ziryab-table ibn-sina-canon free-hospital sutayta-math; do
  n=$(python3 -c "import json;print('%02d'%json.load(open('data/$s.json'))['n'])")
  until grep -q "DONE $s" render.log; do sleep 10; done
  [ -f $n-$s.mp4 ] && [ "$s" = mehmed-ships ] || ./mux.sh $s $n-$s.mp4
  d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $n-$s.mp4)
  for p in 2 0.25 0.5 0.75 0.97; do ffmpeg -v error -y -ss $(python3 -c "print(max(2,$d*$p) if $p!=2 else 2)") -i $n-$s.mp4 -frames:v 1 out/chk/$n-$p.png; done
  python3 src/sheet.py out/chk/$n-$s.jpg out/chk/$n-2.png out/chk/$n-0.25.png out/chk/$n-0.5.png out/chk/$n-0.75.png out/chk/$n-0.97.png
  echo "FINISHED $n-$s $d $(date +%T)"
done
