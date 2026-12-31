// The car ferries, each after public photographs of the real boats, which are not kept here (Justine, 31 December 2026: more detail). fleet.js draws them where traffic.js has them.
// Meters: x to starboard, y up from the water, z forward from the middle. The names on them come from the sheet of names in fleet.js, one row to a boat
import {craft,parts,aboard,crew,plum} from './craft.js';
const W=[.93,.93,.92],GRAY=[.62,.64,.65],PALE=[.78,.79,.79],K=[.055,.06,.07],SOOT=[.05,.05,.055],ANTI=[.33,.10,.09],GREEN=[.16,.36,.28],GLASS=[.09,.12,.15],SAFE=[.88,.36,.08],RED=[.72,.11,.09],ASPHALT=[.25,.26,.27],INK=[.10,.11,.13],NAVY=[.045,.10,.25],RUST=[.30,.16,.10],OLD=[.66,.12,.14],TIN=[.55,.57,.58];
const cl=(x,a,b)=>x<a?a:x>b?b:x,mix=(P,u)=>{let i=0;while(i<P.length-2&&u>P[i+1][0])i++;const[a,b]=[P[i],P[i+1]],t=cl((u-a[0])/(b[0]-a[0]||1),0,1);return a[1]+(b[1]-a[1])*t};
const add=o=>{const m=(p,q,t)=>p.map((e,i)=>e+(q[i]-e)*t);
 // letters on a slab from corner to corner: a b along the foot, as one reads them, d c along the head
 o.name=(a,b,c,d,n=6)=>{for(let i=0;i<n;i++){const p=i/n,q=(i+1)/n,A=m(a,b,p),B=m(a,b,q),C=m(d,c,q),D=m(d,c,p);o.tri(A,B,C,[-3,0,0]).paint(3,[[p,0],[q,0],[q,1]]);o.tri(A,C,D,[-3,0,0]).paint(3,[[p,0],[q,1],[p,1]])}return o};
 // letters along a bent wall: pairs of a foot and a head, from her stern to her bow. back: she is read from the bow to the stern
 o.wide=(P,back)=>{const n=P.length-1;for(let i=0;i<n;i++){const[a,d]=P[i],[b,c]=P[i+1],p=back?1-i/n:i/n,q=back?1-(i+1)/n:(i+1)/n;o.tri(a,b,c,[-3,0,0]).paint(3,[[p,0],[q,0],[q,1]]);o.tri(a,c,d,[-3,0,0]).paint(3,[[p,0],[q,1],[p,1]])}return o};
 // a railing along a line of points: posts, a top rail and the wires or bars under it
 o.fence=(L,h=1.05,step=2,n=2,r=.028,k=W)=>{for(let e=1;e<=n;e++)o.line(L.map(p=>[p[0],p[1]+h*e/n,p[2]]),e===n?r*1.3:r*.8,k,3);for(let i=0;i<L.length-1;i++){const l=Math.hypot(L[i+1][0]-L[i][0],L[i+1][2]-L[i][2]),c=Math.max(1,Math.round(l/step));for(let j=0;j<(i===L.length-2?c+1:c);j++){const p=m(L[i],L[i+1],j/c);o.bar(p,[p[0],p[1]+h,p[2]],r,k,3)}}return o};
 // a stair from a to b, w wide across the direction d
 o.stair=(a,b,w,d,n=8,k=W)=>{for(const g of[-1,1]){const s=[d[0]*w/2*g,0,d[2]*w/2*g],p=a.map((e,i)=>e+s[i]),q=b.map((e,i)=>e+s[i]);o.bar(p,q,.07,k,4);o.bar([p[0],p[1]+1,p[2]],[q[0],q[1]+1,q[2]],.03,k,3);for(const t of[0,.33,.66,1]){const c=m(p,q,t);o.bar(c,[c[0],c[1]+1,c[2]],.025,k,3)}}for(let i=1;i<n;i++){const c=m(a,b,i/n);o.bar([c[0]-d[0]*w/2,c[1],c[2]-d[2]*w/2],[c[0]+d[0]*w/2,c[1],c[2]+d[2]*w/2],.08,GRAY,3)}return o};
 // a radar on its post, a whip, a flag
 o.radar=(x,y,z,h,w)=>o.bar([x,y,z],[x,y+h,z],.07,W,5).box(x,y+h,z,.5,.28,.5,W).box(x,y+h+.3,z,w,.16,.22,W);o.whip=(x,y,z,h)=>o.bar([x,y,z],[x,y+h,z],.035,W,3,.012);
 o.flag=(x,y,z,h,s=1)=>{o.bar([x,y,z],[x,y+h,z],.045,W,4);const t=y+h-.1,l=1.7*s,v=.13*s;for(let i=0;i<7;i++)o.quad([x,t-(i+1)*v,z],[x,t-(i+1)*v,z-l],[x,t-i*v,z-l],[x,t-i*v,z],i%2?W:OLD);for(const e of[-1,1])o.quad([x+e*.015,t-4*v,z],[x+e*.015,t-4*v,z-.7*s],[x+e*.015,t,z-.7*s],[x+e*.015,t,z],[.12,.16,.36]);return o};
 o.ring=(p,g)=>{for(let i=0;i<8;i++){const a=i*.785,b=a+.785;o.bar([p[0],p[1]+.36*Math.cos(a),p[2]+.36*Math.sin(a)],[p[0],p[1]+.36*Math.cos(b),p[2]+.36*Math.sin(b)],.07,i%2?W:SAFE,4)}return o};
 // a round pane that looks out to the side
 o.disc=(p,r,k)=>{for(let i=0;i<10;i++){const a=i*.6283,b=a+.6283;o.tri(p,[p[0],p[1]+r*Math.cos(a),p[2]+r*Math.sin(a)],[p[0],p[1]+r*Math.cos(b),p[2]+r*Math.sin(b)],k)}return o};
 // capital letters drawn with strokes, for boats that harbor.js draws, which has no sheet of names. f(s,t): the point s meters along the word and t of its height up
 o.write=(word,h,f,k,w=1.05)=>{const q=h/6,W=(word.length*5.4-1.4)*q;[...word].forEach((c,i)=>{for(const L of(FONT[c]||'').split(' ').filter(Boolean)){const P=L.split('-').map(p=>p.split(',').map(Number));for(let j=0;j<P.length-1;j++){const[a,b]=[P[j],P[j+1]],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,e=[(b[0]-a[0])/l*w/2,(b[1]-a[1])/l*w/2],p=(x,y)=>f((i*5.4+x)*q-W/2,y/6);o.quad(p(a[0]-e[0]-e[1],a[1]-e[1]+e[0]),p(a[0]-e[0]+e[1],a[1]-e[1]-e[0]),p(b[0]+e[0]+e[1],b[1]+e[1]-e[0]),p(b[0]+e[0]-e[1],b[1]+e[1]+e[0]),k)}}});return o};
 return o};
const FONT={P:'0,0-0,6-3,6-4,5-4,4-3,3-0,3',L:'0,6-0,0-4,0',U:'0,6-0,1-1,0-3,0-4,1-4,6',M:'0,0-0,6-2,2.5-4,6-4,0',I:'2,0-2,6',S:'4,5-3,6-1,6-0,5-0,4-1,3.1-3,2.9-4,2-4,1-3,0-1,0-0,1',A:'0,0-2,6-4,0 .8,2.2-3.2,2.2',N:'0,0-0,6-4,0-4,6',D:'0,0-0,6-2.5,6-4,4.5-4,1.5-2.5,0-0,0',R:'0,0-0,6-3,6-4,5-4,4-3,3-0,3 2,3-4,0',C:'4,5-3,6-1,6-0,5-0,1-1,0-3,0-4,1',E:'4,0-0,0-0,6-4,6 0,3.1-3,3.1',O:'1,0-3,0-4,1-4,5-3,6-1,6-0,5-0,1-1,0',T:'0,6-4,6 2,6-2,0'};
const COLORS=[[.80,.80,.80],[.024,.026,.03],[.30,.022,.022],[.035,.075,.18],[.48,.49,.50],[.88,.88,.86],[.10,.14,.12]],TYPE=['suv','sedan','pickup','wagon','suv'];

