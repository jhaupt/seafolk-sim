// The shapes of the other boats: a sloop, a cabin cruiser and a center console for the ones close by, and simple ones for farther off. All invented.
// A shape is made in meters for a boat of the given length and beam, then scaled: x across in beams, y up in tenths of the length, z along in lengths, bow at +.5.
import * as T from 'three';
const WHITE=[.90,.90,.87],GLASS=[.09,.12,.15],DECK=[.82,.81,.76],NONSKID=[.70,.70,.66],DARK=[.13,.14,.15],HULL=[-1,0,0],SPAR=[.74,.74,.70],TEAK=[.50,.36,.23],BLUE=[.13,.21,.37],BOOT=[.16,.17,.20],PAINT=[.33,.12,.10],STEEL=[.66,.67,.68],RED=[.60,.13,.10];
const cl=(x,a,b)=>x<a?a:x>b?b:x,spline=(P,u)=>{let i=0;while(i<P.length-2&&u>P[i+1][0])i++;const a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(P.length-1,i+2)],t=cl((u-b[0])/(c[0]-b[0]),0,1);return b.map((_,k)=>{const m=(c[k]-a[k])/(c[0]-a[0]||1)*(c[0]-b[0]),n=(d[k]-b[k])/(d[0]-b[0]||1)*(c[0]-b[0]);return b[k]*(2*t**3-3*t*t+1)+m*(t**3-2*t*t+t)+c[k]*(3*t*t-2*t**3)+n*(t**3-t*t)})};
export function craft(len,beam,fat=1){let last=0;const P=[],C=[],M=[],up=len*.1*fat;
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
  house(y,h,a,b,k,roof,glass){last=P.length;const c=(q,Y,s,e)=>[s*(e?q[1]:q[0]),Y,e?q[3]:q[2]],mix=(p,q,t)=>p.map((e,i)=>e+(q[i]-e)*t);const W=[[-1,0,-1,1],[-1,1,1,1],[1,1,1,0],[1,0,-1,0]];
   for(const[s,e,t,f]of W){const A=c(a,y,s,e),B=c(a,y,t,f),D=c(b,y+h,t,f),E=c(b,y+h,s,e);o.quad(A,B,D,E,k);if(glass&&(glass.aft||!(e===0&&f===0))){const[l,g]=glass.y,n=unit(cross(sub(D,A),sub(E,B))),lift=(glass.off||.012)+Math.hypot(...A.map((e,i)=>e+D[i]-B[i]-E[i]))/4,mid=mix(A,D,.5),out=n[0]*mid[0]+n[2]*(mid[2]-(a[2]+a[3])/2)>0?1:-1,at=(u,w)=>{const p=mix(mix(A,B,u),mix(E,D,u),w);return p.map((e,i)=>e+n[i]*out*lift)},m=e===f?glass.n||3:glass.f||2;for(let i=0;i<m;i++){const u=.06+i/m*.88,U=.06+(i+1)/m*.88-.035;o.quad(at(u,l),at(U,l),at(U,g),at(u,g),GLASS)}}}
   return o.quad(c(b,y+h,-1,0),c(b,y+h,-1,1),c(b,y+h,1,1),c(b,y+h,1,0),roof||k)},
  box(x,y,z,w,h,l,k,top){return o.house(y,h,[w/2,w/2,z-l/2,z+l/2],[w/2,w/2,z-l/2,z+l/2],k,top)&&o.shift(x)},
  shift(x){if(x)for(let i=last;i<P.length;i+=3)P[i]+=x/beam;return o},
  // the hull. Q: [0 stern to 1 bow, half breadth at the deck, height of the deck, half breadth at the water]. well: [from, to, half width, depth] is where the crew stands
  hull(Q,{rake=.8,deep=.4,well,deck=DECK,n=15,low=BOOT,band=[.84,.84,.82],foot=PAINT}={}){const S=[...Array(n+1)].map((_,i)=>{const u=1-(1-i/n)**1.25;return spline(Q,u)}),z=(q,y)=>(q[0]-.5)*len-rake*Math.max(0,(q[0]-.55)/.45)**2*(1-y/q[2]),row=(q,g)=>[[1,q[1]],[1,q[1]+.025],[.93,q[1]+.02],[.62,0],[.30,0],[.13,0],[0,0],[-1,0]].map(([f,x],j)=>{const y=f<0?-deep:f*q[2],t=cl(f,0,1);return[g*(j<3?x-(f<1?(q[1]-q[3])*.03:0):f<0?q[3]*.55:q[3]+(q[1]-q[3])*t**1.25),y,z(q,y)]});
   for(const g of[-1,1])o.sheet(S.map(q=>row(q,g)),j=>j<2?low:j<4?HULL:j<5?band:foot);const a=row(S[0],-1),b=row(S[0],1);for(let j=2;j<7;j++)o.quad(a[j],b[j],b[j+1],a[j+1],j<4?HULL:foot);
   const d=q=>q[2]-.05,edge=(q,x)=>[x,d(q)+(q[1]-Math.abs(x))*.06,(q[0]-.5)*len];for(let i=0;i<n;i++){const p=S[i],q=S[i+1],u=(p[0]+q[0])/2,w=well&&u>well[0]&&u<well[1]?well[2]:0;if(!w)o.quad(edge(p,-p[1]),edge(q,-q[1]),edge(q,q[1]),edge(p,p[1]),deck);else{const f=well[3];for(const g of[-1,1]){const A=edge(p,g*Math.min(w,p[1]*.86)),B=edge(q,g*Math.min(w,q[1]*.86));o.quad(edge(p,g*p[1]),edge(q,g*q[1]),B,A,deck);o.quad(A,B,[B[0],B[1]-f,B[2]],[A[0],A[1]-f,A[2]],WHITE)}
     const A=edge(p,Math.min(w,p[1]*.86)),B=edge(q,Math.min(w,q[1]*.86));o.quad([-A[0],A[1]-f,A[2]],[-B[0],B[1]-f,B[2]],[B[0],B[1]-f,B[2]],[A[0],A[1]-f,A[2]],NONSKID);const pu=i?(S[i-1][0]+p[0])/2:-1,nu=i<n-1?(q[0]+S[i+2][0])/2:2;if(pu<=well[0])o.quad([-A[0],A[1],A[2]],A,[A[0],A[1]-f,A[2]],[-A[0],A[1]-f,A[2]],WHITE);if(nu>=well[1])o.quad([-B[0],B[1],B[2]],B,[B[0],B[1]-f,B[2]],[-B[0],B[1]-f,B[2]],WHITE)}}
   o.at=u=>{const q=spline(Q,u);return{b:q[1],y:q[2],z:(u-.5)*len}};return o},
  // a rail around the deck, with posts
  rail(us,h,r=.013,k=STEEL,mid=false){for(const g of[-1,1]){const L=us.map(u=>{const q=o.at(u);return[g*(q.b-.05),q.y,q.z]});L.forEach(p=>o.bar(p,[p[0],p[1]+h,p[2]],r,k,3));for(const e of mid?[.5,1]:[1])for(let i=0;i<L.length-1;i++)o.bar([L[i][0],L[i][1]+h*e,L[i][2]],[L[i+1][0],L[i+1][1]+h*e,L[i+1][2]],r*.8,k,3)}return o},
  // the last n corners carry a place on the sheet of names instead of a color
  paint(n,U){U.forEach(([a,b],i)=>{C.splice(C.length-(n-i)*3,3,-3,a,b)});return o},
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
// ---- boats under way (traffic.js moves them, fleet.js draws them). Some have parts that turn: each part is [shape, what it does, where along the boat it turns, how much]. 1 swings with the boom, 2 is an arm that waves
export const parts=L=>{const P=[],N=[],C=[],K=[];for(const[g,k=0,z=0,f=1,y=0]of L){P.push(...g.attributes.position.array);N.push(...g.attributes.nm.array);C.push(...g.attributes.tc.array);for(let i=0;i<g.attributes.position.count;i++)K.push(k,z,f,y)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('nm',new T.Float32BufferAttribute(N,3));g.setAttribute('tc',new T.Float32BufferAttribute(C,3));g.setAttribute('pt',new T.Float32BufferAttribute(K,4));return g};
// somebody aboard, standing or sitting, in meters
const FACE=[.76,.56,.44],LEGS=[.13,.15,.20],soul=(L,B,x,y,z,k,sit=false)=>{const o=craft(L,B),h=sit?.45:.86;if(sit){for(const g of[-.09,.09]){o.bar([x+g,y+.45,z],[x+g,y+.45,z+.42],.07,LEGS,5);o.bar([x+g,y+.45,z+.42],[x+g,y,z+.45],.06,LEGS,5)}}else for(const g of[-.10,.10])o.bar([x+g,y,z],[x+g*.8,y+h,z],.075,LEGS,5,.09);o.bar([x,y+h-.02,z],[x,y+h+.52,z],.16,k,7,.19).bar([x,y+h+.52,z],[x,y+h+.60,z],.06,FACE,5).bar([x,y+h+.60,z],[x,y+h+.80,z],.10,FACE,7,.10).bar([x,y+h+.74,z],[x,y+h+.85,z],.115,k,7,.09);for(const g of[-1,1])o.line([[x+g*.22,y+h+.47,z],[x+g*.27,y+h+.18,z+.10],[x+g*.14,y+h+.16,z+.36]],.045,k,4);return[o.done()]};
const LET=(o,n,U)=>o.paint(n,U),CLOTH=[.93,.92,.88],JACKET=[-2,0,0],SKIN=[.78,.58,.45],INK=[.10,.11,.13],SAFE=[.88,.36,.08];
// a sail between four corners (or three), with some belly. to: which side the belly is on does not show, since the cloth is thin
const cloth=(o,a,b,c,d,k,deep=.09,n=5)=>{const G=[];for(let i=0;i<=n;i++){const r=[];for(let j=0;j<=n;j++){const u=j/n,w=i/n,p=[0,1,2].map(q=>(a[q]*(1-u)+b[q]*u)*(1-w)+(d[q]*(1-u)+c[q]*u)*w);p[0]+=deep*Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])*4*u*(1-u)*(.3+.7*Math.sin(Math.min(1,w*1.15)*Math.PI*.9+.15));r.push(p)}G.push(r)}return o.sheet(G,k)};
// an Optimist: a square little tub with a sprit sail, and a kid in a life jacket. 2.36 m by 1.13 m, sail about 3.3 square meters, as the class has them
const opti=()=>{const h=craft(2.36,1.13,1.7),q=(z,w,y)=>[[w,y],[w*.80,.06],[w*.6,-.05],[0,-.06],[-w*.6,-.05],[-w*.80,.06],[-w,y]].map(([x,Y])=>[x,Y,z]),S=[q(-1.16,.42,.36),q(-.5,.55,.35),q(.2,.56,.36),q(.8,.46,.39),q(1.16,.31,.42)];h.sheet(S,j=>j===0||j===5?HULL:WHITE);
 for(const s of[S[0],S[4]])for(let i=1;i<6;i++)h.tri(s[0],s[i],s[i+1],HULL);for(const g of[0,6])h.line(S.map(s=>s[g]),.022,TEAK,3);h.quad([-.46,.13,-1.0],[.46,.13,-1.0],[.40,.15,.95],[-.40,.15,.95],[.70,.70,.68]);h.box(0,.30,.30,.98,.03,.22,TEAK);h.bar([0,.05,.62],[0,2.32,.62],.022,SPAR,5);h.bar([0,.36,-1.2],[0,-.05,-1.22],.05,TEAK,4);h.bar([0,.44,-1.18],[.1,.50,-.55],.012,DARK,3);
 // the kid, on the side deck to windward, leaning back a little: part 3 changes sides with the sail
 const y=craft(2.36,1.13,1.7);y.bar([.33,.33,-.42],[.42,.72,-.40],.115,JACKET,7,.13);y.bar([.42,.72,-.40],[.43,.80,-.40],.05,SKIN,5);y.bar([.43,.79,-.40],[.44,.97,-.40],.085,SKIN,7,.08);y.bar([.44,.93,-.40],[.445,1.01,-.40],.095,HULL,7,.06);y.box(.43,.925,-.30,.13,.015,.10,HULL);for(const z of[-.48,-.32]){y.bar([.35,.36,z],[.05,.38,z+.06],.05,INK,5);y.bar([.05,.38,z+.06],[.02,.15,z+.10],.045,INK,5)}y.bar([.40,.68,-.48],[.16,.52,-.62],.032,SKIN,4);
 const s=craft(2.36,1.13,1.7),m=.60;cloth(s,[0,.72,m],[0,.70,m-1.98],[0,2.62,m-1.28],[0,2.12,m],CLOTH,.07);s.bar([0,.66,m],[0,.64,m-2.02],.016,SPAR,4);s.bar([.02,.98,m],[.02,2.62,m-1.26],.010,SPAR,3);
 for(const x of[-.03,.17]){s.quad([x,1.72,m-.62],[x,1.72,m-.86],[x,1.98,m-.86],[x,1.98,m-.62],[.12,.22,.50]);for(let i=0;i<4;i++)s.quad([x,1.40,m-.38-i*.2],[x,1.40,m-.50-i*.2],[x,1.60,m-.50-i*.2],[x,1.60,m-.38-i*.2],[.65,.12,.12])}
 const a=craft(2.36,1.13,1.7);a.bar([.45,.69,-.33],[.52,.96,-.24],.033,SKIN,4);a.bar([.52,.96,-.24],[.50,1.20,-.22],.028,SKIN,4);a.bar([.50,1.20,-.22],[.50,1.28,-.22],.04,SKIN,4);return parts([[h.done()],[y.done(),3],[s.done(),1,m/2.36,1],[a.done(),2,-.33/2.36,1,.69/(2.36*.17)]])};
