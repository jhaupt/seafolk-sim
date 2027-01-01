"""Pack the Seafolk 3D model into site/boat-vr.bin.

usage: python3 tools/export_boat.py model.json
model.json is the built export of the design model (it is not in this repository; ask for it in the boat design chat).
Takes about 3 minutes and 3 GB of memory. Bakes the light, sorts parts by texture and position,
and keeps moving parts (helm, rudder, tab, booms, seats, doors) separate. File layout: docs/HANDOFF.md
"""
import json,base64,sys,gzip,struct,time,re,os
HERE=os.path.dirname(os.path.abspath(__file__)); SITE=os.path.join(HERE,'..','site')
import numpy as np, trimesh, fast_simplification
from embreex import rtcore_scene as rs
from embreex.mesh_construction import TriangleMesh
rng=np.random.default_rng(3)
d=json.load(open(sys.argv[1])); t0=time.time()
def lin(h): c=np.array([int(h[i:i+2],16) for i in(1,3,5)])/255; return c**2.2
G2=[('partitions.louver_door_port','Louver door, port'),('partitions.louver_door_stbd','Louver door, starboard'),('partitions.aft_head_door','Aft head door'),('partitions.machinery_door','Machinery room door'),('aft_head.shower_door','Shower door'),('saloon.stairs_flight','Stairs'),('pilothouse.companionway.travel','Companionway hatch'),('interior.sole_hatches','Sole hatches'),('interior.pump_hatch','Pump hatch')]
CW=('hatch','hatch_pane','hatch_oring','dog_stbd','dog_port','dog_top','hatch_pane_frame')
RUD=('rudder','rudder_skins','quadrant','quadrant_port','head','hub','handle','rod','rod_bolt_front','rod_bolt_back','lock_pin','extension_stop','tab_tendons_tiller')
SAIL={'main':'Main','main_staysail':'Main staysail','fore_staysail':'Fore staysail','main_topmast_staysail':'Main topmast staysail','jib':'Jib','flying_jib':'Flying jib'}
OUT='pilothouse.outside_helm.'; WORD={'port':'port','stbd':'starboard'}; ANCHOR=re.compile(r'anchor\.part'); PLANK=re.compile(r'deck\.gangplank_(port|stbd)\.section_(\d)')
def outside(n):
    # helm stations on the aft wall: (mover name, joint name), or None for the parts that stay still
    if not n.startswith(OUT): return None
    k,sd=n[len(OUT):].rsplit('_',1); w=WORD[sd]
    m={'wheel':('wheel','turn'),'throttle':('throttle','turn'),'thrust_to_port':('thruster to port','press'),'thrust_to_stbd':('thruster to starboard','press'),'take_control':('take control','press'),'stop':('stop','press'),'stop_guard':('stop guard','hinge')}.get(k)
    return m and ('~'+m[0]+' '+w,n+'_'+m[1])
def recolor(bodies):
    # these parts carry colors face by face: hand them on as one piece per color
    for b in bodies:
        s=d['shapes'].get(b['shape']); only=None
        if s and b['id'].endswith(('rig.deck_gear','rig.running_controls')):
            # blocks on the booms swing with them. Topping lifts and the reef lines aft would hang still while the boom swings, so they are left to the page
            v,_,f=soup(b); t=v[f]; lo=t.min(1); hi=t.max(1); mid=np.abs(t[:,:,0]).max(1)<100
            if b['id'].endswith('gear'):
                on={'rig.main_boom':(mid&(lo[:,1]>5130)&(hi[:,2]<-6300))|((np.abs(t[:,:,0]).max(1)<115)&(lo[:,1]>5070)&(hi[:,1]<5160)&(lo[:,2]>-2190)&(hi[:,2]<-2030)),'rig.main_staysail_boom':mid&(lo[:,1]>4360)&(lo[:,2]>-1030)&(hi[:,2]<-930),'rig.fore_staysail_boom':mid&(lo[:,1]>4090)&(lo[:,2]>4370)&(hi[:,2]<4470)}
                only=np.ones(len(f),bool)
                for k_,w in on.items():
                    only&=~w; print('on',k_,w.sum())
                    if w.any(): yield dict(b,id='x#'+k_),w
            else: only=~((mid&(lo[:,1]>5170)&(hi[:,2]<-6000))|((np.abs(t[:,:,0]).max(1)<110)&(lo[:,1]>5110)&(lo[:,2]>-2400)&(hi[:,2]<-2080))|(np.abs(t[:,:,0]).max(1)<6)&(lo[:,1]>4300)); print('left to the page',(~only).sum())
        if not s or not b['id'].split('#')[-1].startswith((OUT,'deck.dodger.','deck.fittings_','electrical.','aft_head.dryer_duct','aft_head.shower_liner','saloon.wood_stove','rig.deck_gear','rig.ratlines','winch_','galley.galley_','deck.vents.','deck.gangplank_','deck.machinery_hatch','workshop.machine_piping','interior.sole_galley_step','saloon.desk','saloon.chair_','saloon.platform_','saloon.mast_step','saloon.book_shelves','sleeping_cabin.berth_wood','windlass_gear.','steering.canting_helm.helm_chart','steering.canting_helm.control','steering.canting_helm.desk','steering.canting_helm.display_','steering.canting_helm.usb_')): yield b,only; continue
        F=len(base64.b64decode(s['indices']))//12; cs=np.full(F,b['color'],object)
        for f in s['faces']:
            if f.get('color'): cs[f['first']:f['first']+f['count']]=f['color']
        for i,f in enumerate(b.get('faces') or []):
            if f.get('color'): q=s['faces'][i]; cs[q['first']:q['first']+q['count']]=f['color']
        keep=np.ones(F,bool) if only is None else only
        if b['id'].endswith('deck.dodger.sheet_car'):
            # drawn with the boom amidships: the car stays, the fitting on the boom goes with the boom, the rope between is the page's
            v,_,f=soup(b); y=v[f][:,:,1]; keep=y.max(1)<4520; up=y.min(1)>4700
            if up.any(): yield dict(b,id='x#rig.main_boom'),up
        for c in sorted(set(cs)):
            if (keep&(cs==c)).any(): yield dict(b,color=c,**({'material':''} if (b['id'].endswith('rig.deck_gear') and sum(int(c[k:k+2],16) for k in(1,3,5))<300) or ('deck.vents.' in b['id'] and int(c[1:3],16)-int(c[5:7],16)>8) else {})),keep&(cs==c)
