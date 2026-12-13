import sys,glob
from PIL import Image
d=sys.argv[1]; fs=sorted(glob.glob(d+'/*.png'),key=lambda f:float(f.rsplit('_',1)[1][:-4]))
n=len(fs); cols=min(6,n); rows=(n+cols-1)//cols
W=Image.new('RGB',(300*cols,533*rows))
for i,f in enumerate(fs):W.paste(Image.open(f).resize((300,533)),((i%cols)*300,(i//cols)*533))
W.save(sys.argv[2])
