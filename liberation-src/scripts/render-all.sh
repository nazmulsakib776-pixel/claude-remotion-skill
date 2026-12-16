#!/bin/bash
cd "$(dirname "$0")/.."
while IFS=: read -r id file; do
  [ -f "../liberation/$file.mp4" ] && continue
  scripts/render.sh "$id" "$file" 4 2>&1 | grep -v -i -E "memory|docker|cgroup|differing"
  echo "RENDERED $file $(date +%T)"
done <<'L'
jessore:01-jessore
chattogram:02-chattogram-kalurghat
tangail:03-tangail-kaderia
sylhet:04-sylhet
rajshahi:05-rajshahi
barisal:06-barisal
mymensingh:07-mymensingh-haluaghat
cumilla:08-cumilla
rangpur:09-rangpur
dinajpur:10-dinajpur
L
echo ALLDONE
