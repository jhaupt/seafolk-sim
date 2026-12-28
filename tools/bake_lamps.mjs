// Works out the light of the cabin lamps ahead of time, so a headset does not have to. Run it after boat-vr.bin, or LAMPS or FLOODS in site/lamps.js
// has changed: node tools/bake_lamps.mjs. Until then the page works it out itself, which takes 10 seconds on a laptop and longer on a Quest.
import fs from'fs';import zlib from'zlib';import{light}from'../site/lamps.js';
const at=f=>new URL('../site/'+f,import.meta.url),raw=fs.readFileSync(at('boat-vr.bin')),b=zlib.gunzipSync(raw),n=b.readUInt32LE(4),H=JSON.parse(b.subarray(8,8+n)),buf=b.buffer.slice(b.byteOffset+8+n,b.byteOffset+b.length);
const all=[...H.chunks,...Object.values(H.doors).flatMap(d=>d.meshes),...Object.values(H.movers).flatMap(d=>d.meshes)],r=light(H.chunks,all,buf,H.s,H.lo);
const L=r.out.map(q=>q.length/3),t=L.reduce((a,c)=>a+c,0),A=new Uint8Array(t),B=new Uint8Array(t),C=new Uint8Array(t);let o=0;for(const q of r.out)for(let i=0;i<q.length;i+=3){A[o]=q[i];B[o]=q[i+1];C[o++]=q[i+2]}
// boat: the size of the file it was made from, so that the page can tell when it is out of date
const h=Buffer.from(JSON.stringify({boat:raw.length,at:r.at,n:L}));const s=Buffer.alloc(4);s.writeUInt32LE(h.length);fs.writeFileSync(at('lamps.bin'),zlib.gzipSync(Buffer.concat([s,h,A,B,C]),{level:9}));
for(const q of r.at)console.log(q.name.padEnd(24),q.y.toFixed(2));console.log(t,'corners,',fs.statSync(at('lamps.bin')).size,'bytes');