// ---- Port Jefferson: P. T. Barnum, Grand Republic and Long Island, 302 by 52 feet, built to one plan. The heights are read off a photograph from abeam, against her length
const big=M=>{const L=92,B=15.9,o=add(craft(L,B)),z=u=>(u-.5)*L,Z=x=>x/L+.5;
 const half=u=>mix([[0,7.1],[.06,7.6],[.12,7.95],[.70,7.95],[.78,7.6],[.85,6.8],[.91,5.6],[.96,4.35],[1,3.35]],u),top=u=>mix([[0,3.3],[.15,5.5],[.17,6.3],[.20,8.4],[.235,10.6],[.255,11.3],[.61,11.3],[.625,11.9],[.665,13.6],[.69,13.6],[.701,11.4],[.715,9.1],[.90,8.9],[.918,9.1],[.925,11.3],[1,11.3]],u);
 // the bow leans aft as it rises, and is fuller above than at the water
 const lean=(u,y)=>-Math.max(0,(u-.86)/.14)*Math.max(0,y-1.6)/9.7*4.7,at=(u,y,g=1,off=0)=>[g*(half(u)*(1-Math.max(0,(u-.72)/.28)*.42*Math.max(0,1-Math.max(y,-1)/8.5)**1.5)+off),y,z(u)+lean(u,y)];
 const U=[0,.03,.06,.09,.12,.15,.17,.185,.20,.218,.235,.255,.35,.48,.61,.625,.645,.665,.69,.701,.715,.75,.79,.83,.86,.89,.905,.918,.925,.95,.975,1];
 for(const g of[-1,1]){o.sheet(U.map(u=>{const t=top(u);return[-1.4,.32,.33,2.5,2.51,Math.min(t,5.5),Math.min(t,8.2),t].map(y=>at(u,y,g))}),j=>j<1?ANTI:j<3?K:W);
  // the black guard along her side
  o.line([0,.12,.4,.7,.8,.88,.95,1].map(u=>at(u,2.55,g,.10)),.14,K,5);
  const win=(u,y,w,h,k=GLASS)=>{const p=(s,Y)=>at(u+s*w/2/L,Y,g,.06),f=(s,Y)=>at(u+s*(w/2+.12)/L,Y,g,.03);o.quad(f(-1,y-.12),f(1,y-.12),f(1,y+h+.12),f(-1,y+h+.12),PALE).quad(p(-1,y),p(1,y),p(1,y+h),p(-1,y+h),k)};
  // the passengers' windows in pairs, and the staggered openings of the two car decks below
  for(let i=0;i<11;i++)win(.368+i*.0243,9.15,1.55,.95);for(const u of[.66,.685])win(u,9.3,1.3,1.0);
  for(let i=0;i<7;i++)win(.335+i*.051,3.9,1.25,1.05);for(const u of[.36,.41,.462,.565,.655])win(u,6.6,1.25,1.05);
  // doors: the shell door aft, pilot doors, and the one for the gangway forward
  win(.212,2.75,3.6,2.9,[.80,.81,.81]);win(.80,2.75,1.0,2.1,GRAY);win(.262,2.75,.9,2.0,PALE);
  // anchor in its pocket, name on the bow, draft marks
  {const u=.845,q=(s,y)=>at(u+s/L,y,g,.09);o.quad(q(-1.1,4.6),q(1.1,4.6),q(.8,6.6),q(-.8,6.6),[.74,.75,.75]);o.bar(at(u,4.9,g,.2),at(u,6.8,g,.2),.13,K,5);for(const e of[-1,1])o.tri(q(0,4.6),q(e*1.0,5.7),q(e*.35,5.4),K);o.bar(at(u-.009,4.95,g,.2),at(u+.009,4.95,g,.2),.12,K,4)}
  o.wide([.762,.784,.806,.828,.85,.872].map(u=>[at(u,7.0,g,.08),at(u,8.15,g,.08)]),g<0);
  for(let i=0;i<6;i++){const f=at(.968,.6+i*.32,g,.05),e=at(.9715,.6+i*.32,g,.05);o.quad(f,e,[e[0],e[1]+.14,e[2]],[f[0],f[1]+.14,f[2]],W)}
  // the wells in the bulwark aft, and the fenders of tires at the stern quarter
  for(let i=0;i<4;i++){const u=.03+i*.03;o.quad(at(u-.006,2.75,g,.03),at(u+.006,2.75,g,.03),at(u+.006,3.0,g,.03),at(u-.006,3.0,g,.03),SOOT)}}
 // the bow doors, shut: two leaves that meet in the middle, each with its high outer corner, and the lip she lands on
 {const y0=2.4,f=(x,y)=>[x,y,z(1)+lean(1,y)+.25*(1-Math.abs(x)/3.4)];for(const g of[-1,1]){o.quad(f(g*.03,y0),f(g*3.34,y0),f(g*3.34,8.6),f(g*.03,8.6),W);o.tri(f(g*1.5,8.6),f(g*3.34,8.6),f(g*3.34,11.3),W);o.tri(at(.925,8.6,g,-.25),at(1,8.6,g,-.25),at(1,11.3,g,-.25),W).tri(at(.925,8.6,g,-.25),at(1,11.3,g,-.25),at(.925,11.3,g,-.25),W);for(const y of[3.6,5.2,6.8])o.bar(f(g*.2,y),f(g*3.2,y),.05,PALE,3)}
  o.bar(f(0,y0),f(0,8.6),.06,GRAY,4);const e=z(1);o.quad([-3.3,2.45,e+1.6],[3.3,2.45,e+1.6],[3.35,2.45,e-.4],[-3.35,2.45,e-.4],K).quad([-2.6,1.2,e+.3],[2.6,1.2,e+.3],[3.3,2.45,e+1.6],[-3.3,2.45,e+1.6],K).quad([-2.2,-1.4,e-1.2],[2.2,-1.4,e-1.2],[2.6,1.2,e+.3],[-2.6,1.2,e+.3],K).quad([-3.35,2.4,e],[3.35,2.4,e],[2.6,1.2,e+.3],[-2.6,1.2,e+.3],K);for(const g of[-1,1])o.tri([g*3.3,2.45,e+1.6],[g*2.6,1.2,e+.3],[g*3.35,2.45,e-.4],K)}
 // aft: the transom, the car deck in the open, the way in under the balconies, and what is parked there
 o.quad([-7.1,-1.4,z(0)],[7.1,-1.4,z(0)],[7.1,2.5,z(0)],[-7.1,2.5,z(0)],K);const rows=[0,.06,.12,.18];for(let i=0;i<3;i++)o.quad([-half(rows[i])+.05,2.5,z(rows[i])],[half(rows[i])-.05,2.5,z(rows[i])],[half(rows[i+1])-.05,2.5,z(rows[i+1])],[-half(rows[i+1])+.05,2.5,z(rows[i+1])],ASPHALT);
 for(const x of[-3.7,0,3.7])o.quad([x-.07,2.52,z(.01)],[x+.07,2.52,z(.01)],[x+.07,2.52,z(.17)],[x-.07,2.52,z(.17)],[.85,.72,.12]);
 for(const g of[-1,1]){o.sheet([0,.06,.12,.17].map(u=>[2.5,top(u)].map(y=>[g*(half(u)-.28),y,z(u)])),W);o.line([0,.06,.12,.15,.17].map(u=>[g*(half(u)-.12),top(u),z(u)]),.12,W,4);o.bar([g*6.9,2.5,z(.005)],[g*6.9,4.2,z(.005)],.22,K,6)}
 {const e=z(.17),k=SOOT;o.quad([-7.6,2.5,z(.235)],[7.6,2.5,z(.235)],[7.6,8,z(.235)],[-7.6,8,z(.235)],k);for(const g of[-1,1])o.quad([g*7.6,2.5,e],[g*7.6,2.5,z(.235)],[g*7.6,8,z(.235)],[g*7.6,8,e],GRAY);o.quad([-7.6,7.9,e-2.4],[7.6,7.9,e-2.4],[7.6,7.9,z(.235)],[-7.6,7.9,z(.235)],GRAY);
  // two balconies, one over the other, on posts, with a stair between them
  o.box(0,7.9,z(.193),15.4,.3,8.4,W,GREEN);o.fence([[-7.5,8.2,z(.235)],[-7.5,8.2,z(.149)],[7.5,8.2,z(.149)],[7.5,8.2,z(.235)]],1.1,1.9,3);o.box(0,11.0,z(.222),15.4,.3,6.6,W,GREEN);o.fence([[-7.5,11.3,z(.25)],[-7.5,11.3,z(.188)],[7.5,11.3,z(.188)],[7.5,11.3,z(.25)]],1.1,1.9,3);
  for(const x of[-7.2,-2.4,2.4,7.2])o.bar([x,2.5,z(.153)],[x,11,z(.153+.04*(Math.abs(x)>3))],.16,W,6);o.quad([-7.4,8.2,z(.238)],[7.4,8.2,z(.238)],[7.4,11,z(.238)],[-7.4,11,z(.238)],W);for(const x of[-5,-3,3,5])o.box(x,8.9,z(.238)-.05,1.4,1.2,.06,GLASS);for(const x of[-.9,.9])o.box(x,8.2,z(.238)-.05,.95,2.1,.06,[.35,.38,.40]);
  o.stair([-4.6,8.2,z(.165)],[-4.6,11.2,z(.19)+1.6],1.1,[1,0,0],9)}
 // the sun deck, green, with its benches, vents, lockers and raft canisters
 for(let i=0;i<4;i++){const a=.235+i*.0975,b=a+.0975;o.quad([-7.9,11.28,z(a)],[7.9,11.28,z(a)],[7.9,11.28,z(b)],[-7.9,11.28,z(b)],GREEN)}
 o.quad([-7.9,11.2,z(.61)],[7.9,11.2,z(.61)],[7.9,12.35,z(.61)],[-7.9,12.35,z(.61)],W);
 for(const g of[-1,1])o.fence([[g*7.8,11.3,z(.255)],[g*7.8,11.3,z(.61)]],1.1,2,3);
 for(let i=0;i<9;i++)for(const x of[-4.6,0,4.6])if(!(x&&i<3)){const Z0=z(.325)+i*2.25;o.box(x,11.72,Z0,3.4,.07,.95,[.42,.52,.50]);o.box(x,11.75,Z0,3.4,.5,.07,[.42,.52,.50]);for(const e of[-1.4,1.4])o.box(x+e,11.3,Z0,.1,.42,.7,GRAY)}
 for(const[x,Z0,w,h,l]of[[2.6,z(.29),2.2,1.9,3.2],[-2.2,z(.275),1.8,1.4,2.2],[0,z(.565),2.6,2.3,3.4]])o.box(x,11.3,Z0,w,h,l,W,PALE);for(const x of[-1.2,1.2,3.6])o.bar([x,11.3,z(.262)],[x,12.5,z(.262)],.32,W,8).bar([x,12.5,z(.262)],[x,12.75,z(.262)],.55,W,8);
 for(const g of[-1,1])for(let i=0;i<4;i++)o.bar([g*6.5,12.0,z(.318)+i*1.75],[g*6.5,12.0,z(.318)+i*1.75+1.35],.34,[.95,.95,.94],8).box(g*6.5,11.3,z(.318)+i*1.75+.68,.7,.4,.9,GRAY);
 // the stacks, one to a side, the starboard one farther forward. Their after edges stand up, the fore ones lean, two black pipes come out at the top
 for(const[g,u]of[[-1,.268],[1,.312]]){const e=z(u),A=[[-1.9,3.9],[-1.8,.6]],x0=g*7.93,x1=g*5.6,P=(x,s,y)=>[x,y,e+(y>12?s[1]:s[0])];const f=[P(x0,[A[0][0],0],11.2),P(x0,[A[0][1],0],11.2),P(x0,[0,A[1][1]],16.2),P(x0,[0,A[1][0]],16.2)],b=f.map(p=>[x1,p[1],p[2]]);o.quad(...f,W).quad(b[1],b[0],b[3],b[2],W);for(let i=0;i<4;i++)o.quad(f[i],f[(i+1)%4],b[(i+1)%4],b[i],i===2?SOOT:W);for(let i=0;i<3;i++)o.bar([x0+g*.03,12.8+i*.4,e-1.2],[x0+g*.03,12.8+i*.4,e+.9],.07,GRAY,3);for(const s of[-1.1,-.1])o.bar([(x0+x1)/2,16.1,e+s],[(x0+x1)/2,17.0,e+s-.25],.30,SOOT,8).bar([(x0+x1)/2,17.0,e+s-.25],[(x0+x1)/2,17.35,e+s-.85],.28,SOOT,8)}
 // the tall black mast beside the port stack, with stays and lamps, the tower aft with its door, her flag
 {const e=z(.257);o.bar([-6.2,11.3,e],[-6.2,23.6,e-1.1],.17,K,7,.09);for(const y of[17.6,20.6,23.2])o.box(-6.2,y,e-(y-11.3)*.089+.22,.3,.36,.3,W);o.bar([-7,21.6,e-.9],[-5.4,21.6,e-.9],.06,K,4);for(const p of[[-1,11.4,e+9],[-7.6,11.4,e-6],[3,11.4,e]])o.bar([-6.2,22.4,e-1],p,.018,GRAY,3);
  o.house(11.3,3.6,[1.35,1.35,z(.186),z(.214)],[1.35,1.35,z(.186),z(.211)],W,W).shift(6.2);o.box(6.2,14.9,z(.2),1.5,.6,1.5,GRAY);for(const y of[12.2,13.0,13.8])o.bar([5.1,y,z(.186)-.03],[7.3,y,z(.186)-.03],.05,GRAY,3);o.flag(0,11.3,z(.188),4.2,1.1)}
 // forward: the working deck, green, with windlass, bitts and rails, open to the sky behind the bow doors
 {const y=8.1,V=[.70,.75,.79,.83,.86,.89,.918];for(let i=0;i<V.length-1;i++){const a=at(V[i],y),b=at(V[i+1],y);o.quad([-a[0]+.05,y,a[2]],[a[0]-.05,y,a[2]],[b[0]-.05,y,b[2]],[-b[0]+.05,y,b[2]],GREEN)}
  for(const g of[-1,1]){o.sheet(V.map(u=>[y,top(u)].map(Y=>{const p=at(u,Y,g,-.16);return p})),W);o.fence(V.slice(1).map(u=>{const p=at(u,top(u),g,-.1);return p}),.55,2,1);for(const u of[.80,.865])for(const e of[-.35,.35]){const p=at(u,y,g,-1.0);o.bar([p[0],y,p[2]+e],[p[0],y+.75,p[2]+e],.17,K,7)}}
  const f=z(.918)+lean(.918,y);o.fence([[-4.7,y,f-.3],[4.7,y,f-.3]],1.2,1.5,3);o.box(0,y,z(.845),1.6,.35,2.2,K);for(const g of[-1,1])o.bar([g*.4,y+.75,z(.845)],[g*1.45,y+.75,z(.845)],.52,GRAY,9);o.bar([-1.6,y+.75,z(.845)],[1.6,y+.75,z(.845)],.16,K,6);o.box(-2.6,y,z(.80),1.2,1.0,.9,W);o.box(2.4,y,z(.815),1.5,.7,1.1,[.75,.65,.12]);o.bar([0,y,f-1.4],[0,y+5.2,f-1.6],.08,W,5)}
 // the forward lounge: a front of five faces that lean back, with tall windows, and the deck on top of it
 {const y0=8.1,y1=12.3,F=[[-7.75,.695],[-7.4,.748],[-4.6,.776],[-1.6,.785],[1.6,.785],[4.6,.776],[7.4,.748],[7.75,.695]].map(([x,u])=>[x,z(u)]),q=(p,y)=>[p[0]*(1-(y-y0)*.012),y,p[1]-(y-y0)*.42];for(let i=0;i<7;i++){const a=F[i],b=F[i+1],l=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(l/1.5)),nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l,s=nx*(a[0]+b[0])+nz*2>0||Math.abs(a[0]+b[0])<.1&&nz>0?1:-1;o.quad(q(a,y0),q(b,y0),q(b,y1),q(a,y1),W);for(let j=0;j<n;j++){const e=(t,y)=>{const p=q([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],y);return[p[0]+nx*s*.06,p[1],p[2]+Math.abs(nz)*.06]};o.quad(e((j+.12)/n,9.25),e((j+.88)/n,9.25),e((j+.88)/n,11.2),e((j+.12)/n,11.2),GLASS)}}
  const R_=F.map(p=>q(p,y1));for(let i=0;i<3;i++)o.quad(R_[i],R_[i+1],R_[6-i],R_[7-i],GREEN);o.quad([-7.9,12.3,z(.61)],[7.9,12.3,z(.61)],[7.55,12.3,z(.695)-1.7],[-7.55,12.3,z(.695)-1.7],GREEN);o.fence(R_.map(p=>[p[0]*.985,p[1],p[2]-.15]),1.05,1.8,3);
  o.stair([-5.4,8.1,z(.80)],[-5.6,12.3,z(.765)-1.3],1,[1,0,0],12)}
 // the bridge: a house, its wings out to the ship's sides, the wheelhouse with windows that lean outward, and the roof with everything a master wants up there
 o.house(12.3,2.0,[4.4,4.0,z(.632),z(.735)],[4.4,3.9,z(.632),z(.728)],W,W);for(const g of[-1,1]){for(let i=0;i<4;i++)o.box(g*4.38,13.0,z(.65)+i*1.7,.06,.8,1.0,GLASS);o.box(g*4.4,12.3,z(.645)-1.1,.06,1.8,.8,GRAY)}
 o.box(0,14.2,z(.688),15.9,.24,3.6,W,GREEN);o.fence([[-7.8,14.4,z(.669)],[-7.8,14.4,z(.707)],[-4,14.4,z(.707)]],1.05,1.3,3).fence([[7.8,14.4,z(.669)],[7.8,14.4,z(.707)],[4,14.4,z(.707)]],1.05,1.3,3);for(const g of[-1,1]){o.box(g*7.2,14.4,z(.69),1.0,1.1,.7,W);o.bar([g*7.7,12.3,z(.688)],[g*7.7,14.2,z(.688)],.12,W,5)}
 o.house(14.3,2.5,[3.6,3.0,z(.652),z(.728)],[3.95,3.4,z(.649),z(.737)],W,W,{y:[.36,.86],n:6,f:6,aft:true,off:.05});o.box(0,16.8,z(.693),8.5,.22,8.8,W);o.fence([[-3.9,17.0,z(.735)],[-3.9,17.0,z(.655)],[3.9,17.0,z(.655)],[3.9,17.0,z(.735)],[-3.9,17.0,z(.735)]],.75,1.8,1);
 o.house(17.0,1.7,[.75,.75,z(.68),z(.697)],[.45,.45,z(.68),z(.691)],W,W);o.bar([0,18.6,z(.686)],[0,21.6,z(.685)],.14,W,6,.08);for(const[y,w]of[[19.3,1.5],[20.4,1.1]])o.bar([-w,y,z(.6855)],[w,y,z(.6855)],.07,W,4);o.radar(0,18.6,z(.695),.5,2.9).radar(0,17.0,z(.722),.9,2.0);for(const g of[-1,1]){o.bar([g*1.5,17,z(.7)],[g*1.5,17.5,z(.7)],.42,W,9,.36);o.whip(g*2.9,17,z(.665),5.2).whip(g*3.5,17,z(.70),3.6);o.bar([g*2.6,17.0,z(.728)],[g*2.6,17.5,z(.728)],.08,W,4).bar([g*2.6,17.7,z(.726)],[g*2.6,17.7,z(.731)],.24,GRAY,8);o.bar([g*.7,18.3,z(.70)],[g*.7,18.3,z(.712)],.10,[.75,.62,.2],6,.24)}
 // the rescue boat under its davit to port, rings, fire boxes
 {const e=z(.545);o.house(12.2,.95,[.9,.45,e-2.6,e+2.4],[1.05,.55,e-2.8,e+2.9],SAFE,SAFE).shift(-6.4);o.house(13.1,.7,[.6,.5,e-1.2,e+.7],[.5,.4,e-1.0,e+.3],SAFE,SAFE).shift(-6.4);o.line([[-5.0,11.3,e-1.8],[-5.0,14.4,e-1.8],[-6.6,15.2,e-1.8]],.13,W,5).line([[-5.0,11.3,e+1.6],[-5.0,14.4,e+1.6],[-6.6,15.2,e+1.6]],.13,W,5);for(const s of[-1.8,1.6])o.bar([-6.5,15.1,e+s],[-6.4,13.1,e+s],.03,K,3);for(const s of[-1.8,1.6])o.box(-6.4,11.3,e+s,1.5,.9,.25,GRAY)}
 for(const g of[-1,1]){for(const u of[.30+.05*(g>0),.44,.59])o.ring([g*7.86,11.95,z(u)],g);o.box(g*4.2,11.3,z(.50)+g*3,.7,1.1,.5,RED)}
 const on=[];let n=2;for(const x of[-5.3,-1.9,1.9,5.3])for(let i=0;i<2;i++){if(n++%4===1)continue;on.push(aboard(M[TYPE[n*3%5]][1],L,B,x,2.5,z(.052)+i*6.1+(x<0?.4:0),COLORS[n*2%7],i&1))}
 const folk=crew(L,B,[[-6.8,11.3,z(.42),[.20,.34,.55]],[-6.9,11.3,z(.435),[.75,.30,.22]],[6.9,11.3,z(.47),[.85,.78,.60]],[2.1,11.75,z(.40),[.30,.46,.36],true],[-2.2,8.2,z(.156),[.62,.20,.16]],[3.4,8.2,z(.157),[.22,.24,.30]],[0,8.1,z(.88),[.88,.60,.12]]]);
 return parts([[o.done()],...on,...folk])};

