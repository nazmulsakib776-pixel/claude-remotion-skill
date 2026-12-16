import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {C, SANS, SERIF, sec} from './theme';
import {At, ByNS, Flag, Ground, Head, Photo, Plate, Rise, Rule, Shot, has, Ln} from './ui';
import {MapView} from './Map';
import {Credits} from './Credits';

const BIG = (size: number, color = C.paper): React.CSSProperties => ({fontFamily: SERIF, fontWeight: 700, fontSize: size, color, lineHeight: 1.3, textShadow: '0 2px 10px rgba(0,0,0,.8)'});
const Center: React.FC<{children: React.ReactNode; left?: number; right?: number; align?: 'left' | 'center'}> = ({children, left = 80, right = 80, align = 'left'}) => (
  <div style={{position: 'absolute', left, right, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: align === 'center' ? 'center' : 'flex-start', textAlign: align}}>{children}</div>
);
const Sub: React.FC<{t: number; children: React.ReactNode; size?: number; color?: string; mt?: number}> = ({t, children, size = 32, color = '#dcd5c3', mt = 14}) => (
  <Rise t={t} style={{fontFamily: SANS, fontSize: size, lineHeight: 1.55, color, marginTop: mt, textShadow: '0 2px 8px rgba(0,0,0,.8)'}}>{children}</Rise>
);
/** Photo scene fallback: if the verified photo is missing, show typography instead (never a substitute image). */
const P: React.FC<React.ComponentProps<typeof Photo> & {fb?: string}> = ({fb, ...p}) => (has(p.k) ? <Photo {...p} /> : (
  <><Ground frames={p.frames} />{fb && <Center align="center"><Rise t={0.8} dur={1.4}><div style={BIG(76)}>{fb}</div></Rise></Center>}</>
));

type SceneDef = {id: string; sec: number; title: string; C: React.FC<{frames: number}>};
const cams = {
  bd: {lon: 90.3, lat: 23.8, scale: 15500},
  south: {lon: 84.5, lat: 25.8, scale: 4600},
};

// 1 ─ Hook (0–24 s)
const S1: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={8.5}>
      <Ground frames={frames} />
      <Center>
        <Rise t={0.5}><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.gold, letterSpacing: 1}}>ফারাক্কা লংমার্চ · ১৯৭৬</div></Rise>
        <Rise t={1.2} dur={1.4}><div style={BIG(116)}>ছিয়ানব্বই বছর বয়সে</div></Rise>
        <Rise t={2.6}><div style={{margin: '10px 0 8px'}}><Rule w={100} /></div></Rise>
        <Sub t={3.2} size={38}>লাঠি হাতে, লাখো মানুষ নিয়ে হাঁটলেন</Sub>
      </Center>
    </At>
    <At a={8} b={16.5}>
      <P k="uprising69" frames={frames} mode="plate" plateH={500} plateX={900} kind="archive" note="জনতার মিছিলে মওলানা ভাসানী, ১৯৬৯" from={[1, 0, 0]} to={[1.06, -8, -4]} />
      <Plate left={56} bottom={90} width={560} lines={[{t: 8.6, text: 'ক্ষমতার জন্য নয়', strong: true}, {t: 10, text: 'নদীর পানির ন্যায্য হিস্যার জন্য', strong: true}]} />
    </At>
    <At a={16} b={24}>
      <P k="portrait" frames={frames} mode="plate" plateH={540} plateX={970} kind="archive" note="মওলানা আবদুল হামিদ খান ভাসানী, ১৯৭০" from={[1, 0, 0]} to={[1.05, -6, -6]} />
      <Center right={560}>
        <Rise t={16.6} dur={1.2}><div style={BIG(80, C.gold)}>“আসসালামু আলাইকুম!”</div></Rise>
        <Sub t={18.4} size={30}>পাকিস্তানকে বিদায় — মাত্র দুটি শব্দে</Sub>
        <Rise t={20.6} dur={1.2}><div style={{...BIG(46), marginTop: 26}}>কে এই মানুষ?</div></Rise>
        <Sub t={22} size={30} color={C.paper}>যাঁকে গরিব মানুষ ডাকত — মজলুম জননেতা</Sub>
      </Center>
    </At>
  </Shot>
);

