import numpy as np, subprocess, wave
SR=44100; DUR=57.55; n=int(SR*DUR)
rng=np.random.default_rng(7)
def t_(): return np.arange(n)/SR
t=t_()
def env(t0,a,d,peak=1.0,sus=0.0,hold=0.0):
    e=np.zeros(n); i0=int(t0*SR)
    L=int((a+hold+d)*SR); tt=np.arange(L)/SR
    x=np.where(tt<a, tt/max(a,1e-4), np.where(tt<a+hold,1.0, np.exp(-(tt-a-hold)/max(d/4,1e-3))))
    if i0<0: x=x[-i0:]; i0=0
    j=min(n,i0+len(x)); e[i0:j]=x[:j-i0]*peak; return e
def lp(x,fc):  # one-pole lowpass (repeat for steeper)
    a=np.exp(-2*np.pi*fc/SR); y=np.zeros_like(x); s=0.0
    # vectorised via scipy-free loop in chunks (fast enough with lfilter-like)
    from scipy.signal import lfilter
    return lfilter([1-a],[1,-a],x)
def bp(x,f0,f1):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2,[f0,f1],btype='band',fs=SR,output='sos'),x)
def lpf(x,fc,order=2):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(order,fc,btype='low',fs=SR,output='sos'),x)
def hpf(x,fc):
    from scipy.signal import butter, sosfilt
    return sosfilt(butter(2,fc,btype='high',fs=SR,output='sos'),x)
white=rng.standard_normal(n)
def smooth(keys):  # piecewise-linear gain curve from [(t,val),...]
    return np.interp(t,[k[0] for k in keys],[k[1] for k in keys])
music=np.zeros(n); fx=np.zeros(n)
# ---- bed: low drone + wind ----
drone=sum(np.sin(2*np.pi*f*t+rng.random()*6)*a for f,a in [(55,.5),(82.4,.3),(110,.18),(55.4,.4)])
wind=lpf(white,700)*smooth([(0,.35),(5,.3),(9,.22),(11,.1),(30,.1),(40,.3),(46,.18),(52,.25),(57.5,.15)])*(0.7+0.3*np.sin(t*.7))
bed=drone*smooth([(0,.25),(4.5,.3),(5.2,.05),(9,.08),(11,.3),(30,.25),(37,.25),(57.5,.15)])+wind*.5
# ---- hook (0-5) wave rumble + impact ----
rum=lpf(white,160,3)*smooth([(0,.9),(3.3,1.0),(5,.4),(5.4,0),(9.2,0),(11.0,0),(11.4,1.4),(14,1.1),(17,1.0),(23,1.2),(26,.9),(29,.55),(33,.35),(37,.15),(40,0)])*1.6
fx+=rum*(0.8+0.2*np.sin(t*3.1))
imp0=env(0.0,0.01,1.4)*np.sin(2*np.pi*(45+60*np.exp(-t*4))*t)*1.2
fx+=imp0*(t<2)
# ---- calm city 5-9 : horse clops + soft footsteps ----
def click(t0,f=900,a=.5,d=.06,tone=True):
    e=env(t0,0.002,d); s=np.sin(2*np.pi*f*(t-t0)*(t>=t0))
    return e*(s*0.6+bp(white,400,2400)*0.7)*a
for k in range(8):
    tt=5.4+k*0.5; fx+=click(tt,260,.20,.07)+click(tt+.13,200,.16,.06)
# ---- tension riser 9.2-11.0 ----
rise=bp(white,200,5000)*smooth([(9.2,0),(10.9,1.0),(11.0,0)])*.5
creak=np.sin(2*np.pi*(180+90*np.sin(t*1.7)+ (t-9.2)*30)*t)*smooth([(9.2,0),(10.8,.5),(11.0,0)])*.14
fx+=rise*.5+creak+np.sin(2*np.pi*(40+(t-9.2)*20)*t)*smooth([(9.2,0),(10.95,.8),(11.0,0)])*.6
# ---- burst 11.0 ----
b=env(11.0,0.004,2.6)*np.sin(2*np.pi*(38+110*np.exp(-np.maximum(t-11,0)*5))*t)
rip=env(11.0,0.01,1.6)*bp(white,300,6000)
metal=sum(env(11.0+0.05*k,0.003,1.2)*np.sin(2*np.pi*f*t) for k,f in enumerate([1340,2110,3050,1790,2560,980]))*.05
fx+=b*2.0*(t>=11)+rip*1.3+metal
for k in range(14):  # rivet pings
    tt=11.1+k*0.09+rng.random()*.1; fx+=env(tt,0.001,.5)*np.sin(2*np.pi*(2400+rng.random()*2500)*t)*.05
