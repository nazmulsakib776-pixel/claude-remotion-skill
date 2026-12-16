#!/usr/bin/env python3
"""Synthesised SFX + soft ambience/bed (no voice). usage: sfx.py <slug> <out.wav>
Cues are keyed to sentence starts of data/<slug>.json so they land with the scene changes."""
import sys, json, numpy as np, wave
SR = 44100
slug, out = sys.argv[1], sys.argv[2]
D = json.load(open(f"data/{slug}.json")); dur = D['duration']; st = [s['start'] for s in D['sentences']]
N = int((dur + 0.3) * SR); L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(7)
def add(t, x, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; L[i:i + len(x)] += x * g * (1 - max(0, pan)); R[i:i + len(x)] += x * g * (1 + min(0, pan))
T = lambda n: np.arange(n) / SR
def env(n, a=0.002, d=0.1): t = T(n); return np.minimum(t / a, 1) * np.exp(-t / d)
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def noise(n): return rng.standard_normal(n)
def tone(f, d, a=0.005, dec=0.3, h=(1, .4, .2)): n = int(d * SR); t = T(n); return sum(g * np.sin(2 * np.pi * f * (i + 1) * t) for i, g in enumerate(h)) * env(n, a, dec)
S = {}
S['whoosh'] = lambda d=.7: lp(noise(int(d * SR)), 40) * np.sin(np.pi * T(int(d * SR)) / d) ** 2 * 2.2
S['thud'] = lambda f=70, d=.18: np.sin(2 * np.pi * (f + 60 * np.exp(-T(int(.5 * SR)) * 30)) * T(int(.5 * SR))) * env(int(.5 * SR), .002, d) * 1.3
S['clink'] = lambda f=2600: (np.sin(2 * np.pi * f * T(int(.35 * SR))) + .6 * np.sin(2 * np.pi * f * 2.76 * T(int(.35 * SR)))) * env(int(.35 * SR), .001, .07) * .25
S['chime'] = lambda f=660, d=1.2: tone(f, d, .005, .45, (1, .4, .15)) * .22
S['ding'] = lambda f=1320: tone(f, 1.0, .002, .25, (1, .5, .3)) * .3
S['gasp'] = lambda: lp(noise(int(.5 * SR)), 12) * np.sin(np.pi * T(int(.5 * SR)) / .5) ** 1.5 * 1.4
S['crowd'] = lambda d=2.5: lp(noise(int(d * SR)), 25) * np.sin(np.pi * T(int(d * SR)) / d) ** .7 * 1.3
S['step'] = lambda: lp(noise(int(.1 * SR)), 8) * env(int(.1 * SR), .001, .03) * 1.4 + S['thud'](90, .05)[:int(.1 * SR)] * .5
S['clap'] = lambda: lp(noise(int(.12 * SR)), 3) * env(int(.12 * SR), .0005, .03) * 1.6
S['pen'] = lambda d=.5: lp(noise(int(d * SR)), 5) * (0.5 + 0.5 * np.sin(T(int(d * SR)) * 60)) * np.sin(np.pi * T(int(d * SR)) / d) * .5
S['page'] = lambda: lp(noise(int(.25 * SR)), 10) * np.sin(np.pi * T(int(.25 * SR)) / .25) * 1.0
S['gear'] = lambda: (np.sign(np.sin(2 * np.pi * 900 * T(int(.04 * SR)))) * env(int(.04 * SR), .0005, .01) * .3 + S['thud'](150, .03)[:int(.04 * SR)] * .4)
S['splash'] = lambda: lp(noise(int(.7 * SR)), 15) * env(int(.7 * SR), .01, .25) * 1.6
S['crackle'] = lambda d=2: np.where(rng.random(int(d * SR)) > .9985, rng.standard_normal(int(d * SR)), 0) * 2 * 1.0 + lp(noise(int(d * SR)), 30) * .15
S['creak'] = lambda d=1.0: np.sin(2 * np.pi * (180 + 60 * np.sin(T(int(d * SR)) * 5)) * T(int(d * SR))) * np.sin(np.pi * T(int(d * SR)) / d) * .25
S['pour'] = lambda d=1.2: lp(noise(int(d * SR)), 6) * np.sin(np.pi * T(int(d * SR)) / d) * .55
S['coins'] = lambda n=10, span=1.0: None
S['boom'] = lambda: S['thud'](45, .5) * 1.4 + lp(noise(int(.5 * SR)), 60) * env(int(.5 * SR), .005, .3)
def mix(*xs):
    n = max(len(x) for x in xs); o = np.zeros(n)
    for x in xs: o[:len(x)] += x
    return o
S['sting'] = lambda: mix(S['chime'](880, .9), S['chime'](1175, 1.1))
S['flute'] = lambda f, d=.4: tone(f, d, .03, .25, (1, .12, .05)) * .22
S['drum'] = lambda: S['thud'](110, .12) * .8
S['fan'] = lambda: mix(*[S['chime'](f, 1.6) for f in (523, 659, 784, 1047)]) * .6
def coins(t0, span, n, seed=0):
    r = np.random.default_rng(seed)
    for _ in range(n): add(t0 + r.random() * span, S['clink'](r.choice([2200, 2600, 3100, 3600])), r.uniform(-.8, .8), r.uniform(.4, .9))
def rep(t0, t1, every, name, g=.6, **k):
    t = t0; i = 0
    while t < t1: add(t, S[name](**k) if k else S[name](), 0, g * (0.8 + 0.2 * ((i % 3) == 0))); t += every; i += 1
def amb(kind):
    t = T(N)
    if kind == 'sea': x = lp(noise(N), 160) * (0.6 + 0.4 * np.sin(t * 0.6)) * .55
    elif kind == 'hall': x = lp(noise(N), 400) * .12 + 0
    elif kind == 'market': x = lp(noise(N), 60) * .25
    else: x = lp(noise(N), 220) * (0.6 + 0.4 * np.sin(t * .4)) * .35
    return x
def drone(f, g=.03): t = T(N); return (np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t)) * g * (.7 + .3 * np.sin(t * .3))
def bed(root, g=.05):
    sc = [1, 1.2, 1.5, 1.8, 2, 1.8, 1.5, 1.2]
    for i in range(int(dur / .75)): add(i * .75, tone(root * 2 * sc[i % 8], 1.6, .005, .5, (1, .3)) * g, 0, 1)
