// What you hear. Everything is made here, there are no recordings. Under sail it is quiet: the wind in soft puffs, a sail that luffs,
// a block or a line knocking now and then, and seldom a splash. The motor is electric, so under power it is the wash of the propeller that is heard.
// Levels are judged from the sums and not by ear: LOUD is the place to change them.
export const LOUD={wind:.45,luff:.42,wash:.42,thruster:.55,knock:.10,splash:.10,moan:.34,bump:.8,gull:.05,pole:.022};
const cl=(x,a,b)=>x<a?a:x>b?b:x;
export function makeSound(A,out=A.destination){
 const rate=A.sampleRate,buf=(sec,f)=>{const b=A.createBuffer(1,Math.round(rate*sec),rate),d=b.getChannelData(0);f(d);return b};
 // a loop of noise with no click where it joins
 const white=buf(5,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=4000,e=d.length-n;for(let i=0;i<n;i++){const k=i/n;d[e+i]=d[e+i]*Math.sqrt(1-k)+d[i]*Math.sqrt(k)}});
 const master=A.createGain(),deck=A.createBiquadFilter();master.gain.value=.9;deck.type='lowpass';deck.frequency.value=9000;deck.connect(master).connect(out);
 const src=(b=white,loop=true,at=0)=>{const n=A.createBufferSource();n.buffer=b;n.loop=loop;if(loop){n.loopStart=4000/rate;n.start(at,1+Math.random()*3)}return n},filt=(t,f,Q=.7)=>{const n=A.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=Q;return n},gain=v=>{const n=A.createGain();n.gain.value=v;return n},chain=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]},to=(p,v,k)=>p.setTargetAtTime(v,A.currentTime,k);
 // wind: a low rumble of air past the ears, no hiss
 const wind={lo:filt('lowpass',200,.3),g:gain(0)};chain(src(),filt('highpass',45),wind.lo,filt('lowpass',900,.3),wind.g,deck);
 // cloth: a soft flutter
 const luff={f:filt('bandpass',190,.8),g:gain(0)};chain(src(),luff.f,luff.g,deck);
 // the wash of the propeller: deep, uneven, comes up astern
 const wash={f:filt('lowpass',260,.5),g:gain(0)};chain(src(),filt('highpass',35),wash.f,wash.g,deck);const boil={f:filt('bandpass',620,.6),g:gain(0)};chain(src(),boil.f,boil.g,deck);
 const thr={f:filt('bandpass',310,3),g:gain(0)};chain(src(),thr.f,thr.g,deck);
 const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(1e-4,t+a+d)},pan=x=>{const n=A.createStereoPanner?A.createStereoPanner():gain(1);if(n.pan)n.pan.value=x;return n};
 const api={on:true,master,
  // a few notes, for the gates
  notes(L){L.forEach((f,i)=>{const t=A.currentTime+i*.11,o=A.createOscillator(),g=gain(0);o.type='triangle';o.frequency.value=f;env(g,t,.015,.16,.7);chain(o,g,master);o.start(t);o.stop(t+.8)})},
  // a line or a block against a wooden spar: a dull tap, mostly noise, so that it has no note
  knock(v=1){const t=A.currentTime,p=pan(Math.random()*1.2-.6);p.connect(deck);for(const[f,q,a,d]of[[300+Math.random()*160,2.2,2.6,.05],[900+Math.random()*500,1.6,1.1,.022]]){const n=src(white,false),g=gain(0);env(g,t,.0015,LOUD.knock*v*a,d);chain(n,filt('bandpass',f,q),g,p);n.start(t,Math.random()*3,.25)}},
  splash(v=1){const t=A.currentTime,n=src(white,false),f=filt('bandpass',900,.6),g=gain(0),p=pan(Math.random()*1.4-.7),d=.25+Math.random()*.35;f.frequency.setValueAtTime(700+Math.random()*500,t);f.frequency.exponentialRampToValueAtTime(380,t+d);env(g,t,.05,LOUD.splash*v,d);chain(n,f,g,p,deck);n.start(t,Math.random()*3,d+.3)},
  // bubbles under the hull
  gurgle(v=1){let t=A.currentTime;const p=pan(Math.random()-.5);p.connect(deck);for(let i=0,n=3+Math.random()*6|0;i<n;i++){const o=A.createOscillator(),g=gain(0),f=240+Math.random()*420,d=.04+Math.random()*.06;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.6,t+d);env(g,t,.008,LOUD.splash*.55*v*(.4+Math.random()*.6),d);chain(o,g,p);o.start(t);o.stop(t+d+.1);t+=.05+Math.random()*.14}},
  // a herring gull a long way off: a few long calls, then shorter ones that hurry and fall
  gull(v=1){let t=A.currentTime+.05;const p=pan(Math.random()*1.8-.9),far=filt('lowpass',2600),n=Math.random()<.55?1+(Math.random()*2|0):4+(Math.random()*5|0),k=.9+Math.random()*.25;chain(far,p,deck);for(let i=0;i<n;i++){const long=n>3&&i<2||n<=3,d=long?.42+Math.random()*.2:.17+Math.random()*.06,f=(long?1050:1180-i*22)*k;
   for(const[m,a]of[[1,1],[2,.55],[3,.3]]){const o=A.createOscillator(),g=gain(0);o.type=m===1?'triangle':'sine';o.frequency.setValueAtTime(f*m*.72,t);o.frequency.linearRampToValueAtTime(f*m*1.12,t+d*.28);o.frequency.linearRampToValueAtTime(f*m,t+d*.55);o.frequency.exponentialRampToValueAtTime(f*m*.66,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(LOUD.gull*v*a*(1-.06*i),t+d*.2);g.gain.setValueAtTime(LOUD.gull*v*a*(1-.06*i),t+d*.55);g.gain.linearRampToValueAtTime(0,t+d);chain(o,g,far);o.start(t);o.stop(t+d+.02)}t+=d+(long?.12:.05)+Math.random()*.05}},
  // a halyard against a hollow metal pole across the harbor, in an uneven run
  pole(v=1){let t=A.currentTime+.02;const p=pan(Math.random()*1.8-.9),far=filt('lowpass',4200),f=1250+Math.random()*900;chain(far,p,deck);for(let i=0,n=2+Math.random()*5|0;i<n;i++){const w=.5+Math.random()*.5;for(const[m,a,d]of[[1,1,.5],[2.74,.5,.28],[5.2,.2,.12]]){const o=A.createOscillator(),g=gain(0);o.frequency.value=f*m;env(g,t,.002,LOUD.pole*v*w*a,d);chain(o,g,far);o.start(t);o.stop(t+d+.1)}t+=.16+Math.random()*.75}},
  // a rope under load slips and sticks on its cleat: a low, rough note that slides as the pull changes. f: how hard, 0 to 1
  moan(f=.5,up=1){const t=A.currentTime,d=.7+Math.random()*1.6,o=A.createOscillator(),b=A.createOscillator(),r=src(),rg=gain(13+16*f),am=gain(.55),j=src(),g=gain(0),s=gain(.0),h=72+70*f+Math.random()*26;o.type=b.type='sawtooth';
   for(const[q,m]of[[o,1],[b,1.012]]){q.frequency.setValueAtTime(h*m*(up>0?.88:1.1),t);q.frequency.linearRampToValueAtTime(h*m*(up>0?1.1:.86),t+d)}
   chain(r,filt('lowpass',9),rg);rg.connect(o.frequency);rg.connect(b.frequency);const jg=gain(2.2);chain(j,filt('lowpass',24),jg);jg.connect(am.gain);
   const lo=filt('bandpass',230+120*f,2.4),hi=filt('bandpass',640+260*f,4),hg=gain(.42);o.connect(am);b.connect(am);am.connect(lo);am.connect(hi);lo.connect(g);chain(hi,hg,g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(LOUD.moan*(.25+.75*f),t+d*.35);g.gain.setValueAtTime(LOUD.moan*(.25+.75*f),t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);chain(g,pan(Math.random()*.8-.4),deck);o.start(t);b.start(t);for(const q of[o,b,r,j])q.stop(t+d+.05);return d},
  // v in meters a second. A thump: a weight stopping, all below 200 Hz and gone at once. On a fender it is slower and softer,
  // on the bare hull it is harder, with a short crack and a scrape after it
  thump(t,k,f,d,edge){const n=src(white,false),g=gain(0),o=A.createOscillator(),og=gain(0);env(g,t,edge?.003:.02,k*2.6,d);chain(n,filt('lowpass',f*1.9,1.1),filt('lowpass',f*2.6),g,master);n.start(t,Math.random()*3,d+.5);o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+d*.7);env(og,t,edge?.004:.025,k*.7,d*.8);chain(o,og,master);o.start(t);o.stop(t+d+.3);
   if(edge){const c=src(white,false),cg=gain(0);env(cg,t,.001,k*edge,.035);chain(c,filt('bandpass',650,.6),cg,master);c.start(t,Math.random()*3,.2)}},
  scrape(t,k,d){const n=src(white,false),g=gain(0),w=src(),wg=gain(k*.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(k,t+.08);g.gain.linearRampToValueAtTime(0,t+d);chain(n,filt('bandpass',330,.8),g,master);chain(w,filt('lowpass',18),wg);wg.connect(g.gain);n.start(t,Math.random()*2,d+.1);w.stop(t+d)},
  bump(v,soft){const t=A.currentTime+.005,k=cl(v/.9,.05,1)*LOUD.bump;if(soft)api.thump(t,k*.6,58,.22,0);else{api.thump(t,k*.75,82,.17,.25+.5*cl(v,0,1));if(v>.25)api.thump(t+.13+Math.random()*.05,k*.3,66,.14,.08);if(v>.35)api.scrape(t+.1,k*.12,.35+.5*cl(v,0,1))}},
  crash(){const t=A.currentTime+.005;api.thump(t,.62,70,.4,.8);api.thump(t+.17,.38,54,.32,.45);api.thump(t+.42,.26,62,.26,.3);api.scrape(t+.08,.16,1.5);const n=src(white,false),f=filt('lowpass',1400),g=gain(0);f.frequency.setValueAtTime(1400,t);f.frequency.exponentialRampToValueAtTime(110,t+.9);env(g,t,.004,.42,.9);chain(n,f,g,master);n.start(t,.5,1.4)}};
 // ---- once a frame. in_: below decks
 let wayT=0,stir=0,cry=8,ring=3,puff=0,puffTo=.5,next=0,busy=0,was=0,flap=0,flapT=0;
 api.update=(s,dt,in_,ear={shore:0,harbor:0,day:1})=>{const o=api.on?1:0,t=A.currentTime;master.gain.setTargetAtTime(o*.9,t,.05);if(!o)return;const sailing=s.mode==='sail',W=cl(s.aws/12,0,1.8);
  // puffs a second or three long, on top of the gusts in the wind itself
  if(t>next){next=t+.5+Math.random()*2.2;puffTo=Math.pow(Math.random(),1.4)}puff+=(puffTo-puff)*Math.min(1,dt*1.6);
  to(deck.frequency,in_?520:9000,.2);to(wind.g.gain,LOUD.wind*Math.pow(W,1.5)*(.35+.9*puff+.25*s.gust)*(in_?.35:1),.25);to(wind.lo.frequency,130+150*W+170*puff*W,.3);
  let f=0;for(const k in s.sails){const q=s.sails[k];f+=q.set*(1-q.fill)*q.area0/40*cl(q.vv/9,0,1.4)}if(s.mode==='moored')f=0;
  // cloth does not hum: each flap is its own, quicker in more wind
  if(t>flapT){flapT=t+(.09+Math.random()*.22)/(.6+.5*W);flap=Math.random()<.25?.15:.5+Math.random()*.5}to(luff.g.gain,LOUD.luff*Math.min(1.2,f)*flap,.022);to(luff.f.frequency,150+80*flap+40*W,.05);
  const T=Math.abs(s.thr),P=Math.pow(T,1.6)*(1+.5*(1-cl(Math.abs(s.u)/3,0,1)))*(s.thr<0?1.25:1);to(wash.g.gain,LOUD.wash*P*(.75+.4*puff),.35);to(wash.f.frequency,170+260*T,.3);to(boil.g.gain,LOUD.wash*.22*P*(.4+.9*puffTo),.4);
  to(thr.g.gain,LOUD.thruster*Math.abs(s.bt),.08);to(thr.f.frequency,s.bt?340:200,.1);
  const p=r=>Math.random()<r*dt; // r: how often in a second
  if(p(.05*cl(s.aws/5-.6,0,3)+(sailing?.35*Math.min(1,f):0)+.25*Math.abs(s.dphi)*4))api.knock(.35+.65*Math.random());
  if(p(sailing||T>.05?.025+.03*Math.max(0,s.u-1)+.25*Math.max(0,Math.abs(s.dhy)-.15):.02))api.splash(.4+.6*Math.random());// water gurgles when the wash turns round or the thruster runs, and otherwise hardly ever
  {const w=Math.abs(s.thr)>.06?Math.sign(s.thr):0;if(w&&w!==wayT){if(wayT)stir=5;wayT=w}if(Math.abs(s.bt)>.2)stir=Math.max(stir,.8);if(Math.sign(s.throttle)*s.thr<-.05)stir=Math.max(stir,1);stir=Math.max(0,stir-dt);if(p(stir>0?1.1:Math.abs(s.u)>.8?.003:0))api.gurgle(stir>0?.6+.4*Math.random():.4)}
  // the harbor around her: gulls by day near the shore, poles where boats are moored and it blows
  {const near=in_?.4:1,shy=ear.day>.45?ear.shore:0;if(shy>0&&(cry-=dt)<0){cry=(16+Math.random()*60)/shy;api.gull(near*(.35+.65*Math.random())*(.5+.5*shy))}
   const blow=cl((s.tws-2.2)/7,0,1.4);if(ear.harbor*blow>.02&&(ring-=dt)<0){ring=(4+Math.random()*12)/(.35+blow);api.pole(near*ear.harbor*(.3+.7*Math.random())*Math.min(1,.4+blow))}}
  if(s.slam>1.2){api.bump(.5,false);s.slam=0}
  // chain over the roller
  if(s.anc?.run&&p(9))api.knock(.3+.3*Math.random());
  // docklines: nothing below about 200 kg, then more often and louder, most of all while the pull is changing
  const L=Math.max(0,...s.lines.map(l=>l.T)),d=(L-was)/Math.max(dt,.004);was=L;const h=cl((L-2e3)/1.4e4,0,1);if(h>0&&t>busy&&p(.35+1.3*h+cl(Math.abs(d)/4e3,0,1.5)))busy=t+api.moan(h,d)*(.8+Math.random()*.9)};
 return api}
