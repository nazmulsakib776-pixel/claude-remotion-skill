#!/usr/bin/env python3
"""Pass 1: fetch Commons metadata for each 'key|File title' in scripts/photos.txt -> src/photo-meta.json.
Pass 2: download originals (slow retry; Wikimedia rate-limits) and downscale to <=1920px into public/photos/<key>.jpg."""
import json,subprocess,sys,time,urllib.parse,re,os
UA="ClaudeCodeFetcher/1.0 (https://claude.ai/code; educational documentary tooling)"
def get_json(u):
    for i in range(120):
        r=subprocess.run(["curl","-s","-m","40","-A",UA,u],capture_output=True)
        try: return json.loads(r.stdout)
        except Exception: print('api throttled, retry',i,flush=True); time.sleep(20)
def download(u,out):
    tmp=out+".part"
    subprocess.run(["curl","-sL","-m","120","-A",UA,"-o",tmp,u])
    ok=os.path.exists(tmp) and open(tmp,'rb').read(2)==b'\xff\xd8'
    if ok:
        subprocess.run(["convert",tmp+"[0]","-auto-orient","-resize","1920x1920>","-quality","90",out]); os.remove(tmp)
    elif os.path.exists(tmp): os.remove(tmp)
    return ok
metaf='src/photo-meta.json'
meta=json.load(open(metaf)) if os.path.exists(metaf) else {}
items=[l.strip().split('|',1) for l in open('scripts/photos.txt') if l.strip() and not l.startswith('#')]
for key,title in items:
    if key in meta: continue
    time.sleep(4)
    r=get_json("https://commons.wikimedia.org/w/api.php?"+urllib.parse.urlencode(dict(action="query",titles="File:"+title,prop="imageinfo|categories|coordinates",iiprop="url|size|extmetadata",cllimit=50,format="json")))
    pg=list(r["query"]["pages"].values())[0]
    if "imageinfo" not in pg: print("MISSING",key,title,flush=True); continue
    ii=pg["imageinfo"][0]; m=ii["extmetadata"]
    g=lambda k:re.sub(r"\s+"," ",re.sub("<[^>]+>","",m.get(k,{}).get("value",""))).strip()
    meta[key]=dict(title=pg["title"],page="https://commons.wikimedia.org/wiki/"+urllib.parse.quote(pg["title"].replace(" ","_")),url=ii["url"].split("?")[0],
        artist=g("Artist"),license=g("LicenseShortName"),licenseUrl=m.get("LicenseUrl",{}).get("value",""),
        desc=g("ImageDescription")[:400],date=g("DateTimeOriginal"),gps=[g("GPSLatitude"),g("GPSLongitude")],width=ii["width"],height=ii["height"],
        cats=[c["title"] for c in pg.get("categories",[])],coords=pg.get("coordinates",[]))
    json.dump(meta,open(metaf,'w'),ensure_ascii=False,indent=1); print("meta",key,flush=True)
os.makedirs('public/photos',exist_ok=True)
# Wikimedia rate-limits this egress IP; empirically one request after ~10 quiet minutes succeeds. Be patient and polite.
import sys
WAIT=int(os.environ.get("PHOTO_WAIT","600"))
time.sleep(int(os.environ.get("PHOTO_FIRST_WAIT","0")))
for _ in range(60):
    todo=[k for k,_t in items if k in meta and not os.path.exists(f'public/photos/{k}.jpg')]
    if not todo: break
    k=todo[_ % len(todo)]
    ok=download(meta[k]["url"],f'public/photos/{k}.jpg'); print(time.strftime('%H:%M:%S'),"download",k,ok,flush=True)
    time.sleep(WAIT)
