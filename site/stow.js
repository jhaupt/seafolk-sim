// Sails that are not up (Justine, 30 December 2026): the three sails with booms lie on them in folds to either side, held by the lazy jacks, and the others are rolled up on their stays.
// The shape of the piles and the way of the lazy jacks are the boat design's: `running.lowered` and `running.lazy_jacks` in seafolk.json. How the folds fall, and how thick a rolled sail is, are estimates.
const cl=(x,a,b)=>x<a?a:x>b?b:x,NAME={main:'main',main_staysail:'main_staysail',inner_staysail:'fore_staysail'};
const NZ=30,KS=12,LAYERS=4,ROWS=36,COLS=9;
export function makeStow({T,scene,mat,rope,lay,D,cloth,mover}){
 const R=D.running||{},V=(...a)=>new T.Vector3(...a),piles=[],rolls=[],jacks=[];
 const mesh=(rows,cols)=>{const g=new T.BufferGeometry(),n=rows*cols,ix=[];for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){const a=j*cols+i;ix.push(a,a+1,a+cols,a+1,a+cols+1,a+cols)}
  for(const[k,s]of[['position',3],['normal',3],['uv',2]])g.setAttribute(k,new T.BufferAttribute(new Float32Array(n*s),s));g.setIndex(ix);const o=new T.Mesh(g,mat);o.frustumCulled=false;o.visible=false;scene.add(o);return o};
 const fresh=o=>{const g=o.geometry;for(const k in g.attributes)g.attributes[k].needsUpdate=true;g.computeVertexNormals()};
 for(const k in cloth){const c=cloth[k],q=c.q,st=R.lowered?.[NAME[k]]?.stack;
  if(q.lead.length>1)rolls.push({c,q,o:mesh(ROWS,COLS),was:-1});
  else if(st){const o=mesh(NZ,2*KS+1);o.matrixAutoUpdate=false;piles.push({k,c,q,o,st,was:-1,top:null})}
  const J=R.lazy_jacks?.[NAME[k]];if(J)for(const[side,g]of[['port',1],['starboard',-1]]){const s=J.sides[side],a=s.leg_paths,v=p=>V(...p);
   const L=a.map((w,i)=>({p0:v(w[w.length-2]),p1:v(w[w.length-1])})),m=v(s.mast_attach),s1=v(s.split_1),s2=v(s.split_2),r=n=>rope(n,J.line_diameter/2,[.80,.79,.74],{});
   // three legs to the boom, and the two pieces between the places where they part
   const seg=[[m,s1,5],[s1,L[0].p1,8],[s1,s2,5],[s2,L[1].p1,8],[s2,L[2].p1,8]].map(([a,b,n])=>({len:a.distanceTo(b),r:r(n)}));
   const t=r(s.tail_route.length);s.tail_route.forEach((p,i)=>t.pts[i].set(...p));jacks.push({k,c,q,g,m,s1,s2,on:L.map(l=>l.p1),seg,t,b:9,set:-1})}}
 // the top of a boom, from the boat's own model: a straight line through its highest points
 const topOf=m=>{const bin=new Map(),v=V();m.g.traverse(e=>{const a=e.geometry?.attributes.position;if(!a)return;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(e.matrix);if(Math.abs(v.x)<.03){const z=Math.round(v.z*2);bin.set(z,Math.max(bin.get(z)??-9,v.y))}}});
  let n=0,x=0,y=0,xx=0,xy=0;for(const[z,h]of bin){const u=z/2;n++;x+=u;y+=h;xx+=u*u;xy+=u*h}const k=(n*xy-x*y)/(n*xx-x*x);return n>2?[(y-k*x)/n,k]:null};
 const at=(st,z)=>{if(z>=st[0].z)return[st[0].height,st[0].width];for(let i=1;i<st.length;i++)if(z>=st[i].z){const a=st[i-1],b=st[i],f=(z-b.z)/(a.z-b.z);return[b.height+(a.height-b.height)*f,b.width+(a.width-b.width)*f]}const e=st[st.length-1];return[e.height,e.width]};
 // how high and wide the pile is at a place, with this much of the sail down. The powers fit the design's figures for the loose cloth of reef 1 and 2; what is stacked at the mast goes up evenly
 const size=(p,z)=>{const[h,w]=at(p.st,z),a=p.amt,mast=cl((z-p.st[2].z)/(p.st[1].z-p.st[2].z),0,1);return[h*(Math.pow(a,.55)*(1-mast)+a*mast),w*Math.pow(a,.19)]},
  half=t=>t<.3?.62+.38*Math.sin(t/.3*1.571):1-.74*Math.pow((t-.3)/.7,1.7);
 function pile(p){const g=p.o.geometry,P=g.attributes.position.array,U=g.attributes.uv.array,z0=p.st[0].z,z1=p.st[p.st.length-1].z;let k=0;
  for(let j=0;j<NZ;j++){const f=j/(NZ-1),z=z0+(z1-z0)*Math.pow(f,1.25),[h0,w0]=size(p,z),end=Math.min(1,Math.min(j,NZ-1-j)*.7+.12),H=h0*end*(1+.07*Math.sin(z*5.1)+.05*Math.sin(z*11.3+1)),W=w0*(.35+.65*end),y0=p.top[0]+p.top[1]*z;
   for(let i=-KS;i<=KS;i++){const s=Math.sign(i),t=1-Math.abs(i)/KS,l=t*LAYERS+.22*Math.sin(z*2.3+s)+.12*Math.sin(z*6.1+2*s),x=W/2*half(t)*(.74+.28*Math.abs(Math.sin(Math.PI*l)))*(1+.08*Math.sin(z*3.7+s*2));
    P[k*3]=s*x;P[k*3+1]=y0+H*Math.pow(t,.9)-.075*Math.pow(1-t,4);P[k*3+2]=z;U[k*2]=0;U[k*2+1]=l;k++}}
  fresh(p.o)}
 const a=V(),b=V(),n=V(),e1=V(),e2=V(),q_=new T.Quaternion(),up=V(0,1,0),im=new T.Matrix4();
 function roll(r){const{c,o}=r,g=o.geometry,P=g.attributes.position.array,U=g.attributes.uv.array;let k=0;e1.set(1,0,0);e1.addScaledVector(c.ax,-e1.dot(c.ax)).normalize();e2.crossVectors(c.ax,e1);
  for(let j=0;j<ROWS;j++){const v=j/(ROWS-1),i=v*60,A=c.L0[Math.floor(i)],B=c.L0[Math.min(60,Math.ceil(i))],w=c.E0[Math.floor(i)].distanceTo(A);a.copy(A).lerp(B,i%1);const s=v*c.q.luff,R_=Math.sqrt(3e-4+w*r.amt*.0013/Math.PI)*(j&&j<ROWS-1?1:.4);
   for(let m=0;m<COLS;m++){const h=m/(COLS-1)*2*Math.PI,l=m/(COLS-1)+s*.9,d=R_*(1+.10*Math.sin(2*Math.PI*l));for(let x=0;x<3;x++)P[k*3+x]=a.getComponent(x)+(e1.getComponent(x)*Math.cos(h)+e2.getComponent(x)*Math.sin(h))*d;U[k*2]=0;U[k*2+1]=l;k++}}
  fresh(o);const N=g.attributes.normal.array;for(let j=0;j<ROWS;j++){const f=j*COLS*3,l=f+(COLS-1)*3;for(let x=0;x<3;x++)N[f+x]=N[l+x]=N[f+x]+N[l+x]}}
 // ---- the lazy jacks. Their points on the boom go with it. A piece shorter than its line hangs; the sail and the pile push them out
 const N_=V(),E_=V(),sL=[],sE=[],cj=[],p0=V(),S1=V(),S2=V(),d=V(),o_=V(),B=[V(),V(),V()],DOWN=V(0,-1,0);
 function lean(j){const{c,q}=j,P=c.o.geometry.attributes.position.array,w=c.nu+1;q_.setFromAxisAngle(c.ax,q.b);N_.set(1,0,0).applyQuaternion(q_);E_.crossVectors(N_,c.ax).normalize();if(E_.z>0)E_.negate();
  if(q.set>.04)for(let r=0;r<=c.nv;r++){a.fromArray(P,r*w*3).sub(c.T);b.fromArray(P,(r*w+c.nu)*3).sub(c.T);sL[r]=a.dot(c.ax);sE[r]=b.dot(c.ax);cj[r]=b.dot(E_)}}
 function clear(j,p,pl,m){const{c,q,g}=j;
  if(q.set>.04){const s=d.copy(p).sub(c.T).dot(c.ax),f=d.dot(E_);let last=0;for(let r=0;r<=c.nv;r++){const u=cj[r]>.02?f/cj[r]:9,h=sL[r]+(sE[r]-sL[r])*u;if(u<0||u>1.02){last=h;continue}if(!r&&s<h&&s>h-.4){a.fromArray(c.o.geometry.attributes.position.array,Math.round(u*c.nu)*3);const need=.03-g*b.copy(p).sub(a).dot(N_);if(need>0)p.addScaledVector(N_,g*need*(1-(h-s)/.4));break}if(r&&s>=last&&s<h){const P=c.o.geometry.attributes.position.array,w=c.nu+1,x=Math.min(c.nu-1,Math.floor(u*c.nu)),y=u*c.nu-x,t=(s-last)/(h-last||1),z=(r,i)=>(r*w+i)*3;
     a.fromArray(P,z(r-1,x)).lerp(b.fromArray(P,z(r-1,x+1)),y);n.fromArray(P,z(r,x)).lerp(b.fromArray(P,z(r,x+1)),y);a.lerp(n,t);const need=.03-g*b.copy(p).sub(a).dot(N_);if(need>0)p.addScaledVector(N_,g*need);break}last=h}}
  if(pl&&pl.amt>.02&&m){a.copy(p).applyMatrix4(im);const[H,W]=size(pl,a.z),t=(a.y-pl.top[0]-pl.top[1]*a.z)/H;if(t>.03&&t<1.05&&a.z<=pl.st[0].z){const x=W/2*half(Math.min(1,t))*1.08+.03;if(g*a.x<x){a.x=g*x;p.copy(a.applyMatrix4(m))}}}}
 function jack(j){const pl=piles.find(p=>p.k===j.k),m=mover(j.k)?.g.matrix;if(!m)return;im.copy(m).invert();lean(j);const y1=j.on[0].y,w=y=>(j.m.y-y)/(j.m.y-y1);
  j.on.forEach((p,i)=>B[i].copy(p).applyMatrix4(m));S1.set(0,0,0);S2.set(0,0,0);for(let i=0;i<3;i++){d.copy(B[i]).sub(j.on[i]);S1.addScaledVector(d,1/3);if(i)S2.addScaledVector(d,.5)}
  S1.multiplyScalar(w(j.s1.y)).add(j.s1);S2.multiplyScalar(w(j.s2.y)).add(j.s2);clear(j,S1,pl,m);clear(j,S2,pl,m);
  // the fore staysail's are let off while it is up, because its boom does not turn at the mast
  const off=j.k==='inner_staysail'?.06*cl(j.q.set*2,0,1):.004;
  [[j.m,S1],[S1,B[0]],[S1,S2],[S2,B[1]],[S2,B[2]]].forEach(([A,E],i)=>{const g=j.seg[i],r=g.r,l=A.distanceTo(E),sag=Math.min(.6,Math.sqrt(Math.max(0,g.len+off-l)*l*.375));d.copy(E).sub(A).normalize();o_.copy(DOWN).addScaledVector(d,-DOWN.dot(d)).addScaledVector(N_,j.g*.35).normalize();
   // closer together toward the boom, where the pile is
   for(let x=0;x<r.n;x++){const f=1-Math.pow(1-x/(r.n-1),1.6),p=r.pts[x].copy(A).lerp(E,f).addScaledVector(o_,sag*4*f*(1-f));if(x&&x<r.n-1)clear(j,p,pl,m)}lay(r)})}
 return{piles,rolls,jacks,shade(s){for(const p of[...piles,...rolls])s.add(p.o.geometry,p.o)},
  update(){
   for(const p of piles){const q=p.q,m=mover(p.k);if(!m)continue;p.top??=topOf(m);if(!p.top)continue;p.amt=cl(1-q.set*(1-(q.cut||0)),0,1);p.o.visible=p.amt>.02;if(!p.o.visible)continue;if(Math.abs(p.amt-p.was)>.008||p.amt===1&&p.was!==1){p.was=p.amt;pile(p)}p.o.matrix.copy(m.g.matrix);p.o.matrixWorldNeedsUpdate=true}
   for(const r of rolls){const q=r.q;r.amt=q.set>.04?1-q.scale:1;r.o.visible=r.amt>.02;if(r.o.visible&&(Math.abs(r.amt-r.was)>.008||r.amt===1&&r.was!==1)){r.was=r.amt;roll(r)}}
   for(const j of jacks){if(!j.t.laid)lay(j.t);const q=j.q;if(q.set<.04&&Math.abs(q.b-j.b)<.002&&Math.abs(q.set-j.set)<1e-4&&j.seg[0].r.shown)continue;j.b=q.b;j.set=q.set;jack(j)}}}}
