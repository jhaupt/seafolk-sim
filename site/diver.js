// A visitor. Stay in the cabin for a while and a diver comes flapping round a corner behind you, says her piece and leaves again. Justine's idea (28 December 2026).
// Nothing on the menus or in the key lists tells of her. She is a joke, and also the saleswoman: Virtual Justine. Her shape is in diver.bin, made by tools/make_diver.py.
// The address of the page with #diver at the end brings her within seconds, to look at her without the wait.
import * as T from 'three';
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cl=(x,a,b)=>x<a?a:x>b?b:x,ease=x=>x*x*(3-2*x),turnTo=a=>Math.atan2(Math.sin(a),Math.cos(a));
// WAIT: seconds in the cabin, all visits together, before she comes. SAY: her words, and how many seconds of being looked at each needs
export const WAIT=90,MAIL=['justine.haupt','gmail.com'].join('@'),SUBJECT='seafolk';
const SAY=[[`Hello! I'm Virtual Justine, the designer of this schooner.`,5],[`If you're interested in helping build this boat in real life, please contact the real Justine at ${MAIL} with the subject "${SUBJECT}".`,13]];
const CELL=.2,PACE=.52,STEP=.40; // meters: the grid she finds her way on, a second, and each step
export function makeDiver({scene,U,SKY,unpack,cast,solve,ground,room,pass,doors,lamps,flop,quick=false}){
 // ---- where one can walk below, worked out a little at a time from the walls themselves, so that it follows the boat as the design changes
 const cells=new Map(),key=(x,z)=>Math.round(x/CELL)+','+Math.round(z/CELL);let todo=null;
 function* survey(from){const p0=from.clone();p0.y-=ground(p0);p0.x=Math.round(p0.x/CELL)*CELL;p0.z=Math.round(p0.z/CELL)*CELL;const Q=[p0];cells.set(key(p0.x,p0.z),{p:p0,to:[]});
  while(Q.length){const p=Q.shift(),c=cells.get(key(p.x,p.z));for(const[x,z]of[[1,0],[-1,0],[0,1],[0,-1]]){const n=V3(p.x+x*CELL,p.y,p.z+z*CELL),k=key(n.x,n.z),e=cells.get(k);if(e){if(Math.abs(e.p.y-p.y)<.3)c.to.push(e);continue}
    const s=n.clone();solve(s,1.7);if(s.distanceTo(n)>.06)continue;const g=ground(n);if(g>.35||g<-.35)continue;n.y-=g;if(n.y>1.7||room(n)<1.72)continue;const d={p:n,to:[c]};cells.set(k,d);c.to.push(d);Q.push(n)}yield}
  for(const c of cells.values())c.tight=4-Math.min(4,c.to.length)}
 const near=p=>{let b=null,d=1.3;for(const c of cells.values()){const e=Math.hypot(c.p.x-p.x,c.p.z-p.z)+Math.abs(c.p.y-p.y)*.5;if(e<d){d=e;b=c}}return b};
 // the length of the way from here to everywhere. It keeps off the walls where it can, and off the one who is standing there
 function reach(from,eye){const D=new Map([[from,0]]),back=new Map(),Q=[from];while(Q.length){let i=0;for(let j=1;j<Q.length;j++)if(D.get(Q[j])<D.get(Q[i]))i=j;const c=Q.splice(i,1)[0];for(const n of c.to){const near_=eye?Math.max(0,.75-Math.hypot(n.p.x-eye.x,n.p.z-eye.z)):0,d=D.get(c)+CELL*(1+.35*n.tight)+near_*3;if(d<(D.get(n)??1e9)){if(!D.has(n)||!Q.includes(n))Q.push(n);D.set(n,d);back.set(n,c)}}}return{D,back}}
 // room to stand at a point: every corner of the square of the grid that it is in
 const free=(x_,z_)=>{const a=Math.floor(x_/CELL),b=Math.floor(z_/CELL),e=.03;for(const i of[0,1])for(const j of[0,1])if(Math.abs(x_/CELL-a-1+i)>e&&Math.abs(z_/CELL-b-1+j)>e&&!cells.has((a+i)+','+(b+j)))return false;return true};
 const way=(r,to)=>{const P=[];for(let c=to;c;c=r.back.get(c))P.unshift(c.p.clone());for(let k=0;k<3;k++)for(let i=1;i<P.length-1;i++){const x_=(P[i-1].x+2*P[i].x+P[i+1].x)/4,z_=(P[i-1].z+2*P[i].z+P[i+1].z)/4;if(free(x_,z_)){P[i].x=x_;P[i].z=z_}}return P};
 // ---- her shape and bones
 const grp=new T.Group(),turn=new T.Quaternion(),UP=V3(0,1,0);grp.visible=false;scene.add(grp);let bones=null,B={},R0={},mesh=null,asked=false;
 const LU={...U,lp:{value:[V3(),V3(),V3()]},lw:{value:[0,0,0]},fade:{value:1}};
 async function load(){asked=true;try{const r=await fetch('diver.bin');if(!r.ok)throw Error(r.status);const b=await unpack(await r.blob()),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),at=4+n,g=new T.BufferGeometry(),a=(C,k,m,s,norm)=>new T.BufferAttribute(new C(b.slice(at+H[k],at+H[k]+H.count*m*s)),m,norm);
   const p=new Int16Array(b.slice(at+H.p,at+H.p+H.count*8)),q=new Float32Array(H.count*3),mk=new Float32Array(H.count);for(let i=0;i<H.count;i++){mk[i]=p[i*4+3]/1e4;for(let j=0;j<3;j++)q[i*3+j]=p[i*4+j]/1e4}g.setAttribute('mark',new T.BufferAttribute(mk,1));LU.trim={value:V3(...H.trim)};g.setAttribute('position',new T.BufferAttribute(q,3));g.setAttribute('normal',a(Int8Array,'n',4,1,true));g.setAttribute('col',a(Uint8Array,'c',4,1,true));g.setAttribute('skinIndex',a(Uint8Array,'b',4,1,false));g.setAttribute('skinWeight',a(Uint8Array,'w',4,1,true));g.setIndex(new T.BufferAttribute(new Uint32Array(b.slice(at+H.i,at+H.i+H.tri*12)),1));
   bones=H.bones.map(([name,up,x])=>{const o=new T.Bone(),w=V3(...x);o.name=name;R0[name]=w;B[name]=o;return o});H.bones.forEach(([name,up,x],i)=>{if(up<0)bones[i].position.set(...x);else{bones[i].position.copy(V3(...x).sub(V3(...H.bones[up][2])));bones[up].add(bones[i])}});
   mesh=new T.SkinnedMesh(g,new T.ShaderMaterial({uniforms:LU,vertexShader:`attribute vec4 col,normal4;attribute float mark;varying float mk;varying vec4 k;varying vec3 n,w;varying float g;
#include <common>
#include <skinning_pars_vertex>
void main(){k=col;mk=mark;g=normal4.w;
#include <skinbase_vertex>
vec3 objectNormal=normal4.xyz;
#include <skinnormal_vertex>
vec3 transformed=position;
#include <skinning_vertex>
vec4 p=modelMatrix*vec4(transformed,1.);w=p.xyz;n=mat3(modelMatrix)*objectNormal;gl_Position=projectionMatrix*viewMatrix*p;}`,
    // the light of the three nearest cabin lamps and a little from everywhere, and a wet shine
    fragmentShader:SKY+`uniform float lamp;uniform vec3 lp[3];uniform float lw[3];uniform vec3 trim;varying float mk;varying vec4 k;varying vec3 n,w;varying float g;void main(){vec3 N=normalize(n),V=normalize(cameraPosition-w);float mw=max(fwidth(mk),1e-5);vec3 c=mix(k.rgb*k.rgb,trim,smoothstep(-mw,mw,mk)),E=amb*amb*(.10+.05*N.y)+lamp*vec3(1.,.80,.55)*(.17+.05*N.y),s=vec3(0.);
for(int i=0;i<3;i++){vec3 d=lp[i]-w;float q=dot(d,d);d/=sqrt(q);float f=lw[i]*lamp/(1.+q*.55);vec3 l=vec3(1.34,1.0,.66)*f;E+=l*pow(max(0.,dot(N,d)*.5+.5),1.6)*.85;s+=l*(pow(max(0.,dot(N,normalize(d+V))),mix(10.,120.,g))*g*mix(.25,1.3,g));}
float r=pow(1.-max(0.,dot(N,V)),4.);E*=mix(.25,1.,k.a);s+=(vec3(.62,.68,.74)*amb*amb*.25+vec3(1.,.8,.6)*lamp*.14)*r*g;gl_FragColor=vec4(tone(c*E+s*k.a),1.);}`}));
   g.setAttribute('normal4',g.attributes.normal);mesh.frustumCulled=false;mesh.add(bones[0]);mesh.updateMatrixWorld(true);mesh.bind(new T.Skeleton(bones));grp.add(mesh);grp.scale.setScalar(H.scale)}catch(e){console.warn('no visitor',e)}}
 // a soft dark patch, so that she stands on the floor
 const spot=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-8,vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 q;void main(){float r=1.-dot(q,q);gl_FragColor=vec4(0.,0.,0.,r>0.?r*r*.5:0.);}'}));spot.position.y=.012;spot.scale.set(.85,1,1.0);grp.add(spot);
 // ---- the bubble
 const W=1024,HH=512,cv=document.createElement('canvas');cv.width=W;cv.height=HH;const x=cv.getContext('2d'),tex=new T.CanvasTexture(cv);tex.anisotropy=4;
 const bub=new T.Mesh(new T.PlaneGeometry(1,HH/W),new T.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));bub.renderOrder=30;bub.visible=false;scene.add(bub);let box=[0,0,0,0];
 function write(t){x.clearRect(0,0,W,HH);let z=62,L=[];for(;z>30;z-=2){x.font=`500 ${z}px system-ui,sans-serif`;L=[''];for(const w of t.split(' ')){const a=L[L.length-1],b=a?a+' '+w:w;if(x.measureText(b).width>W-130&&a)L.push(w);else L[L.length-1]=b}if(L.length*z*1.28<HH-130&&L.every(l=>x.measureText(l).width<=W-120))break}
  const h=L.length*z*1.28+64,w=Math.max(...L.map(l=>x.measureText(l).width))+96,l=(W-w)/2,y=HH-62-h;box=[l/W,y/HH,(l+w)/W,(HH-62)/HH];x.beginPath();x.roundRect(l,y,w,h,46);x.moveTo(W/2-34,HH-64);x.lineTo(W/2-8,HH-8);x.lineTo(W/2+30,HH-64);x.closePath();x.fillStyle='#fdfbf4';x.strokeStyle='#143049';x.lineWidth=9;x.lineJoin='round';x.stroke();x.fill();
  x.fillStyle='#143049';x.textAlign='center';x.textBaseline='middle';L.forEach((l,i)=>x.fillText(l,W/2,y+32+z*1.28*(i+.5)));tex.needsUpdate=true}
 // ---- how she moves. ph counts steps, amp is how much of a walk it is, both feet are set by where they stand on the floor
 const q=new T.Quaternion(),q2=new T.Quaternion(),e=new T.Euler(),m=new T.Matrix4(),m2=new T.Matrix4(),a=V3(),b=V3(),c=V3(),d=V3(),X=V3(),Y=V3(),Z=V3();
 const s={state:'away',t:0,in:0,said:0,page:-1,look:0,pos:V3(),yaw:0,y:0,path:null,i:0,ph:0,amp:0,fin:[0,0],finv:[0,0],lift:[0,0],down:[true,true],blink:2,wave:0,talk:0,hx:0,hy:0,arms:[0,0,0,0],tries:0,lost:0,goal:null};
 // a limb of two bones from its root at A to T, bent toward pole. World here is her own axes
 const frame=(y,p,o)=>{Y.copy(y).normalize();X.crossVectors(Y,p).normalize();Z.crossVectors(X,Y);return o.makeBasis(X,Y,Z)};
 function limb(up,lo,A,T_,pole,Qp){const l1=R0[up].distanceTo(R0[lo.n]),l2=R0[lo.n].distanceTo(R0[lo.e]);d.copy(T_).sub(A);const L=cl(d.length(),.1,(l1+l2)*.998);d.normalize();const k=(l1*l1+L*L-l2*l2)/(2*L),h=Math.sqrt(Math.max(0,l1*l1-k*k));b.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();c.copy(A).addScaledVector(d,k).addScaledVector(b,h);
  const set=(n,from,to,r0,r1,P)=>{frame(a.copy(to).sub(from),b,m);const Q=new T.Quaternion().setFromRotationMatrix(m);frame(a.copy(r1).sub(r0),V3(0,0,1),m2);Q.multiply(q2.setFromRotationMatrix(m2).invert());B[n].quaternion.copy(P).invert().multiply(Q);return Q};
  const K=c.clone(),E_=A.clone().addScaledVector(d,L),pb=b.clone(),q1=set(up,A,K,R0[up],R0[lo.n],Qp);b.copy(pb);return set(lo.n,K,E_,R0[lo.n],R0[lo.e],q1)}
 const eu=(n,x_,y_,z_)=>B[n].quaternion.setFromEuler(e.set(x_,y_,z_));
 function pose(dt,head){const A=s.amp,w=s.ph*Math.PI,sway=Math.sin(w)*A,t=performance.now()/1e3,br=Math.sin(t*1.7)*.012;
  // hips: over the foot that stands, sinking a little, and turned out with every step
  const H=B.hips;H.position.set(-sway*.055,R0.hips.y-.035-.018*Math.abs(Math.cos(w))*A,-.01);H.quaternion.setFromEuler(e.set(.05*A,.10*Math.cos(w)*A,sway*.07));
  eu('spine',.03*A+br,-.08*Math.cos(w)*A,-sway*.06);eu('chest',.05*A-br,-.10*Math.cos(w)*A,-sway*.05);
  // legs
  for(const[i,S,g]of[[0,'L',1],[1,'R',-1]]){const u=((s.ph/2+(i?.5:0))%1+1)%1,st=.56;let z,y=0,pt=0;if(u<st){z=.5-u/st;}else{const v=(u-st)/(1-st);z=-.5+ease(v);y=Math.pow(Math.sin(Math.PI*Math.min(1,v*1.02)),.8)*.27;pt=(v<.55?.42*Math.sin(Math.PI*v/.55):-.30*Math.sin(Math.PI*(v-.55)/.45))}
   z*=STEP*2*st*A;y*=A;pt*=A;const on=y<.012;if(on&&!s.down[i]&&A>.25)flop(grp,i,A);s.down[i]=on;
   const T_=V3(g*(R0.footL.x+.035),R0.footL.y+y,z-.02),G=R0['leg'+S].clone().sub(R0.hips).applyQuaternion(H.quaternion).add(H.position),yaw=g*.30;
   const Q=limb('leg'+S,{n:'shin'+S,e:'foot'+S},G,T_,V3(Math.sin(yaw)*1.2,.15,1),H.quaternion);q.setFromEuler(e.set(pt,yaw,0,'YXZ'));e.order='XYZ';B['foot'+S].quaternion.copy(Q).invert().multiply(q);
   // the blade: a springy thing that lags behind the foot, droops, slaps the floor and shivers
   const v=(y-s.lift[i])/Math.max(dt,.004);s.lift[i]=y;const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let k=0;k<n;k++){s.finv[i]+=(-260*(s.fin[i]-(y>.02?.22:0))-9*s.finv[i]+v*(v>0?52:30))*h;s.fin[i]+=s.finv[i]*h}
   const lo=Math.asin(cl((R0.finL.y+y*.98-.01)/.43,-.2,1))-pt;if(s.fin[i]>lo){s.fin[i]=lo;if(s.finv[i]>0)s.finv[i]*=-.35}s.fin[i]=cl(s.fin[i],-.7,1);eu('fin'+S,s.fin[i],0,0)}
  // arms: held out like a tightrope walker's when she walks, one waves hello, and they talk when she does
  const talk=s.talk,wv=s.wave,g1=.5+.5*Math.sin(t*2.1),g2=.5+.5*Math.sin(t*1.7+1);
  const aim=[.34*A+.05+talk*.10*g2,.34*A+.05+talk*.14*g1+wv*1.75,-.25*A-.10-talk*(.45+.35*g2),-.25*A-.10-talk*(.50+.5*g1)-wv*.35];for(let i=0;i<4;i++)s.arms[i]+=(aim[i]-s.arms[i])*Math.min(1,dt*6);const[r,l,f1,f2]=s.arms;
  eu('armL',-.10*Math.sin(w)*A-.15*talk,0,r+sway*.12);eu('foreL',f1*1.5,-.3*talk,.05);eu('handL',-.1,0,.25*A);
  eu('armR',.10*Math.sin(w)*A-.15*talk-.2*wv,0,-l+sway*.12);eu('foreR',f2*1.5*(1-wv),.3*talk,-wv*(.95+.42*Math.sin(t*9)));eu('handR',-.1,-wv*1.2,-.25*A-wv*.2*Math.sin(t*9-.6));
  // the head finds the one she is talking to
  a.copy(head).sub(grp.position).applyQuaternion(q.copy(grp.quaternion).invert());const far=Math.hypot(a.x,a.z),ty=Math.atan2(a.x,a.z),hy=s.look&&Math.abs(ty)<2?cl(ty,-1.15,1.15):0,hx=s.look?cl(-Math.atan2(a.y-1.42,far),-.5,.5):.10*A;s.hy+=(hy-s.hy)*Math.min(1,dt*5);s.hx+=(hx-s.hx)*Math.min(1,dt*5);
  eu('neck',s.hx*.35-.04*A,s.hy*.4,sway*.05);eu('head',s.hx*.65+talk*.03*Math.sin(t*3.1),s.hy*.6,sway*.06+talk*.04*Math.sin(t*1.9));
  {const o_=Math.min(1,talk*1.3*(.12+.95*Math.max(0,Math.sin(t*13)*Math.sin(t*5.3+1))));B.jaw.scale.set(1,o_,1).multiplyScalar(o_>.05?1:.001)}s.blink-=dt;if(s.blink<-.14)s.blink=1.5+Math.random()*4;{const o_=s.blink<0?Math.sin(Math.PI*cl(-s.blink/.14,0,1)):0;B.lids.scale.set(1,o_,1).multiplyScalar(o_>.1?1:.001)}} // both shut away to a point inside her head when not in use
 // ---- can they see that spot, or her
 const PT=[.25,.95,1.65],o=V3(),v=V3();function seen(p,v_,pad=0){for(const h of PT){o.set(p.x,p.y+h,p.z).sub(v_.head);const l=o.length();o.divideScalar(l||1);if(v_.view(p.x,p.y+h,p.z,pad)&&cast(v_.head,o,l)>l-.25)return true}return false}
 const go=(to,from)=>{const r=reach(from,s.state==='leave'?s.eye:null);if(!r.D.has(to))return false;s.path=way(r,to);s.i=1;s.goal=to;return true};
 // where to stand: in front of them, an arm and a fin away
 function front(v_,from){return best_(v_,from,cast)||best_(v_,from,(...a)=>pass(()=>cast(...a)))}
 // see: how far one can look. If there is no room for her in sight, behind a door will do: she opens it
 function best_(v_,from,see){const r=from&&reach(from);let best=null,bs=-9;for(const k of cells.values()){const X_=k.p.x-v_.head.x,Z_=k.p.z-v_.head.z,l=Math.hypot(X_,Z_);if(l<1.25||l>2.3||Math.abs(k.p.y-v_.feet.y)>.95||r&&!r.D.has(k))continue;const f=(X_*v_.dir.x+Z_*v_.dir.z)/l/Math.max(.05,Math.hypot(v_.dir.x,v_.dir.z)),sc=f*1.6-Math.abs(l-1.65)*1.2-(r?r.D.get(k)*.05:0);if(sc>bs&&see(v_.head,o.set(X_,k.p.y+1.4-v_.head.y,Z_).normalize(),l)>l-.2){bs=sc;best=k}}return best}
 function enter(v_){const me=near(v_.feet);if(!me)return false;const to=front(v_);if(!to)return false;const r=reach(me);let best=null,bs=-9;for(const[k,l]of r.D){if(l<2.6||l>13)continue;if(seen(k.p,v_,.12))continue;const sc=-Math.abs(l-5.5)*.25+Math.random();if(sc>bs){bs=sc;best=k}}if(!best)return false;
  s.pos.copy(best.p);s.y=best.p.y;if(!go(to,best))return false;const n=s.path[Math.min(2,s.path.length-1)];s.yaw=Math.atan2(n.x-s.pos.x,n.z-s.pos.z);return true}
 function hide(v_){const me=near(s.pos);if(!me)return false;s.eye=v_.feet.clone();const r=reach(me,s.eye);let best=null,bs=-99;for(const[k,l]of r.D){if(l<2)continue;const sc=(seen(k.p,v_)?-6:0)-Math.abs(l-6)*.3;if(sc>bs){bs=sc;best=k}}return best&&go(best,me)}
 // one step along the way. True when she is there
 function walk(dt){const P=s.path;if(!P||s.i>=P.length)return true;while(s.i<P.length-1&&Math.hypot(P[s.i].x-s.pos.x,P[s.i].z-s.pos.z)<.2)s.i++;const n=P[s.i],X_=n.x-s.pos.x,Z_=n.z-s.pos.z,l=Math.hypot(X_,Z_);if(l<.10){s.i++;return s.i>=P.length}
  const w=turnTo(Math.atan2(X_,Z_)-s.yaw),r=cl(w*3,-1.7,1.7)*dt,f=Math.max(0,Math.cos(w))**2;s.yaw+=r;// every step is a heave: she moves on when a fin is down and hangs while one comes over
  const sp=PACE*f*(.55+.9*Math.abs(Math.cos(s.ph*Math.PI)));s.pos.x+=X_/l*Math.min(l,sp*dt);s.pos.z+=Z_/l*Math.min(l,sp*dt);s.ph+=(sp/STEP+Math.abs(r)/dt*.55)*dt;s.amp=Math.min(1,s.amp+dt*2.5);for(const d_ of doors)if(d_.pass&&!d_.to&&d_.box0.distanceToPoint(o.set(s.pos.x+X_/l*.5,s.pos.y+1,s.pos.z+Z_/l*.5))<.55)d_.to=1;return false}
 function stand(dt,head){const w=head?turnTo(Math.atan2(head.x-s.pos.x,head.z-s.pos.z)-s.yaw):0;if(Math.abs(w)>.35||s.turning&&Math.abs(w)>.08){s.turning=true;const r=cl(w*3,-1.5,1.5)*dt;s.yaw+=r;s.ph+=Math.max(1.1,Math.abs(r)/dt*.8)*dt;s.amp=Math.min(.75,s.amp+dt*2.5);return false}
  // finish the step before standing still
  s.turning=false;if(s.amp>0){const u=s.ph%1,n=u<.02?0:1-u;if(s.amp>.3&&n>.03)s.ph+=Math.min(n,1.5*dt);else s.amp=Math.max(0,s.amp-dt*3)}return s.amp<=0}
 function gone(){s.state='away';grp.visible=bub.visible=false;s.page=-1;s.talk=s.wave=0}
 function light(){const L=(o.set(grp.position.x,grp.position.y+1.3,grp.position.z),lamps).map(p=>[o.distanceToSquared(p),p]).sort((a,b)=>a[0]-b[0]).slice(0,3);for(let i=0;i<3;i++){if(L[i])LU.lp.value[i].lerp(L[i][1],s.lit?.05:1);LU.lw.value[i]=L[i]?1:0}s.lit=1}
 // v_: head, dir and feet of the visitor in her axes, below: in the cabin, view(x,y,z,pad): whether that point is in the picture, wide: how wide the picture is at one meter, up: which way is up, quat: the same as a turn
 return{s,cells,grp,bub,B,get ready(){return!!mesh},now(){s.in=1e3},say:SAY,
  hit(ray,far){if(!bub.visible||s.page!==SAY.length-1)return false;const h=ray.intersectObject(bub)[0];if(!h||h.distance>far)return false;const u=h.uv.x,w=1-h.uv.y;return u>box[0]&&u<box[2]&&w>box[1]&&w<box[3]},
  update(dt,v_){if(v_.below)s.in+=dt;const due=quick?6:WAIT;if(s.state==='away'){if(s.said||!v_.below)return;if(s.in>due-30||quick){if(!asked)load();if(!todo)todo=survey(v_.feet);if(!s.known)for(let i=0;i<2;i++)if(pass(()=>todo.next()).done){s.known=true;break}}
    if(s.in>due&&mesh&&s.known&&(s.t-=dt)<0){s.t=1.5;if(enter(v_)){s.state='come';s.tries=0;s.lost=0;s.lit=0;grp.visible=true;s.amp=.6;s.look=0}}if(s.state==='away')return}
   const there=s.pos.distanceTo(v_.head),sees=v_.below&&v_.view(s.pos.x,s.pos.y+1.5,s.pos.z,-.05);let talk=0,wave=0;
   if(s.state!=='leave'){s.lost=v_.below?0:s.lost+dt;if(s.lost>12&&!seen(s.pos,v_)){gone();s.t=20;return}}
   if(s.state==='come'){s.look=there<3.2?1:0;s.re=(s.re??2)-dt;if(s.re<0){s.re=1.2;const g=front(v_),me=near(s.pos);if(me&&g&&s.goal&&Math.hypot(s.goal.p.x-v_.head.x,s.goal.p.z-v_.head.z)>2.5)go(g,me)}
    if(walk(dt)||there<1.7&&sees&&s.path.length-s.i<4&&s.pos.distanceTo(v_.head)>1.2&&s.path.length-s.i<2){s.state='meet';s.t=0;s.wait=0}}
   else if(s.state==='meet'){s.look=1;const ok=stand(dt,v_.head);s.wait+=dt;{o.set(s.pos.x,s.pos.y+1.5,s.pos.z).sub(v_.head);const l=o.length();cast(v_.head,o.divideScalar(l),l);if(cast.who?.pass)cast.who.to=1}if(there>2.9&&v_.below||s.wait>9&&!sees&&s.tries<4){const g=front(v_),me=near(s.pos);if(g&&me&&go(g,me)){s.state='come';s.tries++;s.re=2}s.wait=0}if(s.wait>30&&!seen(s.pos,v_)){gone();s.t=20;return}if(ok&&sees&&there<2.9&&seen(s.pos,v_)){s.state='talk';s.page=0;s.t=0;s.say=0;write(SAY[0][0])}}
   else if(s.state==='talk'){s.look=1;stand(dt,v_.head);s.say+=dt;const[words,sec]=SAY[s.page];if(sees)s.t+=dt;else s.t+=dt*.25;if(s.page===0&&s.say<2.2)wave=1;if(s.say<words.length*.055)talk=1;if(s.t>sec){if(++s.page<SAY.length){s.t=s.say=0;write(SAY[s.page][0])}else{s.page=-1;s.said=1;s.state='leave';s.t=0;s.look=0;if(!hide(v_))s.path=null}}}
   else if(s.state==='leave'){s.t+=dt;const done=walk(dt);if(done)stand(dt,null);s.un=seen(s.pos,v_,.15)?0:(s.un||0)+dt;if(s.un>.7&&(done||there>4)){gone();return}if(done&&(s.re=(s.re||0)-dt)<0){s.re=3;hide(v_)}}
   s.talk+=(talk-s.talk)*Math.min(1,dt*7);s.wave+=(wave-s.wave)*Math.min(1,dt*6);
   {const c=cells.get(key(s.pos.x,s.pos.z));if(c)s.pos.y=c.p.y;s.y+=(s.pos.y-s.y)*Math.min(1,dt*9)}
   grp.position.set(s.pos.x,s.y,s.pos.z);grp.quaternion.copy(v_.quat).multiply(turn.setFromAxisAngle(UP,s.yaw));pose(dt,v_.head);light();
   bub.visible=s.state==='talk'&&s.say>.25;if(bub.visible){const D=Math.max(.6,there),k=Math.min(.95,.62*D,v_.wide*D*.92);o.set(0,1.90,0).applyQuaternion(grp.quaternion).add(grp.position);bub.position.copy(o).addScaledVector(v_.up,k*HH/W*.5-.02);bub.scale.setScalar(k*ease(cl((s.say-.25)*4,0,1)));b.copy(v_.head).sub(bub.position);Z.copy(b).normalize();X.crossVectors(v_.up,Z).normalize();Y.crossVectors(Z,X);bub.quaternion.setFromRotationMatrix(m.makeBasis(X,Y,Z))}}}}
