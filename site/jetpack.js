// A jet pack to fly about with (Justine, 31 December 2026): thrust, weight and momentum, and nothing that steadies it. Off until somebody puts it on.
// It is worked as the real ones are (JetPack Aviation's JB-9 and JB-10, and the Bell belt before them): two arms come forward from the pack, tied to the engines. Push the handles down and the jets lean, and she goes
// forward; pull them up and she slows or backs; lean them to a side and she slides that way. The left one's twist turns the vanes under the jets, which turn the pilot. On the real ones the right handle twists for thrust;
// here that is the right stick, which stays where it is left (Justine, 31 December 2026, after flying it). The heading wanders by itself, and only the left hand puts it right (Justine, same day).
// Real figures, as published or told by its pilots: about 40 kg empty, 10 gallons of fuel of which a hover burns a little under 4 liters a minute, some 180 kg of thrust from two turbines. The real ones are slow to answer, half a second or so; here they answer at once (Justine, 1 January 2027: 'less realistic. An almost instantaneous response for the throttle').
// Estimates: the pilot's weight, the drag (set so that it tops out near 60 knots, between what is said of the two models), how the pilot swings under it, how hard the vanes turn, how far the heading wanders.
export const PACK={pilot:75,empty:38,tank:30,max:1780,idle:.06,burn:4.0e-5,up:.06,down:.06,lean:27*Math.PI/180,swing:4.6,damp:.42,drag:.62,vane:1.7,still:1.3,veer:.09,stray:.05},G=9.81;
const cl=(x,a,b)=>x<a?a:x>b?b:x;
// What the body takes without a broken bone (Justine, 31 December 2026: "game over if you crash in the jetpack, using real world impact speed that wouldn't result in any broken bones"). All closing speeds, m/s.
// feet: 19 ft/s, what the US Army's T-11 parachute sets a soldier down at, for a jumper of about her weight with the pack; about 5 in 1000 such landings hurt anybody at all (Knapik 2014). Untrained legs held stiff may break from 5 or less, so it asks for bent knees
// run: how fast over the ground when the feet touch. ESTIMATE: 13 knots, within the 9 to 15 knots of wind from which the Army sees more injuries in landings
// body: side or head against something hard. 4.0 is where skull fractures begin in the criteria for people thrown by a blast (White, Bowen and Richmond), 3.0 'mostly safe' there
// water: feet first, 15 m of fall, where knees begin to give (Pandey et al. 2022): 17 m/s. skim: the same paper's 8 m for head first, 12.5 m/s, taken for hitting the water at speed along it, which is an ESTIMATE
export const BONES={feet:5.8,run:6.7,body:4.0,water:17,skim:12.5};
// on: 'water', 'wall' or anything one lands on. n: the closing speed square to it, t: along it. Null, or which limit was passed
export const broken=(on,n,t=0)=>on==='wall'?n>BONES.body?'body':null:on==='water'?n>BONES.water?'water':t>BONES.skim?'skim':null:n>BONES.feet?'feet':t>BONES.run?'run':null;
// World axes as in bay.js: x west, y up, z north. a: the way the pilot faces, forward is (sin a, cos a), and left of that (cos a, -sin a). No graphics in here
export function makePack({rand=Math.random,veer=1}={}){let side=1,gv=0;
 const q={veer:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,a:0,r:0,f:0,l:0,vf:0,vl:0,thr:0,push:0,fuel:PACK.tank,air:false,
  get mass(){return PACK.pilot+PACK.empty+q.fuel},get hover(){return q.mass*G/PACK.max},get speed(){return Math.hypot(q.vx,q.vy,q.vz)},get minutes(){return q.fuel/(PACK.burn*q.mass*G)/60},
  // off the ground: which way she tends to turn this time
  start(){side=rand()<.5?-1:1;gv=0},
  // the turbines, whether she flies or not. thr is what is asked for, push what they give, both 0 to 1
  spool(dt){const want=q.fuel>0?Math.max(PACK.idle,cl(q.thr,0,1)):0;q.push+=(want-q.push)*(1-Math.exp(-dt/(want>q.push?PACK.up:PACK.down)));q.fuel=Math.max(0,q.fuel-q.push*PACK.max*PACK.burn*dt)},
  // c: how the handles are held, in radians: f down and so forward, l to the left, t the left one's twist to the left. w: the wind there, m/s
  step(dt,c,w){const n=Math.max(1,Math.ceil(dt/.012)),h=dt/n;for(let i=0;i<n;i++){q.spool(h);const K=PACK.swing,Z=2*PACK.damp*K,F=cl(c.f,-PACK.lean,PACK.lean),L=cl(c.l,-PACK.lean,PACK.lean);
    // the pilot hangs under the jets and swings, so the lean comes a moment after the hands and goes past them a little
    q.vf+=((F-q.f)*K*K-q.vf*Z)*h;q.vl+=((L-q.l)*K*K-q.vl*Z)*h;q.f+=q.vf*h;q.l+=q.vl*h;
    // the swirl of the jets, never quite even: some 5 degrees a second one way or the other, more or less as it likes
    gv+=-gv/4*h+PACK.stray*Math.sqrt(h/2)*(rand()-.5)*3.46;q.veer=veer*(side*PACK.veer+gv)*q.push/q.hover;
    q.r+=(PACK.vane*cl(c.t,-.9,.9)*q.push/q.hover+PACK.still*(q.veer-q.r))*h;q.a+=q.r*h;
    const m=q.mass,T=q.push*PACK.max/m,s=Math.sin(q.a),k=Math.cos(q.a),sf=Math.sin(q.f),sl=Math.sin(q.l),u=Math.sqrt(Math.max(0,1-sf*sf-sl*sl)),x=q.vx-w.x,z=q.vz-w.z,D=PACK.drag*Math.hypot(x,q.vy,z)/m;
    q.vx+=(T*(s*sf+k*sl)-D*x)*h;q.vz+=(T*(k*sf-s*sl)-D*z)*h;q.vy+=(T*u-G-D*q.vy)*h;q.x+=q.vx*h;q.y+=q.vy*h;q.z+=q.vz*h}},
  still(vx=0,vz=0){q.vx=vx;q.vz=vz;q.vy=0;q.f=q.l=q.vf=q.vl=q.r=0},full(){q.fuel=PACK.tank}};return q}
