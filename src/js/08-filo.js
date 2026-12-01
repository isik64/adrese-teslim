/* ================= filo: araç sınıfları, şoförler, iş panosu, seferler, kariyer =================
   Çekirdek döngü: panodan iş seç → uygun aracı ve şoförü gönder → araç gerçek yoldan gider
   → döner, kasa çalar → para bir sonraki araca yaklaşır. Uzun seferler haritadan çıkar,
   gerçek saatle sürer, sayfa kapalıyken de ilerler; dönüşte depoda tahsilat bekler. */
const VT={
 motor:{t:"Motosiklet",k:"Ekspres",lic:"A2",spd:1,lvl:1,price:600,cap:"2–4 paket",d:"Yemek, eczane, market. Kısa ve sık iş; haritadaki ₺ işaretlerinden."},
 panelvan:{t:"Panelvan",k:"Şehir içi kargo",lic:"B",spd:.8,lvl:3,price:2400,cap:"1,5 t · 10 m³",d:"Depodan 4–7 adrese koli dağıtır ya da esnaftan toplar. Bir tur 2–4 dakika."},
 kamyonet:{t:"Kamyonet",k:"İlçe dışı",lic:"B",spd:.74,lvl:5,price:7500,cap:"3,5 t · 20 m³",d:"Hal, Beyoğlu, Zeytinburnu, Bakırköy. Haritadan çıkar, 7–14 dakikada döner."},
 kamyon:{t:"Kamyon",k:"Sanayi hattı",lic:"C",src:1,spd:.66,lvl:8,price:22000,cap:"18 t · 45 m³",d:"Gebze, Tuzla, İzmit, Hadımköy. 30–60 dakikalık sefer. C ehliyeti ve SRC ister."},
 tir:{t:"Tır",k:"Uzun yol",lic:"CE",src:1,spd:.58,lvl:11,price:65000,cap:"40 t · 90 m³",d:"Adapazarı, Bursa, Ankara, İzmir. 2–7 saat. Yatmadan bağla, sabah tahsil et."}
};
const VORD=["motor","panelvan","kamyonet","kamyon","tir"];
/* büyük araç atölyesi: c<1 ise aracın fiyatına oran */
const FUP={
 motor:{t:"Motor ayarı",ic:"wrench",lv:[{d:"Fabrika ayarı",m:1},{d:"%10 hızlı",m:1.1,c:.12,s:40},{d:"%20 hızlı",m:1.2,c:.3,s:120}]},
 bag:{t:"Kasa",ic:"box",lv:[{d:"Standart kasa",m:1},{d:"Raf sistemi · ücret +%10",m:1.1,c:.15,s:60},{d:"Uzatılmış kasa · ücret +%20",m:1.2,c:.35,s:180}]},
 tank:{t:"Yakıt",ic:"fuel",lv:[{d:"Standart",m:1},{d:"Eko sürüş paketi · gider −%20",m:.8,c:.1,s:45},{d:"Aerodinamik kit · gider −%35",m:.65,c:.25,s:150}]}};
const payMul=c=>c.s.vt==="motor"?1:FUP.bag.lv[c.s.up.bag].m*(.9+.1*c.s.care);   // kasa ve şoförün titizliği ücreti etkiler
const vRank=vt=>VORD.indexOf(vt);
/* depo kademeleri = bölümler. Her kademe yeni araç sınıfını ve yeni sefer bölgesini açar. */
const DEPO=[
 {t:"Aksaray dükkânı",b:"Bölüm 1 · Mahalle",d:"Bir tezgâh, bir çaycı, bir motor. İş sahası Fatih.",ic:"home"},
 {t:"Rampalı depo",b:"Bölüm 2 · İlçe dışı",c:6000,s:180,lvl:4,vt:"kamyonet",d:"Yükleme rampası, kamyonet park yeri ve 150 kolilik raf. Komşu ilçelere şube kurmanın ve kendi malını çekmenin yolu açılır.",fun:"Rampa geldi; artık koliyi sırtta taşımak yok."},
 {t:"Aktarma merkezi",b:"Bölüm 3 · Sanayi hattı",c:18000,s:480,lvl:7,nd:8,vt:"kamyon",d:"Forklift, kantar, 600 kolilik raf. Kamyon açılır; Tuzla'ya şubeyle Gebze, Arnavutköy'le Hadımköy, Silivri'yle Çorlu seferleri.",fun:"Forkliftçi Ramazan işe başladı; kendisi forklifti 'Şimşek' diye çağırıyor."},
 {t:"Lojistik üssü",b:"Bölüm 4 · Uzun yol",c:50000,s:900,lvl:10,nd:18,vt:"tir",d:"Tır parkı, 2.000 kolilik raf. Tuzla kapısından Anadolu'ya, Silivri kapısından Trakya'ya uzun yol.",fun:"Dorse sahası o kadar büyük ki çaycı artık bisikletle dolaşıyor."}];
const depFor=vt=>DEPO.findIndex(x=>x.vt===vt);   // -1: dükkân yeter
const DRVCOL=["#2fd6c3","#ffd166","#ff7eb6","#7fb2ff","#6ee7a8","#ff9f43","#c9a7ff","#ff6b6b","#4fd1ff","#e8e36b","#a3e635","#f0abfc"];
const dcol=d=>d?DRVCOL[d.id%DRVCOL.length]:"#5b6b80";
const LIC_ORD=["A2","B","C","CE"];
const hasLic=(d,l)=>d.lic.includes(l);
const canDrive=(d,vt)=>!!d&&!d.kurs&&hasLic(d,VT[vt].lic)&&(!VT[vt].src||!!d.src);
const KURS={C:{t:"C ehliyeti",need:"B",c:1500,s:180,d:"Kamyon kullanabilir"},CE:{t:"CE ehliyeti",need:"C",c:3200,s:360,d:"Tır çekebilir"},src:{t:"SRC belgesi",need:"C",c:1200,s:240,d:"Ticari yük taşıyabilir"}};
const GATES={d100:{n:"D-100",s:"Anadolu, Gebze, Ankara",ll:[28.9243,41.0197]},sahil:{n:"Sahil yolu",s:"Bakırköy, Trakya",ll:[28.9039,40.9804]},edk:{n:"Edirnekapı",s:"Hal, Eyüp, TEM",ll:[28.9357,41.0314]},ata:{n:"Atatürk Köprüsü",s:"Beyoğlu, Şişli",ll:[28.9678,41.0254]}};
// [varış, kapı, süre (gerçek dakika), ücret]
const DEST={
 ilce:[["Bayrampaşa Hal","edk",9,1300,"bayrampasa"],["Eyüp toptancılar","edk",8,1200,"eyupsultan"],["Zeytinburnu tekstil","sahil",8,1150,"zeytinburnu"],["Beyoğlu mağazaları","ata",7,1050,"beyoglu"],["Şişli plazaları","ata",11,1600,"sisli"],["Beşiktaş çarşı","ata",12,1750,"besiktas"]],
 sehir:[["Gebze OSB","d100",40,5400],["Dilovası OSB","d100",45,6000],["İzmit liman","d100",58,7600],["Hadımköy lojistik","sahil",32,4400],["Çorlu sanayi","sahil",50,6800]],
 uzun:[["Adapazarı · Hendek OSB","d100",130,17500],["Bursa · Nilüfer OSB","d100",170,22500],["Ankara · Ostim","d100",300,39000],["İzmir · Kemalpaşa","sahil",420,54000],["Edirne · Kapıkule","sahil",200,26000]]};
const JK={dag:{vt:"panelvan",t:"Kargo dağıtımı",life:[150,240]},top:{vt:"panelvan",t:"Esnaf toplama",life:[150,240]},
  ilce:{vt:"kamyonet",t:"İlçe dışı",life:[240,380],xp:130},sehir:{vt:"kamyon",t:"Sanayi hattı",life:[360,620],xp:340},uzun:{vt:"tir",t:"Uzun yol",life:[600,900],xp:950}};
/* bir işi, istenen sınıf ya da daha büyük her araç yapabilir; büyüdükçe gider artar, şehir içinde yavaşlar */
const canDo=(vt,j)=>vt!=="motor"&&vRank(vt)>=vRank(j.vt);
const oversize=(vt,j)=>Math.max(0,vRank(vt)-vRank(j.vt));
const costFor=(j,vt,c)=>Math.round((j.cost+j.pay*.14*oversize(vt,j))*(c?FUP.tank.lv[c.s.up.tank].m:1)/5)*5;
const cntVt=vt=>S.couriers.filter(v=>v.vt===vt).length;
const cc=k=>(S.cc&&S.cc[k])||0;
const drvOf=v=>v&&v.dr>=0?S.staff.find(d=>d.id===v.dr):null;
const vehOf=d=>S.couriers.find(v=>v.dr===d.id);
const vName=c=>c.s.name||"Sürücüsüz";
const vBusy=c=>!!c.s.run||inShop(c)||(c.s.vt==="motor"&&c.stops.some(s=>s.type!=="post"&&s.type!=="park"));

