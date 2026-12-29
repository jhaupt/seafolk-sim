// Ships on the Sound (Justine said yes, 29 December 2026): freighters that pass along the middle, a tanker that comes in and lies at anchor off Riverhead, and tugs that tow barges. No graphics in here.
// They keep their course and speed, as ships that size do, so it is Seafolk that has to stay clear. One that sees her in its way sounds five short blasts.
// Real: that such traffic uses the Sound, tankers calling off Riverhead, the anchorage there, which is on NOAA's chart, and the lights at night. Invented: the ships, their lanes and their times. World axes as in bay.js.
import {route} from './traffic.js';
export const FREIGHTER={len:176,beam:27,k:9,top:9},TANKER={len:182,beam:30,k:9,top:8},TUG={len:29,beam:9.4,k:10,top:2.2},SCOW={len:78,beam:17,k:4,top:5.4},TOW=235; // meters from the middle of the tug to the middle of the barge
// west to east. Out in the middle, and closer to the Long Island shore
const LANE=[[59500,12600],[50500,11300],[36000,14200],[18000,17600],[0,20800],[-10000,25600],[-18000,29200],[-34000,36500]],INNER=[[59000,10300],[47500,9300],[34000,9500],[20000,10300],[6000,12900],[-3500,19300],[-10500,25000],[-18000,28700],[-34000,36000]],
 ROADS=[[-34000,36500],[-18000,29200],[-10000,25400],[-1500,19200],[5200,13900],[11300,11900]];
export const LANES={LANE:route(LANE),INNER:route(INNER),ROADS:route(ROADS)};
const H=3600,mod=(a,n)=>(a%n+n)%n,ease=(u,f)=>u<=0?0:u>=1?1:u<f?u*u/(2*f*(1-f)):u>1-f?1-(1-u)**2/(2*f*(1-f)):(u-f/2)/(1-f);
export function makeShips(){
 // way: 1 to the east. every: the time from one sailing to the next. They start and end beyond what can be seen
 const PLAN=[{kind:'freighter',...FREIGHTER,R:LANES.LANE,way:1,pace:6.4,at:0},{kind:'freighter',...FREIGHTER,R:LANES.LANE,way:-1,pace:5.9,at:1.7*H,off:-900},{kind:'freighter',...FREIGHTER,R:LANES.LANE,way:1,pace:6.1,at:2.6*H,off:300},
  {kind:'tanker',...TANKER,R:LANES.ROADS,pace:5.4,at:0},
  {kind:'tug',...TUG,R:LANES.INNER,way:1,pace:3.3,at:.4*H,tow:true},{kind:'tug',...TUG,R:LANES.INNER,way:-1,pace:3.1,at:2.1*H,off:-700,tow:true},{kind:'tug',...TUG,R:LANES.INNER,way:1,pace:3.4,at:4.9*H,tow:true},{kind:'tug',...TUG,R:LANES.INNER,way:-1,pace:3.2,at:6.6*H,off:-700,tow:true}];
 const L=[],put=(o,p)=>{o.x=p[0];o.z=p[1];o.ux=p[2];o.uz=p[3]};
 PLAN.forEach((q,i)=>{const o={...q,l:q.len/2,w:q.beam/2,float:true,tie:false,x:0,z:0,ux:1,uz:0,v:0,late:0,id:700+i,ship:true,hue:i};L.push(o);if(o.tow){const b={kind:'scow',...SCOW,l:SCOW.len/2,w:SCOW.beam/2,float:true,tie:false,x:0,z:0,ux:1,uz:0,v:0,late:0,id:720+i,ship:true,by:o,hue:i};o.barge=b;L.push(b)}});
 // a place so far along the lane, and to one side of it
 const along=(o,s)=>{const R=o.R,e=o.way<0?R.L-s:s;const p=R.at(e),d=R.dir(e,220),g=o.way<0?-1:1,f=o.off||0;return[p[0]-d[1]*f,p[1]+d[0]*f,d[0]*g,d[1]*g]};
 // where one is, t seconds after midnight
 const place=(o,t)=>{if(o.by){const s=dist(o.by,t)-TOW;return s<0?null:along(o.by,s)}
  if(o.kind==='tanker'){// in, five hours at anchor with her head to the tide or wherever she lies, and out again
   const run=o.R.L/o.pace*1.1,C=2*run+5*H,u=mod(t-o.at,C);if(u<run)return[...along(o,o.R.L*ease(u/run,.09)),1];const e=along(o,o.R.L);if(u<run+5*H){const a=.10*Math.sin(u/900)*Math.min(1,(u-run)/600,(run+5*H-u)/600),c=Math.cos(a),q=Math.sin(a);return[e[0],e[1],e[2]*c-e[3]*q,e[2]*q+e[3]*c,2]}
   const w=u-run-5*H,s=o.R.L*(1-ease(w/run,.09)),p=along(o,s),k=Math.min(1,w/500),a=Math.PI*(1-k*k*(3-2*k)),c=Math.cos(a),q=Math.sin(a);return[p[0],p[1],-p[2]*c+p[3]*q,-p[2]*q-p[3]*c,1]}
  const s=dist(o,t);return[...along(o,s),1]};
 const dist=(o,t)=>{const C=o.R.L/o.pace+600;return Math.min(o.R.L,mod(t-o.at,C)*o.pace)};
 // whether h lies in its way during the next so many seconds
 const ahead=(o,h,sec,side)=>{const dx=h.x-o.x,dz=h.z-o.z,a=dx*o.ux+dz*o.uz,b=-dx*o.uz+dz*o.ux;return a>-o.l-15&&a<o.l+o.v*sec&&Math.abs(b)<o.w+side};
 let last=null;
 return{L,place,ahead,
  near(x,z,r){return L.filter(o=>!o.away&&Math.hypot(o.x-x,o.z-z)<r+o.l)},
  // T: the time as traffic.js keeps it. fresh: the clock was set, or she was put somewhere else. h: her place, heading and speed
  update(T,dt,h,fresh,set){if(set)for(const o of L)o.late=0;
   // she is never put down right in front of one: it is that much farther back
   if(fresh||!last)for(const o of L){if(o.by)continue;for(let i=0;i<40;i++){let bad=false;for(const q of o.barge?[o,o.barge]:[o]){const p=place(q,T-o.late);if(!p)continue;const r={x:p[0],z:p[1],ux:p[2],uz:p[3],v:p[4]===2?0:(o.by||o).pace,l:q.l,w:q.w};if(ahead(r,h,150,60))bad=true}if(!bad)break;o.late+=60}}
   for(const o of L){const p=place(o,T-(o.by||o).late);if(!p){o.away=true;continue}const v=o.x&&dt&&!o.away?Math.hypot(p[0]-o.x,p[1]-o.z)/dt:0;o.away=false;put(o,p);o.v=v<20?v:0;o.anchored=p[4]===2;
    if(!o.by&&o.v>1){const w=ahead(o,h,75,26);if(w&&!o.warned){o.horn=5;o.warned=true}else if(!w&&!ahead(o,h,110,60))o.warned=false}}
   last=h},
  // the one that has run right over her, if any: her middle, bow or stern well inside its sides. A touch is for sim.js, which goes by the closing speed
  struck(h){for(const o of L){if(o.away||o.v<.3)continue;for(const e of[-8,0,9]){const dx=h.x+h.ux*e-o.x,dz=h.z+h.uz*e-o.z,a=dx*o.ux+dz*o.uz,b=-dx*o.uz+dz*o.ux;if(Math.abs(a)<o.l-.3&&Math.abs(b)<o.w-.6)return o}}return null}}}
