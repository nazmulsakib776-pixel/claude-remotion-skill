import re,json
src=open('src/story.ts',encoding='utf8').read()
rows=re.findall(r"\['(L\d+)','(\w+)',\s*'(.*?)',\s*([\d.]+)\]",src)
t=0;out=[];md=["# মায়ের পায়ের নিচে জান্নাত! — সিন টাইমিং (Silent render, voice-over পরে)\n","1080×1920 · 30 fps · মোট 90.0 s\n","| # | সময় (শুরু → শেষ) | দৈর্ঘ্য | সিন | লাইন |","|---|---|---|---|---|"]
def mmss(x): return f"{int(x//60):02d}:{x%60:05.2f}"
words=[]
for id,sc,tx,d in rows:
    d=float(d); s=t; e=t+d; t=e
    md.append(f"| {id} | {mmss(s)} → {mmss(e)} | {d:.1f}s | {sc} | {tx} |")
    ws=tx.split(); wt=[len(w)+2.2 for w in ws]; sm=sum(wt); span=d-0.9; cur=s+0.45; wl=[]
    for w,x in zip(ws,wt):
        dd=span*x/sm; wl.append({"w":w,"start":round(cur,2),"end":round(cur+dd,2)}); cur+=dd
    out.append({"id":id,"scene":sc,"text":tx,"start":s,"end":e,"dur":d,"words":wl})
md.append("\n## শব্দ-ভিত্তিক সাবটাইটেল টাইমিং (voice-over রেকর্ডিংয়ের গাইড)\n")
for l in out:
    md.append(f"**{l['id']}** ({mmss(l['start'])}–{mmss(l['end'])}): "+" · ".join(f"{w['w']} `{w['start']:.2f}`" for w in l['words'])+"\n")
open('out/scene-timing.md','w',encoding='utf8').write("\n".join(md))
json.dump(out,open('out/scene-timing.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
print(t)
