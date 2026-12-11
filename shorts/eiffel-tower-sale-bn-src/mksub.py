import json
from PIL import Image, ImageDraw, ImageFont
FONT='/tmp/claude-0/s/832348541861/scratchpad/fonts/HindSiliguri-Bold.ttf'
W,H=1080,1920
D=json.load(open('audio/timings.json'))
words=[w for s in D['sentences'] for w in s['words']]
TOT=D['total_duration']
f=ImageFont.truetype(FONT,84,layout_engine=ImageFont.Layout.RAQM)
fc=ImageFont.truetype(FONT,34,layout_engine=ImageFont.Layout.RAQM)
# chunks
chunks=[];cur=[]
for w in words:
    cur.append(w)
    if len(cur)>=4 or w['word'][-1] in ',।.?!':
        chunks.append(cur);cur=[]
if cur: chunks.append(cur)
def tw(t): return f.getlength(t,language='bn')
def render(chunk,k,path):
    im=Image.new('RGBA',(W,H),(0,0,0,0)); d=ImageDraw.Draw(im)
    sp=tw(' ')+8
    # wrap into lines max width 960
    lines=[[]];lw=0
    for i,w in enumerate(chunk):
        a=tw(w['word'])
        if lines[-1] and lw+sp+a>960: lines.append([]);lw=0
        lines[-1].append((i,w['word'],a)); lw+= a+(sp if len(lines[-1])>1 else 0)
    y0=1290
    for li,l in enumerate(lines):
        total=sum(x[2] for x in l)+sp*(len(l)-1)
        x=(W-total)/2; y=y0+li*118
        for i,t,a in l:
            if i<=k:
                col=(255,200,40,255) if i==k else (255,255,255,255)
                d.text((x,y),t,font=f,fill=col,language='bn',stroke_width=7,stroke_fill=(0,0,0,255))
            x+=a+sp
    d.text((44,1810),'By Nazmul Sakib',font=fc,fill=(255,255,255,200),stroke_width=2,stroke_fill=(0,0,0,170))
    im.save(path)
blank=Image.new('RGBA',(W,H),(0,0,0,0))
d=ImageDraw.Draw(blank); d.text((44,1810),'By Nazmul Sakib',font=fc,fill=(255,255,255,200),stroke_width=2,stroke_fill=(0,0,0,170))
blank.save('sub/blank.png')
events=[]  # (start,end,file)
n=0
for c in chunks:
    for k,w in enumerate(c):
        p=f'sub/s{n:03d}.png'; render(c,k,p); n+=1
        st=w['start']; en=c[k+1]['start'] if k+1<len(c) else min(w['end']+0.25,TOT)
        events.append((st,en,p))
events.sort()
lines=[];t=0.0
for st,en,p in events:
    if st>t+1e-3: lines.append(f"file 'blank.png'\nduration {st-t:.4f}")
    lines.append(f"file '{p.split('/')[1]}'\nduration {en-st:.4f}"); t=en
if t<TOT: lines.append(f"file 'blank.png'\nduration {TOT-t:.4f}")
lines.append(f"file 'blank.png'")
open('sub/list.txt','w').write('\n'.join(lines)+'\n')
print(len(events),'states')
