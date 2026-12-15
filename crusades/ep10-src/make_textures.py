# Generates paper / grain textures used by the film overlay (public/*.png)
import numpy as np
from PIL import Image, ImageFilter
rng=np.random.default_rng(10)
def octave(w,h,s):
    a=rng.random((h//s+2,w//s+2)).astype('float32')
    im=Image.fromarray((a*255).astype('uint8')).resize((w,h),Image.BICUBIC)
    return np.asarray(im).astype('float32')/255
W,H=1280,720
n=sum(octave(W,H,s)*w for s,w in [(160,.35),(60,.25),(20,.2),(6,.12),(2,.08)])
n=(n-n.min())/(n.max()-n.min())
# fibres
fib=Image.new('L',(W,H),128)
from PIL import ImageDraw
d=ImageDraw.Draw(fib)
for _ in range(2500):
    x,y=rng.integers(0,W),rng.integers(0,H);l=rng.integers(6,30);a=rng.random()*6.28
    d.line([x,y,x+l*np.cos(a),y+l*np.sin(a)],fill=int(rng.integers(90,170)),width=1)
fib=np.asarray(fib.filter(ImageFilter.GaussianBlur(.6))).astype('float32')/255
# canvas weave
yy,xx=np.mgrid[0:H,0:W]
weave=(np.sin(xx*1.9)*np.sin(yy*1.9))*.5+.5
v=0.62*n+0.18*fib+0.08*weave+0.12
v=np.clip(v,0,1)
# map to warm light multiply texture
lo=np.array([150,128,92]);hi=np.array([255,244,222])
img=(lo+(hi-lo)*v[...,None]).astype('uint8')
Image.fromarray(img).save('public/paper.png')
for i in range(4):
    g=rng.normal(0.5,0.22,(360,640)).astype('float32')
    g=np.clip(g,0,1)
    Image.fromarray((g*255).astype('uint8')).resize((1280,720),Image.BILINEAR).save(f'public/grain{i}.png')
