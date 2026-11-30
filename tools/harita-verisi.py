import json,sys,glob,os,math,random
from shapely.geometry import shape, box, mapping, Point, LineString
from shapely.ops import unary_union
from shapely import STRtree
EXT='/home/claude/ext'
mah=json.load(open(EXT+'/istanbul-sdss/data/mahalleleri/fatih.geojson'))
fat=[]
for f in mah['features']:
    g=shape(f['geometry']).buffer(0)
    nm=f['properties']['tags']['name'].replace(' Mahallesi','')
    fat.append((nm,g))
fatih=unary_union([g for _,g in fat]).buffer(0.00003).buffer(-0.00003)
minx,miny,maxx,maxy=fatih.bounds
print('fatih bounds',fatih.bounds)
PX,PY=0.016,0.011
bb=box(minx-PX,miny-PY,maxx+PX,maxy+PY)
BX0,BY0,BX1,BY1=bb.bounds
# other districts
others=[]
for fn in sorted(glob.glob(EXT+'/istanbul-sdss/data/mahalleleri/*.geojson')):
    dn=os.path.basename(fn)[:-8]
    if dn=='fatih': continue
    d=json.load(open(fn))
    gs=[shape(f['geometry']).buffer(0) for f in d['features']]
    u=unary_union(gs)
    if not u.intersects(bb): continue
    c=u.intersection(bb).buffer(0.00003).buffer(-0.00003)
    if c.area<1e-7: continue
    others.append((dn,c))
    print(' district',dn,round(c.area*1e4,3))
def q(v): return round(v,5)
def polys(g,tol=0.00004):
    g=g.simplify(tol)
    out=[]
    for p in (g.geoms if g.geom_type in('MultiPolygon','GeometryCollection') else [g]):
        if p.geom_type!='Polygon' or p.area<2e-8: continue
        out.append([[ [q(x),q(y)] for x,y in p.exterior.coords]]+[[[q(x),q(y)] for x,y in r.coords] for r in p.interiors if abs(shapely_area(r))>2e-8])
    return out
from shapely.geometry import Polygon
def shapely_area(r): return Polygon(r).area
# roads
raw=json.load(open(EXT+'/Trafik_Tahmini_ve_Rota_Planlama_/cache/224742f0425fd82a73bca2b32d898d162b515418.json'))
nodes={}
ways=[]
for e in raw['elements']:
    if e['type']=='node': nodes[e['id']]=(e['lon'],e['lat'])
CLS={'motorway':0,'motorway_link':0,'trunk':0,'trunk_link':0,'primary':1,'primary_link':1,'secondary':2,'secondary_link':2,'tertiary':3,'tertiary_link':3,'residential':4,'unclassified':4,'living_street':4,'road':4,'pedestrian':5,'service':5}
from collections import Counter
cnt=Counter()
for e in raw['elements']:
    if e['type']!='way': continue
    t=e.get('tags',{}); hw=t.get('highway')
    if hw not in CLS: cnt['skip:'+str(hw)]+=1; continue
    if t.get('access') in('private','no'): continue
    if t.get('area')=='yes': continue
    pts=[nodes[n] for n in e['nodes'] if n in nodes]
    if len(pts)<2: continue
    if not any(BX0<=x<=BX1 and BY0<=y<=BY1 for x,y in pts): continue
    c=CLS[hw]
    if hw=='service' and t.get('service') in('parking_aisle','driveway'): continue
    cnt[hw]+=1
    ow=t.get('oneway')
    o=1 if (ow in('yes','true','1') or t.get('junction')=='roundabout' or hw in('motorway','motorway_link')) else (-1 if ow=='-1' else 0)
    name=t.get('name') or t.get('name:tr') or ''
    br=1 if t.get('bridge') and t.get('bridge')!='no' else 0
    tn=1 if t.get('tunnel') and t.get('tunnel')!='no' else 0
    ways.append(dict(ids=[n for n in e['nodes'] if n in nodes],c=c,o=o,name=name,br=br,tn=tn))
print(cnt.most_common(30))
# keep only nodes within bbox: clip ways by splitting where nodes leave bbox
def inb(n):
    x,y=nodes[n]; return BX0<=x<=BX1 and BY0<=y<=BY1
cl=[]
for w in ways:
    seg=[]
    for n in w['ids']:
        if inb(n): seg.append(n)
        else:
            if len(seg)>=2: cl.append({**w,'ids':seg})
            seg=[]
    if len(seg)>=2: cl.append({**w,'ids':seg})
ways=cl
# largest connected component (undirected)
adj={}
for w in ways:
    ids=w['ids']
    for a,b in zip(ids,ids[1:]):
        adj.setdefault(a,set()).add(b); adj.setdefault(b,set()).add(a)
seen={};comp=0;sizes=[]
for s in adj:
    if s in seen: continue
    st=[s];seen[s]=comp;k=0
    while st:
        u=st.pop();k+=1
        for v in adj[u]:
            if v not in seen: seen[v]=comp;st.append(v)
    sizes.append(k);comp+=1