/* ---------- araç çizimleri (haritada üstten) ---------- */
function drawTruck(vt){
  const L={panelvan:58,kamyonet:66,kamyon:86,tir:118}[vt],W={panelvan:28,kamyonet:30,kamyon:34,tir:34}[vt],s=128,c=document.createElement("canvas"); c.width=c.height=s; const x=c.getContext("2d"); x.translate(s/2,s/2);
  const rr=(a,b,w,h,r)=>{ x.beginPath(); x.moveTo(a+r,b); x.arcTo(a+w,b,a+w,b+h,r); x.arcTo(a+w,b+h,a,b+h,r); x.arcTo(a,b+h,a,b,r); x.arcTo(a,b,a+w,b,r); x.closePath(); };
  const sc=Math.min(1,112/L); x.scale(sc,sc); const top=-L/2;
  const g=x.createLinearGradient(0,top,0,top-34); g.addColorStop(0,"rgba(255,236,170,.6)"); g.addColorStop(1,"rgba(255,236,170,0)"); x.fillStyle=g; x.beginPath(); x.moveTo(-W/2+4,top); x.lineTo(-W/2-8,top-34); x.lineTo(W/2+8,top-34); x.lineTo(W/2-4,top); x.fill();
  x.fillStyle="rgba(0,0,0,.35)"; rr(-W/2+2,top+3,W,L,6); x.fill();
  const cab=vt==="tir"?24:vt==="kamyon"?22:L*.3;
  x.fillStyle="#e9eef6"; x.strokeStyle="#0a121c"; x.lineWidth=2; rr(-W/2,top,W,cab,7); x.fill(); x.stroke();
  x.fillStyle="#1b2a3d"; rr(-W/2+4,top+4,W-8,cab*.34,3); x.fill();
  x.fillStyle="#2fd6c3"; x.strokeStyle="#04201d"; const gap=vt==="tir"||vt==="kamyon"?4:1; rr(-W/2,top+cab+gap,W,L-cab-gap,5); x.fill(); x.stroke();
  x.fillStyle="rgba(255,255,255,.45)"; rr(-W/2+5,top+cab+gap+6,W-10,5,2); x.fill();
  x.fillStyle="#04201d"; x.font="bold 11px sans-serif"; x.textAlign="center"; x.save(); x.translate(0,top+cab+gap+(L-cab-gap)/2); x.rotate(Math.PI/2); x.fillText("A.T.",0,4); x.restore();
  return x.getImageData(0,0,s,s);
}
/* galeri için yandan görünüş */
function vSide(vt,col="#2fd6c3"){ const P={
  motor:`<circle cx="44" cy="58" r="11" class="wh"/><circle cx="112" cy="58" r="11" class="wh"/><path d="M44 58l22-22h24l22 22" class="fr"/><path d="M60 36h-8l-6-10h14z" class="dk"/><rect x="88" y="20" width="34" height="26" rx="4" fill="${col}"/><circle cx="72" cy="24" r="8" fill="#f6efe0"/>`,
  panelvan:`<path d="M14 54V22q0-8 8-8h78l24 18q8 6 8 14v8z" fill="#e9eef6"/><path d="M100 18l20 15h-20z" fill="#1b2a3d"/><rect x="18" y="26" width="76" height="16" rx="3" fill="${col}"/><circle cx="40" cy="58" r="10" class="wh"/><circle cx="110" cy="58" r="10" class="wh"/>`,
  kamyonet:`<rect x="8" y="10" width="96" height="44" rx="4" fill="${col}"/><path d="M106 22h20l14 16v16h-34z" fill="#e9eef6"/><path d="M110 26h14l10 12h-24z" fill="#1b2a3d"/><circle cx="34" cy="58" r="10" class="wh"/><circle cx="124" cy="58" r="10" class="wh"/>`,
  kamyon:`<rect x="4" y="4" width="104" height="50" rx="3" fill="${col}"/><path d="M110 14h22l16 18v22h-38z" fill="#e9eef6"/><path d="M114 18h16l12 14h-28z" fill="#1b2a3d"/><circle cx="26" cy="58" r="10" class="wh"/><circle cx="50" cy="58" r="10" class="wh"/><circle cx="132" cy="58" r="10" class="wh"/>`,
  tir:`<rect x="2" y="6" width="112" height="46" rx="2" fill="${col}"/><rect x="8" y="52" width="100" height="4" fill="#3a4a5e"/><path d="M118 14h20l14 16v24h-34z" fill="#e9eef6"/><path d="M121 18h15l11 12h-26z" fill="#1b2a3d"/><circle cx="18" cy="58" r="9" class="wh"/><circle cx="38" cy="58" r="9" class="wh"/><circle cx="58" cy="58" r="9" class="wh"/><circle cx="124" cy="58" r="9" class="wh"/><circle cx="146" cy="58" r="9" class="wh"/>`}[vt];
  return `<svg class="vside" viewBox="0 0 160 72">${P}</svg>`; }
Object.assign(IC,{panelvan:'<path d="M3 16V8q0-2 2-2h9l4 4h2a1 1 0 0 1 1 1v5z"/><circle cx="7.5" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/>',
  kamyonet:'<path d="M2 6h12v10H2zM14 9h4l3 4v3h-7z"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>',
  kamyon:'<path d="M1 4h14v12H1zM15 8h4l4 4v4h-8z"/><circle cx="5" cy="18" r="1.8"/><circle cx="9.5" cy="18" r="1.8"/><circle cx="19" cy="18" r="1.8"/>',
  tir:'<path d="M1 5h13v11H1zM15 7h3l4 4v5h-7z"/><path d="M1 16h21"/><circle cx="4" cy="18.5" r="1.6"/><circle cx="8" cy="18.5" r="1.6"/><circle cx="19" cy="18.5" r="1.6"/>',
  person:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>',cash:'<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/>',
  gate:'<path d="M4 20V9l8-5 8 5v11M9 20v-6h6v6"/>'});
IC.motor=IC.moto;

/* ---------- kurulum ---------- */
function initFreight(){
  const major=new Set(); for(const w of D.ways) if(w[0]<=1) for(const n of w[4]) major.add(n);
  for(const k in GATES){ const g=GATES[k]; let b=-1,bd=1e18; for(const n of major){ const dx=(LON[n]-g.ll[0])*MPERLON,dy=(LAT[n]-g.ll[1])*MPERLAT,d=dx*dx+dy*dy; if(d<bd){bd=d;b=n;} } g.node=b; }
  G.board=[]; G.fsel=null; G.jid=1; G.nextJob=0; G.nextGrab=S.t+R(70,110);
}
function freightMarkers(){
  for(const k in GATES){ const g=GATES[k],el=document.createElement("div"); el.className="gate"; el.innerHTML=`${ic("gate")}<b>${g.n}</b><span></span>`; g.el=el; new maplibregl.Marker({element:el,anchor:"bottom"}).setLngLat(LL(g.node)).addTo(map); }
  const dp=document.createElement("button"); dp.className="depo"; dp.innerHTML=`<b>DEPO</b><span></span>`; dp.addEventListener("click",e=>{ e.stopPropagation(); if(S.till>0) collect(); }); G.depEl=dp;
  new maplibregl.Marker({element:dp,anchor:"top",offset:[0,16]}).setLngLat(LL(G.depot)).addTo(map);
}
/* kayıttan dönen yarım işler: süresi dolan seferler depoya, şehir içi turlar tahsilata */
function resumeRuns(){ const back={n:0,sum:0,list:[]};
  for(const c of G.cs){ const r=c.s.run; if(!r) continue;
    if(r.off&&r.ph==="away"&&Date.now()<r.until){ c.away=true; continue; }
    if(r.off&&(r.ph==="go"||r.ph==="yol")){ c.node=G.depot; c.lon=LON[G.depot]; c.lat=LAT[G.depot]; c.stops=[{type:"load",node:G.depot},{type:"gate",node:GATES[r.gate].node}]; r.ph="go"; continue; }
    const net=finishRun(c,true,true); back.n++; back.sum+=net; back.list.push(r.dest||r.t); c.node=G.depot; c.lon=LON[G.depot]; c.lat=LAT[G.depot]; }
  return back; }

/* ---------- iş panosu ---------- */
function tierOk(vt){ return level().l>=VT[vt].lvl&&(S.dep||0)>=depFor(vt); }
const lockTx=vt=>level().l<VT[vt].lvl?`Seviye ${VT[vt].lvl}`:`${DEPO[depFor(vt)].t} gerekir`;
function boardPlan(){ const l=level().l,dp=S.dep||0,plan=[];
  plan.push(["dag",1],["top",l>=3?1:0]);
  if(dp>=1||l>=3) plan.push(["ilce",dp>=1?Math.min(4,1+Math.ceil(ownCount()/3)):1]);
  if(dp>=2||dp>=1&&l>=6) plan.push(["sehir",1]);
  if(dp>=3||dp>=2&&l>=9) plan.push(["uzun",1]);
  if(dp>=1) plan.push(["haul",(S.stock||0)<stockCap()*.75?1:0],["own",Math.min(3,Math.floor((S.stock||0)/25))]);
  return plan; }
function nearAddr(maxD,minGap,n){ const out=[]; for(let t=0;t<200&&out.length<n;t++){ const a=pick(D.addr),d=dist(a[0],G.depot); if(d<300||d>maxD) continue; if(out.some(b=>dist(b[0],a[0])<minGap)) continue; out.push(a); } return out; }
function orderNN(from,arr){ const left=arr.slice(),out=[]; let cur=from; while(left.length){ let bi=0,bd=1e18; left.forEach((a,i)=>{ const d=dist(cur,a[0]); if(d<bd){bd=d;bi=i;} }); cur=left[bi][0]; out.push(left.splice(bi,1)[0]); } return out; }
function mkJob(k,o={}){ const K=JK[k],j={id:G.jid++,k,vt:K.vt,born:S.t,life:R(K.life[0],K.life[1])};
  if(k==="dag"||k==="top"){ const n=o.long!=null?(o.long?(k==="dag"?7:5):3):k==="dag"?Math.floor(R(4,8)):Math.floor(R(3,6));
    let pts; if(k==="dag") pts=orderNN(G.depot,nearAddr(1700,160,n)).map(a=>({node:a[0],m:a[2]}));
    else { const ps=D.pois.map((p,i)=>i).filter(i=>dist(D.pois[i].n,G.depot)<1900); const sel=[]; for(let t=0;t<60&&sel.length<n;t++){ const i=pick(ps); if(!sel.includes(i)&&sel.every(q=>dist(D.pois[q].n,D.pois[i].n)>150)) sel.push(i); } pts=orderNN(G.depot,sel.map(i=>[D.pois[i].n,0,D.pois[i].m,i])).map(a=>({node:a[0],m:a[2],pi:a[3]})); }
    if(pts.length<3) return null; let km=0,prev=G.depot; for(const p of pts){ km+=dist(prev,p.node)*1.35/1000; prev=p.node; } km+=dist(prev,G.depot)*1.35/1000;
    j.n=pts.length; j.pts=pts; j.km=km; j.pay=Math.round((150+j.n*60+km*30)/10)*10; j.cost=Math.round(j.pay*.06/5)*5; j.xp=40+j.n*7;
    j.dur=(km*1000/(8.3*TIME_SCALE*VT.panelvan.spd)+j.n*(k==="dag"?5.5:6.5)+8)/60;
    const ms=[...new Set(pts.map(p=>D.mah[p.m].nm))]; j.t=k==="dag"?`${j.n} adrese koli`:`${j.n} dükkândan toplama`; j.sub=ms.slice(0,3).join(", ")+(ms.length>3?"…":""); return j; }
  if(k==="ilce") return ilceJob(j,o);
  const ds=DEST[k].filter(d=>(S.dep||0)<2||owned(DEXT[d[0]][2])).sort((a,b)=>a[2]-b[2]); if(!ds.length) return null;
  const d=o.long==null?pick(ds):pick(o.long?ds.slice(-2):ds.slice(0,2)); j.dest=d[0]; j.gate=d[1]; j.dur=d[2]*R(.88,1.14); j.pay=Math.round(d[3]*R(.9,1.12)/50)*50; j.cost=Math.round(j.pay*.15/50)*50; j.xp=K.xp; j.t=d[0];
  j.to=DEXT[d[0]].slice(0,2); j.sub=`Aracı firma · Aksaray deposu → ${GATES[d[1]].n} → ${d[0]}`; return j; }
