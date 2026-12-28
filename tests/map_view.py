"""Pictures of the map from several places, by day and by night, written to tests/out/. python3 tests/map_view.py
Draws on the graphics card when there is one. SOFT=1 forces software drawing."""
import http.server,threading,functools,os
from playwright.sync_api import sync_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'); O=os.path.join(R,'tests','out'); os.makedirs(O,exist_ok=True); bad=[]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=os.path.join(R,'site'))); threading.Thread(target=srv.serve_forever,daemon=True).start(); URL=f'http://127.0.0.1:{srv.server_port}/'
def ok(n,v): print('ok  ' if v else 'FAIL',n); v or bad.append(n)
STEP="n=>{vr.R.setAnimationLoop(null);for(let i=0;i<n;i++)vr.float(1/30);for(let i=0;i<30;i++)vr.frame(performance.now()+i*30)}"
G=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'] if os.environ.get('SOFT') else ['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist']
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=G+['--no-sandbox'])
    p=b.new_page(viewport=dict(width=1280,height=800)); p.set_default_timeout(120000); p.on('pageerror',lambda e:ok('page error: '+str(e),False)); p.on('console',lambda m:m.type in('error','warning') and print('  ',m.type,m.text[:600]))
    p.goto(URL); p.wait_for_function("!document.getElementById('go').disabled"); p.evaluate("vr.jump(Date.parse('2026-08-12T18:40Z'))"); p.click('#go'); ok('map loaded',p.evaluate("!!vr.shore")); print(p.evaluate("(()=>{const g=vr.R.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return g.getParameter(e.UNMASKED_RENDERER_WEBGL)})()"))
    def shot(n,js,k=20): p.evaluate(js); p.evaluate(STEP,k); p.screenshot(path=f'{O}/map_{n}.png'); print(n,p.evaluate("[vr.shore.tiles(),vr.shore.tris,vr.R.info.render.calls,vr.R.info.render.triangles,vr.sim.depth.toFixed(1),JSON.stringify(vr.town.stat)]"))
    at=lambda lon,lat,psi,extra='':f"(()=>{{const s=vr.sim;vr.moveTo(['',...vr.bay.xz({lon},{lat})]);s.psi=s.want={psi};{extra}}})()"
    p.wait_for_function("!!vr.town",timeout=60000); p.wait_for_function('!!vr.harbor'); ok('Port Jefferson first on the map menu',p.evaluate("vr.bay.starts[0][0]").startswith('Port Jefferson')); p.evaluate("vr.moveTo(vr.bay.open);vr.start('anchor');vr.ui.orb||vr.chase()"); p.evaluate(STEP,30*300); ok('five minutes at anchor off New Suffolk without touching',p.evaluate('vr.sim.ground')==0); shot('new_suffolk','vr.ui.orb.a=1.2;vr.ui.orb.d=45;vr.ui.orb.e=.2')
    p.evaluate("()=>{vr.crew(true);vr.sim.auto=true;vr.start('sail');for(let i=0;i<30*240;i++)vr.float(1/30)}"); ok(f"sets sail from there and stays afloat four minutes, heading {p.evaluate('vr.sim.psi'):.0f}, {p.evaluate('Math.hypot(vr.sim.x-vr.bay.open[1],vr.sim.z-vr.bay.open[2])'):.0f} m off",p.evaluate('vr.sim.ground')==0)
    p.evaluate("vr.moveTo(['',...vr.bay.deep(...vr.bay.xz(-72.5,40.935),4)]);vr.ui.orb=null")
    shot('start',"vr.start('sail');vr.ui.orb||vr.chase()",60)
    shot('robins',at(-72.4475,40.955,300,"vr.ui.orb.a=1.2;vr.ui.orb.d=45"))
    shot('greenport',at(-72.352,41.098,45,"vr.ui.orb.a=3.6;vr.ui.orb.e=.12"))
    shot('high',at(-72.352,41.098,45,"vr.ui.orb.d=140;vr.ui.orb.e=.6"))
    shot('gut',at(-72.225,41.150,20,"vr.ui.orb.a=3.3;vr.ui.orb.d=35;vr.ui.orb.e=.1"))
    shot('buoy',"(()=>{const q=vr.shore.all.find(q=>q.s==='pillar'),s=vr.sim;vr.start('motor');vr.ui.orb=null;vr.go(vr.PLACES.find(p=>p[0]==='Foredeck'));s.x=q.x-22;s.z=q.z+9;s.psi=0;vr.yaw=-Math.PI/2-2})()",3)
    shot('helm',at(-72.40,40.985,60,"vr.start('sail');vr.sit()"))
    p.evaluate("vr.openChart(true)"); p.evaluate(STEP,8); p.wait_for_timeout(300); p.screenshot(path=O+'/map_chart.png'); p.evaluate("vr.cv_.m=6"); p.evaluate(STEP,8); p.screenshot(path=O+'/map_chart_near.png')
    c=p.locator('#cc').bounding_box(); p.mouse.click(c['x']+c['width']/2+90,c['y']+c['height']/2); p.wait_for_timeout(100); ok('chart answers a tap: '+p.locator('#cp span').inner_text(),p.locator('#cp').is_visible())
    if p.locator('#cp button').is_visible(): x=p.evaluate('vr.sim.x'); p.click('#cp button'); ok('moves her there',abs(p.evaluate('vr.sim.x')-x)>200)
    p.evaluate("vr.openChart(false)")
    shot('night',at(-72.352,41.098,45,"if(vr.atHelm)vr.sit();vr.ui.orb||vr.chase();vr.jump(Date.parse('2026-08-28T02:30Z'));vr.ui.orb.a=3.6;vr.ui.orb.e=.1"))
    p.evaluate("vr.jump(Date.parse('2026-08-12T18:40Z'))"); p.evaluate("(()=>{const s=vr.sim;s.mode='motor';s.throttle=.6;s.auto=true;const[x,z]=vr.bay.xz(-72.5,40.905);vr.moveTo(['',x,z]);s.psi=s.want=180})()"); p.evaluate("()=>{for(let i=0;i<30*400&&vr.sim.ground<.02;i++)vr.float(1/30)}"); p.evaluate(STEP,90); ok('runs aground on the south shore, says: '+p.locator('#say').inner_text(),p.evaluate('vr.sim.ground')>.01); p.screenshot(path=O+'/map_aground.png')
    p.click('#go2 >> text=Refloat'); p.evaluate(STEP,30); ok('refloats',p.evaluate('vr.sim.ground')==0 and p.evaluate('vr.sim.depth')>3)
    q=b.new_context(**pw.devices['Pixel 7']).new_page(); q.on('pageerror',lambda e:ok('phone page error: '+str(e),False)); q.goto(URL); q.wait_for_function("!document.getElementById('go').disabled"); q.click('#go'); q.evaluate("vr.ui.orb||vr.chase()"); q.evaluate(STEP,8); q.screenshot(path=O+'/map_phone.png'); q.evaluate("vr.openChart(true)"); q.evaluate(STEP,8); q.screenshot(path=O+'/map_phone_chart.png')
    b.close()
print('all good' if not bad else 'problems: '+', '.join(bad)); raise SystemExit(bool(bad))
