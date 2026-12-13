# soft synthesized ambient bed (drone + slow plucked arpeggio), deterministic per slug
import numpy as np, wave, sys, json
slug, root = sys.argv[1], float(sys.argv[2])
D = json.load(open(f'data/{slug}.json'))['duration']; sr = 22050; n = int(D*sr); t = np.arange(n)/sr
y = np.zeros(n)
for f, g in [(root, .5), (root*1.5, .3), (root*2, .2), (root*1.2, .15)]:
    y += g*np.sin(2*np.pi*f*t + 0.3*np.sin(2*np.pi*0.1*t))
y *= 0.6 + 0.4*np.sin(2*np.pi*t/9)
sc = [1, 1.2, 1.5, 1.8, 2, 1.8, 1.5, 1.2]
beat = 0.75
for i in range(int(D/beat)):
    f = root*2*sc[i % len(sc)]; t0 = i*beat; k = (t >= t0) & (t < t0+1.8); tt = t[k]-t0
    y[k] += 0.22*np.sin(2*np.pi*f*tt)*np.exp(-tt*3.2)
y *= np.clip(t/2, 0, 1)*np.clip((D-t)/2.5, 0, 1)
y = y/np.abs(y).max()*0.5
w = wave.open(f'audio/{slug}_bed.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
