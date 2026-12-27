// The buoy course: gates to sail through in order, against the clock. No graphics here; gates.js draws it. The gates are a game, not charted marks.
// Each gate: longitude and latitude of its middle, meters between its two buoys. `from` is where the trail to the first gate begins.
export const COURSES=[{name:'Port Jefferson, out to the Sound',from:[-73.0719,40.9500],gates:[[-73.0739,40.9518,50],[-73.0775,40.9544,50],[-73.0800,40.9588,60],[-73.0862,40.9640,55],[-73.0893,40.9682,50],[-73.0925,40.9715,50],[-73.0980,40.9762,65],[-73.0915,40.9815,65]]}];
export function makeCourse(bay,c=COURSES[0]){
 const P=[c.from,...c.gates].map(q=>bay.xz(q[0],q[1])),gates=c.gates.map((q,i)=>{
  // a gate stands square to the middle of the turn from the last leg to the next
  const u=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z);return[x/l,z/l,l]},a=u(P[i],P[i+1]),b=P[i+2]?u(P[i+1],P[i+2]):a,x=a[0]+b[0],z=a[1]+b[1],l=Math.hypot(x,z),d=[x/l,z/l],h=q[2]/2,[X,Z]=P[i+1];
  return{x:X,z:Z,d,w:q[2],from:P[i],len:a[2],buoys:[[X-d[1]*h,Z+d[0]*h],[X+d[1]*h,Z-d[0]*h]]}});
 let px=null,pz=0,wait=0;
 const o={name:c.name,gates,next:0,t0:null,time:0,best:null,done:null,missed:false,on:true,
  reset(){o.next=0;o.t0=o.done=null;o.time=0;o.missed=false},
  // call it every frame with where she is; returns 'gate', 'missed' or 'done' when something has happened
  step(x,z,t){const ax=px,az=pz;px=x;pz=z;if(ax===null||!o.on)return'';if(o.t0!==null)o.time=t-o.t0;if(Math.hypot(x-ax,z-az)>30)return'';
   const cross=g=>{const s0=(ax-g.x)*g.d[0]+(az-g.z)*g.d[1],s1=(x-g.x)*g.d[0]+(z-g.z)*g.d[1];if(s0>=0||s1<0)return 0;const f=s0/(s0-s1),e=Math.abs((ax+(x-ax)*f-g.x)*-g.d[1]+(az+(z-az)*f-g.z)*g.d[0]);return e<g.w/2?1:e<g.w/2+150?2:0};
   if(o.next>0&&cross(gates[0])===1)o.reset();
   const g=gates[o.next],k=cross(g);if(k===2){o.missed=true;return'missed'}if(k!==1)return'';
   o.missed=false;if(o.next===0){o.t0=t;o.time=0;o.done=null}if(++o.next<gates.length)return'gate';
   o.done=t-o.t0;const first=o.best===null||o.done<o.best;if(first)o.best=o.done;o.next=0;o.t0=null;return'done'},
  // meters to the middle of the next gate, and degrees off the bow, + to starboard
  aim(s){const g=gates[o.next],x=g.x-s.x,z=g.z-s.z,b=Math.atan2(-x,z)*180/Math.PI-s.psi;return{n:o.next+1,m:Math.hypot(x,z),b:((b+540)%360+360)%360-180}}};
 return o}
export const clock=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;