// a sloop with her sails up
const underSail=()=>{const L=9.4,B=3.2,mz=.75,o=craft(L,B).hull(SLOOP,{rake:1.0,well:[.10,.36,.62,.5],n:12});o.house(.86,.50,[.95,.55,-1.25,2.35],[.84,.42,-1.18,1.95],WHITE,DECK,{y:[.42,.78],n:3,f:1}).house(1.30,.62,[.88,.80,-1.55,-.75],[.76,.62,-1.60,-1.05],BLUE,BLUE);o.bar([0,.9,mz],[0,12.4,mz],.075,SPAR,6,.05);wires(o,.012,3,12.35,mz);o.rail([.02,.30,.58,.85],.62,.012);
 for(const[x,z,k]of[[.55,-2.6,[.16,.24,.42]],[-.6,-1.9,[.62,.20,.16]]]){o.bar([x,.85,z],[x*1.05,1.45,z],.16,k,6,.19);o.bar([x*1.05,1.48,z],[x*1.05,1.74,z],.10,SKIN,6)}
 const s=craft(L,B);cloth(s,[0,2.15,mz-.1],[0,2.05,-3.05],[0,12.1,mz-.35],[0,12.2,mz-.1],CLOTH,.08,6);s.bar([0,2.02,mz-.1],[0,1.98,-3.1],.055,SPAR,5);const j=craft(L,B);cloth(j,[0,1.55,4.35],[0,1.75,.35],[0,11.7,mz+.12],[0,11.8,mz+.18],CLOTH,.09,6);return parts([[o.done()],[s.done(),1,mz/L,1],[j.done(),1,4.35/L,.55]])};
