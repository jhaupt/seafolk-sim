// Ships on the Sound: deep water all the way, clear of the marks, never put down on top of her, and they warn before they run her down. node tests/ships.mjs
import fs from 'fs';import{gunzipSync}from'zlib';import{makeBay}from'../site/bay.js';import{makeTraffic}from'../site/traffic.js';
let b=fs.readFileSync(new URL('../site/map.bin',import.meta.url));if(b[0]===31)b=gunzipSync(b);const bay=makeBay(b.buffer.slice(b.byteOffset,b.byteOffset+b.length));let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);v||bad++};
const N0=Date.UTC(2026,6,20,4,0,0),her=(x,z,psi=0,v=0)=>({x,z,psi,ug:v,vg:0,from:225,kn:12,t:0});
{const T=makeTraffic({bay});T.season(1);const s=her(0,0);let least=99,jump=0,seen=0,n=0,lay=0,mark=1e9;const P=new Map();
 for(let i=0;i<86400;i+=5){T.update(s,5,N0+i*1e3,'a',1);let close=0;for(const o of T.ships.L){if(o.away){P.delete(o.id);continue}if(![o.x,o.z,o.ux,o.uz].every(Number.isFinite))throw Error(o.kind);const q=P.get(o.id);if(q&&Math.hypot(o.x-q[0],o.z-q[1])>60&&Math.abs(o.x-q[0])<9e4){jump++;if(process.argv[2])console.log(o.kind,o.id,i,q,o.x|0,o.z|0,o.late)}P.set(o.id,[o.x,o.z]);if(o.anchored)lay++;
   if(i%60===0)for(const e of[-1,0,1])for(const g of[-1,1]){const x=o.x+o.ux*o.l*e-o.uz*o.w*g,z=o.z+o.uz*o.l*e+o.ux*o.w*g;if(bay.inside(x,z))least=Math.min(least,-bay.floor(x,z))}
   if(i%60===0)for(const m of bay.marks)if(Math.hypot(m.x-o.x,m.z-o.z)<o.l+60)mark=0;
   if(Math.hypot(o.x-s.x,o.z-9000)<14000)close=1}if(i%60===0){n++;seen+=close}}
 ok(`a day of ships: least water ${least.toFixed(1)} m, ${jump} jumps, the tanker at anchor ${(lay/172.8).toFixed(0)}% of the day, one within 14 km of the middle of her way ${(seen/n*100).toFixed(0)}% of the time`,least>11&&!jump&&lay>5000&&seen/n>.5&&mark>0)}
// put down in the way of every one of them, all day long
{let hit=0,n=0;const T=makeTraffic({bay});T.season(1);for(let i=0;i<600;i++){const o=T.ships.L[i%T.ships.L.length],s=her(o.x+o.ux*300||0,o.z+o.uz*300||9000,i*77%360);for(let k=0;k<100;k++){s.t+=1;T.update(s,1,N0+i*140e3+k*1e3,'b',1);const a=s.psi*Math.PI/180;if(T.ships.struck({x:s.x,z:s.z,ux:-Math.sin(a),uz:Math.cos(a)})){hit++;if(process.argv[2])console.log(i,k,o.kind,T.ships.struck({x:s.x,z:s.z,ux:0,uz:1})?.kind)}}n++}
 ok(`${n} times put down ahead of a ship: run down within 100 s ${hit} times`,!hit)}
// she lies still in the lane: horns first, then the bow
{const T=makeTraffic({bay});T.season(1);const s=her(0,9000);T.update(s,1,N0,'c',1);const o=T.ships.L.find(o=>!o.away&&o.v!==undefined&&o.kind==='freighter'&&Math.abs(o.x)<40000);T.update(s,1,N0+1e3,'c',1);const p=T.ships.place(o,(0+400)-o.late);s.x=p[0];s.z=p[1];let horn=0,hit=0;for(let i=2;i<1500&&!hit;i++){s.t+=1;T.update(s,1,N0+i*1e3,'c',1);if(o.horn&&!horn)horn=i;o.horn=0;if(T.ships.struck({x:s.x,z:s.z,ux:0,uz:1}))hit=i}
 ok(`lying still in the lane: five blasts ${hit-horn} s before the ship is there`,horn&&hit&&hit-horn>40)}
console.log(bad?'problems':'all good');process.exit(bad?1:0);