/* ilçe seferi: sahip olunan ilçelerden değer ve depo seviyesine göre seçilir */
function ilceJob(j,o){ let ids=o.dist?[o.dist]:(S.dep||0)>=1?ownedList():Object.keys(ILV).filter(id=>id!=="fatih"&&IL&&IL[id]&&IL[id].adj.includes("fatih")); if(!ids.length||!IL) return null;
  if(o.long!=null){ ids.sort((a,b)=>ilKm(a)-ilKm(b)); ids=o.long?ids.slice(-3):ids.slice(0,3); }
  let tot=0; const w=ids.map(id=>{ const x=ilV(id)*(dlv(id)||1); tot+=x; return x; }); let x=Math.random()*tot,id=ids[0]; for(let i=0;i<ids.length;i++){ x-=w[i]; if(x<=0){ id=ids[i]; break; } }
  const km=ilKm(id),asia=IL[id].asia,lv=Math.max(1,dlv(id));
  j.dist=id; j.dest=`${ilN(id)} ${pick(KAP)}`; j.t=j.dest; j.gate=ilGate(id); j.to=IL[id].c; j.dur=(4+km*.35+(asia?2:0))*R(.9,1.1);
  j.pay=Math.round((700+km*70)*(.7+.08*ilV(id))*DLV[lv].pay*R(.9,1.1)/50)*50; j.cost=Math.round((j.pay*.15+(asia?150:0))/50)*50; j.xp=60+Math.round(km*4);
  j.sub=`Aracı firma · ${GATES[j.gate].n} çıkışı${asia?" · köprü geçişi":""} · ${DLV[lv].t}`; return j; }
/* mal çek: depoya koli getirir, ücret yok; büyük araç daha çok getirir */
function haulJob(){ const dp=S.dep||0; let j;
  if(dp>=3&&Math.random()<.4&&owned("tuzla")) j={vt:"tir",dest:pick(["Bursa · Nilüfer OSB","Adapazarı · Hendek OSB"]),koli:600};
  else if(dp>=2&&Math.random()<.6&&(owned("tuzla")||owned("arnavutkoy")||owned("silivri"))){ const ds=["Gebze OSB","Dilovası OSB","Hadımköy lojistik","Çorlu sanayi"].filter(d=>owned(DEXT[d][2])); j={vt:"kamyon",dest:pick(ds),koli:220}; }
  else { const ids=ownedList().filter(id=>ilV(id)>=4); if(!ids.length) return null; const id=pick(ids); j={vt:"kamyonet",dest:`${ilN(id)} toptancıları`,koli:70,dist:id}; }
  const ext=DEXT[j.dest],km=ext?null:ilKm(j.dist); Object.assign(j,{id:G.jid++,k:{kamyonet:"ilce",kamyon:"sehir",tir:"uzun"}[j.vt],ko:"haul",born:S.t,life:R(300,480),haul:j.koli,pay:0,xp:ext?(j.vt==="tir"?700:260):90,
    gate:ext?(ext[2]==="tuzla"?"d100":ext[2]==="arnavutkoy"?"edk":"sahil"):ilGate(j.dist),to:ext?ext.slice(0,2):IL[j.dist].c,
    dur:ext?(j.vt==="tir"?R(120,170):R(30,50)):(4+km*.35)*1.1,t:`Mal çek: ${j.dest}`});
  j.cost=Math.round((j.vt==="tir"?2600:j.vt==="kamyon"?900:220)/50)*50; j.sub=`Kendi malın · +${j.koli} koli depoya · ücret yok, sonra kat kat kazandırır`; return j; }
/* kendi malın: stoktan dağıtım, aracı komisyonu yok, ücret iki katı */
function ownJob(){ const st=S.stock||0,useIl=ownCount()&&st>=60&&Math.random()<.5;
  const j=useIl?ilceJob({id:G.jid++,k:"ilce",vt:"kamyonet",born:S.t,life:R(300,420)},{}):mkJob("dag"); if(!j) return null;
  j.koli=useIl?60:j.n*5; if(st<j.koli) return null; j.own=1; j.pay=Math.round(j.pay*2.1/10)*10; j.t=`${useIl?j.dest:j.t}`; j.sub=`Kendi malın · ${j.koli} koli stoktan · komisyon yok`; j.ko="own"; return j; }
function boardTick(){
  for(const j of G.board.slice()) if(S.t>j.born+j.life&&G.fsel!==j){ G.board=G.board.filter(x=>x!==j); }
  if(S.t>=G.nextJob){ for(const [k,n] of boardPlan()){ if(G.board.filter(j=>(j.ko||j.k)===k).length<n){ const j=k==="haul"?haulJob():k==="own"?ownJob():mkJob(k); if(j){ G.board.push(j); G.board.sort((a,b)=>VORD.indexOf(a.vt)-VORD.indexOf(b.vt)); } G.nextJob=S.t+R(2,5); break; } } }
  if(G.req&&S.t>=G.req.at){ const q=G.req; G.req=null; const k=q.vt==="panelvan"?pick(["dag","top"]):q.vt==="kamyonet"?"ilce":q.vt==="kamyon"?"sehir":"uzun",j=mkJob(k,{long:q.long});
    if(j){ j.ozel=1; j.tight=q.tight; j.pay=Math.round(j.pay*(q.tight?1.5:1.25)/10)*10; j.life*=1.6; j.lim=Math.round((j.gate?j.dur*60+150:j.dur*60+20)*(q.tight?1.3:1.8)); G.board.unshift(j); toast(`Santral buldu: <b>${j.t}</b> · ₺${fmt(j.pay)} · panonun başında`,"gold"); SFX.alert(); buzz(20); ui(); } else G.reqCd=0; }
  if(S.t>G.nextGrab){ G.nextGrab=S.t+R(80,140); const pool=G.board.filter(j=>j!==G.fsel&&!j.ozel&&!j.kont&&S.t-j.born>40&&tierOk(j.vt)&&S.couriers.some(v=>canDo(v.vt,j)));
    if(pool.length&&Math.random()<.5){ const j=pick(pool),r=pick(RIV); G.board=G.board.filter(x=>x!==j); toast(`<b>${r.n}</b> ${j.dest||j.t} işini kaptı.`,"bad"); if(G.tab==="map") SFX.steal(); } }
}
const jobLeft=j=>Math.max(0,j.born+j.life-S.t);
const durTx=m=>m>=60?`${Math.floor(m/60)} sa ${Math.round(m%60)} dk`:m>=1?`${Math.round(m)} dk`:`${Math.round(m*60)} sn`;
function jobCard(j){ const lk=!tierOk(j.vt),own=S.couriers.some(v=>canDo(v.vt,j)),f=jobLeft(j)/j.life;
  return `<button class="jb t-${j.vt}${lk?" lk":!own?" no":""}${j.ozel?" oz":""}${j.kont?" kt":""}${j.own?" own":""}${j.haul?" hl":""}${G.fsel===j?" on":""}" data-job="${j.id}"><span class="jh">${ic(j.vt)}<i>${lk?lockTx(j.vt):j.kont?"Sözleşme":j.ozel?"Özel iş":j.haul?"Mal çek":j.own?"Kendi malın":JK[j.k].t}</i>${lk?ic("lock"):""}</span><b>${j.t}</b><span class="jm"><span class="num gold">${j.haul?`+${j.haul} koli`:"₺"+fmt(j.pay)}</span><span class="num">${durTx(j.dur)}</span></span><span class="jt"><i style="width:${Math.round(f*100)}%"></i></span></button>`; }
function boardHtml(){ if(!G.board) return ""; const rq=G.req?`<button class="jb rq" data-a="req"><span class="jh">${ic("phone")}<i>Santral arıyor</i></span><b>${VT[G.req.vt].t} işi</b><span class="jm"><span class="num">${clockTx(G.req.at-S.t)}</span></span></button>`
    :`<button class="jb rq" data-a="req"><span class="jh">${ic("plus")}<i>Özel iş iste</i></span><b>Kendi işini seç</b><span class="jm"><span class="num">${S.t<(G.reqCd||0)?"Hat meşgul "+clockTx(G.reqCd-S.t):"%25 fazla öder"}</span></span></button>`;
  return `<div class="jbs" id="jbs">`+G.board.map(jobCard).join("")+rq+`</div>`; }
