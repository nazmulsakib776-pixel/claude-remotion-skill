import fs from 'fs';
const src = fs.readFileSync('src/data.ts','utf8');
for (const blk of src.split("{id: '").slice(1)) {
  const id = blk.slice(0, blk.indexOf("'"));
  const sum = [...blk.matchAll(/\{type: '(\w+)', dur: (\d+)/g)].reduce((a, m) => a + +m[2], 0)
    + [...blk.matchAll(/title\('[^']*', d\([^)]*\), \[[^\]]*\](?:, [\d.]+)?(?:, (\d+))?\)/g)].reduce((a, m) => a + (m[1] ? +m[1] : 8), 0);
  console.log(id, sum);
}