# the helm's own controls, each on its joint, all riding on the helm: body name -> mover name
CONTROL={'steering.canting_helm.control_'+k:'~helm '+v for k,v in dict(ring='ring',mode='mode',go='go',take='take',stop='stop',stop_guard='stop guard',swing='swing',throttle='throttle',bow_port='bow port',bow_stbd='bow starboard',**{f'dial_{i}':f'dial {i}' for i in range(1,8)}).items()}
HJ={j['name'].rsplit('_',1)[0]:j for j in d['joints'] if '.control_' in j['name']}
def mover(n):
    k=n.split('.')[-1]
    if outside(n): return outside(n)[0]
    if ANCHOR.match(n): return '~anchor'
    if n in CONTROL: return CONTROL[n]
    if n.startswith('steering.canting_helm.'): return '~wheel' if 'wheel' in k else '~helm'
    if n.startswith('steering.') and n.count('.')==1:
        if k=='tab': return '~tab'
        if k in RUD or k.startswith('fairing'): return '~rudder'
    if n.startswith('saloon.love_seat'): return '~love_seat'
    if n.startswith('saloon.recliner'): return '~recliner'
    if n in('saloon.platform_deck','saloon.platform_settee','saloon.platform_sewing'): return '~settee'  # the canting platform with the settee on it: it kept the name the page knows
    if n=='saloon.mast_step': return '~mast step'
    if n=='galley.galley_stove': return '~stove'
    if n=='saloon.chair_swing': return '~chair'
    g=PLANK.match(n)
    if g: return f'~gangplank {WORD[g[1]]} {g[2]}'  # 1 stands on the boat, 2 hangs on 1, 3 on 2
    if n.startswith('rig.sails.'): return '~sail '+SAIL[k] if k in SAIL else None
    return {'rig.main_boom':'~boom Main','rig.main_staysail_boom':'~boom Main staysail','rig.fore_staysail_boom':'~boom Fore staysail'}.get(n.replace('_cover',''))
def door(n):
    if mover(n): return mover(n)
    if n.startswith('pilothouse.companionway.'): return 'Companionway hatch' if n.split('.')[-1] in CW else None
    for p,l in G2:
        if n.startswith(p): return l
J={'Louver door, port':'partitions.louver_door_port_slide','Louver door, starboard':'partitions.louver_door_stbd_slide','Aft head door':'partitions.aft_head_door_slide','Workshop door':'partitions.workshop_door_swing','Machinery room door':'partitions.machinery_door_swing','Shower door':'aft_head.shower_door_swing','Stairs':'saloon.stairs_swing','Sole hatches':'interior.sole_hatches_lift','Pump hatch':'interior.pump_hatch_lift'}
INSIDE=('partitions','saloon','interior','galley','aft_head','workshop','forward_cabin','sleeping_cabin')
WALLS=set(open(os.path.join(HERE,'walls.txt')).read().split())
SKIP=('sails','reference_marks')
def soup(b):
    s=d['shapes'].get(b['shape'])
    if not s: return None
    V=np.frombuffer(base64.b64decode(s['positions']),'<f4').reshape(-1,3).astype(float); N=np.frombuffer(base64.b64decode(s['normals']),'<f4').reshape(-1,3).astype(float); F=np.frombuffer(base64.b64decode(s['indices']),'<u4').reshape(-1,3)
    M=np.array(b['matrix'],float).reshape(4,4)
    if abs(M[3,:3]).max()>1e-6: M=M.T
    R=M[:3,:3]; V=V@R.T+M[:3,3]; N=N@R.T
    if np.linalg.det(R)<0: F=F[:,::-1]
    return V,N,F
def simp(V,F,k):
    m=trimesh.Trimesh(V,F,process=True); m.merge_vertices(digits_vertex=1)
    v,f=fast_simplification.simplify(m.vertices.astype('f4'),m.faces,k)
    m=trimesh.Trimesh(v,f,process=False); m=trimesh.graph.smooth_shade(m,angle=np.radians(25)); return np.array(m.vertices),np.array(m.vertex_normals),np.array(m.faces)
def split(P,N,L):
    done=[]
    while len(P):
        e=np.linalg.norm(P-np.roll(P,-1,1),axis=2); k=e.argmax(1); big=e.max(1)>L; done.append((P[~big],N[~big])); P,N,k=P[big],N[big],k[big]
        if not len(P): break
        i=np.arange(len(P)); a,b,c=k,(k+1)%3,(k+2)%3
        m=(P[i,a]+P[i,b])/2; mn=N[i,a]+N[i,b]; mn/=np.linalg.norm(mn,axis=1,keepdims=True)+1e-9
        P,N=(np.concatenate([np.stack([X[i,a],y,X[i,c]],1),np.stack([y,X[i,b],X[i,c]],1)]) for X,y in((P,m),(N,mn)))
    return np.concatenate([x[0] for x in done]),np.concatenate([x[1] for x in done])
