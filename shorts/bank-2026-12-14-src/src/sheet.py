import sys, glob
from PIL import Image
out, files = sys.argv[1], sys.argv[2:]
ims = [Image.open(f).convert('RGB') for f in files]
w = 360; h = int(w * 1920 / 1080)
sh = Image.new('RGB', (w * len(ims), h))
for i, im in enumerate(ims): sh.paste(im.resize((w, h)), (i * w, 0))
sh.save(out, quality=88)
