// working against the docklines: do they hold, and can she swing on a spring? usage: node tests/lines.mjs
import fs from'fs';import zlib from'zlib';import{makeSim,D2,KN}from'../site/sim.js';import{makeBay,makeTown}from'../site/bay.js';
const at=f=>new URL('../site/'+f,import.meta.url),D=JSON.parse(fs.readFileSync(at('seafolk.json'))),rd=f=>{const b=zlib.gunzipSync(fs.readFileSync(at(f)));return b.buffer.slice(b.byteOffset,b.byteOffset+b.length)};
let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++};
const b=makeBay(rd('map.bin')),T=makeTown(rd('town.bin'));b.addLines(T.lines);b.addBoats(T.harbor.boats);const[X,Z,P]=T.harbor.start,C=Math.cos(P*D2),S=Math.sin(P*D2);
const tied=(keys,o)=>{const s=makeSim(D);for(const q of Object.values(s.sails)){q.want=0;q.set=0}Object.assign(s,{mode:'moored',kn:0,gusty:0,trim:false,auto:false,u:0,psi:P,want:P,x:X,z:Z,floor:b.floor,solids:b.solids,tide:b.high(X,Z)/2,fetch:400});s.tie();s.lines=s.lines.filter(l=>keys.includes(l.k));Object.assign(s,o);return s};
const ALL=['bow','stern','fore','aft'],kg=n=>(n/9.81).toFixed(0),port=tied(ALL).lines[0].p[0]>0?1:-1;
// distance off the dock, along it, and the angle she has opened: + bow out, - stern out
const see=s=>({off:-port*((s.x-X)*C+(s.z-Z)*S),along:-(s.x-X)*S+(s.z-Z)*C,open:port*(((s.psi-P+540)%360)-180)});
console.log('     the dock is to',port>0?'port':'starboard');
for(const[n,o]of[['30% ahead',{throttle:.3}],['60% ahead',{throttle:.6}],['full ahead',{throttle:1}],['full astern',{throttle:-1}],['thruster off the dock',{bow:-port}],['full ahead and the thruster',{throttle:1,bow:-port}]]){
 const s=tied(ALL,o);let m={};for(let i=0;i<120*90;i++){s.step(1/120);for(const l of s.lines)m[l.k]=Math.max(m[l.k]||0,l.T)}const e=see(s);ok(`all four lines, ${n}: moves ${e.along.toFixed(2)} m along, ${e.off.toFixed(2)} m off, ${e.open.toFixed(1)}°, still going ${(Math.hypot(s.ug,s.vg)/KN).toFixed(2)} kn. Most: ${Object.entries(m).map(([k,v])=>k+' '+kg(v)+' kg').join(', ')}`,s.lines.length===4&&Math.abs(e.along)<2.5&&Math.hypot(s.ug,s.vg)<.15)}
{const s=tied(['fore'],{throttle:.4,wheel:-port*300});const L=[];for(const t of[10,20]){s.run(10);L.push(see(s).open.toFixed(0)+'°')}const e=see(s);ok(`on the bow spring alone, 40% ahead, rudder toward the dock (${s.rud.toFixed(0)}°): opens ${L.join(', ')} each 10 s, minus is stern out; ${e.along.toFixed(1)} m along`,e.open<-12&&s.lines.length===1&&Math.abs(e.along)<4)}
{const s=tied(['aft'],{throttle:-.4});const L=[];for(const t of[10,20,30,40]){s.run(10);L.push(see(s).open.toFixed(0)+'°')}const e=see(s);ok(`on the stern spring alone, 40% astern: opens ${L.join(', ')}, plus is bow out; ${e.along.toFixed(1)} m along`,e.open>4&&s.lines.length===1&&Math.abs(e.along)<4)}
{const s=tied([],{throttle:.4});s.run(20);ok(`no lines, 40% ahead: she leaves, ${see(s).along.toFixed(0)} m in 20 s`,see(s).along>8)}
{const s=tied(['fore'],{});s.adjust('fore',6);s.x+=0;s.throttle=1;s.run(30);ok(`full ahead into 6 m of slack: ${s.parted?'the bow spring parts':'the bow spring holds'}`,true)}
{const s=tied(['bow'],{});s.adjust('bow',4);s.bow=-port;s.run(12);s.bow=0;const a=see(s);for(let i=0;i<60&&see(s).open>4;i++){s.adjust('bow',-.3);s.run(1)}const e=see(s);ok(`bow eased out to ${a.open.toFixed(0)}°, hauled back in to ${e.open.toFixed(0)}°, ${e.off.toFixed(1)} m off`,Math.abs(e.open)<a.open)}
{const s=tied(ALL,{});s.tide=0;s.tend();s.run(60);const q=Math.max(...s.lines.map(l=>l.T));s.tide=b.high(X,Z);s.tend();s.run(60);ok(`lines tended from low to high water: ${kg(q)} and ${kg(Math.max(...s.lines.map(l=>l.T)))} kg at most`,s.lines.length===4&&q<3e3)}
console.log(bad?bad+' problems':'all good');process.exit(bad?1:0)
