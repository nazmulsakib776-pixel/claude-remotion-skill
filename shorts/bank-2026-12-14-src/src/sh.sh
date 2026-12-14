#!/bin/bash
# sh.sh <slug> <t1,t2,..> [scale]  -> out/<slug>_sheet.jpg
cd "$(dirname "$0")/.."; slug=$1; ts=$2; sc=${3:-0.5}
rm -rf out/test_$slug; node render.mjs still $slug $ts out/test_$slug $sc 2>&1 | grep -E "pageerror|Error|error" | head -5
python3 src/sheet.py out/${slug}_sheet.jpg $(for t in ${ts//,/ }; do printf "out/test_$slug/${slug}_%.2f.png " $t; done)
