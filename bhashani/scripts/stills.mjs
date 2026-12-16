// usage: node scripts/stills.mjs out/stills 300 900 ...   (frame numbers) -> PNGs
import {bundle} from '@remotion/bundler'; import {renderStill, selectComposition} from '@remotion/renderer'; import path from 'path'; import fs from 'fs';
const [dir,...fr]=process.argv.slice(2); fs.mkdirSync(dir,{recursive:true});
const serveUrl=await bundle({entryPoint:path.resolve('src/index.ts'),publicDir:path.resolve('public')});
const comp=await selectComposition({serveUrl,id:'Bhashani'});
for(const f of fr){ await renderStill({composition:comp,serveUrl,frame:+f,output:`${dir}/f${String(f).padStart(5,'0')}.png`,logLevel:'error'}); console.log('frame',f); }
