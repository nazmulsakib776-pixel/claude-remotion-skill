import json, os, sys, math
from PIL import Image, ImageDraw, ImageFont, features
assert features.check('raqm'), 'RAQM missing'
W, H, FPS, N = 1080, 1920, 30, 1727
BN = '/tmp/claude-0/s/022004619719/scratchpad/work/fonts/NotoSansBengali-Bold.ttf'
LAT = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
tj = json.load(open('/root/.claude/uploads/1f8127f5-b516-58ac-a82f-041bb4d7c97d/9759e854-timings.json'))
segs = tj['sentences']
fsub = ImageFont.truetype(BN, 70, layout_engine=ImageFont.Layout.RAQM)
GOLD, WHITE = (255, 200, 50, 255), (255, 255, 255, 255)
def textw(f, s): return f.getlength(s, features=None)
space = textw(fsub, ' ') * 0.9 + 4
# layout per segment
LAYOUT = {}
for sg in segs:
    ws = [w['word'] for w in sg['words']]
    widths = [textw(fsub, w) for w in ws]
    lines, cur, cw = [], [], 0
    for i, w in enumerate(widths):
        add = w + (space if cur else 0)
        if cur and cw + add > 930: lines.append(cur); cur, cw = [], 0; add = w
        cur.append(i); cw += add
    lines.append(cur)
    pos = {}
    lh = 112; total = len(lines) * lh; y0 = 1420 - total / 2
    for li, ln in enumerate(lines):
        lw = sum(widths[i] for i in ln) + space * (len(ln) - 1); x = (W - lw) / 2
        for i in ln: pos[i] = (x, y0 + li * lh); x += widths[i] + space
    LAYOUT[sg['seg']] = (ws, pos)

# gradient band
band = Image.new('RGBA', (W, H), (0, 0, 0, 0)); bp = band.load()
for y in range(1050, H):
    a = int(150 * min(1, (y - 1050) / 330)) if y < 1700 else int(150 * max(0, 1 - (y - 1700) / 220))
    for x in range(0, W, 1): pass
bd = ImageDraw.Draw(band)
for y in range(1050, H):
    a = int(105 * min(1, (y - 1050) / 330) ** 1.4) if y < 1720 else int(105 * max(0, 1 - (y - 1720) / 200))
    bd.line([(0, y), (W, y)], fill=(8, 5, 3, a))

def draw_text(img, xy, s, font, fill, stroke=7, shadow=True, anchor='la'):
    d = ImageDraw.Draw(img)
    if shadow: d.text((xy[0] + 0, xy[1] + 5), s, font=font, fill=(0, 0, 0, 150), stroke_width=stroke + 3, stroke_fill=(0, 0, 0, 90), anchor=anchor)
    d.text(xy, s, font=font, fill=fill, stroke_width=stroke, stroke_fill=(18, 10, 4, 255), anchor=anchor)

fcred = ImageFont.truetype(LAT, 27)
ftitle = ImageFont.truetype(BN, 118, layout_engine=ImageFont.Layout.RAQM)
fstat = ImageFont.truetype(BN, 100, layout_engine=ImageFont.Layout.RAQM)
fstat2 = ImageFont.truetype(BN, 58, layout_engine=ImageFont.Layout.RAQM)
ftag = ImageFont.truetype(BN, 46, layout_engine=ImageFont.Layout.RAQM)
STATS = [  # (t0, t1, big, small)
    (15.55, 17.69, '২৩ লক্ষ গ্যালন', 'ঝোলা গুড়'),
    (20.1, 22.99, '১৫–২৫ ফুট', 'উঁচু গুড়ের ঢেউ'),
    (24.2, 26.2, '৫৬ কিমি/ঘণ্টা', 'ঢেউয়ের গতি'),
    (37.9, 40.76, '২১ জন নিহত', None),
    (39.6, 40.76, None, 'আহত প্রায় ১৫০ জন'),
]
def anim(t, t0, t1):
    a = min(1, (t - t0) / 0.22) * min(1, (t1 - t) / 0.2); return max(0, min(1, a))

cache = {}
os.makedirs('ov', exist_ok=True)
for f in os.listdir('ov'): os.remove('ov/' + f)
def key_for(f):
    t = f / FPS
    sg = next((s for s in segs if s['start'] <= t < s['end']), segs[-1])
    nrev = sum(1 for w in sg['words'] if w['start'] <= t + 0.005)
    cur = nrev - 1
    if cur >= 0 and t >= sg['words'][cur]['end'] + 0.02 and nrev == len(sg['words']): cur = -1
    title = round(anim(t, 0.0, 4.7) * 20) / 20 if t < 4.7 else 0
    if t < 0.22: title = 1.0 if t >= 0 else 0  # title is on screen from frame 0 (hook)
    title = round(min(1, (4.7 - t) / 0.3) * 20) / 20 if t < 4.7 else 0
    tag = round(anim(t, 5.2, 9.0) * 10) / 10
    st = tuple(round(anim(t, a, b) * 10) / 10 for a, b, _, _ in STATS)
    return (sg['seg'], nrev, cur, title, tag, st)
frames = []
for f in range(N):
    k = key_for(f)
    if k not in cache:
        seg, nrev, cur, title, tag, st = k
        img = band.copy()
        ws, pos = LAYOUT[seg]
        for i in range(nrev):
            draw_text(img, pos[i], ws[i], fsub, GOLD if i == cur else WHITE, stroke=8)
        if title > 0:
            s = 1 + (1 - title) * 0.08
            draw_text(img, (W / 2, 250), 'মিষ্টি বন্যায় মৃত্যু!', ftitle, (255, 214, 96, int(255 * title)), stroke=10, anchor='ma')
            # fade: re-composite alpha
            if title < 1:
                pass
        if tag > 0:
            t2 = Image.new('RGBA', (W, H), (0, 0, 0, 0)); draw_text(t2, (W / 2, 230), 'বোস্টন · ১৫ জানুয়ারি ১৯১৯', ftag, WHITE, stroke=6, anchor='ma')
            t2.putalpha(t2.getchannel('A').point(lambda v: int(v * tag))); img.alpha_composite(t2)
        for (a, b, big, small), sv in zip(STATS, st):
            if sv <= 0: continue
            t2 = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            if big: draw_text(t2, (W / 2, 330), big, fstat, GOLD, stroke=9, anchor='ma')
            if small: draw_text(t2, (W / 2, 330 + (118 if big else 118 + 110)), small, fstat2, WHITE, stroke=7, anchor='ma')
            t2.putalpha(t2.getchannel('A').point(lambda v: int(v * sv))); img.alpha_composite(t2)
        # credit (corner, small)
        cd = ImageDraw.Draw(img); cd.text((W - 38 + 1, H - 150 + 2), 'By Nazmul Sakib', font=fcred, fill=(0, 0, 0, 170), anchor='rs')
        cd.text((W - 38, H - 150), 'By Nazmul Sakib', font=fcred, fill=(255, 255, 255, 215), anchor='rs')
        if title > 0 and title < 1:  # title handled inside by alpha fill already
            pass
        p = f'ov/k{len(cache):04d}.png'; img.save(p, optimize=False, compress_level=1); cache[k] = p
    frames.append(cache[k])
for f, p in enumerate(frames): os.symlink(os.path.abspath(p), f'ov/f{f:05d}.png')
print('unique overlays', len(cache), 'frames', len(frames))
