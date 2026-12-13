# Offline Bengali TTS (espeak-ng, voice "bn") -> narration wav + per-word timings.
# Word timings: each sentence is synthesised whole (natural prosody); inside a sentence words get
# time proportional to their phoneme duration (espeak --pho), scaled to the real sentence audio length.
import json, re, subprocess, sys, wave, numpy as np
SR = 22050
LEAD, GAP, TAIL = 0.7, 0.28, 1.6
S = json.load(open('scripts_bn.json', encoding='utf-8'))

def synth(text, speed, path):
    subprocess.run(['espeak-ng','-v','bn','-s',str(speed),'-p','42','-g','2','-w',path,text], check=True)
    w = wave.open(path); n = w.getnframes(); sr = w.getframerate()
    a = np.frombuffer(w.readframes(n), dtype=np.int16).astype(np.float32)/32768; w.close()
    if sr != SR:
        a = np.interp(np.linspace(0, len(a)-1, int(len(a)*SR/sr)), np.arange(len(a)), a)
    return a

def trim(a):
    idx = np.where(np.abs(a) > 0.01)[0]
    return a[max(0, idx[0]-int(0.02*SR)): idx[-1]+int(0.06*SR)] if len(idx) else a

def phon_weight(word, speed):
    o = subprocess.run(['espeak-ng','-v','bn','-s',str(speed),'-q','--pho',word], capture_output=True, text=True).stdout
    tot = 0
    for ln in o.splitlines():
        p = ln.split()
        if len(p) >= 2:
            try: tot += float(p[1])
            except: pass
    return max(tot, 60)

def split_sent(t):
    return [x.strip() for x in re.findall(r'[^।!?]+[।!?]', t) if x.strip()] or [t]

def build(key, speed):
    text = S[key]['text']; sents = split_sent(text)
    assert ''.join(sents).replace(' ','') == text.replace(' ',''), 'split lost text'
    audio = [np.zeros(int(LEAD*SR), np.float32)]; t = LEAD; res = []
    for i, s in enumerate(sents):
        a = trim(synth(s, speed, f'/tmp/_s{key}.wav')); d = len(a)/SR
        words = s.split(); wt = np.array([phon_weight(w, speed) for w in words], float)
        # punctuation inside sentence (comma) gets a tiny extra pause share
        wt = wt + np.array([40 if w[-1] in ',' else 0 for w in words])
        edges = np.concatenate([[0], np.cumsum(wt)/wt.sum()])*d
        ws = [{'word': w, 'start': round(t+edges[k], 3), 'end': round(t+edges[k+1], 3)} for k, w in enumerate(words)]
        res.append({'text': s, 'start': round(t, 3), 'end': round(t+d, 3), 'words': ws})
        audio += [a, np.zeros(int(GAP*SR), np.float32)]; t += d + GAP
    audio.append(np.zeros(int(TAIL*SR), np.float32))
    y = np.concatenate(audio); return y, res, len(y)/SR

if __name__ == '__main__':
    for key in S:
        # pick speed so total length ~60 s (inside 55-65)
        best = None
        for sp in range(150, 112, -2):
            y, res, D = build(key, sp)
            if D >= 59.0: best = (sp, y, res, D); break
            best = (sp, y, res, D)
        sp, y, res, D = best
        slug = S[key]['slug']
        pk = np.abs(y).max(); y = y/pk*0.9
        w = wave.open(f'audio/{slug}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
        json.dump({'key': key, 'slug': slug, 'speed': sp, 'duration': round(D, 3), 'text': S[key]['text'], 'sentences': res},
                  open(f'data/{slug}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(slug, 'speed', sp, 'dur', round(D, 2), 'sentences', len(res))
