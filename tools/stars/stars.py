# the stars you can see without glasses, from the Yale Bright Star Catalogue (5th edition), for site/almanac.js:
# curl -O http://tdc-www.harvard.edu/catalogs/bsc5.dat.gz; python3 stars.py bsc5.dat.gz ../../site/almanac.js
import sys,gzip,math,base64,struct,re
o=b'';n=0
for l in gzip.open(sys.argv[1],'rt',encoding='latin1'):
    try: ra=int(l[75:77])/24+int(l[77:79])/1440+float(l[79:83])/86400;de=int(l[84:86])+int(l[86:88])/60+int(l[88:90])/3600;m=float(l[102:107])
    except ValueError: continue
    if l[83]=='-': de=-de
    if m>4.7 or de<-50: continue
    try: c=float(l[109:114])
    except ValueError: c=.5
    o+=struct.pack('<HhBB',round(ra*65535),round(de*360),round((m+1.6)*40),max(0,min(255,round((c+.4)*100))));n+=1
t=open(sys.argv[2]).read()
t=re.sub(r"const STARS='[^']*'",lambda _:"const STARS='"+base64.b64encode(o).decode()+"'",t)
open(sys.argv[2],'w').write(t);print(n,'stars',len(o),'bytes')
