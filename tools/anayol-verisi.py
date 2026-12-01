"""anayol.json üretir: bütün İstanbul'un ana yol ağı (otoyol, ekspres yol, birinci ve ikinci derece yollar).
Kaynak: Samet-Batuhan/Trafik_Tahmini_ve_Rota_Planlama_ deposundaki Overpass önbelleği (OpenStreetMap, ODbL, 4 Ocak 2025).
Çıktı: n = düğümler [lon,lat,...] (1e5 ölçekli tamsayı), e = kenarlar [a,b,sınıf,ara noktalar(düz dizi)]
Kullanım: python3 tools/anayol-verisi.py <önbellek klasörü>"""
import json,glob,os,sys,math
from collections import defaultdict
src=sys.argv[1] if len(sys.argv)>1 else '/home/user/ext/Trafik_Tahmini_ve_Rota_Planlama_/cache'
CLS={'motorway':0,'motorway_link':0,'trunk':0,'trunk_link':0,'primary':1,'primary_link':1,'secondary':2}
nodes={};ways={}
for fn in glob.glob(src+'/*.json'):
    if os.path.getsize(fn)<100000: continue
    for e in json.load(open(fn))['elements']:
        if e['type']=='node': nodes[e['id']]=(e['lon'],e['lat'])
        elif e['type']=='way' and e.get('tags',{}).get('highway') in CLS: ways[e['id']]=e
deg=defaultdict(int)
for w in ways.values():
    ns=[n for n in w['nodes'] if n in nodes]
    for i,n in enumerate(ns): deg[n]+= 1 if 0<i<len(ns)-1 else 2
# kenarlar: kavşaktan kavşağa
edges=[]
for w in ways.values():
    ns=[n for n in w['nodes'] if n in nodes]; c=CLS[w['tags']['highway']]
    if len(ns)<2: continue
    cur=[ns[0]]
    for n in ns[1:]:
        cur.append(n)
        if deg[n]>2 or n==ns[-1]: edges.append((cur[0],cur[-1],c,cur)); cur=[n]
# en büyük bağlı bileşen
adj=defaultdict(list)
for a,b,c,p in edges: adj[a].append(b); adj[b].append(a)
seen=set();best=set()
for s in adj:
    if s in seen: continue
    comp={s};st=[s]
    while st:
        x=st.pop()
        for y in adj[x]:
            if y not in comp: comp.add(y);st.append(y)
    seen|=comp
    if len(comp)>len(best): best=comp
edges=[e for e in edges if e[0] in best]
# geometri sadeleştirme (Douglas-Peucker, ~8 m)
def dp(pts,tol):
    if len(pts)<3: return pts
    a,b=pts[0],pts[-1]; dx,dy=b[0]-a[0],b[1]-a[1]; L=math.hypot(dx,dy) or 1e-12; mi,md=0,0
    for i in range(1,len(pts)-1):
        d=abs(dy*(pts[i][0]-a[0])-dx*(pts[i][1]-a[1]))/L
        if d>md: mi,md=i,d
    return dp(pts[:mi+1],tol)[:-1]+dp(pts[mi:],tol) if md>tol else [a,b]
idx={};N=[]
def nid(n):
    if n not in idx: idx[n]=len(N)//2; x,y=nodes[n]; N.extend([round(x*1e5),round(y*1e5)])
    return idx[n]
E=[]
for a,b,c,p in edges:
    g=dp([nodes[n] for n in p],0.00008)
    mid=[]
    for x,y in g[1:-1]: mid.extend([round(x*1e5),round(y*1e5)])
    E.append([nid(a),nid(b),c,mid])
out=os.path.join(os.path.dirname(__file__),'..','anayol.json')
json.dump({"n":N,"e":E},open(out,'w'),separators=(',',':'))
print('düğüm',len(N)//2,'kenar',len(E),'boyut',os.path.getsize(out)//1024,'KB')
