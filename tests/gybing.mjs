// running and by the lee: the sails stay full until they go across. usage: node tests/gybing.mjs [say]
import fs from'fs';import{makeSim,D2,KN}from'../site/sim.js';
const D=JSON.parse(fs.readFileSync(new URL('../site/seafolk.json',import.meta.url)));let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++},B=['main','main_staysail','inner_staysail'];
const mk=o=>{const s=makeSim(D);Object.assign(s,{mode:'sail',kn:12,gusty:0,from:180,trim:true,crewReef:false,auto:true,psi:0,want:0,u:2.5,...o});return s};
// hold a heading by hand, turning rate degrees a second, and watch
const go=(crew,rate,kn,gusty=0)=>{const s=mk({kn,gusty,want:20,psi:20});s.run(90);s.auto=false;s.trim=crew;let least=1,t=0,at={},cross={},v0=s.u;const s0={};for(const k of B)s0[k]=Math.sign(s.sails[k].b);let h=s.psi;
 for(let i=0;i<120*110;i++){t=i/120;h=20-rate*t;if(h<-50)h=-50;const w=((h-s.psi+540)%360)-180;s.wheel=Math.max(-300,Math.min(300,w*25-s.r/D2*40));s.step(1/120);
  for(const k of B){const q=s.sails[k];if(!cross[k]){least=Math.min(least,q.fill);if(Math.sign(q.b)!==s0[k])cross[k]=[t,q.lee,q.fill]}if(Math.abs(q.b)>.6&&!at[k]&&cross[k])at[k]=t-cross[k][0]}
  if(process.argv[2]&&i%360===0)console.log(t|0,'awa',s.awa.toFixed(0),'kn',(s.u/KN).toFixed(1),'heel',(s.phi/D2).toFixed(0),B.map(k=>{const q=s.sails[k];return`${(q.b/D2).toFixed(0)}° fill ${q.fill.toFixed(2)} side ${q.side.toFixed(1)} lee ${(q.lee||0).toFixed(0)}`}).join(' | '))}
 return{least,cross,at,s,ev:s.booms}};
for(const[n,crew]of[['the crew trims',true],['sheets left alone',false]])for(const kn of[8,14,20]){const r=go(crew,1,kn,1);ok(`${n}, ${kn} kn, she is steered slowly through a gybe: ${B.map(k=>r.cross[k]?`over at ${r.cross[k][0].toFixed(0)} s, ${r.cross[k][1]?.toFixed(0)}° by the lee, out again in ${r.at[k]?.toFixed(1)}`:'never').join('; ')}; least full before ${r.least.toFixed(2)}`,B.every(k=>r.cross[k])&&r.least>.95&&!r.s.broken);const e=r.ev.filter(e=>e.k==='main'),z=e.find(e=>e.end);ok(`  heard: the main goes over${z?`, brought up from ${z.v.toFixed(1)} m/s at its end`:''}`,e.length&&z)}
// dead downwind by hand, nobody touches anything: nothing gybes and nothing flogs
for(const h of[0,-6]){const s=mk({want:15,psi:15});s.run(60);s.auto=false;const b0=B.map(k=>Math.sign(s.sails[k].b));let f=1,m=99;for(let i=0;i<120*90;i++){s.psi+=(h-(((s.psi+540)%360)-180))*.004;s.r*=.99;s.step(1/120);for(const k of B){f=Math.min(f,s.sails[k].fill);if(i>1200&&k==='main')m=Math.min(m,Math.abs(s.sails[k].b)/D2)}}ok(`steered by hand ${h?-h+' degrees by the lee':'dead downwind'}: the main stays out at ${m.toFixed(0)}° or more, least full ${f.toFixed(2)}`,f>.95&&m>40&&Math.sign(s.sails.main.b)===b0[0])}
console.log(bad?'problems':'all good');process.exit(bad?1:0);
