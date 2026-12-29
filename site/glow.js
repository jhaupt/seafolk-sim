// Water that glows at night where it is stirred, as it does around here in late summer: comb jellies and tiny plankton that flash when something moves the water.
// How strong it is in each season follows what people see on the Sound, by judgment and not from measurements. A bright moon drowns most of it.
// This part keeps track of what stirs the water besides the boat herself (that is in the page's sea shader): the friendly dolphin, and small fish that dart away from her sides.
import * as T from 'three';
export const SEASON=[.12,1,.6,0],COLOR='vec3(.04,.62,.60)';
export function makeGlow({U}){
 // each streak: from x0,z0 to x1,z1 relative to the boat; how wide and how bright
 const line={value:[...Array(8)].map(()=>new T.Vector4())},how={value:[...Array(8)].map(()=>new T.Vector2())},fish=[0,1,2,3].map(()=>({t:9,x:0,z:0,ux:0,uz:0,v:0,k:0})),trail=[];let next=1,t=0,was=0;
 const api={line,how,fish,trail,level:0,
  update(s,dt,sky,season,dolphin){const g=api.level=U.glow.value=SEASON[season]*sky.night*(1-.72*sky.moonlight)*(1-.25*Math.min(1,U.wet.value));if(g<.01){trail.length=0;return}t+=dt;
   const q=dolphin?.q;if(q&&q.state!=='away'&&q.y>-2.6&&q.y<.5){if(t-was>.28){was=t;trail.unshift({x:q.x,z:q.z,t});if(trail.length>4)trail.pop()}}while(trail.length&&t-trail[trail.length-1].t>1.7)trail.pop();
   for(let i=0;i<4;i++){const b=trail[i],a=i?trail[i-1]:q;if(!b||!a){how.value[i].y=0;continue}const e=Math.max(0,1-(t-b.t)/1.7);line.value[i].set(a.x-s.x,a.z-s.z,b.x-s.x,b.z-s.z);how.value[i].set(.38+.5*(1-e),1.1*e)}
   // fish: startled by her bow wave, a dash of a few meters, off to one side
   next-=dt*Math.min(1,Math.abs(s.u)/2);if(next<0){next=.7+Math.random()*3.2;const f=fish.find(f=>f.t>1.1);if(f){const g_=Math.random()<.5?-1:1,a=s.psi*Math.PI/180,c=Math.cos(a),n=Math.sin(a),l=-2+Math.random()*14,o=g_*(2.4+Math.random()*3.5),h=g_*(.4+Math.random()*1.1),X=Math.sin(h),Z=Math.cos(h);f.t=0;f.v=3+Math.random()*3.5;f.k=.5+Math.random()*.5;f.x=s.x+c*o-n*l;f.z=s.z+n*o+c*l;f.ux=c*X-n*Z;f.uz=n*X+c*Z}}
   fish.forEach((f,i)=>{f.t+=dt;const j=i+4;if(f.t>1.1){how.value[j].y=0;return}const d=f.v*(1-Math.exp(-f.t*2.6))/1.2,b=Math.max(0,d-1.5);line.value[j].set(f.x+f.ux*d-s.x,f.z+f.uz*d-s.z,f.x+f.ux*b-s.x,f.z+f.uz*b-s.z);how.value[j].set(.13,f.k*Math.min(1,f.t*9)*(1-f.t/1.1))})}};
 return api}