# ---- wave slosh 14-34 ----
slosh=lpf(white,500)*smooth([(14,0),(17.7,.5),(23,.7),(28,.5),(34,.2),(38,0)])*(0.6+0.4*np.sin(t*4.3)*np.sin(t*1.7))
fx+=slosh*1.0
# whoosh passes
for tt,aa in [(0.0,.5),(17.7,.5),(22.99,.6)]:
    fx+=bp(white,300,3500)*env(tt-.2,0.5,1.4)*aa*.3
# house collapse ~27.3
col=env(27.2,0.005,1.6)*(np.sin(2*np.pi*(55+40*np.exp(-np.maximum(t-27.2,0)*3))*t)*1.1+bp(white,150,2500)*.9)
fx+=col*(t>=27.2)
for k in range(40): tt=27.4+rng.random()*2.2; fx+=click(tt,500+rng.random()*900,.22,.05)
# sticky gloops 29-37
for k in range(26):
    tt=29.3+rng.random()*7.5; f0=180+rng.random()*160
    fx+=env(tt,0.004,.22)*np.sin(2*np.pi*(f0+120*np.exp(-np.maximum(t-tt,0)*18))*t)*.22
# drips in flashback 41-46
for k in range(11):
    tt=41.0+k*.48+rng.random()*.12; fx+=env(tt,0.001,.35)*np.sin(2*np.pi*(1500+700*np.exp(-np.maximum(t-tt,0)*30))*t)*.12
# ---- music: slow minor pad 36 -> 57.5, bells ----
def note(f): return 440*2**((f-69)/12)
chords=[(36.5,[57,60,64,69]),(41.2,[53,57,60,65]),(45.9,[48,55,60,64]),(50.6,[55,59,62,67]),(54.0,[57,60,64,69,76])]
for i,(t0,ns) in enumerate(chords):
    t1=chords[i+1][0] if i+1<len(chords) else 58.0
    g=np.clip((t-t0)/1.6,0,1)*np.clip((t1+1.0-t)/1.6,0,1)
    for m in ns:
        f=note(m); music+=g*(np.sin(2*np.pi*f*t)*.5+np.sin(2*np.pi*f*2.003*t)*.12+np.sin(2*np.pi*f*.501*t)*.2)*0.06
music*=smooth([(36,0),(38,.8),(52,1.0),(57.5,.7)])
# soft early pad (5-11) for emotion
for m in [45,52,57]: music+=smooth([(5,0),(7,.5),(9,.7),(10.9,.2),(11,0)])*np.sin(2*np.pi*note(m)*t)*.035
# bells on the 21 orbs, rising notes pentatonic
pent=[69,72,74,76,79,81]
for i in range(21):
    tt=37.9+i*.125+.1; f=note(pent[i%6]+ (12 if i%2 else 0)); fx+=env(tt,.004,1.8)*(np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*2.76*t))*.05
for i in range(21):
    tt=52.7+i*.17+.1; f=note(pent[(i*2)%6]+12); fx+=env(tt,.004,2.2)*(np.sin(2*np.pi*f*t)+.3*np.sin(2*np.pi*f*2.76*t))*.04
# birds / warm air for modern shot 46.5-52
for k in range(9):
    tt=47.0+rng.random()*4.6; f0=3000+rng.random()*1200; fx+=env(tt,.01,.14)*np.sin(2*np.pi*(f0+800*np.sin((t-tt)*40))*t)*.04
# simple reverb on music+bells (feedback comb)
def reverb(x,mix=.35):
    y=x.copy()
    for d,g in [(0.073,.5),(0.113,.42),(0.171,.36),(0.239,.3)]:
        k=int(d*SR); z=np.zeros_like(x); z[k:]=x[:-k]*g; y+=z
        z2=np.zeros_like(x); z2[2*k:]=x[:-2*k]*g*g; y+=z2
    return x*(1-mix)+y*mix*.8
musicfx=reverb(music+fx*0.0)
mix=bed*.55+fx*.55+musicfx*1.2
# --- sidechain duck against narration ---
import subprocess, numpy as np
raw=subprocess.run(['ffmpeg','-v','error','-i','/root/.claude/uploads/1f8127f5-b516-58ac-a82f-041bb4d7c97d/56bfc147-narration_bn.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
nar=np.frombuffer(raw,dtype=np.float32).astype(np.float64); nar=np.pad(nar,(0,max(0,n-len(nar))))[:n]
e=np.sqrt(lpf(nar**2,6,1)+1e-9); e=np.clip(e/0.12,0,1)
duck=1-0.62*e
mix_d=mix*duck
# keep the burst boom un-ducked
boom=b*2.0*(t>=11)*0.8; mix_d+=boom*0.15
mix_d=np.tanh(mix_d*1.1)*0.9
np.save('bed.npy',mix_d.astype(np.float32))
import soundfile as sf
sf.write('bed.wav',mix_d.astype(np.float32),SR)
print('bed peak',np.abs(mix_d).max(),'rms',np.sqrt((mix_d**2).mean()))