// 2 ─ Birth (24–44 s)
const S2: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <MapView cams={[{t: 0, lon: 90.3, lat: 23.9, scale: 14500}, {t: 6, lon: 90.0, lat: 24.2, scale: 19000}, {t: 20, lon: 90.0, lat: 24.15, scale: 20000}]} rivers={['jamuna', 'padma']} markers={[{at: 3, ll: [89.7, 24.43], label: 'ধানগড়া, সিরাজগঞ্জ', sub: '(অবস্থান আনুমানিক)', big: true, dx: -20, anchor: 'end'}]} />
    <Head date="১২ ডিসেম্বর ১৮৮০" place="ধানগড়া গ্রাম, সিরাজগঞ্জ" />
    <Plate lines={[{t: 2.5, text: 'জন্ম আবদুল হামিদ খানের', strong: true}, {t: 5, text: 'বাবা শরাফত আলী খান'}, {t: 7, text: 'মা মজিরন বিবি'}]} width={560} />
  </Shot>
);

// 3 ─ Deoband (44–62 s)
const S3: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={10.5}>
      <MapView cams={[{t: 0, lon: 83.5, lat: 27.4, scale: 3900}, {t: 10, lon: 83.5, lat: 27.4, scale: 4100}]} rivers={[]} markers={[{at: 0.8, ll: [89.7, 24.43], label: 'সিরাজগঞ্জ', dx: -16, anchor: 'end'}, {at: 4, ll: [77.68, 29.69], label: 'দেওবন্দ', sub: 'ভারত', big: true, dx: 16}]} routes={[{pts: [[89.7, 24.43], [86.5, 25.6], [82, 27.4], [77.68, 29.69]], at: 2, dur: 4.5, dashed: false}]} />
      <Head date="ধর্মীয় শিক্ষা" place="দেওবন্দ, ভারত" />
      <Plate lines={[{t: 1.5, text: 'ধর্মীয় শিক্ষায় বড় হলেন', strong: true}, {t: 6.5, text: 'পড়তে গেলেন ভারতের দেওবন্দে'}]} width={620} />
    </At>
    <At a={10} b={18}>
      <Ground frames={frames} />
      <Center>
        <Rise t={10.5}><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.gold}}>কিন্তু তাঁর চোখ ছিল</div></Rise>
        <Rise t={11.2} dur={1.2}><div style={BIG(78)}>মানুষের কষ্টের দিকে</div></Rise>
        <Sub t={13.2}>কৃষকের জমি নেই</Sub>
        <Sub t={14.6} mt={4}>শ্রমিকের মজুরি নেই</Sub>
        <Sub t={16} mt={4}>মহাজনের সুদে ডুবে আছে গ্রাম</Sub>
      </Center>
    </At>
  </Shot>
);

// 4 ─ British era, Assam (62–84 s)
const S4: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={9}>
      <Ground frames={frames} />
      <Center>
        <Rise t={0.4}><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.gold}}>ব্রিটিশ আমল</div></Rise>
        <Rise t={1} dur={1.2}><div style={BIG(86)}>ব্রিটিশ আমলেই শুরু লড়াই</div></Rise>
        <Sub t={3.2}>খিলাফত ও অসহযোগ আন্দোলনে যোগ</Sub>
        <Sub t={5} mt={4}>ব্রিটিশবিরোধী কাজে জেল খাটলেন</Sub>
      </Center>
    </At>
    <At a={8.5} b={22}>
      <MapView cams={[{t: 8.5, lon: 91.0, lat: 25.4, scale: 7500}, {t: 22, lon: 91.0, lat: 25.6, scale: 8500}]} regionLabels={[{text: 'আসাম', ll: [92.4, 26.3], at: 9.5}]} markers={[{at: 10, ll: [90.62, 26.15], label: 'আসামের বাঙালি কৃষক', sub: '(অঞ্চল আনুমানিক)', big: true, dx: 16}]} />
      <Head date="আসাম" place="বাঙালি কৃষকের জমি ও বসতি" t={9} />
      <Plate lines={[{t: 10.5, text: 'জমি ও বসতির অধিকার রক্ষায় সামনের সারিতে', strong: true}, {t: 13, text: 'জমিদার ও সুদখোর মহাজনের বিরুদ্ধে আন্দোলন'}, {t: 16, text: 'পৌঁছে গেলেন সাধারণ মানুষের হৃদয়ে'}]} width={720} />
    </At>
  </Shot>
);

