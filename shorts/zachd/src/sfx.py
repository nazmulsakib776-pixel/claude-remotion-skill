#!/usr/bin/env python3
"""Synthesised sound effects + ambience (no voice). usage: sfx.py <slug> <out.wav>"""
import sys, json, numpy as np, wave
SR = 44100
slug, out = sys.argv[1], sys.argv[2]
D = json.load(open(f'data/{slug}.json')); dur = D['duration']; st = [s['start'] - 0.1 for s in D['sentences']]
N = int((dur + 0.5) * SR); L = np.zeros(N); R = np.zeros(N); rng = np.random.default_rng(1)
def add(t, x, pan=0.0, g=1.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    x = x[:N - i]; L[i:i + len(x)] += x * g * (1 - max(0, pan)); R[i:i + len(x)] += x * g * (1 + min(0, pan))
def env(n, a=0.002, d=0.1): t = np.arange(n) / SR; return np.minimum(t / a, 1) * np.exp(-t / d)
def clink(f=2600): n = int(.35 * SR); t = np.arange(n) / SR; return (np.sin(2*np.pi*f*t) + .6*np.sin(2*np.pi*f*2.76*t) + .3*np.sin(2*np.pi*f*5.4*t)) * env(n, .001, .07) * .25
def thud(f=70, d=.18): n = int(.5 * SR); t = np.arange(n) / SR; return np.sin(2*np.pi*(f + 60*np.exp(-t*30))*t) * env(n, .002, d) * 1.2
def noise(n): return rng.standard_normal(n)
def lp(x, k): return np.convolve(x, np.ones(k) / k, 'same')
def whoosh(d=.7, up=True): n = int(d * SR); t = np.arange(n) / SR; e = np.sin(np.pi * t / d) ** 2; return lp(noise(n), 40 if up else 120) * e * 1.5
def hoof(): n = int(.12 * SR); return lp(noise(n), 6) * env(n, .001, .02) * 1.6 + thud(110, .05)[:n] * .5
def crowd(d=2.5): n = int(d * SR); t = np.arange(n) / SR; return lp(noise(n), 25) * np.sin(np.pi * t / d) ** .7 * 1.2
def chime(f, d=1.2): n = int(d * SR); t = np.arange(n) / SR; return (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*f*2*t)) * env(n, .005, .4) * .18
def wind(): n = N; return lp(noise(n), 200) * (0.5 + 0.5 * np.sin(np.arange(n) / SR * 0.5)) * 0.5
def drone(f): t = np.arange(N) / SR; return (np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*1.5*t)) * .035 * (.7 + .3*np.sin(t * .3))
def coins(t0, span, n, seed=0):
    r = np.random.default_rng(seed)
    for i in range(n): add(t0 + r.random() * span, clink(r.choice([2200, 2600, 3100, 3600])), r.uniform(-.8, .8), r.uniform(.5, 1))
def gallop(t0, t1, rate=7.0, g=1.0):
    t = t0; k = 0
    while t < t1:
        add(t, hoof(), 0, g * (0.7 + 0.3 * ((k % 4) != 0))); t += 1 / rate * (0.4 if k % 4 in (1, 3) else 1.6) * 0.5 if False else 1 / (rate * 1.0) * [0.7, 0.5, 0.9, 1.0][k % 4]; k += 1
