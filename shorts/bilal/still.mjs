import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
const times = process.argv.slice(2).map(Number);
const browserExecutable='/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const serveUrl = await bundle({entryPoint: './src/index.ts', publicDir:'./public'});
const comp = await selectComposition({serveUrl, id:'Bilal', browserExecutable});
for (const s of times) {
  const t0=Date.now();
  await renderStill({composition: comp, serveUrl, frame: Math.round(s*30), output:`chk/f_${s}.png`, browserExecutable, imageFormat:'png', scale:0.5});
  console.log(s, Date.now()-t0,'ms');
}