// The Port Jefferson ferry, after public pictures of the Grand Republic: 91 by 16 m, black below, white above, open car deck aft, long row of windows, bridge forward, two slanted stacks and a mast
const bigFerry=()=>{const L=91.4,B=15.9,o=craft(L,B),W=[.93,.93,.92],K=[.07,.075,.09],R=[.33,.10,.09],b=u=>u<.12?6.9+u/.12*1.05:u<.70?7.95:7.95-5.5*((u-.70)/.30)**2.1,top=u=>u<.05?5.4:u<.19?5.4+(u-.05)/.14*5.8:11.2+(u>.9?(u-.9)*8:0),U=[0,.03,.05,.085,.12,.155,.19,.35,.52,.70,.76,.82,.87,.91,.945,.975,1],z=u=>(u-.5)*L,bl=u=>{let i=0;while(U[i+1]<u)i++;return b(U[i])+(b(U[i+1])-b(U[i]))*(u-U[i])/(U[i+1]-U[i])};
 for(const g of[-1,1]){o.sheet(U.map(u=>[[-1.5,.90],[.3,.93],[.31,.93],[3.6,.99],[3.61,.99],[top(u),1]].map(([y,f])=>[g*b(u)*(u>.7?1-(1-f)*(1+(u-.7)*9):f),y,z(u)-(u>.9?(1-Math.max(0,y)/11.5)*(u-.9)*42:0)])),j=>j<1?R:j<3?K:W);
  for(let i=0;i<12;i++){const u=.30+i*.045,x=g*(bl(u)+.12);if(i%3!==1)o.quad([x,6.6,z(u)-.6],[x,6.6,z(u)+.6],[x,7.5,z(u)+.6],[x,7.5,z(u)-.6],GLASS);if(i>3&&i<11&&i%2)o.quad([x,9.2,z(u)-.6],[x,9.2,z(u)+.6],[x,10.1,z(u)+.6],[x,10.1,z(u)-.6],GLASS)}}
 for(const g of[-1,1]){const at=(u,y)=>[g*(bl(u)*(1-(1-(.99+(y-3.6)/(top(u)-3.6)*.01))*(1+(u-.7)*9))+.12),y,z(u)-(u>.9?(1-y/11.5)*(u-.9)*42:0)],U0=.772,U1=.868;for(let i=0;i<8;i++){const p=i/8,q=(i+1)/8,c=t=>g>0?t:1-t;o.tri(at(U0+(U1-U0)*p,9.5),at(U0+(U1-U0)*q,9.5),at(U0+(U1-U0)*q,10.6),[-3,0,0]);LET(o,3,[[c(p),0],[c(q),0],[c(q),1]]);o.tri(at(U0+(U1-U0)*p,9.5),at(U0+(U1-U0)*q,10.6),at(U0+(U1-U0)*p,10.6),[-3,0,0]);LET(o,3,[[c(p),0],[c(q),1],[c(p),1]])}
  const e=.862;o.quad(at(e-.006,5.6),at(e+.006,5.6),at(e+.013,7.0),at(e-.012,7.0),INK);for(let i=0;i<3;i++)o.tri(at(e-.016+i*.012,7.2),at(e-.006+i*.012,7.2),at(e-.004+i*.012,8.9-Math.abs(i-1)*.4),INK)}
 {const a=b(1),y=[0,3.6,12];o.quad([-a,.3,z(1)-4],[a,.3,z(1)-4],[a,3.6,z(1)-2.8],[-a,3.6,z(1)-2.8],K).quad([-a,3.6,z(1)-2.8],[a,3.6,z(1)-2.8],[a,12,z(1)],[-a,12,z(1)],W);o.quad([-a*.8,4.4,z(1)-2.4],[a*.8,4.4,z(1)-2.4],[a*.8,11.2,z(1)-.1],[-a*.8,11.2,z(1)-.1],[.86,.86,.85])}
 o.quad([-6.9,-1,z(0)],[6.9,-1,z(0)],[6.9,3.9,z(0)],[-6.9,3.9,z(0)],K).quad([-7,3.95,z(0)],[7,3.95,z(0)],[7.9,3.95,z(.2)],[-7.9,3.95,z(.2)],[.28,.29,.30]).quad([-7.2,3.95,z(.19)],[7.2,3.95,z(.19)],[7.2,9.6,z(.19)],[-7.2,9.6,z(.19)],[.05,.05,.06]).quad([-7.95,9.6,z(.19)],[7.95,9.6,z(.19)],[7.95,11.2,z(.19)],[-7.95,11.2,z(.19)],W);
 for(let i=6;i<16;i++)o.quad([-b(U[i]),top(U[i])-.05,z(U[i])],[b(U[i]),top(U[i])-.05,z(U[i])],[b(U[i+1]),top(U[i+1])-.05,z(U[i+1])],[-b(U[i+1]),top(U[i+1])-.05,z(U[i+1])],[.55,.60,.60]);
 // the passengers' deck, with a rank of big windows forward, and above it the bridge in the middle with a wing to each side
 o.house(11.2,4.9,[7.6,6.6,-31,24],[7.5,6.4,-31,21.6],W,[.62,.64,.64],{y:[.44,.66],n:24,off:.05}).house(11.2,4.6,[6.6,5.2,20,30.5],[6.4,4.9,20,27.2],W,W);
 {const a=[[-6.62,-6.35,21.5,20.8],[-5.0,-4.72,30.9,28.2]],f=(x,y)=>[x,11.2+y,30.62-y*.717];for(let i=0;i<7;i++){const x=-4.7+i*1.36;o.quad(f(x,1.5),f(x+1.05,1.5),f(x+1.0,3.6),f(x+.05,3.6),GLASS)}for(const g of[-1,1])for(let i=0;i<4;i++){const q=(t,y)=>[g*(6.6-1.4*t-.045*y+.16),11.2+y,20+10.5*t-.717*y*t],t=.16+i*.2;o.quad(q(t,1.5),q(t+.15,1.5),q(t+.15,3.6),q(t,3.6),GLASS)}}
 o.box(0,16.1,-29.5,15,.22,6,W);for(const g of[-1,1])for(const Z of[-32.2,-27])o.bar([g*7.2,9.6,Z],[g*7.2,16.1,Z],.14,W,4);
 o.box(0,15.9,14,15.9,.24,4,W);for(const g of[-1,1])o.box(g*7.3,16.1,14,1.2,1.15,4,W);
 o.house(16.1,1.5,[5.4,5.0,5,20.5],[5.4,5.0,5,20.2],W,W).house(17.5,2.9,[4.3,3.7,8,18.6],[4.6,4.0,8,19.3],W,W,{y:[.34,.86],n:7,f:7,aft:true,off:.05}).box(0,20.4,13.4,9.8,.26,12.4,W);for(const g of[-1,1])o.line([[g*4.6,21.3,8],[g*4.6,21.3,18.5],[0,21.3,18.5]],.03,W,3);
 // two stacks, one on each side, the port one farther aft. They lean back, with a dark opening in the side
 for(const[g,Z]of[[-1,-27],[1,-14]]){const h=Z<-20?9.4:8.2,x=g*5.7;o.house(16.1,h,[1.15,1.15,Z-3.4,Z+4.0],[.95,.95,Z-3.9,Z-1.0],W,INK).shift(x);for(const e of[-1,1]){const X=x+e*1.12;o.quad([X,19.2,Z-2.4],[X,19.2,Z-.6],[X,21.2,Z-.9],[X,21.2,Z-2.6],[.34,.36,.38])}}
 o.bar([0,16.1,-21],[0,31.5,-21.4],.17,W,5,.05).bar([-1.6,26,-21.3],[1.6,26,-21.3],.05,W,3);o.bar([0,20.6,12.6],[0,25.6,12.2],.15,W,5).bar([-1.6,23.2,12.4],[1.6,23.2,12.4],.10,W,4).box(0,21.9,13.2,2.7,.24,.32,W).bar([1.2,20.6,10],[1.2,24.4,10],.05,W,3);
 for(const g of[-1,1]){o.house(17.2,1.25,[.85,.4,-6.5,-.4],[1.0,.5,-6.9,0],SAFE,SAFE).shift(g*6.3);o.line([[g*6.2,16.1,1],[g*6.2,18.6,1],[g*6.2,20.6,-3.4]],.10,W,4);for(const h of[.55,1.05])o.line([[g*7.4,16.1+h,8],[g*7.4,16.1+h,-31.5]],.03,W,3);for(let i=0;i<10;i++)o.bar([g*7.4,16.1,8-i*4.3],[g*7.4,17.15,8-i*4.3],.03,W,3);for(const h of[.55,1.05])o.line([[g*7.6,11.2+h,-31.5],[0,11.2+h,-31.5]],.03,W,3)}
 return parts([[o.done()]])};
