// Works out the light of her lamps ahead of time, so a headset does not have to. Run it after boat-vr.bin, the lamps in seafolk.json, or site/lamps.js
// has changed: node tools/bake_lamps.mjs. Until then the page works it out itself, which takes about a minute on a laptop and longer on a Quest.
import fs from'fs';import zlib from'zlib';import{light,lampKey}from'../site/lamps.js';
const at=f=>new URL('../site/'+f,import.meta.url),raw=fs.readFileSync(at('boat-vr.bin')),b=zlib.gunzipSync(raw),n=b.readUInt32LE(4),H=JSON.parse(b.subarray(8,8+n)),buf=b.buffer.slice(b.byteOffset+8+n,b.byteOffset+b.length),lamps=JSON.parse(fs.readFileSync(at('seafolk.json'))).lamps;
const t0=Date.now(),all=[...H.chunks,...Object.values(H.doors).flatMap(d=>d.meshes),...Object.values(H.movers).flatMap(d=>d.meshes)],r=light(H.chunks,all,buf,H.s,H.lo,lamps);
const L=r.out.map(q=>q.length/6),t=L.reduce((a,c)=>a+c,0),A=Array.from({length:6},()=>new Uint8Array(t));let o=0;for(const q of r.out)for(let i=0;i<q.length;i+=6){for(let c=0;c<6;c++)A[c][o]=q[i+c];o++}
// boat: the size of the file it was made from, key: from which lamps, so that the page can tell when it is out of date
const h=Buffer.from(JSON.stringify({boat:raw.length,key:lampKey(lamps),at:r.at,n:L}));const s=Buffer.alloc(4);s.writeUInt32LE(h.length);fs.writeFileSync(at('lamps.bin'),zlib.gzipSync(Buffer.concat([s,h,...A]),{level:9}));
console.log(r.at.length,'cabin lamps,',r.sources,'sources with what they light,',t,'corners,',r.corners,'different ones,',fs.statSync(at('lamps.bin')).size,'bytes,',((Date.now()-t0)/1e3).toFixed(0),'s');
