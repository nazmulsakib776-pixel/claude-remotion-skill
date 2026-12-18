// Records which photos exist (missing ones fall back to typography/maps) -> src/photo-manifest.json
import fs from 'fs';
const ks=fs.readdirSync('public/photos').filter(f=>f.endsWith('.jpg')).map(f=>f.replace('.jpg',''));
fs.writeFileSync('src/photo-manifest.json',JSON.stringify(ks)); console.log(ks);
