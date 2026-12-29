// The shapes of the other boats: a sloop, a cabin cruiser and a center console for the ones close by, and simple ones for farther off. All invented.
// A shape is made in meters for a boat of the given length and beam, then scaled: x across in beams, y up in tenths of the length, z along in lengths, bow at +.5.
import * as T from 'three';
const WHITE=[.90,.90,.87],GLASS=[.09,.12,.15],DECK=[.82,.81,.76],NONSKID=[.70,.70,.66],DARK=[.13,.14,.15],HULL=[-1,0,0],SPAR=[.74,.74,.70],TEAK=[.50,.36,.23],BLUE=[.13,.21,.37],BOOT=[.16,.17,.20],PAINT=[.33,.12,.10],STEEL=[.66,.67,.68],RED=[.60,.13,.10];
const cl=(x,a,b)=>x<a?a:x>b?b:x,spline=(P,u)=>{let i=0;while(i<P.length-2&&u>P[i+1][0])i++;const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],t=cl((u-b[0])/(c[0]-b[0]),0,1);return b.map((_,k)=>{const m=(c[k]-a[k])/(c[0]-a[0]||1)*(c[0]-b[0]),n=(d[k]-b[k])/(d[0]-b[0]||1)*(c[0]-b[0]);return b[k]*(2*t**3-3*t*t+1)+m*(t**3-2*t*t+t)+c[k]*(3*t*t-2*t**3)+n*(t**3-t*t)})};
export function craft(len,beam,fat=1){const P=[],C=[],M=[],up=len*.1*fat;
 const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l)};
 // normals are kept for the scaled shape: the page divides them by the size of each boat
 const v=(p,n,k)=>{P.push(p[0]/beam,p[1]/up,p[2]/len);M.push(n[0]*beam,n[1]*up,n[2]*len);C.push(...k)};
 const o={
  tri(a,b,c,k,n){n=n||Array(3).fill(unit(cross(sub(b,a),sub(c,a))));v(a,n[0],k);v(b,n[1],k);v(c,n[2],k);return o},
  quad(a,b,c,d,k,n){const f=n||Array(4).fill(unit(cross(sub(c,a),sub(d,b))));o.tri(a,b,c,k,[f[0],f[1],f[2]]);o.tri(a,c,d,k,[f[0],f[2],f[3]]);return o},
  // a grid of points with a smooth surface through them
  sheet(G,k){const n=G.length,m=G[0].length,Nn=G.map((r,i)=>r.map((_,j)=>unit(cross(sub(G[Math.min(n-1,i+1)][j],G[Math.max(0,i-1)][j]),sub(G[i][Math.min(m-1,j+1)],G[i][Math.max(0,j-1)])))));for(let i=0;i<n-1;i++)for(let j=0;j<m-1;j++)o.quad(G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1],typeof k==='function'?k(j,i):k,[Nn[i][j],Nn[i+1][j],Nn[i+1][j+1],Nn[i][j+1]]);return o},
  // a straight round bar, thinner at one end if asked
  bar(a,b,r,k,n=6,r2=r){const d=unit(sub(b,a)),u=unit(cross(d,Math.abs(d[1])>.9?[1,0,0]:[0,1,0])),w=cross(d,u),at=(p,q,i)=>{const c=Math.cos(i/n*6.2832),s=Math.sin(i/n*6.2832);return[p[0]+(u[0]*c+w[0]*s)*q,p[1]+(u[1]*c+w[1]*s)*q,p[2]+(u[2]*c+w[2]*s)*q]},nn=i=>unit(sub(at(a,1,i),a));for(let i=0;i<n;i++)o.quad(at(a,r,i),at(a,r,i+1),at(b,r2,i+1),at(b,r2,i),k,[nn(i),nn(i+1),nn(i+1),nn(i)]);return o},
  line(L,r,k,n=4){for(let i=0;i<L.length-1;i++)o.bar(L[i],L[i+1],r,k,n);return o},
  // a house: foot and top each [half width aft, half width forward, z aft, z forward], and a dark band of windows if asked
  house(y,h,a,b,k,roof,glass){const c=(q,Y,s,e)=>[s*(e?q[1]:q[0]),Y,e?q[3]:q[2]],mix=(p,q,t)=>p.map((e,i)=>e+(q[i]-e)*t);const W=[[-1,0,-1,1],[-1,1,1,1],[1,1,1,0],[1,0,-1,0]];
   for(const[s,e,t,f]of W){const A=c(a,y,s,e),B=c(a,y,t,f),D=c(b,y+h,t,f),E=c(b,y+h,s,e);o.quad(A,B,D,E,k);if(glass&&(glass.aft||!(e===0&&f===0))){const[l,g]=glass.y,n=unit(cross(sub(D,A),sub(E,B))),mid=mix(A,D,.5),out=n[0]*mid[0]+n[2]*(mid[2]-(a[2]+a[3])/2)>0?1:-1,at=(u,w)=>{const p=mix(mix(A,B,u),mix(E,D,u),w);return p.map((e,i)=>e+n[i]*out*.012)},m=e===f?glass.n||3:glass.f||2;for(let i=0;i<m;i++){const u=.06+i/m*.88,U=.06+(i+1)/m*.88-.035;o.quad(at(u,l),at(U,l),at(U,g),at(u,g),GLASS)}}}
   return o.quad(c(b,y+h,-1,0),c(b,y+h,-1,1),c(b,y+h,1,1),c(b,y+h,1,0),roof||k)},
  box(x,y,z,w,h,l,k,top){return o.house(y,h,[w/2,w/2,z-l/2,z+l/2],[w/2,w/2,z-l/2,z+l/2],k,top)&&o.shift(x)},
  shift(x){if(x)for(let i=P.length-15*6;i<P.length;i+=3)P[i]+=x/beam;return o},
  // the hull. Q: [0 stern to 1 bow, half breadth at the deck, height of the deck, half breadth at the water]. well: [from, to, half width, depth] is where the crew stands
  hull(Q,{rake=.8,deep=.4,well,deck=DECK,n=15,low=BOOT}={}){const S=[...Array(n+1)].map((_,i)=>{const u=1-(1-i/n)**1.25;return spline(Q,u)}),z=(q,y)=>(q[0]-.5)*len-rake*Math.max(0,(q[0]-.55)/.45)**2*(1-y/q[2]),row=(q,g)=>[[1,q[1]],[1,q[1]+.025],[.93,q[1]+.02],[.62,0],[.30,0],[.13,0],[0,0],[-1,0]].map(([f,x],j)=>{const y=f<0?-deep:f*q[2],t=cl(f,0,1);return[g*(j<3?x-(f<1?(q[1]-q[3])*.03:0):f<0?q[3]*.55:q[3]+(q[1]-q[3])*t**1.25),y,z(q,y)]});
   for(const g of[-1,1])o.sheet(S.map(q=>row(q,g)),j=>j<2?low:j<4?HULL:j<5?[.84,.84,.82]:PAINT);const a=row(S[0],-1),b=row(S[0],1);for(let j=2;j<7;j++)o.quad(a[j],b[j],b[j+1],a[j+1],j<4?HULL:PAINT);
   const d=q=>q[2]-.05,edge=(q,x)=>[x,d(q)+(q[1]-Math.abs(x))*.06,(q[0]-.5)*len];for(let i=0;i<n;i++){const p=S[i],q=S[i+1],u=(p[0]+q[0])/2,w=well&&u>well[0]&&u<well[1]?well[2]:0;if(!w)o.quad(edge(p,-p[1]),edge(q,-q[1]),edge(q,q[1]),edge(p,p[1]),deck);else{const f=well[3];for(const g of[-1,1]){const A=edge(p,g*Math.min(w,p[1]*.86)),B=edge(q,g*Math.min(w,q[1]*.86));o.quad(edge(p,g*p[1]),edge(q,g*q[1]),B,A,deck);o.quad(A,B,[B[0],B[1]-f,B[2]],[A[0],A[1]-f,A[2]],WHITE)}
     const A=edge(p,Math.min(w,p[1]*.86)),B=edge(q,Math.min(w,q[1]*.86));o.quad([-A[0],A[1]-f,A[2]],[-B[0],B[1]-f,B[2]],[B[0],B[1]-f,B[2]],[A[0],A[1]-f,A[2]],NONSKID);const pu=i?(S[i-1][0]+p[0])/2:-1,nu=i<n-1?(q[0]+S[i+2][0])/2:2;if(pu<=well[0])o.quad([-A[0],A[1],A[2]],A,[A[0],A[1]-f,A[2]],[-A[0],A[1]-f,A[2]],WHITE);if(nu>=well[1])o.quad([-B[0],B[1],B[2]],B,[B[0],B[1]-f,B[2]],[-B[0],B[1]-f,B[2]],WHITE)}}
   o.at=u=>{const q=spline(Q,u);return{b:q[1],y:q[2],z:(u-.5)*len}};return o},
  // a rail around the deck, with posts
  rail(us,h,r=.013,k=STEEL,mid=false){for(const g of[-1,1]){const L=us.map(u=>{const q=o.at(u);return[g*(q.b-.05),q.y,q.z]});L.forEach(p=>o.bar(p,[p[0],p[1]+h,p[2]],r,k,3));for(const e of mid?[.5,1]:[1])for(let i=0;i<L.length-1;i++)o.bar([L[i][0],L[i][1]+h*e,L[i][2]],[L[i+1][0],L[i+1][1]+h*e,L[i+1][2]],r*.8,k,3)}return o},
  done(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('nm',new T.Float32BufferAttribute(M,3));g.setAttribute('tc',new T.Float32BufferAttribute(C,3));return g}};
 return o}
