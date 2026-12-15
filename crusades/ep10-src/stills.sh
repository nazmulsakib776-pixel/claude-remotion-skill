#!/bin/bash
# usage: stills.sh outdir sec1 sec2 ...   (renders PNG stills at given seconds, 30fps)
out=$1; shift; mkdir -p $out
for s in "$@"; do npx remotion still src/index.ts Ep10 $out/s$s.png --frame=$(python3 -c "print(int($s*30))") --log=error >/dev/null 2>&1 || echo fail $s; done
