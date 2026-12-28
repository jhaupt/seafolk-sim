"""Opens the page in Chrome as a desktop visitor and in a simulated Quest, and uses it.

npm install;  pip install playwright;  python3 tests/browser.py
CHROME can name the browser (default /usr/bin/google-chrome). Software drawing is slow, so the page is stepped by hand.
Writes pictures to tests/out/ - look at them.
"""
import http.server,threading,functools,base64,os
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
    p.click('#go'); J(); p.wait_for_function('!!vr.harbor'); J(3); ok('opens in the outside view',p.evaluate('!!vr.ui.orb')); p.screenshot(path=O+'/start.png'); p.click('#go2 >> text=Below'); J(); p.screenshot(path=O+'/below.png'); ok('a visitor starts tied up in Port Jefferson, '+p.evaluate('vr.bay.starts[0][0]'),p.evaluate('vr.sim.mode')=='moored' and p.evaluate('vr.sim.lines.length')==4); p.evaluate('vr.moveTo(vr.bay.starts[1])'); J(3); p.click('#go2 >> text=Set sail'); J(900); v=p.evaluate("vr.sim.u/.5144"); ok(f'sails, {v:.1f} kn',v>2.5)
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
    q=p.evaluate('vr.sim.psi'); p.click('#go2 >> text=Cast off'); b_=p.locator('#ts').bounding_box(); p.mouse.move(b_['x']+20,b_['y']+20); p.mouse.down(); p.evaluate("()=>{const r=vr.R.render;vr.R.render=()=>{};for(let i=0;i<240;i++){vr.frame(performance.now()+1e6+i*33)};vr.R.render=r}"); held=p.evaluate('vr.sim.bt'); p.mouse.up(); p.evaluate("()=>{const r=vr.R.render;vr.R.render=()=>{};for(let i=0;i<30;i++)vr.frame(performance.now()+1.1e6+i*33);vr.R.render=r}"); d=p.evaluate('vr.sim.psi')-q; ok(f'holding the thruster button turns her bow {d:.0f} degrees to starboard',held<-.9 and d>3 and abs(p.evaluate('vr.sim.bt'))<.01)
    p.keyboard.down('w'); p.evaluate("()=>{const r=vr.R.render;vr.R.render=()=>{};for(let i=0;i<30;i++)vr.frame(performance.now()+2e6+i*33);vr.R.render=r}"); p.keyboard.up('w'); t=p.evaluate('vr.sim.throttle'); ok(f'W opens the throttle to {t:.2f}, shown as '+p.locator('#tl').inner_text(),t>.2); p.keyboard.press('Space'); ok('Space is neutral',p.evaluate('vr.sim.throttle')==0)
    # the lines hold her against the motor, one at a time
    p.evaluate('vr.moveTo(vr.bay.starts[0]);vr.setThr(.6)'); J(600); d=p.evaluate('Math.hypot(vr.sim.x-vr.bay.starts[0][1],vr.sim.z-vr.bay.starts[0][2])'); ok(f"60% ahead on four lines: {d:.1f} m from her berth, says "+p.locator('#say').inner_text(),d<1.5 and p.evaluate("vr.sim.lines.length")==4); p.screenshot(path=O+'/lines.png')
    for k in(0,1,3): p.locator('#ln button').nth(k).click()
    J(2); ok('casts off three of them: '+p.locator('#say').inner_text(),p.evaluate("vr.sim.lines.map(l=>l.k).join()")=='fore'); p.evaluate('vr.sim.wheel=-300*Math.sign(vr.sim.lines[0].p[0])'); J(450); a=p.evaluate("vr.sim.psi")-229; ok(f'swings {a:.0f} degrees on the bow spring',abs(a)>12); p.screenshot(path=O+'/spring.png')
    p.locator('#ln button').nth(2).click(); J(2); ok('last line off, she is under power',p.evaluate("vr.sim.mode")=='motor'); p.evaluate('vr.setThr(0);vr.moveTo(vr.bay.starts[0])'); J(2)
    # the buoy course: through gate 1 under power
    ok('the course points to gate 1: '+p.locator('#gate').inner_text(),'Gate 1 of 8' in p.locator('#gate').inner_text())
    p.evaluate("{const g=vr.course.gates[0],s=vr.sim;s.x=g.x-g.d[0]*40;s.z=g.z-g.d[1]*40;s.psi=s.want=(Math.atan2(-g.d[0],g.d[1])*180/Math.PI+360)%360;s.u=3;s.throttle=.7;s.auto=true}"); J(2); p.screenshot(path=O+'/gate.png'); p.evaluate("()=>{for(let i=0;i<500;i++){vr.float(1/30);vr.race()}}"); J(2); ok('through gate 1, next is '+str(p.evaluate('vr.course.next+1')),p.evaluate('vr.course.next')==1)
    p.evaluate("vr.moveTo(vr.bay.starts[0]);vr.castOff()"); J(2); p.click('#go2 >> text=Tie up'); J(2); ok('ties up again',p.evaluate("vr.sim.mode")=='moored')
    p.context.close()
    p=page(viewport=dict(width=1000,height=640)); p.add_init_script(path=R+'/node_modules/iwer/build/iwer.min.js'); p.add_init_script("window.xrd=new IWER.XRDevice(IWER.metaQuest3);xrd.installRuntime({forceInstall:true})")
    p.goto(URL); p.wait_for_function("!document.getElementById('go').disabled"); p.click('#go'); p.wait_for_timeout(12000); ok('enters VR, aboard',p.evaluate("vr.R.xr.isPresenting&&!vr.ui.orb"))
    r=p.evaluate("""async()=>{const z=ms=>new Promise(r=>setTimeout(r,ms)),s=vr.sim;s.kn=14;vr.moveTo(vr.bay.starts[1]);vr.start('sail');for(let k=0;k<900;k++)vr.float(1/30);
      const c=vr.hands.find(h=>h.userData.side==='right'),q=xrd.controllers.right;vr.go(['a',[-1.9,2.75,-2.6],160]);await z(900);const r=vr.ropes.find(r=>r.q.k==='outer_jib'&&r.i===1),L=r.q.len[1];
      const put=v=>{const l=v.clone().applyMatrix4(vr.rig.matrixWorld.clone().invert());q.position.set(l.x,l.y,l.z)},at=r.pts[15].clone(),aw=at.clone().sub(r.lead).normalize();put(at);await z(900);q.updateButtonValue('trigger',1);await z(900);const held=!!c.userData.line;for(let i=1;i<=6;i++){put(at.clone().addScaledVector(aw,i*.07));await z(500)}q.updateButtonValue('trigger',0);return[held,L-r.q.len[1]]}"""); ok('takes hold of the jib sheet',r[0]); ok(f'hauls it in {r[1]:.2f} m',r[1]>.1); p.screenshot(path=O+'/vr.png'); b.close()
print('all good' if not bad else 'problems: '+', '.join(bad)); raise SystemExit(bool(bad))