// 5 ─ 1949 Awami Muslim League (84–104 s)
const S5: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={7.5}>
      <Ground frames={frames} />
      <Center>
        <Rise t={0.4}><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 60, color: C.gold}}>১৯৪৭</div></Rise>
        <Rise t={1.4} dur={1.2}><div style={BIG(70)}>পাকিস্তান হলো</div></Rise>
        <Sub t={3.4} size={38}>কিন্তু পূর্ব বাংলার মানুষের অধিকার এল না</Sub>
      </Center>
    </At>
    <At a={7} b={20}>
      <MapView cams={[{t: 7, lon: 90.4, lat: 23.8, scale: 15000}, {t: 20, lon: 90.4, lat: 23.8, scale: 24000}]} markers={[{at: 8.5, ll: [90.4175, 23.716], label: 'ঢাকা', sub: 'রোজ গার্ডেন', big: true, dx: 18}]} />
      <Head date="২৩ জুন ১৯৪৯" place="রোজ গার্ডেন, ঢাকা" t={7.4} />
      <Plate lines={[{t: 9, text: 'গঠিত হলো আওয়ামী মুসলিম লীগ', strong: true}, {t: 11.5, text: 'প্রথম সভাপতি — মওলানা ভাসানী'}]} width={600} />
    </At>
  </Shot>
);

// 6 ─ Language movement (104–126 s)
const S6: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={14}>
      <P k="rally54" frames={frames} mode="plate" plateH={560} plateX={960} kind="archive" note="২১ ফেব্রুয়ারি ১৯৫৪: ভাসানী ও শেখ মুজিবুর রহমানসহ খালি পায়ে মিছিল" />
      <Head date="ভাষা আন্দোলন" place="ঢাকা · ১৯৫২–৫৪" />
      <Plate lines={[{t: 1.5, text: 'ভাষা আন্দোলনে বাংলার পক্ষে', strong: true}, {t: 4, text: 'গড়লেন সর্বদলীয় ভাষা আন্দোলন কমিটি'}]} width={560} />
    </At>
    <At a={13.5} b={22}>
      <Ground frames={frames} />
      <Center>
        <Rise t={14}><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 60, color: C.gold}}>১৯৫৪</div></Rise>
        <Rise t={14.8} dur={1.2}><div style={BIG(74)}>যুক্তফ্রন্টের জয়</div></Rise>
        <Sub t={17} size={36}>চুয়ান্নর নির্বাচনে তাঁর বড় ভূমিকা</Sub>
      </Center>
    </At>
  </Shot>
);

// 7 ─ Kagmari 1957 (126–154 s)
const S7: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={8.5}>
      <MapView cams={[{t: 0, lon: 90.2, lat: 24.1, scale: 15000}, {t: 8, lon: 90.15, lat: 24.1, scale: 24000}]} rivers={['jamuna', 'padma']} markers={[{at: 0.6, ll: [90.41, 23.81], label: 'ঢাকা', color: '#8d9a92', dx: 12, dy: 20}, {at: 1.2, ll: [89.92, 24.25], label: 'সন্তোষ, টাঙ্গাইল', sub: 'কাগমারী', big: true, dx: -20, anchor: 'end'}]} />
      <Head date="১৯৫৭" place="কাগমারী সম্মেলন · সন্তোষ, টাঙ্গাইল" />
    </At>
    <At a={8} b={18}>
      <P k="kagmari" frames={frames} mode="plate" plateH={600} plateX={940} kind="today" note="কাগমারী সম্মেলন স্মারক স্তম্ভ, ভাসানী বিশ্ববিদ্যালয় ক্যাম্পাস (২০০৮ সালে নির্মিত) — ১৯৫৭ সালের ছবি নয়" from={[1.0, 0, 0]} to={[1.06, 0, -10]} origin="50% 80%" />
      <Head date="কাগমারী সম্মেলন" place="১৯৫৭ · স্মারক স্তম্ভ" t={8.4} />
      <Plate lines={[{t: 9.2, text: 'ঐতিহাসিক কাগমারী সম্মেলন', strong: true}, {t: 11.5, text: 'পশ্চিম পাকিস্তানের শোষণের বিরুদ্ধে'}]} width={540} />
    </At>
    <At a={17.5} b={28}>
      <Ground frames={frames} />
      <Center align="center" left={60} right={60}>
        <Rise t={18.2} dur={1.6}><div style={BIG(130, C.gold)}>“আসসালামু আলাইকুম!”</div></Rise>
        <Sub t={21} size={34}>ইতিহাসবিদেরা বলেন — আলাদা হয়ে যাওয়ার প্রথম ইঙ্গিত</Sub>
        <Sub t={24.5} size={32} color={C.paper}>একই বছর গড়লেন ন্যাশনাল আওয়ামী পার্টি — ন্যাপ</Sub>
      </Center>
    </At>
  </Shot>
);