// ---- what the two Shelter Island lines share: one deck for cars in the open, both ends alike, the house on the starboard side, the exhausts on the port side
const deck=(o,L,{b,wall,low,band,ends})=>{const z=u=>(u-.5)*L,U=[0,.03,.08,.14,.20,.35,.5,.65,.80,.86,.92,.97,1],e_=u=>Math.min(u,1-u),t=u=>mix([[0,2.2],[ends-.001,2.2],[ends,wall],[.5,wall]],e_(u)),V=[...U,ends-.001,ends,1-ends,1-ends+.001].sort((p,q)=>p-q),r=(u,y)=>z(u)*(y<0?.86:y<1.4?.95+.05*y/1.4:1);
 for(const g of[-1,1]){o.sheet(V.map(u=>[[-.9,.78],[.25,.93],[.26,.93],[1.5,1],[1.51,1],[2.2,1],[t(u),1]].map(([y,f])=>[g*b(u)*f,y,r(u,y)])),j=>j<1?ANTI:j<3?low:band&&j<5?band:W);
  // inner face and cap of the bulwark, the timber guard, freeing ports along the deck
  const I=V.filter(u=>e_(u)>=ends);o.sheet(I.map(u=>[2.05,wall].map(y=>[g*(b(u)-.24),y,z(u)])),W);for(let i=0;i<I.length-1;i++)o.quad([g*b(I[i]),wall,z(I[i])],[g*b(I[i+1]),wall,z(I[i+1])],[g*(b(I[i+1])-.24),wall,z(I[i+1])],[g*(b(I[i])-.24),wall,z(I[i])],W);
  o.line(V.map(u=>[g*(b(u)+.09),1.62,z(u)]),.15,K,5);const n=Math.round(L*(1-2*ends)/2.3);for(let i=0;i<n;i++){const u=ends+(i+.5)/n*(1-2*ends),X=g*(b(u)+.03);o.quad([X,2.28,z(u)-.45],[X,2.28,z(u)+.45],[X,2.46,z(u)+.45],[X,2.46,z(u)-.45],SOOT)}
  // the ribs of the bulwark on the inside
  for(let i=0;i<n;i++){const u=ends+(i+1)/(n+1)*(1-2*ends);o.box(g*(b(u)-.32),2.05,z(u),.18,wall-2.05,.1,W)}
  // tires hung where she lands
  for(const e of[-1,1])for(const u of[.05,.10]){const q=.5+e*(.5-u);o.bar([g*(b(q)+.12),1.15,z(q)],[g*(b(q)+.34),1.15,z(q)],.42,SOOT,9);o.bar([g*(b(q)+.345),1.15,z(q)],[g*(b(q)+.35),1.15,z(q)],.2,GRAY,8)}}
 for(let i=0;i<U.length-1;i++)o.quad([-b(U[i]),2.05,z(U[i])],[b(U[i]),2.05,z(U[i])],[b(U[i+1]),2.05,z(U[i+1])],[-b(U[i+1]),2.05,z(U[i+1])],ASPHALT);
 for(const e of[-1,1]){const w=b(0);o.quad([-w*.78,-.9,e*L*.43],[w*.78,-.9,e*L*.43],[w,1.5,e*L*.5],[-w,1.5,e*L*.5],low).quad([-w,1.5,e*L*.5],[w,1.5,e*L*.5],[w,2.2,e*L*.5],[-w,2.2,e*L*.5],band||W);for(let i=0;i<8;i++){const x=-w+w*2*(i+.5)/8;o.quad([x-.25,2.07,e*(L/2-.5)],[x+.2,2.07,e*(L/2-.5)],[x+.45,2.07,e*(L/2-.1)],[x,2.07,e*(L/2-.1)],[.85,.72,.12])}}
 for(const x of[-2.9,-.1])for(let i=0;i<Math.floor(L/3)-2;i++){const Z0=-L/2+3.4+i*3;o.quad([x-.06,2.07,Z0],[x+.06,2.07,Z0],[x+.06,2.07,Z0+1.5],[x-.06,2.07,Z0+1.5],W)}
 return{z,t}};
