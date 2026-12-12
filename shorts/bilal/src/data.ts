export const chunks = [
  {a: 0.0, b: 12.45, text: 'মক্কার গরম বালির শহরে এক ছোট্ট ছেলে ছিল — নাম তার বিলাল। সে ছিল গরিব, তার কোনো ক্ষমতা ছিল না। কিন্তু তার মন ছিল আল্লাহর ভালোবাসায় ভরা।'},
  {a: 12.9, b: 27.07, text: 'যখন সে জানল, আল্লাহ এক, তখন তার বুকটা আলোয় ভরে গেল। কিন্তু মক্কার বড় বড় নেতারা তা পছন্দ করল না। তারা বিলালকে অনেক কষ্ট দিল।'},
  {a: 27.52, b: 56.45, text: 'রোদের তাপে, পাথরের ভারে, বিলাল শুধু একটা কথাই বলত — আহাদ, আহাদ! আল্লাহ এক, আল্লাহ এক! তার চোখে পানি ছিল, কিন্তু মুখে ছিল আল্লাহর নাম। সে একটুও পিছিয়ে যায়নি।'},
  {a: 56.9, b: 67.11, text: 'আল্লাহ তার ধৈর্য দেখলেন। একজন ভালো মানুষ এসে তাকে মুক্ত করে দিলেন। তারপর বিলাল গেলেন মদিনায়, নবীজি সাল্লাল্লাহু আলাইহি ওয়া সাল্লামের কাছে।'},
  {a: 67.56, b: 80.9, text: 'একদিন মসজিদে নামাজের জন্য ডাক দেওয়ার দরকার হলো। কে দেবে সেই ডাক? সবার চোখ গেল বিলালের দিকে। কারণ তার কণ্ঠ ছিল সবচেয়ে সুন্দর।'},
  {a: 81.35, b: 99.96, text: 'মদিনার আকাশে প্রথমবার ভেসে উঠল আজানের সুর — আল্লাহু আকবার, আল্লাহু আকবার! মুসল্লিরা ছুটে এল মসজিদে। ছোট্ট বিলাল হলেন ইসলামের প্রথম মুয়াজ্জিন।'},
  {a: 100.41, b: 112.38, text: 'যে ছেলেকে একদিন সবাই কষ্ট দিত, আল্লাহ তাকেই দিলেন সবচেয়ে বড় সম্মান। ধৈর্য ধরলে আল্লাহ সম্মান দেন — বিলালের গল্প আমাদের তাই শেখায়।'},
];
export type Tok = {raw: string; w: string; s: number; e: number; ci: number; i: number};
export const clean = (s: string) => s.replace(/[,।!?—]/g, '');
export const toks: Tok[] = [];
chunks.forEach((c, ci) => {
  const ws = c.text.split(/\s+/).filter((x) => x && x !== '—');
  const d = (c.b - c.a) / ws.length;
  ws.forEach((raw, i) => toks.push({raw, w: clean(raw), s: c.a + i * d, e: c.a + (i + 1) * d, ci, i}));
});
/** start time of the nth occurrence of word w (optionally only inside chunk ci) */
export const tw = (w: string, nth = 0, ci?: number) => {
  const m = toks.filter((t) => t.w === w && (ci === undefined || t.ci === ci));
  if (!m[nth]) throw new Error('word not found ' + w);
  return m[nth].s;
};
export type Page = {toks: Tok[]; start: number; end: number};
export const pages: Page[] = [];
{
  let cur: Tok[] = [];
  const flush = () => { if (cur.length) { pages.push({toks: cur, start: cur[0].s, end: 0}); cur = []; } };
  toks.forEach((t, k) => {
    cur.push(t);
    const next = toks[k + 1];
    const endPunct = /[।!?]$/.test(t.raw);
    const comma = /,$/.test(t.raw) && cur.length >= 2;
    if (cur.length >= 3 || endPunct || comma || !next || next.ci !== t.ci) flush();
  });
  pages.forEach((p, k) => {
    const nx = pages[k + 1];
    const last = p.toks[p.toks.length - 1];
    p.end = nx && nx.toks[0].ci === last.ci ? nx.start : chunks[last.ci].b + 0.35;
  });
}
