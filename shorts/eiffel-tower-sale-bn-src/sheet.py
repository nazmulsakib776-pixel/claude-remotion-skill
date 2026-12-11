import sys,glob
from PIL import Image
files=sys.argv[2:]; out=sys.argv[1]
w,h=300,533
n=len(files); cols=min(n,6); rows=(n+cols-1)//cols
S=Image.new('RGB',(cols*w,rows*h))
for i,f in enumerate(files):
    im=Image.open(f).convert('RGB').resize((w,h)); S.paste(im,((i%cols)*w,(i//cols)*h))
S.save(out)
