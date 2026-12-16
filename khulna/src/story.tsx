import React from 'react';
import {AbsoluteFill, Sequence} from 'remotion';
import {C, SANS, SERIF, sec} from './theme';
import {ByNS, PhotoShot, pick, Reveal, ShotFrame, TextShot, Vignette} from './ui';
import {Cam, MapShot, PLACES as L} from './MapShot';
import {Credits} from './Credits';

type Shot = {dur: number; node: (frames: number) => React.ReactNode};
const BD: Cam = {t: 0, lon: 88.9, lat: 23.6, scale: 5600};
const KH = (t: number, scale = 90000, lon = 89.45, lat = 22.82): Cam => ({t, lon, lat, scale});
const WIDE = (t: number, lon = 89.5, lat = 22.84): Cam => ({t, lon, lat, scale: 48000});

const shots: Shot[] = [
  // ===== S1: হুক (22s) =====
  {dur: 7, node: (f) => <TextShot frames={f} kicker="১৯৭১" big="১৬ ডিসেম্বর" flag lines={[
    {t: 1.8, text: 'ঢাকায় আত্মসমর্পণের কালি শুকিয়ে গেছে,'},
    {t: 3.4, text: 'সারা দেশে বিজয়ের পতাকা উড়ছে।'},
    {t: 5.0, text: 'কিন্তু খুলনায়…', strong: true}]} />},
  {dur: 8, node: (f) => <MapShot frames={f} heading="ষোলোই ডিসেম্বর, ১৯৭১"
    cams={[BD, {...BD, t: 4, lon: 89.2, lat: 23.2, scale: 8200}, {...BD, t: 8, lon: 89.2, lat: 23.2, scale: 8200}]}
    markers={[{at: 0.8, ll: L.dhaka, label: 'ঢাকা — আত্মসমর্পণ', kind: 'pulse', color: C.ally, dx: 16, dy: -8},
      {at: 3.2, ll: L.khulna, label: 'খুলনা — যুদ্ধ চলছে', kind: 'big', color: C.redHi, dx: 18, dy: 8, fs: 26}]}
    panel={{lines: [{t: 4.2, text: 'শিরোমণির আকাশে গোলার আলো,', strong: true}, {t: 5.4, text: 'গল্লামারিতে বন্দুকের শব্দ।', strong: true}], width: 560}} />},
  {dur: 7, node: (f) => <TextShot frames={f} big="খুলনার মুক্তিযুদ্ধ" bigSize={96} lines={[
    {t: 1.2, text: 'দেশ স্বাধীন, তবু খুলনায় ট্যাংকের গর্জন!', strong: true, size: 42},
    {t: 3.0, text: 'দেশ স্বাধীন হওয়ার পরও খুলনার মুক্তিযোদ্ধাদের লড়তে হলো আরও একটা রাত।'},
    {t: 4.8, text: 'কেন খুলনার বিজয় এলো একদিন পরে?', strong: true, color: C.gold}]} />},

  // ===== S2: খুলনা কেন গুরুত্বপূর্ণ (38s) =====
  {dur: 7, node: (f) => <PhotoShot k="rupsha1" pos="50% 100%" origin="50% 100%" from={[1.55, 0, 0]} to={[1.7, -30, 0]} frames={f} placeLabel="রূপসা নদী, খুলনা" kicker="খুলনা কেন এত গুরুত্বপূর্ণ ছিল?"
    lines={[{t: 1.6, text: 'নদী, বন্দর, পাটকল আর শিল্পাঞ্চল।', strong: true}]} />},
  {dur: 6, node: (f) => <PhotoShot k="city1" frames={f} placeLabel="খুলনা শহর" contain from={[1.0, 0, 0]} to={[1.06, 0, -8]} panelWidth={540}
    lines={[{t: 0.8, text: 'দক্ষিণের এই শহর হাতে রাখা মানেই মোংলা বন্দর আর নদীপথের দখল।', strong: true}]} />},
  {dur: 8, node: (f) => <MapShot frames={f} heading="নদীপথ ও বন্দর" rivers={['bhairab', 'rupsha', 'pasur', 'mongla', 'mayur']}
    cams={[WIDE(0, 89.5, 22.75), WIDE(8, 89.5, 22.72)]}
    riverLabels={[{name: 'ভৈরব', ll: [89.45, 22.93], rot: 38, at: 1}, {name: 'রূপসা', ll: [89.625, 22.68], rot: 80, at: 1.4}, {name: 'পশুর', ll: [89.65, 22.42], rot: 70, at: 1.8}]}
    markers={[{at: 0.8, ll: L.khulna, label: 'খুলনা', kind: 'big', color: C.redHi, dx: 20, dy: 10, fs: 26},
      {at: 3, ll: L.khalishpur, label: 'পাটকল ও শিল্পাঞ্চল (খালিশপুর)', color: C.gold, dx: -14, dy: -14, anchor: 'end'},
      {at: 5, ll: L.mongla, label: 'মোংলা বন্দর', kind: 'big', color: C.gold, dx: 18, dy: 8, fs: 26}]}
    panel={{lines: [{t: 5.5, text: 'মোংলা বন্দর আর নদীপথের চাবি — খুলনা', strong: true}], width: 520, bottom: 60}} />},
  {dur: 6, node: (f) => <TextShot frames={f} kicker="দুই সেক্টর, এক শহর" lines={[
    {t: 0.6, text: 'নয় নম্বর সেক্টর', strong: true, size: 44},
    {t: 1.2, text: 'খুলনার একাংশ — কমান্ডার মেজর এম এ জলিল', size: 32},
    {t: 2.8, text: 'আট নম্বর সেক্টর', strong: true, size: 44},
    {t: 3.4, text: 'শহরের উত্তরের যুদ্ধে নেতৃত্বে ছিলেন মেজর আবুল মঞ্জুর, সঙ্গে মিত্রবাহিনী', size: 32}]} />},
  {dur: 12, node: (f) => <MapShot frames={f} heading="হানাদারদের ঘাঁটি" rivers={['bhairab', 'rupsha', 'mayur']}
    cams={[KH(0), KH(12, 100000, 89.44, 22.83)]}
    markers={[
      {at: 0.8, ll: L.gallamari, label: 'গল্লামারি রেডিও স্টেশন', color: C.enemy, dx: 16, dy: 8},
      {at: 1.6, ll: L.khalishpur, label: 'খালিশপুর', color: C.enemy, dx: -14, dy: 8, anchor: 'end'},
      {at: 2.4, ll: L.shipyard, label: 'শিপইয়ার্ড', color: C.enemy, dx: 16, dy: 8},
      {at: 3.2, ll: L.tutpara, label: 'টুটপাড়া', color: C.enemy, dx: 16, dy: -8},
      {at: 4.0, ll: L.boyra, label: 'বয়রা', color: C.enemy, dx: 14, dy: 8},
      {at: 4.8, ll: L.daulatpur, label: 'দৌলতপুর', color: C.enemy, dx: -14, dy: 6, anchor: 'end'},
      {at: 6, ll: L.shiromoni, label: 'শিরোমণি', kind: 'big', color: C.redHi, dx: 20, dy: 8, fs: 28}]}
    rings={[{at: 6, ll: L.shiromoni, r0: 120, r1: 52, dur: 1.5}]}
    panel={{kicker: 'শিরোমণি — সবচেয়ে শক্ত অবস্থান', lines: [{t: 7, text: 'কেবল ফ্যাক্টরিতে সদর দপ্তর,'}, {t: 8.4, text: 'চারদিকে বাংকার, কামান আর ট্যাংক।', strong: true}], width: 560, bottom: 62}} />},

  // ===== S3: নয় মাসের কান্না (50s) =====
  {dur: 6, node: (f) => <TextShot frames={f} kicker="ডিসেম্বরের যুদ্ধের পেছনে" big="নয় মাসের কান্না" bigSize={104} lines={[{t: 2, text: 'চুকনগর আর গল্লামারি — খুলনার বুকে দুটি ক্ষতের নাম।', size: 32}]} />},
  {dur: 14, node: (f) => <PhotoShot k="chuknagar" frames={f} from={[1.0, 0, 0]} to={[1.05, -8, -4]} pos="50% 60%" placeLabel="চুকনগর শহীদ স্মৃতিস্তম্ভ, ডুমুরিয়া" kicker="২০ মে ১৯৭১ — চুকনগর"
    lines={[{t: 1.4, text: 'সীমান্তের দিকে পালাতে থাকা হাজারো মানুষ জড়ো হয়েছিল ভদ্রা নদীর পাড়ে।'}, {t: 4.5, text: 'সকাল থেকে বিকেল পর্যন্ত চললো নির্বিচার গুলি।', strong: true}]} />},
  {dur: 9, node: (f) => <MapShot frames={f} heading="চুকনগর, ডুমুরিয়া" rivers={['bhadra', 'bhairab']}
    cams={[WIDE(0, 89.3, 22.8)]}
    routes={[{pts: [[89.4, 22.95], [89.3, 22.88], [89.2, 22.83], [89.12, 22.78]], at: 0.6, dur: 3, color: C.dim, label: 'সীমান্তের দিকে', labelAt: 2.5, lx: 70, ly: -30}]}
    markers={[{at: 3.4, ll: L.chukngr, label: 'চুকনগর', sub: 'ভদ্রা নদীর পাড়', kind: 'big', color: C.redHi, dx: 20, dy: -2, fs: 28}]}
    riverLabels={[{name: 'ভদ্রা', ll: [89.197, 22.935], rot: 85, at: 1}]}
    panel={{kicker: 'নিহত', title: 'দশ থেকে বারো হাজার', lines: [{t: 5.6, text: 'স্থানীয় হিসাব আর দলিলপত্রের বর্ণনায়।'}, {t: 6.6, text: 'সঠিক সংখ্যা আজও নিশ্চিত নয় — ইতিহাসবিদদের মধ্যে মতভেদ আছে।'}], width: 560, left: 40, bottom: 54}} />},
  {dur: 14, node: (f) => <PhotoShot k={pick('gallamari1', 'gallamari2')} frames={f} pos="50% 35%" from={[1.0, 0, 0]} to={[1.07, -10, -6]} placeLabel="গল্লামারি শহীদ স্মৃতিসৌধ, খুলনা" kicker="গল্লামারি রেডিও স্টেশন —"
    lines={[{t: 1.4, text: 'নির্যাতন আর হত্যার কেন্দ্র।', strong: true}, {t: 3, text: 'ধরে আনা মুক্তিযোদ্ধা আর সাধারণ মানুষকে হত্যা করে লাশ ফেলা হতো ময়ূর আর ভৈরব নদীতে।'}]} />},
  {dur: 7, node: (f) => <TextShot frames={f} lines={[
    {t: 0.6, text: 'স্বাধীনতার পর সেখান থেকে ট্রাকভর্তি মাথার খুলি উদ্ধারের কথা বলেছেন মুক্তিযোদ্ধারা;', size: 33},
    {t: 2.4, text: 'নিহতের সংখ্যা নিয়ে সূত্রে সূত্রে বড় পার্থক্য আছে।', size: 33},
    {t: 4.4, text: 'সংখ্যা যাই হোক, গল্লামারি আর চুকনগর খুলনার বুকে দুটি ক্ষতের নাম।', strong: true, size: 36}]} />},

  // ===== S4: অপারেশন জ্যাকপট (34s) =====
  {dur: 7, node: (f) => <TextShot frames={f} kicker="তবু খুলনা শুধু কাঁদেনি, লড়েছেও" big="১৫ আগস্ট" bigSize={110} lines={[
    {t: 1.8, text: 'অপারেশন জ্যাকপট', strong: true, size: 52, color: C.gold},
    {t: 3.4, text: 'নৌ-কমান্ডোদের রাতের অভিযান — মোংলা বন্দরে।'}]} />},
  {dur: 13, node: (f) => <PhotoShot k={pick('mongla1', 'mongla2')} frames={f} pos="50% 75%" origin="50% 72%" from={[1.2, 0, 0]} to={[1.4, -20, 0]} placeLabel="মোংলা বন্দর" kicker="বাংলাপিডিয়ার বর্ণনায়"
    lines={[{t: 1.4, text: 'আহসানউল্লাহর নেতৃত্বে আটচল্লিশজন কমান্ডো মোংলা বন্দরে সাঁতরে গিয়ে', strong: true}, {t: 4.2, text: 'ছয়টি জাহাজে মাইন লাগিয়ে দিলেন।', strong: true}]} />},
  {dur: 8, node: (f) => <MapShot frames={f} heading="একই রাতে, চারটি বিস্ফোরণ"
    cams={[{t: 0, lon: 90.0, lat: 23.0, scale: 6800}]}
    markers={[{at: 0.8, ll: L.chittagong, label: 'চট্টগ্রাম', kind: 'pulse', dx: -16, dy: 34, anchor: 'end'},
      {at: 1.8, ll: L.chandpur, label: 'চাঁদপুর', kind: 'pulse', dx: 16, dy: 26},
      {at: 2.8, ll: L.narayanganj, label: 'নারায়ণগঞ্জ', kind: 'pulse', dx: 16, dy: -4},
      {at: 3.8, ll: L.mongla, label: 'মোংলা', kind: 'big', color: C.gold, dx: -18, dy: 8, anchor: 'end', fs: 26}]}
    panel={{lines: [{t: 4.6, text: 'একই রাতে চট্টগ্রাম, চাঁদপুর আর নারায়ণগঞ্জেও বিস্ফোরণ ঘটলো।', strong: true}], width: 560, bottom: 54}} />},
  {dur: 6, node: (f) => <TextShot frames={f} lines={[
    {t: 0.6, text: 'বুকের সঙ্গে মাইন বেঁধে অন্ধকার পানিতে নেমে যাওয়া সেই তরুণদের সাহস সারা বিশ্বকে জানিয়ে দিলো —', size: 34},
    {t: 3, text: 'বাংলাদেশ শুধু মরছে না, আঘাতও হানছে।', strong: true, size: 44}]} />},

  // ===== S5: ডিসেম্বরের ঘেরাও (46s) =====
  {dur: 10, node: (f) => <MapShot frames={f} heading="ডিসেম্বর ১৯৭১ — চারদিক থেকে ঘেরাও" rivers={['bhairab', 'mayur']}
    cams={[WIDE(0, 89.4, 23.0)]}
    markers={[{at: 0.6, ll: L.jessore, label: 'যশোর সেনানিবাস', sub: 'পতন', kind: 'x', color: C.ally, dx: 18, dy: 4},
      {at: 4.5, ll: L.shiromoni, label: 'শিরোমণি', kind: 'big', color: C.redHi, dx: 20, dy: 8, fs: 26}]}
    routes={[{pts: [[89.2, 23.15], [89.32, 23.07], [89.43, 22.99], [89.51, 22.92]], at: 2, dur: 2.4, color: C.enemy, label: 'পিছু হটে', labelAt: 3, lx: -30, ly: -14}]}
    panel={{kicker: 'যশোর সেনানিবাসের পতনের পর', title: 'ব্রিগেডিয়ার হায়াত খান', lines: [{t: 5.2, text: 'চার হাজারের বেশি পাকিস্তানি সেনা শিরোমণিতে অবস্থান নিলো।', strong: true}], width: 600, bottom: 54}} />},
  {dur: 9, node: (f) => <TextShot frames={f} kicker="ট্যাংকের সংখ্যা নিয়ে বর্ণনায় পার্থক্য আছে" lines={[
    {t: 1.2, text: 'বত্রিশটি ট্যাংক', strong: true, size: 56, color: C.gold},
    {t: 1.9, text: 'শিরোমণির যুদ্ধ নিয়ে লেখা বইয়ে', size: 30},
    {t: 4.2, text: 'ছয়টি ট্যাংক', strong: true, size: 56, color: C.gold},
    {t: 4.9, text: 'শেষ দিনগুলোর প্রতিবেদনে', size: 30},
    {t: 6.6, text: 'দুটি সূত্র — দুটি ভিন্ন সংখ্যা।', size: 28, color: C.mute}]} />},
  {dur: 14, node: (f) => <Timeline frames={f} />},
  {dur: 13, node: (f) => <MapShot frames={f} heading="১৫–১৬ ডিসেম্বর — শিরোমণি ঘেরাও" rivers={['bhairab', 'mayur']}
    cams={[KH(0, 120000, 89.47, 22.89), KH(13, 150000, 89.47, 22.895)]}
    markers={[{at: 0.4, ll: L.shiromoni, label: 'শিরোমণি', kind: 'big', color: C.redHi, dx: 20, dy: 8, fs: 28}]}
    rings={[{at: 0.8, ll: L.shiromoni, r0: 260, r1: 70, dur: 8}]}
    routes={[
      {pts: [[89.40, 22.96], [89.465, 22.935], [89.505, 22.918]], at: 1.0, dur: 2.2, color: C.ally},
      {pts: [[89.59, 22.99], [89.55, 22.945], [89.528, 22.922]], at: 2.0, dur: 2.2, color: C.ally},
      {pts: [[89.50, 22.82], [89.512, 22.865], [89.518, 22.903]], at: 3.0, dur: 2.2, color: C.ally},
      {pts: [[89.455, 23.03], [89.49, 22.975], [89.515, 22.925]], at: 4.0, dur: 2.2, color: C.ally}]}
    panel={{lines: [{t: 5.2, text: 'পনেরো আর ষোলোই ডিসেম্বর খণ্ড খণ্ড যুদ্ধে', strong: true}, {t: 6.8, text: 'শিরোমণি পুরোপুরি ঘেরাও হয়ে গেল।', strong: true}], width: 640, bottom: 54}} />},

  // ===== S6: ১৬ ডিসেম্বরের রাত (30s) =====
  {dur: 9, node: (f) => <TextShot frames={f} kicker="ষোলোই ডিসেম্বর" big="ঢাকার খবর, খুলনায় অস্বীকার" bigSize={62} lines={[
    {t: 1.6, text: 'ঢাকায় আত্মসমর্পণের খবর পৌঁছালো হায়াত খানের কাছে।'},
    {t: 3.6, text: 'কিন্তু তিনি অস্ত্র নামালেন না।', strong: true},
    {t: 5.6, text: 'সেই রাতেই শুরু হলো সর্বাত্মক আক্রমণ।', strong: true, color: C.gold}]} />},
  {dur: 11, node: (f) => <MapShot frames={f} heading="ষোলোই ডিসেম্বরের রাত" rivers={['bhairab', 'rupsha', 'mayur']}
    cams={[KH(0, 90000, 89.46, 22.83)]}
    markers={[{at: 0.4, ll: L.shiromoni, label: 'শিরোমণি', kind: 'big', color: C.redHi, dx: 20, dy: 8, fs: 26},
      {at: 5.2, ll: L.gallamari, label: 'গল্লামারি রেডিও স্টেশন', kind: 'big', color: C.enemy, dx: 18, dy: 8},
      {at: 3.2, ll: L.chakrakhali, label: 'চক্রাখালি স্কুল', color: C.ally, dx: 16, dy: 6, sub: '(দক্ষিণে)'},
      {at: 7, ll: L.shipyard, label: 'শিপইয়ার্ড', color: C.enemy, dx: 18, dy: 6}]}
    routes={[
      {pts: [[89.515, 22.915], [89.52, 22.88], [89.53, 22.84]], at: 0.8, dur: 2.2, color: C.enemy, label: 'ট্যাংক · কমান্ডো · মর্টার', labelAt: 1.8, lx: -150, ly: 6},
      {pts: [[89.535, 22.695], [89.54, 22.74], [89.546, 22.785]], at: 3.4, dur: 1.8, color: C.ally},
      {pts: [[89.62, 22.66], [89.595, 22.72], [89.57, 22.77]], at: 7.2, dur: 1.8, color: C.ally, label: 'মুক্তিযোদ্ধাদের লঞ্চ', labelAt: 8.4, lx: 95, ly: -4}]}
    panel={{lines: [{t: 1.2, text: 'সামনে ট্যাংক, পেছনে কমান্ডো দল, মাথার ওপর শত শত মর্টারের গোলা।'}, {t: 4.4, text: 'চক্রাখালি স্কুল থেকে মেজর জয়নাল আবেদীনের নেতৃত্বে গল্লামারিতে আক্রমণ।', strong: true}], width: 520, left: 40, bottom: 46}} />},
  {dur: 10, node: (f) => <PhotoShot k="shipyard1" frames={f} from={[1.0, 0, 0]} to={[1.06, -16, 0]} placeLabel="খুলনা শিপইয়ার্ড" kicker="রূপসা নদী, শিপইয়ার্ডের কাছে"
    lines={[{t: 1.0, text: 'মুক্তিযোদ্ধাদের লঞ্চ অতর্কিত আক্রমণের মুখে পড়লো; একজন শহীদ, আহত আরও অনেকে।'}, {t: 4.6, text: 'বিজয়ের রাতেও খুলনার মাটি ভিজলো রক্তে।', strong: true}]} />},

  // ===== S7: সতেরোই ডিসেম্বর (30s) =====
  {dur: 8, node: (f) => <TextShot frames={f} kicker="সতেরোই ডিসেম্বর, ভোর" big="প্রতিরোধ ভেঙে পড়লো" bigSize={78} lines={[
    {t: 1.6, text: 'শিরোমণির নসু খানের ইটভাটার কাছে হানাদাররা আত্মসমর্পণে বাধ্য হলো।', size: 32}]} />},
  {dur: 12, node: (f) => <PhotoShot k={pick('circuit2', 'circuit3', 'circuit1')} frames={f} badge="২০১৮ সালের ছবি" pos="50% 40%" placeLabel="খুলনা সার্কিট হাউস মাঠ" kicker="সতেরোই ডিসেম্বরের সকাল"
    lines={[{t: 1.2, text: 'সার্কিট হাউসে মেজর জয়নাল আবেদীন আর গাজী রহমতউল্লাহ দাদু যৌথভাবে তুললেন স্বাধীন বাংলাদেশের পতাকা।', strong: true}, {t: 5.0, text: 'শহীদ হাদিস পার্কেও উড়লো আরেকটি পতাকা।'}]} />},
  {dur: 10, node: (f) => <TextShot frames={f} flag kicker="সতেরোই ডিসেম্বর, দুপুর" lines={[
    {t: 0.8, text: 'জুমার নামাজের পর সার্কিট হাউস মাঠে আনুষ্ঠানিক আত্মসমর্পণ করলেন হায়াত খান — বিভিন্ন বর্ণনায় প্রায় তিন হাজার সাত শ সেনাসহ।', size: 30},
    {t: 5.0, text: 'রাস্তায় তখন হাজারো মানুষের ঢল, মুখে একটাই ধ্বনি —', size: 32},
    {t: 6.8, text: 'জয় বাংলা!', strong: true, size: 56, color: C.gold}]} />},

  // ===== S8: শহরে ঢোকার পথ, হতাহত (24s) =====
  {dur: 14, node: (f) => <MapShot frames={f} heading="শহরে ঢোকার পথ — অনেকগুলো" rivers={['bhairab', 'rupsha', 'mayur']}
    cams={[KH(0, 62000, 89.46, 22.84)]}
    markers={[{at: 0.4, ll: L.dumuria, label: 'ডুমুরিয়া', sub: 'মুক্ত — ১৩ ডিসেম্বর', color: C.ally, dx: -14, dy: 4, anchor: 'end'},
      {at: 2.5, ll: L.batiaghata, label: 'বটিয়াঘাটা', color: C.ally, dx: -14, dy: 6, anchor: 'end'},
      {at: 6.5, ll: L.rupsha, label: 'রূপসা ঘাট', color: C.ally, dx: 16, dy: 8},
      {at: 8.5, ll: L.phultala, label: 'ফুলতলা', color: C.ally, dx: 14, dy: 4},
      {at: 10.5, ll: L.khulna, label: 'খুলনা শহর', kind: 'big', color: C.redHi, dx: 18, dy: -4, fs: 26}]}
    routes={[
      {pts: [[89.42, 22.785], [89.47, 22.74], [89.52, 22.72], [89.545, 22.775], [89.548, 22.80]], at: 1.2, dur: 4.5, color: C.ally, label: 'গল্লামারি হয়ে', labelAt: 4.4, lx: -60, ly: 30},
      {pts: [[89.62, 22.72], [89.595, 22.76], [89.565, 22.805]], at: 6.2, dur: 1.8, color: C.ally},
      {pts: [[89.47, 22.975], [89.5, 22.91], [89.53, 22.855]], at: 8.2, dur: 2, color: C.ally},
      {pts: [[89.40, 22.90], [89.45, 22.875], [89.5, 22.855]], at: 9.6, dur: 1.8, color: C.ally, label: 'ক্রিসেন্ট জুট মিলের দিক', labelAt: 10.2, lx: -10, ly: -16}]}
    panel={{lines: [{t: 11.5, text: 'এগারো থেকে ষোলোই ডিসেম্বরের মধ্যে গল্লামারি, টুটপাড়া, বয়রা, খালিশপুরের বিদ্যুৎকেন্দ্র — একে একে মুক্ত।', strong: true}], width: 600, left: 40, bottom: 42}} />},
  {dur: 10, node: (f) => <TextShot frames={f} kicker="হতাহতের সংখ্যা নিয়ে বর্ণনায় পার্থক্য আছে" lines={[
    {t: 0.8, text: 'কোনো কোনো হিসাবে শেষ রাতের যুদ্ধে বাংলাদেশি যোদ্ধাদের মধ্যে একত্রিশজন শহীদ আর শতাধিক আহত।', size: 31},
    {t: 3.6, text: 'আবার সেনাবাহিনীর প্রকাশনার উদ্ধৃতিতে মিত্রপক্ষের ক্ষতি আরও বেশি দেখানো হয়েছে।', size: 31},
    {t: 6.6, text: 'সংখ্যার এই পার্থক্যই বলে দেয়, সেই রাত কতটা ভয়ংকর ছিল।', strong: true, size: 38}]} />},

  // ===== S9: সমাপনী (12s) =====
  {dur: 11, node: (f) => <Closing frames={f} />},
  // ===== S10: ক্রেডিট (14s) =====
  {dur: 14, node: (f) => <Credits frames={f} />},
];

