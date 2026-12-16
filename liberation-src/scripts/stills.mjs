// usage: node scripts/stills.mjs <outdir> <id,id,...|all> [pos=0.55]
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import fs from 'fs';
import path from 'path';
const [outdir, ids = 'all', pos = '0.6'] = process.argv.slice(2);
fs.mkdirSync(outdir, {recursive: true});
const src = fs.readFileSync('src/data.ts', 'utf8');
const docs = {};
for (const blk of src.split("{id: '").slice(1)) {
  const id = blk.slice(0, blk.indexOf("'"));
  const durs = [...blk.matchAll(/\{type: '(\w+)', dur: (\d+)/g)].map((m) => ({i: m.index, d: +m[2]}));
  const t = [...blk.matchAll(/title\('[^']*', d\([^)]*\), \[[^\]]*\](?:, [\d.]+)?(?:, (\d+))?\)/g)].map((m) => ({i: m.index, d: m[1] ? +m[1] : 8}));
  docs[id] = [...durs, ...t].sort((a, b) => a.i - b.i).map((x) => x.d);
}
const entry = path.resolve('src/index.ts');
const serveUrl = await bundle({entryPoint: entry, publicDir: path.resolve('public')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
for (const id of ids === 'all' ? Object.keys(docs) : ids.split(',')) {
  const comp = await selectComposition({serveUrl, id: 'Documentary', inputProps: {id}, browserExecutable});
  let at = 0;
  for (let i = 0; i < docs[id].length; i++) {
    const d = docs[id][i];
    const frame = Math.min(comp.durationInFrames - 1, Math.round((at + d * +pos) * 30));
    await renderStill({composition: comp, serveUrl, output: path.join(outdir, `${id}-${String(i + 1).padStart(2, '0')}.jpg`), frame, inputProps: {id}, browserExecutable, imageFormat: 'jpeg', jpegQuality: 70, scale: 0.5});
    at += d;
  }
  console.log('done', id);
}