// ---- the handles in the headset, live as long as the pack is on. How each hand is turned from the way it was held when the thrust was opened, seen by a body that faces square to the line between the hands, so that turning on the spot moves neither handle
export function makeHandles({T,rig,fuse,mat}){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),Q=()=>new T.Quaternion(),UP=V(0,1,0),yb=Q(),q1=Q(),q2=Q(),v=V(),w=V(),gray=[.16,.17,.18],alu=[.70,.72,.74];let turned=0,seen=false,last={f:0,l:0,t:0,n:0};const rest={left:null,right:null};
 const show=[0,1].map(()=>{const g=new T.Group(),grip=new T.Mesh(fuse([[new T.CapsuleGeometry(.017,.11,4,10),0,-.01,0,gray],[new T.CylinderGeometry(.022,.022,.012,12),0,-.075,0,alu],[new T.CylinderGeometry(.020,.017,.016,12),0,.066,0,[.80,.16,.08]]]),mat),arm=new T.Mesh(fuse([[new T.CylinderGeometry(.014,.014,1,8),0,.5,0,alu]]),mat);g.add(grip,arm);g.visible=false;rig.add(g);return{g,grip,arm}});
 return{show,
  // hands: the two controllers. Gives {f, l, t} in radians. rest: the hands may settle, and how they are held now is level. hold: they are busy with the menu, and the handles stay as they were
  read(hands,head,dt,{settle=false,hold=false}={}){const L=hands.find(c=>c.userData.side==='left'),R=hands.find(c=>c.userData.side==='right');let a=head;if(L&&R){v.copy(R.position).sub(L.position);if(Math.hypot(v.x,v.z)>.16){const b=Math.atan2(-v.z,v.x),d=Math.atan2(Math.sin(b-head),Math.cos(b-head));if(Math.abs(d)<1.6)a=b}}
   const d=Math.atan2(Math.sin(a-turned),Math.cos(a-turned));turned=seen?turned+d*Math.min(1,dt*7):a;seen=true;yb.setFromAxisAngle(UP,turned).invert();
   if(hold)return last={...last,body:turned};const o={f:0,l:0,t:0,n:0,body:turned};for(const c of[L,R]){const u=c?.userData;if(!u||u.grab||u.line)continue;q1.copy(yb).multiply(c.quaternion);if(settle||!rest[u.side])(rest[u.side]||=Q()).copy(q1).invert();q2.copy(q1).multiply(rest[u.side]);if(q2.w<0)q2.set(-q2.x,-q2.y,-q2.z,-q2.w);const s=Math.hypot(q2.x,q2.y,q2.z),k=s<1e-6?2:2*Math.atan2(s,q2.w)/s;
     o.n++;o.f-=q2.x*k;o.l+=q2.z*k;if(c===L)o.t=q2.y*k}
   const dead=(x,d)=>Math.abs(x)<d?0:x-Math.sign(x)*d;if(o.n){o.f=dead(o.f/o.n,.03);o.l=dead(o.l/o.n,.03)}o.t=dead(o.t,.05);return last=o},
  // the two arms, from the sides of the pack to the hands
  draw(hands,on,cam){hands.forEach((c,i)=>{const s=show[i],u=c.userData;s.g.visible=on&&!!u.side&&!u.grab&&!u.line;if(!s.g.visible)return;s.grip.position.copy(c.position);s.grip.quaternion.copy(c.quaternion);const g=u.side==='left'?-1:1;w.set(g*.24,-.42,.16).applyAxisAngle(UP,turned).add(cam.position);v.set(0,-.07,.01).applyQuaternion(c.quaternion).add(c.position);s.arm.position.copy(w);v.sub(w);const l=v.length();s.arm.scale.set(1,l,1);s.arm.quaternion.setFromUnitVectors(UP,v.divideScalar(l||1))})}}}
