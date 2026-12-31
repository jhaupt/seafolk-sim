#!/usr/bin/env python3
"""The two plans of the boat on the guide's phone (site/plan-deck.webp, site/plan-below.webp): she seen from straight above, cut open at two heights.
Run it again whenever boat-vr.bin changes: python3 tools/guide_plans.py"""
import base64,functools,http.server,json,os,threading
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# meters: half the width, aft end, forward end, pixels to the meter; what is cut away above each height. guide.html has the same first three
W,A,F,K=3.4,-12.5,14.5,60; CUT={'deck':3.62,'below':2.12}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R+'/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-gl=angle','--use-angle=swiftshader','--no-sandbox']); p=b.new_page(viewport={'width':800,'height':600}); p.goto(f'http://127.0.0.1:{srv.server_port}/')
    p.wait_for_function('!!window.vr?.harbor',timeout=180000); p.click('#go'); p.evaluate('()=>{vr.moveTo(vr.bay.open)}'); p.wait_for_timeout(9000)
    u=p.evaluate("""async([W,A,F,K,CUT])=>{const T=await import('three'),R=vr.R,w=Math.round(2*W*K),h=Math.round((F-A)*K),rt=new T.WebGLRenderTarget(w,h,{samples:4}),px=new Uint8Array(w*h*4),out={};R.setAnimationLoop(null);vr.U.ex.value=1.5;for(const f of vr.fenders){f.o.visible=false;if(f.rope)f.rope.visible=false}
      let top=vr.rig;while(top.parent)top=top.parent;const hid=[];for(const o of top.children)if(o.visible&&(o===vr.rig||o.isPoints||o.matrixAutoUpdate===false&&o.type==='Group'&&o.children.length>12||!o.isMesh&&!o.isGroup)){o.visible=false;hid.push(o)}
      const bg=top.background;top.background=null;const c=new T.OrthographicCamera(-W,W,(F-A)/2,-(F-A)/2,.01,30);c.up.set(0,0,1);R.xr.enabled=false;R.setClearColor(0,0);
      for(const k in CUT){c.position.set(0,CUT[k],(A+F)/2);c.lookAt(0,0,(A+F)/2);c.updateMatrixWorld(true);R.setRenderTarget(rt);R.clear();R.render(top,c);R.readRenderTargetPixels(rt,0,0,w,h,px);const e=document.createElement('canvas');e.width=w;e.height=h;const x=e.getContext('2d'),im=x.createImageData(w,h);for(let j=0;j<h;j++)im.data.set(px.subarray((h-1-j)*w*4,(h-j)*w*4),j*w*4);x.putImageData(im,0,0);out[k]=e.toDataURL('image/webp',.82)}
      return out}""",[W,A,F,K,CUT])
    for k,v in u.items():
        f=f'{R}/site/plan-{k}.webp'; open(f,'wb').write(base64.b64decode(v.split(',')[1])); print(k,os.path.getsize(f)//1024,'KB')
    open(R+'/tests/plans.txt','w').write(str(os.path.getsize(R+'/site/boat-vr.bin'))+'\n') # which boat they show: tests/browser.py compares
    b.close()
