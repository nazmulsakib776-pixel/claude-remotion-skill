// node scripts/stills.mjs <outdir> <comp> t1 t2 ...   (global seconds) — bundles once, renders stills
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'node:path'; import fs from 'node:fs';
const [outdir, comp, ...ts] = process.argv.slice(2);
fs.mkdirSync(outdir, {recursive: true});
const entry = path.resolve('src/index.ts');
const serveUrl = await bundle({entryPoint: entry});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const c = await selectComposition({serveUrl, id: comp, browserExecutable});
for (const t of ts) {
  const frame = Math.round(Number(t) * 30);
  await renderStill({composition: c, serveUrl, output: path.join(outdir, `f_${String(frame).padStart(5, '0')}.png`), frame, browserExecutable, chromiumOptions: {gl: 'swangle'}});
  console.log('still', t);
}
