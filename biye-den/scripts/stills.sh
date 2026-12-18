#!/bin/bash
# usage: stills.sh t1 t2 ... (global seconds)
cd "$(dirname "$0")/.."
for t in "$@"; do
  f=$(python3 -c "print(int(round($t*30)))")
  echo "npx remotion still src/index.ts BiyeDen out/stills/f_$(printf %05d $f).png --frame=$f >/dev/null 2>&1"
done | xargs -P 4 -I{} bash -c "{}"
