// Seafolk sailing physics. No graphics in here, so it can be checked on its own.
// Boat axes: x to port, y up, z forward, meters. World: x west, y up, z north. Heading psi clockwise from north; roll phi + to starboard; pitch th + bow up.
const G=9.81,RHO=1025,AIR=1.22,D2=Math.PI/180,KN=.5144;
const cl_=(x,a,b)=>x<a?a:x>b?b:x,lerp=(x,X,Y)=>{let i=0;if(x<=X[0])return Y[0];while(i<X.length-1&&x>X[i+1])i++;if(i>=X.length-1)return Y[X.length-1];const t=(x-X[i])/(X[i+1]-X[i]);return Y[i]+(Y[i+1]-Y[i])*t},wrap=a=>((a+540)%360+360)%360-180;
const LA=[0,3,8,13,18,24,32,45,60,75,90],LC=[0,.32,.86,1.28,1.5,1.42,1.22,1.0,.68,.34,0],LD=[.035,.025,.022,.03,.06,.18,.42,.80,1.06,1.24,1.32];
const RK=[0,1,2,3,4,5,6,7,8,9,10,12],RN=[0,95,320,690,1180,1830,2750,3950,6900,13500,25500,70000]; // hull resistance, N, calm water
// machinery and windage, from docs/BOAT_DATA.md. The thruster and the motor's thrust are provisional there: change them here
// docklines: name, then where each leaves her deck (out, up, along) and how far along the dock from there it is made fast. All estimates
export const LINES={bow:['Bow line',.85,3.112,8.7,3.2],stern:['Stern line',1.7,2.5,-7.6,-3.2],fore:['Bow spring',1.9,2.8,5.2,-6.5],aft:['Stern spring',2.1,2.5,-5.6,6.5]};
// 16 mm nylon, estimated: pull in newtons from the stretch as a share of its length, damping, and the pull that parts it (about 6 t)
// the anchor and its chain. Roller, anchor and chain from docs/BOAT_DATA.md (the chain's weight there is an estimate). Everything else here is an estimate:
// holding power in newtons once dug in, how far it drags to dig in, speeds of letting out and hauling in m/s, and the most the windlass pulls
export const ANCHOR={roller:[.388,3.51,9.61],chain:100,w:3.3*.87*9.81,kg:89,hold:2.6e4,dig:3,out:.8,in:.3,pull:9e3};
// a hanging chain: horizontal distance D, height h, length S. Gives the horizontal pull and the slope of the chain at the anchor
export function chain(D,h,S,w=ANCHOR.w){if(S<=h||D<=S-h)return[0,0];const H1=w*(S*S-h*h)/(2*h),D1=H1/w*Math.acosh(1+w*h/H1);
 if(D<=D1){let a=0,b=H1;for(let i=0;i<26;i++){const H=(a+b)/2,q=Math.sqrt(h*h+2*h*H/w);S-q+H/w*Math.acosh(1+w*h/Math.max(H,1e-3))<D?a=H:b=H}return[(a+b)/2,0]}
 const c=Math.sqrt(S*S-h*h),far=.9995*c,d=Math.min(D,far);let a=Math.log(d/20),b=Math.log(1e5);for(let i=0;i<30;i++){const m=(a+b)/2,A=Math.exp(m);2*A*Math.sinh(Math.min(300,d/2/A))>c?a=m:b=m}
 const A=Math.exp((a+b)/2),H=A*w,V=w/2*(h/Math.tanh(d/2/A)-S);return[H+6e4*Math.max(0,D-far),Math.max(0,V/H)]}
const LINE={k1:2e4,k2:6.2e5,c:5e3,parts:6.2e4};
export const GEAR={motor:120e3,ahead:13e3,astern:8e3,spool:.7,walk:.13,prop:[-.338,-7.782],bow:1800,bowAt:[-.141,7.019],rudder:2.04,jet:[.5,2.04],rudderAt:[-.48,-8.74],rudderRate:5,
 side:[51.5,1.91,.99],rig:[18.1,9.22,.05],front:[17.1,2.12],rigFront:[12,9.5]};
