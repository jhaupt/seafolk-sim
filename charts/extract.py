"""Pull the chart features for the Peconic bays and the Long Island Sound shore as far west as Stony Brook out of NOAA's electronic charts.

pip install pyogrio geopandas matplotlib;  python3 charts/extract.py
Downloads the New York and Connecticut charts (about 41 MB) into charts/.cache and writes charts/data and charts/peconic.png.
Source: NOAA Office of Coast Survey, NOAA ENC, public domain. Not for navigation.
"""
import os,glob,io,zipfile,urllib.request,warnings,json,sys
warnings.filterwarnings('ignore'); os.environ['OGR_S57_OPTIONS']='SPLIT_MULTIPOINT=ON,ADD_SOUNDG_DEPTH=ON,RETURN_PRIMITIVES=OFF'
import pyogrio,geopandas as gpd,pandas as pd,numpy as np
from shapely.geometry import box
H=os.path.dirname(os.path.abspath(__file__)); C=os.path.join(H,'.cache'); O=os.path.join(H,'data'); os.makedirs(O,exist_ok=True)
if not glob.glob(C+'/**/*.000',recursive=True):
    for z in('NY','CT'): zipfile.ZipFile(io.BytesIO(urllib.request.urlopen(f'https://www.charts.noaa.gov/ENCs/{z}_ENCs.zip').read())).extractall(C)
B=(-73.17,40.87,-71.83,41.308)   # west, south, east, north
# harbor charts, 1:22,000, and 1:12,000 at Port Jefferson. The cells tile the area without overlap
def covers(f): g=pyogrio.read_dataframe(f,layer='M_COVR'); return g[g['CATCOV']==1].intersects(box(*B)).any()
F=[f for f in sorted(glob.glob(C+'/**/US5*.000',recursive=True)) if covers(f)]; print(len(F),'charts')
KEEP=['OBJNAM','COLOUR','COLPAT','CATLAM','CATSPM','CATCAM','BOYSHP','BCNSHP','LITCHR','SIGGRP','SIGPER','HEIGHT','VALNMR','SECTR1','SECTR2','DRVAL1','DRVAL2','VALDCO','VALSOU','WATLEV','CATWRK','CATOBS','CATSLC','CATLMK','FUNCTN','VERCLR','VERCCL','VERCOP','CATBRG','INFORM']
def lay(*names):
    o=[]
    for f in F:
        have=[l[0] for l in pyogrio.list_layers(f)]
        for n in names:
            if n in have:
                g=pyogrio.read_dataframe(f,layer=n)
                if len(g): g['kind']=n; g['cell']=os.path.basename(f)[:-4]; o.append(g)
    g=gpd.GeoDataFrame(pd.concat(o),crs=4326); return g[g.intersects(box(*B))]
def tidy(v):
    if isinstance(v,(list,tuple,np.ndarray)): v=','.join(map(str,v))
    return None if v is None or (isinstance(v,float) and np.isnan(v)) or v=='' else v
def save(name,*layers,simp=0,poly=False):
    g=lay(*layers); g=g[[c for c in KEEP if c in g]+['kind','geometry']].copy()
    for c in g.columns[:-1]: g[c]=g[c].map(tidy)
    g=g.dropna(axis=1,how='all')
    if poly: g=g[g.geom_type.str.contains('Poly')]
    if simp: g['geometry']=g.geometry.simplify(simp)
    p=os.path.join(O,name+'.geojson'); os.path.exists(p) and os.remove(p); g.to_file(p,driver='GeoJSON',COORDINATE_PRECISION=6); print(name,len(g),round(os.path.getsize(p)/1e6,2),'MB'); return g
S=lay('SOUNDG'); q=pd.DataFrame(dict(lon=S.geometry.x.round(6),lat=S.geometry.y.round(6),depth_m=S['DEPTH'].round(1))).drop_duplicates(); q.to_csv(O+'/soundings.csv',index=False); print('soundings',len(q))
D=save('depth_areas','DEPARE','DRGARE',simp=1e-5,poly=True); save('depth_contours','DEPCNT',simp=1e-5); L=save('land','LNDARE',simp=5e-6,poly=True); save('shoreline','COALNE','SLCONS',simp=5e-6)
Y=save('buoys_and_beacons','BOYLAT','BOYSPP','BOYSAW','BCNLAT','BCNSPP'); save('lights','LIGHTS'); W=save('wrecks_rocks_obstructions','WRECKS','UWTROC','OBSTRN'); save('landmarks_and_buildings','LNDMRK','BUISGL'); save('bridges','BRIDGE'); save('seabed','SBDARE'); save('place_names','SEAARE','LNDRGN',simp=1e-4)
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
f,a=plt.subplots(figsize=(17,11)); a.set_facecolor('#e9e2cd'); D['v']=D['DRVAL1'].astype(float).clip(-2,25); D.sort_values('v').plot(ax=a,column='v',cmap='Blues',vmin=-3,vmax=22,ec='none'); L.plot(ax=a,color='#d9cda6',ec='none')
c=Y['COLOUR'].astype(str).str[0].map({'3':'#c22','4':'#1a8a3a','2':'#222'}).fillna('#d9a500'); a.scatter(Y.geometry.x,Y.geometry.y,s=15,c=c,ec='w',lw=.4,zorder=5)
a.set_xlim(B[0],B[2]);a.set_ylim(B[1],B[3]);a.set_aspect(1/np.cos(np.radians(41)));a.axis('off');plt.tight_layout();plt.savefig(H+'/peconic.png',dpi=95)
