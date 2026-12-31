// Weather that changes by itself, if someone wants that (World tab, off at the start). Justine, 30 December 2026: no storms on their own unless this is on, and then at the pace of real weather.
// Hours, not minutes: the sky goes on to a neighboring one every one to three hours, rain and fog last half an hour to two hours, the wind follows slowly. A squall may come on a summer afternoon, about one in eight changes there.
// The hours, the odds and the winds are judged by eye. It is not a forecast. No graphics in here.
const cl=(x,a,b)=>x<a?a:x>b?b:x;
const NEXT={Clear:[['Partly cloudy',.75],['Clear',1]],'Partly cloudy':[['Clear',.35],['Overcast',.7],['Partly cloudy',1]],Overcast:[['Partly cloudy',.55],['Wet',.85],['Fog',.93],['Overcast',1]]},KN={Clear:[5,13],'Partly cloudy':[7,17],Overcast:[9,20],Wet:[9,21],Fog:[3,7]};
export function makeDrift(rnd=Math.random){
 const H=3600,q={on:false,wait:0,kn:null,from:0,a:0,b:0},between=([a,b])=>a+(b-a)*rnd();
 // hours to the next change
 const again=k=>q.wait=H*(k==='Wet'||k==='Fog'?between([.5,2]):between([1,3]));
 return{q,set(on,s){q.on=on;q.kn=null;again()},
  // now: {sky: the name of the sky, kind: what falls, summer, winter, afternoon}. Returns what to change to, or null
  step(dt,s,now){if(!q.on)return null;
   // the wind: toward where it is going, over some forty minutes. A squall has the wind to itself
   if(q.kn!==null&&now.kind!=='Squall'){const k=1-Math.exp(-dt/(H*.65));q.a+=(q.kn-s.kn-q.a)*k;let d=((q.from-s.from-q.b+540)%360+360)%360-180;q.b+=d*k;const n=Math.trunc(q.a),m=Math.trunc(q.b);if(n){s.kn=cl(s.kn+n,3,33);q.a-=n}if(m){s.from=(s.from+m+360)%360;q.b-=m}}
   if((q.wait-=dt)>0)return null;
   if(now.kind==='Squall'){q.wait=H*.5;return null}
   let to;if(now.kind!=='Dry')to=now.kind==='Fog'?'Partly cloudy':'Overcast';else if(now.summer&&now.afternoon&&now.sky!=='Clear'&&rnd()<.125)to='Squall';else{const r=rnd();to=(NEXT[now.sky]||NEXT['Partly cloudy']).find(e=>r<e[1])[0]}
   again(to);if(KN[to]){q.a=q.b=0;q.kn=Math.round(between(KN[to])+(now.winter?3:0));q.from=(s.from+(rnd()-.5)*110+360)%360}
   return to===now.sky&&now.kind==='Dry'?null:to}}}
