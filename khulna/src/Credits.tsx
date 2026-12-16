import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {C, SANS, SERIF, sec} from './theme';
import {Reveal, ShotFrame, Vignette, clamp, USED_KEYS} from './ui';
import photoMeta from './photo-meta.json';

const PLACE: Record<string, string> = {
  rupsha1: 'রূপসা নদী', chuknagar: 'চুকনগর শহীদ স্মৃতিস্তম্ভ', gallamari1: 'গল্লামারি শহীদ স্মৃতিসৌধ', mongla1: 'মোংলা বন্দর',
  shipyard1: 'খুলনা শিপইয়ার্ড', circuit1: 'খুলনা সার্কিট হাউস', city1: 'খুলনা শহর', circuit1: 'খুলনা সার্কিট হাউস', circuit2: 'খুলনা সার্কিট হাউস', circuit3: 'খুলনা সার্কিট হাউস', gallamari2: 'গল্লামারি শহীদ স্মৃতিসৌধ', mongla2: 'মোংলা বন্দর',
};
const SOURCES = [
  'ঢাকা ট্রিবিউন — Shiromoni Tank Battle: The final battlefield of Bangladesh Liberation War',
  'দ্য ডেইলি স্টার — Dec 17: Freedom came a day later in Khulna',
  'দ্য ডেইলি স্টার — Chuknagar: A shocking savagery',
  'ঢাকা ট্রিবিউন — Chuknagar: Site of largest massacre in Liberation War left neglected',
  'দ্য ডেইলি স্টার — Gallamari Mass Grave: Still bearing marks of butchery',
  'বাংলাপিডিয়া — Operation Jackpot',
  'বাংলাদেশ সেনাবাহিনী — Sector-9',
  'দ্য বিজনেস স্ট্যান্ডার্ড — The text-book battle that freed Khulna on 17 December',
  'দ্য ডেইলি স্টার বাংলা — ঢাকায় আত্মসমর্পণের পরও যুদ্ধ চলেছিল যেসব জায়গায়',
];

export const Credits: React.FC<{frames: number}> = ({frames}) => {
  const f = useCurrentFrame();
  const half = frames / 2;
  const o1 = interpolate(f, [half - 14, half], [1, 0], clamp);
  const o2 = interpolate(f, [half, half + 14], [0, 1], clamp);
  const photos = USED_KEYS;
  return (
    <ShotFrame frames={frames}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #1b221e 0%, ${C.bg} 72%)`}} />
      <AbsoluteFill style={{opacity: o1, padding: '56px 80px'}}>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 40, color: C.paper}}>তথ্যসূত্র</div>
        <div style={{marginTop: 24}}>
          {SOURCES.map((s, i) => <Reveal key={i} t={0.4 + i * 0.35} style={{fontFamily: SANS, fontSize: 24, lineHeight: 1.45, color: '#d9d2c0', marginBottom: 9}}>• {s}</Reveal>)}
        </div>
        <div style={{position: 'absolute', left: 80, bottom: 56, fontFamily: SANS, fontSize: 19, color: C.mute}}>মানচিত্র: Natural Earth (পাবলিক ডোমেইন) সীমানার ওপর পরিকল্পিত নকশা; নদী ও স্থানের অবস্থান আনুমানিক।</div>
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: o2, padding: '56px 80px'}}>
        <div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 40, color: C.paper}}>ছবির সূত্র — Wikimedia Commons</div>
        <div style={{marginTop: 22}}>
          {photos.map((k, i) => {
            const m: any = (photoMeta as any)[k];
            const a = (m.artist || 'অজানা').replace(/^User:/, '').slice(0, 52);
            return (
              <Reveal key={k} t={half / 30 + 0.3 + i * 0.4} style={{fontFamily: SANS, fontSize: 21, lineHeight: 1.4, color: '#d9d2c0', marginBottom: 12}}>
                <span style={{color: C.gold, fontWeight: 600}}>{PLACE[k]}</span> — {a} · {m.license}
                <div style={{fontSize: 16, color: C.mute}}>{m.title.replace('File:', '')}</div>
              </Reveal>
            );
          })}
        </div>
        <div style={{position: 'absolute', left: 80, bottom: 56, fontFamily: SANS, fontSize: 19, color: C.mute}}>সব ছবি আজকের তোলা; ১৯৭১-এর ঘটনার আলোকচিত্র নয়। পূর্ণ তালিকা: khulna/CREDITS.md</div>
      </AbsoluteFill>
      <Vignette strength={0.4} />
    </ShotFrame>
  );
};