/* özel iş: oyuncu araç sınıfını ve kısa/uzun tercihini seçer, santral kısa süre sonra ücreti dolgun bir iş bulur */
function reqDlg(){ if(G.req){ toast("Santral zaten arıyor, çayını iç."); return; } if(S.t<(G.reqCd||0)){ toast(`Santralin hattı meşgul · ${clockTx(G.reqCd-S.t)}`,"bad"); return; }
  const vts=VORD.filter(v=>v!=="motor"&&tierOk(v)&&S.couriers.some(c=>c.vt===v));
  let h=`<div class="hd"><div><span class="lbl" style="color:var(--gold)">Santral</span><h2>Nasıl bir iş?</h2><p>Sen söyle, santral arasın. Özel iş süreli: teslim süresi kabul edince başlar. Zamanında biterse dolgun öder, gecikirse müşteri ücretin üçte birini keser. Rakip bu işi kapamaz. Arama ücreti ₺${fmt(reqFee())}.</p></div><button class="x" data-a="close" aria-label="Kapat">${ic("x")}</button></div>
  <div class="seg two"><button class="${G.reqTight?"":"on"}" data-a="reqrel">Rahat süre · +%25</button><button class="${G.reqTight?"on":""}" data-a="reqtight">Sıkı süre · +%50</button></div><div class="chs">`;
  if(!vts.length) h+=`<p class="hint">Önce galeriden bir panelvan al. Santral motora iş aramaz; motor işleri zaten haritada.</p>`;
  for(const v of vts){ const off=v!=="panelvan";
    h+=`<div class="rqr"><span class="vic">${ic(v)}</span><b>${VT[v].t}</b><button class="btn xs ghost" data-req="${v}:0">${off?"Kısa sefer":"Az durak"}</button><button class="btn xs ghost" data-req="${v}:1">${off?"Uzun sefer":"Çok durak"}</button></div>`; }
  $("dlg").innerHTML=h+`</div>`; $("veil").classList.add("on"); }
const reqFee=()=>Math.round((50+level().l*25)/10)*10;
function placeReq(vt,long){ const f=reqFee(); if(S.money<f){ toast(`Arama ücreti ₺${fmt(f)}.`,"bad"); SFX.bad(); return; }
  S.money-=f; G.req={vt,long,tight:!!G.reqTight,at:S.t+R(12,22)}; G.reqCd=S.t+150; closeDlg(); SFX.send(); toast(pick([`Santral: "Abi bakıyoruz, bir çay söyle."`,`Santral: "${VT[vt].t} işi mi? Tamam, Hasan'a sorayım."`,`Santral: "Telefonlar kızdı, birazdan dönerim."`])); ui(); }
function selectJob(j){ if(G.sel) deselect(true); G.zsel=null; G.fsel=j; G.follow=false; $("fFollow").classList.remove("on"); previewJob(j); ui(); }
function previewJob(j){ const nodes=j.pts?[G.depot].concat(j.pts.map(p=>p.node)).concat(j.k==="top"?[G.depot]:[]):[G.depot,GATES[j.gate].node];
  const pts=[]; for(let i=0;i<nodes.length-1;i++){ const r=route(nodes[i],nodes[i+1]); if(r) pts.push(...r.nodes.map(LL)); }
  map.getSource("preview").setData(line(pts)); const b=new maplibregl.LngLatBounds(); pts.forEach(p=>b.extend(p));
  if(G.jm) G.jm.forEach(m=>m.remove()); G.jm=(j.pts||[]).map((p,i)=>{ const el=document.createElement("div"); el.className="jpin"; el.textContent=i+1; return new maplibregl.Marker({element:el,anchor:"bottom"}).setLngLat(LL(p.node)).addTo(map); });
  requestAnimationFrame(()=>{ if(!b.isEmpty()) map.fitBounds(b,{padding:{top:80,bottom:Math.max(padH,200)+10,left:40,right:40},pitch:30,duration:700,maxZoom:16}); }); }
function deselectJob(){ G.fsel=null; if(G.jm){ G.jm.forEach(m=>m.remove()); G.jm=null; } map.getSource("preview").setData(fc([])); ui(); setFollow(true); }
function sendWhy(j,c){ if(c.away||c.s.run||vBusy(c)) return "Yolda"; if(inShop(c)) return "Atölyede"; if(c.s.dr<0) return "Şoför yok"; if(!canDrive(drvOf(c.s),c.s.vt)) return "Ehliyet"; if(S.money<costFor(j,c.s.vt,c)) return "Para yetmez"; return null; }
const payFor=(j,c)=>Math.round(j.pay*payMul(c)/10)*10;
const OVTX=["","Biraz büyük kaçar","Kocaman araç, küçük iş","Sinek avlamaya top arabası"];
function sendRow(j,c){ const i=G.cs.indexOf(c),why=sendWhy(j,c),d=drvOf(c.s),k=oversize(c.s.vt,j),cost=costFor(j,c.s.vt,c),pay=payFor(j,c),cut=Math.round(pay*c.s.cut),net=pay-cost-cut;
  return `<div class="sr${k?" big":""}${why?" off":""}" style="--dc:${dcol(d)}"><span class="vic sm">${ic(c.s.vt)}</span><span class="n"><b>${VT[c.s.vt].t} <small>${c.s.plate}</small></b><small>${d?d.name:"Şoför yok"} · ${why&&why!=="Para yetmez"?statusTx(c):j.haul?`+${j.haul} koli depoya`:`net ₺${fmt(net)}`}${k?` · gider +₺${fmt(cost-j.cost)}${j.gate?"":", ara sokakta yavaş"}`:""}</small></span><button class="btn xs ${why?"ghost":k?"warn":"gold"}" data-send="${i}" ${why?"disabled":""}>${why||(k?"Yine de":"Gönder")}</button></div>`; }
function jobHtml(j){ const K=JK[j.k],lk=!tierOk(j.vt),fit=G.cs.filter(c=>c.s.vt===j.vt),big=G.cs.filter(c=>canDo(c.s.vt,j)&&c.s.vt!==j.vt).sort((a,b)=>vRank(a.s.vt)-vRank(b.s.vt));
  const ready=c=>!sendWhy(j,c);
  let h=`<div class="sec offer"><div class="top"><button class="back" data-a="jback" aria-label="Geri">${ic("back")}</button><div class="ttl"><div class="k" style="color:var(--cini)">${ic(j.vt)}${K.t} · ${VT[j.vt].t} yeter</div><div class="h">${j.t}</div></div><div class="pay">${j.haul?`+${j.haul}<small style="font-size:14px"> koli</small>`:"₺"+fmt(j.pay)}</div></div>
    <div class="facts"><div class="fact"><span class="lbl">${j.ozel?"Teslim süresi":"Süre"}</span><span class="num">${j.ozel?clockTx(j.lim):"~"+durTx(j.dur)}</span></div><div class="fact"><span class="lbl">Gider</span><span class="num">₺${fmt(j.cost)}</span></div><div class="fact"><span class="lbl">Teklif biter</span><span class="num">${clockTx(jobLeft(j))}</span></div></div>
    <p class="hint" style="margin:-4px 0 6px">${j.sub}${j.gate?` · ${GATES[j.gate].n} çıkışından şehirden çıkar, aynı yoldan döner.`:""}</p>`;
  if(lk) return h+`<p class="hint">${VT[j.vt].t} için ${lockTx(j.vt).toLocaleLowerCase("tr-TR")}. Şirket sekmesinde sıradaki bölümü gör.</p></div>`;
  h+=`<div class="vl">`;
  if(fit.length) h+=`<span class="lbl vh">Uygun · ${VT[j.vt].t}</span>`+fit.sort((a,b)=>ready(b)-ready(a)).map(c=>sendRow(j,c)).join("");
  else h+=`<div class="sr"><span class="n"><b>${VT[j.vt].t} yok</b><small>Bu işin asıl aracı. Galeride ₺${fmt(VT[j.vt].price)}.</small></span><button class="btn xs gold" data-tab="gal">Galeri</button></div>`;
  if(big.length){ const k=oversize(big[0].s.vt,j); h+=`<span class="lbl vh">Daha büyük araçlar · ${OVTX[Math.min(3,k)]}</span>`+big.map(c=>sendRow(j,c)).join(""); }
  return h+`</div></div>`; }
function sendJob(j,c){ const why=sendWhy(j,c); if(why){ toast(why==="Şoför yok"?"Bu araca önce şoför ata: Filo sekmesi.":why==="Ehliyet"?"Şoförün ehliyeti bu araca yetmiyor.":why,"bad"); SFX.bad(); return; }
  if(j.own&&(S.stock||0)<j.koli){ toast("Stokta yeterli koli yok.","bad"); return; } if(j.own) S.stock-=j.koli;
  const cost=costFor(j,c.s.vt,c),k=oversize(c.s.vt,j); S.money-=cost; G.board=G.board.filter(x=>x!==j); const off=!!j.gate;
  c.s.run={k:j.k,t:j.t,dest:j.dest||null,gate:j.gate||null,off,pay:payFor(j,c),xp:j.xp,dur:j.dur,n:j.n||0,done:0,ph:"go",ov:k,ozel:j.ozel||0,dl:j.ozel?Date.now()+j.lim*1000:0,base:j.pay,to:j.to||null,haul:j.haul||0,own:j.own||0,kb:j.ko||j.k,kont:j.kont||0};
  c.stops=off||j.haul?[{type:"load",node:G.depot},{type:"gate",node:GATES[j.gate].node}]:j.k==="dag"?[{type:"load",node:G.depot}].concat(j.pts.map(p=>({type:"drop2",node:p.node,m:p.m}))):j.pts.map(p=>({type:"pick2",node:p.node,m:p.m})).concat([{type:"unload",node:G.depot}]);
  c.dwell=null; replan(c); G.fsel=null; if(G.jm){ G.jm.forEach(m=>m.remove()); G.jm=null; } map.getSource("preview").setData(fc([]));
  G.cur=G.cs.indexOf(c); SFX.accept(); dispatchSound(c.s.vt); buzz(10);
  toast(k>=2?`<b>${vName(c)}</b> ${VT[c.s.vt].t.toLocaleLowerCase("tr-TR")} ile ${j.t.toLocaleLowerCase("tr-TR")} işine çıktı. Mahalle camdan bakıyor. · gider −₺${fmt(cost)}`:`<b>${vName(c)}</b> yola çıktı · ${j.dest||j.t}${cost?` · gider −₺${fmt(cost)}`:""}`,k?"gold":"");
  setFollow(true); ui(); save(1); }

