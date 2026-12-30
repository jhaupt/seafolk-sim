# the stars you can see without glasses, from the Yale Bright Star Catalogue (5th edition), for site/almanac.js:
# curl -O http://tdc-www.harvard.edu/catalogs/bsc5.dat.gz; python3 stars.py bsc5.dat.gz ../../site/almanac.js
import sys,gzip,math,base64,struct,re
S=[]
for l in gzip.open(sys.argv[1],'rt',encoding='latin1'):
    try: ra=int(l[75:77])/24+int(l[77:79])/1440+float(l[79:83])/86400;de=int(l[84:86])+int(l[86:88])/60+int(l[88:90])/3600;m=float(l[102:107])
    except ValueError: continue
    if l[83]=='-': de=-de
    if m>6 or de<-50: continue
    try: c=float(l[109:114])
    except ValueError: c=.5
    a,d=ra*2*math.pi,math.radians(de);S.append([math.cos(d)*math.cos(a),math.cos(d)*math.sin(a),math.sin(d),m,ra,de,c])
# pairs closer than a minute of arc or so, like Castor's two, are one star to the eye: their light is added up, the place and color are the brighter one's
S.sort(key=lambda s:s[3]);K=[]
for s in S:
    q=next((k for k in K if abs(k[0]-s[0])+abs(k[1]-s[1])+abs(k[2]-s[2])<4e-4),None)
    if q: q[3]=-2.5*math.log10(10**(-.4*q[3])+10**(-.4*s[3]))
    else: K.append(s)
n=len(K);o=b''.join(struct.pack('<HhBB',round(ra*65535),round(de*360),round((m+1.6)*32),max(0,min(255,round((c+.4)*100)))) for *_,m,ra,de,c in K)
t=open(sys.argv[2]).read()
t=re.sub(r"const STARS='[^']*'",lambda _:"const STARS='"+base64.b64encode(o).decode()+"'",t)
open(sys.argv[2],'w').write(t);print(n,'stars',len(o),'bytes')
