"""Downloads what stands above the water into charts/.cache: buildings, docks, towers and bridges from OpenStreetMap,
ground height from USGS 3DEP, land cover from ESA WorldCover, tree height from Meta and WRI. About 250 MB. Run before build_map.py.
pip install rasterio shapely numpy;  python3 charts/fetch_land.py
"""
import json,os,time,urllib.request,urllib.parse,sys
import numpy as np,rasterio
from rasterio.windows import from_bounds
from rasterio.enums import Resampling
from rasterio.warp import transform_bounds
C=os.path.join(os.path.dirname(os.path.abspath(__file__)),'.cache')+'/'; os.makedirs(C+'osm',exist_ok=True); W,Sx,E,N=-73.17,40.87,-72.02,41.18
def q(name,body):
    p=C+'osm/'+name+'.json'
    if os.path.exists(p): return
    for t in range(5):
        try:
            r=urllib.request.Request('https://overpass-api.de/api/interpreter',data=urllib.parse.urlencode({'data':body}).encode(),headers={'User-Agent':'map-lookup/1.0'}); d=urllib.request.urlopen(r,timeout=200).read(); json.loads(d); open(p,'wb').write(d); print(name,len(d)/1e6); time.sleep(3); return
        except Exception as e: print(name,e); time.sleep(20*(t+1))
xs=np.linspace(W,E,8); ys=np.linspace(Sx,N,4)
for i in range(7):
    for j in range(3): b=f'{ys[j]:.5f},{xs[i]:.5f},{ys[j+1]:.5f},{xs[i+1]:.5f}'; q(f'b{i}{j}',f'[out:json][timeout:180];(way[building]({b});relation[building]({b}););out tags geom;')
b=f'{Sx},{W},{N},{E}'
q('structures',f'[out:json][timeout:180];(nwr[man_made~"^(pier|breakwater|groyne|water_tower|windmill|tower|lighthouse|mast|silo|storage_tank|chimney)$"]({b});way[bridge][highway]({b});way[bridge][railway]({b});way[waterway=dam]({b}););out tags geom;')
q('roads',f'[out:json][timeout:180];(way[highway~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)$"]({b}););out tags geom;')
# Port Jefferson, in more detail
b='40.935,-73.115,40.985,-73.045'
q('port',f'[out:json][timeout:180];(nwr[man_made]({b});nwr[amenity~"^(ferry_terminal|parking)$"]({b});nwr[leisure~"^(marina|slipway|park|pitch)$"]({b});nwr[landuse]({b});way[highway]({b});way[building][name]({b}););out tags geom;')
# Sag Harbor: docks, lanes, parking
b='40.996,-72.312,41.0065,-72.280'
q('sag',f'[out:json][timeout:120];(nwr[name](40.9985,-72.3035,41.0065,-72.2885);nwr[leisure]({b});way[highway]({b});nwr[amenity=parking]({b});nwr[man_made](40.996,-72.312,41.012,-72.280););out tags geom;')
os.environ['GDAL_DISABLE_READDIR_ON_OPEN']='EMPTY_DIR'; os.environ['CPL_VSIL_CURL_ALLOWED_EXTENSIONS']='.tif'
def grab(url,out,res,rs):
    if os.path.exists(C+out): return
    with rasterio.open('/vsicurl/'+url) as d:
        l,b,r,t=transform_bounds(4326,d.crs,W,Sx,E,N); B=d.bounds; l,b,r,t=max(l,B.left),max(b,B.bottom),min(r,B.right),min(t,B.top)
        if l>=r or b>=t: print('no overlap',out); return
        w=from_bounds(l,b,r,t,d.transform); k=max(1,res/abs(d.res[0]) if res else 1); s=(round(w.height/k),round(w.width/k)); a=d.read(1,window=w,out_shape=s,resampling=rs,boundless=False); np.savez_compressed(C+out,a=a,b=[l,b,r,t],crs=str(d.crs),nodata=-9999 if d.nodata is None else d.nodata); print(out,a.shape,a.min(),a.max(),d.crs,d.res)
D='https://prd-tnm.s3.amazonaws.com/StagedProducts/Elevation/13/TIFF/current/'
for a in(41,42):
    for o in(73,74): grab(D+f'n{a}w0{o}/USGS_13_n{a}w0{o}.tif',f'dem{a}_{o}.npz',0,Resampling.nearest)
grab('https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N39W075_Map.tif','cover.npz',0,Resampling.nearest)
p=C+'chm_tiles.geojson'; B='https://dataforgood-fb-data.s3.amazonaws.com/forests/v1/alsgedi_global_v6_float/'
if not os.path.exists(p): urllib.request.urlretrieve(B+'tiles.geojson',p)
from shapely.geometry import shape,box
for f in json.load(open(p))['features']:
    if shape(f['geometry']).intersects(box(W,Sx,E,N)): t=f['properties']['tile']; print(t); grab(B+f'chm/{t}.tif',f'chm_{t}.npz',10,Resampling.average)
