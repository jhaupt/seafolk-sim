// What there is to stand on outside the boat: docks, wharves, floats, bridges, land and the water itself, and what stops you: houses, piles and other boats.
// World axes as in bay.js, heights as in the scene (the water at .5). No graphics in here.
export function makeAshore({bay,s}){
 const cl=(x,a,b)=>x<a?a:x>b?b:x,Q=64,H=new Map(),BR=[];let L=[],HN=[],BN=[],cx=1e9,cz=0,ct=-9;
 const box=(q,x,z,g=0)=>{const dx=x-q.x,dz=z-q.z,l=dx*q.ux+dz*q.uz,n=-dx*q.uz+dz*q.ux;return Math.abs(l)<=q.l+g&&Math.abs(n)<=q.w+g?[l,n]:null};
 // everything near, gathered again after a few steps, since moored boats swing
 const near=(x,z)=>{if(Math.hypot(x-cx,z-cz)<12&&Math.abs(s.t-ct)<1)return;cx=x;cz=z;ct=s.t;L=bay.solids(x,z,60);const h=[];for(let i=-1;i<2;i++)for(let j=-1;j<2;j++)for(const q of H.get(Math.floor(x/Q)+i+','+(Math.floor(z/Q)+j))||[])h.push(q);HN=h;BN=BR.filter(q=>box(q,x,z,60))};
 const api={roofs:false,/* what block met last */met:null,
  // the houses and bridges, once town.bin is there
  town(t){const h=t.houses,S=t.size;for(const[a,c,o,n]of t.houseSquares)for(let i=o;i<o+n;i++){const x=a*S+h.x[i]/50,z=c*S+h.z[i]/50,k=h.a[i]/255*Math.PI,q={x,z,ux:Math.cos(k),uz:Math.sin(k),l:h.w[i]/40,w:h.d[i]/40,y:h.y[i]/20,h:h.h[i]/10},m=Math.floor(x/Q)+','+Math.floor(z/Q);H.has(m)?H.get(m).push(q):H.set(m,[q])}
   for(const[k,x,z,X,Z,w,a,b]of t.lines)if(k===3){const l=Math.hypot(X-x,Z-z)||.01;BR.push({x:(x+X)/2,z:(z+Z)/2,ux:(X-x)/l,uz:(Z-z)/l,l:l/2,w:w/2,top:a,top2:b,k})}cx=1e9},
  // walls and decks that another file draws (sinai.js)
  add({solid,decks}){for(const q of solid){const m=Math.floor(q.x/Q)+','+Math.floor(q.z/Q);H.has(m)?H.get(m).push(q):H.set(m,[q])}BR.push(...decks);cx=1e9},
  // rail: a wide wharf has a timber .30 m high along its edge, which town.js draws
  // the highest thing under somebody whose feet are at y. A dock can be climbed from the water, a bridge cannot
  top(x,z,y=3.5){near(x,z);const g=.5+bay.floor(x,z)-s.tide,w=.5+(s.height(x-s.x,z-s.z)-.5)*.5;let r=g>w?{y:g+.03,k:'land'}:{y:w+.02,k:'water'};
   const deck=(q,up)=>{const e=box(q,x,z);if(!e)return;const t=q.top+((q.top2??q.top)-q.top)*cl((e[0]+q.l)/(2*q.l),0,1),h=.5+t-(q.float?0:s.tide);if(h>r.y&&h<y+up)r={y:h,k:'dock',rail:q.k===0&&q.w>=2.5&&!q.float}};
   for(const q of L)if(!q.r&&q.tie)deck(q,3);for(const q of BN)deck(q,.6);
   // with the jet pack on, the roofs too, for somebody who comes from above. They are taken as level, at the top of the block that stands for the house
   if(api.roofs)for(const q of HN){const h=.5+q.y+q.h-s.tide;if(h>r.y&&h<y+.6&&box(q,x,z))r={y:h,k:'roof'}}return r},
  // moves [x,z] out of whatever it is in. True if it had to
  block(p,y,r=.2){near(p[0],p[1]);let hit=false;const out=q=>{const e=box(q,p[0],p[1],r);if(!e)return;hit=true;api.met=q;const a=q.l+r-Math.abs(e[0]),b=q.w+r-Math.abs(e[1]);let[l,n]=e;if(a<b)l=Math.sign(l||1)*(q.l+r);else n=Math.sign(n||1)*(q.w+r);p[0]=q.x+q.ux*l-q.uz*n;p[1]=q.z+q.uz*l+q.ux*n};
   for(const q of HN)if(y+(api.roofs?.5:0)<.5+q.y+q.h-s.tide&&y>.5+q.y-s.tide-3)out(q);
   for(const q of L)if(q.r){const dx=p[0]-q.x,dz=p[1]-q.z,d=Math.hypot(dx,dz)||.01,R=q.r+r;if(d<R&&y<.5+q.top-s.tide-.4){p[0]=q.x+dx/d*R;p[1]=q.z+dz/d*R;hit=true;api.met=q}}else if(!q.tie&&y<2.2)out(q);return hit},
  // where a line of sight first meets something to stand on, no farther than far. Null when a house is in the way or there is no room
  see(o,d,far){let a=.3;for(let t=.4;t<far;t+=Math.max(.12,t*.04)){const x=o[0]+d[0]*t,y=o[1]+d[1]*t,z=o[2]+d[2]*t;if(api.block([x,z],y,0))return null;if(y>api.top(x,z,y).y){a=t;continue}let b=t;for(let i=0;i<7;i++){const m=(a+b)/2;o[1]+d[1]*m>api.top(o[0]+d[0]*m,o[2]+d[2]*m,o[1]+d[1]*m).y?a=m:b=m}const p=[o[0]+d[0]*b,o[2]+d[2]*b],q=[...p];api.block(q,y);if(Math.hypot(q[0]-p[0],q[1]-p[1])>.5)return null;return{x:q[0],z:q[1],y:api.top(q[0],q[1],y).y}}return null},
  // the closest place ashore, on a dock or on land, but not right against her
  closest(){for(let r=7;r<700;r*=1.12)for(let i=0;i<28;i++){const a=i/28*6.2832,x=s.x+r*Math.sin(a),z=s.z+r*Math.cos(a),t=api.top(x,z,3.5);if((t.k==='dock'||t.k==='land'&&t.y>.9)&&!api.block([x,z],t.y,.5)&&bay.inside(x,z))return{x,z,y:t.y}}return null}};
 return api}