/* ---------- varışlar ---------- */
const FSTOP=new Set(["load","drop2","pick2","unload","gate","park"]);
function dwellFor(c,st){ if(st.type==="post") return .2; if(st.type==="fuel") return 2.6; if(st.type==="pickup") return 2.2; if(st.type==="drop") return 1.8;
  if(st.type==="load") return c.s.vt==="panelvan"?5:c.s.vt==="kamyonet"?7:10; if(st.type==="drop2"||st.type==="pick2") return (st.type==="drop2"?4.5:5)*(1+.35*((c.s.run&&c.s.run.ov)||0)); if(st.type==="unload") return c.s.run&&c.s.run.off?4:5; return .3; }
function freightArrive(c,st){ const r=c.s.run;
  if(st.type==="park"||!r) return;
  if(st.type==="load"){ r.ph="yol"; if(G.cs[G.cur]===c&&c.s.vt!=="panelvan") reverseBeep(); floater([c.lon,c.lat],"Yüklendi",r.dest||"",null); if(G.cs[G.cur]===c) SFX.pick(); }
  else if(st.type==="drop2"||st.type==="pick2"){ r.done++; floater([c.lon,c.lat],st.type==="drop2"?`${r.done}/${r.n} teslim`:`${r.done}/${r.n} alındı`,"","#9ff3e6"); if(G.cs[G.cur]===c) SFX.coin();
    if(st.m>=0) addShare(st.m,0,.5);
    if(st.type==="drop2"&&r.done>=r.n){ finishRun(c,false); c.stops=[{type:"park",node:G.depot}]; } }
  else if(st.type==="unload"){ finishRun(c,r.off); }
  else if(st.type==="gate"){ r.ph="away"; r.until=Date.now()+r.dur*60000; c.away=true; c.hp=undefined; c.node=st.node; c.stops=[]; c.path=null;
    toast(`<b>${vName(c)}</b> ${GATES[r.gate].n} çıkışından şehirden çıktı · ${r.dest} · ${durTx(r.dur)}`,"good"); }
}
function finishRun(c,toTill,silent){ const r=c.s.run; if(!r) return 0; const late=r.ozel&&r.dl&&Date.now()>r.dl; if(late) r.pay=Math.round(r.pay*.67/10)*10;
  const cut=Math.round(r.pay*c.s.cut),net=r.pay-cut,before=level().l;
  if(r.ozel&&!silent) setTimeout(()=>toast(late?`Özel iş <b>geç</b> teslim edildi. Müşteri: "Bir dahaki sefere güvercinle yollayın." Ücret kesildi.`:`Özel iş <b>zamanında</b>! Müşteri memnun, dolgun ödeme.`,late?"bad":"gold"),400);
  if(r.haul){ const add=Math.min(r.haul,Math.max(0,stockCap()-(S.stock||0))); S.stock=(S.stock||0)+add; S.cc.haul=(S.cc.haul||0)+1; if(!silent) setTimeout(()=>toast(`Depoya <b>${add} koli</b> girdi · stok ${stockTx()}${add<r.haul?" · raflar doldu, fazlası satıldı":""}`,"gold"),300); }
  if(r.own) S.cc.own=(S.cc.own||0)+1; if(r.kont) kDone(r.kont);
  if(toTill) S.till=(S.till||0)+net; else { S.money+=net; G.rateAcc+=net; }
  S.earned+=net; S.paidCut+=cut; S.xp+=r.xp; S.cc[r.k]=(S.cc[r.k]||0)+1; c.s.del++; c.s.run=null; c.away=false;
  dEmit(r.k==="dag"||r.k==="top"?"dag":"sefer"); dEmit("earn",net);
  if(!silent){ if(toTill){ toast(`<b>${r.dest}</b> seferi döndü · <b>₺${fmt(net)}</b> depoda tahsilat bekliyor`,"gold"); SFX.alert(); }
    else { floater([c.lon,c.lat],`+₺${fmt(net)}`,cut?`prim ₺${cut}`:"",null); payday(net); bump(); }
    const after=level().l; if(after>before) setTimeout(()=>levelUp(after),700); }
  return net; }
function levelUp(l){ const un=VORD.filter(v=>VT[v].lvl===l&&tierOk(v)),dp=DEPO.findIndex(x=>x.lvl===l);
  toast(`<b>Seviye ${l}</b>${un.length?` · galeride ${VT[un[0]].t.toLocaleLowerCase("tr-TR")} açıldı`:dp>0&&S.dep<dp?` · ${DEPO[dp].t} inşaatı açıldı`:""}`,"gold"); SFX.win(); }
function collect(){ const v=S.till||0; if(v<=0) return; S.money+=v; S.till=0; G.rateAcc+=v; bump(); payday(v); buzz(20); floater(LL(G.depot),`+₺${fmt(v)}`,"tahsil edildi",null); toast(`Kasaya <b>₺${fmt(v)}</b> girdi.`,"gold"); ui(); save(1); }
function freightStatus(c){ const t=freightStatus0(c),r=c.s.run; return r&&r.ozel&&r.dl?t+` · teslim ${Date.now()>r.dl?"gecikti":clockTx((r.dl-Date.now())/1000)}`:t; }
function freightStatus0(c){ const r=c.s.run,st=c.stops[0];
  if(r.ph==="away"){ return `${r.dest} · dönüşe ${clockTx((r.until-Date.now())/1000)}`; }
  if(!st) return r.t; if(st.type==="load") return "Depoda yükleniyor"; if(st.type==="gate") return `${GATES[r.gate].n} çıkışına gidiyor`;
  if(st.type==="drop2") return `Koli dağıtıyor · ${r.done}/${r.n}`; if(st.type==="pick2") return `Toplama · ${r.done}/${r.n}`; if(st.type==="unload") return r.off?`${r.dest} dönüşü · depoya`:"Depoya boşaltmaya"; return r.t; }
function freightTick(){
  for(const c of G.cs){ const r=c.s.run; if(r&&r.ph==="away"&&Date.now()>=r.until){ r.ph="back"; c.away=false; c.hp=undefined; const g=GATES[r.gate]; c.node=g.node; c.lon=LON[g.node]; c.lat=LAT[g.node]; c.path=null; c.stops=[{type:"unload",node:G.depot}]; replan(c);
      toast(`<b>${vName(c)}</b> ${r.dest} dönüşü · şehre girdi`,"good"); if(G.tab==="map") SFX.msg(); } }
  for(const d of S.staff){ if(d.kurs&&Date.now()>=d.kurs.until){ const k=d.kurs.k; d.kurs=null; if(k==="src") d.src=1; else if(!d.lic.includes(k)) d.lic.push(k); toast(`<b>${d.name}</b> ${KURS[k].t} aldı.`,"good"); SFX.win(); ui(); save(1); } }
  if(S.depJob&&Date.now()>=S.depJob.until){ S.depJob=null; S.dep=(S.dep||0)+1; depoDone(); }
  boardTick();
  for(const k in GATES){ const g=GATES[k]; if(!g.el) continue; const n=G.cs.filter(c=>c.s.run&&c.s.run.gate===k&&c.s.run.ph==="away").length; const t=n?`${n} araç yolda`:""; const sp=g.el.querySelector("span"); if(sp.textContent!==t){ sp.textContent=t; g.el.classList.toggle("on",n>0); } }
  if(G.depEl){ const t=S.till>0?"₺"+fmt(S.till):S.depJob?"inşaat "+clockTx((S.depJob.until-Date.now())/1000):(S.stock||0)>0?fmt(S.stock)+" koli":""; const sp=G.depEl.querySelector("span"); if(sp.textContent!==t){ sp.textContent=t; G.depEl.classList.toggle("till",S.till>0); } }
  careerCheck();
}

/* ---------- depo ve bölümler ---------- */
function startDepo(){ const n=(S.dep||0)+1,X=DEPO[n]; if(!X||S.depJob) return;
  if(X.nd&&ownCount()<X.nd){ toast(`${X.t} için en az ${X.nd} ilçede şuben olmalı (şu an ${ownCount()}).`,"bad"); SFX.bad(); return; }
  if(level().l<X.lvl){ toast(`${X.t} için seviye ${X.lvl} gerekiyor.`,"bad"); SFX.bad(); return; }
  if(S.money<X.c){ toast(`₺${fmt(X.c-S.money)} daha gerekiyor.`,"bad"); SFX.bad(); return; }
  S.money-=X.c; S.depJob={until:Date.now()+X.s*1000,total:X.s}; SFX.accept(); toast(`<b>${X.t}</b> inşaatı başladı · ${clockTx(X.s)} · usta "iki dakikaya biter" dedi`); ui(); save(1); }
function depoDone(){ const X=DEPO[S.dep]; S.dist=S.dist||{}; SFX.chapter(); buzz(30); refreshDistricts();
  $("dlg").innerHTML=`<div class="chap"><span class="lbl">${X.b} açıldı</span><h2>${X.t}</h2><p>${X.d}</p><p><small>${X.fun}</small></p></div><button class="btn" data-a="close">Devam et</button>`; $("veil").classList.add("on"); ui(); save(1); }
