# Draws the thunderhead that bigsky.js shows in the distance: a cloud 34 km wide and 14 km tall, worked out once here and kept as a picture, site/thunderhead.jpg.
# Upper half: how much light it sends back when the sun stands to the left (red), to the right (green) and behind the viewer (blue). Lower half: how thick it is (red), light from the open sky (green), sun from behind the cloud (blue).
# python3 tools/textures/thunderhead.py   (needs Chrome, like the browser test)
import base64,io,pathlib
from PIL import Image
from playwright.sync_api import sync_playwright
W,H=1024,432
FS='''#version 300 es
precision highp float;out vec4 o;uniform vec2 res;uniform int pass_;uniform vec2 off;
float h(vec3 p){p=fract(p*.3183099+vec3(.71,.113,.419));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h(p),h(p+vec3(1,0,0)),f.x),mix(h(p+vec3(0,1,0)),h(p+vec3(1,1,0)),f.x),f.y),mix(mix(h(p+vec3(0,0,1)),h(p+vec3(1,0,1)),f.x),mix(h(p+vec3(0,1,1)),h(p+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p,int k){float a=.5,s=0.;for(int i=0;i<k;i++){s+=a*n(p);p=p*2.03+vec3(3.1,1.7,9.2);a*=.5;}return s;}
// heaps: round heads, like a cauliflower
float heap(vec3 p){float d=9.;vec3 i=floor(p),f=fract(p);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int z=-1;z<2;z++){vec3 g=vec3(x,y,z);vec3 r=g+vec3(h(i+g),h(i+g+31.),h(i+g+67.))-f;d=min(d,dot(r,r));}return 1.-sqrt(d);}
// km: x to the right, y up, z toward the viewer
float dens(vec3 p,int k){if(p.y<.9||p.y>14.)return 0.;
 vec3 w=p+vec3(fbm(p*.35,3)-.45,0.,fbm(p*.35+20.,3)-.45)*1.8;float d=-1.;
 // towers: x, z, radius at the base, top
 vec4 T[7]=vec4[7](vec4(-1.,0.,3.6,12.6),vec4(-4.6,.6,2.5,9.2),vec4(-7.4,-.3,1.9,6.2),vec4(-9.8,.8,1.5,4.0),vec4(2.6,-.6,2.6,10.4),vec4(-3.,2.2,2.,7.0),vec4(-12.,0.,1.1,2.6));
 for(int i=0;i<7;i++){vec4 t=T[i];float u=(w.y-.9)/(t.w-.9);if(u>1.15)continue;float lean=1.5*u*u;float r=t.z*(1.-.30*u)*sqrt(max(0.,1.-pow(max(0.,u-.55)/.52,2.)));d=max(d,(r-length(vec2(w.x-t.x-lean,(w.z-t.y)*1.1)))/t.z);}
 float he=heap(p*.62)*.55+heap(p*1.35+7.)*.30+heap(p*2.9+3.)*(k>4?.17:.10);
 float c=smoothstep(0.,.10,d*1.35+(he-.62)*.95);
 // the anvil: ice, smooth and streaky, carried off to the right by the wind up there
 float ax=p.x-.5,far=ax>0.?ax/15.:-ax/6.5,z=length(vec2(max(far,0.),p.z/6.));vec3 e_=vec3(p.x*.30,p.y*.9,p.z*.45);float s=fbm(e_+fbm(e_*1.7,3)*1.2,k),top=13.2+.5*(s-.5)-.7*far*far,th=mix(3.4,1.5,smoothstep(0.,.45,far))*(.15+1.75*s)*(.75+.7*fbm(vec3(p.x*.9,1.,p.z*.8),3));
 float in_=min((top-p.y)/.30,(p.y-top+th)/(.35+.8*th));float a=smoothstep(0.,1.,in_)*smoothstep(1.12,.45,z+(s-.5)*1.5)*mix(.60,.22,smoothstep(.1,.9,far))*(.55+.9*fbm(p*vec3(.55,1.1,1.6)+9.,k));
 // hangs down in fringes under the anvil
 float base=smoothstep(1.05,1.75,p.y+.75*fbm(p*.9,4));
 return max(c*2.6,a)*base;}
float shadow(vec3 p,vec3 l){float s=0.,t=.12;for(int i=0;i<14;i++){s+=dens(p+l*t,3)*(.12+t*.26);t+=.12+t*.26;}return s;}
float both(float s){return .72*exp(-s*1.5)+.28*exp(-s*.22);}
void main(){vec2 uv=(gl_FragCoord.xy+off)/res;vec3 p=vec3((uv.x-.5)*34.,uv.y*14.3,8.);float T=1.,L=0.,R=0.,F=0.,B=0.,A=0.;float st=.085;p.z-=st*h(vec3(gl_FragCoord.xy,1.));
 for(int i=0;i<188;i++){float d=dens(p,6);if(d>.003){float a=1.-exp(-d*st*2.4),w=T*a,e=1.-exp(-d*2.2);
  L+=w*both(shadow(p,normalize(vec3(-1.,.42,.25))))*mix(.75,1.,e);R+=w*both(shadow(p,normalize(vec3(1.,.42,.25))))*mix(.75,1.,e);F+=w*both(shadow(p,normalize(vec3(.12,.40,1.))))*mix(.8,1.,e);
  B+=w*both(shadow(p,normalize(vec3(.1,.35,-1.))));A+=w*(.22+.78*exp(-.55*(dens(p+vec3(0.,.35,.1),3)+dens(p+vec3(.1,.9,.4),3)+dens(p+vec3(0.,1.8,.8),3))))*mix(.62,1.,smoothstep(1.,7.,p.y));T*=1.-a;if(T<.01)break;}p.z-=st;}
 float a=1.-T;vec3 v=pass_==0?vec3(L,R,F)/max(a,.02):vec3(a,A/max(a,.02),B/max(a,.02));o=vec4(pow(clamp(v,0.,1.),vec3(pass_==0?.75:1.)),1.);}'''
JS='''([fs,W,H,p])=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('webgl2',{preserveDrawingBuffer:true}),S=(t,s)=>{const q=g.createShader(t);g.shaderSource(q,s);g.compileShader(q);if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw g.getShaderInfoLog(q);return q},P=g.createProgram();g.attachShader(P,S(g.VERTEX_SHADER,'#version 300 es\\nvoid main(){vec2 p=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;gl_Position=vec4(p,0.,1.);}'));g.attachShader(P,S(g.FRAGMENT_SHADER,fs));g.linkProgram(P);g.useProgram(P);g.uniform2f(g.getUniformLocation(P,'res'),W,H);g.uniform1i(g.getUniformLocation(P,'pass_'),p);g.enable(g.SCISSOR_TEST);g.viewport(0,0,W,H);const n=64;for(let y=0;y<H;y+=n)for(let x=0;x<W;x+=n){g.scissor(x,y,n,n);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.finish()}return c.toDataURL('image/png')}'''
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=gl-egl','--ignore-gpu-blocklist','--no-sandbox']);p=b.new_page();K=2;out=Image.new('RGB',(W,H*2))
    for i in(0,1): out.paste(Image.open(io.BytesIO(base64.b64decode(p.evaluate(JS,[FS,W*K,H*K,i]).split(',')[1]))).convert('RGB').resize((W,H),Image.LANCZOS),(0,H*i))
    b.close()
out.save(pathlib.Path(__file__).parents[2]/'site/thunderhead.jpg',quality=88)
