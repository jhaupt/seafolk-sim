// Other boats under way (Justine, 28 December 2026): the Port Jefferson ferry, the North Ferry between Greenport and Shelter Island, the South Ferry between Shelter Island and North Haven, a lobsterman at his pots, boats that sail or motor by, and in summer
// kids in Optimist dinghies in the harbors. No graphics in here. World axes as in bay.js, headings as unit vectors, seconds.
// Real: the ferries' routes and slips (OpenStreetMap), the crossing times of the two island ferries. Invented: the minutes of all departures, everything about the other boats.
import {makeShips} from './ships.js';
const cl=(x,a,b)=>x<a?a:x>b?b:x,ease=(u,f=.14)=>{return u<=0?0:u>=1?1:u<f?u*u/(2*f*(1-f)):u>1-f?1-(1-u)**2/(2*f*(1-f)):(u-f/2)/(1-f)},hash=n=>{const s=Math.sin(n*12.9898)*43758.5453;return s-Math.floor(s)};
// a smooth line through the points, with its length
export function route(P){const o=[];for(let i=0;i<P.length-1;i++){const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],l=Math.hypot(c[0]-b[0],c[1]-b[1]),n=Math.ceil(l/8),t=(p,q)=>Math.max(.01,Math.sqrt(Math.hypot(q[0]-p[0],q[1]-p[1]))),t1=t(a,b),t2=t(b,c),t3=t(c,d);
  for(let j=0;j<n;j++){const u=j/n;o.push([0,1].map(k=>{const m1=(c[k]-b[k])+t2*((b[k]-a[k])/t1-(c[k]-a[k])/(t1+t2)),m2=(c[k]-b[k])+t2*((d[k]-c[k])/t3-(d[k]-b[k])/(t2+t3));return b[k]*(2*u**3-3*u*u+1)+(i?m1:c[k]-b[k])*(u**3-2*u*u+u)+c[k]*(3*u*u-2*u**3)+(i<P.length-2?m2:c[k]-b[k])*(u**3-u*u)}))}}
 o.push(P.at(-1));const S=[0];for(let i=1;i<o.length;i++)S.push(S[i-1]+Math.hypot(o[i][0]-o[i-1][0],o[i][1]-o[i-1][1]));const L=S.at(-1);
 const at=s=>{s=cl(s,0,L);let a=0,b=S.length-1;while(b-a>1){const m=a+b>>1;S[m]>s?b=m:a=m}const f=(s-S[a])/(S[b]-S[a]||1);return[o[a][0]+(o[b][0]-o[a][0])*f,o[a][1]+(o[b][1]-o[a][1])*f]};
 return{L,at,dir(s,w=14){const p=at(Math.max(0,s-w)),q=at(Math.min(L,s+w)),l=Math.hypot(q[0]-p[0],q[1]-p[1])||1;return[(q[0]-p[0])/l,(q[1]-p[1])/l]}}}
