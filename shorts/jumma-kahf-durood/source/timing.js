const { chromium } = require('playwright'); const fs=require('fs');
(async()=>{const br=await chromium.launch({args:['--allow-file-access-from-files']});const p=await br.newPage();await p.goto('file://'+__dirname+'/reel.html');await p.evaluate(()=>window.ready);
const d=await p.evaluate(()=>({SC,LINES,CH:CHUNKS.map(c=>({scene:c.scene,t0:c.t0,t1:c.t1,words:c.words.map(w=>({w:w.w,t0:w.t0,t1:w.t1}))}))}));
const f=t=>{const ms=Math.round(t*1000);const m=Math.floor(ms/60000),s=Math.floor(ms%60000/1000);return `${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}.${String(ms%1000).padStart(3,'0')}`};
const names=['১ হুক','২ সূরা কাহফ','৩ প্রথম ১০ আয়াত','৪ দরুদ ১০ গুণ','৫ দরুদ পৌঁছে যায়','৬ আজই শুরু'];
let md='# Scene timing list (silent render, 60.0 s, 1080x1920, 30 fps)\n\nVoiceover should start at the "VO start" time of each scene and fit before "VO end".\n\n| # | Scene | Start | End | VO start | VO end | Line |\n|---|---|---|---|---|---|---|\n';
d.LINES.forEach((L,i)=>{const w=d.CH.filter(c=>c.scene===i).flatMap(c=>c.words);md+=`| ${i+1} | ${names[i]} | ${f(d.SC[i][0])} | ${f(d.SC[i][1])} | ${f(w[0].t0)} | ${f(w[w.length-1].t1)} | ${L.text}${L.ref?' ('+L.ref+')':''} |\n`});
md+=`| 7 | End card: Follow | ${f(54)} | ${f(60)} | - | - | (no voice; "Follow" button) |\n\n## Word-by-word timings\n`;
d.CH.forEach(c=>{md+=`\n**Scene ${c.scene+1}**: `+c.words.map(w=>`${w.w} [${f(w.t0)}]`).join('  ')+'\n'});
fs.writeFileSync('scene_timing.md',md);fs.writeFileSync('scene_timing.json',JSON.stringify(d,null,1));
const sf=t=>f(t).replace('.',',').replace(/^/,'00:');let srt='',n=1;d.CH.forEach(c=>{srt+=`${n++}\n${sf(c.t0)} --> ${sf(c.t1)}\n${c.words.map(w=>w.w).join(' ')}\n\n`});fs.writeFileSync('subtitles.srt',srt);
await br.close()})()
