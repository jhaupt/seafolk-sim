"""Hull sections, sails, leads and winches for the physics, taken from the 3D model.

usage: python3 tools/export_sailing_data.py model.json   writes site/seafolk.json
Mass and center of gravity are typed in at the bottom; they come from the design's weight budget.
"""
import json,base64,sys,os,numpy as np
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
d=json.load(open(sys.argv[1]))
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site','seafolk.json')
B={}
for b in d['bodies']:
    n=b['id'].split('#')[1]
    if b['shape'] not in d['shapes'] or not n.startswith(('hull_shell','rig.','winch','deck.foredeck','deck.aft_deck','steering.rudder')): continue
    s=d['shapes'][b['shape']]; V=np.frombuffer(base64.b64decode(s['positions']),'<f4').reshape(-1,3).astype(float);F=np.frombuffer(base64.b64decode(s['indices']),'<u4').reshape(-1,3);M=np.array(b['matrix'],float).reshape(4,4)
    if abs(M[3,:3]).max()>1e-6:M=M.T
    B[n]=((V@M[:3,:3].T+M[:3,3])/1000,F)
hull=np.concatenate([V[F] for n,(V,F) in B.items() if n in('hull_shell.plating_port','hull_shell.plating_stbd','hull_shell.scoop','hull_shell.aperture_plates_port','hull_shell.aperture_plates_stbd','hull_shell.stem')])
sc=rs.EmbreeScene(); TriangleMesh(sc,(hull*1000).astype('f4'))
def hb(y,z):
    y,z=np.broadcast_arrays(y,z); y=y.ravel();z=z.ravel(); o=np.stack([np.full(len(y),4000.),y*1000,z*1000],1).astype('f4'); r=sc.run(o,np.tile([-1.,0,0],(len(y),1)).astype('f4'),output=True); x=np.where(r['primID']>=0,4-r['tfar']/1000,-1); return np.where((x>-.02)&(x<3.3),np.maximum(x,0),-1)
z0,z1=hull[:,:,2].min(),hull[:,:,2].max(); print('hull z',z0,z1,'y',hull[:,:,1].min(),hull[:,:,1].max())
zs=np.linspace(z0+.12,z1-.12,41); dz=zs[1]-zs[0]; ys=np.arange(-1.62,3.2,.05); st=[]
for z in zs:
    x=hb(ys,np.full(len(ys),z)); ok=x>=0
    if ok.sum()<3: continue
    yy=ys[ok];xx=x[ok]; ytop=yy.max()
    k=np.unique(np.concatenate([np.linspace(0,len(yy)-1,17).astype(int)])); st.append(dict(z=round(float(z),3),p=[[round(float(a),3),round(float(b),3)] for a,b in zip(xx[k],yy[k])]))
W=25; 
def area(p,yw):
    p=np.array(p); y=np.linspace(p[0,1],min(yw,p[-1,1]),60) if p[0,1]<yw else None
    return 0 if y is None else 2*np.trapezoid(np.interp(y,p[:,1],p[:,0]),y)
A=np.array([area(s['p'],.5) for s in st]); Z=np.array([s['z'] for s in st]); vol=A.sum()*dz; print('volume',vol,'t',vol*1.025,'lcb',(A*Z).sum()/A.sum())
low=np.array([s['p'][0][1] for s in st]); imm=np.maximum(0,.5-low); print('lateral area',imm.sum()*dz,'centroid z',(imm*Z).sum()/imm.sum())
sails={}
def tri(n):
    V=B['rig.sails.'+n][0]; V=np.unique(V.round(3),axis=0); V=V[V[:,0]>=0]; return V[:,1:]
# model name -> (key in seafolk.json, label). The two older keys stay so that sim.js keeps working
nm=dict(main=('main','Main'),main_staysail=('main_staysail','Main staysail'),fore_staysail=('inner_staysail','Fore staysail'),main_topmast_staysail=('top_foresail','Main topmast staysail'),jib=('jib','Jib'),flying_jib=('outer_jib','Flying jib'))
for n,(key,l) in nm.items():
    p=tri(n); head=p[p[:,0].argmax()]; low=p[p[:,0]<p[:,0].min()+.25*np.ptp(p[:,0])]; tack=low[low[:,1].argmax()]; clew=low[low[:,1].argmin()] if n!='main_topmast_staysail' else p[p[:,0].argmin()]
    if n=='main_topmast_staysail': tack=np.array([14.25,2.695]); 
    e=dict(name=l,tack=tack.tolist(),head=head.tolist(),clew=clew.tolist())
    if n=='main': q=p[p[:,1]<np.interp(p[:,0],[tack[0],head[0]],[tack[1],head[1]])-.3]; e['leech']=q[q[:,0].argsort()].tolist(); e['leech'].append([21.5,-2.923])
    sails[key]=e; print(n,e)
lead=lambda n:B[n][0].mean(0).round(3).tolist()
RUN=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'boat_running.json')))
H_=RUN['halyards_and_control_lines']
for n_ in(1,2): H_[f'reef {n_}, leech']=H_[f'reef {n_} back, at the leech']  # old name, until the page reads the new one
W_={k:[round((a+b)/2,3) for a,b in zip(w['base_center'],w['drum_top_center'])] for k,w in RUN['winches'].items()}
# old names, so that sim.js keeps working until it reads `running`
W_.update({o:W_[k] for o,k in dict(winch1='winch_jib_port',winch6='winch_jib_stbd',winch2='winch_side_port',winch5='winch_side_stbd',winch3='winch_halyard',winch4='winch_halyard',winch7='winch_halyard',winch8='winch_mainsheet').items()})
side=lambda k:RUN['sheets'][k]['sides']['port']['deck_leads'][0]
R=np.concatenate([B['steering.rudder_skins'][0]]); r=R[R[:,1]<.5]; print('rudder immersed',r.min(0),r.max(0))
out=dict(dz=round(float(dz),4),stations=st,sails=sails,leads=dict(outer_jib_lead=side('flying_jib'),jib_lead=side('jib'),top_foresail_lead=side('main_topmast_staysail')),winches=W_,running=RUN,mass=33450,cg=[0,1.04,-1.186],lwl=18.58,helmEye=[-.919,3.195,-1.315],
  mainsheet=dict(boom=[0,5.09,-6.088],car=[0,4.462,-6.088],travel=.8,lead=[-2.135,2.985,-5.968],winch='winch8'),
  **json.load(open(__file__.rsplit('/',1)[0]+'/boat_lights.json' if '/' in __file__ else 'boat_lights.json')),
  helmStations={w:dict(feet=[q*1.475,2.193,-3.56],facing=0,eye=[q*1.475,3.801,-3.56]) for w,q in(('port',1),('starboard',-1))})
json.dump(out,open(OUT,'w'),separators=(',',':')); import os; print(os.path.getsize(OUT))