const SLOOP=[[0,.95,.98,.62],[.2,1.38,.94,1.12],[.45,1.58,.95,1.36],[.7,1.22,1.05,.86],[.88,.62,1.18,.32],[1,.03,1.30,.01]];
// the wires of a sloop: they start at the deck and meet at the masthead
const wires=(o,r,n,top,mz)=>{const s=o.at(0),b=o.at(1),m=o.at(.55),h=[0,top,mz],sp=[.98,top*.56,mz-.12];o.bar([0,s.y,s.z+.08],h,r,DARK,n);o.bar([0,b.y+.05,b.z-.10],[0,top*.97,mz+.07],r*2.6,WHITE,n+1,r*1.2);for(const g of[-1,1]){const c=[g*(m.b-.06),m.y,mz-.18],p=[g*sp[0],sp[1],sp[2]];o.bar(c,p,r,DARK,n);o.bar(p,h,r,DARK,n);o.bar([0,sp[1],mz],p,.022,SPAR,n)}return o};
const sloop=()=>{const o=craft(9.4,3.2).hull(SLOOP,{rake:1.0,well:[.10,.36,.62,.5],n:16}),mz=.75;
 o.house(.86,.50,[.95,.55,-1.25,2.35],[.84,.42,-1.18,1.95],WHITE,DECK,{y:[.42,.78],n:3,f:1}); // cabin
 o.box(0,1.36,-.62,.62,.06,.9,GLASS).box(0,1.28,1.15,.5,.09,.5,GLASS); // hatches
 o.house(1.30,.62,[.88,.80,-1.55,-.75],[.76,.62,-1.60,-1.05],BLUE,BLUE,{y:[.25,.8],n:1,f:1}); // spray hood
 for(const g of[-1,1]){o.box(g*.72,.96,-2.5,.16,.17,2.2,DECK);o.bar([g*.80,1.10,-2.1],[g*.80,1.26,-2.1],.085,STEEL,8);o.bar([g*.62,1.42,-.9],[g*.55,1.42,1.5],.02,TEAK,3)}
 o.bar([0,.5,-3.0],[0,1.25,-2.95],.06,WHITE);{const L=[...Array(11)].map((_,i)=>[.36*Math.cos(i*.6283),1.28+.36*Math.sin(i*.6283),-3.02]);o.line(L,.016,STEEL,3)} // wheel
 o.bar([0,.9,mz],[0,12.4,mz],.075,SPAR,8,.05).bar([0,2.02,mz-.1],[0,2.05,-3.0],.055,SPAR,6); // mast and boom
 {const K=[[.06,2.12],[.17,2.18],[.20,2.36],[.12,2.62],[0,2.70],[-.12,2.62],[-.20,2.36],[-.17,2.18],[-.06,2.12]];o.sheet([0,1,2,3,4].map(i=>K.map(([x,y])=>{const t=i/4;return[x*(1.15-.65*t),2.08+(y-2.08)*(1.25-.75*t),mz-.12-3.3*t]})),BLUE)} // the mainsail under its cover
 o.bar([0,2.05,-2.75],[0,1.0,-3.3],.014,WHITE,3);wires(o,.011,3,12.35,mz);o.bar([0,12.4,mz],[0,13.1,mz],.008,DARK,3).box(0,12.42,mz-.12,.05,.10,.3,DARK);
 o.rail([.02,.16,.30,.44,.58,.72,.85,.95],.62,.012,STEEL,true);{const b=o.at(.95),t=o.at(1);for(const g of[-1,1])o.bar([g*(b.b-.05),b.y+.62,b.z],[0,t.y+.66,t.z+.05],.014,STEEL,3)}
 o.bar([0,1.33,4.45],[0,1.22,4.95],.05,DARK,4);for(const g of[-1,1])for(const u of[.32,.52,.70]){const q=o.at(u);o.bar([g*(q.b+.12),q.y-.12,q.z],[g*(q.b+.09),q.y-.66,q.z],.10,WHITE,6)} // anchor, fenders
 return o.done()};
