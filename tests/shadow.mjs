// sails in each other's wind, and booms with the right life in them. usage: node tests/shadow.mjs
import fs from'fs';import{makeSim,D2,KN}from'../site/sim.js';
const D=JSON.parse(fs.readFileSync(new URL('../site/seafolk.json',import.meta.url)));let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
// share of the wind that reaches each sail, a degrees off the true wind in 12 knots, with some sails down
const air=(a,down=[])=>{const s=makeSim(D);Object.assign(s,{mode:'sail',kn:12,gusty:0,from:0,psi:360-a,want:360-a,trim:true,crewReef:false,auto:true,u:3});for(const k of down)s.sails[k].set=s.sails[k].want=0;s.run(120);const o={};for(let i=0;i<2400;i++){s.step(1/120);for(const q of Object.values(s.sails))o[q.k]=(o[q.k]||0)+q.air/2400}return o},say=o=>Object.entries(o).map(([k,v])=>k+' '+v.toFixed(2)).join(', '),low=(o,...K)=>Math.min(...(K.length?K:Object.keys(o)).map(k=>o[k]));
for(const a of[45,90]){const o=air(a);ok(`${a} degrees off the wind nothing is shadowed: least ${low(o).toFixed(2)}`,low(o)>.97)}
{const o=air(165),d=air(165,['main']),e=air(165,['main','main_staysail','inner_staysail','top_foresail']);ok('nearly downwind the main shadows the main staysail: '+say(o),o.main>.99&&o.main_staysail<.85);ok('not when it is down: '+say(d),d.main_staysail>.98);ok('with only the two headsails up, only they shadow each other: '+say(e),e.main===1||e.main>.99)}
{const all=['main','main_staysail','inner_staysail','top_foresail','jib'],o=air(175,all);ok('a sail alone has all of the wind: '+o.outer_jib.toFixed(3),o.outer_jib>.999)}
// sheets let go across the wind: seconds to swing one radian out
for(const[kn,lo,hi]of[[8,1.2,2.4],[14,.7,1.4]]){const s=makeSim(D);Object.assign(s,{mode:'sail',kn,gusty:0,from:90,trim:false,auto:false,psi:180,u:0});for(const q of Object.values(s.sails)){q.set=q.want=1;q.b=.1;q.len=q.len.map(()=>30)}let t=0;for(let i=0;i<2400&&!t;i++){s.psi=180;s.r=s.u=s.v=0;s.step(1/120);if(Math.abs(s.sails.main.b)>1)t=i/120}ok(`the main swings out by itself in ${t.toFixed(1)} s in ${kn} knots`,t>lo&&t<hi)}
console.log(bad?'problems':'all good');process.exit(bad?1:0);
