"""Cuts the short clips in site/sounds from the field recordings listed in docs/SOUNDS.md.

python3 tools/cut_sounds.py <folder with the recordings>     needs numpy, scipy and ffmpeg
The recordings themselves are not kept in the repository. Wind rumble is filtered out, what lies between two sounds is turned down, and every clip gets the same peak.
"""
import sys,os,json,subprocess,numpy as np
from scipy.signal import butter,sosfiltfilt
from scipy.ndimage import maximum_filter1d,gaussian_filter1d
SRC=sys.argv[1]; OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','site','sounds'); os.makedirs(OUT,exist_ok=True); R=44100
# name: recording, high pass in Hz, how far to turn down the gaps (1 not at all), [start, end] in seconds
CUTS={'gull':('gull.mp3',750,.35,[(.15,4.0),(4.3,8.7),(8.7,10.7),(13.2,18.7)]),
 'pole':('pole.mp3',480,.12,[(1.7,5.0),(7.2,10.6),(34.6,40.6),(49.1,54.6),(90.8,96.4),(102.9,105.2)]),
 'mast':('mast.mp3',650,.15,[(74.4,75.3),(77.8,78.9),(79.1,80.3),(81.6,82.6),(105.3,107.3),(165.0,166.3)]),
 'rope':('rope.mp3',170,.15,[(7.4,9.0),(14.7,16.3),(21.3,22.9),(67.7,69.2),(123.5,125.0),(130.5,132.1),(137.7,139.3),(164.3,165.7)]),
 'creak':('jetty.mp3',170,.2,[(78.9,80.6),(83.4,84.8),(93.9,96.0),(142.4,143.9),(147.2,149.0),(151.3,152.6),(254.1,255.6)]),
 'thump':('hull.mp3',45,.2,[(17.72,18.6),(119.78,120.12),(120.12,121.0),(125.65,126.4),(131.55,132.3),(132.65,133.5)]),
 'marina':('marina.mp3',300,1,[(58.0,76.0)]),
 # water on a hull. lap: lying still; wash: under way, both played round and round. gurgle: single swallows and bubbles at the stern
 'lap':('lap.mp3',90,1,[(0.6,21.0),(27.2,47.4)]),'wash':('bow.mp3',110,1,[(20.0,43.0)]),
 'gurgle':('bow.mp3',160,.3,[(12.9,14.9),(50.4,52.3),(60.5,62.5)]),
 # the heat pump in the machine space: the steadiest stretch
 'pump':('heatpump.mp3',80,1,[(3.5,27.5)])}
MORE={'gurgle':[('barge.mp3',80,.3,[(1.5,3.3),(28.2,30.2),(42.0,44.0)]),('under.mp3',90,.3,[(48.5,50.4),(56.8,58.8)])]}
LOOP=('marina','lap','wash','pump')
def read(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','quiet','-i',os.path.join(SRC,f),'-ac','1','-ar',str(R),'-f','f32le','-'],stdout=subprocess.PIPE,check=True).stdout,np.float32).astype(float)
J=os.path.join(OUT,'sounds.json'); names=json.load(open(J)) if os.path.exists(J) else {}
# a kind whose recordings are not in the folder stays as it is
for k in CUTS:
  P=[CUTS[k]]+MORE.get(k,[])
  if not all(os.path.exists(os.path.join(SRC,q[0])) for q in P): continue
  names[k]=[]
  for f,hp,gap,L in P:
    x=sosfiltfilt(butter(4,hp/(R/2),'high',output='sos'),read(f))
    for a,b in L:
        i=len(names[k])
        y=x[int(a*R):int(b*R)].copy(); e=np.abs(y); env=gaussian_filter1d(maximum_filter1d(e,int(.03*R)),.012*R); p=np.percentile(env,99.5)
        if gap<1: y*=gap+(1-gap)*np.clip((env/p-.05)/.12,0,1)
        n=int((.004 if k in('thump','pole','mast') else .15 if k=='gurgle' else .03)*R) if k not in LOOP else int(.02*R); m=int((.4 if k=='gurgle' else min(.12,(b-a)/4))*R); y[:n]*=np.linspace(0,1,n); y[-m:]*=np.linspace(1,0,m)
        y*=((.2 if k=='marina' else .075 if k=='pump' else .1)/np.sqrt((y**2).mean())) if k in LOOP else .8/np.abs(y).max(); y=np.clip(y,-.95,.95); o=f'{k}{i+1}.mp3'; names[k].append(o)
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(R),'-ac','1','-i','-','-map_metadata','-1','-b:a','64k' if k in('lap','wash','pump') else '80k',os.path.join(OUT,o)],input=y.astype(np.float32).tobytes(),check=True)
json.dump(names,open(os.path.join(OUT,'sounds.json'),'w'),indent=1); print(sum(os.path.getsize(os.path.join(OUT,f)) for f in os.listdir(OUT))//1000,'kB',{k:len(v) for k,v in names.items()})