const CRUISER=[[0,1.50,1.10,1.36],[.25,1.66,1.14,1.48],[.5,1.68,1.28,1.38],[.72,1.42,1.50,.92],[.9,.72,1.72,.36],[1,.04,1.86,.02]];
const cruiser=()=>{const o=craft(9.8,3.45).hull(CRUISER,{rake:1.5,well:[.04,.30,1.25,.55],n:15});
 o.house(1.12,1.18,[1.36,1.18,-1.95,2.1],[1.24,1.0,-1.95,.85],WHITE,DECK,{y:[.36,.86],n:4,f:3,aft:true}); // cabin
 o.house(1.38,.34,[1.05,.42,1.6,3.5],[.92,.30,1.5,3.1],WHITE,DECK,{y:[.3,.75],n:2,f:1}); // trunk forward
 o.box(0,2.30,-.55,2.72,.09,3.4,WHITE);o.house(2.39,.62,[1.12,.96,-1.6,.75],[1.16,1.02,-1.6,.60],WHITE,NONSKID);o.house(2.98,.34,[1.0,.8,.45,.62],[.94,.72,.18,.32],GLASS,GLASS); // flying bridge and its screen
 o.box(0,3.02,-.15,.8,.32,.35,WHITE).box(0,2.75,-1.1,1.7,.55,.45,BLUE);
 for(const g of[-1,1]){o.line([[g*1.12,2.4,-1.95],[g*1.05,4.25,-1.65],[g*1.05,4.32,.35],[g*1.0,3.0,.55]],.028,STEEL,4)}o.box(0,4.28,-.65,2.3,.06,2.15,BLUE); // bimini
 o.bar([0,4.34,-1.1],[0,4.62,-1.1],.05,WHITE,5).bar([0,4.62,-1.1],[0,4.80,-1.1],.30,WHITE,10,.24).bar([.7,4.3,-1.5],[.75,6.6,-1.9],.012,WHITE,3).bar([-.7,4.3,-1.5],[-.75,6.6,-1.9],.012,WHITE,3); // radar, whips
 o.box(0,.18,-5.15,2.5,.07,.6,TEAK);for(const g of[-1,1])o.bar([g*.95,.60,-4.7],[g*.95,1.7,-4.75],.02,STEEL,3);
 o.rail([.44,.56,.68,.80,.90,.97],.62,.016,STEEL);{const t=o.at(.97);o.bar([-(t.b-.05),t.y+.62,t.z],[t.b-.05,t.y+.62,t.z],.014,STEEL,3)}
 o.bar([0,1.88,4.3],[0,1.76,5.05],.06,STEEL,4);for(const g of[-1,1])for(const u of[.18,.42,.62]){const q=o.at(u);o.bar([g*(q.b+.15),q.y-.10,q.z],[g*(q.b+.11),q.y-.72,q.z],.11,u===.42?BLUE:WHITE,6)}
 return o.done()};