// how the water resists being pushed sideways and round. All estimates, see "How she turns" in docs/HANDOFF.md:
// added mass sideways (t) and in yaw (t m2) from the hull sections, drag of the hull going sideways, its lift at an angle, how far ahead that lift sits, the share of the drift and of her speed that reaches the rudder,
// and the keel's extra resistance to turning: with her speed, with her drift, and with the rate of turn alone. The last three bring her to a published ship method
export const HULL={sway:70,yaw:1300,cross:1.2,lift:.62,fore:.72,inflow:.75,wake:.85,turn:.055,drift:.7,spin:.022};
const FEND=[3.2e4,3.5e5,4e4,.35],BARE=[1.6e5,1.5e6,7e4,.5]; // a fender, and her bare hull against wood: stiffness, how it grows, damping, friction. Estimates
const HANG=()=>[-5,-1.7,1.7,5].map(z=>({z,y:1.45,on:true})); // four to a side: where along the rail, how high its middle hangs, and whether it is out
// the fenders: 38 cm thick and 147 cm long, which Polyform's table gives as its F-8 for boats of 56 to 65 feet. They go anywhere on the rail, from its end at the stern to where the bow is .7 m wide to a side.
// off: how far they stand off her side, a little squeezed. each: how far to either side one keeps her off. Both are estimates
export const PAD={fore:10.2,aft:-6.75,off:.33,each:2.4,half:.735,r:.19};
// speed square into something, in m/s, that ends the voyage: on a fender, on her bare hull. Judged, not worked out from her structure
export const CRASH={fender:1.3*KN,bare:.4*KN,tied:1*KN}; // fender and bare: Justine, 29 December 2026. tied is for a hull that lies to two lines or more, or a gale would wreck her at her own berth with nobody touching anything
export const limit=(h,lines)=>h.soft?CRASH.fender:lines>1&&h.q!=='rock'?CRASH.tied:CRASH.bare;
// degrees by the lee: where a boomed sail goes over by itself, and where the crew starts to haul the booms in when someone else steers. Both are estimates
const LEE=25,CALL=10;
// a sheet by hand: how fast it can be hauled with no load on it and eased, m/s, and the load on the winch that halves the first, N. Estimates. The hand asks for a length (q.ask) and the sheet follows with weight
const HAUL=.7,EASE=1.6,HALF=1200;
// kg per square meter of sail, with its battens and cars. An estimate
const CLOTH=.35;
export function makeSim(D){
 const S=D.stations,dz=D.dz,[,yc,zc]=D.cg,m=D.mass;
 const Mx=m*1.06,My=m+HULL.sway*1e3,Mh=m+45e3,Ix=310e3,Iy=1.35e6,Iz=625e3+HULL.yaw*1e3;
 // sections: port side bottom to top, then starboard top to bottom
 const sec=S.map(s=>{const p=s.p,n=p.length,x=new Float64Array(2*n),y=new Float64Array(2*n);p.forEach(([a,b],i)=>{x[i]=a;y[i]=b;x[2*n-1-i]=-a;y[2*n-1-i]=b});return{z:s.z-zc,x,y,low:p[0][1]-yc,n:2*n}});
 const Zm=sec.reduce((a,q)=>a+q.z*Math.max(0,.5-yc-q.low),0)/sec.reduce((a,q)=>a+Math.max(0,.5-yc-q.low),0);
 const s={booms:[],mode:'sail',sea:'bay',kn:14,from:225,gusty:1,psi:300,phi:0,dphi:0,th:0,dth:0,hy:yc,dhy:0,u:2,v:0,r:0,x:0,z:0,t:0,rud:0,wheel:0,auto:true,want:300,trim:true,throttle:0,aws:0,awa:0,tws:0,twd:225,helm:'level',ha:0,dha:0,leeway:0,Hs:0,slam:0,power:0,gust:0,floor:null,tide:0,cur:0,curTo:90,ug:0,vg:0,fetch:0,swell:0,thr:0,bow:0,bt:0,solids:null,lines:[],parted:null,touch:0,bump:0,fend:{port:true,stbd:true},hung:{port:HANG(),stbd:HANG()},hits:[],rock:null,ap:null,ground:0,depth:99,sails:{},dbg:{}};
 // ---- sails
 const V=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a);return[a[0]/l,a[1]/l,a[2]/l]};
 const rot=(p,k,a)=>{const c=Math.cos(a),q=Math.sin(a),x=cr(k,p),d=dot(k,p)*(1-c);return[p[0]*c+x[0]*q+k[0]*d,p[1]*c+x[1]*q+k[1]*d,p[2]*c+x[2]*q+k[2]*d]};
 const FL=D.leads.outer_jib_lead,JL=D.leads.jib_lead,TL=D.leads.top_foresail_lead,W=D.winches;
 // where each sheet leaves its boom or clew, its lead on deck and its way from there to its winch are in the boat design (`running` in seafolk.json, 29 December 2026). Without them, points made up here
 const RUN=D.running?.sheets||{},WAY={main:'main',main_staysail:'main_staysail',inner_staysail:'fore_staysail',top_foresail:'main_topmast_staysail',jib:'jib',outer_jib:'flying_jib'};
 const rigged=(k,g)=>{const r=RUN[WAY[k]],near=(R,l)=>{let b=0,d=1e9;R.forEach((p,i)=>{const e=Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2]);if(e<d){d=e;b=i}});return R.slice(b+1)};if(!r)return g;if(r.sides){const L=[r.sides.port,r.sides.starboard];g.path=L.map((q,i)=>near(q.route,g.lead[i]));g.winch=L.map((q,i)=>W[q.winch]||g.winch[i])}
  else{if(k!=='main')g.lead=[r.deck_leads[0]];g.path=[near(r.route,g.lead[0])];g.winch=[W[r.winch]||g.winch[0]];g.parts=r.purchase;g.boom=r.boom_attach;const q=D.sails[k],T=q.tack,C=q.clew;g.at=Math.hypot(g.boom[1]-T[0],g.boom[2]-T[1])/Math.hypot(C[0]-T[0],C[1]-T[1])}return g};
 // spar: what a boom weighs with its fittings, kg, and its length, m. The lengths and thicknesses (146, 118 and 112 mm) are the design's; the weights are estimates, for a tube of aluminum with a 4 to 5 mm wall, and solid spruce of that size weighs about the same
 const RIG={main:{spar:[45,5.4],at:.90,lead:[D.mainsheet?.car||[0,2.62,-6.85]],max:72,roach:1.13,parts:4,winch:[W[D.mainsheet?.winch]||W.winch3]},
  main_staysail:{spar:[28,4.9],at:.92,lead:[[0,3.72,-1.15]],max:78,roach:1,parts:3,winch:[W.winch7]},
  inner_staysail:{spar:[30,5.8],at:.93,lead:[[0,2.86,4.35]],max:78,roach:1,parts:3,winch:[W.winch8]},
  top_foresail:{I:170,wt:8,at:1,lead:[TL,[-TL[0],TL[1],TL[2]]],max:65,roach:1,parts:1,winch:[W.winch2,W.winch5]},
  jib:{I:240,wt:11,at:1,lead:[JL,[-JL[0],JL[1],JL[2]]],max:75,roach:1,parts:1,winch:[W.winch1,W.winch6]},
  // key kept from the single big jib; this is now the flying jib
  outer_jib:{I:200,wt:9,at:1,lead:[FL,[-FL[0],FL[1],FL[2]]],max:75,roach:1,parts:1,winch:[W.winch2,W.winch5]}};
 for(const k in RIG){const g=rigged(k,RIG[k]),q=D.sails[k],T=[0,...q.tack],H=[0,...q.head],C=[0,...q.clew],ax=nrm(V(T,H)),luff=len(V(T,H)),tc=V(T,C),along=dot(tc,ax),foot=[tc[0]-ax[0]*along,tc[1]-ax[1]*along,tc[2]-ax[2]*along],c=len(foot),area=luff*c/2*g.roach;
  // what a swinging boom has to set in motion: the spar, the cloth and the air that has to move with the sail (a plate turning about its edge: 9/128 pi rho c^4 for each meter of height, summed over a triangle). For the main the air is more than half of it
  if(g.spar){const[w,l]=g.spar;g.wt=w*l/c+CLOTH*area*.67;g.I=w*l*l/3;g.sway=CLOTH*c**3*luff/12+.271*c**4*luff/5}
  s.sails[k]={k,name:q.name,T,H,C,ax,luff,along,foot,c,area0:area,AR:luff*luff/area*1.05,...g,set:1,want:1,reef:0,b:.2,db:0,len:g.lead.map(()=>9),ten:g.lead.map(()=>0),ease:.0,al:0,fill:0,side:1,F:0,vv:0,drive:0,h:0,cut:0,slack:g.lead.map(()=>0),auto:true};}
 const attach=(q,b)=>{const p=[q.foot[0]*q.at*q.scale,0,0];const a=rot([q.foot[0]*q.at*q.scale,q.foot[1]*q.at*q.scale,q.foot[2]*q.at*q.scale],q.ax,b),t=q.along*q.at;return[q.T[0]+a[0]+q.ax[0]*t,q.T[1]+a[1]+q.ax[1]*t,q.T[2]+a[2]+q.ax[2]*t]};
 const dist=(q,i,b)=>{const p=attach(q,b),l=q.lead[i];return Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2])};
 if(D.mainsheet){const q=s.sails.main;q.at=(q.T[2]-D.mainsheet.boom[2])/-q.foot[2]}
 // a sheet runs toward a length: it gathers way and loses it again, and never jumps
 const run=(q,i,to,vin,vout,dt,k=4,w=12)=>{q.sv||=q.lead.map(()=>0);q.sv[i]+=(cl_((to-q.len[i])*k,-vin,vout)-q.sv[i])*Math.min(1,dt*w);q.len[i]+=q.sv[i]*dt};
 s.attach=attach;s.dist=dist;for(const q of Object.values(s.sails)){q.scale=1;q.len=q.lead.map((_,i)=>dist(q,i,.25)+(i?3:0))}
 // ---- sea
 const SEAS={bay:[21,15,11,8.2,6.1,4.4,3.1,2.1],sound:[52,37,27,19,13,8.6,5.2,3.0],ocean:[125,84,57,38,25,16,9,4.2]},DR=[-9,14,-22,28,-34,40,-12,8];
 const wv=[0,1,2,3,4,5,6,7].map(i=>({L:SEAS.bay[i],ph:i*2.4,a:0,k:0,w:0,kx:0,kz:0}));s.waves=wv;let seaNow='bay',fade=1,long=false;
 // the ninth is the swell that comes in from the ocean, whatever the wind here does: s.swell is its height, crest to trough, in meters. The page sets it from where she is
 const SW={L:92,a:0,p:0,ph:0,k:2*Math.PI/92,w:Math.sqrt(G*2*Math.PI/92)*.96,d:0,h:0};SW.d=Math.exp(-SW.k*.65);SW.kx=-Math.sin(-38*D2)*SW.k;SW.kz=Math.cos(-38*D2)*SW.k;wv.push(SW);
 function sea(dt){const set=s.sea==='bay'&&long?'sound':s.sea;if(set!==seaNow){fade-=dt/3;if(fade<=0){seaNow=set;fade=0}}else fade=Math.min(1,fade+dt/3);
  const U=Math.max(1.5,s.kn*KN),F=seaNow!=='ocean'?s.fetch||9e3:6e5,gf=G*F/U/U,Hs=Math.min(.0016*Math.sqrt(gf),.243)*U*U/G,Tp=Math.min(.286*Math.cbrt(gf),7.7)*U/G,fp=1/Tp,peak=G*Tp*Tp/2/Math.PI;long=peak>(long?15:19);s.Hs+=(Hs-s.Hs)*Math.min(1,dt/6);let e=0;
  const f=SEAS[seaNow].map(L=>Math.sqrt(G/(2*Math.PI*L))),E=f.map((q,i)=>{const lo=i?Math.sqrt(q*f[i-1]):q*.85,hi=i<7?Math.sqrt(q*f[i+1]):q*1.25,x=Math.pow(q,-5)*Math.exp(-1.25*Math.pow(q/fp,-4))*Math.pow(3.3,Math.exp(-((q/fp-1)**2)/.0128))*(hi-lo);e+=x;return x});
  const to=(s.from+180)*D2;wv.forEach((w,i)=>{if(i===8){SW.h+=((s.sea==='bay'?s.swell:0)-SW.h)*Math.min(1,dt/20);SW.a=SW.h/2;SW.ph=(SW.ph-SW.w*dt)%(2*Math.PI);SW.p=(SW.ph+SW.kx*s.x+SW.kz*s.z)%(2*Math.PI);return}w.L=SEAS[seaNow][i];w.k=2*Math.PI/w.L;w.w=Math.sqrt(G*w.k);w.a=Math.sqrt(2*(s.Hs/4)**2*E[i]/(e||1))*fade;const q=to+DR[i]*D2;w.kx=-Math.sin(q)*w.k;w.kz=Math.cos(q)*w.k;w.ph=(w.ph-w.w*dt)%(2*Math.PI);w.p=(w.ph+w.kx*s.x+w.kz*s.z)%(2*Math.PI);w.d=Math.exp(-w.k*.65)})}
 s.height=(x,z)=>{let y=0;for(const w of wv)y+=w.a*Math.sin(w.kx*x+w.kz*z+w.p);return y+.5};
 // points that can touch the bottom: the keel, and the turn of the bilge on each side, at every other section
 const FEET=[];sec.forEach((q,i)=>{if(i%2||q.low>-.6-yc+.5)return;let b=0;for(let j=1;j<q.n/2;j++)if(q.x[j]-q.y[j]>q.x[b]-q.y[b])b=j;FEET.push([0,q.low,q.z],[q.x[b],q.y[b]-yc,q.z],[-q.x[b],q.y[b]-yc,q.z])});
 // the widest line around her above the water, where fenders hang: [forward of the center of gravity, half breadth]
 const RAIL=S.map(q=>[q.z-zc,Math.max(...q.p.filter(e=>e[1]<2.7).map(e=>e[0]))]),Rz=RAIL.map(q=>q[0]),Rb=RAIL.map(q=>q[1]),R0=Rz[0],R1=Rz[Rz.length-1]+.15;s.wide=Math.max(...Rb);s.beam=b=>b<R0||b>R1?0:lerp(b,Rz,Rb);
 // the same line from her stern round to her stem, with the small dents of the drawing taken out, for what touches her: a thing is pushed off square to her side where it touches, so only the speed into
 // that side counts and not the speed along it (Justine, 29 December 2026). CONE: which ways she faces at each of its points, as an angle ahead of straight out to the side
 const EDGE=(()=>{const o=[];for(const q of RAIL){while(o.length>1&&(o.at(-1)[1]-o.at(-2)[1])*(q[0]-o.at(-1)[0])<(q[1]-o.at(-1)[1])*(o.at(-1)[0]-o.at(-2)[0]))o.pop();o.push(q)}return[[R0,0],...o,[R1,0]]})(),
  Eb=EDGE.slice(1,-1).map(q=>q[0]),Ea=EDGE.slice(1,-1).map(q=>q[1]),lean=(p,q)=>Math.atan2(lerp(p,Eb,Ea)-lerp(q,Eb,Ea),q-p),CONE=RAIL.map((q,i)=>[(i?lean(RAIL[Math.max(0,i-2)][0],q[0]):-Math.PI/2)-.17,(i<RAIL.length-1?lean(q[0],RAIL[Math.min(RAIL.length-1,i+2)][0]):Math.PI/2)+.17]);
 let near=[],nx_=1e9,nz_=0,nt=0,cx_=0,cz_=0;
 const bh=new Float64Array(80),bX=new Float64Array(80),bY=new Float64Array(80);
 // a new knock: after half a second clear of everything, or a good deal harder than the last. The page empties the list
 let kt=-9,kv=0;const knock=(v,soft,q)=>{if(v>.05&&(s.t-kt>.6||s.t<kt||v>kv*1.4+.05)){kv=v;s.hits.push({v,soft:!!soft,q,t:s.t})}kt=s.t};
 function step(dt){
  s.t+=dt;sea(dt);const cs=Math.cos(s.psi*D2),sn=Math.sin(s.psi*D2),cp=Math.cos(s.phi),sp=Math.sin(s.phi),ct=Math.cos(s.th),st=Math.sin(s.th);
  const to_=s.curTo*D2,cwx=-Math.sin(to_)*s.cur,cwz=Math.cos(to_)*s.cur,cF=-cwx*sn+cwz*cs,cP=cwx*cs+cwz*sn;
  if(cwx!==cx_||cwz!==cz_){const a=cwx-cx_,b=cwz-cz_;s.u-=-a*sn+b*cs;s.v-=a*cs+b*sn;cx_=cwx;cz_=cwz} // she keeps her way over the ground when the current changes
  const ug=s.ug=s.u+cF,vg=s.vg=s.v+cP;  // over the ground: forward, to port
  let X=0,P=0,Y=-m*G,K=0,M=0,N=0,vol=0,wet=0;
  // ---- buoyancy, wave force and side force, section by section
  for(const q of sec){
   const Zh=q.z*ct,wx=-sn*Zh,wz=cs*Zh;let e0=.5,sl=0,sz=0,ed=0,ov=0;
   for(const w of wv){const a=w.kx*wx+w.kz*wz+w.p,A=w.a*w.d,c=Math.cos(a)*A,b=Math.sin(a)*A;e0+=b;sl+=c*(w.kx*cs+w.kz*sn);sz+=c*(-w.kx*sn+w.kz*cs);ed-=c*w.w;ov+=b*w.w*(w.kx*cs+w.kz*sn)/w.k}
   const base=s.hy+q.z*st;let ar=0,cx=0,cy=0;
   for(let i=0;i<q.n;i++){const yy=q.y[i]-yc;bX[i]=cp*q.x[i]-sp*yy;bY[i]=base+(sp*q.x[i]+cp*yy)*ct;bh[i]=bY[i]-e0-sl*bX[i]}
   let px=0,py=0,fx=0,fy=0,has=0;const add=(x,y)=>{if(has){const c=px*y-x*py;ar+=c;cx+=(px+x)*c;cy+=(py+y)*c}else{fx=x;fy=y;has=1}px=x;py=y};
   for(let i=0;i<q.n;i++){const j=(i+1)%q.n;if(bh[i]<0)add(bX[i],bY[i]);if((bh[i]<0)!==(bh[j]<0)){const t=bh[i]/(bh[i]-bh[j]);add(bX[i]+(bX[j]-bX[i])*t,bY[i]+(bY[j]-bY[i])*t)}}
   if(has)add(fx,fy);ar/=2;const lowY=base+q.low*cp*ct,dep=Math.max(0,e0-lowY);
   if(Math.abs(ar)>1e-4){cx/=6*ar;cy=cy/(6*ar)-s.hy;ar=Math.abs(ar);const F=RHO*G*ar*dz,wr=s.dhy+Zh*s.dth-ed,fv=F-6200*dz*Math.min(1,ar/2)*wr*(1+.25*Math.abs(wr)),fl=-sl*F,ff=-sz*F*.9;Y+=fv;P+=fl;X+=ff;K+=fv*cx-fl*cy;M+=fv*Zh-ff*cy;N+=-fl*Zh+ff*cx;vol+=ar*dz}
   if(dep>.02){const ym=(e0+lowY)/2-s.hy,yk=lowY+.35*dep-s.hy,v=s.v-s.r*Zh-s.dphi*ym-ov*.8,w=1+HULL.fore*(q.z-Zm)/9.3,dA=dep*dz*cl_(cp*cp+.15,0,1),f=-.5*RHO*dA*(HULL.cross*Math.abs(v)*v+HULL.lift*Math.max(s.u,0)*v*w);P+=f;N-=f*Zh;K-=f*yk;s.dbg.side=(s.dbg.side||0)}
  }
  K-=s.dphi*(16e3+26e3*Math.abs(s.dphi)+7e3*Math.abs(s.u));
  // ---- keel induced drag and hull resistance
  const spd=Math.hypot(s.u,s.v),lat=.5*RHO*29.5*.62*s.u*s.v;X-=Math.sign(s.u)*(lerp(Math.abs(s.u)/KN,RK,RN)*(1+.9*s.Hs*s.Hs*(seaNow==='bay'?1:seaNow==='sound'?.55:.25))*(1+.9*sp*sp)+(spd>.3?lat*lat/(.5*RHO*spd*spd*25+500):0));
  // broken ice along a winter shore, 0 to 1 how much. An estimate: thin plates that she shoulders aside, about as much again as the water at 4 knots
  s.iced=s.ice?s.ice(s.x,s.z):0;if(s.iced)X-=Math.tanh(s.u*4)*s.iced*(500+800*s.u*s.u);
  if(vol>5)N-=.5*RHO*1.59*18.58**3*s.r*(HULL.turn*Math.abs(s.u)+HULL.drift*s.v*s.v*Math.abs(s.u)/(spd*spd+.1)+HULL.spin*18.58*Math.abs(s.r));
  // ---- propeller and rudder
  // power goes with the cube of the lever, so there is feel at the low end. A right-handed propeller walks her stern to port going astern
  let wash=0;s.thr+=cl_(s.throttle-s.thr,-GEAR.spool*dt,GEAR.spool*dt);if(Math.abs(s.thr)>.01){const l=Math.abs(s.thr),d=Math.sign(s.thr),Pw=GEAR.motor*l*l*l,T=d*Math.min((d>0?GEAR.ahead:GEAR.astern)*l*l,.5*Pw/Math.max(.05,Math.abs(s.u))),Zp=GEAR.prop[1]-zc,w=T<0?-T*GEAR.walk:-T*.02;X+=T;P+=w;N-=w*Zp;K-=w*(GEAR.prop[0]-yc);s.power=Pw/1000;if(T>0)wash=T/(RHO*.35)}else s.power=0;
  // ---- bow thruster: full below a knot, half at three, nothing much above five, nothing when it lifts out
  s.bt+=cl_(cl_(s.bow,-1,1)-s.bt,-4*dt,4*dt);if(s.bt){const Zb=GEAR.bowAt[1]-zc,F=s.bt*GEAR.bow*lerp(Math.abs(s.u)/KN,[0,1,3,5,6.5],[1,1,.5,.08,0])*(s.hy+GEAR.bowAt[0]-yc+Zb*st<s.height(-sn*Zb,cs*Zb)-.2?1:0);P+=F;N-=F*Zb;K-=F*(GEAR.bowAt[0]-yc)}
  // two flows meet at the rudder, each with its own direction. The water she moves through: the whole blade, from astern when she makes sternway. And the propeller's wash, always
  // from ahead. Sternway has to be overcome before it reaches the blade at all. Lying still, the blade can turn aside no more push than the propeller makes (GEAR.jet[0], the side force as a
  // share of the thrust); with way on, the water round the wash is turned too, up to the figure that goes with her turning circle (GEAR.jet[1]), reached when she makes a fifth of the wash's speed
  {const Zr=GEAR.rudderAt[1]-zc,ur=HULL.wake*s.u,vr=s.v*HULL.inflow-s.r*Zr,sg=ur<0?-1:1,q=.5*RHO*GEAR.rudder*ur*ur,uj=Math.sqrt(Math.max(0,ur*Math.abs(ur)+2*wash)),on=wash?cl_(ur/Math.max(.05,uj)/.2,0,1):0,qj=wash?(GEAR.jet[0]+(GEAR.jet[1]-GEAR.jet[0])*on)*wash*RHO*.35*Math.min(1,uj*uj/(2*wash)):0;
   const cl=a=>{const d=Math.abs(a)/D2;return(d<24?2.55*d*D2:lerp(d,[24,34,60,90],[1.07,.92,.85,0]))*Math.sign(a)},cd=(a,c)=>.012+c*c/6.5+(Math.abs(a)>24*D2?.9*Math.sin(a)**2:0);
   const ga=Math.atan2(vr,Math.max(.25,Math.abs(ur)+(ur>0?Math.sqrt(wash)*.4:0))),a=sg*s.rud*D2-ga,aj=s.rud*D2-Math.atan2(vr,Math.max(.25,uj))*(1-on)-ga*on,c=cl(a),cj=cl(aj),f=q*c+qj*cj;
   P+=f;N-=f*Zr;K-=f*(GEAR.rudderAt[0]-yc);X-=sg*q*cd(a,c)+qj*cd(aj,cj);s.dbg.rud=f}
  // ---- the bottom, when there is a map. A soft bottom: it gives under her weight and drags on her. Stiffness and friction are estimates
  s.ground=0;if(s.floor){const lvl=.5-s.tide,at=(a,b)=>s.floor(s.x+cs*a-sn*b,s.z+sn*a+cs*b);s.depth=s.tide-at(0,0);
   for(const[x,y,z]of FEET){const a=cp*x-sp*y,b=sp*x+cp*y,yy=b*ct+z*st,zz=z*ct-b*st;if(s.hy+yy>lvl+12)continue;const f0=at(a,zz),pen=lvl+f0-s.hy-yy;if(pen<=0)continue;
    const vy=s.dhy+zz*s.dth+a*s.dphi,F=cl_(1.2e5*pen-4e4*vy,0,3e5),vx=vg-s.r*zz-s.dphi*yy,vz=ug+s.r*a+s.dth*yy,q=.45*F/(Math.hypot(vx,vz)+.15);
    const gx=cl_((at(a+2,zz)-at(a-2,zz))/4,-.6,.6),gz=cl_((at(a,zz+2)-at(a,zz-2))/4,-.6,.6),fx=-q*vx-gx*F,fz=-q*vz-gz*F;
    Y+=F;P+=fx;X+=fz;K+=F*a-fx*yy;M+=F*zz-fz*yy;N+=fz*a-fx*zz;s.ground+=F/(m*G);if(s.rock){// how fast she closes with it: up its slope, not along it
     const ga=at(a+1,zz)-at(a-1,zz),gb=at(a,zz+1)-at(a,zz-1),w=(vx*ga+vz*gb)/(Math.hypot(ga,gb)||1);if(w>.05&&s.rock(s.x+cs*a-sn*zz,s.z+sn*a+cs*zz))knock(w,0,'rock')}}}
  // ---- docks, walls, piles and other boats: fenders all round her. Boxes against the hull, then corners and piles against the hull
  s.touch=0;if(s.solids){if(Math.hypot(s.x-nx_,s.z-nz_)>3||s.t-nt>2||s.t<nt){near=s.solids(s.x,s.z,22);nx_=s.x;nz_=s.z;nt=s.t}
   // one that hangs above a low float keeps nothing off
   const pad=(a,b,o)=>{const k=a>0?'port':'stbd';if(!s.fend[k])return 0;const h=o?.top===undefined?9:.55+o.top-(o.float?0:s.tide);return s.hung[k].some(q=>q.on&&Math.abs(q.z-b)<PAD.each&&q.y-PAD.half<h)?PAD.off:0};
   // the speed that counts is the closing speed: hers and the other's, square to where they touch
   const push=(a,b,na,nb,pen,soft,q_)=>{const Q=soft?FEND:BARE,w=q_.v?(q_.back?-q_.v:q_.v):0,wx=w&&w*q_.ux,wz=w&&w*q_.uz;const va=vg-s.r*b-(cs*wx+sn*wz),vb=ug+s.r*a-(cs*wz-sn*wx),vn=va*na+vb*nb,F=cl_(Q[0]*pen+Q[1]*pen*pen-Q[2]*vn,0,2.5e5),ta=va-vn*na,tb=vb-vn*nb,q=Q[3]*F/(Math.hypot(ta,tb)+.06),fa=F*na-q*ta,fb=F*nb-q*tb;P+=fa;X+=fb;N+=fb*a-fa*b;K-=fa*.35;s.touch+=F;if(-vn>s.bump)s.bump=-vn;knock(-vn,soft,q_)};
   for(const q of near){const dx=q.x-s.x,dz_=q.z-s.z,ca=cs*dx+sn*dz_,cb=-sn*dx+cs*dz_;
    // something round, or a corner, against her side: the nearest place on the line round her
    const inside=(a,b,rad)=>{const A=Math.abs(a),sg=a<0?-1:1;if(b<R0-rad-1||b>R1+rad+1||A>s.wide+rad+1)return;let d=1e9,na=0,nb=0,pa=0,pb=0;
     for(let i=1;i<EDGE.length;i++){const p=EDGE[i-1],e=EDGE[i],ea=e[1]-p[1],eb=e[0]-p[0],L=ea*ea+eb*eb;if(!L)continue;const t=cl_(((A-p[1])*ea+(b-p[0])*eb)/L,0,1),u=p[1]+ea*t,w=p[0]+eb*t,g=Math.hypot(A-u,b-w);if(g<d-1e-9){d=g;pa=u;pb=w;const l=Math.sqrt(L);na=eb/l;nb=-ea/l}}
     const inn=b>R0&&b<R1&&A<=lerp(b,Eb,Ea);if(!inn&&d>1e-6){na=(A-pa)/d;nb=(b-pb)/d}const f=pad(a,b,q),o=rad+f+(inn?d:-d);if(o>0)push(sg*pa,pb,-sg*na,-nb,o,f,q)};
    if(q.r){inside(ca,cb,q.r);continue}
    // the box in boat axes: along u, across n
    const ua=cs*q.ux+sn*q.uz,ub=-sn*q.ux+cs*q.uz,cl=-(ca*ua+cb*ub),cn=-(-ca*ub+cb*ua); // where her center of gravity is, along and across the box
    if(Math.abs(cl)>q.l+13||Math.abs(cn)>q.w+13)continue;
    // a point of her side in the box: only a face that the side is turned to there can stop it. Otherwise it is the box's corner that touches her, below
    const hit=(a,b,c)=>{const l=cl+a*ua+b*ub,n=cn-a*ub+b*ua;if(Math.abs(l)>=q.l||Math.abs(n)>=q.w)return;const faces=(x,y)=>{const t=Math.atan2(-y,a<0?x:-x);return t>c[0]&&t<c[1]},g=Math.sign(cl),k=Math.sign(cn),oL=Math.abs(cl)>q.l&&faces(g*ua,g*ub)?q.l-g*l:99,oN=Math.abs(cn)>q.w&&faces(-k*ub,k*ua)?q.w-k*n:99;if(oL>90&&oN>90)return;if(oL<oN)push(a,b,g*ua,g*ub,oL,pad(a,b,q),q);else push(a,b,-k*ub,k*ua,oN,pad(a,b,q),q)};
    for(let i=0;i<RAIL.length;i+=2){const h=RAIL[i][1],b=RAIL[i][0];hit(h+pad(1,b,q),b,CONE[i]);hit(-h-pad(-1,b,q),b,CONE[i])}
    for(const e of[-1,1])for(const f of[-1,1])inside(ca+e*q.l*ua-f*q.w*ub,cb+e*q.l*ub+f*q.w*ua,.02)}}
  // ---- docklines: nylon, so they only pull, give a good deal, get stiffer the more they stretch, and part when it is too much
  for(let i=s.lines.length;i--;){const l=s.lines[i],a=l.p[0],b=l.p[2]-zc,dx=l.q[0]-s.x,dz_=l.q[1]-s.z,ea=cs*dx+sn*dz_-a,eb=-sn*dx+cs*dz_-b,ey=.5+l.q[2]-(l.q[3]?0:s.tide)-(s.hy+l.p[1]-yc+b*st-a*sp),d=Math.hypot(ea,eb,ey)||1,na=ea/d,nb=eb/d,o=d-l.L,vn=(vg-s.r*b)*na+(ug+s.r*a)*nb+s.dhy*ey/d;l.d=d;l.T=o>0?Math.max(0,LINE.k1*o/l.L+LINE.k2*(o/l.L)**2-LINE.c*vn):0;
   if(l.T>LINE.parts){s.parted=[l.k,s.t];s.lines.splice(i,1);continue}
   const fa=l.T*na,fb=l.T*nb,fy=l.T*ey/d,h=l.p[1]-yc;P+=fa;X+=fb;Y+=fy;N+=fb*a-fa*b;K+=fy*a-fa*h;M+=fy*b-fb*h}
  // ---- wind, with gusts and shifts, stronger aloft. The gusts come to 9% of the wind (standard deviation), about what is usual over open water
  const g1=Math.sin(s.t*.19)*.5+Math.sin(s.t*.43+2)*.3+Math.sin(s.t*1.07+1)*.2;s.gust=g1;const V10=s.kn*KN*(1+.2*g1*s.gusty);s.twd=(s.from+s.gusty*(4*Math.sin(s.t*.051)+2.5*Math.sin(s.t*.13+1))+360)%360;s.tws=V10;
  const wd=(s.twd+180)*D2,wfx=-Math.sin(wd),wfz=Math.cos(wd),wF=wfx*-sn+wfz*cs,wP=wfx*cs+wfz*sn; // air moves this way: forward, to port
  {const a=wF*V10*1.02-ug,b=wP*V10*1.02-vg;s.aws=Math.hypot(a,b);s.awa=Math.atan2(b,-a)/D2;let up=0;for(const k in s.sails)up+=s.sails[k].set/6; // set sails hide about half of the spars
   const part=(A,f,z_,side,gr,c)=>{const q=.5*AIR*c*s.aws*gr*gr,h=(z_[0]-yc)*cp,Z=z_[1]-zc,fx=q*a*f,fp=q*b*A*side;X+=fx;P+=fp;K-=fp*h;N-=fp*Z};
   part(GEAR.side[0],GEAR.front[0],[GEAR.side[1],GEAR.side[2]],cp*cp*.8+.2,.82,.95);part(GEAR.rig[0],GEAR.rigFront[0],[GEAR.rig[1],GEAR.rig[2]],1,.98,1-.5*up)}
  // boat frame -> level frame that turns with the heading: [port, up, forward] from the center of gravity
  const L=p=>{const x=p[0],y=p[1],z=p[2],a=cp*x-sp*y,b=sp*x+cp*y;return[a,b*ct+z*st,z*ct-b*st]};
  const ab=Math.abs(s.awa),lee=s.awa<0?1:-1; // wind on port gives lee 1: sails go to starboard
  // ---- sails in each other's wind. Behind each sail lies a slower stream: as wide as the sail looks from the wind, softer at its edges the farther down it goes, and as slow as the sail's drag asks for
  // (momentum: what the sail holds back is missing behind it). A sail feels it at three heights. A lowered sail has no area and holds nothing back. Worked out 20 times a second; the size of it is an estimate
  if(!(s.tick=(s.tick||0)%6)){const w=nrm([wP*V10*1.05-vg,0,wF*V10*1.05-ug]),a=nrm(cr([0,1,0],w)),b=cr(w,a),Q=Object.values(s.sails),flat=p=>[dot(p,a),dot(p,b),dot(p,w)];
   for(const q of Q){const f=q.lead.length>1,h=f?1:q.set*(1-(q.cut||0)),c=f?Math.max(.06,q.set):1-(q.cut||0),fd=rot(q.foot,q.ax,q.b),at=(u,v)=>flat(L([0,1,2].map(i=>q.T[i]+q.ax[i]*(q.along*u*c+v*q.luff*h)+fd[i]*u*c*(1-v)-[0,yc,zc][i])));
    q.tri=[at(0,0),at(1,0),at(0,1)];q.feel=[[.5,.12,.44],[.5,.38,.34],[.5,.68,.22]].map(([u,v,m])=>[at(u,v),m]);q.mid=at(.33,.33)[2];q.shown=q.set*(q.area0||0)>1&&q.vv>.2}
   for(const q of Q){let air=0;for(const[p,m]of q.feel){let v=1;for(const o of Q){const d=p[2]-o.mid;if(o===q||!o.shown||d<.3)continue;const e=.35+.09*d,[A,B,C]=o.tri;let ar=(B[0]-A[0])*(C[1]-A[1])-(B[1]-A[1])*(C[0]-A[0]),g=Math.sign(ar)||1,per=0,cov=1;
      for(const[i,j]of[[A,B],[B,C],[C,A]]){const x=j[0]-i[0],y=j[1]-i[1],l=Math.hypot(x,y)||1;per+=l;cov*=cl_(.5+g*(x*(p[1]-i[1])-y*(p[0]-i[0]))/l/(2*e),0,1);if(!cov)break}
      if(cov){const D_=cl_((o.hold||0)/(Math.abs(ar)/2+e*per*.5),0,.75);v*=1-(1-Math.sqrt(1-D_))*cov*cl_(d/1.5,0,1)}}
     air+=m*v}q.air=(q.air??1)+(air-(q.air??1))*.12}}s.tick++;
  for(const k in s.sails){const q=s.sails[k];q.set+=cl_(+q.want-q.set,-dt/9,dt/12);q.cut=(q.cut||0)+cl_((q.k==='main'?[0,.17,.31][q.reef]:0)-(q.cut||0),-dt/14,dt/14);const cutv=q.cut;const h=q.set*(1-cutv),furl=q.lead.length>1;q.h=h;q.scale=furl?Math.max(.06,q.set):1;
   const area=furl?q.area0*q.set:q.area0*h*(1-cutv);let tq=0;const boomed=!furl,c0=q.c*(furl?q.scale:1-cutv);
   const fd=rot(q.foot,q.ax,q.b),ch=nrm(fd),n0=cr(q.ax,ch);let al=0,Fn=0;
   if(area>.5){const hf=furl?.36:.37,up=hf*q.luff*(furl?1:h),cc=c0*(1-hf)*.42,ce=[q.T[0]+q.ax[0]*(up+q.along*.6)+ch[0]*cc,q.T[1]+q.ax[1]*(up+q.along*.6)+ch[1]*cc-yc,q.T[2]+q.ax[2]*(up+q.along*.6)+ch[2]*cc-zc];
    const r=L(ce),c=L(ch),n=L(n0),hh=Math.max(2,s.hy+r[1]-.5),gr=Math.pow(hh/10,.11)*V10;
    const w=q.air??1,A=[w*(wP*gr-vg)+s.dphi*r[1]+s.r*r[2]-s.db0*0,-s.dphi*r[0]-s.dth*r[2]-s.dhy,w*(wF*gr-ug)-s.r*r[0]+s.dth*r[1]];
    let An=dot(A,n)-q.db*cc,Ac=dot(A,c);const v2=An*An+Ac*Ac,vv=Math.sqrt(v2)+1e-6;al=Math.atan2(Math.abs(An),Ac)/D2;const back=al>90,a=back?180-al:al,s0=Math.sign(An)||1;
    // running, the wind comes in over the leech and the sail stays full (Justine, 29 December 2026). lee: how far the wind has come round to the boom's own side. Past LEE its leech folds, the wind gets
    // behind it, and it goes across at once; q.over is the side it is leaving. A boom that is not far out holds less than that: six tenths of its own angle (an estimate)
    const lee=boomed?Math.atan2(-A[0]*Math.sign(ch[0]),A[2])/D2:0;const most=Math.min(LEE,Math.abs(q.b)/D2*.6);if(q.over&&(q.over!==s0||lee<most*.5||!back))q.over=0;else if(!q.over&&back&&lee>most&&lee<100)q.over=s0;q.lee=lee;let CL=lerp(a,LA,LC)*(back?-.7:1),CD=lerp(a,LA,LD)+CL*CL/(Math.PI*q.AR);
    const bl=k==='main'||k==='top_foresail'?1:1-.07*s.sails.main.h,qd=.5*AIR*v2*area*bl,sg=s0;q.hold=lerp(a,LA,LD)*area;
    const l=[(n[0]*Ac-c[0]*An)/vv*sg,(n[1]*Ac-c[1]*An)/vv*sg,(n[2]*Ac-c[2]*An)/vv*sg],f=[(c[0]*Ac+n[0]*An)/vv,(c[1]*Ac+n[1]*An)/vv,(c[2]*Ac+n[2]*An)/vv],F=[0,1,2].map(i=>qd*(CL*l[i]+CD*f[i]));
    P+=F[0];Y+=F[1]*.6;X+=F[2];K+=r[0]*F[1]*.6-r[1]*F[0];M+=r[2]*F[1]*.6-r[1]*F[2];N+=-F[0]*r[2]+F[2]*r[0];Fn=dot(F,n);/* only a push that would hold the boom out on the wind's side turns round. One that sends it home already stays as it is (until 31 December 2026 that was turned round too, and held booms up to windward on a broad reach) */const full=q.over&&Fn*q.b>0?-1:1;Fn*=full;q.F=len(F);q.vv=vv;
    tq+=Fn*c0*(1-hf)*(.36+.14*cl_((a-18)/40,0,1));q.drive=F[2];
    const fl=back?boomed?1:cl_(1.4*w-.15,.35,1):cl_((a-1.5)/6,0,1);q.fill+=(fl-q.fill)*Math.min(1,dt*7);if(!back||a>3||!q.way)q.way=sg*full;q.side+=(q.way-q.side)*Math.min(1,dt*(6+vv*.5));
    // flogging: slow, wide waves that come faster the harder it blows, as in a flag (.6 of the wind's speed over the chord), pulling the boom to and fro. The share of the wind's push (.35) is an estimate
    q.ph=((q.ph||0)+3.77*vv/(.63*q.c)*dt)%62831.853;if(q.fill<.98)tq+=(Math.sin(q.ph)+.5*Math.sin(q.ph*1.6+1))*.35*.5*AIR*v2*area*(1-q.fill)*c0*.3}
   else{q.F=0;q.fill=0;q.drive=0}q.al=al*Math.sign(q.side||1);
   const dn=-L(n0)[1];tq+=q.wt*G*dn*q.c*.5-q.db*(boomed?120:60);const I=q.I+(boomed?q.sway*q.set:q.area0*4);
   // sheets: they can only pull
   for(let i=0;i<q.lead.length;i++){const e=1e-3,d=dist(q,i,q.b),dd=(dist(q,i,q.b+e)-dist(q,i,q.b-e))/(2*e),o=d-q.len[i];let T=0;if(o>0)T=Math.max(0,(boomed?90e3:55e3)*o+Math.min(boomed?6e3:2.2e3,.5*I/(dd*dd*dt+1e-9))*dd*q.db);q.ten[i]+=(T/q.parts-q.ten[i])*Math.min(1,dt*20);q.slack=q.slack||[];q.slack[i]=Math.max(0,-o);tq-=T*dd}
   if(!q.set&&boomed)tq-=q.b*4e3;
   q.db+=tq/I*dt;const b0=q.b;q.b+=q.db*dt;const mx=q.max*D2;if(Math.abs(q.b)>mx){if(Math.abs(q.db)>1.2&&!q.fly)s.slam=Math.abs(q.db);q.b=Math.sign(q.b)*mx;q.db*=-.15}
   // for the sound: a boom that swings across, and the moment its sheet brings it up. v: how fast its end went, in m/s
   if(boomed){const v=Math.abs(q.db)*q.c;q.tip=v;if(b0*q.b<0&&v>.8&&q.set>.3){q.fly=v;s.booms.push({k,v})}else if(q.fly){q.fly=Math.max(q.fly,v);if(v<q.fly*.35){s.booms.push({k,v:q.fly,end:1});q.fly=0}}if(s.booms.length>12)s.booms.shift()}
   // the crew: trims for the wind the sail feels
   if(s.trim&&q.auto){q.ask=null;const ga=Math.atan2(-(wP*V10*1.08-vg),-(wF*V10*1.08-ug))/D2,side=ga>0?1:-1,wrong=Math.sign(q.b)===-side&&Math.abs(q.b)>.12;
     let tgt=cl_(Math.abs(ga)-(k==='main'?16:15)+Math.max(0,Math.abs(s.phi)/D2-17)*1.2,k==='main'?4:k==='outer_jib'||k==='jib'?11:7,q.max-3);
     // gybing: haul the booms in before the wind crosses the stern, then ease them out on the new side
     if(s.irons&&(k==='main'||k==='main_staysail'))tgt=s.kn>24||s.wear?72:48;else if(s.wear&&ab<140&&k!=='outer_jib'&&k!=='jib')tgt=72;
     // steering by hand, nobody knows what is coming: the crew hauls in only once the wind is clearly on the booms' own side
     const gy=ab>118&&(s.auto?wrong||ab>166&&Math.abs(wrap(s.want-s.psi))>6:wrong&&ab<180-CALL);if(gy)tgt=4;tgt*=D2;
     // tacking: hold the jib aback until the bow is well through the wind, then let it draw
     if(furl&&s.auto&&ab<30&&Math.abs(wrap(s.want-s.psi))>14){if(!q.held)q.held=q.ten[0]+q.len[1]>q.ten[1]+q.len[0]?1:2}else if(!s.auto||ab>=30)q.held=0;
     for(let i=0;i<q.lead.length;i++){let w=furl?((i===0)===(side<0)?dist(q,i,side*tgt):dist(q,i,side*tgt)+1.2):dist(q,i,tgt);if(furl&&q.held)w=q.len[i];const fast=gy?2.4:furl&&ab<60&&Math.abs(q.b/D2)<40?1.6:1;run(q,i,w,1.5*fast,2.6*fast,dt)}}
   // by hand: slack comes in quickly, a loaded sheet slowly
   else if(q.ask)for(let i=0;i<q.lead.length;i++)if(q.ask[i]!=null){run(q,i,q.ask[i],HAUL/(1+q.ten[i]/HALF)+1.6*Math.min(1,q.slack[i]||0),EASE,dt,1.1,4);if(Math.abs(q.ask[i]-q.len[i])<.004&&Math.abs(q.sv[i])<.02)q.ask[i]=null}
  }
  // shorten sail for the wind
  if(s.trim&&s.crewReef!==false&&s.mode==='sail'){const a=s.sails,K_=s.kn;a.main.reef=K_>26?2:K_>17.5?1:0;a.top_foresail.want=K_>17.5?0:1;a.outer_jib.want=K_>17.5?0:1;a.jib.want=K_>27?0:K_>22?.6:1;a.main_staysail.want=K_>38?0:1;a.main.want=K_>42?0:1;a.inner_staysail.want=1}
  // ---- crew at the wheel
  if(s.auto){if(s.hold==='wind')s.want=(s.twd-s.holdA+360)%360;let to=s.want;if(s.mode==='sail'&&s.throttle<.15){ // with the motor helping she can point where she likes
   const lo=s.kn>24?54:48,a=wrap(to-s.twd);if(Math.abs(a)<lo)to=s.twd+(a<0?-lo:lo);
   // lost steerage close to the wind: bear away and get moving before coming back up
   const tw=wrap(s.psi-s.twd);if(s.u<.9&&Math.abs(tw)<55&&s.r*tw>-.02)s.irons=1;if(s.u>(s.wear?1:2.1)||Math.abs(tw)>85)s.irons=0;
   // missed the tack in a strong wind: go round the other way instead, downwind and through a gybe
   const wa=Math.sign(wrap(s.want-s.twd));if(s.irons&&s.kn>15&&tw*wa<0)s.wear=1;if(s.wear&&(tw*wa>0||s.want!==s.wearTo&&s.wearTo!==undefined&&Math.sign(wrap(s.wearTo-s.twd))!==wa))s.wear=0;s.wearTo=s.want;
   if(s.wear&&!s.irons)to=s.psi+Math.sign(tw)*45;else if(s.irons)to=s.twd+(!s.wear&&Math.abs(wrap(to-s.psi))>70?Math.sign(wrap(to-s.twd)):Math.sign(tw))*88}else s.irons=s.wear=0;
   const e=wrap(to-s.psi),tk=s.mode==='sail'&&!s.wear&&Math.abs(e)>18&&ab<75&&wrap(to-s.twd)*wrap(s.psi-s.twd)<0,hard=tk||s.mode==='motor'?35:27,lim=s.wear?19:hard>30?35:Math.abs(e)>25?23:30; // tacking, the helm goes hard over: leeway and the swing of her stern take half of it away
   s.ie=cl_((s.ie||0)+e*dt*.06,-9,9);const c=cl_(cl_(e*1.25+s.ie-s.r/D2*3.4,-lim,lim)*cl_(5.5/Math.max(2,spd+.5),tk?1:.6,1.6),-hard,hard);s.wheel+=cl_(cl_(c*(s.u<-.15?-10:10),-350,350)-s.wheel,-170*dt,170*dt)}
  {const q=GEAR.rudderRate*(s.hand?5:1)*dt;s.rud+=cl_(s.wheel/10-s.rud,-q,q)} // s.hand: someone has the tiller
  // ---- the anchor, if it is down. It holds what it has dug in for, less when the chain pulls it upward, and drags when that is not enough
  if(s.anc){const k=s.anc,A=ANCHOR,a=A.roller[0],b=A.roller[2]-zc,h=A.roller[1]-yc,g=cl_(k.want-k.out,-A.in*dt*(k.T>A.pull?0:1),A.out*dt);k.out+=g;k.run=Math.abs(g)>1e-6?Math.sign(g):0;k.stuck=k.want<k.out-.01&&k.T>A.pull;
   const ex=k.x-s.x,ez=k.z-s.z,ea=cs*ex+sn*ez-a,eb=-sn*ex+cs*ez-b,D=Math.hypot(ea,eb)||1e-6,up=s.hy+h+b*st-a*sp-.5+s.tide-(s.floor?s.floor(k.x,k.z):-s.depth||-6);k.h=up;k.D=D;
   if(k.out<=.6&&k.want<=0)s.anc=null;else if(k.out<up){k.x-=(cs*ea-sn*eb)*Math.min(1,dt);k.z-=(sn*ea+cs*eb)*Math.min(1,dt);k.set=0;k.T=k.H=0;k.off=true;k.drag=0} // hanging from the bow
   else{k.off=false;const[H0,sl]=chain(D,up,k.out),va=(vg-s.r*b)*ea/D+(ug+s.r*a)*eb/D,H=H0>20?Math.max(0,H0-cl_(3e3*va,-H0*.6,H0*.6)):0,hold=(A.kg*6+A.hold*k.set)*cl_(1-sl/.28,.06,1);k.hold=hold;k.H=H;k.slope=sl;k.T=Math.hypot(H,A.w*up+H*sl);
    let v=H0>hold?Math.min(2.5,(H0-hold)/8e3+.02):0;k.drag+=(v-k.drag)*Math.min(1,dt*2);if(v){const m=v*dt;k.x-=(cs*ea-sn*eb)/D*m;k.z-=(sn*ea+cs*eb)/D*m;k.set=cl_(k.set+(sl<.14&&v<.7?m/A.dig:-m/A.dig),0,1)}
    if(H){const fa=H*ea/D,fb=H*eb/D;P+=fa;X+=fb;N+=fb*a-fa*b;K-=fa*h;M-=fb*h}const V=A.w*Math.min(k.out,up)+H*sl;Y-=V;M-=V*b;K-=V*a}}
  // ---- motion
  const u0=s.u;s.u+=(X/Mx-s.v*s.r*1.2)*dt;s.v+=(P/My+u0*s.r*(Mx/My))*dt;s.r+=N/Iz*dt;s.dhy+=Y/Mh*dt;const dp0=s.dphi;s.dphi+=K/Ix*dt;s.dth+=M/Iy*dt;
  s.hy+=s.dhy*dt;s.phi+=s.dphi*dt;s.th+=s.dth*dt;s.psi=(s.psi+s.r/D2*dt+360)%360;s.x+=(-sn*s.u+cs*s.v+cwx)*dt;s.z+=(cs*s.u+sn*s.v+cwz)*dt;s.leeway=spd>.4?Math.atan2(-s.v,s.u)/D2:0;s.vol=vol;s.X=X;s.K=K;
  if(!isFinite(s.phi+s.u+s.psi)){s.broken=true;reset()}
  // ---- canting helm: a pendulum under two pins, 65 kg of helm plus a person
  const I=128,mgl=1236,h=3.536-yc,a=s.phi+s.ha,ac=cl_((s.dphi-dp0)/dt,-6,6);let da=s.dphi+s.dha,tq=-mgl*Math.sin(a)+126*h*ac;
  if(s.helm==='locked')s.dha=-s.ha*3;else{if(s.helm==='free')tq-=12*s.dha;else if(s.helm==='damped')tq-=850*s.dha;else tq+=cl_(-3200*a-900*da,-250,250);da+=tq/I*dt;s.dha=da-s.dphi}
  s.ha+=s.dha*dt;const hl=s.helmLim||[-25*D2,25*D2];if(s.ha<hl[0]||s.ha>hl[1]){s.ha=cl_(s.ha,...hl);s.dha*=-.2}}
 const spdN=v=>9e3+260*v*v;
 function reset(){Object.assign(s,{phi:0,dphi:0,th:0,dth:0,hy:yc,dhy:0,u:1,v:0,r:0,ha:0,dha:0,wheel:0,rud:0,thr:0,throttle:0,bow:0,bt:0,anc:null,lines:[],parted:null,bump:0,hits:[],ug:0,vg:0});nx_=1e9}
 // one fender out or in. fend is the whole side: in when the last one is, and out again with the first
 s.hang=(k,i,on)=>{const H=s.hung[k];if(!s.fend[k])for(const q of H)q.on=false;H[i].on=on;s.fend[k]=H.some(q=>q.on)};
 s.hangAll=(k,on)=>{s.fend[k]=on;if(on&&!s.hung[k].some(q=>q.on))for(const q of s.hung[k])q.on=true};
 // tie up to whatever is close alongside: bow and stern lines and two springs. Where they lead from on deck is an estimate
 s.alongside=(reach=2.2,par0=.94)=>{if(!s.solids)return null;const cs=Math.cos(s.psi*D2),sn=Math.sin(s.psi*D2);let best=null;for(const q of s.solids(s.x,s.z,14)){if(q.r||!q.tie)continue;const dx=s.x-q.x,dz=s.z-q.z,l=dx*q.ux+dz*q.uz,n=-dx*q.uz+dz*q.ux,par=Math.abs(-sn*q.ux+cs*q.uz);if(par<par0||Math.abs(l)>q.l+6||q.l<4)continue;const gap=Math.abs(n)-q.w-2.73;if(gap<reach&&(!best||gap<best.gap))best={q,gap,g:Math.sign(n)}}return best};
 // one line, by its key in LINES. False when the dock is too far off or she is moving too fast to get it ashore
 s.put=k=>{const e=Math.hypot(s.ug,s.vg)>.8?null:s.spot(k);if(!e)return false;s.lines=s.lines.filter(v=>v.k!==k);s.lines.push(e);return true};
 // where that line would go, from deck to dock, or null
 s.spot=k=>{const b=s.alongside(5,.7);if(!b)return null;const{q,g}=b,cs=Math.cos(s.psi*D2),sn=Math.sin(s.psi*D2),f=Math.sign(-sn*q.ux+cs*q.uz),l0=(s.x-q.x)*q.ux+(s.z-q.z)*q.uz,nA=-q.uz*g,nB=q.ux*g,port=Math.sign(-(cs*nA+sn*nB))||1,[,a,y,z,o]=LINES[k];
  const l=cl_(l0+f*(z-zc+o),-q.l+.3,q.l-.3),n=(q.w-.25)*g,x=q.x+q.ux*l-q.uz*n,w=q.z+q.uz*l+q.ux*n,p=[port*a,y,z],e={k,p,q:[x,w,q.top,q.float],L:1,T:0};e.d=span(e);if(e.d>15)return null;e.L=Math.max(1.2,e.d+.08);return e};
 const span=l=>{const cs=Math.cos(s.psi*D2),sn=Math.sin(s.psi*D2),b=l.p[2]-zc;return Math.hypot(l.q[0]-s.x-cs*l.p[0]+sn*b,l.q[1]-s.z-sn*l.p[0]-cs*b,.5+l.q[2]-(l.q[3]?0:s.tide)-(s.hy+l.p[1]-yc))};
 s.tie=()=>{if(!s.alongside()||Math.hypot(s.ug,s.vg)>.5)return false;s.lines=[];for(const k in LINES)s.put(k);return s.lines.length>0};
 // haul in (d<0) or ease (d>0), meters. A person on a winch gets no more in once the pull is past 600 kg
 s.adjust=(k,d)=>{const l=s.lines.find(v=>v.k===k);if(l&&(d>0||l.T<6e3))l.L=cl_((d<0?Math.min(l.L,l.d+.02):l.L)+d,1,30)};
 // the same by hand, by as much as the hand moves: slack comes in three times as fast, and the harder she pulls the less comes in
 s.work=(l,d)=>{if(d<0)d*=l.L-l.d>.1?3:cl_(1.25-l.T/5200,0,1);l.L=cl_(l.L+d,1,30)};
 // when the tide setting changes, someone tends the lines
 s.tend=()=>{for(const l of s.lines)l.L=(l.d=span(l))+.08};
 // let go the anchor from the roller: chain runs out until the anchor lies on the bottom, and no more until somebody says so. veer: more or less chain, in meters
 s.drop=()=>{if(s.anc)return;const cs=Math.cos(s.psi*D2),sn=Math.sin(s.psi*D2),a=ANCHOR.roller[0],b=ANCHOR.roller[2]-zc,x=s.x+cs*a-sn*b,z=s.z+sn*a+cs*b;s.anc={x,z,out:.7,want:0,set:0,T:0,H:0,h:0,D:0,drag:0,off:true,run:0};s.anc.want=Math.ceil(s.tide-(s.floor?s.floor(x,z):-6)+3.6)};
 s.veer=d=>{if(s.anc)s.anc.want=cl_(Math.round(s.anc.want+d),0,ANCHOR.chain)};
 s.db0=0;s.step=step;s.reset=reset;s.yc=yc;s.zc=zc;s.Zm=Zm;
 s.run=T=>{for(let i=0;i<T*120;i++)step(1/120)};
 return s}
export{D2,KN,wrap,cl_ as clampN};