# ---- the east end, added 30 December 2026: from the old edge of the map to Montauk Point
W,E=-72.03,-71.83; b=f'{Sx},{W},{N},{E}'
q('b_e',f'[out:json][timeout:180];(way[building]({b});relation[building]({b}););out tags geom;')
q('structures_e',f'[out:json][timeout:180];(nwr[man_made~"^(pier|breakwater|groyne|water_tower|windmill|tower|lighthouse|mast|silo|storage_tank|chimney)$"]({b});way[bridge][highway]({b});way[bridge][railway]({b});way[waterway=dam]({b}););out tags geom;')
q('roads_e',f'[out:json][timeout:180];(way[highway~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)$"]({b}););out tags geom;')
b='41.040,-71.960,41.085,-71.900'
q('montauk',f'[out:json][timeout:120];(nwr[name]({b});nwr[leisure]({b});way[highway]({b});nwr[amenity=parking]({b});nwr[man_made]({b}););out tags geom;')
# ---- Orient, 31 December 2026
b='41.128,-72.320,41.146,-72.290'
q('orient',f'[out:json][timeout:120];(nwr[name]({b});nwr[leisure]({b});way[highway]({b});nwr[amenity=parking]({b});nwr[man_made]({b}););out tags geom;')
# ---- New Suffolk, 31 December 2026
b='40.983,-72.486,40.999,-72.464'
q('newsuffolk',f'[out:json][timeout:120];(nwr[name]({b});nwr[leisure]({b});way[highway]({b});nwr[amenity=parking]({b});nwr[man_made]({b}););out tags geom;')
for o in(72,73): grab(D+f'n42w0{o}/USGS_13_n42w0{o}.tif',f'dem42_{o}e.npz',0,Resampling.nearest)
grab(D+'n41w073/USGS_13_n41w073.tif','dem41_73e.npz',0,Resampling.nearest)     # there is no land south of 41 N farther east
grab('https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N39W072_Map.tif','cover_e.npz',0,Resampling.nearest)
for f in json.load(open(p))['features']:
    if shape(f['geometry']).intersects(box(W,Sx,E,N)): t=f['properties']['tile']; print(t); grab(B+f'chm/{t}.tif',f'chm_{t}e.npz',10,Resampling.average)
# ---- the north, added 31 December 2026: all of Plum Island, the Gull Islands, Fishers Island and the shore of Connecticut. Buildings and roads for the islands only
W,E,Sx,N=-73.17,-71.83,41.17,41.308
b='41.170,-72.235,41.298,-71.905'
q('b_n',f'[out:json][timeout:180];(way[building]({b});relation[building]({b}););out tags geom;')
q('roads_n',f'[out:json][timeout:180];(way[highway~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified|service)$"]({b}););out tags geom;')
b=f'41.178,{W},{N},{E}'
q('structures_n',f'[out:json][timeout:180];(nwr[man_made~"^(pier|breakwater|groyne|water_tower|windmill|tower|lighthouse|mast|silo|storage_tank|chimney)$"]({b});way[bridge][highway]({b});way[bridge][railway]({b}););out tags geom;')
for o in(72,73,74): grab(D+f'n42w0{o}/USGS_13_n42w0{o}.tif',f'dem42_{o}n.npz',0,Resampling.nearest)
for o,n in(('075','n'),('072','en')): grab(f'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N39W{o}_Map.tif',f'cover_{n}.npz',0,Resampling.nearest)
for f in json.load(open(p))['features']:
    if shape(f['geometry']).intersects(box(W,Sx,E,N)): t=f['properties']['tile']; print(t); grab(B+f'chm/{t}.tif',f'chm_{t}n.npz',10,Resampling.average)
# ---- the south shore, added 31 December 2026: Shinnecock and Moriches Bays, their barrier beaches and inlets, and the ocean beach of the South Fork
W,E,Sx,N=-73.17,-71.83,40.73,40.875
for i,(a,c) in enumerate(((-73.17,-72.92),(-72.92,-72.72),(-72.72,-72.52),(-72.52,-72.30))):
    b=f'{Sx},{a},{N},{c}'; q(f'b_s{i}',f'[out:json][timeout:180];(way[building]({b});relation[building]({b}););out tags geom;')
b=f'{Sx},{W},{N},{E}'
q('structures_s',f'[out:json][timeout:180];(nwr[man_made~"^(pier|breakwater|groyne|water_tower|windmill|tower|lighthouse|mast|silo|storage_tank|chimney)$"]({b});way[bridge][highway]({b});way[bridge][railway]({b});way[waterway=dam]({b}););out tags geom;')
q('roads_s',f'[out:json][timeout:180];(way[highway~"^(motorway|trunk|primary|secondary|tertiary|residential|unclassified)$"]({b}););out tags geom;')
for o in(73,74): grab(D+f'n41w0{o}/USGS_13_n41w0{o}.tif',f'dem41_{o}s.npz',0,Resampling.nearest)
for o,n in(('075','s'),('072','es')): grab(f'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N39W{o}_Map.tif',f'cover_{n}.npz',0,Resampling.nearest)
for f in json.load(open(p))['features']:
    if shape(f['geometry']).intersects(box(W,Sx,E,N)): t=f['properties']['tile']; print(t); grab(B+f'chm/{t}.tif',f'chm_{t}s.npz',10,Resampling.average)
