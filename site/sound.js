// What you hear. Everything is made here, there are no recordings. Under sail it is quiet: the wind in soft puffs, a sail that luffs,
// a block or a line knocking now and then, and seldom a splash. The motor is electric, so under power it is the wash of the propeller that is heard.
// Levels are judged from the sums and not by ear: LOUD is the place to change them.
export const LOUD={wind:.45,luff:.42,wash:.42,thruster:.55,knock:.10,splash:.10,moan:.34,bump:.9};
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
  // a line or a block against a wooden spar: a dull knock with a little ring
  knock(v=1){const t=A.currentTime,p=pan(Math.random()*1.2-.6),f=520+Math.random()*420;p.connect(deck);for(const[m,a,d]of[[1,1,.07],[2.76,.45,.12],[5.4,.16,.09]]){const o=A.createOscillator(),g=gain(0);o.frequency.value=f*m;env(g,t,.002,LOUD.knock*v*a,d);chain(o,g,p);o.start(t);o.stop(t+.3)}const n=src(white,false),g=gain(0);env(g,t,.001,LOUD.knock*v*.8,.03);chain(n,filt('bandpass',1400,1),g,p);n.start(t,Math.random()*3,.1)},
  splash(v=1){const t=A.currentTime,n=src(white,false),f=filt('bandpass',900,.6),g=gain(0),p=pan(Math.random()*1.4-.7),d=.25+Math.random()*.35;f.frequency.setValueAtTime(700+Math.random()*500,t);f.frequency.exponentialRampToValueAtTime(380,t+d);env(g,t,.05,LOUD.splash*v,d);chain(n,f,g,p,deck);n.start(t,Math.random()*3,d+.3)},
  // bubbles under the hull
  gurgle(v=1){let t=A.currentTime;const p=pan(Math.random()-.5);p.connect(deck);for(let i=0,n=3+Math.random()*6|0;i<n;i++){const o=A.createOscillator(),g=gain(0),f=240+Math.random()*420,d=.04+Math.random()*.06;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.6,t+d);env(g,t,.008,LOUD.splash*.55*v*(.4+Math.random()*.6),d);chain(o,g,p);o.start(t);o.stop(t+d+.1);t+=.05+Math.random()*.14}},
  // a rope under load slips and sticks on its cleat: a low, rough note that slides as the pull changes. f: how hard, 0 to 1
  moan(f=.5,up=1){const t=A.currentTime,d=.7+Math.random()*1.6,o=A.createOscillator(),b=A.createOscillator(),r=src(),rg=gain(13+16*f),am=gain(.55),j=src(),g=gain(0),s=gain(.0),h=72+70*f+Math.random()*26;o.type=b.type='sawtooth';
   for(const[q,m]of[[o,1],[b,1.012]]){q.frequency.setValueAtTime(h*m*(up>0?.88:1.1),t);q.frequency.linearRampToValueAtTime(h*m*(up>0?1.1:.86),t+d)}
   chain(r,filt('lowpass',9),rg);rg.connect(o.frequency);rg.connect(b.frequency);const jg=gain(2.2);chain(j,filt('lowpass',24),jg);jg.connect(am.gain);
   const lo=filt('bandpass',230+120*f,2.4),hi=filt('bandpass',640+260*f,4),hg=gain(.42);o.connect(am);b.connect(am);am.connect(lo);am.connect(hi);lo.connect(g);chain(hi,hg,g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(LOUD.moan*(.25+.75*f),t+d*.35);g.gain.setValueAtTime(LOUD.moan*(.25+.75*f),t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);chain(g,pan(Math.random()*.8-.4),deck);o.start(t);b.start(t);for(const q of[o,b,r,j])q.stop(t+d+.05);return d},
  // v in meters a second. Fenders squash and squeak; without them it is wood on hull
  bump(v,soft){const t=A.currentTime,k=cl(v/.9,.05,1)*LOUD.bump,o=A.createOscillator(),g=gain(0),n=src(white,false),ng=gain(0);o.frequency.setValueAtTime(soft?62:88,t);o.frequency.exponentialRampToValueAtTime(soft?38:42,t+.25);env(g,t,soft?.03:.004,k*(soft?.55:.9),soft?.35:.45);chain(o,g,master);o.start(t);o.stop(t+1);env(ng,t,soft?.04:.003,k*(soft?.18:.7),soft?.2:.16);chain(n,filt('lowpass',soft?300:1500),ng,master);n.start(t,Math.random()*3,.6);
   if(soft&&v>.1){const q=A.createOscillator(),qg=gain(0);q.type='sawtooth';q.frequency.setValueAtTime(330,t+.08);q.frequency.linearRampToValueAtTime(240,t+.3);env(qg,t+.08,.05,k*.05,.22);chain(q,filt('bandpass',900,3),qg,master);q.start(t);q.stop(t+.6)}if(!soft)for(let i=0;i<3+v*6;i++)setTimeout(()=>api.knock(1+v*3),40+Math.random()*250)},
  crash(){api.bump(2,false);const t=A.currentTime,n=src(white,false),f=filt('lowpass',2600),g=gain(0);f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(160,t+1.6);env(g,t,.01,.5,1.7);chain(n,f,g,master);n.start(t,.5,2.4)}};
 // ---- once a frame. in_: below decks
 let puff=0,puffTo=.5,next=0,busy=0,was=0,flap=0,flapT=0;
 api.update=(s,dt,in_)=>{const o=api.on?1:0,t=A.currentTime;master.gain.setTargetAtTime(o*.9,t,.05);if(!o)return;const sailing=s.mode==='sail',W=cl(s.aws/12,0,1.8);
  // puffs a second or three long, on top of the gusts in the wind itself
  if(t>next){next=t+.5+Math.random()*2.2;puffTo=Math.pow(Math.random(),1.4)}puff+=(puffTo-puff)*Math.min(1,dt*1.6);
  to(deck.frequency,in_?520:9000,.2);to(wind.g.gain,LOUD.wind*Math.pow(W,1.5)*(.35+.9*puff+.25*s.gust)*(in_?.35:1),.25);to(wind.lo.frequency,130+150*W+170*puff*W,.3);
  let f=0;for(const k in s.sails){const q=s.sails[k];f+=q.set*(1-q.fill)*q.area0/40*cl(q.vv/9,0,1.4)}if(s.mode==='anchor'||s.mode==='moored')f=0;
  // cloth does not hum: each flap is its own, quicker in more wind
  if(t>flapT){flapT=t+(.09+Math.random()*.22)/(.6+.5*W);flap=Math.random()<.25?.15:.5+Math.random()*.5}to(luff.g.gain,LOUD.luff*Math.min(1.2,f)*flap,.022);to(luff.f.frequency,150+80*flap+40*W,.05);
  const T=Math.abs(s.thr),P=Math.pow(T,1.6)*(1+.5*(1-cl(Math.abs(s.u)/3,0,1)))*(s.thr<0?1.25:1);to(wash.g.gain,LOUD.wash*P*(.75+.4*puff),.35);to(wash.f.frequency,170+260*T,.3);to(boil.g.gain,LOUD.wash*.22*P*(.4+.9*puffTo),.4);
  to(thr.g.gain,LOUD.thruster*Math.abs(s.bt),.08);to(thr.f.frequency,s.bt?340:200,.1);
  const p=r=>Math.random()<r*dt; // r: how often in a second
  if(p(.05*cl(s.aws/5-.6,0,3)+(sailing?.35*Math.min(1,f):0)+.25*Math.abs(s.dphi)*4))api.knock(.35+.65*Math.random());
  if(p(sailing||T>.05?.025+.03*Math.max(0,s.u-1)+.25*Math.max(0,Math.abs(s.dhy)-.15):.02))api.splash(.4+.6*Math.random());if(p(.03+.012*Math.abs(s.u)))api.gurgle(.5+.5*Math.random());
  if(s.slam>1.2){api.bump(.5,false);s.slam=0}
  // docklines: nothing below about 200 kg, then more often and louder, most of all while the pull is changing
  const L=Math.max(0,...s.lines.map(l=>l.T)),d=(L-was)/Math.max(dt,.004);was=L;const h=cl((L-2e3)/1.4e4,0,1);if(h>0&&t>busy&&p(.35+1.3*h+cl(Math.abs(d)/4e3,0,1.5)))busy=t+api.moan(h,d)*(.8+Math.random()*.9)};
 return api}