const load=(M,L,B,lanes,n,step,skip,seed)=>{const on=[];let q=seed;for(const x of lanes)for(let i=0;i<n;i++){const Z0=(i-(n-1)/2)*step;q++;if(skip(x,Z0)||(q*7)%6===0)continue;on.push(aboard(M[TYPE[q*3%5]][1],L,B,x,2.05,Z0+((q*5)%3-1)*.2,COLORS[(q*4+1)%7]))}return on};
// a mast head for a small wheelhouse at x, top y: radars, whips, lights, horns, searchlights, the flag
const crown=(o,x,y,l)=>{for(const e of[-1,1]){o.bar([x,y,e*l*.35],[x,y+3.4,e*l*.35],.075,W,5);o.bar([x-.8,y+2.4,e*l*.35],[x+.8,y+2.4,e*l*.35],.045,W,3);o.box(x,y+3.4,e*l*.35,.2,.28,.2,K);o.whip(x+.9,y,e*l*.2,4.6).whip(x-1.0,y,e*l*.42,3.4);o.bar([x+1.1,y,e*l*.44],[x+1.1,y+.45,e*l*.44],.07,W,4).bar([x+1.1,y+.6,e*(l*.44-.15)],[x+1.1,y+.6,e*(l*.44+.2)],.2,GRAY,8);o.bar([x-.6,y+.25,e*l*.3],[x-.6,y+.25,e*(l*.3+.7)],.06,[.75,.62,.2],6,.17)}o.radar(x-.2,y,0,1.3,1.9).radar(x+.7,y,-.7,.7,1.3);o.bar([x-1.0,y,.5],[x-1.0,y+.4,.5],.3,W,8,.26);return o};