// The North Ferry, after a public picture of the Menhaden: 40 by 12 m, both ends alike, cars in the open, cabin and pilothouse on one side. Which side, and the cars, are guesses
const smallFerry=()=>{const L=39.6,B=12.2,o=craft(L,B),W=[.92,.92,.91],K=[.07,.075,.09],U=[0,.05,.12,.3,.5,.7,.88,.95,1],b=u=>{const e=Math.min(u,1-u);return e<.12?3.7+e/.12*2.3:6},z=u=>(u-.5)*L,t=u=>{const e=Math.min(u,1-u);return e<.10?2.25:3.7};
 for(const g of[-1,1]){o.sheet(U.map(u=>[[-.8,.8],[1.55,1],[1.551,1.01],[2.25,1.01],[t(u),1]].map(([y,f])=>[g*b(u)*f,y,z(u)*(y<0?.86:1)])),j=>j<3?K:W);o.sheet(U.slice(2,7).map(u=>[[2.1,.965],[3.7,.965]].map(([y,f])=>[g*b(u)*f,y,z(u)])),W);for(const e of[-1,1]){for(const h of[2.7,3.2,3.6])o.bar([g*5.9,h,e*15.6],[g*3.8,h,e*19.3],.04,W,3);o.bar([g*3.8,2.2,e*19.3],[g*3.8,3.7,e*19.3],.09,[.75,.12,.10],4)}}
 for(let i=0;i<U.length-1;i++)o.quad([-b(U[i]),2.1,z(U[i])],[b(U[i]),2.1,z(U[i])],[b(U[i+1]),2.1,z(U[i+1])],[-b(U[i+1]),2.1,z(U[i+1])],[.25,.26,.27]);for(const e of[-1,1]){o.quad([-3.7,-.4,e*17.2],[3.7,-.4,e*17.2],[3.7,2.2,e*19.8],[-3.7,2.2,e*19.8],K);for(const h of[2.7,3.3])o.bar([-3.7,h,e*18.4],[3.7,h,e*18.4],.05,[.75,.12,.10],3)}
 o.house(2.1,4.4,[1.45,1.45,-4.6,4.6],[1.45,1.45,-4.6,4.6],W,DECK,{y:[.42,.68],n:6,f:1}).shift(4.35);o.box(3.9,6.5,0,4.4,.16,10,W);o.house(6.66,2.9,[1.75,1.75,-2.6,2.6],[1.95,1.95,-3.0,3.0],W,W,{y:[.40,.86],n:5,f:4,aft:true}).shift(3.9);o.box(3.9,9.55,0,5,.18,7.4,W);
 for(const e of[-1,1]){for(const h of[7.1,7.6])o.line([[1.75,h,e*4.9],[6.0,h,e*4.9],[6.0,h,e*2.7]],.03,W,3);o.bar([2.6,2.2,e*8.4],[2.6,6.5,e*4.9],.10,W,4);o.bar([3.5,2.2,e*8.4],[3.5,6.5,e*4.9],.10,W,4);o.bar([3.9,9.7,e*2],[3.9,12.6,e*2],.07,W,4);o.bar([3.1,11.4,e*2],[4.7,11.4,e*2],.04,W,3);o.bar([5.86,4.4,e*3.4],[5.95,4.4,e*3.4],.36,SAFE,8)}
 for(const g of[-1,1]){const x=3.9+g*1.98;for(let i=0;i<6;i++){const c=t=>g>0?t:1-t,p=i/6,q=(i+1)/6,Z=t=>-1.5+3*t;o.tri([x,6.95,Z(p)],[x,6.95,Z(q)],[x,7.45,Z(q)],[-3,0,0]);LET(o,3,[[c(p),0],[c(q),0],[c(q),1]]);o.tri([x,6.95,Z(p)],[x,7.45,Z(q)],[x,7.45,Z(p)],[-3,0,0]);LET(o,3,[[c(p),0],[c(q),1],[c(p),1]])}}
 for(let i=0;i<7;i++)o.quad([3.9,11.3+i*.11,-3.2],[3.9,11.3+i*.11,-2.1],[3.9,11.41+i*.11,-2.1],[3.9,11.41+i*.11,-3.2],i%2?WHITE:[.66,.12,.14]);o.quad([3.88,11.68,-2.5],[3.88,11.68,-2.1],[3.88,12.07,-2.1],[3.88,12.07,-2.5],[.12,.16,.36]);
 const cars=[[.80,.80,.80],[.14,.15,.17],[.50,.10,.09],[.16,.25,.40],[.58,.60,.62],[.88,.88,.86],[.25,.30,.28]];let n=0;for(const x of[-4.3,-1.6,1.1])for(let i=0;i<6;i++){const Z=-14.2+i*5.6;if(x>0&&Math.abs(Z)<7||(n*7+i*3)%5===0){n++;continue}const k=cars[n++%7];o.house(2.45,.62,[.90,.90,Z-2.2,Z+2.2],[.88,.86,Z-2.2,Z+2.15],k).shift(x);o.house(3.07,.58,[.80,.80,Z-1.8,Z+.9],[.68,.66,Z-1.3,Z+.25],[.12,.14,.17],k).shift(x)}
 return parts([[o.done()]])};
