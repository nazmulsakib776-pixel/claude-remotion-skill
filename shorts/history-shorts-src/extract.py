# Extract the 5 exact narration texts from SCRIPTS_100.md (body line only, untouched)
import re, json, sys
src = sys.argv[1]
lines = open(src, encoding='utf-8').read().split('\n')
ids = {'25':'mansa-musa','1':'ibn-al-haytham','8':'fatima-al-fihri','39':'bakhtiyar-khilji','45':'plassey'}
out = {}
for i, l in enumerate(lines):
    m = re.match(r'^## (\d+)\. (.*)$', l)
    if m and m.group(1) in ids:
        out[m.group(1)] = {'slug': ids[m.group(1)], 'title': m.group(2), 'text': lines[i+1].strip()}
json.dump(out, open('scripts_bn.json','w'), ensure_ascii=False, indent=1)
print({k: len(v['text']) for k, v in out.items()})