// ---- the North Ferry: black below, white above, red at the gates. After photographs of the Mashomack and the Manhansett. The length is an estimate from the aerial photograph
const north=M=>{const L=39.6,B=12.2,o=add(craft(L,B)),b=u=>{const e=Math.min(u,1-u);return mix([[0,3.75],[.05,4.6],[.10,5.5],[.15,6.0],[.5,6.0]],e)};const{z}=deck(o,L,{b,wall:3.75,low:K,band:null,ends:.115});
 // the ends: a red post at each corner, white rails between them that slope to the bow, and the gates across
 for(const e of[-1,1]){for(const g of[-1,1]){const A=u=>[g*(b(u)-.12),2.1,e*L*(.5-u)],p=A(.115),q=A(.012);for(const c of[p,q])o.bar(c,[c[0],3.75,c[2]],.10,RED,5);for(const y of[.62,1.12,1.62])o.bar([p[0],2.1+y,p[2]],[q[0],2.1+y,q[2]],.055,W,4);for(let i=1;i<6;i++){const t=i/6,c=p.map((v,k)=>v+(q[k]-v)*t);o.bar([c[0],2.15,c[2]],[c[0],3.72,c[2]],.04,W,3)}o.bar([p[0],2.2,p[2]],[q[0],3.7,q[2]],.04,W,3)}
  const Z0=e*(L*.5-3.3),w=5.1;for(const g of[-1,1]){for(const y of[.35,.75,1.15])o.bar([g*w,2.1+y,Z0],[g*.15,2.1+y,Z0],.045,y>1?RED:W,4);for(let i=0;i<5;i++){const x=.15+i*(w-.15)/4;o.bar([g*x,2.35,Z0],[g*x,3.25,Z0],.035,i%2?W:RED,3)}}}
 // the house: a long low cabin with small windows, a narrower tower on it, and on top the wheelhouse with a gallery round it
 const X=4.25;o.house(2.05,3.0,[1.55,1.55,-5.6,5.6],[1.5,1.5,-4.1,4.1],W,PALE).shift(X);for(const g of[-1,1])for(let i=0;i<6;i++){if(g<0&&(i===1||i===4)){o.box(X-1.56,2.1,-3.5+i*1.4,.05,2.1,.85,[.80,.81,.81]);continue}o.box(X+g*1.54,3.55,-3.5+i*1.4,.06,.62,.7,GLASS)}
 for(const e of[-1,1])o.fence([[X-1.4,5.05,e*2.6],[X-1.4,5.05,e*4.0],[X+1.4,5.05,e*4.0],[X+1.4,5.05,e*2.6]],1.0,1.3,2);
 o.house(5.05,3.1,[1.45,1.45,-2.7,2.7],[1.4,1.4,-2.0,2.0],W,W).shift(X);for(const g of[-1,1]){o.box(X+g*1.46,5.9,0,.05,.55,.6,GLASS);for(let i=0;i<5;i++)o.box(X+g*1.47,5.35+i*.16,-1.5,.05,.07,.8,GRAY)}
 o.box(X,8.1,0,3.7,.16,6.4,W);o.fence([[X-1.75,8.25,-3.1],[X+1.75,8.25,-3.1],[X+1.75,8.25,3.1],[X-1.75,8.25,3.1],[X-1.75,8.25,-3.1]],1.0,1.25,3);for(const e of[-1,1]){o.stair([X-.9*e,5.05,e*4.4],[X-.9*e,8.2,e*2.7],.85,[1,0,0],10);for(const x of[-1.5,1.5])o.bar([X+x,6.6,e*2.2],[X+x,8.1,e*3.0],.06,W,4)}
 o.house(8.25,2.55,[1.45,1.45,-1.95,1.95],[1.75,1.75,-2.3,2.3],W,W,{y:[.44,.88],n:4,f:3,aft:true,off:.04}).shift(X);o.box(X,10.8,0,4.5,.2,5.9,W);
 for(const g of[-1,1]){const x=X+g*1.56,a=[x,8.42,-1.35],c=[x,8.42,1.35],h=.62;g>0?o.name(a,c,[x+g*.07,8.42+h,1.35],[x+g*.07,8.42+h,-1.35],5):o.name(c,a,[x+g*.07,8.42+h,-1.35],[x+g*.07,8.42+h,1.35],5);o.ring([X+g*1.82,8.8,-2.4],g);o.box(X+g*1.5,8.35,1.7,.05,1.75,.62,[.80,.81,.81])}
 crown(o,X,11.0,5.2);o.flag(X+.2,11,-2.7,3.4,.75);
 // the exhausts, two brown pipes out of a white trunk
 for(const Z0 of[-8.6]){o.box(-5.25,2.05,Z0,1.0,3.9,1.7,W);for(const s of[-.45,.45]){o.bar([-5.25,5.9,Z0+s],[-5.25,9.6,Z0+s],.19,RUST,8).bar([-5.25,8.6,Z0+s],[-5.25,9.7,Z0+s],.21,SOOT,8).bar([-5.25,9.6,Z0+s],[-5.25,9.95,Z0+s-.35],.19,SOOT,8);for(const y of[6.6,7.8])o.bar([-5.25,y,Z0-.7],[-5.25,y,Z0+.7],.05,GRAY,3)}}
 for(const e of[-1,1]){o.box(-5.35,2.05,e*4,.55,1.2,1.4,W);o.box(-5.3,2.05,e*12,.5,.9,.6,RED);o.bar([-5.4,2.05,e*13.5],[-5.4,2.75,e*13.5],.2,K,7);o.bar([5.4,2.05,e*13.5],[5.4,2.75,e*13.5],.2,K,7)}
 return parts([[o.done()],...load(M,L,B,[-4.25,-1.5,1.2],6,5.5,(x,Z0)=>x>0&&Math.abs(Z0)<0||x<-4&&Math.abs(Z0+8.4)<3.2,3),...crew(L,B,[[2.6,2.05,-7.6,[.88,.60,.12]]])])};

