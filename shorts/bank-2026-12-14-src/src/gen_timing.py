# Parse CARTOON_SCRIPTS_10.md -> scripts.json (exact text, untouched) and silent-timed word timings -> ../data/<slug>.json
# Narration = hook line + script paragraph, verbatim. Pace is a natural reading pace stretched so every video lands ~54-58 s.
import re, json, unicodedata, sys
SL = {1:'mehmed-ships',2:'bengal-giraffe',3:'lubna-library',4:'jazari-robots',5:'nur-jahan-coin',6:'ziryab-table',7:'ibn-sina-canon',8:'free-hospital',9:'hezarfen-flight',10:'sutayta-math'}
md = open('../CARTOON_SCRIPTS_10.md', encoding='utf-8').read()
blocks = re.split(r'\n## ', md)[1:]
out = {}
for b in blocks:
    m = re.match(r'(?:⭐ )?(\d+)\. (.*)', b); n = int(m.group(1))
    hook = re.search(r'\*\*হুক:\*\* (.+)', b).group(1).strip()
    script = re.search(r'\*\*স্ক্রিপ্ট:\*\* (.+)', b).group(1).strip()
    out[SL[n]] = {'n': n, 'title': m.group(2), 'hook': hook, 'script': script, 'text': hook + ' ' + script}
json.dump(out, open('scripts.json', 'w'), ensure_ascii=False, indent=1)

def glen(w):  # approx syllable weight: count bengali consonant/vowel graphemes
    return max(2, sum(1 for c in w if unicodedata.category(c) in ('Lo',) ) )
def split_sent(t): return [x.strip() for x in re.findall(r'[^।!?]+[।!?]', t) if x.strip()]
LEAD, GAP, TAIL = 0.6, 0.5, 2.4
TARGET = float(sys.argv[1]) if len(sys.argv) > 1 else 54.0
for slug, v in out.items():
    sents = split_sent(v['text']); assert ''.join(sents).replace(' ', '') == v['text'].replace(' ', ''), slug
    def build(k):
        t = LEAD; res = []
        for s in sents:
            ws = s.split(); dur = [(0.16 + 0.062 * glen(w) + (0.18 if w[-1] in ',' else 0)) * k for w in ws]
            st = t; ww = []
            for w, d in zip(ws, dur): ww.append({'word': w, 'start': round(t, 3), 'end': round(t + d, 3)}); t += d
            res.append({'text': s, 'start': round(st, 3), 'end': round(t, 3), 'words': ww}); t += GAP
        return res, t - GAP + TAIL
    k = 1.0
    for _ in range(30):
        res, D = build(k); k *= (TARGET / D) ** 0.9
    res, D = build(k)
    json.dump({'slug': slug, 'n': v['n'], 'duration': round(D, 3), 'pace': round(k, 3), 'text': v['text'], 'sentences': res}, open(f'../data/{slug}.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(slug, round(D, 1), 'pace', round(k, 2), 'sentences', len(res), 'words', sum(len(s['words']) for s in res))