const OPEN=[[0,1.02,.74,.95],[.3,1.14,.78,1.02],[.6,1.12,.90,.90],[.82,.76,1.08,.48],[.94,.36,1.19,.16],[1,.05,1.25,.02]];
const consol=()=>{const o=craft(6.6,2.4,1.15).hull(OPEN,{rake:.9,well:[.10,.86,.92,.48],n:14,deep:.3});
 o.house(.34,1.02,[.40,.36,-.75,.25],[.36,.32,-.72,.05],WHITE,DARK);o.house(1.34,.42,[.36,.33,-.10,.06],[.32,.28,-.30,-.16],GLASS,GLASS); // console and screen
 o.box(0,.34,-1.45,.95,.62,.45,WHITE).box(0,.96,-1.45,1.0,.12,.5,BLUE).bar([-.45,1.05,-1.68],[-.45,1.45,-1.72],.018,STEEL,3).bar([.45,1.05,-1.68],[.45,1.45,-1.72],.018,STEEL,3).bar([-.45,1.45,-1.72],[.45,1.45,-1.72],.05,BLUE,5);
 for(const g of[-1,1]){o.line([[g*.55,.34,.15],[g*.62,2.25,-.05]],.024,STEEL,4);o.line([[g*.55,.34,-1.0],[g*.62,2.25,-1.15]],.024,STEEL,4);o.line([[g*.62,2.2,-.05],[g*.62,2.2,-1.15]],.02,STEEL,3);o.bar([g*.7,2.3,-1.4],[g*1.1,4.5,-1.9],.014,WHITE,3,.006)}
 o.box(0,2.25,-.65,1.75,.07,1.95,[.86,.86,.84]);o.box(0,.34,1.35,.9,.36,.8,WHITE,BLUE);
 o.house(.55,.62,[.20,.24,-3.95,-3.40],[.16,.22,-3.85,-3.42],DARK,DARK).bar([0,.6,-3.6],[0,-.3,-3.65],.10,DARK,5); // outboard
 o.rail([.64,.74,.84,.93],.36,.014,STEEL);{const t=o.at(.93);o.bar([-(t.b-.05),t.y+.36,t.z],[t.b-.05,t.y+.36,t.z],.013,STEEL,3)}
 for(const g of[-1,1])for(const u of[.25,.55]){const q=o.at(u);o.bar([g*(q.b+.10),q.y-.05,q.z],[g*(q.b+.08),q.y-.42,q.z],.08,WHITE,6)}
 return o.done()};
