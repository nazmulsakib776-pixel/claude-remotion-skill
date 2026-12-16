#!/usr/bin/env python3
"""Commons metadata (author, licence, description, categories, page URL) for every key in scripts/photos.txt -> src/photo-meta.json"""
import json,subprocess,re,time,urllib.parse,os
UA="ClaudeCodeFetcher/1.0 (https://claude.ai/code; educational documentary tooling)"
items=[l.strip().split('|') for l in open('scripts/photos.txt') if l.strip() and not l.startswith('#')]
meta=json.load(open('src/photo-meta.json')) if os.path.exists('src/photo-meta.json') else {}
for key,title,_w in items:
    if key in meta: continue
    for i in range(8):
        r=subprocess.run(["curl","-s","-m","40","-A",UA,"-G","https://commons.wikimedia.org/w/api.php","--data-urlencode","action=query","--data-urlencode","titles=File:"+title,"--data-urlencode","prop=imageinfo|categories","--data-urlencode","iiprop=url|size|extmetadata","--data-urlencode","cllimit=40","--data-urlencode","format=json"],capture_output=True,text=True).stdout
        try: pg=list(json.loads(r)["query"]["pages"].values())[0]; break
        except Exception: time.sleep(20)
    ii=pg["imageinfo"][0]; m=ii["extmetadata"]
    g=lambda k:re.sub(r"\s+"," ",re.sub("<[^>]+>","",m.get(k,{}).get("value",""))).strip()
    artist=re.sub(r"(.+?)\1$",r"\1",g("Artist")).replace("Unknown authorUnknown author","Unknown author")
    meta[key]=dict(title=pg["title"],page="https://commons.wikimedia.org/wiki/"+urllib.parse.quote(pg["title"].replace(" ","_")),url=ii["url"],artist=artist,license=g("LicenseShortName"),licenseUrl=m.get("LicenseUrl",{}).get("value",""),desc=g("ImageDescription")[:500],date=g("DateTimeOriginal"),width=ii["width"],height=ii["height"],cats=[c["title"] for c in pg.get("categories",[])])
    json.dump(meta,open('src/photo-meta.json','w'),ensure_ascii=False,indent=1); print('meta',key,flush=True); time.sleep(4)