function depoHtml(){ const cur=DEPO[S.dep||0],n=DEPO[(S.dep||0)+1];
  let h=`<span class="lbl sect">Depo · ${cur.b}</span><div class="crd dep"><div class="ch"><span class="vic">${ic("home")}</span><span class="n"><b>${cur.t}</b><small>${cur.d}</small></span></div>`;
  if(n){ const job=S.depJob,okL=level().l>=n.lvl&&(!n.nd||ownCount()>=n.nd);
    h+=`<div class="nx"><span class="lbl">Sıradaki · ${n.b}</span><b>${n.t}</b><p class="hint">${n.d}</p>`
      +(job?`<div class="fl"><span class="lbl">İnşaat</span>${bar(1-(job.until-Date.now())/(job.total*1000),"cy")}<b class="num">${clockTx((job.until-Date.now())/1000)}</b></div>`
        :`<button class="btn xs ${okL&&S.money>=n.c?"gold":"ghost"} wide" data-a="depo" ${okL?"":"disabled"}>${okL?`İnşaatı başlat · ₺${fmt(n.c)} · ${clockTx(n.s)}`:`${ic("lock")} ${level().l<n.lvl?`Seviye ${n.lvl}`:`${n.nd} ilçede şube · ${ownCount()}/${n.nd}`} · ₺${fmt(n.c)}`}</button>`)+`</div>`; }
  else h+=`<p class="hint">Bütün bölümler açık.</p>`;
  return h+`</div>`+distListHtml(); }

/* ---------- galeri ---------- */
function buyVehicle(vt){ const V=VT[vt]; if(!tierOk(vt)){ toast(`${V.t}: ${lockTx(vt).toLocaleLowerCase("tr-TR")}.`,"bad"); SFX.bad(); return; } if(S.money<V.price){ toast(`₺${fmt(V.price-S.money)} daha gerekiyor.`,"bad"); SFX.bad(); return; }
  S.money-=V.price; const s=mkCourier(S.vid++,vt); s.node=G.depot; S.couriers.push(s); const c=mkRun(s); G.cs.push(c);
  const d=bestFree(vt); if(d) seat(s,d);
  SFX.win(); buzz(25); toast(d?`<b>${V.t}</b> filoya katıldı · direksiyonda ${d.name}`:`<b>${V.t}</b> depoda · şoför lazım: Filo › Kadro`,d?"good":"gold"); ui(); save(1); }
function pageGal(){ let h=`<h2>Galeri</h2><p class="sub">Araç ayrı, şoför ayrı. Aldığın araç Aksaray deposunda bekler; Filo sekmesinden şoför oturtursun.</p>`;
  for(const vt of VORD){ const V=VT[vt],n=cntVt(vt),ok=tierOk(vt),can=ok&&S.money>=V.price;
    h+=`<div class="gal${ok?"":" lock"}">${vSide(vt)}<div class="gi"><div class="gt"><b>${V.t}</b><span class="vk">${V.k}</span>${n?`<span class="own">${n} adet</span>`:""}</div><p>${V.d}</p>
      <div class="gs"><span><span class="lbl">Kapasite</span>${V.cap}</span><span><span class="lbl">Ehliyet</span>${V.lic}${V.src?" + SRC":""}</span><span><span class="lbl">Hız</span>${pips(V.spd,.5,1)}</span></div>
      <button class="btn xs ${can?"gold":"ghost"} wide" data-buy="${vt}" ${ok?"":"disabled"}>${ok?`Satın al · ₺${fmt(V.price)}`:`${ic("lock")} ${lockTx(vt)} · ₺${fmt(V.price)}`}</button></div></div>`; }
  return h+`<p class="hint">3B garaj ve araç yapılandırma (dorse tipi, renk) sonraki adımda.</p>`; }

/* ---------- şoförler ---------- */
// sürücünün kullanabildiği en büyük sınıf: 0 motor, 1-2 panelvan/kamyonet (B), 3 kamyon, 4 tır
const topRank=d=>hasLic(d,"CE")&&d.src?4:hasLic(d,"C")&&d.src?3:hasLic(d,"B")?2:0;
const canList=d=>VORD.filter(vt=>canDrive(Object.assign({},d,{kurs:null}),vt)).map(vt=>VT[vt].t).join(", ")||"hiçbir şey (henüz)";
const overQ=(d,vt)=>topRank(d)>=3&&topRank(d)>Math.max(2,vRank(vt));
const bestFree=vt=>S.staff.filter(d=>!vehOf(d)&&canDrive(d,vt)).sort((a,b)=>topRank(a)-topRank(b))[0];
function seat(v,d){ const o=vehOf(d); if(o&&o!==v) unseat(o); if(v.dr>=0&&v.dr!==d.id) unseat(v); v.dr=d.id; v.name=d.name; v.spd=d.spd; v.care=d.care; v.cut=d.cut; }
function unseat(v){ const d=drvOf(v); if(d) d.cut=v.cut; v.dr=-1; v.name=""; }
const licTx=d=>d.lic.map(l=>`<span class="lc">${l}</span>`).join("")+(d.src?`<span class="lc s">SRC</span>`:"");
const statTx=d=>`<span class="tr st"><span><span class="lbl">Sürat</span>${pips(d.spd,.9,1.16)}</span><span><span class="lbl">Titizlik</span>${pips(d.care,.85,1.22)}</span><span><span class="lbl">Prim</span><b class="num">%${Math.round(d.cut*100)}</b></span></span>`;
const avD=(d,sz="")=>`<span class="av ${sz}" style="--ac:${dcol(d)}">${d?d.name.replace("Usta ","")[0]:"?"}</span>`;
/* aday adı: önce yalın ad, o tükenince soyadı harfiyle (Emre K.). Deneme sayısı sınırlı; liste dolsa da oyun kilitlenmez. */
const SOY="ABÇDEGHIKLMNOPRSŞTUVYZ";
function freeName(used){ for(let t=0;t<200;t++){ const n=pick(NAMES),full=t<60?n:n+" "+pick([...SOY])+"."; if(!used.has(full)) return full; } return "Aday "+(S.did+used.size); }
function genCands(){ const used=new Set(S.staff.map(d=>d.name)),lv=level().l,dp=S.dep||0,out=[];
  while(out.length<3){ const name=freeName(used); used.add(name); const r=Math.random();
    let lic=r<.5?["A2","B"]:["B"]; if((lv>=6||dp>=2)&&r>.72) lic=["B","C"]; if((lv>=9||dp>=3)&&r>.9) lic=["B","C","CE"];
    const src=lic.includes("C")&&Math.random()<.65?1:0, spd=+R(.9,1.16).toFixed(2),care=+R(.85,1.22).toFixed(2),cut=+(.1+(spd-.9)*.28+(care-.85)*.14+R(-.02,.02)).toFixed(2);
    const fee=Math.round((180+(spd-.9)*1400+(care-.85)*900+(lic.includes("C")?900:0)+(lic.includes("CE")?1800:0)+(src?600:0))/50)*50; out.push({name,spd,care,cut,lic,src,fee}); }
  if(S.star){ Object.assign(out[0],{name:"Usta "+out[0].name,spd:1.18,care:1.24,cut:.12}); S.star=0; }
  S.cands=out; }
function hireDriver(i){ const k=S.cands&&S.cands[i]; if(!k) return; if(S.money<k.fee){ toast(`₺${fmt(k.fee-S.money)} daha gerekiyor.`,"bad"); SFX.bad(); return; }
  S.money-=k.fee; const d={id:S.did++,name:k.name,spd:k.spd,care:k.care,cut:k.cut,lic:k.lic.slice(),src:k.src,kurs:null}; S.staff.push(d); S.cands=null;
  const v=S.couriers.filter(v=>v.dr<0&&canDrive(d,v.vt)&&!G.cs.find(c=>c.s===v).away).sort((a,b)=>vRank(b.vt)-vRank(a.vt))[0]; if(v) seat(v,d);
  SFX.win(); toast(v?`<b>${d.name}</b> işe başladı · ${VT[v.vt].t} ${v.plate}`:`<b>${d.name}</b> kadroya katıldı · şimdilik çay ocağında`,"good"); ui(); save(1); }
function startKurs(id,k){ const d=S.staff.find(x=>x.id===id),K=KURS[k]; if(!d||d.kurs) return; const v=vehOf(d);
  if(v){ const c=G.cs.find(c=>c.s===v); if(vBusy(c)){ toast(`${d.name} önce elindeki işi bitirsin.`,"bad"); return; } }
  if(S.money<K.c){ toast(`₺${fmt(K.c-S.money)} daha gerekiyor.`,"bad"); SFX.bad(); return; }
  if(v) unseat(v); S.money-=K.c; d.kurs={k,until:Date.now()+K.s*1000,total:K.s}; toast(`<b>${d.name}</b> kursa başladı · ${K.t} · ${clockTx(K.s)}`); ui(); save(1); }
function seatDlg(vi){ const c=G.cs[vi]; if(!c) return; if(vBusy(c)||c.away){ toast("Araç işteyken şoför değişmez.","bad"); return; } const vt=c.s.vt,need=VT[vt].lic+(VT[vt].src?" ve SRC":"");
  const ds=S.staff.filter(d=>!d.kurs).map(d=>({d,ok:canDrive(d,vt),ov:overQ(d,vt),o:vehOf(d)})).sort((a,b)=>(b.ok-a.ok)||(a.ov-b.ov)||(!!a.o-!!b.o));
  let h=`<div class="hd"><div><span class="lbl">${VT[vt].t} · ${c.s.plate}</span><h2>Kim sürsün?</h2><p>Bu araç için ${need} ehliyeti yeter.</p></div><button class="x" data-a="close" aria-label="Kapat">${ic("x")}</button></div><div class="chs">`;
  if(!ds.length) h+=`<p class="hint">Kadroda kimse yok. Filo › Kadro'dan işe al.</p>`;
  for(const {d,ok,ov,o} of ds){ const oc=o&&G.cs.find(x=>x.s===o),busy=oc&&oc!==c&&(vBusy(oc)||oc.away),here=o===c.s;
    h+=`<button class="dr${ov?" ov":""}" style="--dc:${dcol(d)}" data-seatd="${vi}:${d.id}" ${ok&&!busy&&!here?"":"disabled"}>${avD(d)}<span class="n"><b>${d.name} ${licTx(d)}</b><small>${here?"Şu an bu araçta":!ok?"Ehliyeti yetmiyor":busy?`${VT[o.vt].t} ile işte`:o?`${VT[o.vt].t} ${o.plate} şoförü · geçerse o araç boş kalır`:"Boşta"}${ok&&ov?" · fazla kalifiye":""}</small></span></button>`; }
  if(c.s.dr>=0) h+=`<button data-unseat="${vi}"><b>Aracı boşalt</b><small>Şoför kadroda bekler, çayını içer</small></button>`;
  $("dlg").innerHTML=h+`</div>`; $("veil").classList.add("on"); }
