// Seafolk sailing physics. No graphics in here, so it can be checked on its own.
// Boat axes: x to port, y up, z forward, meters. World: x west, y up, z north. Heading psi clockwise from north; roll phi + to starboard; pitch th + bow up.
const G=9.81,RHO=1025,AIR=1.22,D2=Math.PI/180,KN=.5144;
const cl_=(x,a,b)=>x<a?a:x>b?b:x,lerp=(x,X,Y)=>{let i=0;if(x<=X[0])return Y[0];while(i<X.length-1&&x>X[i+1])i++;if(i>=X.length-1)return Y[X.length-1];const t=(x-X[i])/(X[i+1]-X[i]);return Y[i]+(Y[i+1]-Y[i])*t},wrap=a=>((a+540)%360+360)%360-180;
const LA=[0,3,8,13,18,24,32,45,60,75,90],LC=[0,.32,.86,1.28,1.5,1.42,1.22,1.0,.68,.34,0],LD=[.035,.025,.022,.03,.06,.18,.42,.80,1.06,1.24,1.32];
const RK=[0,1,2,3,4,5,6,7,8,9,10,12],RN=[0,95,320,690,1180,1830,2750,3950,6900,13500,25500,70000]; // hull resistance, N, calm water
export function makeSim(D){
 const S=D.stations,dz=D.dz,[,yc,zc]=D.cg,m=D.mass;
 const Mx=m*1.06,My=m*2.4,Mh=m+45e3,Ix=235e3,Iy=1.35e6,Iz=1.35e6;
 // sections: port side bottom to top, then starboard top to bottom
 const sec=S.map(s=>{const p=s.p,n=p.length,x=new Float64Array(2*n),y=new Float64Array(2*n);p.forEach(([a,b],i)=>{x[i]=a;y[i]=b;x[2*n-1-i]=-a;y[2*n-1-i]=b});return{z:s.z-zc,x,y,low:p[0][1]-yc,n:2*n}});
 const Zm=sec.reduce((a,q)=>a+q.z*Math.max(0,.5-yc-q.low),0)/sec.reduce((a,q)=>a+Math.max(0,.5-yc-q.low),0);
 const s={mode:'sail',sea:'bay',kn:14,from:225,gusty:1,psi:300,phi:0,dphi:0,th:0,dth:0,hy:yc,dhy:0,u:2,v:0,r:0,x:0,z:0,t:0,rud:0,wheel:0,auto:true,want:300,trim:true,throttle:0,aws:0,awa:0,tws:0,twd:225,helm:'level',ha:0,dha:0,leeway:0,Hs:0,slam:0,power:0,gust:0,floor:null,tide:0,ground:0,depth:99,sails:{},dbg:{}};
 // ---- sails
 const V=(a,b)=>[b[0]-a[0],b[1]-a[1],b[2]-a[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(...a),nrm=a=>{const l=len(a);return[a[0]/l,a[1]/l,a[2]/l]};
 const rot=(p,k,a)=>{const c=Math.cos(a),q=Math.sin(a),x=cr(k,p),d=dot(k,p)*(1-c);return[p[0]*c+x[0]*q+k[0]*d,p[1]*c+x[1]*q+k[1]*d,p[2]*c+x[2]*q+k[2]*d]};
 const JL=D.leads.outer_jib_lead,TL=D.leads.top_foresail_lead,W=D.winches;
 // sheet points on deck for the three booms are placeholders until the deck gear is designed
 const RIG={main:{I:2600,wt:95,at:.90,lead:[[0,2.62,-6.85]],max:72,roach:1.13,parts:4,winch:[W.winch3]},
  main_staysail:{I:1100,wt:55,at:.92,lead:[[0,3.72,-1.15]],max:78,roach:1,parts:3,winch:[W.winch7]},
  inner_staysail:{I:800,wt:50,at:.93,lead:[[0,2.86,4.35]],max:78,roach:1,parts:3,winch:[W.winch8]},
  top_foresail:{I:170,wt:8,at:1,lead:[TL,[-TL[0],TL[1],TL[2]]],max:65,roach:1,parts:1,winch:[W.winch2,W.winch5]},
  outer_jib:{I:420,wt:20,at:1,lead:[JL,[-JL[0],JL[1],JL[2]]],max:75,roach:1,parts:1,winch:[W.winch1,W.winch6]}};
 for(const k in RIG){const g=RIG[k],q=D.sails[k],T=[0,...q.tack],H=[0,...q.head],C=[0,...q.clew],ax=nrm(V(T,H)),luff=len(V(T,H)),tc=V(T,C),along=dot(tc,ax),foot=[tc[0]-ax[0]*along,tc[1]-ax[1]*along,tc[2]-ax[2]*along],c=len(foot),area=luff*c/2*g.roach;
  s.sails[k]={k,name:q.name,T,H,C,ax,luff,along,foot,c,area0:area,AR:luff*luff/area*1.05,...g,set:1,want:1,reef:0,b:.2,db:0,len:g.lead.map(()=>9),ten:g.lead.map(()=>0),ease:.0,al:0,fill:0,side:1,F:0,vv:0,drive:0,h:0,cut:0,slack:g.lead.map(()=>0),auto:true};}
 const attach=(q,b)=>{const p=[q.foot[0]*q.at*q.scale,0,0];const a=rot([q.foot[0]*q.at*q.scale,q.foot[1]*q.at*q.scale,q.foot[2]*q.at*q.scale],q.ax,b),t=q.along*q.at;return[q.T[0]+a[0]+q.ax[0]*t,q.T[1]+a[1]+q.ax[1]*t,q.T[2]+a[2]+q.ax[2]*t]};
 const dist=(q,i,b)=>{const p=attach(q,b),l=q.lead[i];return Math.hypot(p[0]-l[0],p[1]-l[1],p[2]-l[2])};
 s.attach=attach;s.dist=dist;for(const q of Object.values(s.sails)){q.scale=1;q.len=q.lead.map((_,i)=>dist(q,i,.25)+(i?3:0))}
 // ---- sea
 const SEAS={bay:[21,15,11,8.2,6.1,4.4,3.1,2.1],ocean:[125,84,57,38,25,16,9,4.2]},DR=[-9,14,-22,28,-34,40,-12,8];
 const wv=[0,1,2,3,4,5,6,7].map(i=>({L:SEAS.bay[i],ph:i*2.4,a:0,k:0,w:0,kx:0,kz:0}));s.waves=wv;let seaNow='bay',fade=1;
 function sea(dt){if(s.sea!==seaNow){fade-=dt/3;if(fade<=0){seaNow=s.sea;fade=0}}else fade=Math.min(1,fade+dt/3);
  const U=Math.max(1.5,s.kn*KN),F=seaNow==='bay'?9e3:6e5,gf=G*F/U/U,Hs=Math.min(.0016*Math.sqrt(gf),.243)*U*U/G,Tp=Math.min(.286*Math.cbrt(gf),7.7)*U/G,fp=1/Tp;s.Hs+=(Hs-s.Hs)*Math.min(1,dt/6);let e=0;
  const f=SEAS[seaNow].map(L=>Math.sqrt(G/(2*Math.PI*L))),E=f.map((q,i)=>{const lo=i?Math.sqrt(q*f[i-1]):q*.85,hi=i<7?Math.sqrt(q*f[i+1]):q*1.25,x=Math.pow(q,-5)*Math.exp(-1.25*Math.pow(q/fp,-4))*Math.pow(3.3,Math.exp(-((q/fp-1)**2)/.0128))*(hi-lo);e+=x;return x});
  const to=(s.from+180)*D2;wv.forEach((w,i)=>{w.L=SEAS[seaNow][i];w.k=2*Math.PI/w.L;w.w=Math.sqrt(G*w.k);w.a=Math.sqrt(2*(s.Hs/4)**2*E[i]/(e||1))*fade;const q=to+DR[i]*D2;w.kx=-Math.sin(q)*w.k;w.kz=Math.cos(q)*w.k;w.ph=(w.ph-w.w*dt)%(2*Math.PI);w.p=(w.ph+w.kx*s.x+w.kz*s.z)%(2*Math.PI);w.d=Math.exp(-w.k*.65)})}
 s.height=(x,z)=>{let y=0;for(const w of wv)y+=w.a*Math.sin(w.kx*x+w.kz*z+w.p);return y+.5};
 // points that can touch the bottom: the keel, and the turn of the bilge on each side, at every other section
 const FEET=[];sec.forEach((q,i)=>{if(i%2||q.low>-.6-yc+.5)return;let b=0;for(let j=1;j<q.n/2;j++)if(q.x[j]-q.y[j]>q.x[b]-q.y[b])b=j;FEET.push([0,q.low,q.z],[q.x[b],q.y[b]-yc,q.z],[-q.x[b],q.y[b]-yc,q.z])});
 const bh=new Float64Array(80),bX=new Float64Array(80),bY=new Float64Array(80);
 function step(dt){
  s.t+=dt;sea(dt);const cs=Math.cos(s.psi*D2),sn=Math.sin(s.psi*D2),cp=Math.cos(s.phi),sp=Math.sin(s.phi),ct=Math.cos(s.th),st=Math.sin(s.th);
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
   if(dep>.02){const ym=(e0+lowY)/2-s.hy,yk=lowY+.35*dep-s.hy,v=s.v-s.r*Zh-s.dphi*ym-ov*.8,w=1+.72*(q.z-Zm)/9.3,dA=dep*dz*cl_(cp*cp+.15,0,1),f=-.5*RHO*dA*(.95*Math.abs(v)*v+.62*Math.max(s.u,0)*v*w);P+=f;N-=f*Zh;K-=f*yk;s.dbg.side=(s.dbg.side||0)}
  }
  K-=s.dphi*(16e3+26e3*Math.abs(s.dphi)+7e3*Math.abs(s.u));
  // ---- keel induced drag and hull resistance
  const spd=Math.hypot(s.u,s.v),lat=.5*RHO*29.5*.62*s.u*s.v;X-=Math.sign(s.u)*(lerp(Math.abs(s.u)/KN,RK,RN)*(1+.9*s.Hs*s.Hs*(seaNow==='bay'?1:.25))*(1+.9*sp*sp)+(spd>.3?lat*lat/(.5*RHO*spd*spd*25+500):0));
  // ---- propeller and rudder
  let wash=0;if(s.throttle){const Pw=30e3*Math.abs(s.throttle),T=Math.min(7800*Math.abs(s.throttle),.5*Pw/Math.max(.4,Math.abs(s.u)))*Math.sign(s.throttle)*(s.throttle<0?.6:1);X+=T;s.power=Pw/1000;if(T>0)wash=T/(RHO*.35)}else s.power=0;
  {const Zr=-8.7-zc,ur=.92*s.u,vr=(s.v-s.r*Zr)*.75,q=ur*Math.abs(ur)+wash*.7,ga=Math.atan2(vr,Math.max(.25,Math.abs(ur)+Math.sqrt(wash)*.4)),al=(s.rud*D2*(ur<-.1?-1:1)-ga),aa=Math.abs(al)/D2,c=(aa<24?2.55*aa*D2:lerp(aa,[24,34,60,90],[1.07,.92,.85,0]))*Math.sign(al),f=.5*RHO*1.75*Math.abs(q)*c,dr=.5*RHO*1.75*Math.abs(q)*(.012+c*c/6.5+Math.max(0,Math.sin(al))*Math.abs(Math.sin(al))*(aa>24?.9:0));P+=f;N-=f*Zr;K-=f*(-.45-s.hy);X-=dr*Math.sign(s.u||1);s.dbg.rud=f}
  // ---- the bottom, when there is a map. A soft bottom: it gives under her weight and drags on her. Stiffness and friction are estimates
  s.ground=0;if(s.floor){const lvl=.5-s.tide,at=(a,b)=>s.floor(s.x+cs*a-sn*b,s.z+sn*a+cs*b);s.depth=s.tide-at(0,0);
   for(const[x,y,z]of FEET){const a=cp*x-sp*y,b=sp*x+cp*y,yy=b*ct+z*st,zz=z*ct-b*st;if(s.hy+yy>lvl+12)continue;const f0=at(a,zz),pen=lvl+f0-s.hy-yy;if(pen<=0)continue;
    const vy=s.dhy+zz*s.dth+a*s.dphi,F=cl_(1.2e5*pen-4e4*vy,0,3e5),vx=s.v-s.r*zz-s.dphi*yy,vz=s.u+s.r*a+s.dth*yy,q=.45*F/(Math.hypot(vx,vz)+.15);
    const gx=cl_((at(a+2,zz)-at(a-2,zz))/4,-.6,.6),gz=cl_((at(a,zz+2)-at(a,zz-2))/4,-.6,.6),fx=-q*vx-gx*F,fz=-q*vz-gz*F;
    Y+=F;P+=fx;X+=fz;K+=F*a-fx*yy;M+=F*zz-fz*yy;N+=fz*a-fx*zz;s.ground+=F/(m*G)}}
  // ---- wind, with gusts and shifts, stronger aloft
  const g1=Math.sin(s.t*.19)*.5+Math.sin(s.t*.43+2)*.3+Math.sin(s.t*1.07+1)*.2;s.gust=g1;const V10=s.kn*KN*(1+.13*g1*s.gusty);s.twd=(s.from+s.gusty*(4*Math.sin(s.t*.051)+2.5*Math.sin(s.t*.13+1))+360)%360;s.tws=V10;
  const wd=(s.twd+180)*D2,wfx=-Math.sin(wd),wfz=Math.cos(wd),wF=wfx*-sn+wfz*cs,wP=wfx*cs+wfz*sn; // air moves this way: forward, to port
  {const a=wF*V10*1.02-s.u,b=wP*V10*1.02-s.v;s.aws=Math.hypot(a,b);s.awa=Math.atan2(b,-a)/D2;const h=3.2*cp,q=.5*AIR*.8*s.aws;X+=q*a*15;P+=q*b*52*(cp*cp*.8+.2);K-=q*b*52*h;N-=q*b*52*-.3}
  // boat frame -> level frame that turns with the heading: [port, up, forward] from the center of gravity
  const L=p=>{const x=p[0],y=p[1],z=p[2],a=cp*x-sp*y,b=sp*x+cp*y;return[a,b*ct+z*st,z*ct-b*st]};
  const ab=Math.abs(s.awa),lee=s.awa<0?1:-1; // wind on port gives lee 1: sails go to starboard
  for(const k in s.sails){const q=s.sails[k];q.set+=cl_(+q.want-q.set,-dt/9,dt/12);q.cut=(q.cut||0)+cl_((q.k==='main'?[0,.17,.31][q.reef]:0)-(q.cut||0),-dt/14,dt/14);const cutv=q.cut;const h=q.set*(1-cutv),furl=q.lead.length>1;q.h=h;q.scale=furl?Math.max(.06,q.set):1;
   const area=furl?q.area0*q.set:q.area0*h*h;let tq=0;const boomed=!furl,c0=q.c*(furl?q.scale:h);
   const fd=rot(q.foot,q.ax,q.b),ch=nrm(fd),n0=cr(q.ax,ch);let al=0,Fn=0;
   if(area>.5){const hf=furl?.36:.37,up=hf*q.luff*(furl?1:h),cc=c0*(1-hf)*.42,ce=[q.T[0]+q.ax[0]*(up+q.along*.6)+ch[0]*cc,q.T[1]+q.ax[1]*(up+q.along*.6)+ch[1]*cc-yc,q.T[2]+q.ax[2]*(up+q.along*.6)+ch[2]*cc-zc];
    const r=L(ce),c=L(ch),n=L(n0),hh=Math.max(2,s.hy+r[1]-.5),gr=Math.pow(hh/10,.11)*V10;
    const A=[wP*gr-s.v+s.dphi*r[1]+s.r*r[2]-s.db0*0,-s.dphi*r[0]-s.dth*r[2]-s.dhy,wF*gr-s.u-s.r*r[0]+s.dth*r[1]];
    let An=dot(A,n)-q.db*cc,Ac=dot(A,c);const v2=An*An+Ac*Ac,vv=Math.sqrt(v2)+1e-6;al=Math.atan2(Math.abs(An),Ac)/D2;const back=al>90,a=back?180-al:al;let CL=lerp(a,LA,LC)*(back?-.7:1),CD=lerp(a,LA,LD)+CL*CL/(Math.PI*q.AR);
    let bl=1;if(k!=='main')bl=1-.55*cl_((ab-125)/40,0,1);if(k==='outer_jib'||k==='inner_staysail'||k==='main_staysail')bl*=.93;const qd=.5*AIR*v2*area*bl,sg=Math.sign(An)||1;
    const l=[(n[0]*Ac-c[0]*An)/vv*sg,(n[1]*Ac-c[1]*An)/vv*sg,(n[2]*Ac-c[2]*An)/vv*sg],f=[(c[0]*Ac+n[0]*An)/vv,(c[1]*Ac+n[1]*An)/vv,(c[2]*Ac+n[2]*An)/vv],F=[0,1,2].map(i=>qd*(CL*l[i]+CD*f[i]));
    P+=F[0];Y+=F[1]*.6;X+=F[2];K+=r[0]*F[1]*.6-r[1]*F[0];M+=r[2]*F[1]*.6-r[1]*F[2];N+=-F[0]*r[2]+F[2]*r[0];Fn=dot(F,n);q.F=len(F);q.vv=vv;
    tq+=Fn*c0*(1-hf)*(.36+.14*cl_((a-18)/40,0,1));q.drive=F[2];
    const fl=cl_((a-1.5)/6,0,1)*(back?0:1);q.fill+=(fl-q.fill)*Math.min(1,dt*7);q.side+=(sg-q.side)*Math.min(1,dt*(6+vv*.5));if(q.fill<.5)tq+=Math.sin(s.t*17+k.length)*.10*.5*AIR*v2*area*(1-q.fill)*c0*.3}
   else{q.F=0;q.fill=0;q.drive=0}q.al=al*Math.sign(q.side||1);
   const dn=-L(n0)[1];tq+=q.wt*G*dn*q.c*.5-q.db*(boomed?420:60);
   // sheets: they can only pull
   for(let i=0;i<q.lead.length;i++){const e=1e-3,d=dist(q,i,q.b),dd=(dist(q,i,q.b+e)-dist(q,i,q.b-e))/(2*e),o=d-q.len[i];let T=0;if(o>0)T=Math.max(0,(boomed?90e3:55e3)*o+(boomed?6e3:2.2e3)*dd*q.db);q.ten[i]+=(T/q.parts-q.ten[i])*Math.min(1,dt*20);q.slack=q.slack||[];q.slack[i]=Math.max(0,-o);tq-=T*dd}
   if(!q.set&&boomed)tq-=q.b*4e3;
   q.db+=tq/(q.I+(boomed?0:q.area0*4))*dt;q.b+=q.db*dt;const mx=q.max*D2;if(Math.abs(q.b)>mx){if(Math.abs(q.db)>1.2)s.slam=Math.abs(q.db);q.b=Math.sign(q.b)*mx;q.db*=-.15}
   // the crew: trims for the wind the sail feels
   if(s.trim&&q.auto){const ga=Math.atan2(-(wP*V10*1.08-s.v),-(wF*V10*1.08-s.u))/D2,side=ga>0?1:-1,wrong=Math.sign(q.b)===-side&&Math.abs(q.b)>.12;
     let tgt=cl_(Math.abs(ga)-(k==='main'?16:15)+Math.max(0,Math.abs(s.phi)/D2-17)*1.2,k==='main'?4:k==='outer_jib'?11:7,q.max-3);
     // gybing: haul the booms in before the wind crosses the stern, then ease them out on the new side
     if(s.irons&&(k==='main'||k==='main_staysail'))tgt=s.kn>24?70:48;
     const gy=ab>118&&(wrong||(ab>166&&Math.abs(wrap(s.want-s.psi))>6));if(gy)tgt=4;tgt*=D2;
     // tacking: hold the jib aback until the bow is well through the wind, then let it draw
     if(furl&&s.auto&&ab<30&&Math.abs(wrap(s.want-s.psi))>14){if(!q.held)q.held=q.ten[0]+q.len[1]>q.ten[1]+q.len[0]?1:2}else if(!s.auto||ab>=30)q.held=0;
     for(let i=0;i<q.lead.length;i++){let w=furl?((i===0)===(side<0)?dist(q,i,side*tgt):dist(q,i,side*tgt)+1.2):dist(q,i,tgt);if(furl&&q.held)w=q.len[i];const fast=gy?2.4:furl&&ab<60&&Math.abs(q.b/D2)<40?1.6:1;q.len[i]+=cl_(w-q.len[i],-1.5*fast*dt,2.6*fast*dt)}}}
  // shorten sail for the wind
  if(s.trim&&s.crewReef!==false&&s.mode==='sail'){const a=s.sails,K_=s.kn;a.main.reef=K_>26?2:K_>17.5?1:0;a.top_foresail.want=K_>17.5?0:1;a.outer_jib.want=K_>27?0:K_>17.5?.6:1;a.main_staysail.want=K_>38?0:1;a.main.want=K_>42?0:1;a.inner_staysail.want=1}
  // ---- crew at the wheel
  if(s.auto){if(s.hold==='wind')s.want=(s.twd-s.holdA+360)%360;let to=s.want;if(s.mode==='sail'){const lo=s.kn>24?54:48,a=wrap(to-s.twd);if(Math.abs(a)<lo)to=s.twd+(a<0?-lo:lo);
   // lost steerage close to the wind: bear away and get moving before coming back up
   const tw=wrap(s.psi-s.twd);if(s.u<.9&&Math.abs(tw)<55&&s.r*tw>-.02)s.irons=1;if(s.u>2.1||Math.abs(tw)>85)s.irons=0;if(s.irons)to=s.twd+(Math.abs(wrap(to-s.psi))>70?Math.sign(wrap(to-s.twd)):Math.sign(tw))*88}else s.irons=0;
   const e=wrap(to-s.psi),lim=Math.abs(e)>25?23:30;s.ie=cl_((s.ie||0)+e*dt*.06,-9,9);const c=cl_(cl_(e*1.25+s.ie-s.r/D2*3.4,-lim,lim)*cl_(5.5/Math.max(2,spd+.5),.6,1.6),-27,27);s.wheel+=cl_(cl_(c*(s.u<-.15?-10:10),-350,350)-s.wheel,-170*dt,170*dt)}
  s.rud+=cl_(s.wheel/10-s.rud,-24*dt,24*dt);
  if(s.mode==='anchor'){const e=wrap(s.twd+9*Math.sin(s.t*.07)-s.psi)*D2;N+=e*spdN(V10)-s.r*2.2e6;X-=s.u*9e3;P-=s.v*2.4e4}
  // ---- motion
  const u0=s.u;s.u+=(X/Mx-s.v*s.r*1.2)*dt;s.v+=(P/My+u0*s.r*(Mx/My))*dt;s.r+=N/Iz*dt;s.dhy+=Y/Mh*dt;const dp0=s.dphi;s.dphi+=K/Ix*dt;s.dth+=M/Iy*dt;
  s.hy+=s.dhy*dt;s.phi+=s.dphi*dt;s.th+=s.dth*dt;s.psi=(s.psi+s.r/D2*dt+360)%360;s.x+=(-sn*s.u+cs*s.v)*dt;s.z+=(cs*s.u+sn*s.v)*dt;s.leeway=spd>.4?Math.atan2(-s.v,s.u)/D2:0;s.vol=vol;s.X=X;s.K=K;
  if(!isFinite(s.phi+s.u+s.psi)){s.broken=true;reset()}
  // ---- canting helm: a pendulum under two pins, 65 kg of helm plus a person
  const I=128,mgl=1236,h=3.536-yc,a=s.phi+s.ha,ac=cl_((s.dphi-dp0)/dt,-6,6);let da=s.dphi+s.dha,tq=-mgl*Math.sin(a)+126*h*ac;
  if(s.helm==='locked')s.dha=-s.ha*3;else{if(s.helm==='free')tq-=12*s.dha;else if(s.helm==='damped')tq-=850*s.dha;else tq+=cl_(-3200*a-900*da,-250,250);da+=tq/I*dt;s.dha=da-s.dphi}
  s.ha+=s.dha*dt;const hl=s.helmLim||[-25*D2,25*D2];if(s.ha<hl[0]||s.ha>hl[1]){s.ha=cl_(s.ha,...hl);s.dha*=-.2}}
 const spdN=v=>9e3+260*v*v;
 function reset(){Object.assign(s,{phi:0,dphi:0,th:0,dth:0,hy:yc,dhy:0,u:1,v:0,r:0,ha:0,dha:0,wheel:0,rud:0})}
 s.db0=0;s.step=step;s.reset=reset;s.yc=yc;s.zc=zc;s.Zm=Zm;
 s.run=T=>{for(let i=0;i<T*120;i++)step(1/120)};
 return s}
export{D2,KN,wrap,cl_ as clampN};