// 8 ─ 1968–69 uprising (154–180 s)
const S8: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={13}>
      <P k="uprising69" frames={frames} mode="plate" plateH={520} plateX={900} kind="archive" note="১৯৬৯ গণঅভ্যুত্থান: মিছিলে মওলানা ভাসানী (মাঝখানে, নকশা-করা টুপি পরা)" from={[1, 0, 0]} to={[1.07, -10, -4]} />
      <Head date="১৯৬৮–১৯৬৯" place="গণঅভ্যুত্থান" />
      <Plate lines={[{t: 1.5, text: 'তাঁর ডাকেই রাস্তায় নামল মানুষ', strong: true}]} width={560} bottom={90} />
    </At>
    <At a={12.5} b={26}>
      <P k="agartala" frames={frames} mode="plate" plateH={560} plateX={950} kind="archive" note="আগরতলা মামলা থেকে মুক্তির পর, কেন্দ্রীয় শহীদ মিনারে (বাম থেকে: মহিউদ্দিন আহমদ, ভাসানী, শেখ মুজিব, আব্দুর রশিদ তর্কবাগীশ)" from={[1, 0, 0]} to={[1.05, -6, 0]} />
      <Head date="১৯৬৯" place="আগরতলা মামলা থেকে মুক্তি" t={13} />
      <Plate lines={[{t: 14, text: 'শেখ মুজিবের মুক্তি', strong: true}, {t: 16.5, text: 'আইয়ুব খানের পতন'}, {t: 18.5, text: 'সেই অভ্যুত্থান ছিল নির্ণায়ক'}]} width={520} bottom={96} />
    </At>
  </Shot>
);

// 9 ─ 1970 Paltan (180–194 s)
const S9: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <P k="portrait" frames={frames} mode="plate" plateH={560} plateX={980} kind="archive" note="মওলানা ভাসানী, ১৯৭০" from={[1, 0, 0]} to={[1.06, -8, -8]} />
    <Head date="১৯৭০" place="পল্টনের জনসভা, ঢাকা" />
    <Plate lines={[{t: 1.8, text: 'প্রকাশ্যে বললেন', strong: true}, {t: 3.6, text: 'স্বাধীন পূর্ব বাংলার কথা', strong: true}]} width={560} bottom={100} />
  </Shot>
);