function seatAsk(vi,di){ const c=G.cs[vi],d=S.staff.find(x=>x.id===di); if(!c||!d) return; const vt=c.s.vt,o=vehOf(d);
  if(overQ(d,vt)){ const big=topRank(d)>=4?"tır":"kamyon";
    $("dlg").innerHTML=`<div class="hd"><div><span class="lbl" style="color:var(--gold)">Emin misin?</span><h2>${d.name} ${big} şoförü</h2><p>${d.name} ${big} çekebilen bir usta. ${VT[vt].t} için ${VT[vt].lic} ehliyeti yeter; onu buraya oturtmak simit almaya forkliftle gitmek gibi.${o?` Üstelik şu an ${VT[o.vt].t} ${o.plate} şoförü; o araç boş kalır.`:""}</p></div></div>
      <div class="chs"><button data-seatok="${vi}:${di}"><b>Yine de otursun</b><small>Usta biraz söylenir ama sürer</small></button><button data-seat="${vi}"><b>Başkasını seçeyim</b><small>Listeye dön</small></button></div>`; return; }
  doSeat(vi,di); }
function doSeat(vi,di){ const c=G.cs[vi],d=S.staff.find(x=>x.id===di),o=vehOf(d); seat(c.s,d); closeDlg(); SFX.accept(); toast(`<b>${d.name}</b> ${VT[c.s.vt].t} ${c.s.plate} direksiyonunda${o&&o!==c.s?` · ${VT[o.vt].t} ${o.plate} şoförsüz kaldı`:""}`,"good"); ui(); save(1); }
function vehCard(c,i){ const s=c.s,V=VT[s.vt],d=drvOf(s),mot=s.vt==="motor",r=s.run,open=G.upFor===i;
  let h=`<div class="vc${d?"":" nod"}" style="--dc:${dcol(d)}"><div class="vt">${vSide(s.vt,dcol(d))}<span class="n"><b>${V.t}</b><span class="pl">${s.plate}</span><small>${statusTx(c)}${s.dmg?" · hasarlı":""}</small></span></div>
    <div class="vd">${d?`${avD(d)}<span class="n"><b>${d.name} ${licTx(d)}</b></span>`:`<span class="n"><b style="color:var(--gold)">Şoför yok</b><small>Araç depoda bekliyor</small></span>`}
      <button class="btn xs ${d?"ghost":"gold"}" data-seat="${i}">${d?"Değiştir":"Şoför ata"}</button></div>`+(d?statTx(Object.assign({},d,{cut:s.cut})):"");
  if(r&&r.ph==="away") h+=`<div class="fl"><span class="lbl">${r.dest}</span>${bar(1-(r.until-Date.now())/(r.dur*60000),"cy")}<b class="num">${clockTx((r.until-Date.now())/1000)}</b></div>`;
  if(!mot){ const U=s.up; h+=`<div class="fl"><span class="lbl">Atölye</span><span class="upt">${FUP.motor.lv[U.motor].d} · ${FUP.bag.lv[U.bag].d.split(" · ")[0]} · ${FUP.tank.lv[U.tank].d.split(" · ")[0]}</span><button class="btn xs ${open?"":"ghost"}" data-upfor="${i}">${ic("wrench")}Geliştir</button></div>`;
    if(open||inShop(c)) h+=upRows(i,c); }
  if(mot){ h+=`<div class="fl"><span class="lbl">Yakıt</span>${bar(s.fuel,s.fuel<.2?"low":"")}<b class="num">${Math.round(s.fuel*100)}</b>${S.disp?`<button class="sw${s.auto?" on":""}" data-auto="${i}" aria-label="Otomatik sipariş"><i></i></button>`:""}<button class="btn xs ${open?"":"ghost"}" data-upfor="${i}">${ic("wrench")}Bakım</button></div>`;
    if(open||inShop(c)) h+=`<div class="acts"><button class="btn xs ghost" data-fuel="${i}">${ic("fuel")}Yakıt al</button><button class="btn xs ghost" data-kasko="${i}">Kasko ₺500 · hak ${s.ins||0}</button>${s.dmg?`<button class="btn xs gold" data-repair="${i}">Onar ₺300</button>`:""}</div>${upRows(i,c)}`; }
  return h+`</div>`; }
function pageFleetAll(){ const tabs=`<div class="seg three"><button class="${G.ft==="cs"?"on":""}" data-ft="cs">Araçlar · ${S.couriers.length}</button><button class="${G.ft==="kd"?"on":""}" data-ft="kd">Kadro · ${S.staff.length}</button><button class="${G.ft==="ops"?"on":""}" data-ft="ops">Sevk</button></div>`;
  if(G.ft==="ops") return tabs+pageSevk(); if(G.ft==="kd") return tabs+pageKadro();
  let h=tabs+`<p class="sub">Her şoförün bir rengi var; aracın kasası şoförünün renginde boyanır, haritada rotası da o renkte çizilir.</p>`;
  for(const vt of VORD){ const cs=G.cs.filter(c=>c.s.vt===vt); if(!cs.length) continue; h+=`<span class="lbl sect">${VT[vt].t} · ${cs.length}</span>`; cs.forEach(c=>h+=vehCard(c,G.cs.indexOf(c))); }
  return h; }
function pageKadro(){ let h=`<p class="sub">Kamyon için C ehliyeti ve SRC, tır için CE ve SRC gerekir. Sürat aracı hızlandırır. Titizlik motorda bahşişi ve yakıtı, büyük araçlarda müşterinin ödemesini (±%10) etkiler. Kursa giden kişi o sürede çalışmaz.</p>`;
  for(const d of S.staff){ const v=vehOf(d); h+=`<div class="vc dc" style="--dc:${dcol(d)}"><div class="vd">${avD(d,"big")}<span class="n"><b>${d.name} ${licTx(d)}</b><small>${d.kurs?`Kursta · ${KURS[d.kurs.k].t} · ${clockTx((d.kurs.until-Date.now())/1000)}`:v?`${VT[v.vt].t} ${v.plate} direksiyonunda`:"Boşta · çay ocağında"}</small><small>Sürebildiği: ${canList(d)}</small>${statTx(v?Object.assign({},d,{cut:v.cut}):d)}${d.kurs?bar(1-(d.kurs.until-Date.now())/(d.kurs.total*1000),"cy"):""}</span></div>`;
    const ks=Object.keys(KURS).filter(k=>!d.kurs&&(k==="src"?!d.src&&hasLic(d,"C"):!hasLic(d,k)&&hasLic(d,KURS[k].need)));
    if(ks.length) h+=`<div class="acts">`+ks.map(k=>`<button class="btn xs ghost" data-kurs="${d.id}:${k}">${KURS[k].t} · ₺${fmt(KURS[k].c)}</button>`).join("")+`</div>`;
    h+=`</div>`; }
  if(!S.cands) genCands();
  h+=`<span class="lbl sect">İşe alım</span>`;
  S.cands.forEach((k,i)=>{ h+=`<div class="vc dc cand"><div class="vd"><span class="av" style="--ac:var(--mute)">${k.name.replace("Usta ","")[0]}</span><span class="n"><b>${k.name} ${licTx(k)}</b><small>Sürebildiği: ${canList(k)}</small>${statTx(k)}</span><button class="btn xs ${S.money>=k.fee?"gold":"ghost"}" data-hire="${i}">₺${fmt(k.fee)}</button></div></div>`; });
  return h+`<button class="btn xs ghost wide" data-a="recand">Başka adaylar · ₺150</button>`; }
function pageSevk(){ let h=`<div class="crd"><div class="ch"><span class="vic">${ic("ops")}</span><span class="n"><b>Sevk memuru</b><small>${S.disp?"Görevde. Motorlar aşağıdaki kurala göre kendi iş alır; sen büyük araçlara bak.":"Motorlar şimdilik yalnızca senin verdiğin işi yapar. Memur tutarsan siparişleri kendileri kapar."}</small></span>${S.disp?`<span class="lbl" style="color:var(--cini)">Görevde</span>`:`<button class="btn xs ${S.money>=1200?"gold":"ghost"}" data-a="disp">₺1.200</button>`}</div></div>`;
  return h+(S.disp?pageOps():""); }