TEAK=re.compile(r'deck\.(foredeck_|aft_deck_)|rig\.deck_patch')
def kings(P,Q):
    # cut the deck along the edges of the king plank, so that each piece lies on one side of a seam
    for x in(-98,-90,90,98):
        A,B=[],[]
        for sgn in(1,-1):
            for t,q in zip(P,Q):
                h=(t[:,0]-x)*sgn
                if (h<=1e-6).all(): continue
                if (h>=-1e-6).all(): A.append(t); B.append(q); continue
                o,oq=[],[]
                for i in range(3):
                    j=(i+1)%3
                    if h[i]>=0: o.append(t[i]); oq.append(q[i])
                    if h[i]*h[j]<0: w=h[i]/(h[i]-h[j]); o.append(t[i]+(t[j]-t[i])*w); oq.append(q[i]+(q[j]-q[i])*w)
                for k in range(1,len(o)-1): A.append(np.array([o[0],o[k],o[k+1]])); B.append(np.array([oq[0],oq[k],oq[k+1]]))
        P,Q=np.array(A),np.array(B)
    return P,Q
def light_cowls():
    # a cowl comes with 18,000 faces. It is thinned as one closed shape, so that its rim stays round, and then gets its colors back from the nearest old face
    from scipy.spatial import cKDTree
    done={}
    for b in d['bodies']:
        if '.cowl_' not in b['id'] or b['shape'] not in d['shapes']: continue
        s=d['shapes'][b['shape']]; key=b['shape']
        if key in done: continue
        done[key]=1; V=np.frombuffer(base64.b64decode(s['positions']),'<f4').reshape(-1,3).astype(float); F=np.frombuffer(base64.b64decode(s['indices']),'<u4').reshape(-1,3)
        if len(F)<5000: continue
        own=np.zeros(len(F),int)
        for i,f in enumerate(s['faces']): own[f['first']:f['first']+f['count']]=i
        def feat(v,f): t=v[f]; n=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); return np.hstack([t.mean(1),20*n/np.maximum(np.linalg.norm(n,axis=1),1e-9)[:,None]])
        v,n,f=simp(V,F,.85); o=own[cKDTree(feat(V,F)).query(feat(v,f))[1]]; k=np.argsort(o,kind='stable'); f,o=f[k],o[k]
        s['faces']=[dict(q,first=int((o<i).sum()),count=int((o==i).sum())) for i,q in enumerate(s['faces'])]
        s['positions'],s['normals'],s['indices']=(base64.b64encode(x.tobytes()).decode() for x in(v.astype('<f4'),n.astype('<f4'),f.astype('<u4')))
        print('cowl',len(F),'->',len(f))
light_cowls()
parts=[];col=[];occ=[];doors={};wl=[];MB={};HULL=[]
for b,pick in recolor(d['bodies']):
    n=b['id'].split('#')[-1]; top=n.split('.')[0]; s=soup(b)
    if s is None: continue
    if pick is not None: s=(s[0],s[1],s[2][pick])
    if top=='reference_marks':
        if 'waterline' in n: wl.append(s[0])
        continue
    MV=mover(n) or ''
    if not MV.startswith(('~sail','~boom')) and (top in('batteries','tanks','ballast','propulsion','motor','keel')): continue
    if n in('rig.running_sheets','rig.lazy_jacks','rig.sails.main_reefs'): continue  # the page draws the sheets, the lazy jacks and the reefs
    if top!='rig' and not top.startswith('winch') and (top in SKIP or '.sails.' in n or re.search(r'(^|[._])(sail|main_sail|mainsail|fore_sail|topsail|jib)',n) and not re.search('stay|furler|lead',n.split('.')[-1])): continue
    V,N,F=s; lo,hi=V.min(0),V.max(0)
    if len(F)>30000: V,N,F=simp(V,F,.88 if 'plating' in n else .9)
    if top=='hull_shell': HULL.append(V[F])
    P,Q=V[F],N[F]; mat=b.get('material') or ''; c=lin(b['color'])
    glass=b['color'].lower() in('#9fc6d8','#cfe6e6') or n=='deck.dodger.windows'; D=door(n)
    kind=1 if ('varnish' in mat or b['color'] in('#8a4a22','#8a4b2a','#b98f5e','#a9793f','#a67c4e')) else 2 if ('alum' in mat.lower() or 'steel' in mat.lower() or 'stainless' in mat.lower() or n in('aft_head.aft_head_white','sleeping_cabin.vanity_mirror')) else 0
    if glass: kind=3
    if n.startswith(('interior.sole_','interior.pump_hatch')) or n=='saloon.platform_deck' and b['color'].lower()=='#b98f5e': kind=4
    if ('lining' in n or 'ceiling' in n) and 'shower' not in n and 'bulkhead' not in n and not glass: kind=5; c=lin('#f8f6f0')
    if n in WALLS or 'bulkhead' in n: kind=7; c=lin('#9a5a2c')
    if n.startswith(OUT): kind=2 if b['color'].lower() not in('#7a3d1c','#22262b','#2b3036') else 0  # one texture per part
    inside=top in INSIDE; mx=300 if inside else 420 if top in('pilothouse','deck','framing','ring_frames') and hi[1]<4500 else 900
    hidden=hi[1]<330 and top.startswith('keel')
    if glass: mx=1e9
    if TEAK.match(n) or n=='deck.machinery_hatch' and b['color'].lower()=='#b08d62': kind=8; mx=200; P,Q=kings(P,Q); c=lin('#a68a69')
    P2,Q2=split(P,Q,mx)
    parts.append(dict(n=n,P=P2,N=Q2,c=c,kind=kind,door=D))
    if not glass and (not D or MV in('~helm','~love_seat','~recliner','~settee','~chair','~stove')): occ.append((P,c))
    if MV in('~helm','~love_seat','~recliner','~settee','~chair','~stove','~wheel'): col.append(P)
    if MV:
        if MV in MB: pass
        MB.setdefault(MV,[]).append((n,V.copy(),F.copy()))
    elif D: doors.setdefault(D,[]).append(P)
    elif not hidden and not n.startswith((OUT,'electrical.')) and hi[1]>150 and (hi-lo).max()>60 and top not in('rig',) and not n.startswith('saloon.hammock') and 'plunger' not in n: col.append(P)
    elif top=='rig' and 'mast' in n and lo[1]<2600: col.append(P)
