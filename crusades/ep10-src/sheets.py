import sys,glob
from PIL import Image
d=sys.argv[1]; per=int(sys.argv[2]) if len(sys.argv)>2 else 12
fs=sorted(glob.glob(d+'/s*.png'),key=lambda x:float(x.split('/s')[-1][:-4]))
for k in range(0,len(fs),per):
    ch=fs[k:k+per]; cols=3; rows=(len(ch)+2)//3
    sh=Image.new('RGB',(cols*480,rows*270))
    for i,f in enumerate(ch): sh.paste(Image.open(f).resize((480,270)),((i%cols)*480,(i//cols)*270))
    sh.save(f'{d}/sheet{k//per}.jpg',quality=88)
