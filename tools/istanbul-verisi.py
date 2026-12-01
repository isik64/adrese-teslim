"""istanbul.json üretir: 39 ilçenin sadeleştirilmiş sınırı, merkezi, alanı, yakası ve komşuları.
Kaynak: istanbul-sdss/istanbul-sdss deposu (Apache-2.0; sınırlar OpenStreetMap kökenli, ODbL).
Kullanım: python3 tools/istanbul-verisi.py <istanbul-sdss klasörü>"""
import json,glob,os,sys
from shapely.geometry import shape,mapping
from shapely.ops import unary_union
src=sys.argv[1] if len(sys.argv)>1 else '/home/user/istanbul-sdss/istanbul-sdss'
G={}
for fn in sorted(glob.glob(src+'/data/mahalleleri/*.geojson')):
    k=os.path.basename(fn)[:-8]; d=json.load(open(fn))
    G[k]=unary_union([shape(f['geometry']).buffer(0) for f in d['features']]).buffer(0.0004).buffer(-0.0004)
# Boğaz ve deniz bağlantıları (köprü, tünel, vapur)
LINK=[("fatih","beyoglu"),("besiktas","uskudar"),("sariyer","beykoz"),("fatih","kadikoy"),("adalar","kartal"),("adalar","maltepe"),("adalar","pendik")]
ASIA={"adalar","atasehir","beykoz","cekmekoy","kadikoy","kartal","maltepe","pendik","sancaktepe","sile","sultanbeyli","tuzla","umraniye","uskudar"}
q=lambda v:round(v,4)
out={}
for k,g in G.items():
    s=g.simplify(0.0012,preserve_topology=True)
    polys=[p for p in (s.geoms if s.geom_type=='MultiPolygon' else [s]) if p.area>2e-6]
    coords=[[[ [q(x),q(y)] for x,y in p.exterior.coords]] for p in polys]
    rp=g.representative_point()
    adj=sorted(o for o,h in G.items() if o!=k and g.buffer(0.0015).intersects(h))
    out[k]={"p":coords,"c":[q(rp.x),q(rp.y)],"a":round(g.area*1e4,2),"asia":k in ASIA,"adj":adj}
for a,b in LINK:
    for x,y in ((a,b),(b,a)):
        if y not in out[x]["adj"]: out[x]["adj"].append(y)
json.dump(out,open(os.path.join(os.path.dirname(__file__),'..','istanbul.json'),'w'),separators=(',',':'),ensure_ascii=False)
print(len(out),'ilçe', os.path.getsize(os.path.join(os.path.dirname(__file__),'..','istanbul.json'))//1024,'KB')
for k in ['fatih','tuzla','silivri','adalar','besiktas','uskudar']: print(k,out[k]['adj'])