// ---- the South Ferry: blue below, white above, a slim tower with a red cap. After photographs of the Sunrise and the Southside. 101 by 40 feet (Southern Cross and Sunrise, as published)
const south=M=>{const L=30.8,B=12.2,o=add(craft(L,B)),b=u=>{const e=Math.min(u,1-u);return mix([[0,4.6],[.06,5.4],[.13,6.0],[.5,6.0]],e)};deck(o,L,{b,wall:3.5,low:NAVY,band:NAVY,ends:.10});
 for(const e of[-1,1]){for(const g of[-1,1]){const p=[g*(b(.10)-.12),2.1,e*L*.4],q=[g*(b(.01)-.12),2.1,e*L*.49];for(const c of[p,q])o.bar(c,[c[0],3.5,c[2]],.10,W,5);for(const y of[.45,.95,1.4])o.bar([p[0],2.1+y,p[2]],[q[0],2.1+y,q[2]],.055,W,4)}
  const Z0=e*(L*.5-2.6);for(const g of[-1,1]){o.line([[g*5.2,3.1,Z0],[g*2.6,2.85,Z0],[g*.1,3.1,Z0]],.035,[.85,.72,.12],4);o.bar([g*.1,2.05,Z0],[g*.1,3.15,Z0],.05,[.85,.72,.12],4)}}
 // her name on the bulwark near each end, both sides
 for(const g of[-1,1])for(const e of[-1,1]){const x=g*6.035,c=e*8.6,A=[x,2.62,c-1.7],C=[x,2.62,c+1.7],h=.62;g>0?o.name(A,C,[x,2.62+h,c+1.7],[x,2.62+h,c-1.7],5):o.name(C,A,[x,2.62+h,c-1.7],[x,2.62+h,c+1.7],5)}
 const X=4.55;o.house(2.05,2.7,[1.25,1.25,-3.1,3.1],[1.2,1.2,-2.7,2.7],W,PALE).shift(X);o.box(X-1.27,2.1,-1.6,.05,2.0,.8,[.80,.81,.81]);for(const g of[-1,1])for(const Z0 of[.2,1.5])o.box(X+g*1.24,3.5,Z0,.06,.65,.75,GLASS);
 o.house(4.75,2.9,[1.2,1.2,-1.7,1.7],[1.15,1.15,-1.5,1.5],W,W).shift(X);o.box(X,7.65,0,3.1,.14,5.2,W);o.fence([[X-1.45,7.78,-2.5],[X+1.45,7.78,-2.5],[X+1.45,7.78,2.5],[X-1.45,7.78,2.5],[X-1.45,7.78,-2.5]],1.0,1.2,3);
 for(const e of[-1,1]){o.fence([[X-1.15,4.75,e*1.8],[X-1.15,4.75,e*2.65],[X+1.15,4.75,e*2.65],[X+1.15,4.75,e*1.8]],1.0,1.1,2);o.stair([X-.55*e,4.75,e*3.3],[X-.55*e,7.75,e*2.0],.75,[1,0,0],10)}o.stair([X-1.75,2.05,2.9],[X-1.75,4.8,1.2],.7,[1,0,0],8);
 o.house(7.78,2.5,[1.2,1.2,-1.5,1.5],[1.42,1.42,-1.75,1.75],W,W,{y:[.40,.86],n:3,f:3,aft:true,off:.04}).shift(X);o.house(10.28,.34,[1.75,1.75,-2.1,2.1],[1.55,1.55,-1.9,1.9],[.62,.13,.11],[.62,.13,.11]).shift(X);
 crown(o,X,10.62,3.8);o.flag(X+.2,10.6,-1.8,4.2,.85);o.bar([X+.2,10.6,1.8],[X+.2,14.4,1.8],.045,W,4);for(const e of[-1,1])o.quad([X+.2+e*.01,13.4,1.8],[X+.2+e*.01,13.4,.6],[X+.2+e*.01,14.3,.6],[X+.2+e*.01,14.3,1.8],[.14,.22,.46]);for(const g of[-1,1])o.ring([X+g*1.28,5.7,-1.0],g);
 o.box(-5.35,2.05,1.5,.9,2.4,1.6,W);for(const s of[-.4,.4])o.bar([-5.35,4.4,1.5+s],[-5.35,8.4,1.5+s],.17,W,8).bar([-5.35,8.4,1.5+s],[-5.35,8.9,1.5+s],.18,SOOT,8);o.bar([-5.35,6.8,.9],[-5.35,6.8,2.1],.05,GRAY,3);
 for(const e of[-1,1]){o.box(-5.4,2.05,e*6.5,.5,1.0,1.1,W);o.bar([-5.4,2.05,e*11],[-5.4,2.75,e*11],.2,K,7);o.bar([5.4,2.05,e*11],[5.4,2.75,e*11],.2,K,7);o.box(5.45,2.05,e*6,.45,.95,.6,RED)}
 return parts([[o.done()],...load(M,L,B,[-4.0,-1.35,1.35],4,5.6,(x,Z0)=>x<-3&&Math.abs(Z0-1.5)<3.2,8),...crew(L,B,[[2.8,2.05,4.6,[.88,.60,.12]]])])};
