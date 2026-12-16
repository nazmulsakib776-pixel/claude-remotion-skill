// usage: node stills.mjs outdir sec sec sec ...  -> PNG stills at those seconds (30fps)
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const [out, ...secs] = process.argv.slice(2);
const bundled = await bundle({entryPoint: path.resolve('src/index.ts')});
const browserExecutable = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
const comp = await selectComposition({serveUrl: bundled, id: 'Ep10', browserExecutable});
for (const s of secs) {
  await renderStill({composition: comp, serveUrl: bundled, output: `${out}/s${s}.png`, frame: Math.min(comp.durationInFrames - 1, Math.round(parseFloat(s) * 30)), browserExecutable});
}
