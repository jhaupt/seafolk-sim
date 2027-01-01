#!/usr/bin/env python3
"""The picture of the bays on the guide's phone (site/chart.webp), drawn from site/map.bin.
Run it again when the map grows: python3 tools/guide_chart.py"""
import base64,functools,http.server,os,threading
from playwright.sync_api import sync_playwright
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory=R+'/site')); threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/usr/bin/google-chrome'),args=['--use-gl=angle','--use-angle=swiftshader','--no-sandbox']); p=b.new_page(); p.goto(f'http://127.0.0.1:{srv.server_port}/')
    p.wait_for_function('!!window.vr?.shore',timeout=120000)
    u=p.evaluate("""()=>{const B=vr.bay,Y=B.base.raw().y,w=2400,h=Math.round(w*B.nz/B.nx),c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
      for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++,k+=4){const e=Y[Math.floor(j*B.nz/h)*B.nx+Math.floor(i*B.nx/w)],q=e>0?[238,218,160]:e>-21?[126,178,214]:e>-40?[168,206,230]:e>-90?[208,229,242]:[246,250,252];d[k]=q[0];d[k+1]=q[1];d[k+2]=q[2];d[k+3]=255}
      x.putImageData(im,0,0);return c.toDataURL('image/webp',.7)}""")
    open(R+'/site/chart.webp','wb').write(base64.b64decode(u.split(',')[1]))
    print(os.path.getsize(R+'/site/chart.webp')//1024,'KB')
    b.close()
