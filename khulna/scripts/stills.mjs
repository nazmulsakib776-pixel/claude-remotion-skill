// usage: node scripts/stills.mjs outdir f1 f2 ...   (renders PNG stills of given frames after one bundle)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path'; import fs from 'fs';
const [outDir, ...frames] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const serveUrl = await bundle({entryPoint: path.resolve('src/index.ts'), publicDir: path.resolve('public')});
const comp = await selectComposition({serveUrl, id: 'Khulna'});
console.log('total frames', comp.durationInFrames);
for (const fr of frames) {
  await renderStill({composition: comp, serveUrl, frame: +fr, output: path.join(outDir, `f${String(fr).padStart(5, '0')}.png`), imageFormat: 'png'});
}
console.log('done');
