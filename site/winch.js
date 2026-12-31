// The winches worked by hand (Justine, 31 December 2026). A sheet that is picked is laid round its own winch in the way that hauls, and a handle stands on that winch. Turned the way the turns
// run it hauls, turned back it does nothing. To ease, the tail is lifted out of the self-tailer and the hand moves toward the winch; let go, it drops back in and holds.
// Which winch serves which sheet, and where the winches stand, comes from `running` in seafolk.json. Boat axes throughout
const KEY={main:'main',main_staysail:'main_staysail',inner_staysail:'fore_staysail',top_foresail:'main_topmast_staysail',jib:'jib',outer_jib:'flying_jib'};
const SAY={winch_jib_port:'port jib winch',winch_jib_stbd:'starboard jib winch',winch_side_port:'port side winch',winch_side_stbd:'starboard side winch',winch_mainsheet:'mainsheet winch',winch_halyard:'winch on the pilothouse wall'};
export const ARM=.25,PULL=.32;// meters: a 10 inch handle, and the line that one full turn brings in, about once round the drum
const TAU=Math.PI*2,N=64,HX=44;
export function makeWinches({T,scene,running,sails,rope,lay,fuse,mat,floor}){
 const V=(a=0,b=0,c=0)=>new T.Vector3(a,b,c),L=[],by={},v1=V(),v2=V(),v3=V(),n1=V(),d1=V();
 for(const w of Object.entries(running?.winches||{})){const[name,o]=w;if(!SAY[name])continue;const c=V(...o.base_center),k=V(...o.axis).normalize(),u=(Math.abs(k.y)>.7?V(0,0,1):V(0,1,0));u.addScaledVector(k,-u.dot(k)).normalize();const v=V().crossVectors(u,k);// a grows clockwise, seen from the top of the drum: v = -k × u
  const out=Math.abs(k.y)>.7?V(-Math.sign(c.x),0,0):V(0,-1,0);out.addScaledVector(k,-out.dot(k)).normalize();
  const W={name,say:SAY[name],c,k,u,v,out,H:o.height,R:o.drum_diameter/2,top:c.clone().addScaledVector(k,o.height),line:null,a:0,held:null,free:false,knob:V(),tail:V(),dirty:true};
  const g=new T.Group(),bar=new T.BoxGeometry(.026,.012,ARM);bar.translate(0,0,ARM/2);g.add(new T.Mesh(fuse([[new T.CylinderGeometry(.024,.024,.03,14),0,.012,0,[.62,.64,.66]],[bar,0,.026,0,[.72,.74,.76]],[new T.CylinderGeometry(.017,.019,.11,12),0,.088,ARM,[.09,.09,.10]],[new T.SphereGeometry(.024,14,10),0,.146,ARM,[.09,.09,.10]]]),mat));
  g.visible=false;g.position.copy(W.top);scene.add(g);W.g=g;W.a=Math.atan2(out.dot(v),out.dot(u))+.6;L.push(W);by[name]=W}
 // one strand for each sheet and winch, in the color of the sheet, unseen until it is picked
 for(const r of sails){const s=running?.sheets?.[KEY[r.q.k]],e=s&&(s.sides?s.sides[r.lead.x>0?'port':'starboard']:s),W=e&&by[e.winch];if(!W)continue;const w=rope(N,.0075,r.col,{q:r.q,i:r.i,W,way:e.route.map(p=>V(...p)),turn:1});w.mesh.visible=false;(W.strands||=[]).push(w)}
 const at=(W,a,r,h,o)=>o.copy(W.c).addScaledVector(W.k,h).addScaledVector(W.u,Math.cos(a)*r).addScaledVector(W.v,Math.sin(a)*r),flat=(W,p)=>p.addScaledVector(W.k,-p.dot(W.k)),ang=(W,n)=>Math.atan2(n.dot(W.v),n.dot(W.u));
 // where a line from (or to) the point p touches a circle of radius r, running clockwise
 const touchAt=(W,p,r,sg)=>{d1.copy(W.c).sub(p).multiplyScalar(sg);flat(W,d1).normalize();for(let j=0;j<3;j++){n1.crossVectors(W.k,d1);v3.copy(W.c).addScaledVector(n1,r).sub(p).multiplyScalar(sg);flat(W,v3).normalize();d1.copy(v3)}n1.crossVectors(W.k,d1);return ang(W,n1)};
 const place=W=>{const g=W.g;v1.set(0,0,0).addScaledVector(W.u,Math.cos(W.a)).addScaledVector(W.v,Math.sin(W.a));v2.crossVectors(W.k,v1);g.matrix.makeBasis(v2,W.k,v1);g.quaternion.setFromRotationMatrix(g.matrix);W.knob.copy(W.top).addScaledVector(v1,ARM).addScaledVector(W.k,.095)};
 function draw(W,s){const P=s.pts,H=W.H,r=W.R*1.05+.0075,end=s.way[s.way.length-1];let far=null;for(let i=s.way.length-1;i>=0&&!far;i--){v1.copy(s.way[i]).sub(W.c);if(flat(W,v1).length()>W.R*1.7)far=s.way[i]}
  const a0=touchAt(W,far||end,r,1),X=W.free?W.held:null;let a1=X?touchAt(W,X,r,-1):ang(W,n1.crossVectors(W.k,W.out));const least=X?2.6:3.7;a1=a0+((a1-a0)%TAU+TAU)%TAU;while(a1-a0<least*TAU)a1+=TAU;
  const G=TAU*.75,J=TAU*.16,h0=.30*H,h1=.60*H,hj=.78*H,D=a1-a0-(X?0:G+J);
  if(far===end)P[0].copy(end);else at(W,a0,r,h0,P[0]);
  for(let j=0;j<HX;j++){const a=a0+(a1-a0)*j/(HX-1),b=a-a0;if(b<=D+1e-6)at(W,a,r,h0+(h1-h0)*b/D,P[j+1]);else if(b<D+J){const f=(b-D)/J;at(W,a,r+W.R*.62*Math.sin(f*Math.PI),h1+(hj-h1)*f,P[j+1])}else at(W,a,r,hj,P[j+1])}
  const E=P[HX],m=N-1-HX;let from=E,j0=1;if(X){for(let j=1;j<=6;j++)P[HX+j].copy(E).lerp(X,j/6);from=X;j0=7}
  if(s.low==null){v1.copy(E).addScaledVector(W.out,.14);v1.y+=.02;s.low=E.y+.02-floor(v1)+.012}
  // the loose end: out a little, then down, and along the deck once it gets there
  const n=m-j0+1;for(let j=0;j<n;j++){const f=(j+1)/n,p=P[HX+j0+j];p.copy(from).addScaledVector(X?v2.set(0,0,0):W.out,Math.abs(W.out.y)>.5?0:.15*(1-Math.exp(-4*f))).addScaledVector(W.k,W.k.y>.7?0:.02*f);let y=from.y-.44*Math.pow(f,1.4);if(y<s.low){p.addScaledVector(W.out,s.low-y);y=s.low}p.y=y}
  W.tail.copy(P[HX+6]);lay(s)}
 const api={L,by,
  // the winch a sheet goes to, and the sheet laid round it
  of:(q,i)=>L.find(W=>W.strands?.some(s=>s.q===q&&s.i===i)),
  pick(q,i){const W=api.of(q,i);if(!W)return null;const s=W.strands.find(s=>s.q===q&&s.i===i),was=W.line;if(was===s)return{W,same:true};if(was)was.mesh.visible=false;W.line=s;W.held=null;W.free=false;W.dirty=true;s.mesh.visible=true;W.g.visible=true;return{W,off:was}},
  drop(W){if(W.line)W.line.mesh.visible=false;W.line=W.held=null;W.free=false;W.g.visible=false},
  // the handle turned by da, clockwise above zero: gives the line it brings in, in meters
  crank(W,da){W.a+=da;place(W);return W.line&&da>0?da/TAU*PULL:0},
  // the angle of a point about the winch
  angle:(W,p)=>{v1.copy(p).sub(W.c);return ang(W,flat(W,v1))},
  // what is near a point, or along a ray: the handle or the tail
  touch(p){let b=null,bd=1;for(const W of L){if(!W.line)continue;const d=W.knob.distanceTo(p)/.13;if(d<bd){bd=d;b={cr:W,hand:1}}if(W.held)continue;const P=W.line.pts;for(let j=HX+1;j<HX+12;j+=2){const e=P[j].distanceTo(p)/.09;if(e<bd){bd=e;b={tl:W,hand:1}}}}return b},
  aim(ray,far,w0,w1){let b=null,bd=1;const near=(p,h,z)=>{v1.copy(p).sub(ray.origin);const t=v1.dot(ray.direction);if(t<.05||t>far)return;const d=Math.sqrt(Math.max(0,v1.lengthSq()-t*t))/Math.max(w0,t*w1)*z;if(d<bd){bd=d;b={...h,off:d}}};for(const W of L){if(!W.line)continue;near(W.knob,{cr:W},.7);if(!W.held)for(let j=HX+2;j<HX+14;j+=3)near(W.line.pts[j],{tl:W},1.2)}return b},
  // the tail in a hand. Lifted off the jaws it is free; then every bit nearer to the winch lets as much out. Gives the meters to let out
  hold(W){W.held=W.tail.clone();W.from=W.held.clone();W.free=false;W.dirty=true},
  carry(W,d,quick){if(!W.held)return 0;const was=W.held.distanceTo(W.top);W.held.add(d);v1.copy(W.held).sub(W.from);W.dirty=true;if(!W.free){if(quick||v1.dot(W.k)>.05||v1.length()>.16){W.free=true;W.just=true}return 0}
   v1.copy(W.held).sub(W.top);const l=v1.length();if(l<W.R*1.6)W.held.copy(W.top).addScaledVector(v1,W.R*1.6/Math.max(l,1e-3));return Math.max(0,was-W.held.distanceTo(W.top))},
  let(W){W.held=null;W.free=false;W.dirty=true},
  update(){for(const W of L){const s=W.line;if(!s)continue;if(s.q.lead.length>1&&!(s.q.set>.04)){api.drop(W);continue}if(W.dirty||!s.laid||!s.shown){W.dirty=false;place(W);draw(W,s)}}}};
 return api}
