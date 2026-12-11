import json, subprocess, glob
from PIL import Image, ImageDraw, ImageFont, ImageFilter
W,H,FPS=1080,1920,30; DUR=52.11
T=json.load(open(glob.glob('/root/.claude/uploads/*/9f4500ae-timings.json')[0]))
BN='/tmp/claude-0/s/301666901699/scratchpad/font/package/files/noto-sans-bengali-bengali-700-normal.woff'
R=ImageFont.Layout.RAQM
FD='/tmp/claude-0/s/301666901699/scratchpad/font/'
DEV=FD+'x_fontsource-noto-sans-devanagari-5.3.2.tgz/package/files/noto-sans-devanagari-devanagari-700-normal.woff'
import glob as _g
LAT=_g.glob(FD+'x_fontsource-noto-sans-5*/package/files/noto-sans-latin-700-normal.woff')[0]
_fc={}
def F(p,sz):
    k=(p,sz)
    if k not in _fc: _fc[k]=ImageFont.truetype(p,sz,layout_engine=R)
    return _fc[k]
def split(w):
    i=len(w)
    while i>0 and not ('\u0980'<=w[i-1]<='\u09ff'): i-=1
    return w[:i],w[i:]
def pfont(ch,sz): return F(DEV,sz) if ch=='\u0964' else F(LAT,sz)
def wlen(w,sz):
    c,p=split(w); return F(BN,sz).getlength(c)+sum(pfont(ch,sz).getlength(ch) for ch in p)
def dword(d,x,y,w,sz,col):
    c,p=split(w); kw=dict(fill=col,stroke_width=7,stroke_fill=(0,0,0,230))
    d.text((x,y),c,font=F(BN,sz),**kw); x+=F(BN,sz).getlength(c)
    for ch in p: d.text((x,y),ch,font=pfont(ch,sz),**kw); x+=pfont(ch,sz).getlength(ch)
f=ImageFont.truetype(BN,76,layout_engine=R)
lat=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',30)
tit=ImageFont.truetype(BN,92,layout_engine=R)
GOLD=(255,200,61,255); WHITE=(255,255,255,255)
sp=f.getlength(' ')
layouts=[]
for s in T['sentences']:
    ws=s['words']; lines=[[]]; cur=0
    for i,w in enumerate(ws):
        wl=wlen(w['word'],76)
        if lines[-1] and cur+sp+wl>930: lines.append([]); cur=0
        cur+= (sp if lines[-1] else 0)+wl; lines[-1].append(i)
    pos={}
    y0=1500-(len(lines)*118)//2
    for li,ln in enumerate(lines):
        tw=sum(wlen(ws[i]['word'],76) for i in ln)+sp*(len(ln)-1); x=(W-tw)/2
        for i in ln: pos[i]=(x,y0+li*118); x+=wlen(ws[i]['word'],76)+sp
    layouts.append(pos)
# bottom gradient (static)
grad=Image.new('RGBA',(W,H),(0,0,0,0)); gp=grad.load()
for y in range(1150,H):
    a=int(150*min(1,(y-1150)/450)); 
    for x in range(0,W,1): pass
gd=ImageDraw.Draw(grad)
for y in range(1150,H): gd.line([(0,y),(W,y)],fill=(0,0,0,int(165*min(1,(y-1150)/420)**1.3)))
base=grad.copy(); d=ImageDraw.Draw(base)
d.text((40,64),"By Nazmul Sakib",font=lat,fill=(255,255,255,215),stroke_width=2,stroke_fill=(0,0,0,170))
cache={}
def frame(fi):
    t=fi/FPS+1e-6
    si=next((i for i,s in enumerate(T['sentences']) if s['start']<=t<s['end']),len(T['sentences'])-1)
    ws=T['sentences'][si]['words']
    cw=-1
    for i,w in enumerate(ws):
        if t>=w['start']: cw=i
    pop=0
    if cw>=0: pop=min(4,int((t-ws[cw]['start'])*FPS))
    ttl=0
    if t<3.3: ttl=int(255*min(1,t/0.4)*min(1,(3.3-t)/0.5))//16
    key=(si,cw,pop,ttl)
    if key in cache: return cache[key]
    im=base.copy(); 
    lay=Image.new('RGBA',(W,H),(0,0,0,0)); ld=ImageDraw.Draw(lay)
    for i in range(cw+1):
        x,y=layouts[si][i]; cur=(i==cw)
        col=GOLD if cur else WHITE
        if cur and pop<4:
            sc=1+0.12*(1-pop/4); wd=ws[i]['word']; ww=wlen(wd,76); sz=int(76*sc); w2=wlen(wd,sz)
            dword(ld,x-(w2-ww)/2,y-(sz-76)/2,wd,sz,col)
        else: dword(ld,x,y,ws[i]['word'],76,col)
    sh=lay.filter(ImageFilter.GaussianBlur(8)); sa=sh.split()[3].point(lambda v:int(v*0.7)); shd=Image.new('RGBA',(W,H),(0,0,0,0)); shd.putalpha(sa)
    im=Image.alpha_composite(im,shd); im=Image.alpha_composite(im,lay)
    if ttl:
        td=ImageDraw.Draw(im); a=ttl*16
        for k,line in enumerate(["যুদ্ধ থামলো ফুটবলে!"]):
            core=line[:-1]; wl=tit.getlength(core)+F(LAT,92).getlength('!'); x0=(W-wl)/2
            td.text((x0,250),core,font=tit,fill=(255,200,61,a),stroke_width=8,stroke_fill=(0,0,0,int(a*0.9))); td.text((x0+tit.getlength(core),250),'!',font=F(LAT,92),fill=(255,200,61,a),stroke_width=8,stroke_fill=(0,0,0,int(a*0.9)))
        sm=ImageFont.truetype(BN,44,layout_engine=R); l2="অজানা ইতিহাস"; td.text(((W-sm.getlength(l2))/2,372),l2,font=sm,fill=(255,255,255,int(a*0.85)),stroke_width=4,stroke_fill=(0,0,0,int(a*0.8)))
    b=im.tobytes(); cache[key]=b; return b
N=1564
ff=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgba','-s',f'{W}x{H}','-framerate','30','-i','-','-c:v','png','-pix_fmt','rgba','subs.mov'],stdin=subprocess.PIPE)
for i in range(N): ff.stdin.write(frame(i))
ff.stdin.close(); ff.wait()
Image.frombytes('RGBA',(W,H),frame(75)).save('prev75.png'); Image.frombytes('RGBA',(W,H),frame(370)).save('prev370.png')
