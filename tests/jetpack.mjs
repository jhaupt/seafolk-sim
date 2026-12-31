// The jet pack alone: node tests/jetpack.mjs
import {makePack as make,PACK,G,BONES,broken} from '../site/jetpack.js';
// without the wandering heading, so that each thing is seen by itself
const makePack=()=>make({veer:0});let bad=0;const ok=(n,v)=>{console.log(v?'ok  ':'FAIL',n);if(!v)bad++},W={x:0,z:0},C={f:0,l:0,t:0},run=(p,s,c=C,w=W)=>{for(let t=0;t<s;t+=1/60)p.step(1/60,c,w)};
{const p=makePack();ok(`full, a hover takes ${(p.hover*100).toFixed(0)}% of the thrust and the tank lasts ${p.minutes.toFixed(1)} minutes`,p.hover>.7&&p.hover<.9&&p.minutes>8&&p.minutes<12);p.thr=1;let t=0;while(p.push<.63&&t<5){p.spool(.01);t+=.01}ok(`the turbines take ${t.toFixed(2)} s to most of a full opening`,t>.4&&t<1)}
{const p=makePack();p.push=p.thr=p.hover;run(p,10);ok(`with the thrust set once she drifts off: ${p.vy.toFixed(1)} m/s up after ten seconds, as the fuel goes`,p.vy>.1&&p.vy<4);p.vx=5;const v=p.vx;run(p,2);ok('and she glides on with nothing to stop her',p.vx>v*.9)}
{const p=makePack();p.y=500;p.push=p.thr=1;const c={f:PACK.lean,l:0,t:0};let u=0;for(let t=0;t<70;t+=1/60){p.thr=Math.min(1,p.hover/Math.cos(p.f)-p.vy*.05);p.step(1/60,c,W);u=Math.max(u,p.vz)}ok(`leaned all the way she makes ${(u/.5144).toFixed(0)} knots`,u>22&&u<40)}
{const p=makePack();p.push=p.thr=p.hover;let m=0;for(let t=0;t<3;t+=1/60){p.step(1/60,{f:.2,l:0,t:0},W);m=Math.max(m,p.f)}ok(`the lean goes ${((m/.2-1)*100).toFixed(0)}% past the hands before it settles`,m>.21&&m<.27);ok('forward is the way she faces',p.vz>1&&Math.abs(p.vx)<.01)}
{const p=makePack();p.push=p.thr=p.hover;run(p,3,{f:0,l:0,t:.6});ok(`the vanes turn her to the left at ${(p.r*57.3).toFixed(0)} degrees a second`,p.r>.4&&p.r<1.2);p.still();p.a=0;run(p,2,{f:0,l:.2,t:0});ok('leaned to the left she slides to the left',p.vx>1)}
{const p=makePack();p.push=p.thr=p.hover;run(p,20,C,{x:8,z:0});ok(`eight meters a second of wind carry her along: ${p.vx.toFixed(1)}`,p.vx>1.5&&p.vx<8)}
{const p=makePack();p.fuel=.05;p.push=p.thr=p.hover;run(p,3);ok('and with the tank empty she falls',p.vy<-9&&p.push<.05)}
// the heading wanders, one way for a while, and a small twist holds it. The same dice every time
{const dice=n=>{const r=()=>(n=(n*16807)%2147483647)/2147483647;for(let i=0;i<9;i++)r();return r};let lo=9,hi=0,L=0;for(let i=1;i<40;i++){const p=make({rand:dice(i*977+5)});p.start();p.push=p.thr=p.hover;run(p,30);const r=Math.abs(p.a)/30*57.3;lo=Math.min(lo,r);hi=Math.max(hi,r);if(p.a>0)L++}ok(`left alone she turns ${lo.toFixed(1)} to ${hi.toFixed(1)} degrees a second, to the left ${L} times of 39`,lo>.8&&hi<10&&L>8&&L<31);
 const p=make({rand:dice(4711)});p.start();p.push=p.thr=p.hover;let m=0;for(let t=0;t<30;t+=1/60){p.step(1/60,{f:0,l:0,t:Math.max(-.3,Math.min(.3,-p.a*1.5-p.r))},W);m=Math.max(m,Math.abs(p.a))}ok(`and a left hand that minds it keeps her within ${(m*57.3).toFixed(0)} degrees`,m<.15)}
// what breaks bones
ok('on the feet, along the ground, into a wall and into water: each has its own limit',!broken('dock',5.7)&&broken('dock',5.9)==='feet'&&broken('land',1,7)==='run'&&!broken('wall',3.9)&&broken('wall',4.1)==='body'&&!broken('water',16,12)&&broken('water',18)==='water'&&broken('water',2,13)==='skim');
{const p=makePack();p.y=0;p.fuel=0;run(p,.6);const a=-p.vy;run(p,.1);ok(`with the jets out it takes a fall of about ${(BONES.feet**2/2/G).toFixed(1)} m to break a leg on the dock, ${(BONES.water**2/2/G).toFixed(0)} m over water`,a>5&&a<6.1&&-p.vy>BONES.feet)}
console.log(bad?`${bad} failed`:'all good');process.exit(bad?1:0);
