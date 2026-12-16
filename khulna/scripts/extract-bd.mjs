// Extract Bangladesh outline from Natural Earth (world-atlas, public domain) to a small JSON.
import fs from 'fs'; import {feature} from 'topojson-client';
const t=JSON.parse(fs.readFileSync('node_modules/world-atlas/countries-10m.json','utf8'));
const f=feature(t,t.objects.countries).features.find(x=>x.properties.name==='Bangladesh');
const round=c=>Array.isArray(c[0])?c.map(round):[+c[0].toFixed(3),+c[1].toFixed(3)];
fs.writeFileSync('src/bd.json',JSON.stringify({type:'Feature',geometry:{type:f.geometry.type,coordinates:round(f.geometry.coordinates)}}));
console.log(f.geometry.type, fs.statSync('src/bd.json').size);