print('parts',len(parts),'tris',sum(len(p['P']) for p in parts),'collide',sum(map(len,col)),time.time()-t0,flush=True)
# weld per part
allV=[];off=0
for p in parts:
    v=p['P'].reshape(-1,3); q=p['N'].reshape(-1,3); q=q/(np.linalg.norm(q,axis=1,keepdims=True)+1e-9)
    key=np.concatenate([np.round(v*2),np.round(q*20)],1).astype(np.int32)
    _,i,inv=np.unique(np.ascontiguousarray(key).view([('',np.int32)]*6).ravel(),return_index=True,return_inverse=True)
    p['v']=v[i]; p['q']=q[i]; p['f']=inv.reshape(-1,3); p['o']=off; off+=len(i)
V=np.concatenate([p['v'] for p in parts]);Q=np.concatenate([p['q'] for p in parts]); C=np.concatenate([np.repeat(p['c'][None],len(p['v']),0) for p in parts]); lum=C@[.3,.59,.11]
del d['shapes'],allV; import gc; gc.collect(); print('verts',len(V),flush=True)
# occluders use the split mesh so hits map to lit vertices
opq=[p for p in parts if p['kind']!=3 and (not p['door'] or p['door'] in('~helm','~love_seat','~recliner','~settee','~chair','~stove'))]
OF=np.concatenate([p['f']+p['o'] for p in opq]); 
sc=rs.EmbreeScene(); TriangleMesh(sc,V[OF].astype('f4'))
NR=64; E1=np.zeros(len(V),'f4'); hit=np.full((len(V),NR),-1,'i4'); near=np.zeros(len(V),'f4')
u=(np.arange(NR)+.5)/NR; ph=np.arange(NR)*2.399963; r=np.sqrt(u); L=np.stack([r*np.cos(ph),r*np.sin(ph),np.sqrt(1-u)],1)
def basis(q):
    a=np.where(abs(q[:,:1])<.9,[[1,0,0]],[[0,1,0]]); t=np.cross(a,q); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9; return t,np.cross(q,t)
LL=json.load(open(os.path.join(HERE,'lamps.json'))); lamps=np.array([l[:3] for l in LL])*1000; LW=[(l+[1])[3] for l in LL]
E2=np.zeros(len(V),'f4')
for s in range(0,len(V),20000):
    v,q=V[s:s+20000],Q[s:s+20000]; m=len(v); t,b=basis(q)
    D=(L[None,:,0,None]*t[:,None]+L[None,:,1,None]*b[:,None]+L[None,:,2,None]*q[:,None]).reshape(-1,3).astype('f4'); O=np.repeat(v+q*6,NR,0).astype('f4')
    res=sc.run(O,D,output=True); h=res['primID'].reshape(m,NR); hit[s:s+m]=h
    sky=np.where(h<0,np.clip(.55+.65*D[:,1].reshape(m,NR),.18,1.2),0); E1[s:s+m]=sky.mean(1)
    tf=np.where(h<0,1e5,res['tfar'].reshape(m,NR)); near[s:s+m]=(1-np.exp(-tf/700)).mean(1)
    for l,lw in zip(lamps,LW):
        w=l-v; r2=(w**2).sum(1); dist=np.sqrt(r2); w/=dist[:,None]; cs=(w*q).sum(1); k=np.where((cs>0)&(dist<4200))[0]
        if not len(k): continue
        rr=sc.run((v[k]+q[k]*6).astype('f4'),(w[k]*(dist[k]-60)[:,None]).astype('f4'),output=True) 
        free=(rr['primID']<0)|(rr['tfar']>1)
        E2[s+k]+=np.where(free,lw*cs[k]*.30/(r2[k]/1e6+.12),0)
print('rays',time.time()-t0,flush=True)
del sc
def bounce(E,n=4):
    T=E.copy()
    for _ in range(n):
        rad=(np.minimum(lum,.75)*T)[OF].mean(1); rad=np.append(rad,0).astype('f4'); B=np.zeros(len(V),'f4')
        for s in range(0,len(V),100000): B[s:s+100000]=rad[hit[s:s+100000]].mean(1)
        T=E+B
    return T
