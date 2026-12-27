// The buoy course: is every leg deep and clear, and can she get through it under power and under sail?
import fs from'fs';import zlib from'zlib';import{makeSim,KN}from'../site/sim.js';import{makeBay,makeTown}from'../site/bay.js';import{makeCourse,clock}from'../site/course.js';
const S=new URL('../site/',import.meta.url),rd=f=>{const b=zlib.gunzipSync(fs.readFileSync(new URL(f,S)));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);v||bad++};
const bay=makeBay(rd('map.bin')),t=makeTown(rd('town.bin'));bay.addLines(t.lines);bay.addBoats(t.harbor.boats);const D=JSON.parse(fs.readFileSync(new URL('seafolk.json',S)));
const c=makeCourse(bay);c.gates.forEach((g,i)=>{let d=99,b=1e9;for(let k=0;k<=g.len;k+=5)for(const e of[-8,0,8]){const x=g.from[0]+(g.x-g.from[0])*k/g.len-g.d[1]*e,z=g.from[1]+(g.z-g.from[1])*k/g.len+g.d[0]*e;d=Math.min(d,-bay.floor(x,z));for(const q of[...bay.boats,...bay.buoys])b=Math.min(b,Math.hypot(q.x-x,q.z-z))}
 const y=Math.min(...g.buoys.map(q=>-bay.floor(...q)));ok(`gate ${i+1}: leg ${g.len.toFixed(0)} m, least depth ${d.toFixed(1)} m, nearest boat or mark ${b.toFixed(0)} m, buoys in ${y.toFixed(1)} m`,d>2.9&&b>12&&y>1.5)});
for(const[n,mode,kn,from]of[['under power','motor',5,225],['under sail, 12 knots from the southwest','sail',12,225],['under sail, 12 knots from the west','sail',12,270]]){
 const s=makeSim(D),q=makeCourse(bay);Object.assign(s,{mode,kn,from,floor:bay.floor,solids:bay.solids,tide:1,throttle:.85,auto:true,helm:'steady'});[s.x,s.z]=q.gates[0].from;s.psi=s.want=310;s.u=1;s.twd=from;let e='',miss=0,T=0;
 while(e!=='done'&&T<5400){const a=q.aim(s);if(mode==='motor'||Math.abs(((s.psi+a.b-from+540)%360+360)%360-180)>48)s.want=s.psi+a.b;s.run(.5);T+=.5;e=q.step(s.x,s.z,s.t);if(e==='missed')miss++}
 ok(`${n}: ${q.done?clock(q.done):'not done, reached gate '+(q.next+1)}, ${miss} missed, ${(s.u/KN).toFixed(1)} kn at the end`,q.done&&(!miss||from===270))}
console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)