// ---- the ferries of the two islands, which lie at their docks. harbor.js draws them
// Fishers Island: the Race Point. After photographs from both bows and abeam: black below, white above with a thin blue line, yellow rails, a red deck for the cars behind the house. 48 m is her published length, about; the beam is a guess
const race=M=>{const L=48,B=11,o=add(craft(L,B)),z=u=>(u-.5)*L,YOLK=[.82,.66,.24],DECK=[.40,.14,.13],PALEDECK=[.62,.63,.62],LINE=[.10,.16,.36],D=2.3;
 const deck=u=>mix([[0,5.2],[.3,5.5],[.6,5.4],[.74,4.75],[.86,3.25],[.94,1.75],[.98,.75],[1,.10]],u),foot=u=>mix([[0,4.9],[.3,5.2],[.58,4.75],[.74,3.2],[.86,1.45],[.94,.45],[1,.05]],u),top=u=>mix([[0,3.4],[.265,3.4],[.285,5.1],[.35,5.1],[.365,7.6],[.775,7.6],[.7755,5.7],[.88,5.95],[1,6.6]],u);
 const at=(u,y,g=1,off=0)=>{const t=cl(y/6,0,1);return[g*(foot(u)+(deck(u)-foot(u))*t**1.3+off),y,z(u)-3.6*Math.max(0,(u-.62)/.38)**2*(1-cl(y/6.4,-.25,1))]},U=[0,.05,.10,.16,.22,.265,.285,.32,.35,.365,.42,.5,.58,.66,.72,.775,.7755,.80,.84,.88,.92,.95,.98,1];
 for(const g of[-1,1]){o.sheet(U.map(u=>{const t=top(u);return[-1.2,.28,.29,1.75,1.76,3.2,Math.min(t,4.9),Math.min(t,6),t].map(y=>at(u,y,g))}),j=>j<1?ANTI:j<3?K:W);o.quad(at(.774,5.6,g),at(.7755,5.6,g),at(.7755,7.6,g),at(.774,7.6,g),W);
  o.line([.30,.4,.5,.58,.65,.72,.78,.84,.90,.95,.98,.995].map(u=>at(u,4.55,g,.03)),.055,LINE,4);o.line([0,.1,.2,.3,.4,.5,.58,.64,.70,.76,.82,.88,.93,.97,.99].map(u=>at(u,2.2,g,.07)),.11,K,4);
  const win=(u,y,w,h,k=GLASS)=>{const p=(s,Y,f)=>at(u+s/L,Y,g,f);o.quad(p(-w/2-.09,y-.09,.03),p(w/2+.09,y-.09,.03),p(w/2+.09,y+h+.09,.03),p(-w/2-.09,y+h+.09,.03),PALE).quad(p(-w/2,y,.055),p(w/2,y,.055),p(w/2,y+h,.055),p(-w/2,y+h,.055),k)},port=(u,y,r=.2)=>{const c=at(u,y,g,.05);o.disc(at(u,y,g,.045),r+.06,PALE).disc(at(u,y,g,.06),r,GLASS)};
  for(let i=0;i<6;i++)win(.49+i*.0262,6.05,1.0,.85);for(const u of[.425,.452])win(u,6.1,.7,.7);win(.385,6.1,.95,.45,SOOT);for(const u of[.45,.60,.70,.80,.875])port(u,3.75);port(.835,4.95,.16);port(.90,5.05,.16);
  // the tall bulwark behind the house, with its louvers
  for(let i=0;i<6;i++)o.quad(at(.292,3.5+i*.22,g,-.24),at(.342,3.5+i*.22,g,-.24),at(.342,3.6+i*.22,g,-.24),at(.292,3.6+i*.22,g,-.24),GRAY);for(let i=0;i<5;i++)o.quad(at(.03+i*.045,2.42,g,.03),at(.045+i*.045,2.42,g,.03),at(.045+i*.045,2.62,g,.03),at(.03+i*.045,2.62,g,.03),SOOT);
  o.sheet([0,.10,.2,.265,.285,.35].map(u=>[D,top(u)].map(y=>at(u,y,g,-.22))),W);o.line([0,.1,.2,.265,.285,.35].map(u=>at(u,top(u),g,-.11)),.12,W,4);
  // her name on the bow, and on the yellow board on her side
  o.write('RACE POINT',.45,(s,t)=>at(.89+g*s/L,5.3+t*.45,g,.05),INK);
  {const c=at(.93,3.9,g,.1);o.bar([c[0],3.4,c[2]],[c[0],4.5,c[2]],.09,K,5).bar([c[0],3.45,c[2]-.45],[c[0],3.45,c[2]+.45],.09,K,4)}for(const u of[.02,.10,.18])o.bar(at(u,1.9,g,.05),at(u,1.9,g,.28),.42,SOOT,9)}
 o.quad(at(0,-1.2,-1),at(0,-1.2,1),at(0,1.75,1),at(0,1.75,-1),K).quad(at(0,1.75,-1),at(0,1.75,1),at(0,D,1),at(0,D,-1),W);
 // the car deck, and the dark way in under the house
 {const V=[0,.1,.2,.3,.365,.5];for(let i=0;i<5;i++){const a=at(V[i],D),b=at(V[i+1],D);o.quad([-a[0]+.1,D,a[2]],[a[0]-.1,D,a[2]],[b[0]-.1,D,b[2]],[-b[0]+.1,D,b[2]],DECK)}o.quad([-4.9,D,z(.5)],[4.9,D,z(.5)],[4.9,7.3,z(.5)],[-4.9,7.3,z(.5)],SOOT);for(const g of[-1,1])o.quad([g*4.85,D,z(.36)],[g*4.85,D,z(.5)],[g*4.85,7.3,z(.5)],[g*4.85,7.3,z(.36)],GRAY);o.quad([-5.3,5.6,z(.366)],[5.3,5.6,z(.366)],[5.3,7.6,z(.366)],[-5.3,7.6,z(.366)],W);o.quad([-5.2,5.6,z(.366)],[5.2,5.6,z(.366)],[5.2,5.6,z(.5)],[-5.2,5.6,z(.5)],GRAY);for(const x of[-3.4,-1.2,1.2,3.4])o.box(x,6.15,z(.366)-.04,1.1,.8,.06,GLASS)}
 // the roof of the cabin: rails, canisters, the orange crane, benches
 {const V=[.365,.45,.6,.70,.775];for(let i=0;i<4;i++){const a=at(V[i],7.6),b=at(V[i+1],7.6);o.quad([-a[0],7.6,a[2]],[a[0],7.6,a[2]],[b[0],7.6,b[2]],[-b[0],7.6,b[2]],PALEDECK)}for(const g of[-1,1])o.fence([.37,.45,.56].map(u=>at(u,7.6,g,-.12)),1.05,1.5,3,.03,YOLK);o.fence([at(.37,7.6,-1,-.12),at(.37,7.6,1,-.12)],1.05,1.5,3,.03,YOLK);
  for(const g of[-1,1])o.bar([g*4.3,8.5,z(.385)],[g*4.3,8.5,z(.42)],.42,[.95,.95,.94],9).box(g*4.3,7.6,z(.4025),.6,.6,1.1,GRAY);o.box(2.6,7.6,z(.455),1.4,1.2,1.7,SAFE);o.bar([2.6,8.8,z(.455)],[1.2,10.2,z(.40)],.12,SAFE,5);for(let i=0;i<3;i++)for(const x of[-2.4,.3])o.box(x,8.0,z(.46)+i*1.3,2.2,.07,.5,YOLK).box(x,8.05,z(.46)+i*1.3-.22,2.2,.45,.06,YOLK)}
 // the tower: as wide as she is, its after side leaning far forward, its front full of windows
 {const a=2.2,b=7,c=12,d=13.15,h=10.6,w0=5.2,w1=4.55,q=(x,y,Z)=>[x,y,Z];for(const g of[-1,1]){o.quad(q(g*w0,7.6,a),q(g*4.65,7.6,d),q(g*4.2,h,c),q(g*w1,h,b),W);{const f=(s,y)=>[g*(w0+.05-(y-7.6)*.24-(s-4)*.055),y,s];o.quad(f(6.2,8.75),f(9.9,8.75),f(9.9,9.45),f(6.2,9.45),YOLK);o.write('RACE POINT',.42,(s,t)=>{const p=f(8.05+(g>0?1:-1)*s,8.9+t*.42);return[p[0]+g*.03,p[1],p[2]]},INK);o.quad(f(10.6,8.6),f(11.5,8.6),f(11.4,9.4),f(10.6,9.4),GLASS)}}
  o.quad(q(-w0,7.6,a),q(w0,7.6,a),q(w1,h,b),q(-w1,h,b),W).quad(q(-4.85,5.7,13.3),q(4.85,5.7,13.3),q(4.2,h,c),q(-4.2,h,c),W);for(const y of[6.4,8.7])for(const x of[-3.4,-1.75,1.75,3.4]){const Z=13.3-(y-5.7)*.265+.05,e=(X,Y)=>[X*(1-(Y-5.7)*.02),Y,13.36-(Y-5.7)*.265];o.quad(e(x-.6,y),e(x+.6,y),e(x+.6,y+.85),e(x-.6,y+.85),GLASS)}o.quad([-.45,5.75,13.36],[.45,5.75,13.36],[.45,7.7,12.86],[-.45,7.7,12.86],[.45,.47,.48]);
  o.quad([-5.1,h,b-.8],[5.1,h,b-.8],[4.8,h,c+.5],[-4.8,h,c+.5],PALEDECK).quad([-5.1,h-.14,b-.8],[5.1,h-.14,b-.8],[4.8,h-.14,c+.5],[-4.8,h-.14,c+.5],W);o.line([[-5.1,h-.07,b-.8],[-4.8,h-.07,c+.5],[4.8,h-.07,c+.5],[5.1,h-.07,b-.8],[-5.1,h-.07,b-.8]],.09,W,4);o.fence([[-5,h,b-.7],[-4.7,h,c+.4],[4.7,h,c+.4],[5,h,b-.7],[-5,h,b-.7]],1.05,1.35,3,.03,YOLK);
  // orange floats along the rail, stairs before and behind
  for(const g of[-1,1]){o.bar([g*4.65,h+.45,8],[g*4.5,h+.45,10.6],.24,[.78,.20,.08],8);o.stair([g*2.6,7.6,3.0],[g*2.6,h,b-.6],.85,[1,0,0],10,YOLK)}o.stair([1.0,5.8,15.3],[1.0,h,c+.6],.85,[1,0,0],14,YOLK);
  o.house(h,2.35,[2.7,2.45,b-.2,c-.6],[2.95,2.7,b-.4,c-.1],W,W,{y:[.44,.88],n:4,f:5,aft:true,off:.04});o.box(-1.6,h+.05,b-.24,.8,1.9,.08,GRAY);o.box(0,12.95,(b+c)/2-.2,6.9,.2,6.6,YOLK,YOLK);
  const m=8.0;o.bar([0,13.1,m],[0,18.4,m-1],.17,YOLK,7,.08);for(const g of[-1,1])o.bar([g*.9,13.1,m-.6],[0,15.6,m-.5],.07,YOLK,4);for(const[y,w]of[[15.4,1.5],[16.9,1.0]])o.bar([-w,y,m-(y-13.1)*.19],[w,y,m-(y-13.1)*.19],.05,YOLK,4);for(const y of[16.1,17.3,18.3])o.box(0,y,m-(y-13.1)*.19+.2,.26,.3,.24,K);o.radar(0,13.1,10.2,.9,2.3).radar(1.7,13.1,9.2,.6,1.5);o.bar([-1.7,13.1,9.4],[-1.7,13.6,9.4],.07,W,4).bar([-1.7,13.6,9.4],[-1.7,14.1,9.4],.34,W,9,.2);for(const g of[-1,1]){o.whip(g*2.9,13.1,7,5).whip(g*2.5,13.1,10.8,3.2);o.bar([g*2.3,13.1,11],[g*2.3,13.5,11],.06,W,4).bar([g*2.3,13.65,10.85],[g*2.3,13.65,11.25],.2,GRAY,8)}o.flag(0,16.2,6.9,2.2,.7);
  for(const g of[-1,1])o.ring([g*5.06,h+.55,b+.4],g)}
 // the foredeck
 {const y=5.55,V=[.77,.82,.88,.93,.97];for(let i=0;i<4;i++){const a=at(V[i],y),b=at(V[i+1],y);o.quad([-a[0]+.05,y,a[2]],[a[0]-.05,y,a[2]],[b[0]-.05,y,b[2]],[-b[0]+.05,y,b[2]],PALEDECK)}for(const g of[-1,1]){o.fence([.78,.84,.90,.95,.992].map(u=>at(u,top(u),g,-.06)),.85,1.5,2,.03,YOLK);o.bar([g*1.6,y,19.4],[g*1.6,y+.6,19.4],.15,K,6)}o.box(0,y,18.6,1.1,.6,1.2,K);o.bar([-.8,y+.7,18.6],[.8,y+.7,18.6],.32,GRAY,8);o.box(-2.2,y,15.2,1.4,.8,.8,W);o.bar([0,6.5,23.6],[0,8.6,23.5],.04,W,4)}
 const on=[];let n=0;for(const x of[-3.3,0,3.3])for(let i=0;i<3;i++){n++;if(n===5||n===7)continue;on.push(aboard(M[TYPE[n*3%5]][1],L,B,x,D,-20.2+i*5.3+(x?0:.6),COLORS[(n*2+3)%7]))}
 return parts([[o.done()],...on,...crew(L,B,[[-3.6,7.6,-3.5,[.75,.30,.22]],[-2.7,7.6,-3.2,[.20,.34,.55]],[3.9,7.6,.6,[.85,.78,.60]],[2.6,5.55,15.6,[.22,.24,.30]],[-2.9,2.3,-23,[.88,.60,.12]]])])};
