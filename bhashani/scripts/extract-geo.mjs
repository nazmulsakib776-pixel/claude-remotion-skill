// Natural Earth (world-atlas, public domain) outlines -> src/geo.json: Bangladesh at 10m, neighbours at 50m.
import fs from 'fs'; import {feature} from 'topojson-client';
const rd=f=>JSON.parse(fs.readFileSync(`node_modules/world-atlas/${f}`,'utf8'));
const round=c=>Array.isArray(c[0])?c.map(round):[+c[0].toFixed(3),+c[1].toFixed(3)];
const t10=rd('countries-10m.json'), t50=rd('countries-50m.json');
const get=(t,n)=>feature(t,t.objects.countries).features.find(x=>x.properties.name===n);
const mk=f=>({type:'Feature',geometry:{type:f.geometry.type,coordinates:round(f.geometry.coordinates)}});
const out={bd:mk(get(t10,'Bangladesh'))};
for(const n of ['India','Nepal','Bhutan','Myanmar','Pakistan','China']) out[n.toLowerCase()]=mk(get(t50,n));
fs.writeFileSync('src/geo.json',JSON.stringify(out));
console.log(fs.statSync('src/geo.json').size);