const back=(P,m)=>{const a=P[1],b=P[0],l=Math.hypot(a[0]-b[0],a[1]-b[1]);return[[b[0]+(a[0]-b[0])/l*m,b[1]+(a[1]-b[1])/l*m],[b[0]+(a[0]-b[0])/l*(m+14),b[1]+(a[1]-b[1])/l*(m+14)],...P.slice(1).filter(p=>Math.hypot(p[0]-b[0],p[1]-b[1])>m+22)]};
const both=(P,m)=>back(back(P,m).reverse(),m).reverse();
const BIG={len:91.4,beam:15.9,k:5,top:2.2},SMALL={len:39.6,beam:12.2,k:8,top:1.5},SHORT={...SMALL,len:30.8};
// Port Jefferson to Bridgeport. The slip is where the aerial photograph shows a ferry lying
const PJ=route([[47934.8,1448.1],[47949,1471],[47990,1540],[48140,1740],[48390,2080],[48784,2652],[49583,3615],[49712,3744],[49783,3859],[49912,4286],[51600,8730],[57007,22956],[57200,23848],[57053,24823]]);
// the same way from the second ramp, on the other side of the pier, where a second ferry spends the night. Its first meters are a guess
const PJ2=route([[47974,1441.3],[47993,1470],[48043,1550],[48165,1750],[48390,2080],[48784,2652],[49583,3615],[49712,3744],[49783,3859],[49912,4286],[51600,8730],[57007,22956],[57200,23848],[57053,24823]]);
// How fast she goes along the way, by how far it is from the slip at Port Jefferson. In the harbor no more than a quarter of what it was until 1 January 2027 (Justine, who knows the boats: they lumber): 1.9 to 2.3 knots.
// HARBOR: where it ends, between the jetties. Beyond it 16 knots. How slowly so many tons gather way and lose it is an estimate, m/s each second
const HARBOR=2760,OPEN=8.2,WAY=s=>s<HARBOR?.010:.020,TURN=[225,335],quarter=s=>.25*1.12*4.4*(Math.max(s,40)/4300)**.107;
// out: bow first all the way. in: she stops almost dead off the slip to swing round, and backs in
const trip=(R,out)=>{const D=4,n=Math.ceil(R.L/D),v=new Float64Array(n+1),top=s=>{const e=R.L-s;let q=s<HARBOR?quarter(s):OPEN;if(!out&&s<TURN[1]+25)q=Math.min(q,s>TURN[0]-15?.45:.8);return Math.min(q,e<900?1.2+e/900*3:OPEN)};
 // as fast as allowed, and as her weight lets her: looking both ways along the line
 for(let i=0;i<=n;i++)v[i]=top(i*D);v[0]=v[n]=0;for(let i=1;i<=n;i++)v[i]=Math.min(v[i],Math.sqrt(v[i-1]**2+2*WAY(i*D)*D));for(let i=n-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]**2+2*WAY(i*D)*D));
 // where she is every second, counted from Port Jefferson. Within a step the gain is even
 const S=[0];let i=0,a=0,u=0;while(i<n){const g=(v[i+1]**2-v[i]**2)/(2*D),t=2*D/(v[i]+v[i+1]);while(u<t&&S.length<2e4){S.push(i*D+v[i]*u+g*u*u/2);u++}u-=t;i++}S.push(R.L);const X=S.length-1;
 return{T:X,at(t){t=cl(t,0,X);const k=Math.min(X-1,t|0);return S[k]+(S[k+1]-S[k])*(t-k)}}};
const TRIPS=[PJ,PJ2].map(R=>({R,out:trip(R,true),in:trip(R,false)}));
// Three boats in summer, as the company has it, two of them in Port Jefferson overnight. The hours are invented: with the harbor taken this slowly a crossing is about 100 minutes and not the real 75, so the company's own timetable (88844ferry.com) no longer fits.
// Each leaves every 115 minutes, from one side and then the other, so that one goes from Port Jefferson every 77. The third begins and ends its day in Bridgeport
export const LEG=115*60,CROSS=TRIPS.map(q=>[q.out.T,q.in.T]);
const LINES=[[6,8],[6+LEG/5400,8],[6+LEG/10800,8]].map(([h,n],b)=>Array.from({length:n},(_,j)=>({t:h*3600+j*LEG,out:(j+(b===2))%2===0,two:b===1&&(j===0||j===n-1)})));
// boat i at t: the sailing it is on or has last made, and how long ago it left
const sailing_=(i,t)=>{for(let d=Math.floor(t/86400),k=0;k<2;k++,d--){const L=LINES[i],s=t-d*86400;for(let j=L.length-1;j>=0;j--)if(L[j].t<=s)return{...L[j],u:s-L[j].t}}return null};
const NF=[both([[-11629,18349],[-11670,18341],[-11728,18330],[-11756,18320],[-11787,18296],[-11818,18257],[-11836,18216],[-11844,18164],[-11896,17598],[-11900,17511],[-11919,17218],[-11927,16966],[-11932,16940],[-11933,16919]],20.6),
 both([[-11630,18331],[-11677,18318],[-11724,18312],[-11758,18292],[-11782,18268],[-11810,18213],[-11823,18160],[-11835,18070],[-11888,17572],[-11899,17223],[-11895,17021],[-11880,16945],[-11874,16912],[-11911,16888]],20.6)].map(route);