// Plum Island's: the hull, the cabin and the pilothouse come from craft.js; here her name in red, guard, doors, rafts, radars and what stands on deck. After the builder's photograph; what is on her deck is invented
const isle=M=>{const o=add(plum()),L=32,at=(u,y,g,off=.04)=>{const p=o.side(u,y,g);return[p[0]+g*off,p[1],p[2]]};
 for(const g of[-1,1]){o.write('PLUM ISLAND',.52,(s,t)=>at(.80+(g>0?1:-1)*s/L,2.95+t*.52,g),RED);o.line([.01,.1,.2,.3,.4,.48,.55,.62,.7,.76,.82,.88,.93,.97].map(u=>at(u,.98,g,.05)),.10,K,4);for(const u of[.70,.76,.82]){o.disc(at(u,1.55,g,.05),.22,PALE).disc(at(u,1.55,g,.065),.16,GLASS)}
  {const c=at(.90,2.5,g,.09);o.bar([c[0],2.0,c[2]],[c[0],3.0,c[2]],.08,K,5).bar([c[0],2.05,c[2]-.35],[c[0],2.05,c[2]+.35],.08,K,4)}for(const u of[.05,.16,.27])o.bar(at(u,1.1,g,.03),at(u,1.1,g,.26),.38,SOOT,9);
  // the broad stripe goes on along the pieces of the bulwark aft
  o.box(g*3.735,2.35,-11.5,.03,.55,6.5,NAVY);o.ring([g*3.6,4.3,1.6],g);o.box(g*2.33,4.0,3.6,.06,1.85,.75,[.62,.64,.65]);o.fence([[g*3.3,3.95,2.8],[g*3.0,4.0,7.4]],.95,1.3,2,.025);
  o.bar([g*2.9,4.35,-5.9],[g*2.9,4.35,-4.7],.3,[.95,.95,.94],8);o.whip(g*1.4,6.9,3.2,5.4);o.bar([g*1.7,6.88,7.6],[g*1.7,7.2,7.6],.05,W,4).bar([g*1.7,7.35,7.45],[g*1.7,7.35,7.8],.17,GRAY,8)}
 o.radar(0,6.88,6.2,.8,1.9);o.flag(-1.2,3.9,-6.3,3.0,.65);o.stair([-2.2,1.95,-8.3],[-2.2,3.95,-6.6],.8,[1,0,0],8);o.box(.7,1.95,-6.56,.9,1.85,.06,[.62,.64,.65]);for(const x of[-2.4,2.3])o.box(x,2.75,-6.56,.8,.6,.06,GLASS);
 o.box(-1.8,1.9,-12.6,1.2,1.0,1.2,[.45,.33,.20]).box(-.5,1.9,-12.9,1.1,.8,1.0,[.40,.42,.44]).box(-1.7,2.9,-12.6,.9,.6,.9,[.20,.30,.45]);for(const x of[.9,1.6])o.bar([x,1.9,-13.4],[x,2.8,-13.4],.29,[.14,.28,.44],9);o.box(0,1.95,12.2,.8,.5,.8,K);
 return parts([[o.done()],...crew(L,7.6,[[2.4,1.95,-9.6,[.88,.60,.12]],[-1.7,4.32,-3.45,[.20,.34,.55],true],[1.4,4.32,-1.35,[.75,.30,.22],true]])])};
export const makeFerries=M=>({PJ:big(M),NF:north(M),SF:south(M)});
export const makeIslanders=M=>({isle:isle(M),point:race(M)});
