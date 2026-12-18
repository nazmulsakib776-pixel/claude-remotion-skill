import {FPS} from './theme';
// One scene per line. start/dur in seconds. Voice is added later by the owner.
export type Line = {id:string; scene:string; text:string; start:number; dur:number};
const raw: [string,string,string,number][] = [
 ['L01','title',   'মায়ের পায়ের নিচে জান্নাত!', 6.0],
 ['L02','village', 'এক গ্রামে ছিল এক তরুণ, চোখে তার বড় হওয়ার স্বপ্ন।', 5.5],
 ['L03','road',    'একদিন সে বেরিয়ে পড়ল দূর শহরের পথে, সফল হওয়ার আশায়।', 6.0],
 ['L04','door',    'দরজায় দাঁড়িয়ে ছিলেন তার বৃদ্ধ মা, চোখ ভেজা।', 5.0],
 ['L05','farewell','মা বললেন, “আল্লাহ তোমার হেফাজত করুন, বাবা।”', 6.5],
 ['L06','city',    'শহরের ব্যস্ততায় দিন-রাত কেটে যেত দ্রুত।', 5.0],
 ['L07','phone',   'হঠাৎ এক রাতে এল খবর—মা অসুস্থ।', 5.0],
 ['L08','rush',    'সব ফেলে সে ছুটল মায়ের কাছে।', 5.0],
 ['L09','home',    'ঘরে ফিরে দেখল, মা বিছানায় শুয়ে আছেন।', 5.5],
 ['L10','medicine','সে মায়ের হাতে ওষুধ তুলে দিল, পাশে বসে রইল মমতায়।', 6.5],
 ['L11','water',   'গভীর রাতে মা পানি চাইলেন—ঘুম ভুলে সে পানি এনে দিল।', 6.5],
 ['L12','dua',     'মা দুই হাত তুলে দোয়া করলেন—“আল্লাহ, আমার ছেলেকে বরকত দাও।”', 6.5],
 ['L13','blessing','সেই দোয়ায় তার জীবনে নেমে এল রহমত আর বরকত।', 6.0],
 ['L14','hadith',  'রাসূলুল্লাহ (সা.) বলেছেন—মায়ের খেদমতে লেগে থাকো, কারণ জান্নাত তাঁর পায়ের কাছেই।', 7.5],
 ['L15','endcard', 'হৃদয়ে ইসলাম—ফলো করুন, সাথে থাকুন।', 7.5],
];
let t = 0;
export const LINES: Line[] = raw.map(([id,scene,text,dur])=>{ const l={id,scene,text,start:t,dur}; t+=dur; return l; });
export const TOTAL_S = t;
export const TOTAL_F = Math.round(t*FPS);

// ---- word-by-word timing (weights by grapheme length; voice-over will be recorded to this) ----
export type Word = {w:string; s:number; e:number};
export type Chunk = {words:Word[]; s:number; e:number};
const LEAD = 0.45, TAIL = 0.45;
export const wordsOf = (l:Line):Word[] => {
  const ws = l.text.split(/\s+/).filter(Boolean);
  const wt = ws.map(w=>Array.from(w).length+2.2);
  const sum = wt.reduce((a,b)=>a+b,0); const span = l.dur-LEAD-TAIL; let cur = l.start+LEAD;
  return ws.map((w,i)=>{ const d=span*wt[i]/sum; const o={w,s:cur,e:cur+d}; cur+=d; return o; });
};
// group into one-line chunks (<= ~21 glyphs) so the subtitle is always ONE line
export const chunksOf = (l:Line, maxGlyphs=21):Chunk[] => {
  const out:Chunk[]=[]; let cur:Word[]=[]; let n=0;
  for(const w of wordsOf(l)){ const g=Array.from(w.w).length; if(cur.length && n+g+1>maxGlyphs){ out.push({words:cur,s:cur[0].s,e:cur[cur.length-1].e}); cur=[]; n=0; } cur.push(w); n+=g+1; }
  if(cur.length) out.push({words:cur,s:cur[0].s,e:cur[cur.length-1].e});
  // chunks hold until the next chunk starts; first chunk starts a bit early; last holds to line end
  out.forEach((c,i)=>{ c.s = i===0? l.start+0.15 : out[i-1].e; c.e = i===out.length-1? l.start+l.dur-0.1 : out[i+1].words[0].s; });
  return out;
};
export const ALL_CHUNKS = LINES.flatMap(l=>chunksOf(l));