// farther off: the same outline, the stays included, with a tenth of the triangles
const farSloop=()=>{const o=craft(9.4,3.2).hull(SLOOP,{rake:1.0,n:5});o.house(.86,.50,[.95,.55,-1.25,2.35],[.84,.42,-1.18,1.95],WHITE,DECK,{y:[.42,.78],n:1,f:1}).house(1.30,.62,[.88,.80,-1.55,-.75],[.76,.62,-1.60,-1.05],BLUE,BLUE);o.bar([0,.9,.75],[0,12.4,.75],.08,SPAR,4,.06).box(0,2.05,-1.1,.32,.5,3.4,BLUE);return wires(o,.018,3,12.35,.75).done()};
const farCruiser=()=>craft(9.8,3.45).hull(CRUISER,{rake:1.5,n:5}).house(1.12,1.18,[1.36,1.18,-1.95,2.1],[1.24,1.0,-1.95,.85],WHITE,DECK,{y:[.36,.86],n:1,f:1}).house(2.30,.70,[1.16,.96,-1.9,.75],[1.16,1.02,-1.9,.60],WHITE,NONSKID).box(0,4.28,-.65,2.3,.06,2.15,BLUE).bar([1.05,2.4,-1.6],[1.05,4.3,-1.6],.03,STEEL,3).bar([-1.05,2.4,-1.6],[-1.05,4.3,-1.6],.03,STEEL,3).done();
const farOpen=()=>craft(6.6,2.4,1.15).hull(OPEN,{rake:.9,n:5,deck:NONSKID}).house(.7,.72,[.40,.36,-.75,.25],[.36,.32,-.72,.05],WHITE,DARK).box(0,2.25,-.65,1.75,.07,1.95,WHITE).bar([.62,.7,-.6],[.62,2.25,-.6],.04,STEEL,3).bar([-.62,.7,-.6],[-.62,2.25,-.6],.04,STEEL,3).box(0,.55,-3.6,.42,.62,.5,DARK).done();
// a flat deck barge: rake at both ends, coamings, a winch, a deck house, tires along the side
const barge=()=>{const L=47,W=11,o=craft(L,W);const S=[[-.5,1.0],[-.44,0],[.44,0],[.5,1.0]].map(([z,u])=>[z*L,u*1.6-.7]);for(const g of[-1,1])for(let i=0;i<3;i++)o.quad([g*W/2,1.75,S[i][0]],[g*W/2,1.75,S[i+1][0]],[g*W/2,S[i+1][1],S[i+1][0]],[g*W/2,S[i][1],S[i][0]],HULL);for(let i=0;i<3;i+=2)o.quad([-W/2,S[i][1],S[i][0]],[W/2,S[i][1],S[i][0]],[W/2,S[i+1][1],S[i+1][0]],[-W/2,S[i+1][1],S[i+1][0]],HULL);for(const[e,z]of[[-1,S[0]],[1,S[3]]])o.quad([-W/2,1.75,z[0]],[W/2,1.75,z[0]],[W/2,z[1],z[0]],[-W/2,z[1],z[0]],HULL);o.quad([-W/2,1.75,-L/2],[W/2,1.75,-L/2],[W/2,1.75,L/2],[-W/2,1.75,L/2],[.34,.29,.25]);
 o.box(0,1.75,3,W*.72,.55,L*.55,HULL,[.25,.22,.20]).box(0,1.75,-L*.40,5,2.5,4,WHITE,DECK).box(1.2,2.8,-L*.40+2.03,.9,.8,.05,GLASS).box(-1.2,2.8,-L*.40+2.03,.9,.8,.05,GLASS).box(0,1.75,L*.42,1.8,1.0,1.2,DARK);
 for(const g of[-1,1])for(let i=0;i<8;i++){const z=(i/7-.5)*L*.84;o.bar([g*(W/2+.02),.95,z],[g*(W/2+.28),.95,z],.5,DARK,8);o.quad([g*(W/2+.28),.6,z-.35],[g*(W/2+.28),.6,z+.35],[g*(W/2+.28),1.3,z+.35],[g*(W/2+.28),1.3,z-.35],DARK);if(i%2)o.bar([g*(W/2-.35),1.75,z],[g*(W/2-.35),2.25,z],.16,DARK,6)}return o.done()};