s = st
CFG = {
 'mehmed-ships': ('sea', 98, lambda: (
   add(.3, S['whoosh'](1.2), 0, .9), rep(.6, s[1] - .2, .9, 'creak', .5, d=.8), rep(s[1], s[2] - .2, .35, 'clink', .5), add(s[1] + 3, S['crowd'](3), 0, .5),
   rep(s[2] + .2, s[3] - .3, 1.0, 'drum', .9), add(s[2] + .1, S['whoosh'](.8), 0, .6),
   rep(s[3], s[4] - .3, .55, 'step', .5), rep(s[3], s[4] - .3, 1.1, 'creak', .6, d=1.0), add(s[3], S['crackle'](s[4] - s[3]), 0, .7), add(s[3] + 3, S['whoosh'](1.5), 0, .5),
   add(s[4] + .1, S['whoosh'](.7), 0, .9), add(s[4] + 3.0, S['gasp'](), 0, 1.0), add(s[4] + 3.1, S['boom'](), 0, 1.0), add(s[4] + 1, S['splash'](), 0, .6),
   add(s[5] + .2, S['clink'](900), 0, 1.0), add(s[5] + 1.8, S['thud'](60, .3), 0, .9),
   rep(s[6], s[6] + 4.5, .45, 'drum', 1.0), add(s[6], S['fan'](), 0, .9), add(s[6] + .3, S['crowd'](4), 0, .9), add(s[6] + 1, S['boom'](), 0, 1.0),
   add(s[8], S['sting'](), 0, .8))),
 'bengal-giraffe': ('sea', 110, lambda: (
   add(.3, S['whoosh'](1.2), 0, .6), rep(.5, s[1] - .2, 1.3, 'creak', .4, d=.9), add(1, S['splash'](), 0, .5), add(3, S['chime'](880, 1.0), 0, .5),
   rep(s[1], s[2] - .2, 1.1, 'splash', .35), rep(s[1], s[2], 2.0, 'creak', .4, d=1.0), add(s[1] + 4, S['chime'](660, 1.2), 0, .5),
   rep(s[2] + .3, s[2] + 4.5, .6, 'step', .6), add(s[2] + .1, S['chime'](523, 1.4), 0, .7), add(s[2] + 3, S['crowd'](2.5), 0, .6),
   add(s[3], S['gasp'](), 0, 1.0), add(s[3] + .3, S['crowd'](3), 0, .7), add(s[4] + 1.0, S['chime'](880, 1.0), 0, .8), add(s[4] + 1.2, S['gasp'](), 0, .6),
   rep(s[5] + .3, s[5] + 4.5, .5, 'pen', .8, d=.4), add(s[5] + .1, S['whoosh'](.8), 0, .5), add(s[6] + .2, S['sting'](), 0, 1.0), add(s[6] + 1.3, S['fan'](), 0, .8), add(s[8], S['sting'](), 0, .8))),
 'lubna-library': ('hall', 130, lambda: (
   rep(.8, s[2] - .3, .55, 'step', .35), rep(1, s[2], 2.2, 'page', .5), add(s[2] + .3, S['chime'](784, 1.2), 0, .5), rep(s[2] + .5, s[4] - .3, .45, 'pen', .8, d=.4), rep(s[3], s[4], 2.5, 'page', .5),
   rep(s[4] + .3, s[5] - .3, .5, 'ding', .35), add(s[4] + .1, S['whoosh'](.7), 0, .5), rep(s[5], s[6] - .2, .7, 'step', .4), add(s[5] + 2, S['crowd'](3), 0, .6), coins(s[5] + 2.5, 1.5, 12, 3),
   add(s[6] + .3, S['chime'](659, 1.4), 0, .7), add(s[6] + 2, S['crowd'](3), 0, .5), add(s[6] + 4, S['fan'](), 0, .6), add(s[7], S['whoosh'](1.4), 0, .8), rep(s[7], s[8], .3, 'page', .5), add(s[8], S['sting'](), 0, .8))),
 'jazari-robots': ('outdoor', 147, lambda: (
   [add(.5 + i * .5, S['flute'](f, .45), 0, .9) for i, f in enumerate([523, 587, 659, 523, 659, 784, 659, 587] * 2)], rep(.5, s[1] - .2, .5, 'drum', .9), add(.3, S['whoosh'](), 0, .5), rep(.6, s[1], 1.0, 'splash', .25),
   rep(s[1], s[2] - .2, .12, 'gear', .5), add(s[1] + 1, S['clink'](1800), 0, .7), add(s[1] + 3.2, S['ding'](), 0, .6),
   [add(s[2] + .3 + i * .5, S['flute'](f, .45), 0, .9) for i, f in enumerate([659, 784, 880, 784, 659, 587, 659, 523] * 2)], rep(s[2], s[3] - .2, .5, 'drum', .9), rep(s[2], s[3] - .2, .5, 'clap', .35),
   add(s[3] + .3, S['gasp'](), 0, .8), add(s[3] + 2, S['crowd'](3), 0, .8), rep(s[3] + 2, s[4], .4, 'clap', .5), rep(s[3], s[4] - .2, .5, 'drum', .6),
   rep(s[4] + .2, s[4] + 5, .12, 'gear', .45), [add(s[4] + 1 + i * .6, S['flute'](1318 + 200 * (i % 3), .2), 0, .6) for i in range(8)], rep(s[4] + 5, s[5] - .2, 2.0, 'ding', .8), add(s[4] + 5.2, S['clink'](1500), 0, .9),
   add(s[5], S['sting'](), 0, .7), add(s[5] + .3, S['whoosh'](1.2), 0, .7), add(s[7], S['sting'](), 0, .8))),
 'nur-jahan-coin': ('hall', 123, lambda: (
   coins(.3, s[1] - .8, 70, 2), add(.3, S['whoosh'](), 0, .7), add(.6, S['fan'](), 0, .7),
   rep(s[1] + .5, s[2] - .3, .9, 'clap', .6), add(s[1] + .6, S['thud'](80, .2), 0, 1.0), add(s[1] + 2.3, S['thud'](80, .2), 0, 1.0), add(s[1] + 4.2, S['thud'](80, .2), 0, 1.0), add(s[1] + 6.5, S['thud'](80, .2), 0, 1.0), add(s[1] + 8.4, S['thud'](80, .2), 0, 1.0),
   add(s[2] + .3, S['gasp'](), 0, .6), rep(s[2] + 1, s[3] - .5, 1.2, 'page', .5), coins(s[2] + 4, 3, 12, 6), add(s[2] + 9, S['clink'](1500), 0, 1.0), add(s[2] + 9.1, S['thud'](90, .15), 0, .8),
   rep(s[3], s[3] + 5.5, .4, 'step', .7), rep(s[3], s[3] + 5.5, .55, 'thud', .35, f=60, d=.1), add(s[3] + 3.3, S['whoosh'](.4), 0, .9), add(s[3] + 3.6, S['thud'](60, .3), 0, 1.0),
   add(s[4], S['chime'](523, 1.5), 0, .6), add(s[4] + 2, S['crowd'](3), 0, .6), add(s[4] + 3.5, S['gasp'](), 0, .5), coins(s[5], 4.5, 100, 8), add(s[5], S['fan'](), 0, .8), add(s[6], S['sting'](), 0, .8))),
 'ziryab-table': ('hall', 110, lambda: (
   [add(.5 + i * .55, S['flute'](f, .5), 0, .5) for i, f in enumerate([392, 440, 494, 587, 494, 440, 392, 330] * 2)], add(.3, S['whoosh'](.8), 0, .4), rep(1, s[1] - .2, 1.1, 'clap', .4),
   rep(s[1], s[2] - .3, .55, 'thud', .35, f=60, d=.1), rep(s[1], s[2], .5, 'step', .4), add(s[1] + 1.5, S['whoosh'](1), 0, .4),
   [add(s[2] + .2 + i * .5, S['flute'](f, .45), 0, .6) for i, f in enumerate([523, 587, 659, 784, 659, 587])], rep(s[2] + 1, s[3] - .3, .7, 'clap', .6),
   add(s[3] + .6, S['ding'](1046), 0, .8), add(s[3] + .6, S['clink'](2200), 0, .6), add(s[3] + 4.2, S['ding'](880), 0, .8), add(s[3] + 4.2, S['thud'](90, .1), 0, .6), add(s[3] + 7.6, S['ding'](1320), 0, .8), add(s[3] + 7.6, S['clink'](3000), 0, .6),
   add(s[4] + .6, S['whoosh'](.8), 0, .8), add(s[4] + 1.8, S['page'](), 0, .8), rep(s[4] + 3.0, s[5] - .3, .9, 'pour', .7, d=.7), [add(s[4] + 3.2 + i * .9, S['clink'](2800 + 300 * i), 0, .5) for i in range(5)],
   [add(s[5] + i * 1.1, S['chime'](f, 1.2), 0, .5) for i, f in enumerate([523, 587, 659, 784])], add(s[5] + .1, S['whoosh'](1), 0, .5),
   rep(s[6], s[7] - .2, .6, 'step', .35), add(s[6] + .3, S['crowd'](4), 0, .8), add(s[6] + 1, S['fan'](), 0, .7), rep(s[6] + 1, s[7], .3, 'clap', .35), add(s[8], S['sting'](), 0, .8))),
 'ibn-sina-canon': ('hall', 120, lambda: (
   rep(.8, s[1] - .2, .75, 'thud', .35, f=60, d=.1), add(.5, S['chime'](440, 1.3), 0, .5),
   rep(s[1] + .3, s[2] - .3, .5, 'pen', .8, d=.4), rep(s[1], s[2], 1.8, 'page', .5), add(s[1] + 3.5, S['ding'](), 0, .8), add(s[1] + 3.5, S['whoosh'](.8), 0, .5),
   rep(s[2], s[3] - .2, .35, 'clink', .4), add(s[2] + .2, S['whoosh'](1), 0, .6), add(s[2] + 4.5, S['sting'](), 0, .6),
   rep(s[3], s[3] + 4.6, 1.2, 'splash', .4), rep(s[3], s[3] + 4.6, 1.5, 'creak', .5, d=1.0), add(s[3] + .2, S['whoosh'](1), 0, .5), add(s[3] + 4.7, S['crowd'](3), 0, .5), rep(s[3] + 5, s[4] - .2, 1.6, 'page', .6), add(s[3] + 5.5, S['clap'](), 0, .5),
   add(s[4] + .3, S['whoosh'](.7), 0, .5), rep(s[4] + 1, s[4] + 7.5, .9, 'splash', .25), rep(s[4] + 2, s[4] + 8, 1.4, 'gasp', .25), add(s[4] + 4.2, S['sting'](), 0, .6),
   add(s[5] + .5, S['ding'](1046), 0, .9), add(s[5] + .5, S['crowd'](3), 0, .7), add(s[5] + .8, S['fan'](), 0, .7), rep(s[5] + 1, s[6], .4, 'step', .3), add(s[7], S['sting'](), 0, .8))),
 'free-hospital': ('outdoor', 117, lambda: (
   add(.3, S['whoosh'](1.2), 0, .5), [add(1 + i * 1.2, S['chime'](f, 1.4), 0, .5) for i, f in enumerate([523, 659, 784, 659])], add(.5, S['crowd'](4), 0, .4),
   add(s[1] + 3, S['ding'](), 0, .6), rep(s[1], s[2] - .2, .8, 'step', .3), add(s[2] + .3, S['sting'](), 0, .8), coins(s[2] + 1, 6, 10, 2), rep(s[2] + 1, s[3] - .3, 1.0, 'clink', .5, f=3000), add(s[2] + 3.5, S['fan'](), 0, .6), rep(s[2] + 3, s[3], 1.2, 'clap', .5),
   [add(s[3] + 1 + i * 2.0, S['ding'](f), 0, .5) for i, f in enumerate([1046, 880, 784])], add(s[3] + 2.2, S['whoosh'](1.5), 0, .4), add(s[3] + 4.2, S['whoosh'](1.5), 0, .4), add(s[3] + 3.6, S['clap'](), 0, .6),
   rep(s[4] + .3, s[4] + 4, .1, 'clink', .2), coins(s[4] + .5, 1.2, 16, 4), rep(s[4] + 2.2, s[5] - .3, .5, 'step', .5), add(s[4] + 4, S['crowd'](3), 0, .6), add(s[4] + 4.5, S['fan'](), 0, .5),
   rep(s[5], s[6] - .2, .7, 'step', .3), add(s[5] + .2, S['chime'](440, 1.4), 0, .5), add(s[6], S['fan'](), 0, .9), add(s[6] + 1, S['crowd'](3.5), 0, .6), add(s[7], S['sting'](), 0, .8))),
 'hezarfen-flight': ('outdoor', 98, lambda: (
   add(.3, S['whoosh'](1.6), 0, 1.0), add(.5, S['thud'](50, .4), 0, 1.0), add(2, S['whoosh'](2), 0, .5), rep(1, s[1] - .3, 1.8, 'creak', .4, d=1.0), add(4, S['chime'](660, 1.2), 0, .4),
   add(s[1] + .3, S['clap'](), 0, .5), rep(s[1] + 1, s[1] + 7.5, 1.3, 'creak', .4, d=.9), add(s[1] + 6.5, S['whoosh'](1.4), 0, .6), add(s[1] + 7.5, S['crowd'](2), 0, .4),
   add(s[2] - .1, S['gasp'](), 0, .8), add(s[2], S['whoosh'](1.2), 0, 1.0), add(s[2] + .2, S['thud'](55, .4), 0, 1.0),
   add(s[3] + .1, S['whoosh'](2.4), 0, .8), rep(s[3], s[3] + 5, .4, 'whoosh', .35, d=.5), add(s[3] + 1.5, S['splash'](), 0, .5), add(s[3] + 3, S['chime'](880, 1.4), 0, .5), add(s[3] + 5.3, S['thud'](70, .2), 0, 1.0), add(s[3] + 5.5, S['crowd'](4), 0, .9), rep(s[3] + 6, s[4], .35, 'clap', .5), add(s[3] + 7.5, S['fan'](), 0, .8),
   add(s[4] + .3, S['ding'](), 0, .7), coins(s[4] + .5, 2, 14, 3), add(s[4] + 3, S['chime'](330, 1.8), 0, .6), add(s[4] + 5.2, S['thud'](55, .4), 0, 1.0), add(s[4] + 5.5, S['gasp'](), 0, .5), add(s[4] + 6, S['chime'](294, 2), 0, .6),
   rep(s[5] + .3, s[6] - .3, .75, 'step', .5), add(s[5], S['chime'](247, 2.5), 0, .6), rep(s[6] + .3, s[7] - .2, .5, 'pen', .8, d=.4), add(s[7], S['whoosh'](1.5), 0, .7), [add(s[7] + .3 + i * .45, S['chime'](f, 1.5), 0, .6) for i, f in enumerate([392, 494, 587, 784])], add(s[8], S['sting'](), 0, .8))),
 'sutayta-math': ('hall', 130, lambda: (
   rep(.8, s[1] - .3, 1.6, 'page', .5), rep(1, s[1], .6, 'ding', .3, f=1500), add(.5, S['chime'](523, 1.3), 0, .5),
   rep(s[1] + .3, s[2] - .3, .5, 'pen', .8, d=.4), [add(s[1] + 1.5 + i * .8, S['ding'](f), 0, .5) for i, f in enumerate([880, 988, 1046, 1175])], add(s[1] + 3.5, S['whoosh'](.8), 0, .5),
   rep(s[2], s[3] - .3, .55, 'step', .4), add(s[2] + 4, S['crowd'](3), 0, .5), rep(s[2] + 1, s[2] + 6, 1.7, 'gasp', .3),
   add(s[3] + .3, S['chime'](659, 1.4), 0, .6), add(s[3] + 2.5, S['clap'](), 0, .6), add(s[3] + 2.7, S['fan'](), 0, .6),
   rep(s[4] + .3, s[5] - .3, .45, 'pen', .8, d=.4), add(s[4] + 2.5, S['ding'](1175), 0, .8), add(s[4] + 2.5, S['whoosh'](.8), 0, .6), add(s[4] + 2.8, S['sting'](), 0, .5),
   rep(s[5], s[5] + 8, 1.4, 'ding', .35, f=1046), add(s[5] + .2, S['whoosh'](1.4), 0, .5), [add(s[5] + 1 + i * 1.5, S['chime'](f, 1.6), 0, .5) for i, f in enumerate([392, 494, 587, 659, 784])], add(s[5] + 7, S['fan'](), 0, .8), add(s[6], S['sting'](), 0, .7), add(s[7], S['sting'](), 0, .7))),
}
ambk, root, cues = CFG[slug]
x = amb(ambk); L += x; R += x * .95; L += drone(root); R += drone(root); bed(root, .035)
cues()
f = np.ones(N); k = int(1.2 * SR); f[-k:] = np.linspace(1, 0, k); f[:int(.3 * SR)] = np.linspace(0, 1, int(.3 * SR)); L *= f; R *= f
m = max(np.abs(L).max(), np.abs(R).max()); a = (np.stack([L, R], 1) / m * 0.85 * 32767).astype('<i2')
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close(); print(out, round(N / SR, 1))