// 10 ─ 1971 (194–230 s)
const S10: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={14}>
      <MapView cams={[{t: 0, lon: 89.8, lat: 24.35, scale: 30000}, {t: 14, lon: 89.8, lat: 24.35, scale: 36000}]} rivers={['jamuna']} markers={[{at: 1, ll: [89.92, 24.25], label: 'সন্তোষ', big: true, dx: 18}]} routes={[{pts: [[89.92, 24.25], [89.82, 24.28], [89.7, 24.33]], at: 3, dur: 5, label: 'নৌকায় যমুনা পাড়ি', lx: 0, ly: -34}]} />
      <Head date="১৯৭১" place="মুক্তিযুদ্ধ" />
      <Plate lines={[{t: 2, text: 'নব্বই পেরোনো বৃদ্ধ', strong: true}, {t: 4, text: 'সন্তোষের বাড়ি ছেড়ে নৌকায় যমুনা পাড়ি দিলেন'}]} width={600} />
    </At>
    <At a={13.5} b={22.5}>
      <Ground frames={frames} />
      <Center>
        <Rise t={14}><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.gold}}>১৯৭১</div></Rise>
        <Rise t={14.8} dur={1.4}><div style={BIG(86)}>পেছনে পুড়ে গেল তাঁর বাড়ি</div></Rise>
        <Sub t={17.5} size={36}>তবু থামলেন না</Sub>
      </Center>
    </At>
    <At a={22} b={30}>
      <Ground frames={frames} />
      <Center>
        <Rise t={22.6}><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.gold}}>প্রবাসী মুজিবনগর সরকার</div></Rise>
        <Rise t={23.4} dur={1.4}><div style={BIG(66)}>উপদেষ্টা পরিষদের চেয়ারম্যান</div></Rise>
        <Sub t={26.5} size={34}>গণহত্যার বিরুদ্ধে বিশ্বজনমত গড়তে চিঠি লিখলেন</Sub>
        <Sub t={28.2} size={34} mt={4}>বড় শক্তিগুলোর কাছে আবেদন জানালেন</Sub>
      </Center>
    </At>
    <At a={29.5} b={36}>
      <Ground frames={frames} />
      <Center align="center">
        <Rise t={30.2} dur={1.6}><div style={BIG(76)}>বয়স তাঁকে থামাতে পারেনি</div></Rise>
      </Center>
    </At>
  </Shot>
);

// 11 ─ Return 1972 (230–244 s)
const S11: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <Ground frames={frames} />
    <Center right={520}>
      <Rise t={0.4}><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 52, color: C.gold}}>২২ জানুয়ারি ১৯৭২</div></Rise>
      <Rise t={1.2} dur={1.2}><div style={BIG(76)}>স্বাধীন দেশে ফিরলেন</div></Rise>
      <Rise t={2.4}><div style={{margin: '8px 0 6px'}}><Rule w={100} /></div></Rise>
      <Sub t={4} size={32}>ক্ষমতার লোভ ছিল না তাঁর</Sub>
      <Sub t={6} size={32} mt={4} color={C.paper}>তিনি হলেন দায়িত্বশীল বিরোধী কণ্ঠ</Sub>
    </Center>
    <Rise t={2} dur={1.5} style={{position: 'absolute', right: 90, top: 230}}><Flag width={340} /><div style={{fontFamily: SANS, fontSize: 17, color: C.mute, marginTop: 12, width: 340}}>স্বাধীন বাংলাদেশের পতাকা</div></Rise>
  </Shot>
);

// 12 ─ Farakka Long March 1976 (244–272 s)
const S12: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={12}>
      <MapView cams={[{t: 0, lon: 89, lat: 24.3, scale: 26000}, {t: 5, lon: 88.05, lat: 24.55, scale: 50000}, {t: 12, lon: 88.05, lat: 24.55, scale: 52000}]} rivers={['padma']} markers={[{at: 1.5, ll: [88.6, 24.37], label: 'রাজশাহী', dx: -16, dy: 24, anchor: 'end'}, {at: 6.5, ll: [88.18, 24.72], label: 'কানসাট', dx: -16, anchor: 'end', big: true}, {at: 8.5, ll: [87.93, 24.8], label: 'ফারাক্কা বাঁধ', sub: '(ভারত)', color: '#8aa1a8', dx: -16, anchor: 'end', dy: -10}]} routes={[{pts: [[88.6, 24.37], [88.4, 24.5], [88.28, 24.62], [88.18, 24.72]], at: 2.5, dur: 5, label: 'লংমার্চ', lx: 54, ly: 8}]} />
      <Head date="১৬ মে ১৯৭৬" place="ফারাক্কা লংমার্চ" />
      <Plate lines={[{t: 2.5, text: 'রাজশাহী থেকে কানসাট', strong: true}, {t: 5, text: 'লাখো মানুষ নিয়ে'}]} width={500} />
    </At>
    <At a={11.5} b={20}>
      <P k="padmaraj" fb="পদ্মা শুকিয়ে যাওয়ার আশঙ্কা" frames={frames} kind="today" note="পদ্মা নদী, রাজশাহীর কাছে (২০১৫)" from={[1.0, 0, 0]} to={[1.22, -50, -26]} origin="85% 70%" />
      <Head date="গঙ্গা–পদ্মা" place="পানি কমে পদ্মা শুকিয়ে যাওয়ার আশঙ্কা" t={12} />
    </At>
    <At a={19.5} b={28}>
      <P k="farakka" fb="ফারাক্কা বাঁধ" frames={frames} kind="today" note="ফারাক্কা ব্যারেজের ওপরের সড়ক, মুর্শিদাবাদ (ভারত) — গাড়ির জানালা থেকে তোলা" from={[1.0, 0, 0]} to={[1.08, -14, -4]} />
      <Head date="ফারাক্কা বাঁধ" place="গঙ্গার পানি · ভারত" t={20} />
      <Plate lines={[{t: 21, text: 'তিস্তা নয় — গঙ্গা-পদ্মার পানি', strong: true}, {t: 23.5, text: 'পানির ন্যায্য হিস্যার দাবি'}]} width={620} bottom={80} />
    </At>
  </Shot>
);