const Timeline: React.FC<{frames: number}> = ({frames}) => {
  const items = [
    {t: 0.8, d: '১৩ ডিসেম্বর', x: 'শুরু হলো ট্যাংক যুদ্ধ'},
    {t: 3.6, d: '১৪ ডিসেম্বর', x: 'বাদামতলায় মিত্রবাহিনীর গাড়িবহর অতর্কিত আক্রমণের মুখে — ভারী ক্ষতি'},
    {t: 7.0, d: 'এরপর', x: 'নেতৃত্বের ভার নিলেন মেজর মঞ্জুর, সঙ্গে মেজর খন্দকার নাজমুল হুদা'},
    {t: 10.4, d: '১৫–১৬ ডিসেম্বর', x: 'খণ্ড খণ্ড যুদ্ধে শিরোমণি পুরোপুরি ঘেরাও'},
  ];
  return (
    <ShotFrame frames={frames}>
      <AbsoluteFill style={{background: `radial-gradient(ellipse at 30% 40%, #1b221e 0%, ${C.bg} 70%)`}} />
      <div style={{position: 'absolute', left: 80, top: 54, fontFamily: SANS, fontWeight: 600, fontSize: 26, color: C.gold}}>ডিসেম্বর ১৯৭১ — শিরোমণির যুদ্ধ</div>
      <div style={{position: 'absolute', left: 80, right: 80, top: 130, bottom: 70}}>
        {items.map((it, i) => (
          <Reveal key={i} t={it.t} style={{display: 'flex', alignItems: 'baseline', gap: 28, marginBottom: 26}}>
            <div style={{width: 330, flexShrink: 0, fontFamily: SERIF, fontWeight: 700, fontSize: 44, color: C.paper, borderRight: `4px solid ${C.red}`, paddingRight: 22}}>{it.d}</div>
            <div style={{fontFamily: SANS, fontSize: 31, lineHeight: 1.5, color: '#ddd6c4'}}>{it.x}</div>
          </Reveal>
        ))}
      </div>
      <Vignette strength={0.5} />
    </ShotFrame>
  );
};

