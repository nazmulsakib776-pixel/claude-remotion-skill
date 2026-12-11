import numpy as np, wave
sr=44100; D=52.11; n=int(sr*D); t=np.arange(n)/sr
rng=np.random.default_rng(3)
def lp(x,fc):
    a=np.exp(-2*np.pi*fc/sr); y=np.zeros_like(x); s=0.0
    for i in range(len(x)): s=a*s+(1-a)*x[i]; y[i]=s
    return y
def env(t0,t1,a=1.5,r=1.5):
    e=np.clip((t-t0)/a,0,1)*np.clip((t1-t)/r,0,1); return e
mix=np.zeros(n)
# wind
w=lp(rng.standard_normal(n),500)*(0.6+0.4*np.sin(2*np.pi*t/9)); mix+=w*0.22*np.clip(t/2,0,1)*np.clip((D-t)/2,0,1)
# drone tense 0-6.3
mix+=0.05*(np.sin(2*np.pi*73.4*t)+0.6*np.sin(2*np.pi*77.8*t)+0.5*np.sin(2*np.pi*110*t))*env(0,6.8,0.5,1.5)
# pad
def pad(freqs,t0,t1,g):
    s=sum(np.sin(2*np.pi*f*t)+0.4*np.sin(2*np.pi*f*2.003*t) for f in freqs); return s*g*env(t0,t1,2,2)
mix+=pad([98,147,196,247],6.0,45.7,0.018)
mix+=pad([82.4,123.5,164.8,196],45.4,48.2,0.02)+pad([98,147,196,247],47.9,D+1,0.02)
# music box silent night
u=0.55; mel=[(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,3),(71,3),(72,3),(67,3),(69,3),(69,3),(72,1.5),(71,.5),(69,1),(67,1.5),(69,.5),(67,1),(67,1.5),(69,.5),(67,1),(64,3)]
def note(m,t0,g,dec=1.6):
    f=440*2**((m-69)/12); k=(t>=t0)&(t<t0+4); tt=t[k]-t0
    y=(np.sin(2*np.pi*f*tt)+0.35*np.sin(2*np.pi*f*2*tt)+0.12*np.sin(2*np.pi*f*3*tt))*np.exp(-tt*dec)*np.minimum(1,tt*200)
    mix[k]+=y*g
def play(start,end,g,tr=0):
    tt=start
    while tt<end:
        for m,d in mel:
            if tt>=end: break
            note(m+tr,tt,g); tt+=d*u
play(6.4,45.0,0.05)
# somber return and finale
play(47.97,52.0,0.05)
# booms
def boom(t0,g,L=2.2):
    k=(t>=t0)&(t<t0+L); tt=t[k]-t0
    nz=lp(rng.standard_normal(k.sum()),300)
    mix[k]+=g*(np.sin(2*np.pi*(55-18*tt)*tt)*np.exp(-tt*2.2)+2.5*nz*np.exp(-tt*3.0))
boom(3.92,0.5); boom(47.26,0.8,3.0)
# flare whoosh
k=(t>=3.4)&(t<4.2); mix[k]+=lp(rng.standard_normal(k.sum()),3000)*0.05*np.sin(np.pi*(t[k]-3.4)/0.8)
# gentle reverb
imp=np.exp(-np.arange(int(sr*1.6))/(sr*0.5))*rng.standard_normal(int(sr*1.6))*0.06; imp[0]=1
from numpy.fft import rfft,irfft
L=n+len(imp); wet=irfft(rfft(mix,L)*rfft(imp,L),L)[:n]; mix=0.65*mix+0.55*wet
mix*=np.clip(t/0.3,0,1)*np.clip((D-t)/1.2,0,1)
mix=mix/np.max(np.abs(mix))*0.7
st=(np.stack([mix,mix],1)*32767).astype(np.int16)
with wave.open('bed.wav','wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(sr);f.writeframes(st.tobytes())
