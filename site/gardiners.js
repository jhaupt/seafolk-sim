// What people know Gardiners Island by from the water: the white windmill of 1795 above the beach of Cherry Harbor, and the brick manor house on the rise behind it.
// The windmill: from the measured drawings of the Historic American Engineering Record (1978), which way it faces from the USGS laser survey of 2024. The manor house: plan, heights and roof lines from that survey, its south front from public photographs.
// Guesses: the manor house's other three sides, and that the windmill still has the weathercock of the drawings.
// Drawn by lighthouse.js like Greenport's. Local meters: z the way the front looks, x to the right as seen from the front, y above the foot.
import {craft} from './craft.js';
import {turn,win,TRIM,PANE} from './lighthouse.js';
import {roof} from './portjeff.js';
const WHITE=[.90,.90,.87],CAP=[.74,.75,.75],SAIL=[.86,.86,.83],BRICK=[.46,.23,.19],SLATE=[.15,.17,.21],GOLD=[.55,.45,.22],DARK=[.10,.10,.11],LEAD=[.45,.48,.50],LINE=[.62,.62,.60];
export const TOWN=[['Gardinersmill',-32762.2,17372.4,9.6,[.64,-.768]],['Gardinersmanor',-32832.7,18203,31.55,[.184,-.983]]];
export const FAR=['Gardinersmill','Gardinersmanor'];
export const DRAW={
 // eight leaning sides of white shingles, a cap like a steep roof with cut corners, four sails of open lattice
 Gardinersmill(L){const s=craft(1,1,10),o=craft(1,1,10),a0=.3927,R=y=>(2.83-y*.1)/.9239;turn(s,[[-1.2,R(-1.2)],[0,R(0)],[6.6,R(6.6)]],WHITE,8,0,0,a0);L.push([s.done()]);
  // the edges of the shingles
  for(let k=1;k<22;k++){const y=k*.3,r=R(y)+.012;for(let i=0;i<8;i++){const p=j=>{const a=a0+j*.7854;return[r*Math.cos(a),y,r*Math.sin(a)]};o.bar(p(i),p(i+1),.014,LINE,3)}}
  {const f=2.25,b=2.2,w=2.3,y=6.55,t=9.2,rf=1.88,rb=1.9,P=[[-w,-1.1],[-w,1.1],[-1.3,f],[1.3,f],[w,1.1],[w,-1.1],[1.3,-b],[-1.3,-b]],A=[[0,t,rf],[0,t+.14,0],[0,t,-rb]],at=i=>{const q=P[(i+8)%8];return[q[0],y,q[1]]};
   o.quad(at(0),at(1),A[0],A[2],CAP).tri(at(1),at(2),A[0],CAP).tri(at(2),at(3),A[0],WHITE).tri(at(3),at(4),A[0],CAP).quad(at(4),at(5),A[2],A[0],CAP).tri(at(5),at(6),A[2],CAP).tri(at(6),at(7),A[2],WHITE).tri(at(7),at(0),A[2],CAP);turn(o,[[y-.02,R(6.6)-.1],[y,2.45]],WHITE,8,0,0,a0);
   for(const g of[-1,1])o.bar([g*1.3,y,f+.03],[0,t,rf+.05],.07,TRIM,4);o.box(0,7.75,2.0,.65,.75,.2,DARK)}
  const C=[0,7.78,3.55];o.bar([0,7.68,1.6],[0,7.8,3.95],.3,SAIL,4);for(let i=0;i<4;i++){const a=.76+i*1.5708,c=Math.cos(a),q=Math.sin(a),z=i%2?.14:-.14,p=(r,w)=>[C[0]+r*c-w*q,C[1]+r*q+w*c,C[2]+z+(w>0?-.12:.1)*Math.abs(w)-.02*r];o.bar(p(0,0),p(6.4,0),.13,SAIL,4,.07);
   for(const w of[-.78,-.02,.7,1.39])o.bar(p(1.95,w),p(6.25,w),.03,SAIL,3);for(let k=0;k<=13;k++)o.bar(p(1.95+k*.331,-.78),p(1.95+k*.331,1.39),.027,SAIL,3)}
  const wn=(a,y,x,w,h)=>{const n=[Math.sin(a),Math.cos(a)],d=(2.83-(y-h/2)*.1)+.03;win(o,n[0]*d+n[1]*x,y,n[1]*d-n[0]*x,n[0],n[1],w,h)};wn(.698,4.4,.3,.75,1.2);wn(.698,6.05,0,.5,.55);wn(.698,1.75,-1.0,.5,.7);wn(2.269,1.75,.6,.65,1.05);{const n=[Math.sin(-2.443),Math.cos(-2.443)],P=(x,y,d)=>[n[0]*d+n[1]*x,y,n[1]*d-n[0]*x];o.quad(P(-.55,-.1,2.9),P(.55,-.1,2.9),P(.55,2.1,2.72),P(-.55,2.1,2.72),LINE).quad(P(-.45,0,2.93),P(.45,0,2.93),P(.45,2,2.75),P(-.45,2,2.75),WHITE)}
  // a weathercock behind
  o.bar([0,8.7,-1.95],[0,11.1,-1.95],.04,WHITE,4);for(const[A,B,D]of[[[-.45,11.2],[.1,11.05],[-.35,11.6]],[[-.25,11.3],[.25,11.2],[.3,11.6]],[[.2,11.4],[.35,11.75],[.45,11.6]]])o.tri([0,A[1],-1.95+A[0]],[0,B[1],-1.95+B[0]],[0,D[1],-1.95+D[0]],GOLD);L.push([o.done()])},
 // brick, two floors under a steep hipped roof with two high chimneys, low wings on both sides, a wide glazed bay to the south
 Gardinersmanor(L){const b=craft(1,1,10),o=craft(1,1,10),a=7.9,d=5.3,E=7.2,T=11.2;b.box(0,-1.5,0,2*a,E+1.5,2*d,BRICK,BRICK);
  o.box(0,E-.1,0,2*a+1,.35,2*d+1,TRIM,LEAD);{const x=a+.4,z=d+.4,y=E+.25,r=2.6;o.quad([-x,y,z],[x,y,z],[r,T,0],[-r,T,0],SLATE).quad([x,y,-z],[-x,y,-z],[-r,T,0],[r,T,0],SLATE).tri([x,y,z],[x,y,-z],[r,T,0],SLATE).tri([-x,y,-z],[-x,y,z],[-r,T,0],SLATE)}
  for(const g of[-1,1]){b.box(g*4.9,7.6,-1.2,2.0,5.7,1.1,BRICK);o.box(g*4.9,13.2,-1.2,2.25,.55,1.35,LEAD)}
  for(const g of[-1,1])for(const x of[-3.1,0,3.1]){const Z=g*3.35;o.box(x,8.1,Z-g*.6,1.15,1.75,1.9,TRIM,LEAD);win(o,x,8.95,Z+g*.36,0,g,.65,1.15)}
  for(const g of[-1,1])for(const x of[-5.9,-3.1,0,3.1,5.9])win(o,x,5.5,g*d,0,g,.95,1.95);win(o,5.9,2.0,d,0,1,.95,2.1);win(o,-6.6,2.0,d,0,1,.8,2.1);for(const x of[-5.9,-3.1,3.1,5.9])win(o,x,2.0,-d,0,-1,.95,2.1);o.box(0,0,-d-.5,2.4,3.2,1,TRIM);
  for(const g of[-1,1])for(const z of[-3,0,3])win(o,g*a,5.5,z,g,0,.95,1.95);
  // the bay
  {const P=[[-5.3,d],[-5.3,9.6],[-4,10.8],[3.4,10.8],[4.7,9.6],[4.7,d]];for(let i=1;i<6;i++){const p=P[i-1],q=P[i],f=(u,y,k=0)=>{const l=Math.hypot(q[0]-p[0],q[1]-p[1]);return[p[0]+(q[0]-p[0])*u+k*-(q[1]-p[1])/l*1,y,p[1]+(q[1]-p[1])*u+k*(q[0]-p[0])/l*1]};o.quad(f(0,-1),f(1,-1),f(1,3.95),f(0,3.95),TRIM);const n=i===3?3:i%2?1:1;
    for(let k=0;k<n;k++){const u0=(k+.08)/n,u1=(k+.92)/n;o.quad(f(u0,.5,.06),f(u1,.5,.06),f(u1,3.0,.06),f(u0,3.0,.06),PANE);for(let m=1;m<4;m++){const u=u0+(u1-u0)*m/4;o.bar(f(u,.5,.08),f(u,3.0,.08),.03,TRIM,3)}for(const y of[1.3,2.15])o.bar(f(u0,y,.08),f(u1,y,.08),.03,TRIM,3)}o.bar(f(0,3.9,.05),f(1,3.9,.05),.16,TRIM,4)}
   const m=[-.3,3.97,8];for(let i=0;i<6;i++){const p=P[i],q=P[(i+1)%6];o.tri([p[0],3.96,p[1]],[q[0],3.96,q[1]],m,LEAD)}o.box(-.3,-1,11.3,8,1.15,1.4,LEAD)}
  // the wings
  for(const[x0,x1,p0,p1,zb]of[[-12.7,-7.9,-17.3,-12.7,-11.5],[7.9,16.5,16.5,21.3,-13.5]]){const m=(x0+x1)/2,e=3.75,r=5.6;b.box(m,-1.5,.55,x1-x0,e+1.5,4.1,BRICK,BRICK);roof(o,x0,x1,-1.5,2.6,e,r,BRICK,SLATE,0,.25);b.box((p0+p1)/2,-1.5,(zb+3.2)/2,p1-p0,e+1.5,3.2-zb,BRICK,BRICK);roof(o,p0,p1,zb,3.2,e,r,BRICK,SLATE,1,.3);
   for(const z of[3.2,zb]){const g=z>0?1:-1,c=(p0+p1)/2;for(const k of[-1,1]){win(o,c+k*1.25,1.9,z,0,g,.95,2.0);o.bar([c+k*2.55,e-.1,z+g*.2],[c,r-.05,z+g*.2],.12,TRIM,4)}o.bar([p0-.2,e,z+g*.1],[p1+.2,e,z+g*.1],.12,TRIM,4);for(let i=0;i<10;i++){const q=j=>[c+.36*Math.cos(j*.6283),4.5+.36*Math.sin(j*.6283),z+g*.05];o.tri([c,4.5,z+g*.05],q(i),q(i+1),TRIM)}}
   const n=x1-x0>6?4:3;for(let i=0;i<n;i++)win(o,x0+(x1-x0)*(i+.5)/n,1.9,2.6,0,1,.9,1.9);const X=x0<0?p0:p1,g=x0<0?-1:1;for(let i=0;i<5;i++)win(o,X,1.9,1.2-i*2.7,g,0,.9,1.9);b.box(x0<0?-13.3:17.2,3.5,-3.2,1.5,4,1,BRICK);o.box(x0<0?-13.3:17.2,7.4,-3.2,1.7,.3,1.2,LEAD)}
  L.push([b.done(),5]);L.push([o.done()])}};
// the plain blocks that stood in these places
export const GONE=[[-32832.7,18203,22]];