/* ---------- kariyer basamakları (hikâyenin yerini alır) ---------- */
const CAREER=[
 {t:"İlk siparişi teslim et",h:"Haritadaki ₺ işaretine dokun, motoruna ver.",ok:()=>S.delivered>=1,r:100},
 {t:"3 teslimat yap",p:()=>[Math.min(3,S.delivered),3],ok:()=>S.delivered>=3,r:150},
 {t:"Galeriden ikinci motoru al",go:"gal",ok:()=>cntVt("motor")>=2,r:150},
 {t:"Kadrodan kurye al, boş motora oturt",go:"kd",ok:()=>S.couriers.filter(v=>v.vt==="motor"&&v.dr>=0).length>=2,r:200},
 {t:"Seviye 3'e ulaş",p:()=>[Math.min(3,level().l),3],ok:()=>level().l>=3,r:300},
 {t:"İlk panelvanını al",go:"gal",ok:()=>cntVt("panelvan")>=1,r:300},
 {t:"Panelvanla bir tur bitir",h:"Alttaki panodan bir dağıtım ya da toplama işi seç.",ok:()=>cc("dag")+cc("top")>=1,r:400},
 {t:"Sevk memuru tut",go:"ops",ok:()=>!!S.disp,r:400},
 {t:"Bölüm 2: Rampalı depoyu kur",go:"co",p:()=>[Math.min(4,level().l),4],ok:()=>(S.dep||0)>=1,r:800},
 {t:"Komşu ilçeye ilk şubeni kur",h:"Haritayı uzaklaştır, Eyüpsultan, Zeytinburnu, Beyoğlu ya da Kadıköy'e dokun.",go:"co",ok:()=>ownCount()>=1,r:600},
 {t:"Kamyonet al",go:"gal",ok:()=>cntVt("kamyonet")>=1,r:700},
 {t:"İlçe dışına ilk seferi tamamla",h:"Kamyonet haritadan çıkar, dönünce depoda tahsil et.",ok:()=>cc("ilce")>=1,r:900},
 {t:"Kendi malını ilk kez çek",h:"Panodaki 'Mal çek' kartı: toptancıdan depoya koli getir.",ok:()=>cc("haul")>=1,r:800},
 {t:"Kendi malınla 3 iş bitir",h:"Komisyon yok, ücret iki katı.",p:()=>[Math.min(3,cc("own")),3],ok:()=>cc("own")>=3,r:1200},
 {t:"5 ilçede şube",go:"co",p:()=>[Math.min(5,ownCount()),5],ok:()=>ownCount()>=5,r:1500},
 {t:"Bir şoföre C ehliyeti ve SRC aldır",go:"kd",ok:()=>S.staff.some(d=>hasLic(d,"C")&&d.src),r:1200},
 {t:"Bölüm 3: Aktarma merkezini kur",go:"co",p:()=>[Math.min(8,ownCount()),8],ok:()=>(S.dep||0)>=2,r:2500},
 {t:"Bir ilçe şubesini depoya yükselt",go:"co",ok:()=>ownedList().some(id=>dlv(id)>=2),r:1500},
 {t:"Kamyon al",go:"gal",ok:()=>cntVt("kamyon")>=1,r:1800},
 {t:"Anadolu yakasına geç",h:"Kadıköy (Avrasya tüneli) ya da Üsküdar (köprü) şubesi.",go:"co",ok:()=>ownedList().some(id=>IL&&IL[id].asia),r:2000},
 {t:"Tuzla'ya şube kur: Gebze kapısı",go:"co",ok:()=>owned("tuzla"),r:3000},
 {t:"Sanayi hattına ilk sefer",h:"Gebze, Dilovası ya da İzmit.",ok:()=>cc("sehir")>=1||cntVt("kamyon")&&cc("haul")>=3,r:3000},
 {t:"Bölüm 4: Lojistik üssünü kur",go:"co",p:()=>[Math.min(18,ownCount()),18],ok:()=>(S.dep||0)>=3,r:6000},
 {t:"Tır al, CE'li şoför oturt",go:"gal",ok:()=>S.couriers.some(v=>v.vt==="tir"&&v.dr>=0),r:5000},
 {t:"İlk uzun yol seferi",h:"Yatmadan önce bağla, sabah tahsil et.",ok:()=>cc("uzun")>=1,r:10000},
 {t:"İstanbul'un 39 ilçesi",p:()=>[ownCount()+1,39],ok:()=>ownCount()>=38,r:50000}];
const careerReady=()=>{ const c=CAREER[S.car]; return !!c&&c.ok(); };
function careerCheck(){ if(careerReady()&&!G.carT){ G.carT=1; SFX.alert(); buzz(15); ui(); } }
function careerClaim(){ if(!careerReady()) return; const c=CAREER[S.car],lv0=level().l; S.money+=c.r; S.earned+=c.r; S.xp+=Math.round(c.r*.4); S.car++; if(level().l>lv0) setTimeout(()=>levelUp(level().l),900); G.carT=0; bump(); SFX.chapter(); if(c.r>=1000) setTimeout(()=>payday(c.r),450); save(1);
  const n=CAREER[S.car]; $("dlg").innerHTML=`<div class="chap"><span class="lbl">Basamak ${S.car}/${CAREER.length} tamam · +₺${fmt(c.r)} · +${Math.round(c.r*.4)} puan</span><h2>${c.t}</h2>${n?`<p>Sıradaki: <b>${n.t}</b>${n.h?`<br><small>${n.h}</small>`:""}</p>`:`<p>Tır filon yolda. Sırada Gebze aktarma deposu ve İstanbul'un öbür ilçeleri var.</p>`}</div>${careerLadder()}<button class="btn" data-a="close">Devam et</button>`; $("veil").classList.add("on"); ui(); }
function careerLadder(){ const a=Math.max(0,S.car-1),b=Math.min(CAREER.length,a+4); let h=`<div class="lad">`; for(let i=a;i<b;i++){ const rd=i===S.car&&CAREER[i].ok(); h+=`<div class="${i<S.car?"ok":i===S.car?"cur":""}${rd?" rd":""}"><i>${i<S.car?ic("check"):i+1}</i>${CAREER[i].t}${rd&&!$("veil").classList.contains("on")?`<button class="btn xs gold" data-a="careerclaim">Al ₺${fmt(CAREER[i].r)}</button>`:`<span class="num">₺${fmt(CAREER[i].r)}</span>`}</div>`; } return h+`</div>`; }
function careerHtml(){ return depoHtml()+`<span class="lbl sect">Kariyer · basamak ${Math.min(S.car+1,CAREER.length)}/${CAREER.length}</span>${careerLadder()}`; }
function goalInfo(){ if(S.till>0) return {t:`Depoda tahsilat bekliyor · ₺${fmt(S.till)}`,k:"till",hot:1};
  const c=CAREER[S.car]; if(!c) return {t:"Filo tamam · sırada Gebze deposu",k:"co"}; if(c.ok()) return {t:`Basamak tamam: ${c.t} · ödül ₺${fmt(c.r)}`,k:"claim",hot:1};
  const p=c.p?c.p():null; return {t:c.t+(p?` · ${p[0]}/${p[1]}`:""),k:c.go||"co"}; }
function goalTap(k){ if(k==="till") collect(); else if(k==="claim") careerClaim(); else if(k==="gal") setTab("gal"); else if(k==="co"&&!CAREER[S.car]?.ok()&&DEPO[(S.dep||0)+1]){ setTab("co"); } else if(k==="kd"||k==="ops"){ G.ft=k; setTab("fleet"); ui(); } else setTab("co"); }
function introDlg(){ $("dlg").innerHTML=`<div class="chap"><span class="lbl">Aksaray · sabah</span><h2>Adrese Teslim A.Ş.</h2><p>Elinde bir dükkân, bir motor ve ₺300 var. Önce ekspres işlerle para yap, galeriden araç al, şoför tut.</p><p>Panelvan, kamyonet, kamyon, tır: her basamak daha büyük iş, daha uzun sefer. Hedef: Fatih'ten Gebze'ye, oradan Anadolu'ya uzanan bir lojistik ağı.</p></div>${careerLadder()}<button class="btn" data-a="close">Başla</button>`; $("veil").classList.add("on"); }
function awayDlg(a,back){ const gain=(a?a.gain:0); let h=`<div class="hd"><div><h2>Sen yokken</h2><p>${a?a.t+" boyunca motorlar ekspres işlere devam etti.":"Seferler yolda ilerledi."}</p></div></div><div class="grid4" style="grid-template-columns:1fr 1fr">`;
  if(a) h+=`<div class="fact"><span class="lbl">Ekspres kazanç</span><span class="num gold" style="font-size:26px">₺${fmt(gain)}</span></div>`;
  if(back.n) h+=`<div class="fact"><span class="lbl">Dönen sefer · ${back.n}</span><span class="num gold" style="font-size:26px">₺${fmt(back.sum)}</span></div>`;
  h+=`</div>${back.n?`<p class="hint">${back.list.slice(0,4).join(", ")} dönüşü depoda. Tahsil edince kasaya girer.</p>`:""}<button class="btn" data-a="${back.n?"collectclose":"close"}">${back.n?"Tahsil et":"Devam"}</button>`;
  $("dlg").innerHTML=h; $("veil").classList.add("on"); }
function vehChip(c,i){ const s=c.s,r=s.run,d=drvOf(s); let sub;
  if(r&&r.ph==="away") sub=`${r.dest.split(" ")[0]} ${clockTx((r.until-Date.now())/1000)}`; else if(r) sub=(r.ozel&&r.dl?`⏱${clockTx((r.dl-Date.now())/1000)} `:"")+(r.ph==="back"?"Dönüyor":r.off?"Çıkışa":`${r.done}/${r.n||"?"}`);
  else if(s.dr<0) sub="Şoför yok"; else if(inShop(c)) sub="Atölye "+clockTx((s.job.until-Date.now())/1000); else if(s.vt==="motor") sub=c.stops.some(x=>x.type==="drop")?inBag(c)+"/"+bagCap(c)+" paket":s.post&&ZMAP[s.post]?ZMAP[s.post].n:(S.disp&&s.auto)?"Bekliyor":"Boşta"; else sub="Boşta";
  const idle=!vBusy(c)&&s.dr>=0&&!c.away;
  return `<button class="cc${i===G.cur?" on":""}${idle&&s.vt!=="motor"?" idle":""}${c.away?" away":""}" style="--dc:${dcol(d)}" data-c="${i}"><span class="vic sm">${ic(s.vt)}</span><span class="ct"><b>${s.name||"Boş araç"}</b><small>${sub}</small>${r&&r.ph==="away"?bar(1-(r.until-Date.now())/(r.dur*60000),"cy"):s.vt==="motor"?bar(s.fuel,s.fuel<.2?"low":""):""}</span></button>`; }