// a dragger, as they fish out of Greenport and Montauk: high bow, wheelhouse forward, working deck, gallows and net drum aft, outriggers standing up. Invented
const TRAWL=[[0,2.55,1.55,2.15],[.25,2.85,1.50,2.55],[.5,2.95,1.70,2.6],[.72,2.75,2.25,2.0],[.9,1.55,2.95,.8],[1,.08,3.35,.03]],RUST=[.42,.25,.17],BUFF=[.78,.70,.52];
const dragger=()=>{const o=craft(21,6).hull(TRAWL,{rake:2.2,n:12,deck:[.42,.42,.40],low:DARK});
 o.house(1.75,2.3,[1.9,1.7,.6,5.6],[1.9,1.6,.6,5.3],WHITE,DECK,{y:[.50,.76],n:3,f:2});o.house(4.05,2.1,[1.6,1.35,1.6,5.1],[1.5,1.2,1.5,4.8],WHITE,WHITE,{y:[.40,.82],n:4,f:3,aft:true}); // deckhouse, wheelhouse
 o.bar([0,6.1,2.2],[0,11.8,2.0],.13,BUFF,6,.08).bar([-1.1,8.4,2.1],[1.1,8.4,2.1],.05,BUFF,4).box(0,6.15,3.2,1.5,.12,.35,WHITE).bar([.7,6.1,1.8],[.75,9.6,1.7],.02,WHITE,3).bar([-.7,6.1,1.8],[-.78,10.2,1.7],.02,WHITE,3); // mast, radar, whips
 for(const g of[-1,1]){o.bar([g*2.5,1.7,1.2],[g*3.1,12.4,.7],.09,BUFF,5,.05).bar([g*3.0,11.0,.8],[0,11.4,2.0],.02,DARK,3);o.bar([g*2.1,1.5,-8.6],[g*1.7,5.6,-8.8],.13,RUST,5)} // outriggers, gallows
 o.bar([-1.75,5.6,-8.8],[1.75,5.6,-8.8],.14,RUST,5).bar([0,11.0,2.0],[0,5.7,-8.8],.025,DARK,3).bar([-1.35,2.7,-6.6],[1.35,2.7,-6.6],.78,[.16,.32,.26],10); // net on its drum
 for(const g of[-1,1])o.box(g*1.5,1.5,-6.6,.16,2.0,1.0,RUST).bar([g*2.75,1.0,-9.2],[g*2.75,2.9,-7.6],.45,RUST,4); // drum stands, trawl doors
 o.box(0,1.5,-1.0,1.9,.9,1.1,RUST).box(0,1.5,-3.6,1.5,.45,1.5,STEEL).box(1.4,1.5,-4.6,.8,.6,1.2,BLUE);o.rail([.62,.74,.86,.96],.75,.025,STEEL);
 for(const g of[-1,1])for(const u of[.2,.4,.6]){const q=o.at(u);o.bar([g*(q.b+.22),q.y-.35,q.z],[g*(q.b+.12),q.y-1.15,q.z],.22,DARK,6)}
 return o.done()};
