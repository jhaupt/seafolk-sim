// The way off her stern (Justine, 28 and 30 December 2026). While she lies tied up with the throttle at zero, a gangplank stands between her stern and the nearest dock, and the two ropes across the stern are
// unhooked for it. As soon as the throttle is moved or the last dockline is off, it is gone and the ropes are hooked again. Nobody handles it. Where no dock is within reach there is none.
// The ropes are the boat's own. They are part of her static model, so they are found here by their shape and taken out of it; boat-vr.bin is not changed. The plank belongs to the simulator, and all of it is in
// this file, so that one designed into the boat can take its place. Its measures are guesses at a folding aluminum one: .6 m wide, 2.25 to 5.6 m long, and a
// hinged flap of .9 m at the dock end, which brings it down behind the timber along a wharf's edge.
const LONG=5.6,SHORT=2.25,HALF=.3,STEEP=.5,REST=.05,FLAP=.9,RAIL=.65;
// long, thin and level across the stern: [triangles left, triangles of the ropes]
export function splitRopes(P,I){const cut=[],own=new Map(),root=a=>{while(own.get(a)!==a)a=own.get(a);return a},key=i=>`${Math.round(P[i*3]*2e3)},${Math.round(P[i*3+1]*2e3)},${Math.round(P[i*3+2]*2e3)}`,near=i=>P[i*3+2]<-7.6&&P[i*3+2]>-8.7&&P[i*3+1]>2.5&&P[i*3+1]<3.3;
 for(let t=0;t<I.length;t+=3){if(!near(I[t])||!near(I[t+1])||!near(I[t+2]))continue;const k=[key(I[t]),key(I[t+1]),key(I[t+2])];for(const q of k)if(!own.has(q))own.set(q,q);const a=root(k[0]);own.set(root(k[1]),a);own.set(root(k[2]),root(a));cut.push([t,k[0]])}
 const size=new Map();for(const[t,k]of cut){const r=root(k);let b=size.get(r);if(!b)size.set(r,b=[9,9,9,-9,-9,-9]);for(let j=0;j<3;j++)for(let c=0;c<3;c++){const v=P[I[t+j]*3+c];b[c]=Math.min(b[c],v);b[c+3]=Math.max(b[c+3],v)}}
 const rope=new Set(cut.filter(([,k])=>{const b=size.get(root(k));return b[3]-b[0]>2.5&&b[4]-b[1]<.12&&b[5]-b[2]<.12}).map(q=>q[0]));if(!rope.size)return null;
 const a=[],b=[];for(let t=0;t<I.length;t+=3)(rope.has(t)?b:a).push(I[t],I[t+1],I[t+2]);const box=[9,9,9,-9,-9,-9];for(const i of b)for(let c=0;c<3;c++){box[c]=Math.min(box[c],P[i*3+c]);box[c+3]=Math.max(box[c+3],P[i*3+c])}return{rest:a,rope:b,box}}