big=max(range(comp),key=lambda i:sizes[i])
ways=[w for w in ways if seen[w['ids'][0]]==big]
print('ways',len(ways),'comp sizes',sorted(sizes)[-3:])
# index nodes
idx={};coords=[]
for w in ways:
    for n in w['ids']:
        if n not in idx:
            idx[n]=len(coords); x,y=nodes[n]; coords.append((round((x-BX0)*1e5),round((y-BY0)*1e5)))
names=[''];nidx={'':0}
W=[]
for w in ways:
    nm=w['name'].strip()
    if nm not in nidx: nidx[nm]=len(names);names.append(nm)
    W.append([w['c'],w['o'],nidx[nm],w['br']|(w['tn']<<1),[idx[n] for n in w['ids']]])
print('nodes',len(coords),'names',len(names))
# mahalle assignment & address nodes (inside Fatih, on named class 3-5 or 2 streets)
tree=STRtree([g for _,g in fat])
def mah_of(x,y):
    p=Point(x,y)
    for i in tree.query(p):
        if fat[i][1].contains(p): return int(i)
    return -1
random.seed(34)
addr={}
for wi,w in enumerate(ways):
    if not w['name'] or w['c'] in(0,): continue
    for n in w['ids']:
        if n in addr: continue
        x,y=nodes[n]; m=mah_of(x,y)
        if m>=0: addr[n]=(idx[n],nidx[w['name'].strip()],m,w['c'])
A=list(addr.values())
print('addr nodes',len(A))
# POIs
KINDS={
 'yemek':(['Ocakbaşı','Lokantası','Kebap Salonu','Pide Fırını','Dürüm Evi','Köftecisi','Esnaf Lokantası','Balık Evi','Çorbacısı','Kuru Fasulyecisi','Mantı Evi','Tantuni'],22),
 'tatli':(['Baklavacısı','Muhallebicisi','Tatlı Evi','Künefe Salonu','Pastanesi','Dondurmacısı','Lokumcusu'],12),
 'eczane':(['Eczanesi'],12),
 'market':(['Şarküteri','Manav','Kuruyemiş','Bakkal'],8),
}
FIRST=['Hattat','Çınaraltı','Yedikule','Lale','Tarihi Yarımada','Usta Sabri','Hacı Nuri','Kubbe','Surdibi','Fener','Nöbetçi','Çeşme','Sahaflar','Marmara','Haliç','Köşe','Meydan','Saray','Kandil','Mimar','Şifa','Derman','Sıhhat','Hayat','Yeni Şifa','Ayşe Hanım','Bereket','Gül','Nar','Sedef','Yakamoz','Poyraz','Lodos','Divan','Has','Sultan Sofrası','Güvercin','Limon','Ihlamur','Zeytin','Çarşı','Tulumba','Fıstık','Altın Tepsi','Kaymak','Mis','Şerbet','Nane','Bakırcı','Kervan']
pois=[];used=set();usedn=set()
cand=[a for a in A if a[3] in(2,3,4)]
random.shuffle(cand)
ECZ=['Şifa','Derman','Sıhhat','Hayat','Yeni Şifa','Nöbetçi','Gül','Meydan','Çarşı','Köşe','Fener','Marmara','Haliç','Lale','Ihlamur','Nane']
def far(i,mind):
    x,y=coords[i]
    for p in pois:
        px,py=coords[p['n']]
        if (px-x)**2+(py-y)**2<mind*mind: return False
    return True
ci=0
for kind,(sufs,count) in KINDS.items():
    made=0
    while made<count and ci<len(cand):
        a=cand[ci];ci+=1
        if not far(a[0],110): continue
        for _ in range(50):
            f=random.choice(ECZ if kind=='eczane' else FIRST); s=random.choice(sufs)
            if kind!='eczane' and f in ECZ[:5]: continue
            nm=f+' '+s
            if nm not in usedn: break
        usedn.add(nm)
        pois.append(dict(n=a[0],k=kind,nm=nm,s=a[1],m=a[2])); made+=1
# fuel stations: on class 1-2 roads in/near fatih, spread
st=[a for a in A if a[3] in(1,2)]
random.shuffle(st)
fuel=[]
for a in st:
    x,y=coords[a[0]]
    if all((coords[f['n']][0]-x)**2+(coords[f['n']][1]-y)**2>1500**2 for f in fuel):
        fuel.append(dict(n=a[0],s=a[1],m=a[2]))
    if len(fuel)>=4: break
print('pois',len(pois),'fuel',len(fuel))
out=dict(
 bbox=[BX0,BY0,BX1,BY1],
 nodes=[v for c in coords for v in c],
 names=names, ways=W,
 mah=[dict(nm=nm,c=[q(g.representative_point().x),q(g.representative_point().y)],p=polys(g)) for nm,g in fat],
 fatih=polys(fatih,0.00003),
 others=[dict(id=dn,p=polys(c)) for dn,c in others],
 addr=[[a[0],a[1],a[2]] for a in A],
 pois=pois, fuel=fuel)
s=json.dumps(out,ensure_ascii=False,separators=(',',':'))
open('/home/claude/game/site/fatih.json','w').write(s)
print('bytes',len(s.encode()))
