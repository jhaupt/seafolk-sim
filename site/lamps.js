// Her cabin lamps, and where their light falls. Runs in a worker while the page starts.
// The model comes with an even glow from no lamp in particular. Here every corner of her asks which lamps it can see, how far off they
// are and at what angle, once, so it costs nothing while drawing. Light goes out through windows and hatches and through nothing else.
// The lamps belong to the simulator, not to the boat's design: port, forward, and a height inside the cabin to look up from.
// Each hangs under whatever is overhead there, so they follow the boat when she changes.
export const LAMPS=[['Saloon, port',1.35,1.25,1.5],['Saloon, starboard',-1.35,1.25,1.5],['Saloon, aft port',1.55,-1.2,1.5],['Saloon, aft starboard',-1.55,-1.2,1.5],['Galley',1.8,-4.2,1.3],['Aft head',-1.45,-4.3,1.3],['Machine room',-.5,-5.8,1.2],['Port berth',1.35,3.7,1.4],['Vanity',-1.2,3.5,1.4],['Closets',.3,4.4,1.6],['Forward head',.3,6.9,1.7],['Pilothouse',.75,-2.5,3.0]];
// Lights under the spreaders that shine on the deck: to port, up, forward. Placeholders too
export const FLOODS=[[.95,12.35,-2.2],[-.95,12.35,-2.2],[.85,13.35,3.1],[-.85,13.35,3.1]];
const T={u1:Uint8Array,i1:Int8Array,u2:Uint16Array,u4:Uint32Array,f4:Float32Array},C=.15,O=[-3,-.6,-9.6],N=[40,34,132],REACH=4,cl=(x,a,b)=>x<a?a:x>b?b:x;
// walls: what stops light. all: what is lit. Gives back three bytes a corner for each mesh: light of the lamps, how much it is indoors, light of the deck lights
export function light(walls,all,buf,s,lo){
 const arr=([o,n,t])=>new T[t](buf,o,n),k=s/1000,V=[];let nt=0;
 for(const m of walls)if(m.t!==5)nt+=m.i[1]/3;
 const P=new Float32Array(nt*9);let j=0;
 for(const m of walls){if(m.t===5)continue;const p=arr(m.p),ix=arr(m.i);for(let i=0;i<ix.length;i+=3){let inside=false;for(let e=0;e<3;e++){const q=ix[i+e]*4;for(let c=0;c<3;c++)P[j+e*3+c]=p[q+c]*k+lo[c]/1000;const y=P[j+e*3+1];if(y<4.4)inside=true}if(inside)j+=9}}
 nt=j/9;
 // a grid of small boxes, each with a list of the triangles that touch it
 const cell=(v,c)=>cl(Math.floor((v-O[c])/C),0,N[c]-1),first=new Uint32Array(N[0]*N[1]*N[2]+1),box=new Int16Array(nt*6);let list;
 for(let pass=0;pass<2;pass++){if(pass){for(let i=1;i<first.length;i++)first[i]+=first[i-1];list=new Uint32Array(first[first.length-1])}
  for(let t=0;t<nt;t++){const q=t*9,b=t*6;if(!pass)for(let c=0;c<3;c++){box[b+c]=cell(Math.min(P[q+c],P[q+3+c],P[q+6+c]),c);box[b+3+c]=cell(Math.max(P[q+c],P[q+3+c],P[q+6+c]),c)}
   for(let z=box[b+2];z<=box[b+5];z++)for(let y=box[b+1];y<=box[b+4];y++)for(let x=box[b];x<=box[b+3];x++){const i=x+N[0]*(y+N[1]*z);if(pass)list[--first[i]]=t;else first[i]++}}}
 // distance to the first wall along a direction, or far
 function ray(x,y,z,dx,dy,dz,far,any){let a=Math.floor((x-O[0])/C),b=Math.floor((y-O[1])/C),c=Math.floor((z-O[2])/C),best=far;const sx=dx>0?1:-1,sy=dy>0?1:-1,sz=dz>0?1:-1,ix=Math.abs(C/dx),iy=Math.abs(C/dy),iz=Math.abs(C/dz);
  let tx=dx?((a+(dx>0))*C+O[0]-x)/dx:9e9,ty=dy?((b+(dy>0))*C+O[1]-y)/dy:9e9,tz=dz?((c+(dz>0))*C+O[2]-z)/dz:9e9;
  for(let n=0;n<220;n++){if(a<0||b<0||c<0||a>=N[0]||b>=N[1]||c>=N[2])return best;const i=a+N[0]*(b+N[1]*c);
   for(let e=first[i],E=first[i+1];e<E;e++){const q=list[e]*9,ax=P[q],ay=P[q+1],az=P[q+2],ux=P[q+3]-ax,uy=P[q+4]-ay,uz=P[q+5]-az,vx=P[q+6]-ax,vy=P[q+7]-ay,vz=P[q+8]-az,hx=dy*vz-dz*vy,hy=dz*vx-dx*vz,hz=dx*vy-dy*vx,d=ux*hx+uy*hy+uz*hz;if(Math.abs(d)<1e-10)continue;
    const f=1/d,wx=x-ax,wy=y-ay,wz=z-az,u=f*(wx*hx+wy*hy+wz*hz);if(u<0||u>1)continue;const gx=wy*uz-wz*uy,gy=wz*ux-wx*uz,gz=wx*uy-wy*ux,v=f*(dx*gx+dy*gy+dz*gz);if(v<0||u+v>1)continue;const t=f*(vx*gx+vy*gy+vz*gz);if(t>1e-4&&t<best){if(any)return t;best=t}}
   const m=Math.min(tx,ty,tz);if(m>best)return best;if(m===tx){a+=sx;tx+=ix}else if(m===ty){b+=sy;ty+=iy}else{c+=sz;tz+=iz}}return best}
 const at=LAMPS.map(([name,x,z,y])=>({name,x,z,y:y+ray(x,y,z,1e-4,1,1e-4,2.4)-.11}));
 // around the globe, so that shadows are soft
 const G=[[.07,0,.04],[-.07,.02,.04],[0,-.03,-.08]];
 const seen=new Map(),out=[];
 for(const m of all){const p=arr(m.p),n=arr(m.n),a=arr(m.a),r=new Uint8Array(p.length/4*3);out.push(r);if(m.t===5)continue;
  for(let i=0;i<p.length;i+=4){const px=p[i]*k+lo[0]/1000,py=p[i+1]*k+lo[1]/1000,pz=p[i+2]*k+lo[2]/1000;if(py>4.4)continue;
   const l=Math.hypot(n[i],n[i+1],n[i+2])||1,nx=n[i]/l,ny=n[i+1]/l,nz=n[i+2]/l,h=(Math.round(px*40)+200)+400*((Math.round(py*40)+100)+300*((Math.round(pz*40)+400)+1000*((Math.round(nx*2)+2)+5*((Math.round(ny*2)+2)+5*(Math.round(nz*2)+2)))));
   let v=seen.get(h);if(v===undefined){const x=px+nx*.025,y=py+ny*.025,z=pz+nz*.025;let sum=0,room=0;
    for(const q of at){const dx=q.x-x,dy=q.y-y,dz=q.z-z,d2=dx*dx+dy*dy+dz*dz;if(d2>REACH*REACH)continue;const d=Math.sqrt(d2),c=(dx*nx+dy*ny+dz*nz)/d,w=(1-d2/REACH/REACH)**2;room+=w/(1+d2);if(c<=-.1)continue;let s_=0;
     for(const g of G){const ex=dx+g[0],ey=dy+g[1],ez=dz+g[2],e=Math.hypot(ex,ey,ez);if(ray(x,y,z,ex/e,ey/e,ez/e,e-.02,true)>=e-.02)s_++}
     sum+=s_/3*.62*w*(c+.1)/1.1/(d2+.16)}
    // indoors if there is a wall whichever way it looks
    let hit=0;const ox=Math.abs(nx)<.7?1:0,oy=1-ox;let ux=ny*0-nz*oy,uy=nz*ox-nx*0,uz=nx*oy-ny*ox;const ul=Math.hypot(ux,uy,uz)||1;ux/=ul;uy/=ul;uz/=ul;const wx=ny*uz-nz*uy,wy=nz*ux-nx*uz,wz=nx*uy-ny*ux;
    for(const[A,B]of[[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]]){const e=Math.hypot(1,A,B),dx=(nx+ux*A+wx*B)/e,dy=(ny+uy*A+wy*B)/e,dz=(nz+uz*A+wz*B)/e;if(ray(x,y,z,dx||1e-6,dy||1e-6,dz||1e-6,5,true)<5)hit++}
    // from the spreaders, straight down and out to about 60 degrees
    let deck=0;for(const f of FLOODS){const dx=f[0]-x,dy=f[1]-y,dz=f[2]-z,d=Math.hypot(dx,dy,dz),c=(dx*nx+dy*ny+dz*nz)/d,cone=cl((dy/d-.42)/.4,0,1);if(c<=0||!cone||ray(x,y,z,dx/d,dy/d,dz/d,d,true)<d)continue;deck+=c*cone*36/(d*d)}
    v=[sum,hit>4?1:hit>3?.6:0,Math.min(1,room*1.6),deck];seen.set(h,v)}
   const old=(a[i+1]/255)**2*2,b=v[0]+v[1]*old*.36*v[2];const o=i/4*3;r[o]=Math.round(255*Math.sqrt(Math.min(2,b)/2));r[o+1]=Math.round(255*v[1]);r[o+2]=Math.round(255*Math.sqrt(Math.min(2,v[3])/2))}}
 return{at,out,corners:seen.size}}
if(typeof self!=='undefined'&&typeof window==='undefined')self.onmessage=e=>{const{walls,all,buf,s,lo}=e.data,r=light(walls,all,buf,s,lo);self.postMessage(r,r.out.map(q=>q.buffer))};