const Closing: React.FC<{frames: number}> = ({frames}) => (
  <ShotFrame frames={frames}>
    <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #1b221e 0%, ${C.bg} 72%)`}} />
    <div style={{position: 'absolute', inset: 0, padding: '0 90px', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center'}}>
      <Reveal t={0.3}><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 54, color: C.paper, lineHeight: 1.4}}>সতেরোই ডিসেম্বর শুধু খুলনার মুক্ত দিবস নয়।</div></Reveal>
      <Reveal t={1.6}><div style={{fontFamily: SANS, fontSize: 28, color: '#d9d2c0', lineHeight: 1.6, marginTop: 10, maxWidth: 940}}>এটা সেই যোদ্ধাদের দিন, যারা দেশ স্বাধীন হওয়ার পরের রাতেও মৃত্যুর মুখে দাঁড়িয়ে লড়েছিলেন, যাতে নিজের শহরটাও মুক্ত হয়।</div></Reveal>
      <div style={{display: 'flex', gap: 22, marginTop: 34}}>
        {['চুকনগরের কান্না', 'গল্লামারির খুলি', 'মোংলার মাইন', 'শিরোমণির ট্যাংক'].map((s, i) => (
          <Reveal key={s} t={4 + i * 0.9}><div style={{fontFamily: SERIF, fontWeight: 700, fontSize: 28, color: C.gold, border: `2px solid ${C.gold}`, padding: '10px 20px'}}>{s}</div></Reveal>
        ))}
      </div>
      <Reveal t={8.2}><div style={{fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.paper, marginTop: 34}}>আপনার জেলায় বিজয় এসেছিল কবে? কমেন্টে জানান।</div></Reveal>
    </div>
    <Vignette strength={0.5} />
  </ShotFrame>
);

export const TOTAL_FRAMES = shots.reduce((a, s) => a + sec(s.dur), 0);

export const Film: React.FC = () => {
  let at = 0;
  return (
    <AbsoluteFill style={{background: C.bg}}>
      {shots.map((s, i) => {
        const fr = sec(s.dur), from = at; at += fr;
        return <Sequence key={i} from={from} durationInFrames={fr}>{s.node(fr)}</Sequence>;
      })}
      <ByNS />
    </AbsoluteFill>
  );
};
