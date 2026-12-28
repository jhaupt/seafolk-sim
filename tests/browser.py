"""Opens the page in Chrome as a desktop visitor and in a simulated Quest, and uses it.

npm install;  pip install playwright;  python3 tests/browser.py
CHROME can name the browser (default /usr/bin/google-chrome). Software drawing is slow, so the page is stepped by hand.
Writes pictures to tests/out/ - look at them.
"""
import math,http.server,threading,functools,base64,os,gzip
from playwright.sync_api import sync_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); O=os.path.join(R,'tests','out'); os.makedirs(O,exist_ok=True); bad=[]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.join(R,'site'))); threading.Thread(target=srv.serve_forever,daemon=True).start(); URL=f'http://127.0.0.1:{srv.server_port}/'
def ok(n,v): print('ok  ' if v else 'FAIL',n); v or bad.append(n)
STEP="n=>{vr.R.setAnimationLoop(null);for(let i=0;i<n;i++)vr.float(1/30);for(let i=0;i<8;i++)vr.frame(performance.now()+i*30)}"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-sandbox'])
    def page(**k):
        p=b.new_context(**k).new_page(); p.set_default_timeout(180000); p.on('pageerror',lambda e:ok('page error: '+str(e),False)); return p
    p=page(viewport=dict(width=1280,height=800)); p.goto(URL); p.wait_for_function("!document.getElementById('go').disabled"); J=lambda n=1:p.evaluate(STEP,n)
    ok('the outside view at night is behind the first card',p.evaluate("!!vr.ui.orb&&vr.tm.set==='Moonlight'")); p.click('#go'); J(); p.wait_for_function('!!vr.harbor')
    # the light: it follows the clock until an hour is chosen, and the lamps come on after sunset
    ok('afternoon once aboard, '+p.evaluate('new Date(vr.now_()).toISOString()'),p.evaluate("vr.tm.set==='Afternoon'&&Math.abs(vr.now_()-Date.now())<864e5")); p.evaluate("vr.jump(0,'Now')"); ok('and the real time when asked',p.evaluate('Math.abs(vr.now_()-Date.now())<5'))
    L=p.evaluate("""async()=>{const z=m=>new Promise(r=>setTimeout(r,m)),o={};for(const h in vr.HOURS){vr.jump(vr.HOURS[h](),h);vr.frame(performance.now());o[h]=[vr.sky.sun.el,vr.U.day.value,vr.U.dusk.value,vr.sky.moon.lit,vr.sky.moon.el,vr.sky.stars.visible]}return o}""")
    print('     sun, brightness, lamps, moon lit, moon high, stars:',{k:[round(float(x),2) for x in v] for k,v in L.items()})
    ok('the hours do what they say',L['Afternoon'][1]>.8 and 4<L['Golden hour'][0]<7 and -1<L['Sunset'][0]<1.5 and L['Dusk'][2]==1 and L['Moonlight'][3]>.9 and L['Moonlight'][4]>15 and L['Dark night'][0]<-12 and L['Dark night'][5] and not L['Afternoon'][5])
    p.evaluate("vr.jump(Date.parse('2026-08-12T18:40Z'))"); J()
    # shadows: the light copy of her is made in a worker, drawn from the sun, not at dusk, and can be turned down
    p.wait_for_function('vr.shadow.ready',timeout=60000); print('     triangles that cast shadows',p.evaluate('vr.shadow.tris'))
    Q=p.evaluate("""()=>{const h=vr.shadow,o=[],f=()=>vr.frame(performance.now()),n=()=>{const a=h.draws;f();f();f();return h.draws-a};h.set=1;h.level=2;f();o.push(h.tris,n(),h.name);h.level=1;o.push(n(),h.name);h.level=0;o.push(n(),h.name,vr.U.shOn.value);h.level=2;vr.jump(vr.HOURS.Dusk());o.push(n());vr.jump(Date.parse('2026-08-12T18:40Z'));h.level=1;h.set=0;f();return o}""")
    ok('shadows: full, less, none, and none at dusk '+str(Q),2e4<Q[0]<3e5 and Q[1:]==[3,'full',3,'less',0,'none',0,0]); J(3); ok('opens in the outside view',p.evaluate('!!vr.ui.orb')); p.screenshot(path=O+'/start.png'); p.click('#go2 >> text=Below'); J(); p.screenshot(path=O+'/below.png'); ok('a visitor starts tied up in Port Jefferson, '+p.evaluate('vr.bay.starts[0][0]'),p.evaluate('vr.sim.mode')=='moored' and p.evaluate('vr.sim.lines.length')==4); p.evaluate('vr.moveTo(vr.bay.open)'); J(3); p.click('#go2 >> text=Set sail'); J(3)
    ok('nothing is automatic: she is steered and trimmed by hand',p.evaluate("!vr.sim.auto&&!vr.sim.trim&&Object.values(vr.sim.sails).every(q=>!q.auto&&q.want===1)")); p.evaluate("vr.sim.psi=(vr.sim.from+75)%360;vr.sim.u=2"); J(400); f=p.evaluate("[vr.sim.sails.main.ten[0],vr.sim.sails.main.b*57]"); h=p.locator('#list >> text=Haul').first
    for i in range(12): h.click(); J(8)
    J(200); g=p.evaluate("[vr.sim.sails.main.ten[0],vr.sim.sails.main.b*57]"); v=p.evaluate("vr.sim.u/.5144"); ok(f'the main boom stands at {f[1]:.0f} degrees with its sheet loose, {g[1]:.0f} hauled in, sheet {g[0]/9.81:.0f} kg, {v:.1f} kn',f[0]<50 and abs(f[1])>40 and abs(g[1])<20 and 20<g[0]/9.81<400); p.screenshot(path=O+'/byhand.png')
    p.keyboard.press('t'); ok('T asks for the autopilot first',not p.evaluate('vr.sim.auto')); p.evaluate('vr.crew(true);vr.pilot();vr.sim.want=vr.sim.psi'); p.evaluate("vr.moveTo(vr.bay.open)"); J(900); v=p.evaluate("vr.sim.u/.5144"); ok(f'sails with the crew and the autopilot, {v:.1f} kn',v>2.5); a=p.evaluate('vr.sim.u'); p.evaluate('vr.setThr(.6)'); J(600); w=p.evaluate('vr.sim.u'); ok(f'motorsailing: {a/.5144:.1f} to {w/.5144:.1f} kn, says '+p.locator('#say').inner_text(),w>a+.3 and p.evaluate('vr.sim.mode')=='sail' and 'Motorsailing' in p.locator('#say').inner_text()); p.evaluate('vr.setThr(0)')
    p.click('#go2 >> text=Outside'); J(3); p.screenshot(path=O+'/outside.png'); p.click('#go2 >> text=At the helm'); J(3); ok('seated',p.evaluate("!!vr.atHelm")); p.screenshot(path=O+'/helm.png')
    # the seated eye comes from seafolk.json's helmEye, or from the page when the file has none
    import json; D=json.load(open(os.path.join(R,'site','seafolk.json'))); EYE="(()=>{const w=vr.cam.getWorldPosition(vr.cam.position.clone());if(vr.mv.helm)w.applyMatrix4(vr.mv.helm.g.matrix.clone().invert());return w.toArray()})()"
    for name,e in(('helmEye in seafolk.json',[-.6,3.0,-1.2]),('no helmEye, the page has its own',None)):
        d={k:v for k,v in D.items() if k!='helmEye'}
        if e: d['helmEye']=e
        q=page(viewport=dict(width=1280,height=800)); q.route('**/seafolk.json*',lambda r,_,d=d:r.fulfill(json=d)); q.goto(URL); q.wait_for_function("!document.getElementById('go').disabled"); q.click('#go'); q.evaluate(STEP,1); q.click('#go2 >> text=At the helm'); q.evaluate(STEP,3)
        g=q.evaluate(EYE); w=e or [-.919,3.19,-1.66]; ok(f'{name}: eyes at '+', '.join(f'{v:.2f}' for v in g),max(abs(a-b) for a,b in zip(g,w))<.03); q.close()
    p.click('#go2 >> text=On deck'); J(3); p.screenshot(path=O+'/deck.png')
    c=p.evaluate("(()=>{for(let y=100;y<700;y+=8)for(let x=60;x<930;x+=8){const h=vr.under(x,y);if(h?.k==='sheet')return[x,y,h.o.q.k,h.o.i]}return null})()"); ok('finds a sheet under the pointer',c)
    if c:
        g="n=>vr.sim.sails[n[0]].len[n[1]]"; a=p.evaluate(g,c[2:]); p.mouse.move(c[0],c[1]); p.mouse.down(); p.mouse.move(c[0],c[1]-60,steps=5); p.mouse.up(); ok('dragging eases it',p.evaluate(g,c[2:])>a+.2)
    # docking: tied up in Port Jefferson, lines off, thruster, throttle, tied up again
    p.wait_for_function("!!vr.harbor"); p.click('#go2 >> text=Outside'); p.evaluate("vr.moveTo(vr.bay.starts[0])"); J(60); ok('starts tied up: '+p.locator('#say').inner_text(),p.evaluate("vr.sim.mode")=='moored' and p.evaluate("vr.sim.lines.length")==4); p.evaluate("vr.ui.orb.a=1;vr.ui.orb.d=28;vr.ui.orb.e=.3"); J(3); p.screenshot(path=O+'/dock.png')
    q=p.evaluate('vr.sim.psi'); p.click('#go2 >> text=Cast off'); p.keyboard.down('e'); p.evaluate("()=>{const r=vr.R.render;vr.R.render=()=>{};for(let i=0;i<240;i++){vr.frame(performance.now()+1e6+i*33)};vr.R.render=r}"); held=p.evaluate('vr.sim.bt'); p.keyboard.up('e'); p.evaluate("()=>{const r=vr.R.render;vr.R.render=()=>{};for(let i=0;i<30;i++)vr.frame(performance.now()+1.1e6+i*33);vr.R.render=r}"); d=p.evaluate('vr.sim.psi')-q; ok(f'holding E turns her bow {d:.0f} degrees to starboard',held<-.9 and d>3 and abs(p.evaluate('vr.sim.bt'))<.01)
    HOLD="n=>{const r=vr.R.render;vr.R.render=()=>{};for(let i=0;i<n;i++)vr.frame(performance.now()+(vr.T_=(vr.T_||2e6)+1e5)+i*33);vr.R.render=r}"
    def key(k,n=30): p.keyboard.down(k); p.evaluate(HOLD,n); p.keyboard.up(k)
    key('ArrowUp'); t=p.evaluate('vr.sim.throttle'); ok(f'the up arrow opens the throttle to {t:.2f}, shown as '+p.locator('#told').inner_text(),t>.2)
    # the rudder is its own control, on foot too, and stays where it is left
    p.click('#go2 >> text=Aft deck'); key('ArrowRight',45); p.evaluate(HOLD,150); w=p.evaluate('vr.sim.rud'); J(1); ok(f'the right arrow on the aft deck puts the rudder at {w:.0f} degrees and it stays, shown as '+p.locator('#told').inner_text(),5<w<30 and abs(w-p.evaluate('vr.sim.rud'))<.2 and 'starboard' in p.locator('#told').inner_text()); p.screenshot(path=O+'/aft.png')
    f=p.evaluate('vr.where();vr.feet.toArray()'); key('w',20); g=p.evaluate('vr.where();vr.feet.toArray()'); ok('W walks and leaves the rudder and throttle alone',max(abs(a-b) for a,b in zip(f,g))>.2 and abs(p.evaluate('vr.sim.rud')-w)<.2 and abs(p.evaluate('vr.sim.throttle')-t)<.01)
    p.click('#go2 >> text=Aft deck'); J(1); c=p.evaluate("(()=>{for(let y=690;y>200;y-=8)for(let x=360;x<930;x+=8){const h=vr.under(x,y);if(h?.k==='tiller')return[x,y]}return null})()"); ok(f'finds the tiller under the pointer {c}',c)
    if c: p.mouse.move(*c); p.mouse.down(); p.mouse.move(c[0]+90,c[1],steps=6); d=p.evaluate('vr.sim.wheel/10'); p.mouse.up(); ok(f'dragging the tiller to the right of the picture, her starboard side, asks for {d:.0f} degrees',d<w-3); p.keyboard.press('Slash'); J(2); ok('the ? key opens the Controls page',p.locator('#keys').is_visible() and 'rudder' in p.locator('#keys').inner_text()); p.click('#tabs >> text=Boat'); J(1)
    p.keyboard.press('Space'); ok('Space is neutral, rudder centered',p.evaluate('vr.sim.throttle')==0 and p.evaluate('vr.sim.wheel')==0)
    # a key whose release never arrives does not hold the rudder over
    LOST="k=>dispatchEvent(new KeyboardEvent('keydown',{code:k,bubbles:true}))"; REP="k=>dispatchEvent(new KeyboardEvent('keydown',{code:k,repeat:true,bubbles:true}))"
    p.evaluate(LOST,'ArrowRight'); p.evaluate("dispatchEvent(new MouseEvent('contextmenu',{bubbles:true}))"); ok('a right click lets go of the arrow key',not p.evaluate('vr.keys.ArrowRight'))
    p.evaluate(LOST,'ArrowRight'); p.evaluate(LOST,'ArrowLeft'); ok('the left arrow takes over from the right',not p.evaluate('vr.keys.ArrowRight') and p.evaluate('vr.keys.ArrowLeft')==1); p.keyboard.press('Space'); ok('Space lets go of everything',not p.evaluate('vr.keys.ArrowLeft') and p.evaluate('vr.sim.wheel')==0)
    p.evaluate(LOST,'ArrowRight'); p.evaluate(REP,'ArrowRight'); p.wait_for_timeout(1500); J(2); ok('an arrow key that has gone quiet is let go',not p.evaluate('vr.keys.ArrowRight')); p.keyboard.press('Space')
    ok('twelve lamps in the cabins, from lamps.bin made for this boat file',p.evaluate('vr.globes.length')==12 and f'"boat":{os.path.getsize(R+"/site/boat-vr.bin")},'.encode() in gzip.open(R+'/site/lamps.bin').read(200))
    # the lines hold her against the motor, one at a time
    p.evaluate('vr.moveTo(vr.bay.starts[0]);vr.setThr(.6)'); J(600); d=p.evaluate('Math.hypot(vr.sim.x-vr.bay.starts[0][1],vr.sim.z-vr.bay.starts[0][2])'); ok(f"60% ahead on four lines: {d:.1f} m from her berth, says "+p.locator('#say').inner_text(),d<1.5 and p.evaluate("vr.sim.lines.length")==4); p.screenshot(path=O+'/lines.png')
    p.click('#tabs >> text=Boat'); J(1)
    for k in('Bow line','Stern line','Stern spring'): p.click(f'#list >> text={k}'); J(1)
    J(2); ok('casts off three of them: '+p.locator('#say').inner_text(),p.evaluate("vr.sim.lines.map(l=>l.k).join()")=='fore'); p.evaluate('vr.sim.wheel=-300*Math.sign(vr.sim.lines[0].p[0])'); J(450); a=p.evaluate("vr.sim.psi")-229; ok(f'swings {a:.0f} degrees on the bow spring',abs(a)>8); p.screenshot(path=O+'/spring.png')
    p.click('#list >> text=Bow spring'); J(2); ok('last line off, she is under power',p.evaluate("vr.sim.mode")=='motor'); p.evaluate('vr.setThr(0);vr.moveTo(vr.bay.starts[0])'); J(2)
    # the buoy course: through gate 1 under power
    ok('the course points to gate 1: '+p.locator('#gate').inner_text(),'Gate 1 of 8' in p.locator('#gate').inner_text())
    p.evaluate("{const g=vr.course.gates[0],s=vr.sim;s.x=g.x-g.d[0]*40;s.z=g.z-g.d[1]*40;s.psi=s.want=(Math.atan2(-g.d[0],g.d[1])*180/Math.PI+360)%360;s.u=3;s.throttle=.7;s.auto=true}"); J(2); p.screenshot(path=O+'/gate.png'); p.evaluate("()=>{for(let i=0;i<500;i++){vr.float(1/30);vr.race()}}"); J(2); ok('through gate 1, next is '+str(p.evaluate('vr.course.next+1')),p.evaluate('vr.course.next')==1)
    p.evaluate("vr.moveTo(vr.bay.starts[0]);vr.castOff()"); J(2); p.click('#go2 >> text=Tie up'); J(2); ok('ties up again',p.evaluate("vr.sim.mode")=='moored')
    # off the boat, on foot
    ok('six places on the map: '+', '.join(p.evaluate('vr.bay.starts.map(q=>q[0])')),p.evaluate('vr.bay.starts.length')==6)
    WHERE="(()=>{const l=vr.land;return l?vr.ash.top(l.x,l.z,l.y).k:'aboard'})()"; GO="n=>{vr.ui.orb=null;vr.yaw=vr.pitch=0;vr.go(vr.PLACES.find(q=>q[0]===n));vr.frame(performance.now())}"
    p.evaluate(GO,'Ashore'); J(3); ok('ashore she stands on '+p.evaluate(WHERE),p.evaluate(WHERE)=='dock'); p.screenshot(path=O+'/ashore.png'); a=p.evaluate('[vr.land.x,vr.land.z]'); p.evaluate('vr.keys.KeyS=1'); J(60); p.evaluate('vr.keys.KeyS=0'); b_=p.evaluate('[vr.land.x,vr.land.z]'); ok(f'and walks {math.dist(a,b_):.1f} m',math.dist(a,b_)>.25)
    p.evaluate(GO,'From the water'); J(3); ok('and on '+p.evaluate(WHERE),p.evaluate(WHERE)=='water'); p.screenshot(path=O+'/onwater.png'); p.evaluate(GO,'Cockpit'); J(2); ok('and is aboard again',p.evaluate(WHERE)=='aboard')
    p.evaluate("vr.moveTo(vr.bay.starts[3])"); J(3); ok('tied up in Greenport',p.evaluate("vr.sim.mode==='moored'&&vr.sim.lines.length===4")); p.evaluate("vr.moveTo(vr.bay.starts[0])"); J(2); p.evaluate("vr.ui.orb||vr.chase()")
    ok('no controls box, and the rudder is on the Boat page',p.locator('#dock').count()==0 and p.locator('#dash input').count()==0); ok('VMG in the data box: '+p.locator('#n6').inner_text(),'kn' in p.locator('#n6').inner_text())
    p.click('#tabs >> text=Boat'); J(1); a=p.evaluate('vr.sim.fend.stbd'); p.click('#list >> text=Fenders stbd'); J(2); ok('fenders to starboard go in and out',p.evaluate('vr.sim.fend.stbd')!=a and p.evaluate("vr.fenders.find(f=>f[0]==='stbd')[1].visible")!=a)
    # her own lights
    for t in('Running','Steaming','Deck'): p.click(f'#list >> text={t}: off'); J(2)
    ok('running, steaming and deck lights go on',p.evaluate('vr.lights.run&&vr.lights.steam&&vr.U.flood.value===1'))
    ok('from the port bow: red and white, not green or the stern light',p.evaluate("(()=>{vr.ui.orb={a:.8,e:.15,d:25};vr.frame(performance.now()+9e6);const L=vr.lights;L.update(vr.out.matrix.clone().invert());return L.seen.filter(q=>q.a>.6).length})()")==2)
    # the anchor, by hand
    p.evaluate("vr.moveTo(vr.bay.open)"); J(2); p.click('#list >> text=Drop the anchor'); J(500); a=p.evaluate('vr.sim.anc'); ok(f"drops the anchor, {a['out']:.0f} m of chain for {a['h']:.1f} m, and neither motor nor sails change",a['out']>=a['h'] and p.evaluate("vr.sim.mode")=='motor')
    for _ in range(3): p.click('#list >> text=Let out 5 m')
    J(700); b_=p.evaluate('vr.sim.anc.out'); ok(f'lets out chain, {b_:.0f} m: '+p.evaluate("[...document.querySelectorAll('#list button')].find(b=>/times the depth/.test(b.textContent))?.textContent||''"),abs(b_-a['out']-15)<1)
    p.click('#list >> text=Haul the anchor up'); J(3500); ok('and hauls it up',p.evaluate('vr.sim.anc===null')); p.evaluate("vr.moveTo(vr.bay.starts[0])"); J(2)
    # a helm station with the mouse
    p.click('#tabs >> text=World'); J(1); ok('World has headings, and the field of view only there',p.locator('#list h3').count()==4 and p.locator('#fovl').is_visible()); p.click('#list >> text=Helm, port side'); J(3); p.screenshot(path=O+'/console.png')
    AT="k=>{const q=vr.ST.parts.find(p=>p.kind===k&&p.side==='port'),v=(k==='wheel'?q.m.o.clone().add({x:.2,y:0,z:0}):q.at.clone()).project(vr.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}"
    c=p.evaluate(AT,'wheel'); p.mouse.move(*c); p.mouse.down(); p.mouse.up(); J(2); ok('without control the wheel stays put: '+p.locator('#say').inner_text(),p.evaluate('vr.sim.wheel')==0 and 'Take control' in p.locator('#say').inner_text())
    c=p.evaluate(AT,'take control'); p.mouse.move(*c); p.mouse.down(); p.mouse.up(); c=p.evaluate(AT,'wheel'); p.mouse.move(*c); p.mouse.down(); p.mouse.move(c[0]-20,c[1]+100,steps=8); p.mouse.up(); ok(f"with control it turns: {p.evaluate('vr.sim.wheel/10'):.0f} degrees",abs(p.evaluate('vr.sim.wheel'))>20); p.keyboard.press('Space'); p.click('#tabs >> text=Boat'); J(1)
    # sounds, a soft bump, and a hard one that ends the game
    p.evaluate("vr.sound();vr.sim.hits.push({v:.3,soft:true,q:{k:2},t:vr.sim.t})"); J(3); ok('a soft bump is only a bump',not p.evaluate('!!vr.over')); p.evaluate("vr.sim.lines[0].T=9e3;vr.sim.hits.push({v:2.5,soft:false,q:{k:2},t:vr.sim.t})"); J(3); ok('a hard one is game over: '+p.locator('#ot').inner_text(),p.locator('#over').is_visible()); p.screenshot(path=O+'/over.png'); p.click('#o2'); J(3); ok('starts again nearby, adrift in neutral',p.evaluate("vr.sim.mode==='motor'&&!vr.sim.throttle&&!vr.over") and not p.locator('#over').is_visible())
    p.context.close()
    p=page(viewport=dict(width=1000,height=640)); p.add_init_script(path=R+'/node_modules/iwer/build/iwer.min.js'); p.add_init_script("window.xrd=new IWER.XRDevice(IWER.metaQuest3);xrd.installRuntime({forceInstall:true})")
    p.goto(URL); p.wait_for_function("!document.getElementById('go').disabled"); p.click('#go'); p.wait_for_timeout(12000); ok('enters VR with the controls page open',p.evaluate('vr.panel.visible')); p.evaluate('vr.panel.visible=false'); ok('enters VR, aboard',p.evaluate("vr.R.xr.isPresenting&&!vr.ui.orb"))
    r=p.evaluate("""async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms)),s=vr.sim;s.kn=14;vr.moveTo(vr.bay.open);vr.crew(true);s.auto=true;vr.start('sail');for(let k=0;k<900;k++)vr.float(1/30);
      const c=vr.hands.find(h=>h.userData.side==='right'),q=xrd.controllers.right;vr.go(['a',[-1.9,2.75,-2.6],160]);await z(900);const r=vr.ropes.find(r=>r.q.k==='jib'&&r.i===1),L=r.q.len[1];
      const put=v=>{const l=v.clone().applyMatrix4(vr.rig.matrixWorld.clone().invert());q.position.set(l.x,l.y,l.z)},at=r.pts[15].clone(),aw=at.clone().sub(r.lead).normalize();put(at);await z(900);q.updateButtonValue('trigger',1);await z(900);const held=!!c.userData.line;for(let i=1;i<=6;i++){put(at.clone().addScaledVector(aw,i*.07));await z(500)}q.updateButtonValue('trigger',0);return[held,L-r.q.len[1]]}"""); ok('takes hold of the jib sheet',r[0]); ok(f'hauls it in {r[1]:.2f} m',r[1]>.1); p.screenshot(path=O+'/vr.png')
    # the tiller by hand, then the left trigger and stick
    r=p.evaluate('''async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms)),s=vr.sim,q=xrd.controllers.right,l=xrd.controllers.left;vr.go(vr.PLACES.find(p=>p[0]==='Aft deck'));await z(900);s.auto=false;s.wheel=s.rud=0;await z(4000);vr.tillerLine();
      const put=v=>{const a=v.clone().applyMatrix4(vr.rig.matrixWorld.clone().invert());q.position.set(a.x,a.y,a.z)},at=vr.tl.B.clone(),o=[];put(at);await z(700);q.updateButtonValue('squeeze',1);await z(700);o.push(vr.hands.some(c=>c.userData.grab?.t),vr.cuff.visible);for(let i=1;i<=5;i++){put(at.clone().setX(at.x+i*.12));await z(500)}await z(1500);o.push(s.rud,s.bt);q.updateButtonValue('squeeze',0);await z(600);o.push(vr.hands.some(c=>c.userData.grab));await z(1500);o.push(s.rud);
      s.wheel=0;const f=(vr.where(),vr.feet.clone());l.updateButtonValue('trigger',1);l.updateAxes('thumbstick',-1,0);await z(6000);l.updateAxes('thumbstick',0,0);l.updateButtonValue('trigger',0);await z(900);vr.where();o.push(s.wheel/10,vr.feet.distanceTo(f));const g=vr.feet.clone(),w=s.wheel;l.updateAxes('thumbstick',0,-1);await z(5000);l.updateAxes('thumbstick',0,0);vr.where();o.push(vr.feet.distanceTo(g),s.wheel===w);for(const b of['trigger','squeeze']){vr.go(vr.PLACES.find(p=>p[0]==='Aft deck'));s.wheel=0;await z(5000);vr.tillerLine();put(vr.tl.B);await z(900);o.push(vr.glow.visible&&/^Tiller/.test(vr.tip));q.updateButtonValue(b,1);await z(900);o.push(vr.hands.some(c=>c.userData.grab?.t));q.updateButtonValue(b,0);await z(900)}return o}''')
    ok('the tiller lights up, and trigger and grip both take it',all(r[10:14]))
    ok('takes the tiller with the grip',r[0] and r[1]); ok(f'pushes it .6 m to port: rudder {r[2]:.0f} degrees to starboard, no thruster',7<r[2]<25 and abs(r[3])<.01); ok(f'lets go, it stays at {r[5]:.0f}',not r[4] and abs(r[5]-r[2])<2); ok(f'left trigger and stick: rudder {r[6]:.0f}, feet moved {r[7]:.2f} m',r[6]<-.5 and r[7]<.1); ok(f'stick alone walks {r[8]:.2f} m and leaves the rudder',r[8]>.2 and r[9]); p.screenshot(path=O+'/vrtiller.png')
    # the port helm station by hand: a finger on Take control, the wheel with the trigger, the lever with the grip, a finger on the thruster, the guard and Stop
    r=p.evaluate('''async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms)),s=vr.sim,q=xrd.controllers.right,V=vr.feet.constructor;vr.go(vr.PLACES.find(p=>p[0]==='Helm, port side'));s.auto=false;s.wheel=0;s.throttle=0;vr.ST.ctl='';await z(900);
      const P=k=>vr.ST.parts.find(p=>p.kind===k&&p.side==='port'),h=()=>vr.hands.find(h=>h.userData.side==='right'),o=[],tip=()=>new V(0,0,-.03).applyQuaternion(h().getWorldQuaternion(h().quaternion.clone())),put=v=>{const a=v.clone().sub(tip()).applyMatrix4(vr.rig.matrixWorld.clone().invert());q.position.set(a.x,a.y,a.z)};
      put(P('take control').at);await z(900);o.push(vr.ST.ctl);const away=P('take control').at.clone().add(new V(0,.0,-.25));put(away);await z(500);
      const w=P('wheel').m,rim=a=>{const n=w.k,x=new V(1,0,0).addScaledVector(n,-n.x).normalize(),y=n.clone().cross(x);return w.o.clone().addScaledVector(x,Math.cos(a)*w.r).addScaledVector(y,Math.sin(a)*w.r).add(tip())};put(rim(0));await z(700);q.updateButtonValue('trigger',1);await z(700);o.push(!!h().userData.grab?.w);for(let a=0;a>=-1.05;a-=.15){put(rim(a));await z(260)}await z(500);q.updateButtonValue('trigger',0);await z(500);o.push(s.wheel/10);
      const t=P('throttle'),g=t.at.clone();put(g);await z(700);q.updateButtonValue('squeeze',1);await z(700);for(let i=1;i<=6;i++){put(g.clone().sub(t.m.o).applyAxisAngle(t.m.k,.6*i/6).add(t.m.o));await z(260)}await z(500);q.updateButtonValue('squeeze',0);await z(500);o.push(s.throttle);
      put(away);await z(500);put(P('thruster to port').at);await z(900);o.push(s.bow);put(away);await z(700);o.push(s.bow);
      put(P('stop').at);await z(900);o.push(s.throttle);put(P('stop guard').at);await z(500);q.updateButtonValue('trigger',1);await z(500);q.updateButtonValue('trigger',0);await z(1200);o.push(P('stop guard').on);put(away);await z(600);put(P('stop').at);await z(900);o.push(s.throttle);put(away);await z(500);return o}'''); p.screenshot(path=O+'/station.png')
    ok('a finger on Take control gives the port station control',r[0]=='port'); ok(f'turning the wheel clockwise by hand asks for {r[2]:.0f} degrees to starboard',r[1] and 4<r[2]<12); ok(f'lifting the lever with the grip: {r[3]*100:.0f}% ahead',.3<r[3]<.8)
    ok('a finger on the thruster button runs it, and it stops',r[4]==1 and r[5]==0); ok('Stop does nothing under its guard, and stops the motor once that is lifted',r[6]==r[3] and r[7]==1 and r[8]==0)
    # every page of the headset's menu, the chart on it, and game over
    r=p.evaluate("(()=>{const o=[];for(const i of[0,1,2,3,5]){vr.page=i;vr.paint();o.push(vr.buttons().length)}vr.page=3;vr.paint();vr.buttons().find(b=>/chart/.test(b.t)).f();vr.paint();vr.buttons().find(b=>b.map).f();vr.paint();return[o,vr.buttons().map(b=>b.t).join('|')]})()"); ok('the chart on the headset menu: '+r[1][-60:],'Move her here' in r[1] and 'deep' in r[1])
    p.evaluate("vr.wreck({v:2,soft:false,q:{k:2}})"); p.wait_for_timeout(2500); p.screenshot(path=O+'/vrover.png'); p.evaluate("xrd.controllers.right.updateButtonValue('trigger',1)"); p.wait_for_timeout(2500); p.evaluate("xrd.controllers.right.updateButtonValue('trigger',0)"); ok('in the headset the trigger starts again at the wharf',p.evaluate("!vr.over&&vr.sim.mode==='moored'")); b.close()
print('all good' if not bad else 'problems: '+', '.join(bad)); raise SystemExit(bool(bad))