// a lobster boat, as they work out of the harbors on the Sound: high bow, low sides aft, the house forward with an open back, pots on the stern. Invented
const LOB=[[0,1.62,.92,1.42],[.25,1.80,.90,1.62],[.5,1.84,1.10,1.58],[.72,1.55,1.50,1.05],[.9,.80,1.92,.40],[1,.04,2.15,.02]],POT=[.72,.66,.28],ORANGE=[.86,.36,.10];
const lobster=()=>{const o=craft(10.7,3.75).hull(LOB,{rake:1.3,deep:.5,well:[.03,.52,1.5,.5],n:14,deck:[.72,.73,.70]});
 o.house(1.05,1.75,[1.25,1.12,.25,2.55],[1.2,1.0,.1,1.95],WHITE,WHITE,{y:[.50,.84],n:3,f:3}).box(0,2.78,.35,2.75,.09,3.6,WHITE); // the house, and its roof reaching aft
 o.house(1.45,.42,[1.0,.45,2.4,4.0],[.85,.34,2.3,3.6],WHITE,DECK,{y:[.3,.72],n:2,f:1}); // the trunk forward
 for(const g of[-1,1])o.bar([g*1.28,.95,-1.35],[g*1.28,2.8,-1.3],.035,STEEL,4);
 o.bar([-1.2,2.85,-.2],[-1.2,3.75,-.3],.05,STEEL,4).bar([1.2,2.85,-.2],[1.2,3.75,-.3],.05,STEEL,4).bar([-1.2,3.75,-.3],[1.2,3.75,-.3],.05,STEEL,4).bar([0,3.75,-.3],[0,3.95,-.3],.26,WHITE,8,.2).bar([.8,2.85,1.2],[.85,6.2,.9],.014,WHITE,3).bar([-.8,2.85,1.2],[-.86,5.4,.9],.014,WHITE,3); // radar arch, whips
 o.bar([-1.55,1.0,.0],[-1.55,2.1,-.05],.05,STEEL,5).bar([-1.55,2.1,-.05],[-2.05,2.0,-.05],.04,STEEL,4).bar([-1.45,1.25,-.25],[-1.62,1.25,-.25],.19,STEEL,10); // davit and hauler
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<(i?2:3);k++)o.box((j-1)*.98,.44+k*.38,-4.7+i*.62,.92,.35,.54,(i+j+k)%3?POT:[.20,.42,.36]); // wire pots, stacked
 for(let i=0;i<4;i++)o.bar([1.1,.5+i*.17,-2.4],[1.45,.5+i*.17,-2.4],.075,i%2?WHITE:ORANGE,6); // buoys
 o.bar([-.9,.42,-2.3],[-.9,1.15,-2.3],.27,BLUE,9).rail([.66,.78,.90,.97],.55,.018,STEEL);
 for(const g of[-1,1])for(const u of[.18,.45]){const q=o.at(u);o.bar([g*(q.b+.15),q.y-.10,q.z],[g*(q.b+.11),q.y-.72,q.z],.13,ORANGE,6)}
 return o.done()};
// the ball of an empty mooring, half a meter across when it is drawn
export const makeBall=()=>{const q=new T.SphereGeometry(.5,14,10).toNonIndexed(),n=q.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i+=3){const p=q.attributes.position,y=(p.getY(i)+p.getY(i+1)+p.getY(i+2))/3,k=Math.abs(y-.12)<.09?[.10,.22,.50]:WHITE;for(let j=0;j<3;j++)c.set(k,(i+j)*3)}const g=new T.BufferGeometry();g.setAttribute('position',q.attributes.position);g.setAttribute('nm',q.attributes.normal);g.setAttribute('tc',new T.Float32BufferAttribute(c,3));return g};
export const makeCraft=()=>({near:[cruiser(),sloop(),consol()],far:[farCruiser(),farSloop(),farOpen()],barge:barge(),dragger:dragger(),lobster:lobster()});
