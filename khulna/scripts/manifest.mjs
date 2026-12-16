import fs from 'fs';
const keys = fs.existsSync('public/photos') ? fs.readdirSync('public/photos').filter(f => f.endsWith('.jpg')).map(f => f.replace('.jpg', '')) : [];
fs.writeFileSync('src/photo-manifest.json', JSON.stringify(keys));
console.log('photos available:', keys.join(', ') || '(none)');
