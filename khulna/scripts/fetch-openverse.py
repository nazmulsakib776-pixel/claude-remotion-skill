#!/usr/bin/env python3
"""Fallback: when Wikimedia image CDN rate-limits us, fetch the SAME Commons files via Openverse's thumbnail proxy.
Matches Openverse records to our Commons titles by landing URL (so the file identity is verified)."""
import json,subprocess,time,urllib.parse,os,re
UA="ClaudeCodeFetcher/1.0 (https://claude.ai/code; educational documentary tooling)"
meta=json.load(open('src/photo-meta.json'))
def jget(u):
    for i in range(60):
        r=subprocess.run(["curl","-s","-m","40","-A",UA,u],capture_output=True)
        try:
            d=json.loads(r.stdout)
            if 'detail' in d and 'throttled' in d['detail']:
                m=re.search(r'(\d+) seconds',d['detail']); print('throttled',d['detail'],flush=True); time.sleep(int(m.group(1))+3 if m else 30); continue
            return d
        except Exception: time.sleep(20)
os.makedirs('public/photos',exist_ok=True)
for k,v in meta.items():
    out=f'public/photos/{k}.jpg'
    if os.path.exists(out): continue
    title=v['title'].replace('File:','')
    q=urllib.parse.quote(re.sub(r'\.\w+$','',title))
    d=jget(f"https://api.openverse.org/v1/images/?q={q}&source=wikimedia&page_size=20")
    hit=None
    for r in (d or {}).get('results',[]):
        if urllib.parse.unquote(r.get('foreign_landing_url','')).replace('_',' ').endswith(title): hit=r; break
    if not hit: print('no openverse match',k,flush=True); continue
    print('match',k,hit['id'],hit['license'],hit['creator'],flush=True)
    tmp=out+'.part'
    for i in range(30):
        subprocess.run(["curl","-sL","-m","90","-A",UA,"-o",tmp,hit['thumbnail']])
        if os.path.exists(tmp) and open(tmp,'rb').read(2)==b'\xff\xd8':
            subprocess.run(["convert",tmp+"[0]","-auto-orient","-quality","92",out]); os.remove(tmp); print('saved',k,flush=True); break
        time.sleep(30)
    time.sleep(3)
