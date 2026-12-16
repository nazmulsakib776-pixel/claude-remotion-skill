// Copies the fontsource woff2 files we use into public/fonts and emits src/fontsCss.ts
import fs from 'fs';
const specs=[['noto-sans-bengali',[400,600]],['noto-serif-bengali',[400,700]]];
let out="import {staticFile} from 'remotion';\nexport const fontsCss = () => `\n";
for(const [fam,ws] of specs) for(const w of ws){
  let css=fs.readFileSync(`node_modules/@fontsource/${fam}/${w}.css`,'utf8');
  css=css.replace(/src:\s*url\(\.\/files\/([^)]+\.woff2)\)\s*format\('woff2'\),\s*url\([^)]+\)\s*format\('woff'\);/g,(m,f)=>{
    fs.copyFileSync(`node_modules/@fontsource/${fam}/files/${f}`,`public/fonts/${f}`);
    return `src: url(\${staticFile('fonts/${f}')}) format('woff2');`;});
  css=css.replace(/\/\*[^*]*\*\//g,'');
  out+=css+"\n";
}
out+="`;\n";
fs.writeFileSync('src/fontsCss.ts',out);