E1=bounce(E1); E2=bounce(E2); 
ED=np.concatenate([OF[:,[0,1]],OF[:,[1,2]],OF[:,[2,0]]]); bad=near<.10
def mend(E):
    E=E.copy(); b=bad.copy()
    for _ in range(6):
        S=np.zeros(len(V));K=np.zeros(len(V))
        for x,y in((ED[:,0],ED[:,1]),(ED[:,1],ED[:,0])):
            g=~b[y]&b[x]; S+=np.bincount(x[g],E[y[g]],len(V)); K+=np.bincount(x[g],minlength=len(V))
        k=K>0; E[k]=S[k]/K[k]; b[k]=False
    return E
E1=mend(E1);E2=mend(E2);near=np.where(bad,mend(near),near)
print('mended',bad.mean());print('light',time.time()-t0, np.percentile(E1,[5,25,50,75,95]),np.percentile(E2,[5,25,50,75,95]),flush=True)
S=np.zeros(len(V))
for sd in(1,-1):
    L_=[p for p in parts if p['n'].startswith('interior.lining_') and (p['v'][:,0].mean()>0)==(sd>0)]
    if not L_: continue
    LV=np.concatenate([p['v'] for p in L_]); LT=np.concatenate([p['v'][p['f']] for p in L_]).astype('f4')
    sc=rs.EmbreeScene(); TriangleMesh(sc,LT)
    zs=np.arange(LV[:,2].min()+30,LV[:,2].max()-30,100.); top=np.array([LV[abs(LV[:,2]-z)<200][:,1].max() for z in zs]); pf=np.polyfit(zs/1e4,top,3); yc=np.polyval(pf,zs/1e4)-900
    th=np.radians(np.arange(-88,89,1.)); tab=np.zeros((len(zs),len(th)))
    for i,z in enumerate(zs):
        O=np.tile([0,yc[i],z],(len(th),1)).astype('f4'); D=np.stack([sd*np.cos(th),np.sin(th),0*th],1).astype('f4'); r=sc.run(O,D,output=True); ok=r['primID']>=0; t=r['tfar']
        if ok.sum()<8: tab[i]=np.nan; continue
        t=np.interp(th,th[ok],t[ok]); P_=np.stack([t*np.cos(th),t*np.sin(th)],1); a_=np.append(0,np.cumsum(np.linalg.norm(np.diff(P_,axis=0),axis=1))); tab[i]=a_-np.interp(0,th,a_)
    g_=~np.isnan(tab[:,0]); 
    for k in range(tab.shape[1]): tab[:,k]=np.interp(zs,zs[g_],tab[g_,k])
    from scipy.ndimage import gaussian_filter1d; tab=gaussian_filter1d(tab,1.2,axis=0)
    from scipy.interpolate import RegularGridInterpolator as RG
    f_=RG((zs,th),tab,bounds_error=False,fill_value=None)
    for p in L_:
        v=p['v']; zz=np.clip(v[:,2],zs[0],zs[-1]); ang=np.arctan2(v[:,1]-(np.polyval(pf,zz/1e4)-900),np.maximum(sd*v[:,0],1)); S[p['o']:p['o']+len(v)]=f_(np.stack([zz,np.clip(ang,th[0],th[-1])],1))
    print('girth',sd,tab.min(),tab.max()); del sc
for p in parts:
    # flat panels: boards run fore and aft, measured along the section; end walls get upright boards
    if p['kind']==5 and not p['n'].startswith('interior.lining_'):
        q=p['q']; h=np.hypot(q[:,0],q[:,1]); t=np.stack([q[:,1],-q[:,0]],1)/np.maximum(h,1e-6)[:,None]; t*=np.where(np.abs(t[:,0])>.3,np.sign(t[:,0]),np.sign(t[:,1])+(t[:,1]==0))[:,None]
        S[p['o']:p['o']+len(p['v'])]=np.where(h>.5,(p['v'][:,:2]*t).sum(1),p['v'][:,0])
S=np.round(np.clip(S*10+30000,0,65535))

P3=np.concatenate([p['f']+p['o'] for p in parts]); pid=np.concatenate([np.full(len(p['f']),i) for i,p in enumerate(parts)])
# eye points: above every walkable surface with clear standing room
sc=rs.EmbreeScene(); TriangleMesh(sc,V[OF].astype('f4'))
T=V[P3]; cen=T.mean(1); nor=np.cross(T[:,1]-T[:,0],T[:,2]-T[:,0]); ar=np.linalg.norm(nor,axis=1); nor/=ar[:,None]+1e-9
walk=np.array([any(k in p['n'] for k in('interior.sole','deck.foredeck','deck.aft_deck','mattress','landing','helm_floor','stairs_flight','bench_plates')) for p in parts])
k=np.where(walk[pid]&(abs(nor[:,1])>.8)&(ar>200))[0]; pr=ar[k]/ar[k].sum(); k=rng.choice(k,6000,p=pr); w=rng.dirichlet([1,1,1],6000); base=(T[k]*w[:,:,None]).sum(1); mat=np.array(['mattress' in parts[i]['n'] for i in pid[k]])
h=np.where(mat,rng.uniform(250,900,6000),rng.uniform(700,1750,6000)); O=(base+[0,25,0]).astype('f4'); D=np.tile([0,1,0],(6000,1)).astype('f4'); r=sc.run(O,D,output=True); ok=(r['primID']<0)|(r['tfar']>np.where(mat,h+80,1350)); h=np.minimum(h,np.where(r['primID']<0,9e3,r['tfar']-60)); eye=base+np.stack([0*h,h,0*h],1); eye=eye[ok]
fre=np.ones(len(eye),bool)
for d9 in([1,0,0],[-1,0,0],[0,0,1],[0,0,-1]):
    r=sc.run(eye.astype('f4'),np.tile(d9,(len(eye),1)).astype('f4'),output=True); fre&=(r['primID']<0)|(r['tfar']>160)
