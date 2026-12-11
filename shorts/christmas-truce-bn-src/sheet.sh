#!/bin/bash
# usage: sheet.sh t1,t2,... [out]
S=/tmp/claude-0/s/301666901699/scratchpad; rm -rf $S/stx; cd /home/user/claude-remotion-skill/shorts/_src_christmas-truce
GL=swiftshader node render.mjs stills $1 $S/stx 2>&1 | grep -E "page|error|Error" | grep -v "GPU stall"
cd $S/stx && python3 - <<P
from PIL import Image
import glob
fs=sorted(glob.glob('t_*.png'),key=lambda f:float(f[2:-4]))
n=len(fs); cols=min(5,n); rows=(n+cols-1)//cols
ims=[Image.open(f).resize((288,512)) for f in fs]
sheet=Image.new('RGB',(288*cols,512*rows))
for i,im in enumerate(ims): sheet.paste(im,((i%cols)*288,(i//cols)*512))
sheet.save('$S/${2:-sheet}.png')
P