L += wind(); R += wind()
if slug == 'mansa-musa':
    s = st
    coins(0.4, s[1] - 0.4, 60, 1); add(0.4, whoosh(), 0); add(0.9, crowd(), 0, .6)
    for i in range(0, int(s[2] - s[1])): add(s[1] + i * 1.0, thud(60, .1), 0, .4)  # camel steps
    add(s[1] + 0.2, whoosh(1.2), 0, .5); add(s[2] - .4, whoosh(), 0, .6)
    coins(s[2], s[3] - s[2], 70, 2); add(s[2] + .2, crowd(4), 0, .8); add(s[2] + 5, crowd(4), 0, .8)
    add(s[3] + 0.6, whoosh(1.0, False), 0, .8); [add(s[3] + 1.4 + .6 * i, thud(55, .15), 0, .9) for i in range(5)]; add(s[3] + 1.4, np.sin(2*np.pi*(300 - 150 * np.arange(int(1.5*SR))/SR / 1.5) * np.arange(int(1.5*SR))/SR) * env(int(1.5*SR), .01, .6) * .2)
    for i in range(4): add(s[3] + 6.6 + i * 1.3, chime(520 + 60 * (i % 2), .8), 0, .5)
    add(s[4] + 2.5, clink(1800), 0, 1); add(s[4] + 2.7, thud(90), 0, .5); coins(s[4] + 2.5, 1.0, 10, 3)
    for i in range(10): add(s[4] + i * 1.1, thud(60, .08), 0, .3)
    for i in range(5): add(s[5] + .3 + i * 1.0, chime(660 + 110 * i, 1.4), 0, .8)
    add(s[5], whoosh(1.5), 0, .8); add(s[6] + 1, chime(880, 1.5), 0, .9); add(s[6] + 2.6, thud(50, .3), 0, 1.0); add(s[6] + 2.7, whoosh(1.0), 0, .8)
    coins(s[7], 6.2, 90, 4); add(s[7], crowd(5), 0, .5)
    for f in (523, 659, 784, 1047): add(s[8] + .2 + [523, 659, 784, 1047].index(f) * .25, chime(f, 1.8), 0, .9)
    coins(s[8], 2.5, 25, 5); L += drone(110); R += drone(110)
else:
    s = st
    gallop(0.4, s[1] - .3, 7.5, .9); add(0.3, whoosh(1.2), 0, .8); add(.4, thud(50, .4), 0, 1.0); L += drone(98); R += drone(98)
    gallop(s[1], s[1] + 5.5, 7.5, .7); add(s[1] + .3, whoosh(1), 0, .6)
    gallop(s[1] + 5.9, s[2] - .8, 4.0, .6); [add(s[1] + 6 + i * 1.7, thud(80, .12), 0, .4) for i in range(5)]; add(s[2] + .8, crowd(3), 0, .6); add(s[2] + 2.5, chime(440, 1), 0, .4)
    for i in range(10): add(s[3] + .3 + i * .45, clink(1400 + 80 * (i % 3)), 0, .35)
    add(s[3] + 3.5, thud(70, .2), 0, 1.0); add(s[3] + 3.4, whoosh(.6), 0, .8)
    for i in range(3): add(s[3] + 4.2 + i * .35, thud(60, .1), 0, .7)
    add(s[3] + 5.2, np.sin(2*np.pi*1200*np.arange(int(.15*SR))/SR) * env(int(.15*SR), .002, .05) * .3, 0, .7)
    gallop(s[4], s[4] + 4, 7.5, 1.0); add(s[4] + 1, crowd(4), 0, .8); add(s[4] + 4, thud(55, .3), 0, 1.0)
    for i in range(6): add(s[5] + i * .7, chime(700 if i % 2 else 560, .5), 0, .5)
    add(s[6], whoosh(1.2), 0, 1.0); add(s[6] + .1, thud(45, .4), 0, 1.1); gallop(s[6], s[7] - .2, 9, 1.0)
    add(s[7], whoosh(1.2), 0, .6); [add(s[7] + .5 + i * .5, chime([392, 494, 587, 784][i % 4], 1.5), 0, .6) for i in range(4)]; add(s[7] + 1.5, crowd(4), 0, .6)
    for i in range(3): add(s[8] + i * 1.0, chime(330 + 30 * i, 1.2), 0, .5)
    gallop(s[9], dur - .8, 7.5, .8); add(s[9], whoosh(1.4), 0, .7)
    for i, f in enumerate((523, 659, 784, 1047)): add(s[9] + 2 + i * .3, chime(f, 1.8), 0, .8)
# fade out, normalise
f = np.ones(N); k = int(1.0 * SR); f[-k:] = np.linspace(1, 0, k); L *= f; R *= f
m = max(np.abs(L).max(), np.abs(R).max()); sc = 0.8 / m
a = (np.stack([L, R], 1) * sc * 32767).astype('<i2')
w = wave.open(out, 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(a.tobytes()); w.close()
print(out, N / SR)
