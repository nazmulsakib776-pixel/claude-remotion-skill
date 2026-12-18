export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const TOTAL_SEC = 27.0;
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS);

export type Line = {id: number; text: string; start: number; end: number};

// One waz line per beat. Edit start/end here to re-sync to the real voice;
// subtitle words are re-spread automatically over each line.
export const LINES: Line[] = [
  {id: 1, text: 'ভাইয়েরা আমার, বোনেরা আমার!', start: 0.0, end: 2.8},
  {id: 2, text: 'ছেলের দাড়ি-গোঁফ গজিয়ে গেছে,', start: 2.8, end: 6.0},
  {id: 3, text: 'তবুও বাবা বলেন, আগে চাকরি হোক!', start: 6.0, end: 9.2},
  {id: 4, text: 'আরে ভাই, চাকরি কি গাছে ধরে?', start: 9.2, end: 12.4},
  {id: 5, text: 'মেয়ে বড় হলে মায়ের ঘুম হারাম!', start: 12.4, end: 15.6},
  {id: 6, text: 'দেরি করলে পাত্র-পাত্রী ফুরিয়ে যাবে!', start: 15.6, end: 18.8},
  {id: 7, text: 'বিয়ে দিন, ঘর আলো হয়ে যাবে!', start: 18.8, end: 22.0},
  {id: 8, text: 'তাই বলি, বিয়ে দেন!', start: 22.0, end: 24.2},
];

export type Shot = {id: string; name: string; start: number; end: number};
export const SHOTS: Shot[] = [
  {id: '1', name: 'ওয়াজ মঞ্চ (ওয়াইড) – হুজুর দুই হাত তুলে ডাকছেন', start: 0.0, end: 2.8},
  {id: '2a', name: 'যুবক ক্লোজ-আপ – দাড়িতে হাত, লজ্জায় লাল', start: 2.8, end: 4.4},
  {id: '2b', name: 'শ্রোতারা হেসে লুটোপুটি', start: 4.4, end: 6.0},
  {id: '3a', name: 'বাবা-মা ভাবছেন – চাকরির চিন্তা', start: 6.0, end: 7.6},
  {id: '3b', name: 'টাকা-সময়ের হিসাব, বাবা মাথা নাড়ছেন', start: 7.6, end: 9.2},
  {id: '4a', name: 'হুজুর ক্লোজ-আপ – "আরে ভাই!" অবাক', start: 9.2, end: 10.8},
  {id: '4b', name: 'গাছ ঝাঁকাচ্ছে যুবক – নারকেল পড়ে ঠকাস!', start: 10.8, end: 12.4},
  {id: '5a', name: 'রাতে মা বিছানায় জেগে – ঘুম নেই', start: 12.4, end: 14.0},
  {id: '5b', name: 'মেয়ে লজ্জায় মুখ ঢাকছে', start: 14.0, end: 15.6},
  {id: '6a', name: '"স্টক শেষ" তাক – হুজুরের নাটকীয় আতঙ্ক', start: 15.6, end: 17.2},
  {id: '6b', name: 'বিয়ের সাজ – গেট, ফুল, আলো, বিরিয়ানির ডেগ', start: 17.2, end: 18.8},
  {id: '7a', name: 'বর-কনে, ভালোবাসার হার্ট', start: 18.8, end: 20.4},
  {id: '7b', name: 'পরিবারের আনন্দ-নাচ, ফুলের পাপড়ি', start: 20.4, end: 22.0},
  {id: '8', name: 'হুজুরের অট্টহাসি + "বিয়ে দেন!" পাঞ্চলাইন', start: 22.0, end: 24.2},
  {id: 'END', name: 'এন্ড কার্ড – হৃদয়ে ইসলাম + Follow', start: 24.2, end: 27.0},
];

const glen = (s: string) => Array.from(s.replace(/[,!?।\-]/g, '')).length || 1;

export type Word = {text: string; start: number; end: number; line: number};

// word timings: proportional to character count, 6% lead-in / 4% tail pad
export const WORDS: Word[] = LINES.flatMap((l) => {
  const parts = l.text.split(' ');
  const total = parts.reduce((a, p) => a + glen(p) + 1.2, 0);
  const span = (l.end - l.start) * 0.92;
  let cur = l.start + (l.end - l.start) * 0.03;
  return parts.map((p) => {
    const d = ((glen(p) + 1.2) / total) * span;
    const w = {text: p, start: cur, end: cur + d, line: l.id};
    cur += d;
    return w;
  });
});