export function makeGangway({T,MeshBVH,scene,shadow,fuse,mat,ropes,box,doors,cast,toW,toB,sim,ash,feet,aboard}){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),DN=V(0,-1,0),entry=(name,g,geo)=>{const bvh=new MeshBVH(geo),box0=new T.Box3();bvh.getBoundingBox(box0);const d={name,g,bvh,fixed:true,box0,box:box0.clone(),t:0,to:0,inv:new T.Matrix4()};g.matrixAutoUpdate=false;scene.add(g);doors.push(d);return d},
  laid=d=>{d.g.matrixWorldNeedsUpdate=true;d.inv.copy(d.g.matrix).invert();d.box.copy(d.box0).applyMatrix4(d.g.matrix)},plate=(w,h,l,x,y,z,c)=>[new T.BoxGeometry(w,h,l),x,y,z,c];
 // ---- the ropes: two rails for the feet and for pointing while they are hooked. Unhooked they hang in a coil on the port post
 const rails=(()=>{const a=new T.Group(),[x0,,z0,x1,,z1]=box,P=[],I=[];for(const y of[box[1]+.02,box[4]-.02]){const q=new T.BoxGeometry(x1-x0,.08,.03),o=P.length/3,p=q.attributes.position;for(let i=0;i<p.count;i++)P.push(p.getX(i)+(x0+x1)/2,p.getY(i)+y,p.getZ(i)+(z0+z1)/2);for(const i of q.index.array)I.push(i+o)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);for(const m of ropes)a.add(m);return entry('Stern ropes',a,g)})();
 const hemp=[.80,.76,.66],coil=new T.Mesh(fuse([0,1,2,3].map(i=>[new T.TorusGeometry(.11+i*.006,.007,6,20),0,0,i*.011-.016,hemp]).concat([[new T.CylinderGeometry(.012,.012,.12,6),0,.11,0,hemp]])),mat);coil.position.set(box[3]-.13,box[4]-.16,(box[2]+box[5])/2+.03);coil.visible=false;scene.add(coil);
 rails.set=()=>{const k=1-.97*rails.t,x=box[3]-.06;rails.g.matrix.makeScale(k,1,1).setPosition(x*(1-k),0,0);rails.g.matrixWorldNeedsUpdate=true;rails.g.visible=rails.t<1;coil.visible=rails.t>.6;if(rails.to)rails.box.makeEmpty();else rails.box.copy(rails.box0)};
 // ---- the plank: three parts that slide in each other, as long as the way to the dock is
 const alu=[.72,.74,.76],teak=[.50,.36,.22],half=(w,y,end)=>{const L=[plate(w,.025,SHORT,0,y,SHORT/2,alu)];for(let i=0;i<11;i++)L.push(plate(w-.08,.012,.15,0,y+.017,.12+i*.2,teak));for(const s of[-1,1])L.push(plate(.03,.07,SHORT,s*(w/2-.015),y+.015,SHORT/2,alu));if(end)for(const s of[-1,1])L.push([new T.CylinderGeometry(.05,.05,.04,12).rotateZ(Math.PI/2),s*(w/2-.1),y-.02,SHORT-.06,[.12,.12,.13]]);return new T.Mesh(fuse(L),mat)};
 const G=new T.Group(),one=half(2*HALF,-.012),two=half(2*HALF-.08,-.042),tri=half(2*HALF-.16,-.072,1),flap=new T.Mesh(fuse([plate(2*HALF-.08,.025,FLAP,0,-.02,FLAP/2,alu),...[0,1,2,3].map(i=>plate(2*HALF-.16,.012,.14,0,0,.13+i*.21,teak))]),mat);G.add(one,two,tri,flap);flap.matrixAutoUpdate=tri.matrixAutoUpdate=two.matrixAutoUpdate=one.matrixAutoUpdate=false;
 const flapAt=(l,a)=>new T.Matrix4().makeRotationX(a).setPosition(0,a>2?-.07:0,l);
 const solid=(l,a)=>{const P=[],I=[];for(const[g,m]of[[new T.BoxGeometry(2*HALF,.05,l).translate(0,-.025,l/2),null],[new T.BoxGeometry(2*HALF,.05,FLAP).translate(0,-.025,FLAP/2),flapAt(l,a)]]){if(m)g.applyMatrix4(m);const o=P.length/3;P.push(...g.attributes.position.array);for(const i of g.index.array)I.push(i+o)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);return g},p=entry('Gangplank',G,solid(SHORT,Math.PI));for(const o of[one,two,tri,flap])shadow.add(o.geometry,o);
 const q1=new T.Quaternion(),m=new T.Matrix4();let out=null,wait=0,pause=2,going=null,len=SHORT,bent=Math.PI;
 const turn=(q,x,y,z)=>q.setFromRotationMatrix(m.makeBasis(x,y,z)),floor=(x,z)=>3.4-cast(V(x,3.4,z),DN,3),dir=o=>V(Math.sin(o.a),0,-Math.cos(o.a)),
  // the dock under a point of the plank's line, in her axes, or null. What she lies over does not count, and neither does the water
  dock=(o,d,t,s=0)=>{const w=toW(V(o.x+d.x*t+d.z*s,o.y,o.z+d.z*t-d.x*s)),x=w.x,z=w.z,q=ash()?.top(x,z,w.y);return q&&(q.k==='dock'||q.k==='land'&&q.y>.8)?{y:toB(x,q.y,z).y,x,z,h:q.y,rail:q.rail}:null},
  // how steep it lies on whatever holds it up, and where the dock begins
  rest=(o,far=LONG+FLAP)=>{const d=dir(o);let edge=0,k=-9,pad=.2;for(let t=.5;t<=far;t+=.1){const q=dock(o,d,t);if(!q){if(edge)break;continue}if(!edge)edge=t;if(q.rail)pad=RAIL;if(t>edge+pad+.01)break;k=Math.max(k,(q.y+REST+(q.rail?.32:0)-o.y)/t)}if(!edge)return null;let l=Math.max(SHORT,edge+pad),e=dock(o,d,l+FLAP-.05);
   // down to a low float it goes out farther, as long as there is float to lie on
   while(e&&k<-.25&&l<LONG-.3){const a=dock(o,d,l+.1),b=dock(o,d,l+.05+FLAP);if(!a||!b)break;l+=.1;e=b;k=(a.y+REST-o.y)/l}return e?{edge,l,k,f:(e.y+REST-o.y-k*l)/FLAP}:null},
  clear=(o,l,k)=>{const d=dir(o),n=Math.hypot(1,k),v=V(d.x/n,k/n,d.z/n);for(const h of[.14,.35,.6,.9,1.2,1.7])for(const s of[-.3,-.2,-.1,0,.1,.2,.3])if(cast(V(o.x+d.z*s,o.y+h,o.z-d.x*s),v,l)<l-.01)return false;return true};
 // where it would go now: the shortest, straightest and most level way that nothing is in
 // Down to a low float it may lie on a block, .11 m high, to clear the rim of her hull. It takes some milliseconds, so once a frame does one of the six places along the stern
 const find=()=>{let k;const g=search();do k=look(g);while(!k.done);return k.value},look=g=>{rails.box.makeEmpty();const k=g.next();rails.set();return k};
 function*search(){let best=null,bs=99,steep=false;const z=box[2]+.1;for(const x of[-1.15,-.85,-.55,.55,.85,1.15]){const y=floor(x,z)+.045;for(let i=-7;i<=7;i++)for(const lift of[0,.11]){const o={x,y:y+lift,z,a:i*Math.PI/18},r=rest(o);if(!r||r.l>LONG-.2)continue;const d=dir(o),n=r.l+FLAP;let bad=false;for(let t=r.edge;t<n&&!bad;t+=.2)for(const s of[-.28,.28]){const e=dock(o,d,Math.max(t,r.edge+.5),s);if(!e||ash().block([e.x,e.z],e.h,.05)){bad=true;break}}if(bad)continue;
   if(Math.abs(r.k)>STEEP||Math.abs(r.f)>.7){steep=true;continue}const s=r.l+Math.abs(i)*.06+Math.abs(r.k)*3;if(s+lift<bs&&clear(o,r.l,r.k)){bs=s+lift;best={...o,...r};break}}yield}return best||(steep?'steep':null)}
 const on=v=>{if(!out)return null;const d=dir(out),x=v.x-out.x,z=v.z-out.z,t=x*d.x+z*d.z,s=x*d.z-z*d.x;return t>=0&&t<=out.l+FLAP&&Math.abs(s)<=HALF-.04?{t,s,d,y:out.y+out.k*Math.min(t,out.l)+out.f*Math.max(0,t-out.l),end:t>out.edge}:null};
 p.set=()=>{G.visible=!!out;if(!out){p.box.makeEmpty();return}const n=Math.hypot(1,out.k),d=dir(out),z=V(d.x/n,out.k/n,d.z/n),x=V(0,1,0).cross(z).normalize(),l=Math.hypot(out.l,out.l*out.k),fold=Math.atan(out.k)-Math.atan(out.f);
  G.matrix.compose(V(out.x,out.y,out.z),turn(q1,x,z.clone().cross(x),z),V(1,1,1));two.matrix.makeTranslation(0,0,Math.max(0,l-SHORT)/2);tri.matrix.makeTranslation(0,0,Math.max(0,l-SHORT));two.matrixWorldNeedsUpdate=tri.matrixWorldNeedsUpdate=true;flap.matrix.copy(flapAt(l,fold));flap.matrixWorldNeedsUpdate=true;if(Math.abs(l-len)>.02||Math.abs(fold-bent)>.03){len=l;bent=fold;p.bvh=new MeshBVH(solid(l,fold));p.bvh.getBoundingBox(p.box0)}laid(p)};
 const put=o=>{out=o;rails.t=rails.to=p.t=p.to=o?1:0;rails.set();p.set()},gone=()=>{const f=on(feet());if(f&&Math.abs(f.y-feet().y)<.5)aboard();put(null);going=null;wait=1;pause=2};
 put(null);
 return{rails,plank:p,on,rest,clear,dock,get out(){return out},find,
  // once a frame. The dock end follows the dock as she rises and falls, and the outer parts slide to stay on it
  step(dt,tick){const tied=sim.lines.length>0&&Math.abs(sim.throttle)<.01,v=Math.hypot(sim.ug,sim.vg);if(!out){if(!tied||v>.3){going=null;pause=2;return}if(going){const k=look(going);if(k.done){going=null;if(k.value&&k.value!=='steep')put(k.value);else{wait=pause;pause=Math.min(30,pause*2)}}}else if((wait-=dt)<0)going=search();return}
   if(!tied){gone();return}if(tick%2)return;const r=rest(out);if(!r||r.l>LONG||Math.abs(r.k)>STEEP*1.3||v>.7){gone();return}
   const w=Math.min(1,dt*12);for(const n of['edge','l','k','f'])out[n]+=(r[n]-out[n])*w;p.set()},
  // she has been put somewhere else
  home(){put(null);going=null;wait=.3;pause=2}}}
