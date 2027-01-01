// The canting helm's own controls: the ring, its switch, GO, TAKE, STOP under its guard, the seven dials, the seat's swing knob, the throttle on the edge and the two BOW buttons, after the helm design's handoff
// (Justine, 31 December 2026). The shapes come from the boat file, where each is a moving part of the helm. Touching the ring or the throttle takes control here, as at the wet helms
// What nobody has tried in the hand yet is in RULE: the turn that waits for GO (degrees), how long it waits (seconds), a pulse of the thruster (seconds), a mark counts as reached (nautical miles)
export const RULE={wait:20,lapse:15,pulse:1,near:.03,rim:.115,gear:4};
const D=Math.PI/180,NM=1852,KN=.5144,mod=a=>((a%360)+360)%360,dif=a=>mod(a+180)-180,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),p3=a=>String(Math.round(mod(a))%360).padStart(3,'0')+'°';
const DIALS=['BEARING','DISTANCE','RANGE','PAGE','ITEM','FEEL','DIM'],SWING=['free','damped','locked'];
export function makeDesk({T,mv,sim,ST,scene,panels,hint,pulse}){
 const V=()=>new T.Vector3(),a=V(),b=V(),c=V(),m4=new T.Matrix4(),q4=new T.Quaternion(),H=mv.helm,P={},all=[];
 const S={pend:null,wp:[],leg:{b:null,d:1},follow:false,mark:false,used:-1e9,feel:.5,dim:1,stop:false,swing:1,was:null,at:null};
 // a part: m is where it is now, in the boat's axes, since the helm swings. real is the moving part itself
 const part=(name,kind,{at,...more}={})=>{const r=mv[name];if(!r)return null;const box=new T.Box3().setFromObject(r.g),lo=box.min,hi=box.max,rest=at?at(r,lo,hi):r.o.clone(),p={kind,side:'seat',seat:1,real:r,rest,at:rest.clone(),m:{g:r.g,o:r.o.clone(),k:r.k.clone(),grip:rest.clone(),lim:r.lim,a:0,r:0},v:0,on:0,small:1,a:0,show:0,...more};P[name.slice(5)]=p;all.push(p);ST.parts.push(p);return p};
 const mid=(r,lo,hi)=>lo.clone().add(hi).multiplyScalar(.5);
 H.g.updateMatrixWorld(true);{const keep=H.g.matrix.clone();H.g.matrix.identity();H.g.updateMatrixWorld(true);
  part('helm ring','ring',{turn:1,rim:RULE.rim});part('helm mode','switch',{at:mid,w:.02});part('helm go','go',{btn:1});part('helm take','take',{btn:1});
  const g=part('helm stop guard','stop guard',{at:(r,lo,hi)=>a.set((lo.x+hi.x)/2,hi.y,lo.z+.008).clone(),open:100});const st=part('helm stop','stop',{btn:1,guard:g});
  DIALS.forEach((n,i)=>part('helm dial '+(i+1),'dial',{turn:1,n:i,w:.02}));part('helm swing','swing',{w:.018});
  part('helm throttle','throttle',{at:(r,lo,hi)=>a.set((lo.x+hi.x)/2,hi.y-.015,(lo.z+hi.z)/2).clone(),lo:-35,hi:35,w:.03});part('helm bow port','bow',{btn:1,d:1});part('helm bow starboard','bow',{btn:1,d:-1});
  H.g.matrix.copy(keep);H.g.updateMatrixWorld(true)}
 const lamp=c=>{const o=new T.Mesh(new T.CircleGeometry(.005,20).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:c,toneMapped:false}));o.visible=false;H.g.add(o);return o},L={take:lamp(0x58e08c),go:lamp(0xffb52e)};
 if(P.take)L.take.position.copy(P.take.real.o).y+=.0012;if(P.go)L.go.position.copy(P.go.real.o).add(a.set(0,.0012,.015));
 // ---- what the controls do
 const mine=()=>{if(ST.ctl){ST.ctl='';hint('The canting helm has control')}};
 // would this heading take the wind through the bow or the stern? Under sail only
 const across=to=>{if(sim.mode!=='sail')return'';const r=dif(sim.psi-sim.twd),e=r+dif(to-sim.psi);return r*e<0?'through the wind':Math.abs(e)>180?'through a jibe':''};
 const steerTo=h=>{sim.want=S.was=mod(h);sim.hold='';sim.auto=true},toMark=()=>{const w=S.wp[0];return mod(Math.atan2(-(w.x-sim.x),w.z-sim.z)/D)},range=w=>Math.hypot(w.x-sim.x,w.z-sim.z)/NM;
 const end=()=>{S.follow=false;S.mark=false};
 const from=()=>S.wp.at(-1)||sim,cursor=()=>{const f=from(),h=S.leg.b*D;return{x:f.x-Math.sin(h)*S.leg.d*NM,z:f.z+Math.cos(h)*S.leg.d*NM}},live=()=>S.leg.b!==null&&sim.t-S.used<90&&sim.t>=S.used,legs=()=>{if(S.leg.b===null)S.leg.b=Math.round(mod(sim.psi));S.used=sim.t};
 function manual(){sim.auto=false;sim.wheel=S.wh=sim.rud*10;S.pend=null;end()}
 // the ring, in degrees, clockwise positive. The heading goes round for ever, the rudder stops at its ends. Returns how strongly a hand should feel it, 0 to 1
 function ring(d){mine();if(!sim.auto){const z=sim.wheel,w=cl(z+d*10/RULE.gear,-350,350);sim.wheel=S.wh=w;P.ring.show-=(w-z)/10*RULE.gear;const v=Math.min(1,(sim.u/KN/7)**2);return z*w<0||z&&!w?.6:Math.abs(w)===350&&z===w?.8:(1.5+S.feel*20*Math.abs(sim.rud)/35*v)/21.5}
  P.ring.show-=d;end();const h=mod((S.pend?S.pend.h:sim.want)+d),far=Math.abs(dif(h-sim.psi))>RULE.wait,x=across(h);if(far||x)S.pend={h,t:sim.t,x};else{S.pend=null;steerTo(h)}return .12}
 const nextMark=()=>{const h=toMark(),x=across(h);if(x){S.mark=x;hint(`The next mark is at ${p3(h)}, ${x}. Press GO for the turn`,6);return}S.mark=false;steerTo(h)};
 function go(){mine();if(S.pend){steerTo(S.pend.h);hint(`Turning to ${p3(S.pend.h)}`);S.pend=null}
  else if(S.wp.length&&(!S.follow||S.mark)){S.follow=true;S.mark=false;steerTo(toMark());hint(`Following the route, ${p3(sim.want)} to the first mark`)}
  else hint(S.follow?'Already following the route':'Nothing is waiting for GO. It confirms a big turn, or starts a route that is plotted',6)}
 const DO=[
  d=>{legs();S.leg.b=mod(S.leg.b+d)},d=>{legs();S.leg.d=cl(S.leg.d+d/240,.05,9)},
  (d,p)=>step(p,d,30,n=>{const s=panels().S;s.ri=cl(s.ri+n,0,5)}),(d,p)=>step(p,d,30,n=>panels().page(n)),(d,p)=>step(p,d,24,n=>panels().item(n)),
  d=>{S.feel=cl(S.feel+d/270,0,1)},d=>{S.dim=cl(S.dim+d/270,0,1)}],
 TAP=[()=>{if(!S.wp.length){S.leg.b=null;hint('No marks left on the route');return}S.wp.pop();S.used=sim.t;if(!S.wp.length)end();hint(`Last mark removed, ${S.wp.length} left`)},
  ()=>{legs();S.wp.push(cursor());hint(`Mark ${S.wp.length} set. Turn for the next leg, or press GO to follow the route`,6)},
  ()=>{const s=panels().S;s.lay=(s.lay+1)%3},()=>{const s=panels().S;if(s.page)s.hull=!s.hull;else hint('The whole boat has one view only. Turn PAGE first')},()=>{if(!panels().wrong())hint('Every reading is within its limits')},
  ()=>hint('FEEL only turns'),()=>panels().colors()];
 const step=(p,d,n,f)=>{p.v+=d;while(Math.abs(p.v)>=n){const s=Math.sign(p.v);p.v-=s*n;f(s)}};
 function turn(p,d){if(!d)return 0;if(p.kind==='ring')return ring(d);p.show-=d;DO[p.n](d,p);return .12}
 function press(p){switch(p.kind){
  case'ring':case'dial':break;
  case'switch':mine();if(sim.auto){manual();hint('By hand: the ring is the rudder now')}else{S.pend=null;end();steerTo(sim.psi);hint(`The ring sets the heading. Holding ${p3(sim.psi)}`)}break;
  case'go':p.on=1;go();break;
  case'take':p.on=1;if(ST.ctl){mine();manual();hint('The canting helm has control, by hand')}else hint('This helm has control already');break;
  case'stop guard':p.on=p.on?0:1;break;
  case'stop':p.on=1;S.stop=!S.stop;if(S.stop){sim.throttle=0;pulse(0)}hint(S.stop?'Motor and thruster stopped. Press STOP again to release':'STOP is released, the throttle is in neutral',6);break;
  case'swing':S.swing=(S.swing+1)%3;sim.helm=SWING[S.swing];hint(['The seat swings free','The seat swings, damped by its motor','The seat is locked where it is'][S.swing]);break;
  case'throttle':mine();p.v=sim.throttle*35;break;
  case'bow':p.on=1;if(S.stop)hint('Stopped. Press STOP again to release it');else{mine();pulse(p.d)}}return true}
 const tap=p=>{if(p.kind==='dial')TAP[p.n]();else if(p.kind==='ring')hint(sim.auto?'Drag the ring round to set the heading':'Drag the ring round to steer')};
 function say(p){const s=sim,pn=panels?.()?.S,i=p.n;switch(p.kind){
  case'ring':return s.auto?S.pend?`Ring: new heading ${p3(S.pend.h)}${S.pend.x?', '+S.pend.x:''}. Press GO`:`Ring: heading ${p3(s.want)}${S.follow?', from the route':''}`:`Ring: rudder ${Math.abs(s.wheel/10).toFixed(0)}° ${Math.abs(s.wheel)<5?'':s.wheel<0?'to port':'to starboard'}`.trim();
  case'switch':return s.auto?'Switch: the ring sets the heading. Change to by hand':'Switch: the ring is the rudder. Change to a heading';
  case'go':return S.pend?`GO: turn to ${p3(S.pend.h)}`:S.follow&&!S.mark?'GO: following the route':S.wp.length?'GO: follow the route':'GO: for big turns and routes';
  case'take':return ST.ctl?'TAKE: steer from this seat':'TAKE: this helm has control';case'stop guard':return p.on?'Close the guard':'Lift the guard over STOP';case'stop':return S.stop?'STOP is on. Press to release':'STOP: motor and thruster';
  case'swing':return`Seat: ${s.helm==='level'?'leveled by its motor':s.helm}. Change`;case'bow':return`BOW: one pulse to ${p.d>0?'port':'starboard'}`;
  case'dial':return DIALS[i]+': '+[()=>(S.leg.b===null?'the next leg':p3(S.leg.b))+'. Press: remove a mark',()=>S.leg.d.toFixed(2)+' nm. Press: set a mark',()=>[.25,.5,1,2,4,8][pn.ri]+' nm. Press: '+['show land','show shallows too','boats and marks only'][pn.lay],()=>'systems. Press: hull or diagram',()=>'sensors. Press: next one out of limits',()=>`${Math.round(S.feel*100)}%, how hard the ring pushes back`,()=>`screens at ${Math.round(35+65*S.dim)}%. Press: night colors`][i]()}return''}
 // ---- where the parts are, and how they stand. Called once in a frame, after the helm has swung
 function pose(near){const M=H.g.matrix;for(const p of all){const r=p.real;r.g.visible=near;if(!near)continue;let w=0,sl=0;
   if(p.kind==='switch'){w=sim.auto?0:44;sl=1}else if(p.btn){w=p.on*2;sl=1}else if(p.kind==='stop guard')w=p.on*p.open;else if(p.kind==='throttle')w=sim.throttle*35;else if(p.kind==='swing')w=(1-S.swing)*45;else w=p.show;
   p.a+=p.turn?w-p.a:(w-p.a)*.35;if(Math.abs(w-p.a)<.02)p.a=w;
   if(sl)r.g.matrix.makeTranslation(a.copy(r.k).multiplyScalar(p.a/1000));else r.g.matrix.makeTranslation(r.o.x,r.o.y,r.o.z).multiply(m4.makeRotationAxis(r.k,p.a*D)).multiply(m4.makeTranslation(-r.o.x,-r.o.y,-r.o.z));
   r.g.matrixWorldNeedsUpdate=true;p.m.o.copy(r.o).applyMatrix4(M);p.m.k.copy(r.k).transformDirection(M);p.m.grip.copy(p.rest).applyMatrix4(M);p.at.copy(p.rest);if(!p.turn)p.at.applyMatrix4(r.g.matrix);p.at.applyMatrix4(M)}
  L.take.visible=near&&!ST.ctl;L.go.visible=near&&!!(S.pend||S.mark)&&sim.t%1<.7}
 function update(near){const s=sim;
  // the motor turns the ring along when something else moves the rudder or the heading, unless another station has it
  if(S.stop&&s.throttle){s.throttle=0;hint('Stopped at the canting helm. Its STOP has to be pressed again first',5)}
  if(S.at&&Math.hypot(s.x-S.at[0],s.z-S.at[1])>300){S.wp=[];S.leg.b=null;S.pend=null;end()}S.at=[s.x,s.z];
  if(!s.auto){if(!ST.ctl&&S.auto===false)P.ring.show-=(s.wheel-S.wh)/10*RULE.gear;S.pend=null;end()}
  else if(S.was!==s.want){if(S.was!==null&&S.auto&&!ST.ctl)P.ring.show-=dif(s.want-S.was);S.was=s.want;if(s.hold==='wind')S.pend=null;end()}
  S.auto=s.auto;S.wh=s.wheel;
  if(S.pend&&s.t-S.pend.t>RULE.lapse){P.ring.show+=dif(S.pend.h-s.want);S.pend=null;hint(`No GO, so the heading stays ${p3(s.want)}`,5)}
  if(S.follow){if(range(S.wp[0])<RULE.near){S.wp.shift();if(S.wp.length)nextMark();else{end();hint(`The route is done. Holding ${p3(s.want)}`,6)}}else if(!S.mark){const h=toMark();P.ring.show-=ST.ctl?0:dif(h-s.want);steerTo(h)}}
  pose(near)}
 // ---- hands and pointers. The angle about a part's axis where a line meets its plane, in degrees, clockwise from above
 const flat=(p,o,d)=>{const n=d.dot(p.m.k);if(Math.abs(n)<.05)return null;const t=a.copy(p.m.o).sub(o).dot(p.m.k)/n;return t>0?b.copy(o).addScaledVector(d,t).sub(p.m.o):null},bearing=(p,v)=>{c.set(1,0,0).transformDirection(H.g.matrix);const x=v.dot(c),y=v.dot(c.cross(p.m.k));return Math.atan2(y,x)/D};
 return{S,P,all,RULE,press,tap,turn,say,update,cursor,live,mine,across,
  letUp:p=>{if(p.btn)p.on=0},
  aim(p,o,d){const v=flat(p,o,d);return v?bearing(p,v):null},
  // how far a line passes from the rim, and where on it
  rim(p,o,d,out){const v=flat(p,o,d);if(!v)return 9;const l=v.length();out.copy(v).multiplyScalar(RULE.rim/Math.max(l,1e-4)).add(p.m.o);return Math.abs(l-RULE.rim)},
  rimNear(p,at,out){b.copy(at).sub(p.m.o);b.addScaledVector(p.m.k,-b.dot(p.m.k));out.copy(b).setLength(RULE.rim).add(p.m.o);return out.distanceTo(at)},
  // a hand on the rim: the way it moves along it, in degrees clockwise. g.rim goes round with it
  sweep(p,g,mo){if(!g.rim)g.rim=V().copy(p.hit||p.at).sub(p.m.o).setLength(RULE.rim);c.crossVectors(p.m.k,g.rim).normalize();const d=cl(mo.dot(c)/RULE.rim,-.6,.6);g.rim.applyAxisAngle(p.m.k,d);return-d/D},
  // a wrist on a knob: the twist of the hand about it, in degrees clockwise. turned is the way the rig stands
  twist(p,g,now,turned){if(!g.q){g.q=now.clone();return 0}q4.copy(g.q).invert().premultiply(now);g.q.copy(now);if(q4.w<0)q4.set(-q4.x,-q4.y,-q4.z,-q4.w);a.set(q4.x,q4.y,q4.z).applyQuaternion(turned);return-2*Math.atan2(a.dot(p.m.k),q4.w)/D},
  reset(){S.stop=false;S.pend=null;S.wp=[];S.leg.b=null;end()},
  // for the screens
  get show(){return{pend:S.pend?S.pend.h:null,mark:S.mark,follow:S.follow,wp:S.wp,leg:S.leg.b!==null&&(live()||S.wp.length&&!S.follow)?{...S.leg,...cursor()}:null,stop:S.stop,vmk:S.follow?Math.cos((toMark()-(sim.psi-Math.atan2(sim.vg,sim.ug)/D))*D)*Math.hypot(sim.ug,sim.vg):null}}}}
