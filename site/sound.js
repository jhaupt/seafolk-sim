// What you hear. Gulls, halyards, ropes, thumps and the marina are recordings, short clips named in sounds/sounds.json (see docs/SOUNDS.md); drop in others
// there to change them. What follows the conditions all the time is made here: wind, a sail that luffs, booms that swing across, the motor, splashes.
// The motor is electric: a soft whirring hum. Levels are judged from the sums and not by ear: LOUD is the place to change them.
export const LOUD={wind:.45,luff:.42,motor:.10,thruster:.55,splash:.10,mast:.11,thump:.9,gull:.13,pole:.75,rope:.32,creak:.16,marina:.09,flop:.8,horn:.30,rain:.20,osprey:.06,dolphin:.11,thunder:.9,jet:.22,boom:.75,air:.048,lap:.15,wash:.13,gurgle:.15,pump:.22,pack:.34};
const cl=(x,a,b)=>x<a?a:x>b?b:x;
const ease=(a,b,x)=>{const t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t)};
export function makeSound(A,out=A.destination){
 const rate=A.sampleRate,buf=(sec,f)=>{const b=A.createBuffer(1,Math.round(rate*sec),rate),d=b.getChannelData(0);f(d);return b};
 // a loop of noise with no click where it joins
 const white=buf(5,d=>{for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;const n=4000,e=d.length-n;for(let i=0;i<n;i++){const k=i/n;d[e+i]=d[e+i]*Math.sqrt(1-k)+d[i]*Math.sqrt(k)}});
 const master=A.createGain(),deck=A.createBiquadFilter();master.gain.value=.9;deck.type='lowpass';deck.frequency.value=9000;deck.connect(master).connect(out);
 const src=(b=white,loop=true,at=0)=>{const n=A.createBufferSource();n.buffer=b;n.loop=loop;if(loop){n.loopStart=4000/rate;n.loopEnd=b.duration;n.start(at,1+Math.random()*3)}return n},filt=(t,f,Q=.7)=>{const n=A.createBiquadFilter();n.type=t;n.frequency.value=f;n.Q.value=Q;return n},gain=v=>{const n=A.createGain();n.gain.value=v;return n},chain=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]},to=(p,v,k)=>p.setTargetAtTime(v,A.currentTime,k);
 const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(1e-4,t+a+d)},pan=x=>{const n=A.createStereoPanner?A.createStereoPanner():gain(1);if(n.pan)n.pan.value=x;return n};
 // wind: a low rumble of air past the ears, no hiss
 const wind={lo:filt('lowpass',200,.3),g:gain(0)};chain(src(),filt('highpass',45),wind.lo,filt('lowpass',900,.3),wind.g,deck);
 // light air: what one hears of it is not the boat but the wind over one's own ears, like a microphone in a breeze (Justine, 30 December 2026). A soft low flutter, its own for each ear, the ear turned to the wind louder. No tone, no whistle
 const air=[-.75,.75].map(x=>{const f=filt('lowpass',240,.3),g=gain(0),p=pan(x);chain(src(),filt('highpass',70,.5),f,filt('lowpass',650,.3),g,p,master);return{f,g,x,k:.5,to:.5,t:0}});
 // water on her own hull, two recordings that go round and round: lapping while she lies still, and the run of water along her when she moves. Below it comes through the planking, duller
 const hull=filt('lowpass',5000,.4),lap=gain(0),wash=gain(0),washF=filt('lowpass',900,.4);hull.connect(master);const lapF=filt('lowpass',1100,.3);chain(lap,lapF,hull);chain(washF,wash,hull);let washN=null;
 // cloth: a soft flutter
 const luff={f:filt('bandpass',190,.8),g:gain(0)};chain(src(),luff.f,luff.g,deck);
 // a boom on its way across: air past the spar and the sheet running through its blocks
 const swing={f:filt('bandpass',300,.7),g:gain(0)};chain(src(),filt('highpass',90),swing.f,swing.g,deck);
 // the electric motor below the cabin sole: a soft whirring hum. A motor like hers, three-phase with permanent magnets, is all but silent; this is so that you can tell it is running.
 // No tone anywhere in it, and nothing that bends with the speed: the first two tries sounded like a synthesizer (Justine, 30 December 2026). It is noise in three soft bands, a hum, a whirr and a little air. The turning is a flutter in
 // its strength that comes quicker with the speed, and slow unevenness keeps it from standing still. The propeller itself is deep under a slow hull and is not heard
 const mot={g:gain(0),hum:gain(0),whirr:gain(0),air:gain(0),turn:A.createOscillator(),flut:gain(1),deep:gain(.2)};{for(const[f,q,v]of[[98,3.2,1.5],[147,3,.9],[205,2.6,.55]])chain(src(),filt('bandpass',f,q),gain(v),mot.hum);chain(src(),filt('bandpass',430,1.1),mot.whirr);chain(src(),filt('bandpass',760,1.6),gain(.6),mot.whirr);chain(src(),filt('bandpass',1700,.6),mot.air);
  for(const n of[mot.hum,mot.whirr,mot.air])n.connect(mot.flut);mot.turn.frequency.value=6;mot.turn.start();chain(mot.turn,mot.deep);mot.deep.connect(mot.flut.gain);const slow=gain(25);chain(src(),filt('lowpass',2.5,.5),slow);slow.connect(mot.flut.gain);mot.low=filt('lowpass',2600,.3);chain(mot.flut,mot.low,mot.g,master)}
 // the heat pump of the heating and cooling, in the machine space (Justine, 31 December 2026): a low steady hum of the compressor at the mains' frequency and twice it, and the fan's soft rush over it. Noise in narrow bands and no pure tone, as with the motor.
 // It never changes with the boat; a clip named pump in sounds.json takes its place. pumpF: how much of its upper end comes through to where you are
 const pumpF=filt('lowpass',5000,.4),pumpG=gain(0),pumpP=pan(0),pumpS=gain(1);{chain(pumpS,pumpF,pumpG,pumpP,master);const hum=gain(1),slow=gain(6);for(const[f,q,v]of[[60,9,2.6],[120,16,3.2],[181,14,1.1],[240,18,1.2],[361,16,.35]])chain(src(),filt('bandpass',f,q),gain(v),hum);chain(src(),filt('lowpass',1.2,.5),slow);slow.connect(hum.gain);hum.connect(pumpS);chain(src(),filt('highpass',90),filt('lowpass',420,.3),gain(.42),pumpS);chain(src(),filt('bandpass',900,.5),gain(.10),pumpS)}
 const thr={f:filt('bandpass',310,3),g:gain(0)};chain(src(),thr.f,thr.g,deck);
 // the clips arrive after the page is up. Without them those sounds are simply missing
 const clips={},fleet=gain(0);fleet.connect(deck);fetch('sounds/sounds.json').then(r=>r.json()).then(async J=>{for(const k in J){clips[k]=[];for(const f of J[k])try{clips[k].push(await A.decodeAudioData(await(await fetch('sounds/'+f)).arrayBuffer()))}catch(e){console.warn('no sound',f)}}
  // a clip that goes round and round, its end faded into its beginning
  const round=(m,...way)=>{if(!m||m.duration<6)return;const n=m.length,e=rate*2|0,b=A.createBuffer(1,n-e,rate),x=m.getChannelData(0),y=b.getChannelData(0);for(let i=0;i<n-e;i++)y[i]=x[i]*(i<e?i/e:1)+(i<e?x[n-e+i]*(1-i/e):0);const q=A.createBufferSource();q.buffer=b;q.loop=true;chain(q,...way);q.start(0,Math.random()*4);return q};round(clips.marina?.[0],filt('lowpass',3800),fleet);
  // two stretches of lapping side by side, one a little slower: they meet differently every time
  (clips.lap||[]).forEach((c,i)=>{const q=round(c,pan(i?.45:-.45),lap);if(q)q.playbackRate.value=i?.74:.83});washN=round(clips.wash?.[0],washF);if(round(clips.pump?.[0],pumpF))to(pumpS.gain,0,.3);api.ready=true}).catch(e=>console.warn('no recordings',e));
 // rain: a hiss of many drops in the open, a dull drumming on the deck from below
 const wetS={f:filt('lowpass',5200,.3),h:filt('highpass',700,.4),g:gain(0)};chain(src(),wetS.h,wetS.f,wetS.g,master);
 const api={on:true,master,
  // the branches everything runs through, for the check page to measure
  bus:{wind:wind.g,ears:air[0].g,lapping:lap,'on deck':deck,motor:mot.g,pump:pumpG,master},
  // v: how much of it reaches you, 1 beside it. hz: what the way there leaves of its upper end. x: left to right
  pump(v,hz=5000,x=0){to(pumpG.gain,LOUD.pump*v,.12);to(pumpF.frequency,hz,.12);to(pumpP.pan||pumpP.gain,pumpP.pan?cl(x,-1,1):1,.1);api.hum=v},
  rain(v,in_){to(wetS.g.gain,LOUD.rain*Math.pow(v,.8)*(in_?.75:1),.5);to(wetS.f.frequency,in_?620:5200,.2);to(wetS.h.frequency,in_?120:700,.2)},
  // an osprey: a run of short high whistles that climb and fall off again
  osprey(v){const t0=A.currentTime+.05,p=pan(Math.random()*1.4-.7),n=6+Math.random()*5|0;p.connect(deck);for(let i=0;i<n;i++){const t=t0+i*(.17+.02*Math.sin(i)),o=A.createOscillator(),g=gain(0),f=2500+900*Math.sin(i/(n-1)*Math.PI);o.frequency.setValueAtTime(f*.86,t);o.frequency.linearRampToValueAtTime(f*1.1,t+.04);o.frequency.exponentialRampToValueAtTime(f*.8,t+.12);env(g,t,.012,LOUD.osprey*v*(.6+.4*Math.sin(i/(n-1)*Math.PI)),.10);chain(o,g,p);o.start(t);o.stop(t+.2)}api.count.osprey=(api.count.osprey||0)+1},
  // a dolphin, all made here: whistles that slide and quiver, and runs of clicks close together. kind: call, two whistles; chat, clicks with short whistles between; laugh, a run of falling squeaks
  dolphin(v,x=0,kind='chat'){let t=A.currentTime+.03;const p=pan(cl(x,-1,1)),V=LOUD.dolphin*v;p.connect(deck);
   const whistle=(a,b,c,d,w=1)=>{const o=A.createOscillator(),g=gain(0),l=A.createOscillator(),lg=gain(70);l.frequency.value=17+Math.random()*9;chain(l,lg);lg.connect(o.frequency);o.frequency.setValueAtTime(a,t);o.frequency.linearRampToValueAtTime(b,t+d*.45);o.frequency.exponentialRampToValueAtTime(c,t+d);env(g,t,.02,V*.55*w,d);chain(o,g,p);for(const q of[o,l]){q.start(t);q.stop(t+d+.1)}t+=d*.9},
    clicks=(n,r0,r1,f)=>{for(let i=0;i<n;i++){const o=A.createOscillator(),g=gain(0),k=f*(.94+Math.random()*.12);o.type='triangle';o.frequency.setValueAtTime(k*1.5,t);o.frequency.exponentialRampToValueAtTime(k*.7,t+.014);env(g,t,.001,V*1.1*(.6+.4*Math.sin(Math.PI*(i+.5)/n)),.016);chain(o,g,p);o.start(t);o.stop(t+.04);t+=1/(r0+(r1-r0)*i/n)}},
    squeak=(f,w)=>{const o=A.createOscillator(),g=gain(0),q=filt('bandpass',f*2.2,1.4);o.type='sawtooth';o.frequency.setValueAtTime(f*.8,t);o.frequency.linearRampToValueAtTime(f*1.15,t+.035);o.frequency.exponentialRampToValueAtTime(f*.7,t+.095);env(g,t,.010,V*1.1*w,.085);chain(o,q,g,p);o.start(t);o.stop(t+.14);t+=.115};
   if(kind==='call'){whistle(1700,3900,2600,.34);t+=.10;whistle(2100,4500,3300,.42)}else if(kind==='laugh'){for(let i=0;i<9;i++)squeak(1250-55*i+60*Math.random(),1-.06*i);t+=.05;whistle(1900,4200,2300,.4,.8)}
   else{clicks(16+Math.random()*10|0,34,70,2300);t+=.05;whistle(2300,3300,2700,.16,.8);for(let i=0;i<4;i++)squeak(1050+300*Math.random(),.8);clicks(12+Math.random()*8|0,60,30,1900);whistle(1800+500*Math.random(),4000,2800,.28)}
   api.count.dolphin=(api.count.dolphin||0)+1},
  // its breath as it comes up: a short puff
  // jet skis: a whining two-stroke, one voice for the nearest. level 0 stops it
  // the jet pack: the roar of two small turbines on one's back, made here from noise in broad bands, and the air past the ears. push 0 to 1, v meters a second. Made when it is first put on
  pack(push,v){if(!api.pk){if(push<.01)return;const lo=filt('lowpass',220,.5),mid=filt('bandpass',620,.5),hi=filt('bandpass',2600,.8),g=gain(0),a=filt('lowpass',500,.3),ag=gain(0),b=gain(.9),c=gain(.5),d=gain(.05);chain(src(),lo,b,g);chain(src(),mid,c,g);chain(src(),hi,d,g);chain(src(),filt('highpass',90),a,ag,master);g.connect(master);api.pk={g,mid,hi,d,a,ag}}const k=api.pk;to(k.g.gain,push>.01?LOUD.pack*(.10+.9*push*push):0,.08);to(k.mid.frequency,420+420*push,.1);to(k.hi.frequency,1700+1500*push,.1);to(k.d.gain,.03+.05*push,.1);to(k.ag.gain,Math.min(.5,v*v*.0009),.15);to(k.a.frequency,300+v*28,.15)},
  buzz(v,rate=1,x=0){if(!api.jet){if(v<.004)return;const o=[1,1.51,.5].map((r,i)=>{const q=A.createOscillator(),g=gain([.5,.22,.4][i]);q.type='sawtooth';chain(q,g);q.start();return[q,g,r]}),f=filt('lowpass',900,.8),g=gain(0),p=pan(0);o.forEach(q=>q[1].connect(f));chain(f,g,p,deck);api.jet={o,f,g,p}}const j=api.jet;for(const[q,,r]of j.o)to(q.frequency,118*r*rate,.09);to(j.f.frequency,500+900*rate*Math.min(1,v*2),.1);to(j.g.gain,LOUD.jet*v,.12);j.p.pan.value=cl(x,-1,1)},
  blow(v,x=0){const t=A.currentTime+.01,n=src(white,false),g=gain(0),p=pan(cl(x,-1,1));env(g,t,.02,LOUD.dolphin*1.5*v,.26);chain(n,filt('bandpass',1500,.5),filt('lowpass',3800),g,p,deck);n.start(t,Math.random()*3,.5);api.count.blow=(api.count.blow||0)+1},
  // d in meters. It comes after the flash by the time sound takes, and from far off only the low part is left
  thunder(d){const t=A.currentTime+d/343,k=LOUD.thunder*cl(1.25-d/6500,.18,1),f=filt('lowpass',cl(1500*Math.exp(-d/1300),95,1300),.4),p=pan(Math.random()*1.4-.7);chain(f,p,deck);api.count.thunder=(api.count.thunder||0)+1;
   if(d<1700){const c=src(white,false),g=gain(0);env(g,t,.004,k*.8,.22);chain(c,filt('highpass',300),g,f);c.start(t,Math.random()*3,.4)}
   const n=5+Math.random()*4|0;for(let i=0;i<n;i++){const a=t+i*(.35+Math.random()*.5)*(.6+d/5000),c=src(white,false),g=gain(0),w=k*(1-i/(n+1))*(.5+Math.random()*.7),e=1+Math.random()*1.4;env(g,a,.06+Math.random()*.15,w*2.2,e);chain(c,filt('lowpass',160+Math.random()*120,.6),g,f);c.start(a,Math.random()*2,e+.6)}},
  // a few notes, for the gates
  notes(L){L.forEach((f,i)=>{const t=A.currentTime+i*.11,o=A.createOscillator(),g=gain(0);o.type='triangle';o.frequency.value=f;env(g,t,.015,.16,.7);chain(o,g,master);o.start(t);o.stop(t+.8)})},
  // one clip of a kind, any but the last one. v how loud, rate how fast and so how low, dull in Hz: what distance takes off the top. Gives its length in seconds, 0 without a clip
  play(k,v=1,{rate=1,wide=.8,dull=0,at=0,dry=0,x=0}={}){const L=clips[k];if(!L?.length)return 0;let i=Math.random()*L.length|0;if(L.length>1&&i===L.last)i=(i+1)%L.length;L.last=i;api.count[k]=(api.count[k]||0)+1;const n=A.createBufferSource(),p=pan(cl(x+(Math.random()*2-1)*wide,-1,1));n.buffer=L[i];n.playbackRate.value=rate;const c=[n,...(dull?[filt('lowpass',dull)]:[]),gain(LOUD[k]*v),p];chain(...c,dry?master:deck);n.start(A.currentTime+at);return L[i].duration/rate},
  count:{},clips,get water(){return[lap.gain.value,wash.gain.value,(air[0].g.gain.value+air[1].g.gain.value)/2]},
  // a line or a block against a spar
  knock(v=1){api.play('mast',v,{rate:.8+Math.random()*.3,wide:.6})},
  splash(v=1){const t=A.currentTime,n=src(white,false),f=filt('bandpass',900,.6),g=gain(0),p=pan(Math.random()*1.4-.7),d=.25+Math.random()*.35;f.frequency.setValueAtTime(700+Math.random()*500,t);f.frequency.exponentialRampToValueAtTime(380,t+d);env(g,t,.05,LOUD.splash*v,d);chain(n,f,g,p,deck);n.start(t,Math.random()*3,d+.3)},
  // a wet fin put down on a floor: the heel, the slap of the blade a moment later, a squelch as the water leaves it, and drips. x left to right, k which foot
  flop(x=0,v=1,k=0){const t=A.currentTime+.005,p=pan(cl(x,-1,1)),V=LOUD.flop*v*(.8+Math.random()*.4),f0=(k?.9:1.05)*(.92+Math.random()*.16);p.connect(master);
   const hit=(at,f,Q,a,d,w)=>{const n=src(white,false),q=filt('bandpass',f*f0,Q),g=gain(0);q.frequency.setValueAtTime(f*f0*1.5,at);q.frequency.exponentialRampToValueAtTime(f*f0*.6,at+d);env(g,at,a,w*V,d);chain(n,q,g,p);n.start(at,Math.random()*3,d+.1)},
    blip=(at,f,to_,d,w)=>{const o=A.createOscillator(),g=gain(0);o.frequency.setValueAtTime(f*f0,at);o.frequency.exponentialRampToValueAtTime(to_*f0,at+d);env(g,at,.006,w*V,d);chain(o,g,p);o.start(at);o.stop(at+d+.08)};
   blip(t,120,60,.07,.30);const s=t+.07+Math.random()*.02;hit(s,1500,.7,.001,.055,.85);hit(s+.004,520,1.1,.002,.11,.8);blip(s,210,85,.08,.38);hit(s+.045,900,1.4,.004,.06,.22);
   const u=s+.17+Math.random()*.05;for(let i=0;i<3;i++)blip(u+i*.035,300+i*120+Math.random()*120,720+i*190,.045,.075*(1-i*.2));hit(u,700,3,.03,.12,.12);if(Math.random()<.5)blip(u+.22+Math.random()*.15,900+Math.random()*500,1700,.03,.045);api.count.flop=(api.count.flop||0)+1},
  // bubbles under the hull
  gurgle(v=1){let t=A.currentTime;const p=pan(Math.random()-.5);p.connect(deck);for(let i=0,n=3+Math.random()*6|0;i<n;i++){const o=A.createOscillator(),g=gain(0),f=240+Math.random()*420,d=.04+Math.random()*.06;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*1.6,t+d);env(g,t,.008,LOUD.splash*.55*v*(.4+Math.random()*.6),d);chain(o,g,p);o.start(t);o.stop(t+d+.1);t+=.05+Math.random()*.14}},
  // v in meters a second. A thump: a weight stopping, all below 200 Hz and gone at once. On a fender it is slower and softer,
  // on the bare hull it is harder, with a short crack and a scrape after it
  thump(t,k,f,d,edge){const n=src(white,false),g=gain(0),o=A.createOscillator(),og=gain(0);env(g,t,edge?.003:.02,k*2.6,d);chain(n,filt('lowpass',f*1.9,1.1),filt('lowpass',f*2.6),g,master);n.start(t,Math.random()*3,d+.5);o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*.5,t+d*.7);env(og,t,edge?.004:.025,k*.7,d*.8);chain(o,og,master);o.start(t);o.stop(t+d+.3);
   if(edge){const c=src(white,false),cg=gain(0);env(cg,t,.001,k*edge,.035);chain(c,filt('bandpass',650,.6),cg,master);c.start(t,Math.random()*3,.2)}},
  scrape(t,k,d){const n=src(white,false),g=gain(0),w=src(),wg=gain(k*.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(k,t+.08);g.gain.linearRampToValueAtTime(0,t+d);chain(n,filt('bandpass',330,.8),g,master);chain(w,filt('lowpass',18),wg);wg.connect(g.gain);n.start(t,Math.random()*2,d+.1);w.stop(t+d)},
  // the hull itself, recorded from inside, over a low push that is made here. On a fender only the dull part of it
  // a ferry's horn, made here: two low notes together. One long blast on leaving, five short ones when somebody is in the way. small: 1 for the North Ferry, higher
  horn(small,n,v,deep=1){for(let i=0;i<n;i++){const t=A.currentTime+.05+i*1.15,d=n>1?.7:4.2,g=gain(0),f=filt('lowpass',300+900*v,.5);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(LOUD.horn*v,t+.12);g.gain.setValueAtTime(LOUD.horn*v,t+d);g.gain.linearRampToValueAtTime(0,t+d+.35);chain(f,g,deck);for(const[q,a]of small?[[185,.5],[233,.4]]:[[110,.55],[147,.4],[220,.12]]){const o=A.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(q*deep*.96,t);o.frequency.linearRampToValueAtTime(q*deep,t+.18);chain(o,gain(a),f);o.start(t);o.stop(t+d+.5)}}},
  bump(v,soft){const t=A.currentTime+.005,k=cl(v/.9,.06,1);if(soft){api.play('thump',k*.55,{rate:.62+Math.random()*.1,wide:.3,dull:260,dry:1});api.thump(t,k*.32,52,.2,0);if(v>.12)api.play('creak',k*.8,{rate:.8,at:.12})}else{api.play('thump',k,{rate:.8+Math.random()*.15,wide:.3,dry:1});api.thump(t,k*.42,66,.16,0);if(v>.25)api.play('thump',k*.45,{rate:.7,at:.16+Math.random()*.06,dry:1});if(v>.35)api.scrape(t+.1,k*.10,.35+.5*cl(v,0,1))}},
  // a boom that has swung across is brought up by its sheet: the cloth fills with a clap, the boom stops with a bang, the blocks jump after it. v: how fast its end was going, in m/s
  boom(v,size=1){const t=A.currentTime+.005,k=LOUD.boom*cl(v/6,.05,1.15)*size,c=src(white,false),g=gain(0);env(g,t,.012,k*.75,.16);chain(c,filt('lowpass',520,.5),filt('highpass',70),g,deck);c.start(t,Math.random()*3,.5);
   api.thump(t+.03,k*.75,58/Math.sqrt(size),.22,0);api.play('thump',k*1.1,{rate:.62+Math.random()*.1,at:.03,wide:.3});for(const[a,w]of[[.05,1],[.15,.6],[.27,.35]])api.play('mast',k*4*w,{rate:.7+Math.random()*.25,at:a+Math.random()*.03,wide:.4});if(v>2.5)api.play('creak',k*2.2,{rate:.75,at:.12,wide:.3});api.count.boom=(api.count.boom||0)+1},
  crash(){const t=A.currentTime+.005;api.thump(t,.62,62,.4,0);api.scrape(t+.08,.16,1.5);for(const[v,q,a]of[[1.1,.55,0],[.9,.8,.05],[.7,.6,.2],[.5,.72,.47]])api.play('thump',v,{rate:q,at:a,wide:.5,dry:1});api.play('creak',2.2,{rate:.55,at:.15,dry:1});api.play('creak',1.4,{rate:.7,at:.7,dry:1})}};
 // ---- once a frame. in_: below decks
 let wayT=0,stir=0,glug=2,cry=5,ring=[],puff=0,puffTo=.5,next=0,busy=0,was=0,flap=0,flapT=0;
 api.update=(s,dt,in_,ear={shore:0,harbor:0,day:1})=>{const o=api.on?1:0,t=A.currentTime;const near_=in_?.4:1;master.gain.setTargetAtTime(o*.9,t,.05);if(!o)return;const sailing=s.mode==='sail',W=cl(s.aws/12,0,1.8);
  // puffs a second or three long, on top of the gusts in the wind itself
  if(t>next){next=t+.5+Math.random()*2.2;puffTo=Math.pow(Math.random(),1.4)}puff+=(puffTo-puff)*Math.min(1,dt*1.6);
  to(deck.frequency,in_?520:9000,.2);// air past the ears: silent up to 13 knots, just there at 14 and growing from then on; quieter when she runs before it (Justine, 30 December 2026: under sail in less than 14 knots it is peaceful)
  const howl=1.5*Math.pow(cl((Math.min(s.tws,s.aws)/.5144-13)/17,0,1.5),1.3);
  to(wind.g.gain,LOUD.wind*howl*(.35+.9*puff+.25*s.gust)*(in_?.35:1),.25);to(wind.lo.frequency,130+150*W+170*puff*W,.3);
  // over the ears: a hint at 4 knots of wind felt, faint at 8, and it stops growing where the howl begins. A canopy takes some of it, the cabin all but a trace
  {const kn=s.aws/.5144,a=Math.pow(cl((kn-1.5)/6.5,0,1.8),1.25)*(ear.below?.03:in_?.6:1);for(const e of air){if(t>e.t){e.t=t+.07+Math.random()*.33;e.to=.25+1.05*Math.pow(Math.random(),1.5)}e.k+=(e.to-e.k)*Math.min(1,dt*7);const w=1+.45*(ear.wind||0)*Math.sign(e.x);to(e.g.gain,LOUD.air*a*w*e.k*(.55+.6*puff),.06);to(e.f.frequency,170+9*Math.min(kn,20)+110*e.k,.08)}}
  // her own hull in the water. At rest it laps, more in more of a sea; from half a knot now and then a gurgle at the transom; from two knots on that runs together into a steady soft rush. ear.aboard: 0 for who is ashore or looks from outside
  {const kn=Math.hypot(s.u,s.v)/.5144,ab=ear.aboard??1,sea=.30+.70*cl(s.Hs/.30,0,1),b=ear.below;to(hull.frequency,b?850:5000,.2);to(lap.gain,LOUD.lap*(ear.lap??.3)*sea*(1-ease(.4,2.4,kn)),.8);to(lapF.frequency,ear.lapF||1100,.3);
   to(wash.gain,LOUD.wash*ab*ease(1.4,5.5,kn)*(.55+.45*cl(kn/8,0,1.3))*(.88+.24*puff),.9);to(washF.frequency,650+230*Math.min(kn,9),.6);if(washN)to(washN.playbackRate,.72+.045*Math.min(kn,8),1);
   const g=ease(.25,1.1,kn)*(1-.8*ease(3,5.5,kn));if(ab&&g>.05&&(glug-=dt*g)<0){glug=1.6+Math.random()*6;const st=ear.stern??.7;api.play('gurgle',st*(.45+.55*Math.random())*(.6+.4*g)*(b?.8:1),{rate:.72+Math.random()*.22,wide:.12,x:ear.sternX||0,dull:b?700:1500+2200*st,dry:1})}}
  let f=0;for(const k in s.sails){const q=s.sails[k];f+=q.set*(1-q.fill)*q.area0/40*cl(q.vv/9,0,1.4)}if(s.mode==='moored')f=0;
  // cloth does not hum: each flap is its own, quicker in more wind
  if(t>flapT){flapT=t+(.09+Math.random()*.22)/(.6+.5*W);flap=Math.random()<.25?.15:.5+Math.random()*.5}to(luff.g.gain,LOUD.luff*Math.min(1.2,f)*flap,.022);to(luff.f.frequency,150+80*flap+40*W,.05);
  // slow: mostly the hum. Faster: more whirr and a little air, and a quicker flutter; the bands stay where they are. A little louder under load: starting off, and going astern. Plainer below than on deck
  const T=Math.abs(s.thr),run=cl(T/.06,0,1),load=1+.3*(1-cl(Math.abs(s.u)/3,0,1))*T;to(mot.g.gain,LOUD.motor*run*(.55+.45*T)*load*(in_?1:.62),.45);to(mot.hum.gain,1.25-.35*T,.5);to(mot.whirr.gain,.10+.55*T,.5);to(mot.air.gain,.02+.10*T*T,.5);to(mot.turn.frequency,4+9*T,.5);to(mot.deep.gain,.26-.12*T,.5);to(mot.low.frequency,in_?1500:2600,.2);
  to(thr.g.gain,LOUD.thruster*Math.abs(s.bt),.08);to(thr.f.frequency,s.bt?340:200,.1);
  const p=r=>Math.random()<r*dt; // r: how often in a second
  if(p(sailing||T>.05?.025+.03*Math.max(0,s.u-1)+.25*Math.max(0,Math.abs(s.dhy)-.15):.02))api.splash(.4+.6*Math.random());// water gurgles when the wash turns round or the thruster runs, and otherwise hardly ever
  {const w=Math.abs(s.thr)>.06?Math.sign(s.thr):0;if(w&&w!==wayT){if(wayT)stir=5;wayT=w}if(Math.abs(s.bt)>.2)stir=Math.max(stir,.8);if(Math.sign(s.throttle)*s.thr<-.05)stir=Math.max(stir,1);stir=Math.max(0,stir-dt);if(p(stir>0?1.1:Math.abs(s.u)>.8?.003:0))api.gurgle(stir>0?.6+.4*Math.random():.4)}
  // the harbor around her, and the only place where lines rattle against masts (Justine, 30 December 2026): other people's boats and the docks. ear.harbor falls off with the distance to them. Gulls by day near the shore, poles where boats are moored and it blows
  {const near=near_,shy=ear.day>.45?ear.shore:0;if(shy>0&&(cry-=dt)<0){cry=(18+Math.random()*60)/shy;api.play('gull',near*(.3+.7*Math.random())*(.45+.55*shy),{rate:.94+Math.random()*.1,dull:2600+4500*Math.random()})}
// lines and flag halyards that clank on masts and poles, from recordings with no wind in them (Justine, 31 December 2026, missed them at the dock at 8 knots). Up to six go at once, each on a mast near the listener (ear.masts, from index.html), at that mast's own pitch, louder and brighter the closer.
   // At 3 knots hardly any, at 8 there is nearly always one or two, from 14 on they hardly pause
   {const g=ease(2,14,s.tws/.5144),M=ear.masts||[],n=M.length?Math.round(1.5+4.5*g*Math.min(1,M.length/8)):0;for(let i=0;i<n&&g>.01;i++){if((ring[i]=(ring[i]??Math.random()*3)-dt)>0)continue;let W=0;for(const m of M)W+=m.w;W*=Math.random();const m=M.find(m=>(W-=m.w)<=0)||M[0],r=.84+.34*m.own;
     ring[i]=api.play('pole',near*m.v*(.55+.45*g)*(.75+.35*puff)*(.7+.3*Math.random()),{rate:r,wide:.06,x:ear.side?ear.side(m)*.85:0,dull:1500+4500*m.v})+(.4+15*(1-g)**2)*(.35+1.3*Math.random())}}
   // the marina recording has the wind itself in it, a hiss and a whistle in the rigging that wanders around 3 kHz. So it keeps quiet when the wind does: nothing up to 13 knots, all of it at 20 (Justine, 30 December 2026, heard it whistle near shore at 8). The lines on the poles are clean and do rattle in less
   to(fleet.gain,LOUD.marina*near*ear.harbor*cl((s.tws/.5144-13)/7,0,1)*(.6+.5*puff),.8)}
  {let v=0;for(const k in s.sails)if(s.sails[k].set>.3)v=Math.max(v,s.sails[k].tip||0);const w=s.mode==='moored'?0:cl((v-.7)/6,0,1);to(swing.g.gain,LOUD.boom*1.1*Math.pow(w,1.3),.05);to(swing.f.frequency,190+520*w,.05);if(w>.05&&p(4+14*w))api.play('mast',.5+2.2*w,{rate:.95+Math.random()*.5,wide:.5});
   for(const e of s.booms.splice(0)){if(s.mode==='moored')continue;const z=e.k==='main'?1:.7;if(e.end)api.boom(e.v,z);else{api.play('rope',cl(e.v/4,.15,1.2)*z,{rate:1.25+Math.random()*.25,wide:.3});api.count.swing=(api.count.swing||0)+1}}}
  if(s.slam>1.2){api.bump(.5,false);s.slam=0}
  // chain over the roller
  if(s.anc?.run&&p(9))api.knock(.3+.3*Math.random());
  // docklines: nothing below about 200 kg, then more often and louder, most of all while the pull is changing
  const L=Math.max(0,...s.lines.map(l=>l.T)),d=(L-was)/Math.max(dt,.004);was=L;const h=cl((L-2e3)/1.4e4,0,1);if(h>0&&t>busy&&p(.35+1.3*h+cl(Math.abs(d)/4e3,0,1.5)))busy=t+api.play('rope',.25+.75*h,{rate:.95-.3*h+Math.random()*.12,wide:.4})*(.8+Math.random()*.9);
  // tied up, the dock works a little
  if(s.lines.length&&t>busy&&p(.012+.05*cl(s.kn/20,0,1)))busy=t+api.play('creak',near_*(.3+.5*Math.random()),{rate:.85+Math.random()*.25,dull:2400})};
 return api}