eye=eye[fre][:300]; 
# small rooms that the sample hardly ever hits: the shower, the aft head, the workshop, the forward head
rooms=[((-2050,-950),(900,2250),(-5380,-4420)),((-2100,-700),(900,2000),(-4150,-2550)),((-1500,-700),(1000,2050),(-7000,-5700)),((-700,700),(1000,2250),(6500,8000))]
eye=np.concatenate([eye]+[np.stack(np.meshgrid(np.linspace(*x,3),np.linspace(*y,3),np.linspace(*z,3)),-1).reshape(-1,3) for x,y,z in rooms])
a_=np.arange(28)*2*np.pi/28; off=[np.stack([(11+(i%3)*6)*np.sin(a_)*1000,np.full(28,h_),(17+(i%3)*5)*np.cos(a_)*1000],1) for i,h_ in enumerate((2100,2300,3500))]; eye=np.concatenate([eye]+off); nin=len(eye)-84; print('eyes',len(eye),flush=True)
vis=np.array([bool(p['door']) or p['kind']==3 or p['n'].startswith(('rig.','hull_shell.plating','hull_shell.scoop')) for p in parts])[pid]; under=(V[P3][:,:,1].max(1)<-1200)
for a_ in range(0,len(eye),30):
    j=np.where(~vis)[0]
    if not len(j): break
    for a_,e in enumerate(eye[a_:a_+30],a_):
        w=e-cen[j]; dist=np.linalg.norm(w,axis=1); sgn=np.sign((w*nor[j]).sum(1)); o=cen[j]+nor[j]*sgn[:,None]*4; w=e-o; dist=np.linalg.norm(w,axis=1)
        near_=(dist<14000)|((a_>=nin)&~under[j])
        r=sc.run(o.astype('f4'),(w/dist[:,None]).astype('f4'),output=True); v=((r['primID']<0)|(r['tfar']>dist-5))&near_; vis[j[v]]=True; j=j[~v]
        if not len(j): break
vv=np.zeros(len(V),bool)
for _ in range(1): vv[:]=False; vv[P3[vis].ravel()]=True; vis|=vv[P3].any(1)
print('visible',vis.sum(),'of',len(vis),time.time()-t0,flush=True)
kind=np.array([p['kind'] for p in parts]); 
mah=np.array([p['kind']==1 and p['c'][0]>p['c'][2]*8 and p['c'][0]<.4 for p in parts])
tex=np.zeros(len(P3),int); K=kind[pid]
tex[mah[pid]]=1; tex[(K==4)&(abs(nor[:,1])>.35)]=2; tex[K==5]=3; tex[(K==7)&(abs(nor[:,1])<.7)]=4; tex[(K==7)&(abs(nor[:,1])>=.7)]=1; tex[K==3]=5; tex[(K==8)&(nor[:,1]>.6)]=6
an=abs(nor); X=T/1000
def uv(t):
    U=np.zeros((len(P3),3,2)); m=t==1; n1=an[m]; x=X[m]
    q=np.where((n1[:,1]>.6)[:,None,None],x[:,:,[0,2]],np.where((n1[:,0]>n1[:,2])[:,None,None],x[:,:,[2,1]],x[:,:,[0,1]]))
    # run the grain along the longer side of thin pieces
    U[m]=q*[1/.5,1/2.]
    m=t==2; U[m]=X[m][:,:,[0,2]]*[1/.635,1/2.4]
    m=t==3; U[m,:,0]=(S[P3[m]]-30000)/10000/.4
    m=t==6
    if m.any():
        # planks 60 mm wide, sprung along the deck's edge forward and straight aft; king plank on the centerline
        x=X[m]; names=np.array([p['n'] for p in parts])[pid[m]]; fore=np.char.startswith(names,'deck.foredeck')
        e=x[fore].reshape(-1,3); zz=np.arange(-3.3,10.25,.1); hb=np.array([abs(e[abs(e[:,2]-z)<.12][:,0]).max() for z in zz]); hb=np.convolve(np.pad(hb,3,'edge'),np.ones(7)/7,'valid')
        ax=abs(x[:,:,0]); q=np.where(fore[:,None],np.interp(x[:,:,2],zz,hb)-ax,ax-.098)/.06/8; cx=ax.mean(1)
        q=np.where((cx<.09)[:,None],(.18+.64*ax/.09)/8,np.where((cx<.098)[:,None],0,q)); U[m]=np.stack([q,x[:,:,2]/2.4],2)
    m=t==4; x=X[m]; U[m]=np.where((an[m][:,0]>an[m][:,2])[:,None,None],x[:,:,[2,1]],x[:,:,[0,1]])*[1/.512,1/2.]
    return U
UV=uv(tex)
enc=lambda e:np.clip(np.round(np.sqrt(np.clip(e,0,2)/2)*255),0,255).astype('u1')
A=np.stack([enc(E1),enc(E2),np.round(np.clip(near,0,1)*255).astype('u1'),np.zeros(len(V),'u1')],1)
C8=np.round(np.clip(C,0,1)**.5*255).astype('u1')
lo0=V.min(0);s0=(V.max(0)-lo0).max()/65535
blobs=[];ofs=0
def put(a):
    global ofs
    a=np.ascontiguousarray(a); b=a.tobytes(); b+=b'\0'*(-len(b)%4); r=[ofs,a.size,a.dtype.str[1:]]; blobs.append(b); ofs+=len(b); return r
