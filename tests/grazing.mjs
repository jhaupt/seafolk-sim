// what counts in a crash is the closing speed: along docks, past piles and corners, beside moving ships and rocks. usage: node tests/grazing.mjs
import fs from'fs';import zlib from'zlib';import{makeSim,D2,KN,limit}from'../site/sim.js';import{makeBay,makeTown}from'../site/bay.js';
const D=JSON.parse(fs.readFileSync(new URL('../site/seafolk.json',import.meta.url)));let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
// psi 0: forward is +z, port is +x. Things to hit lie to port
const run=(L,o={},T=20)=>{const s=makeSim(D);for(const q of Object.values(s.sails)){q.want=0;q.set=0}Object.assign(s,{mode:'motor',kn:0,gusty:0,trim:false,auto:false,psi:0,u:4*KN,throttle:.55,fetch:400,solids:()=>L,fend:{port:!!o.f,stbd:!!o.f}},o);let m=0,over=0;for(let i=0;i<T*120;i++){for(const q of L)if(q.v){const d=(q.back?-1:1)*q.v/120;q.x+=q.ux*d;q.z+=q.uz*d}s.step(1/120);for(const h of s.hits.splice(0)){m=Math.max(m,h.v);if(h.v>limit(h,0))over=1}}return{v:m/KN,over,s}},
 W=2.79,box=(x,z,l,w,k={})=>({x,z,ux:0,uz:1,l,w,k:0,...k}),pile=(x,z)=>({x,z,r:.15,k:5}),say=r=>`${r.v.toFixed(2)} kn${r.over?', game over':''}`;
const test=(n,want,L,o,T)=>{const r=run(L(),o,T);ok(`${n}: ${say(r)}`,r.over===want);return r};
for(const f of[0,1]){const e=f?.33:0,F=f?'fenders':'bare hull';
 test(`4 kn along a dock, touching, ${F}`,0,()=>[box(W+e+2-.02,20,60,2)],{f});
 test(`4 kn along a dock, 2 degrees into it, ${F}`,0,()=>[box(W+e+2+.1,40,60,2)],{f,psi:-2});
 test(`4 kn past the end of a dock that overlaps her by 5 cm, ${F}`,0,()=>[box(W+e+2-.05,45,30,2)],{f});
 test(`4 kn along a dock in ten pieces, ${F}`,0,()=>[...Array(10)].map((_,i)=>box(W+e+2-.03+(i%2)*.02,i*6-3,3,2)),{f});
 test(`4 kn past a row of piles, 5 cm in her way, ${F}`,0,()=>[...Array(12)].map((_,i)=>pile(W+e+.15-.05,14+i*3)),{f});
 test(`4 kn beside a ship that makes 12, touching, ${F}`,0,()=>[box(W+e+8-.02,-60,40,8,{v:12*KN,len:80,beam:16,ship:1})],{f});
 test(`4 kn into the end of a dock, ${F}`,1,()=>[box(0,45,30,2)],{f});
 test(`4 kn into a pile, bow on, ${F}`,1,()=>[pile(.05,16)],{f});
 test(`4 kn, 40 degrees into a dock, ${F}`,1,()=>[box(12,20,60,2)],{f,psi:-40})}
test('lying still, a ship comes at 6 kn',1,()=>[box(0,-60,40,8,{v:6*KN,len:80,ship:1})],{u:0,throttle:0},30);
test('4 kn into the stern of a ship that goes the same way at 3.8',0,()=>[box(0,40,25,8,{v:3.8*KN,len:50,ship:1})],{throttle:.5},8);
test('4 kn into the stern of a ferry that backs at 1',1,()=>[{...box(0,45,25,8,{v:KN,len:50,k:8}),uz:1,back:true}],{});
// a breakwater along her way, with a slope like the chart's
const wall=(x0,g)=>({floor:(x,z)=>Math.max(-8,1-Math.max(0,g(x,z)-x0)*1.8),rock:(x,z)=>g(x,z)<x0+5,solids:()=>[],tide:0});
{const r=run([],{...wall(-3,(x)=>-x),psi:-1});ok(`4 kn, brushing along a breakwater at 1 degree: ${say(r)}, ${r.s.ground>0||r.v>0?'touched':'missed'}`,!r.over&&r.v>0);const q=run([],wall(-20,(x,z)=>-z));ok(`4 kn, straight at a breakwater: ${say(q)}`,q.over)}
// Greenport's railroad dock, brushed at 4 knots from end to end on both sides, both ways: this used to end the game as a hit at 4.7 knots on the end of the dock (Justine, 29 December 2026)
{const rd=f=>{const b=zlib.gunzipSync(fs.readFileSync(new URL('../site/'+f,import.meta.url)));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)},b=makeBay(rd('map.bin'));b.addLines(makeTown(rd('town.bin')).lines);const G=b.starts.find(q=>/Greenport/.test(q[0])),q=b.solids(G[1],G[2],260).filter(q=>!q.r&&q.k===0&&!q.len).sort((x,y)=>y.l-x.l)[0];let m=0,n=0,g=0;
 for(const side of[-1,1])for(const dir of[-1,1])for(const f of[0,1])for(const off of[-.05,0,.05]){const ux=q.ux*dir,uz=q.uz*dir,nx=-q.uz*side,nz=q.ux*side,d=q.w+W+(f?.33:0)+off,a=q.l+14;const r=run([q],{f,x:q.x-ux*a+nx*d,z:q.z-uz*a+nz*d,psi:Math.atan2(-ux,uz)/D2},(2*q.l+30)/2.05);n++;m=Math.max(m,r.v);g+=r.over}
 ok(`Greenport, a dock ${(2*q.l).toFixed(0)} m long, ${n} grazes at 4 kn: ${m.toFixed(2)} kn into it at most, ${g} game over`,m<.6&&!g)}
console.log(bad?'problems':'all good');process.exit(bad?1:0);
