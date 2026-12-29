// Her lamps, and where their light falls. Runs in a worker while the page starts.
// The lamps are the boat design's own, `lamps` in seafolk.json: where they are, which way they shine, how many watts. The fittings are in the model.
// Here every corner of her asks which lamps it can see, how far off they are and at what angle, and which lit surfaces it can see that
// pass the light on: the strips are hidden and wash the hull lining, so most of theirs arrives that way. Once, so it costs nothing while drawing.
// Light goes out through windows and hatches and through nothing else.
// What is switched together. cabin: L1 to L6 and L9. night: ankle lights and pilothouse, L7 and L8, red or white. deck: the floods, L10. out: dodger, gates, stern steps, bowsprit opening, L11
export const group=l=>({L7:'night',L8:'night',L10:'deck',L11:'out'})[l.circuit]||'cabin';
// tells whether lamps.bin was made from these lamps
export const lampKey=L=>{let h=5381;for(const c of JSON.stringify(L))h=(h*33^c.charCodeAt(0))>>>0;return h};
export const middle=l=>l.kind==='strip'?l.at[0].map((v,i)=>(v+l.at[1][i])/2):l.at;
// estimates: 90 lumens to a watt, and how bright a lux looks. The pilothouse strips run at a tenth when white; a quarter is used, and two and a half times as much for the lamps outside, since the eye gets used to the dark and a screen does not
const LUX=.0031,LM=90,DIM=.25,NEUTRAL=.45,RAYS=64,BOUNCE=3;
const T={u1:Uint8Array,i1:Int8Array,u2:Uint16Array,u4:Uint32Array,f4:Float32Array},C=.15,O=[-3,-.6,-9.6],N=[40,34,132],REACH=4,cl=(x,a,b)=>x<a?a:x>b?b:x;
// walls: what stops light. all: what is lit. Gives back six bytes a corner for each mesh: light of the cabin lamps, how much it is indoors, light of the deck floods, of the lamps outside, of the night lights, and how much of the cabin light is the neutral kind
export function light(walls,all,buf,s,lo,lamps){
 const arr=([o,n,t])=>new T[t](buf,o,n),k=s/1000;let nt=0;
 for(const m of walls)if(m.t!==5)nt+=m.i[1]/3;
 const P=new Float32Array(nt*9),AL=new Float32Array(nt);let j=0;
 for(const m of walls){if(m.t===5)continue;const p=arr(m.p),c_=arr(m.c),ix=arr(m.i);for(let i=0;i<ix.length;i+=3){let inside=false;for(let e=0;e<3;e++){const q=ix[i+e]*4;for(let c=0;c<3;c++)P[j+e*3+c]=p[q+c]*k+lo[c]/1000;const y=P[j+e*3+1];if(y<4.4)inside=true}if(inside){const q=ix[i]*4,f=x=>(x/255)**2;AL[j/9]=(f(c_[q])*.3+f(c_[q+1])*.6+f(c_[q+2])*.1)*(m.t?.35:.85);j+=9}}}
 nt=j/9;
 // a grid of small boxes, each with a list of the triangles that touch it
 const cell=(v,c)=>cl(Math.floor((v-O[c])/C),0,N[c]-1),first=new Uint32Array(N[0]*N[1]*N[2]+1),box=new Int16Array(nt*6);let list;
 for(let pass=0;pass<2;pass++){if(pass){for(let i=1;i<first.length;i++)first[i]+=first[i-1];list=new Uint32Array(first[first.length-1])}
  for(let t=0;t<nt;t++){const q=t*9,b=t*6;if(!pass)for(let c=0;c<3;c++){box[b+c]=cell(Math.min(P[q+c],P[q+3+c],P[q+6+c]),c);box[b+3+c]=cell(Math.max(P[q+c],P[q+3+c],P[q+6+c]),c)}
   for(let z=box[b+2];z<=box[b+5];z++)for(let y=box[b+1];y<=box[b+4];y++)for(let x=box[b];x<=box[b+3];x++){const i=x+N[0]*(y+N[1]*z);if(pass)list[--first[i]]=t;else first[i]++}}}
 // distance to the first wall along a direction, or far. who: which triangle it was
 let who=-1;
 function ray(x,y,z,dx,dy,dz,far,any){let a=Math.floor((x-O[0])/C),b=Math.floor((y-O[1])/C),c=Math.floor((z-O[2])/C),best=far;who=-1;const sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1,ix=Math.abs(C/dx),iy=Math.abs(C/dy),iz=Math.abs(C/dz);
  let tx=dx?((a+(dx>0))*C+O[0]-x)/dx:9e9,ty=dy?((b+(dy>0))*C+O[1]-y)/dy:9e9,tz=dz?((c+(dz>0))*C+O[2]-z)/dz:9e9;
  for(let n=0;n<220;n++){if(a<0||b<0||c<0||a>=N[0]||b>=N[1]||c>=N[2])return best;const i=a+N[0]*(b+N[1]*c);
   for(let e=first[i],E=first[i+1];e<E;e++){const q=list[e]*9,ax=P[q],ay=P[q+1],az=P[q+2],ux=P[q+3]-ax,uy=P[q+4]-ay,uz=P[q+5]-az,vx=P[q+6]-ax,vy=P[q+7]-ay,vz=P[q+8]-az,hx=dy*vz-dz*vy,hy=dz*vx-dx*vz,hz=dx*vy-dy*vx,d=ux*hx+uy*hy+uz*hz;if(Math.abs(d)<1e-10)continue;
    const f=1/d,wx=x-ax,wy=y-ay,wz=z-az,u=f*(wx*hx+wy*hy+wz*hz);if(u<0||u>1)continue;const gx=wy*uz-wz*uy,gy=wz*ux-wx*uz,gz=wx*uy-wy*ux,v=f*(dx*gx+dy*gy+dz*gz);if(v<0||u+v>1)continue;const t=f*(vx*gx+vy*gy+vz*gz);if(t>1e-4&&t<best){if(any)return t;best=t;who=list[e]}}
   const m=Math.min(tx,ty,tz);if(m>best)return best;if(m===tx){a+=sx;tx+=ix}else if(m===ty){b+=sy;ty+=iy}else{c+=sz;tz+=iz}}return best}
 const unit=v=>{const l=Math.hypot(...v)||1;return v.map(q=>q/l)},basis=n=>{const u=unit(Math.abs(n[0])<.7?[0,-n[2],n[1]]:[n[2],0,-n[0]]);return[u,[n[1]*u[2]-n[2]*u[1],n[2]*u[0]-n[0]*u[2],n[0]*u[1]-n[1]*u[0]]]};
 const G=['cabin','out','night'],GI={cabin:0,out:1,night:2},FL=lamps.filter(l=>group(l)==='deck').map(l=>l.at);
 // where light comes from: the lamps themselves, a strip as four points, and then what they shine on. [x,y,z, nx,ny,nz, candela straight ahead, group, neutral 0 or 1, 1 a lamp or 0 a surface]
 const S=[],lens=[];let sd=0;const rnd=()=>{sd=(sd+.754877666)%1;return sd},rn2=()=>{sd2=(sd2+.569840296)%1;return sd2};let sd2=.5;
 for(const l of lamps){const g=GI[group(l)];if(g===undefined)continue;const d=unit(l.toward),A=l.kind==='strip'?l.at:[l.at,l.at],w=l.kelvin>3500?1:0,m=l.kind==='strip'?4:1,cd=l.watts*LM*(l.dim?DIM:1)*(w?NEUTRAL:1)*(g===1?2.5:1)/Math.PI;lens.push([A[0],A[1],g]);
  for(let i=0;i<m;i++){const f=(i+.5)/m;S.push([...A[0].map((v,c)=>v+(A[1][c]-v)*f+d[c]*.055),...d,cd/m,g,w,1])}}
 // follow light from each lamp to what it hits, and on from there. What lands close together, facing the same way, becomes one source
 const at=new Map();
 for(const q of[...S]){const R=RAYS/(q[6]<40?2:1);for(let i=0;i<R;i++){let x=q[0],y=q[1],z=q[2],n=[q[3],q[4],q[5]],pw=q[6]*Math.PI/R;
   for(let b=0;b<BOUNCE;b++){const[u,v]=basis(n),r2=rnd(),a=rn2()*6.2832,r=Math.sqrt(r2),c=Math.sqrt(1-r2),d=[0,1,2].map(e=>(u[e]*Math.cos(a)+v[e]*Math.sin(a))*r+n[e]*c||1e-6),t=ray(x,y,z,...d,9);if(who<0||t>=9)break;
    const o=who*9,U=[P[o+3]-P[o],P[o+4]-P[o+1],P[o+5]-P[o+2]],V=[P[o+6]-P[o],P[o+7]-P[o+1],P[o+8]-P[o+2]];n=unit([U[1]*V[2]-U[2]*V[1],U[2]*V[0]-U[0]*V[2],U[0]*V[1]-U[1]*V[0]]);if(n[0]*d[0]+n[1]*d[1]+n[2]*d[2]>0)n=n.map(e=>-e);
    pw*=AL[who];x+=d[0]*t+n[0]*.02;y+=d[1]*t+n[1]*.02;z+=d[2]*t+n[2]*.02;const key=[Math.round(x/.4),Math.round(y/.4),Math.round(z/.4),...n.map(e=>Math.round(e*1.2)),q[7],q[8]].join();let e=at.get(key);if(!e)at.set(key,e=[0,0,0,0,0,0,0,q[7],q[8],0]);
    e[0]+=x*pw;e[1]+=y*pw;e[2]+=z*pw;e[3]+=n[0]*pw;e[4]+=n[1]*pw;e[5]+=n[2]*pw;e[6]+=pw}}}
 for(const e of at.values()){const w=e[6];if(w<.6)continue;const n=unit([e[3],e[4],e[5]]);S.push([e[0]/w,e[1]/w,e[2]/w,...n,w/Math.PI,e[7],e[8],0])}
 // which of them are near, by squares of a meter
 const near=new Map(),NK=(x,y,z)=>Math.floor(x)+50+100*(Math.floor(y)+50+100*(Math.floor(z)+50)),find=(x,y,z)=>{const key=NK(x,y,z);let L=near.get(key);if(!L){const c=[Math.floor(x)+.5,Math.floor(y)+.5,Math.floor(z)+.5];near.set(key,L=S.filter(q=>Math.hypot(q[0]-c[0],q[1]-c[1],q[2]-c[2])<(q[9]?REACH:3)+.87))}return L};
 const soft=x=>2*(1-Math.exp(-x/2)),seen=new Map(),out=[];
 for(const m of all){const p=arr(m.p),n=arr(m.n),a=arr(m.a),co=arr(m.c),r=new Uint8Array(p.length/4*6);out.push(r);if(m.t===5)continue;
  for(let i=0;i<p.length;i+=4){const px=p[i]*k+lo[0]/1000,py=p[i+1]*k+lo[1]/1000,pz=p[i+2]*k+lo[2]/1000;if(py>4.4)continue;const o=i/4*6;
   const l=Math.hypot(n[i],n[i+1],n[i+2])||1,nx=n[i]/l,ny=n[i+1]/l,nz=n[i+2]/l,h=(Math.round(px*40)+200)+400*((Math.round(py*40)+100)+300*((Math.round(pz*40)+400)+1000*((Math.round(nx*2)+2)+5*((Math.round(ny*2)+2)+5*(Math.round(nz*2)+2)))));
   let v=seen.get(h);if(v===undefined){const x=px+nx*.025,y=py+ny*.025,z=pz+nz*.025,sum=[0,0,0];let room=0,neu=0;
    for(const q of find(x,y,z)){const dx=q[0]-x,dy=q[1]-y,dz=q[2]-z,d2=dx*dx+dy*dy+dz*dz,far=q[9]?REACH:3;if(d2>far*far)continue;const d=Math.sqrt(d2),w=(1-d2/far/far)**2;if(q[9]&&!q[7])room+=w*q[6]/190/(1+d2);const c=(dx*nx+dy*ny+dz*nz)/d,e=-(dx*q[3]+dy*q[4]+dz*q[5])/d;if(c<=0||e<=-.05)continue;
     const b=q[6]*(e+.05)/1.05*w*c/(d2+(q[9]?.03:.12))*LUX;if(b<.0012)continue;if(ray(x,y,z,dx/d||1e-6,dy/d||1e-6,dz/d||1e-6,d-.04,true)<d-.04)continue;sum[q[7]]+=b;if(!q[7]&&q[8])neu+=b}
    // indoors if there is a wall whichever way it looks
    let hit=0;const[u,w]=basis([nx,ny,nz]);
    for(const[A,B]of[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]]){const e=Math.hypot(1,A,B),dx=(nx+u[0]*A+w[0]*B)/e,dy=(ny+u[1]*A+w[1]*B)/e,dz=(nz+u[2]*A+w[2]*B)/e;if(ray(x,y,z,dx||1e-6,dy||1e-6,dz||1e-6,5,true)<5)hit++}
    // from the spreaders, straight down and out to about 60 degrees
    let deck=0;for(const f of FL){const dx=f[0]-x,dy=f[1]-y,dz=f[2]-z,d=Math.hypot(dx,dy,dz),c=(dx*nx+dy*ny+dz*nz)/d,cone=cl((dy/d-.42)/.4,0,1);if(c<=0||!cone||ray(x,y,z,dx/d,dy/d,dz/d,d,true)<d)continue;deck+=c*cone*36/(d*d)}
    v=[sum[0],hit>4?1:hit>3?.6:0,Math.min(1,room*1.2),deck,sum[1],sum[2],sum[0]?neu/sum[0]:0];seen.set(h,v)}
   const old=(a[i+1]/255)**2*2,e=x=>Math.round(255*Math.sqrt(Math.min(2,x)/2));r[o]=e(soft(v[0]+v[1]*old*.10*v[2]));r[o+1]=Math.round(255*v[1]);r[o+2]=e(v[3]);r[o+3]=e(soft(v[4]));r[o+4]=e(soft(v[5]));r[o+5]=Math.round(255*v[6]);
   // the lens of a lamp shines by itself: the design paints them a warm white
   if(co[i]===255&&(co[i+1]===217&&co[i+2]===153||co[i+1]===231&&co[i+2]===178))for(const[A,B,g]of lens){const u=[B[0]-A[0],B[1]-A[1],B[2]-A[2]],L=u[0]**2+u[1]**2+u[2]**2,f=L?cl(((px-A[0])*u[0]+(py-A[1])*u[1]+(pz-A[2])*u[2])/L,0,1):0;if(Math.hypot(px-A[0]-u[0]*f,py-A[1]-u[1]*f,pz-A[2]-u[2]*f)<.09)r[o+[0,3,4][g]]=255}}}
 return{at:lamps.filter(l=>group(l)==='cabin'&&l.watts>2).map(l=>{const[x,y,z]=middle(l);return{name:l.name,x,y,z}}),out,corners:seen.size,sources:S.length}}
if(typeof self!=='undefined'&&typeof window==='undefined')self.onmessage=e=>{const{walls,all,buf,s,lo,lamps}=e.data,r=light(walls,all,buf,s,lo,lamps);self.postMessage(r,r.out.map(q=>q.buffer))};