// the South Ferry between Shelter Island and North Haven, traced from the aerial photograph: the slips from where one lay, the way across of one from the wake of the one that was under way, of the other a guess
const SF=[both([[-15365,12162],[-15370,12123],[-15379,12073],[-15402,11983],[-15418,11865],[-15447,11739],[-15483,11680],[-15504,11652],[-15521,11616]],16.2),
 both([[-15377,12162],[-15385,12132],[-15411,12111],[-15456,12091],[-15474,12059],[-15473,12010],[-15456,11928],[-15454,11847],[-15474,11757],[-15509,11689],[-15523,11653],[-15529,11628]],16.2)].map(route);
// where kids sail: name, x, z, how far the marks are from the middle. Which harbors have a class, and where, is invented
export const CLASS=[['Port Jefferson Harbor',48760,2790,62],['Mt. Sinai Harbor',45600,2760,45],['Greenport',-11980,18030,60],['Dering Harbor',-12190,17010,45],['Great Peconic Bay',6950,560,70],['Sag Harbor',-17110,7860,45]];
const POTS=[[45300,4700,43700,4950],[-22700,24900,-23900,24200]];
// rnd: where in their round the Port Jefferson ferries are is left to chance at every visit, up to an hour either way (Justine, 31 December 2026): the hours on the menu always begin at the same minute, and showed the same moment each time
export function makeTraffic({bay,rnd=Math.random}){
 let shift=(rnd()*2-1)*3600;
 const ships=makeShips();
 const F=[],pots=[];let T=0,key=null,year=1,seed=1;
 const box=(o,x,z,ux,uz)=>{o.x=x;o.z=z;o.ux=ux;o.uz=uz},ferry=(q,f)=>{const o={...q,l:q.len/2,w:q.beam/2,float:true,tie:false,x:0,z:0,ux:1,uz:0,v:0,late:0,go:1,fresh:true,...f};F.push(o);return o};
 for(let i=0;i<3;i++)ferry(BIG,{name:'PJ',i});for(let i=0;i<2;i++)ferry(SMALL,{name:'NF',i});for(let i=0;i<2;i++)ferry(SHORT,{name:'SF',i,south:1});
 // where a ferry is t seconds after midnight
 const place=(o,t)=>{if(o.name==='PJ'){t+=shift;const
    // each keeps to the right of the line on the map, so that two that meet pass port to port
    side=(R,s,g)=>{const p=R.at(s),d=R.dir(s,30),m=g*Math.min(110,45*cl((s-450)/500,0,1)+65*cl((s-4300)/2500,0,1))*cl((R.L-s-200)/1500,0,1);return[p[0]-d[1]*m,p[1]+d[0]*m]},
    // which way she heads. A ship does not follow its bow like a train: under way she turns about a point well forward of the middle, and the stern swings out. So her middle has the heading of the line some 25 m on, toward the end that leads
    head=(R,s,g,to)=>{const q=s+to*25*cl(Math.min(s,R.L-s)/80,0,1),a=side(R,Math.max(0,q-22),g),b=side(R,Math.min(R.L,q+22),g),l=Math.hypot(b[0]-a[0],b[1]-a[1])||1;return[(b[0]-a[0])/l,(b[1]-a[1])/l]},
    // coming in she stops off her slip, swings round about her middle with her thruster and the two screws, in about four minutes, and backs in (Justine, 31 December 2026: turns in the harbor)
    sail=(two,out,u)=>{const q=TRIPS[two?1:0],R=q.R;if(out||u>=q.in.T){const s=out?q.out.at(u):0;return[...side(R,s,1),...head(R,s,1,1),out&&u<8]}const s=q.in.at(q.in.T-u),d=head(R,s,-1,-1),a=Math.PI*cl((s-TURN[0])/(TURN[1]-TURN[0]),0,1),e=a*a*(3-2*a/Math.PI)/Math.PI,c=Math.cos(e),n=Math.sin(e);return[...side(R,s,-1),d[0]*c-d[1]*n,d[0]*n+d[1]*c]};
   if(year===1){const q=sailing_(o.i,t);return sail(q.two,q.out,q.u)}
   // out of season two boats; the minutes are invented
   if(o.i>1)return null;const C=2*LEG,u=((t-o.i*C/2)%C+C)%C;return u<LEG?sail(0,true,u):sail(0,false,u-LEG)}
  const R=(o.south?SF:NF)[o.i],C=(o.south?24:30)*60,u=((t+o.i*C/2)%C+C)%C,X=(o.south?5:7.5)*60,s=u<X?R.L*ease(u/X,.24):u<C/2?R.L:u<C/2+X?R.L*(1-ease((u-C/2)/X,.24)):0;const d=R.dir(s);return[...R.at(s),d[0],d[1]]};
 // is she in the way during the next minute
 const ahead=(o,t,h)=>{for(let q=4;q<=(o.k===5?72:44);q+=4){const p=place(o,t+q);if(!p)return false;const dx=h.x-p[0],dz=h.z-p[1],a=dx*p[2]+dz*p[3],b=-dx*p[3]+dz*p[2];if(Math.abs(a)<o.l+22&&Math.abs(b)<o.w+(o.k===5?14:10))return true}return false};
 // ---- the small boats. kind: 'opti' 'coach' 'sail' 'power' 'pots'
 const S=[];let classes=[],hour=-1;
 const wet=(x,z,d)=>-bay.floor(x,z)-0>d;
 function school(day){for(let i=S.length-1;i>=0;i--)if(S[i].kind==='opti'||S[i].kind==='coach')S.splice(i,1);classes=[];if(year!==1)return;CLASS.forEach(([n,x,z,r],c)=>{if(hash(day*3.1+c*7.7+seed)>.62)return;const m=5+(hash(day+c*3)*6|0),marks=[0,1,2].map(i=>{const a=i*2.094+hash(c+day)*6;return[x+r*Math.cos(a),z+r*Math.sin(a)]}),g={n,x,z,r,marks,day};classes.push(g);
   for(let i=0;i<m;i++){const a=i/m*6.28;S.push({kind:'opti',g,len:2.36,beam:1.13,x:x+r*.6*Math.cos(a),z:z+r*.6*Math.sin(a),ux:1,uz:0,v:1,m:i%3,tack:1,flip:hash(i)*15,id:i+c*20,boom:0,heel:0,wave:0,pace:.8+.4*hash(i+c)})}S.push({kind:'coach',g,len:5.2,beam:2.1,x,z,ux:0,uz:1,v:0,id:900+c,boom:0,heel:0,wave:0})})}
 for(const[x,z,X,Z]of POTS)for(let i=0;i<14;i++)pots.push([x+(X-x)*i/13+40*(hash(i)-.5),z+(Z-z)*i/13+40*(hash(i+9)-.5)]);
 const lob=POTS.map((_,i)=>({kind:'pots',i,len:11,beam:3.85,x:0,z:0,ux:1,uz:0,v:0,id:800+i,boom:0,heel:0,wave:0}));S.push(...lob);
 // turn toward a way to go, no faster than w
 const turn=(o,x,z,w)=>{const a=Math.atan2(o.ux*z-o.uz*x,o.ux*x+o.uz*z),d=cl(a,-w,w),c=Math.cos(d),s=Math.sin(d);[o.ux,o.uz]=[o.ux*c-o.uz*s,o.ux*s+o.uz*c];return a};
 // out of her way: how strongly, and which way to go. h: her place, heading and speed over the ground
 const shun=(o,h,R)=>{const dx=o.x-h.x,dz=o.z-h.z,d=Math.hypot(dx,dz);if(d>R)return null;const a=dx*h.ux+dz*h.uz,b=-dx*h.uz+dz*h.ux,g=b>=0?1:-1,k=cl(1.25-d/R,0,1);
  // off to the side of her track if she is coming, else simply away
  const f=h.v>.3&&a>-12?1:0;let x=dx/d*(1-f*.75)-h.uz*g*f,z=dz/d*(1-f*.75)+h.ux*g*f;const l=Math.hypot(x,z)||1;return[x/l,z/l,k,d]};
 // nobody ever touches her: whoever would be inside this outline is put beside it. Half her length with bowsprit, half her beam, and a gap
 // it slides aside, and only right against her is it moved at once
 const keep=(o,h,gap,dt=9)=>{if(dt<1){const x=o.x,z=o.z;if(!keep(o,h,gap))return false;const X=o.x-x,Z=o.z-z,l=Math.hypot(X,Z),m=(2.5+h.v*1.3)*dt;if(l>m){o.x=x+X/l*m;o.z=z+Z/l*m;keep(o,h,.5)}return true}const dx=o.x-h.x,dz=o.z-h.z,L=(h.L||10.6)+gap+o.len*.6,W=(h.W||2.8)+gap+o.len*.5,a=dx*h.ux+dz*h.uz-(h.L?0:1.4),b=-dx*h.uz+dz*h.ux;if(Math.abs(a)<L&&Math.abs(b)<W){const g=b>=0?1:-1;const e=W-Math.abs(b);o.x-=h.uz*g*e;o.z+=h.ux*g*e;return true}return false};
 const wind=s=>{const f=s.from*Math.PI/180;return[Math.sin(f),-Math.cos(f)]}; // which way it blows to: x is west
 function sailing(o,tx,tz,w,s,dt,rate){// w: toward where the wind goes. A sail does not drive closer to the wind than about 45 degrees
  const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;const up=-(tx*w[0]+tz*w[1]);if(up>.68){o.flip-=dt;if(o.flip<0){o.flip=9+14*hash(o.id+s.t);o.tack=-o.tack}const c=.70,q=.714*o.tack;[tx,tz]=[-w[0]*c+w[1]*q,-w[1]*c-w[0]*q]}turn(o,tx,tz,rate*dt);
  const a=Math.atan2(-(o.ux*w[1]-o.uz*w[0]),-(o.ux*w[0]+o.uz*w[1])),b=Math.abs(a);o.boom+=(Math.sign(a)*cl((b-.6)*.62+.12,.10,1.4)-o.boom)*Math.min(1,dt*2);o.heel+=(-Math.sign(a)*Math.max(0,Math.sin(b))*cl(s.kn/60,.03,.30)-o.heel)*Math.min(1,dt);return b<.5?.25:.6+.4*Math.sin(Math.min(b,1.9))}
 // the ends of the North and South Ferry's slips: where, and which way is out. The ferry's end stops 20 m from its middle
 const slips=[...NF,...SF].flatMap((R,i)=>[0,1].map(e=>{const h=i>1?17.6:22,p=R.at(e?R.L:0),d=R.dir(e?R.L:0),g=e?-1:1;return{x:p[0]-g*d[0]*h,z:p[1]-g*d[1]*h,ux:g*d[0],uz:g*d[1],len:1,beam:.84,deck:1.95}}));
 // and Port Jefferson's, where the aerial photograph shows a ramp at the ferry's end, and those of the two island ferries that lie at their docks: at the end that is nearer to the land
 {const p=PJ.at(0),d=PJ.dir(0,30);slips.push({x:p[0]-d[0]*47.4,z:p[1]-d[1]*47.4,ux:d[0],uz:d[1],len:1,beam:1.12,deck:2.1,bare:1});
  // the second ramp, on the west side of the same pier, from the aerial photograph
  slips.push({x:47947.9,z:1401.7,ux:.55,uz:.835,len:1,beam:1.12,deck:2.1,bare:1});
  // Orient Point's second slip, empty in the photograph; its bridge and towers are a guess
  slips.push({x:-21616.9,z:24387.6,ux:-.377,uz:-.926,len:1,beam:.95,deck:1.9,bare:1})}
 let had=-1;const docked=()=>{had=bay.boats.length;for(let i=slips.length-1;i>=0;i--)if(slips[i].lies)slips.splice(i,1);for(const o of bay.boats)if(!o.up&&(o.k===9||o.k===12)){const h=g=>bay.height(o.x+g*o.ux*(o.l+17),o.z+g*o.uz*(o.l+17)),g=h(1)>h(-1)?-1:1;slips.push({x:o.x-g*o.ux*(o.l+1.6),z:o.z-g*o.uz*(o.l+1.6),ux:g*o.ux,uz:g*o.uz,len:1,beam:o.beam/12+.12,deck:1.9,bare:1,lies:1})}
 for(const g of slips)g.land=Math.min(4.2,Math.max(2.3,bay.height(g.x-g.ux*18.5,g.z-g.uz*18.5)+.12))};docked();
 const extra=[],api={F,S,extra,place,get shift(){return shift},set shift(v){shift=v},pots,slips,ships,get classes(){return classes},POTS,
  // what she can run into, for bay.solids: the ferries and the ships
  near(x,z,r){return[...F.filter(o=>!o.away&&Math.hypot(o.x-x,o.z-z)<r+o.l),...ships.near(x,z,r),...extra.filter(o=>o.solid&&Math.hypot(o.x-x,o.z-z)<r+o.l)]},
  season(n){year=n;key=null},
  // s: the simulation. now: the clock, in ms. k: changes when somebody sets the clock. dayl: 1 by day, 0 at night
  update(s,dt,now,k,dayl){if(bay.boats.length!==had)docked();for(const g of slips)g.open=!g.lies&&F.some(o=>!o.away&&Math.hypot(o.x-g.x,o.z-g.z)<o.l+5);
   const day=new Date(now-4*36e5),sec=day.getUTCHours()*3600+day.getUTCMinutes()*60+day.getUTCSeconds()+day.getUTCMilliseconds()/1e3;T+=dt;const off=Math.abs(((sec-T)%86400+86400+43200)%86400-43200);
   const c0=Math.cos(s.psi*Math.PI/180),s0=Math.sin(s.psi*Math.PI/180),h={x:s.x,z:s.z,ux:-s0,uz:c0,v:Math.hypot(s.ug,s.vg)};
   if(key!==k||off>90&&!F.some(o=>!o.away&&Math.hypot(o.x-s.x,o.z-s.z)<2500)&&!ships.L.some(o=>!o.away&&Math.hypot(o.x-s.x,o.z-s.z)<8000)){this.skip=true;if(key!==k)for(const o of F){o.late=0;o.fresh=true}T=sec;if(key!==k)hour=-1;this.set=key!==k;key=k}
   // she has been put somewhere else, or the clock was set: a ferry that would be on top of her or coming at her starts that much later, so that it is well clear
   const gone_=Math.hypot(s.x-(this.hx??s.x),s.z-(this.hz??s.z)),far_=this.hx===undefined||gone_>40;if(gone_>1000)shift=(rnd()*2-1)*3600;this.hx=s.x;this.hz=s.z;ships.update(T,dt,h,far_||F[0].fresh||this.skip,this.set);this.set=this.skip=false;if(far_||F[0].fresh){const close=o=>{const p=place(o,T-o.late);return p&&(Math.hypot(p[0]-h.x,p[1]-h.z)<o.l+60||ahead(o,T-o.late,h))};/* put down in the way of a boat to Bridgeport: another part of their timetable. They are so slow in the harbor that waiting for one to pass could take an hour */if(gone_>1000)for(let i=0;i<60&&F.some(o=>o.k===5&&close(o));i++)shift=(rnd()*2-1)*3600;for(const o of F){for(let i=0;i<400&&close(o);i++){o.late+=20;o.fresh=true}}}
   for(const o of F){const p0=place(o,T-o.late);if(!p0){o.away=true;continue}o.away=false;const hold=ahead(o,T-o.late,h);o.go+=cl((hold?0:o.late>1?1.12:1)-o.go,-dt*.10,dt*.07);if(hold&&!o.held&&o.go>.8&&o.v>1)o.horn=5;o.held=hold;o.late+=dt*(1-o.go);if(o.late<0)o.late=0;const p=place(o,T-o.late);
    const v=dt?Math.hypot(p[0]-o.x,p[1]-o.z)/dt:0;o.back=(p[0]-o.x)*p[2]+(p[1]-o.z)*p[3]<0;if(o.v<.03&&v>=.03&&!o.fresh&&(o.k===8||Math.hypot(p[0]-PJ.at(0)[0],p[1]-PJ.at(0)[1])<60))o.horn=1;o.v=o.fresh||v>25?0:v;o.fresh=false;box(o,p[0],p[1],p[2],p[3])}
   const H=Math.floor(T/5400)+day.getUTCDate()*16;if(H!==hour){hour=H;school(H)}
   // the small boats keep clear of the ferries as well. Hers comes first, so that she always has the last word
   const big=[...F,...ships.L].filter(o=>!o.away&&Math.hypot(o.x-s.x,o.z-s.z)<4500).map(o=>({x:o.x,z:o.z,ux:o.ux,uz:o.uz,v:o.v,L:o.l,W:o.w})),near=(o,R)=>{const a=shun(o,h,42*R+h.v*9);for(const f of big){const b=shun(o,f,f.L+30*R);if(b&&(!a||b[2]>a[2]))return b}return a};
   const w=wind(s),out=dayl>.4&&s.kn<24;
   for(const g of classes){g.on=out;// the whole class moves off when she comes among them, and comes back afterwards
    const dx=g.x-s.x,dz=g.z-s.z,d=Math.hypot(dx,dz)||1;g.push=cl((g.r+35-d)/(g.r+35),0,1);g.px=dx/d*g.push*40;g.pz=dz/d*g.push*40}
   for(const o of S){for(const f of big)if(o.kind!=='pots'&&!o.gone)keep(o,f,3,dt);
    if(o.kind==='opti'){o.gone=!o.g.on;if(o.gone)continue;const m=o.g.marks[o.m];let tx=m[0]+o.g.px-o.x,tz=m[1]+o.g.pz-o.z;if(Math.hypot(tx,tz)<9)o.m=(o.m+1)%3;const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
     for(const q of S)if(q!==o&&q.g===o.g){const x=o.x-q.x,z=o.z-q.z,e=Math.hypot(x,z)||.1;if(e<7){tx+=x/e*(7-e)*.3;tz+=z/e*(7-e)*.3}}
     const a=near(o,1);let sp=cl(.5+s.kn*.09,.5,2.2)*o.pace;if(a){tx=tx*(1-a[2])+a[0]*a[2]*3;tz=tz*(1-a[2])+a[1]*a[2]*3}
     const f=sailing(o,tx,tz,a&&a[2]>.4?[0,0]:w,s,dt,a?1.6:.8);if(a)sp=Math.max(sp,Math.min(1,a[2]*1.5)*(h.v*1.25+1));o.v+=(sp*(a?1:f)-o.v)*Math.min(1,dt*(a?1.6:.8));let nx=o.x+o.ux*o.v*dt,nz=o.z+o.uz*o.v*dt;
     if(!wet(nx+o.ux*3,nz+o.uz*3,.5)&&wet(o.x,o.z,.5)){// the shore: along it, toward the middle
      const x=o.g.x-o.x,z=o.g.z-o.z;turn(o,x,z,2.5*dt);nx=o.x+o.ux*o.v*dt*.4;nz=o.z+o.uz*o.v*dt*.4}o.x=nx;o.z=nz;keep(o,h,3.5,dt);o.wave+=((a&&a[3]<48&&hash(o.id*3)<.6?1:0)-o.wave)*Math.min(1,dt*2);continue}
    if(o.kind==='coach'){o.gone=!o.g.on;if(o.gone)continue;let tx=o.g.x+o.g.px+Math.cos(s.t*.02+o.id)*o.g.r*.45-o.x,tz=o.g.z+o.g.pz+Math.sin(s.t*.02+o.id)*o.g.r*.45-o.z;const l=Math.hypot(tx,tz);let sp=cl(l*.12,0,1.6);const a=shun(o,h,40+h.v*8);if(a){tx=a[0];tz=a[1];sp=Math.max(sp,a[2]*(h.v*1.3+1))}if(l>1||a)turn(o,tx,tz,.7*dt);o.v+=(sp-o.v)*Math.min(1,dt);const x=o.x+o.ux*o.v*dt,z=o.z+o.uz*o.v*dt;if(wet(x,z,.6)){o.x=x;o.z=z}keep(o,h,3.5,dt);continue}
    if(o.kind==='pots'){// from pot to pot, a minute at each, and back along the string
     o.gone=dayl<.3||s.kn>28;const P=pots.slice(o.i*14,o.i*14+14),leg=95,u=(T+o.i*700)/leg%26,i=u|0,f=u-i,a=P[i<13?i:26-i],b=P[i<13?i+1:25-i],e=ease(cl((f-.55)/.45,0,1)),x=a[0]+(b[0]-a[0])*e+3.2,z=a[1]+(b[1]-a[1])*e;const vx=x-(o.tx??x),vz=z-(o.tz??z),v=dt?Math.hypot(vx,vz)/dt:0;o.tx=x;o.tz=z;o.off??=[0,0];o.v=v<20?v:0;if(v>.2&&v<20)turn(o,vx,vz,.5*dt);else if(o.x===0){o.ux=.7;o.uz=.7}
     o.x=x+o.off[0];o.z=z+o.off[1];const X=o.x,Z=o.z;keep(o,h,5);o.off[0]+=o.x-X-o.off[0]*Math.min(1,dt*.05);o.off[1]+=o.z-Z-o.off[1]*Math.min(1,dt*.05);continue}
    // passing by, spring to fall
    const a=near(o,2);let tx=o.wx,tz=o.wz,sp=o.kind==='sail'?cl(1+s.kn*.14,1,3.6):o.cruise;o.look=(o.look??0)-dt;if(o.look<0){o.look=1.5;o.bad=0;for(const g of[0,.5,-.5,1,-1,1.7,-1.7,2.6,-2.6]){const c=Math.cos(g),q=Math.sin(g),x=o.ux*c-o.uz*q,z=o.ux*q+o.uz*c;let ok=true;for(const d of[40,110,200])if(!wet(o.x+x*d,o.z+z*d,2.2)||d<200&&bay.solids(o.x+x*d,o.z+z*d,14).length){ok=false;break}if(ok){if(g){o.wx=x;o.wz=z;o.bad=Math.abs(g)}break}}}
    if(a){tx=tx*(1-a[2])+a[0]*a[2]*2;tz=tz*(1-a[2])+a[1]*a[2]*2}const f=o.kind==='sail'?sailing(o,tx,tz,o.bad||a&&a[2]>.5?[0,0]:w,s,dt,.22+.4*(a?a[2]:0)):(turn(o,tx,tz,(.18+.4*(a?a[2]:0))*dt),1);if(o.bad>1)sp*=.5;o.v+=(sp*f-o.v)*Math.min(1,dt*.4);o.x+=o.ux*o.v*dt;o.z+=o.uz*o.v*dt;keep(o,h,6)}
   // a few of them around her, on open water, never appearing close by
   const L=S.filter(o=>o.kind==='sail'||o.kind==='power');for(const o of L)if(Math.hypot(o.x-s.x,o.z-s.z)>4200||year===3||!wet(o.x,o.z,1.2))S.splice(S.indexOf(o),1);
   if(L.length<(year===1?7:year===3?0:4)&&(this.wait=(this.wait??0)-dt)<0){this.wait=.7;const a=Math.random()*6.283,r=(this.first??0)<6?700+Math.random()*2200:1900+Math.random()*1500;this.first=(this.first??0)+1;const x=s.x+r*Math.cos(a),z=s.z+r*Math.sin(a);if(bay.inside(x,z)&&!bay.solids(x,z,60).length&&[0,1,2,3,4,5].every(i=>wet(x+90*Math.cos(i),z+90*Math.sin(i),2.5))){const b=Math.random()*6.283,sail=Math.random()<.62&&s.kn>4;S.push({kind:sail?'sail':'power',len:sail?8.4+Math.random()*4:Math.random()<.5?6.8:9.5+Math.random()*3,beam:0,x,z,ux:Math.cos(b),uz:Math.sin(b),wx:Math.cos(b),wz:Math.sin(b),v:1,cruise:4+Math.random()*6,tack:1,flip:20,id:Math.random()*900|0,boom:0,heel:0,wave:0});const o=S.at(-1);o.beam=o.len*(sail?.33:.35)}}}};
 return api}
