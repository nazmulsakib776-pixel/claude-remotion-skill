#!/usr/bin/env python3
"""Download the Commons files listed in scripts/photos.txt ('key|File title|maxwidth') into public/photos/<key>.jpg (polite, retrying)."""
import subprocess,hashlib,urllib.parse,os,time,sys
UA="ClaudeCodeFetcher/1.0 (https://claude.ai/code; educational documentary tooling)"
os.makedirs('public/photos',exist_ok=True)
for l in open('scripts/photos.txt'):
    if not l.strip() or l.startswith('#'): continue
    key,title,w=l.strip().split('|'); out=f'public/photos/{key}.jpg'
    if os.path.exists(out): continue
    n=title.replace(' ','_'); h=hashlib.md5(n.encode()).hexdigest(); q=urllib.parse.quote(n)
    full=f"https://upload.wikimedia.org/wikipedia/commons/{h[0]}/{h[:2]}/{q}"
    thumb=f"https://upload.wikimedia.org/wikipedia/commons/thumb/{h[0]}/{h[:2]}/{q}/{w}px-{q}"
    for attempt in int(os.environ.get("TRIES","6")) * [0] and range(int(os.environ.get("TRIES","6"))):
        url=full if w=='0' else thumb
        subprocess.run(["curl","-sL","-m","120","-A",UA,"-o",out+".part",url])
        ok=os.path.exists(out+'.part') and open(out+'.part','rb').read(2)==b'\xff\xd8'
        if ok: os.rename(out+'.part',out); print('ok',key,flush=True); break
        print('retry',key,attempt,flush=True); time.sleep(int(os.environ.get("RETRY_WAIT","45")))
    time.sleep(12)