// 13 ─ Death (272–286 s)
const S13: React.FC<{frames: number}> = ({frames}) => (
  <Shot frames={frames}>
    <At a={0} b={7.5}>
      <P k="shrine" frames={frames} mode="plate" plateH={420} plateX={640} plateY={150} kind="today" note="সন্তোষে মওলানা ভাসানী ও তাঁর স্ত্রীর মাজার" from={[1.0, 0, 0]} to={[1.04, -8, 0]} />
      <Head date="১৭ নভেম্বর ১৯৭৬" place="ঢাকায় ইন্তেকাল" />
      <Plate lines={[{t: 1.5, text: 'সন্তোষেই তাঁর কবর', strong: true}]} width={460} />
    </At>
    <At a={7} b={14}>
      <P k="mbstu" frames={frames} kind="today" note="মওলানা ভাসানী বিজ্ঞান ও প্রযুক্তি বিশ্ববিদ্যালয়, সন্তোষ — প্রথম একাডেমিক ভবন" from={[1.0, 0, 0]} to={[1.07, -12, -4]} />
      <Head date="সন্তোষ, টাঙ্গাইল" place="আজ তাঁর নামে বিশ্ববিদ্যালয়" t={7.4} />
    </At>
  </Shot>
);

const S14: React.FC<{frames: number}> = ({frames}) => <Shot frames={frames}><Credits frames={frames} /></Shot>;

export const SCENES: SceneDef[] = [
  {id: 'hook', sec: 24, title: 'হুক', C: S1}, {id: 'birth', sec: 20, title: 'জন্ম', C: S2}, {id: 'deoband', sec: 18, title: 'দেওবন্দ', C: S3},
  {id: 'assam', sec: 22, title: 'ব্রিটিশ আমল ও আসাম', C: S4}, {id: '1949', sec: 20, title: '১৯৪৯', C: S5}, {id: 'language', sec: 22, title: 'ভাষা আন্দোলন', C: S6},
  {id: 'kagmari', sec: 28, title: 'কাগমারী ১৯৫৭', C: S7}, {id: '1969', sec: 26, title: '১৯৬৯', C: S8}, {id: '1970', sec: 14, title: '১৯৭০', C: S9},
  {id: '1971', sec: 36, title: '১৯৭১', C: S10}, {id: '1972', sec: 14, title: '১৯৭২', C: S11}, {id: 'farakka', sec: 28, title: 'ফারাক্কা', C: S12},
  {id: 'death', sec: 14, title: 'মৃত্যু', C: S13}, {id: 'closing', sec: 14, title: 'সমাপনী', C: S14},
];
export const TOTAL_FRAMES = SCENES.reduce((a, s) => a + sec(s.sec), 0);

export const Film: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {SCENES.map((s) => {
        const n = sec(s.sec), from = at; at += n;
        return <Sequence key={s.id} from={from} durationInFrames={n}><s.C frames={n} /></Sequence>;
      })}
      <ByNS />
    </AbsoluteFill>
  );
};