// what holds the end of a ferry slip, after a public picture of the Greenport one: two timber towers with a beam across and wheels on top, that carry the ramp, the ramp itself and clusters of piles. z: out from the land
const gantry=()=>{const o=craft(1,1,10),P=[.30,.25,.20],G=[.38,.40,.34],I=[.12,.11,.11],A=[.62,.64,.65];for(const g of[-1,1]){for(const[x,z]of[[4.9,-.6],[5.3,.7],[7.6,-.5],[7.9,.6]])o.bar([g*x,-2,z],[g*x,8.6,z],.26,P,6);o.box(g*6.3,8.3,0,5.2,1.0,.7,G).box(g*6.3,5.6,.1,4.4,.18,2,P);for(const x of[4.5,8.1]){o.bar([g*x,9.6,-.22],[g*x,9.6,.22],.42,I,10);}o.bar([g*4.5,9.9,0],[g*8.1,9.9,0],.03,I,3).bar([g*4.3,8.4,.1],[g*4.3,3.1,.3],.05,I,3).bar([g*8.5,9.6,0],[g*8.5,1.8,0],.03,I,3);o.bar([g*4.3,6.6,.1],[g*4.3,5.9,.1],.42,I,8);
  for(const z of[4,9,15,22])for(const[a,b]of[[0,0],[.5,.2],[.1,.55],[.55,.6]])o.bar([g*(7.6+a+z*.02),-3,z+b],[g*(7.5+a+z*.02),4.6-(z>14?.6:0),z+b],.2,P,6);o.line([[g*7.35,2.6,1],[g*7.35,2.6,23]],.24,P,4);
  o.quad([g*3.8,1.95,1.2],[g*4.3,2.0,1.2],[g*4.3,2.6,-16],[g*3.8,2.6,-16],G);for(const h of[.6,1.1])o.bar([g*4.1,2+h,1],[g*4.1,2.6+h,-16],.05,A,4);for(let i=0;i<8;i++)o.bar([g*4.1,2.05+i*.075,.8-i*2.3],[g*4.1,3.15+i*.075,.8-i*2.3],.045,A,4)}
 o.quad([-3.9,2.0,1.4],[3.9,2.0,1.4],[3.9,2.62,-16],[-3.9,2.62,-16],[.17,.17,.18]).quad([-3.9,1.5,1.4],[3.9,1.5,1.4],[3.9,2.0,1.4],[-3.9,2.0,1.4],[.30,.17,.12]);o.bar([-6.3,9.0,0],[6.3,9.0,0],.16,P,5);return parts([[o.done()]])};
// a lobster buoy: a float with a stick through it
const potBuoy=()=>{const o=craft(1,1,10);o.bar([0,-.12,0],[0,.16,0],.09,HULL,8,.09).bar([0,.16,0],[0,.24,0],.09,WHITE,8,.03).bar([0,.2,0],[0,.62,0],.014,WHITE,4);return parts([[o.done()]])};
export const makeFleet=()=>({opti:opti(),sail:underSail(),power:parts([[cruiser()],soul(9.8,3.45,.55,.95,-2.2,[.62,.20,.16],true)]),open:parts([[consol()],soul(6.6,2.4,0,.72,-1.15,[.86,.84,.78],true)]),lobster:parts([[lobster()],soul(10.7,3.75,-.95,.62,-1.6,ORANGE),soul(10.7,3.75,.5,.62,.2,[.20,.28,.40])]),PJ:bigFerry(),NF:smallFerry(),pot:potBuoy(),gantry:gantry()});