quant=lambda x:np.concatenate([np.round((x-lo0)/s0),np.zeros((len(x),1))],1).astype('u2')
def pack(sel):
    vi=P3[sel].ravel(); u=UV[sel].reshape(-1,2).astype('f4'); u=np.round(u*2048)/2048
    key=np.concatenate([vi[:,None].astype('i4'),(u*2048).astype('i4')],1); _,i,inv=np.unique(np.ascontiguousarray(key).view([('',np.int32)]*3).ravel(),return_index=True,return_inverse=True)
    v=vi[i]; t=tex[sel[0]]; c=C8[v] if t in(0,3,5,6) else np.full((len(v),3),255,'u1'); gl=np.where(kind[pid[np.repeat(sel,3)[i]]]==2,255,110 if t in(1,2,4) else 20 if t==6 else 30).astype('u1')
    # a page that does not know the map draws the deck in plain teak color
    return dict(**(dict(t=0,map='deck') if t==6 else dict(t=int(t))),p=put(quant(V[v])),n=put(np.concatenate([np.round(Q[v]*127),np.zeros((len(v),1))],1).astype('i1')),c=put(np.concatenate([c,gl[:,None]],1)),a=put(A[v]),u=put(u[i].ravel()),i=put(inv.astype('u4')))
dn=np.array([p['door'] or '' for p in parts])[pid]
H=dict(lo=lo0.tolist(),s=float(s0),chunks=[],doors={})
edges=[-99e3,-6194,-4275,-2356,-400,1200,2443,4363,6300,99e3]; b_=np.digitize(cen[:,2],edges)
up=cen[:,1]>2900
for zb in range(1,len(edges)):
    for t in range(7):
        for u_ in(False,True):
            sel=np.where(vis&(dn=='')&(b_==zb)&(tex==t)&((up==u_)|(t in(1,5))))[0] if not(u_ and t in(1,5)) else []
            if len(sel): H['chunks'].append(pack(sel))
jt={j['name']:j for j in d['joints']}
def colm(P):
    m=trimesh.Trimesh(P.reshape(-1,3),np.arange(len(P)*3).reshape(-1,3),process=False); m.merge_vertices(digits_vertex=0); m.update_faces(m.nondegenerate_faces(height=2)); return dict(p=put(quant(m.vertices)),i=put(m.faces.astype('u4')))
CP=np.concatenate(col); vx=CP.reshape(-1,3); big=np.linalg.norm(np.cross(CP[:,1]-CP[:,0],CP[:,2]-CP[:,0]),axis=1)>120
H['collide']=colm(CP[big]); print('collide',big.sum())
for D_,Ps in doors.items():
    e=dict(meshes=[],collide=colm(np.concatenate(Ps)))
    for t in range(7):
        sel=np.where((dn==D_)&(tex==t))[0]
        if len(sel): e['meshes'].append(pack(sel))
    if D_=='Companionway hatch': e['j']=[dict(slides=True,axis=jt['pilothouse.companionway.travel.y']['axis'],to=40),dict(slides=True,axis=jt['pilothouse.companionway.travel.x']['axis'],to=680)]
    else:
        j=jt[J[D_]]; l=j['limits']; e['j']=[dict(slides=j['slides'],axis=j['axis'],to=l[1] if abs(l[1])>abs(l[0]) else l[0])]
    H['doors'][D_]=e
