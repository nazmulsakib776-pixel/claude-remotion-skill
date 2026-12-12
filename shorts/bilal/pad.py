import numpy as np, wave
sr=44100; T=118; n=sr*T
rng=np.random.default_rng(7)
t=np.arange(n)/sr
def note(f): return 440*2**((f-69)/12)
# slow pad: chord progression Dm - Bb - F - C (each ~ 14.75s)
chords=[[50,57,62,65],[46,53,58,62],[53,57,60,65],[48,55,60,64]]
pad=np.zeros(n)
seg=T/8
for i in range(8):
    c=chords[i%4]; s=int(i*seg*sr); e=min(n,int((i+1)*seg*sr+2*sr))
    tt=t[s:e]-t[s]; L=e-s
    env=np.minimum(1,tt/3.5)*np.minimum(1,(L/sr-tt)/3.5)
    for m in c:
        for d in (-0.07,0.0,0.07):
            f=note(m)*2**(d/12)
            pad[s:e]+=env*np.sin(2*np.pi*f*tt+rng.uniform(0,6))*0.05
            pad[s:e]+=env*np.sin(2*np.pi*f*2*tt)*0.012
pad*=0.6+0.4*np.sin(2*np.pi*t/9.0)**2
# sparse piano plucks in D minor pentatonic
pent=[62,65,67,69,72,74,77]
pno=np.zeros(n); tm=3.0
while tm<T-4:
    m=pent[rng.integers(len(pent))]; f=note(m); s=int(tm*sr); L=int(3.5*sr)
    if s+L>n: break
    tt=np.arange(L)/sr
    w=sum(a*np.sin(2*np.pi*f*k*tt) for k,a in ((1,1),(2,.35),(3,.15),(4,.06)))
    pno[s:s+L]+=w*np.exp(-tt*1.3)*(1-np.exp(-tt*200))*0.10
    tm+=rng.choice([2.2,3.0,4.4,5.2])
mix=pad+pno
# cheap reverb: feedback delays
out=mix.copy()
for d,g in ((0.37,.35),(0.61,.28),(0.91,.2)):
    k=int(d*sr); out[k:]+=g*mix[:-k]
out/=np.abs(out).max()
fade=np.minimum(1,t/4)*np.minimum(1,(T-t)/5)
out*=fade*0.9
st=np.stack([out,np.roll(out,int(0.012*sr))],1)
with wave.open('public/audio/pad.wav','wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr)
    w.writeframes((st*32767).astype('<i2').tobytes())
