// The way off her. In the aftmost stretch of the rail on each side stands a gangplank folded in three, from the boat's design (docs/BOAT_UPDATES.md, 31 December 2026). While she lies tied up with the throttle at
// zero, the one on the dock's side swings out and lies down on it; when the throttle is moved or the last dockline is off it folds up again and is rail (Justine, 28, 30 and 31 December 2026). Nobody handles it.
// Its three sections are movers of the boat file. The order they turn in is the design's: any other sends one of them through the deck.
// Its measures are the boat file's: 2.27 m long, .50 m clear, 17.6 degrees aft of straight out. LOW, HIGH: the lowest and the highest it can lie. How fast it turns is a guess.
const LONG=2.30,HALF=.25,WAY=17.6*Math.PI/180,D=Math.PI/180,LEVEL=88*D,LOW=-Math.tan(35*D),HIGH=Math.tan(30*D),UNDER=.055,TURNS=[1,1.6,1,1.8];
export function makeGangway({T,MeshBVH,scene,mv,spin,doors,cast,toW,toB,sim,ash,feet,aboard,open}){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),ease=u=>u<=0?0:u>=1?1:u*u*(3-2*u),SUM=TURNS.reduce((a,b)=>a+b,0),
  entry=(name,geo)=>{const g=new T.Group(),bvh=new MeshBVH(geo),box0=new T.Box3();bvh.getBoundingBox(box0);const d={name,g,bvh,fixed:true,box0,box:new T.Box3(),t:0,to:0,inv:new T.Matrix4()};g.matrixAutoUpdate=false;scene.add(g);doors.push(d);return d},
  laid=d=>{d.g.matrixWorldNeedsUpdate=true;d.inv.copy(d.g.matrix).invert();d.box.copy(d.box0).applyMatrix4(d.g.matrix)},X=V(),Y=V(),Z=V(),m4=new T.Matrix4();
 const S=[['port',1],['starboard',-1]].filter(([n])=>[1,2,3].every(i=>mv[`gangplank ${n} ${i}`])).map(([n,g])=>{const L=[1,2,3].map(i=>mv[`gangplank ${n} ${i}`]),o=L[0].o,q={n,L,o,d:V(g*Math.cos(WAY),0,-Math.sin(WAY)),a:g*(Math.PI/2-WAY),u:0,want:0,k:0,at:null};
  // folded it closes the rail: a wall for the feet. Out, there is the plank to stand on
  q.wall=entry('Gangplank, folded, '+n,new T.BoxGeometry(.66,.72,.09).translate(0,.34,0));X.set(-q.d.z,0,q.d.x);q.wall.g.matrix.makeBasis(X,V(0,1,0),q.d).setPosition(o.x,o.y,o.z);q.plank=entry('Gangplank, '+n,new T.BoxGeometry(2*HALF+.1,.05,LONG).translate(0,-.03,LONG/2));
  q.wall.set=()=>{laid(q.wall);if(q.u>=1)q.wall.box.makeEmpty()};q.plank.set=()=>{if(q.u<1){q.plank.box.makeEmpty();return}const n=Math.hypot(1,q.k);Z.set(q.d.x/n,q.k/n,q.d.z/n);X.set(0,1,0).cross(Z).normalize();q.plank.g.matrix.makeBasis(X,Y.copy(Z).cross(X),Z).setPosition(o.x,o.y+.01,o.z);laid(q.plank)};
  // u from 0, folded, to 1, out: section 2 a quarter turn, 3 half a turn, 2 the rest, then 1 outward
  q.set=()=>{let t=q.u*SUM;const e=TURNS.map(l=>{const v=ease(t/l);t-=l;return v});spin(L[0],e[3]*(LEVEL-Math.atan(q.k)));spin(L[1],(e[0]+e[2])*90*D);spin(L[2],e[1]*180*D);q.wall.set();q.plank.set()};q.set();return q});
 // the dock under a point of the plank's line, in her axes, or null. What she lies over does not count, and neither does the water
 const dock=(q,t,s=0)=>{const w=toW(V(q.o.x+q.d.x*t+q.d.z*s,q.o.y,q.o.z+q.d.z*t-q.d.x*s)),x=w.x,z=w.z,r=ash()?.top(x,z,w.y+.8);return r&&(r.k==='dock'||r.k==='land'&&r.y>.8)?{y:toB(x,r.y,z).y,x,z,h:r.y,rail:r.rail}:null},
  // lies: it is out already, and stays with less of it on the dock than it goes out for, or in gusts from the dock it would come and go.
  // how steep it lies on whatever holds it up, and where the dock begins; or in a word why it cannot
  rest=(q,lies)=>{let edge=0,k=-9;for(let t=.2;t<LONG-.02;t+=.08){const r=dock(q,t);if(!r)continue;edge||=t;k=Math.max(k,(r.y+UNDER-q.o.y)/t)}if(!edge||edge>(LONG-.02)/Math.hypot(1,k)-(lies?0:.08))return'far';if(k<LOW)return'low';if(k>HIGH)return'high';
   for(let t=Math.max(.3,edge+.1);t<LONG/Math.hypot(1,k);t+=.2)for(const s of[-.26,0,.26]){const r=dock(q,t,s);if(r&&ash().block([r.x,r.z],r.h,.03))return'full'}
   q.plank.box.makeEmpty();const n=Math.hypot(1,k),v=V(q.d.x/n,k/n,q.d.z/n);for(const h of[.35,.9,1.5])for(const s of[-.2,0,.2])if(cast(V(q.o.x+q.d.x*.12+q.d.z*s,q.o.y+h,q.o.z+q.d.z*.12-q.d.x*s),v,LONG-.2)<LONG-.21){q.plank.set();return'full'}q.plank.set();return{edge,k}},
  find=()=>{let b=null,why='';for(const q of S){const r=rest(q);if(typeof r==='string'){why+=(why&&', ')+q.n+' '+r}else if(!b||r.edge+Math.abs(r.k)<b.r.edge+Math.abs(b.r.k))b={q,r}}return b||why},
  on=v=>{for(const q of S){if(q.u<1)continue;const x=v.x-q.o.x,z=v.z-q.o.z,t=x*q.d.x+z*q.d.z,s=x*q.d.z-z*q.d.x;if(t>=-.14&&t<=LONG/Math.hypot(1,q.k)&&Math.abs(s)<=HALF-.02)return{t,s,d:q.d,y:q.o.y+.015+q.k*Math.max(0,t),end:t>q.edge}}return null},
  fold=q=>{if(!q.want)return;const f=on(feet());if(f&&f.d===q.d&&f.t>-.05&&Math.abs(f.y-feet().y)<.5)aboard();q.want=0};
 let wait=1;
 return{on,rest,dock,find,sides:S,
  // the one that is out, with where its hinge is and the way it points
  get out(){const q=S.find(q=>q.u>=1);return q?{n:q.n,x:q.o.x,y:q.o.y,z:q.o.z,a:q.a,k:q.k,edge:q.edge,l:LONG}:null},
  // once a frame. The dock end follows the dock as she rises and falls
  step(dt,tick){const tied=sim.lines.length>0&&Math.abs(sim.throttle)<.01,v=Math.hypot(sim.ug,sim.vg);let q=S.find(q=>q.want);
   if(!tied){if(q)fold(q);wait=.6}else if(!q){if((wait-=dt)<0&&v<.3&&S.every(q=>!q.u)){wait=2;const b=find();if(b.q){q=b.q;q.want=1;q.k=b.r.k;q.edge=b.r.edge;const w=dock(q,q.edge+.3);/* the timber along a wharf's edge has an opening there */if(w?.rail)open?.(w.x,w.z)}}}
   else if(tick%4===0){const r=rest(q,true);if(typeof r==='string'&&r!=='full'||v>.7){q.off=(q.off||0)+4;if(q.off>40||v>.7){fold(q);wait=3}}else{q.off=0;if(r.edge){q.to=r.k;q.edge=r.edge}}}
   for(const q of S){let c=0;if(q.want&&q.to!==undefined&&Math.abs(q.to-q.k)>1e-4){q.k+=(q.to-q.k)*Math.min(1,dt*8);c=1}if(q.u!==q.want){q.u=Math.max(0,Math.min(1,q.u+Math.sign(q.want-q.u)*dt/SUM));if(Math.abs(q.u-q.want)<1e-6)q.u=q.want;c=1}if(c)q.set()}},
  // she has been put somewhere else
  home(){for(const q of S){q.want=q.u=0;q.to=undefined;q.set()}wait=.3}}}