H['movers']={}
def line(a,b): a,b=np.array(a,float),np.array(b,float); k=b-a; return [a.tolist(),(k/np.linalg.norm(k)).tolist()]
for m,bs in MB.items():
    e=dict(meshes=[],parent=None,limits=None)
    for t in range(7):
        sel=np.where((dn==m)&(tex==t))[0]
        if len(sel): e['meshes'].append(pack(sel))
    jn={'~helm':'steering.cant','~rudder':'steering.helm','~tab':'steering.tab_turn','~love_seat':'saloon.love_seat_cant','~recliner':'saloon.recliner_cant','~settee':'saloon.platform_cant','~mast step':'saloon.mast_step_fold','~chair':'saloon.chair_cant','~stove':'galley.galley_stove_gimbal'}.get(m)
    if jn: e['axis']=jt[jn]['axis']; e['limits']=jt[jn]['limits']
    if outside(bs[0][0]):
        j=jt[outside(bs[0][0])[1]]; o,k=np.array(j['axis'][0],float),np.array(j['axis'][1],float); v=np.concatenate([V_[np.unique(F_)] for _,V_,F_ in bs]); q=v-o
        e['axis'],e['limits']=j['axis'],j['limits']
        if 'wheel' in m: rr=np.linalg.norm(q-np.outer(q@k,k),axis=1); a=rr>.8*rr.max(); e['r']=float(np.median(rr[a])); e['axis']=[(o+k*np.median((q@k)[a])).tolist(),j['axis'][1]]
        elif j['slides']: c_=o+k*(q@k).max(); e['axis']=[c_.tolist(),(-k).tolist()]; e['limits']=[0,-j['limits'][0]]; e['grip']=c_.tolist()
        else: rr=np.linalg.norm(q,axis=1); a=rr>rr.max()-(22 if 'throttle' in m else 6); e['grip']=((v[a].min(0)+v[a].max(0))/2).tolist()
    if m=='~anchor': v=np.concatenate([b[1] for b in bs]); e['axis']=[((v.min(0)+v.max(0))/2).tolist(),[1,0,0]]
    if m=='~tab': e['parent']='~rudder'
    if m.startswith('~helm '):
        b_=next(k for k,v in CONTROL.items() if v==m); j=HJ[b_]; e['axis'],e['limits'],e['parent']=j['axis'],j['limits'],'~helm'
        if j['slides']: e['slides']=True
        if j['value']: e['rest']=j['value']
    if m.startswith('~gangplank '):
        _,w,i=m.split(); j=jt['deck.gangplank_%s.%s'%('port' if w=='port' else 'stbd',('swing','fold_a','fold_b')[int(i)-1])]; e['axis'],e['limits']=j['axis'],j['limits']
        if i!='1': e['parent']=f'~gangplank {w} {int(i)-1}'
    if m=='~wheel':
        e['parent']='~helm'; v=np.concatenate([b[1] for b in bs]); hi_=v.mean(0)
        # the rim is the widest ring: fit its plane
        from numpy.linalg import svd
        for _ in range(30):
            q=v-hi_; r_=np.linalg.norm(q,axis=1); rim=v[r_>np.percentile(r_,70)]; hi_=(rim.max(0)+rim.min(0))/2; n_=svd(rim-rim.mean(0),full_matrices=False)[2][2]
        n_=n_*(-1 if n_[2]>0 else 1); e['axis']=[hi_.tolist(),n_.tolist()]; e['r']=float(np.median(np.linalg.norm(rim-hi_,axis=1)))
    if m.startswith(('~sail','~boom')):
        v=np.concatenate([b[1] for b in MB['~sail '+m[6:]]]); topv=v[v[:,1].argmax()]; low=v[v[:,1]<v[:,1].min()+.25*np.ptp(v[:,1])]; tack=low[low[:,2].argmax()]; e['axis']=line(tack,topv)
    H['movers'][m[1:]]=e; print(m,e['axis'],e['limits'],e.get('r'),e.get('grip'),sum(x['i'][1]//3 for x in e['meshes']))
H['screens']=[]; SC={}
for n_,v,f in MB['~helm']:
    if 'display' in n_: SC.setdefault(n_,[]).append(v[np.unique(f)])
for n_,L_ in SC.items():
    # the picture is the piece of its own color, the smallest; an older screen is all one piece. The page fills .94 by .92 of what it is given
    v=min(L_,key=lambda q:np.linalg.norm(np.ptp(q,0))); pic=len(L_)>1
    c_=(v.min(0)+v.max(0))/2; w_,E_=np.linalg.eigh(np.cov((v-v.mean(0)).T)); nn=E_[:,0]; nn=nn*(-1 if nn[2]>0 else 1); uu=np.array([0,1,0])-nn*nn[1]; uu/=np.linalg.norm(uu); rr=np.cross(uu,nn); q=v-c_
    # a side screen can stand turned a little in its own plane: find the turn with the smallest rectangle
    tn=min(np.radians(np.arange(-15,15.05,.1)),key=lambda t:np.ptp(q@(rr*np.cos(t)-uu*np.sin(t)))*np.ptp(q@(uu*np.cos(t)+rr*np.sin(t)))); rr,uu=rr*np.cos(tn)-uu*np.sin(tn),uu*np.cos(tn)+rr*np.sin(tn)
    H['screens'].append(dict(name=n_.split('.')[-1],c=(c_+nn*(np.abs(q@nn).max()+(.6 if pic else 1.5))).tolist(),n=nn.tolist(),u=uu.tolist(),w=float(np.ptp(q@rr))/(.94 if pic else 1),h=float(np.ptp(q@uu))/(.92 if pic else 1)))
print(H['screens'])
# half breadth of the outside of the hull, so the sea is never drawn inside it
sc=rs.EmbreeScene(); TriangleMesh(sc,np.concatenate(HULL).astype('f4')); nz,ny=256,48; zz=np.linspace(-10200,10600,nz); yy=np.linspace(-700,2200,ny); g=np.stack(np.meshgrid(yy,zz,indexing='ij'),-1).reshape(-1,2)
hb=np.zeros(len(g))
for sd in(1,-1):
    r_=sc.run(np.stack([np.full(len(g),sd*4000.),g[:,0],g[:,1]],1).astype('f4'),np.tile([-float(sd),0,0],(len(g),1)).astype('f4'),output=True); x_=np.where(r_['primID']>=0,4000-r_['tfar'],0); hb=np.maximum(hb,np.where(x_<4001,x_,0))
hb=np.clip(hb,0,3200); H['hull']=dict(t=put(np.round(hb/3200*255).astype('u1')),nz=nz,ny=ny,z=[-10.2,10.6],y=[-.7,2.2],m=3.2)
W=np.concatenate(wl); z=np.linspace(W[:,2].min()+1,W[:,2].max()-1,90)
hw=[(a_,abs(W[abs(W[:,2]-a_)<150][:,0]).max()) for a_ in z if (abs(W[:,2]-a_)<150).any()]; print('waterline gaps filled',90-len(hw),W[:,2].min(),W[:,2].max())
H['water']=[[float(a_),float(np.interp(a_,*zip(*hw)))] for a_ in z]
h=json.dumps(H).encode(); h+=b' '*(-len(h)%4)
raw=struct.pack('<4sI',b'SEAV',len(h))+h+b''.join(blobs); z=gzip.compress(raw,7); open(os.path.join(SITE,'boat-vr.bin'),'wb').write(z)
print('tris',vis.sum(),{t:int((vis&(tex==t)).sum()) for t in range(7)},'chunks',len(H['chunks']),'raw',len(raw)/1e6,'gz',len(z)/1e6,time.time()-t0)
import collections
print(collections.Counter({parts[i]['n']:int(((pid==i)&vis).sum()) for i in range(len(parts))}).most_common(25))
