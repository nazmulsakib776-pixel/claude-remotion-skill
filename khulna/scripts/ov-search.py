#!/usr/bin/env python3
"""Openverse metadata search; prints candidates (title, creator, licence, original host/url, landing page)."""
import json,subprocess,sys,time,re,urllib.parse
UA="ClaudeCodeFetcher/1.0 (https://claude.ai/code; educational documentary tooling)"
def jget(u):
    for i in range(40):
        r=subprocess.run(["curl","-s","-m","40","-A",UA,u],capture_output=True)
        try:
            d=json.loads(r.stdout)
            if 'detail' in d and 'throttled' in str(d['detail']):
                m=re.search(r'(\d+) seconds',d['detail']); time.sleep(int(m.group(1))+2 if m else 30); continue
            return d
        except Exception: time.sleep(20)
for q in sys.argv[1:]:
    print("=====",q,flush=True)
    d=jget("https://api.openverse.org/v1/images/?"+urllib.parse.urlencode({"q":q,"page_size":20,"license_type":"all-cc"}))
    for r in (d or {}).get('results',[]):
        print(f"- [{r['source']}] {r['title'][:70]} | {r['creator']} | {r['license']} {r.get('license_version','')} | {r['url']} | {r.get('foreign_landing_url','')} | {r.get('width')}x{r.get('height')}",flush=True)
        print("    tags:",[t['name'] for t in r.get('tags',[])][:8],flush=True)
    time.sleep(5)
