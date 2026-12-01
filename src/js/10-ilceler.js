/* ================= İstanbul: 39 ilçe, komşuluk sırasıyla şube, depo yükseltme, kendi malın =================
   Bir ilçeyi açmak, oraya depo kurmak demektir; yalnızca sahip olduğun bir ilçeye komşu olan açılabilir.
   Depo seviyesi o ilçeye giden işlerin ücretini ve stok kapasitesini artırır. Maliyet ilçenin ekonomik değeriyle orantılı.
   Kâr basamağı: aracı firmaların işleri komisyonlu gelir; kendi malını (koli stoku) çekmeye başlayınca dağıtım ücretleri ikiye katlanır. */
let IL=null;   // istanbul.json: {id:{p,c,a,asia,adj}}
const ILV={adalar:["Adalar",3],arnavutkoy:["Arnavutköy",4],atasehir:["Ataşehir",8],avcilar:["Avcılar",5],bagcilar:["Bağcılar",6],bahcelievler:["Bahçelievler",6],bakirkoy:["Bakırköy",8],basaksehir:["Başakşehir",7],
 bayrampasa:["Bayrampaşa",5],besiktas:["Beşiktaş",9],beykoz:["Beykoz",5],beylikduzu:["Beylikdüzü",6],beyoglu:["Beyoğlu",8],buyukcekmece:["Büyükçekmece",4],catalca:["Çatalca",2],cekmekoy:["Çekmeköy",4],
 esenler:["Esenler",4],esenyurt:["Esenyurt",6],eyupsultan:["Eyüpsultan",5],fatih:["Fatih",7],gaziosmanpasa:["Gaziosmanpaşa",5],gungoren:["Güngören",5],kadikoy:["Kadıköy",9],kagithane:["Kağıthane",6],
 kartal:["Kartal",6],kucukcekmece:["Küçükçekmece",6],maltepe:["Maltepe",6],pendik:["Pendik",6],sancaktepe:["Sancaktepe",4],sariyer:["Sarıyer",8],sile:["Şile",2],silivri:["Silivri",3],sisli:["Şişli",10],
 sultanbeyli:["Sultanbeyli",3],sultangazi:["Sultangazi",4],tuzla:["Tuzla",7],umraniye:["Ümraniye",8],uskudar:["Üsküdar",8],zeytinburnu:["Zeytinburnu",6]};
const ilN=id=>ILV[id]?ILV[id][0]:id, ilV=id=>ILV[id]?ILV[id][1]:4;
const DLV=[null,{t:"Şube",pay:1,cap:0},{t:"Depo",pay:1.25,cap:80},{t:"Aktarma",pay:1.5,cap:250}];
const dlv=id=>id==="fatih"?3:((S.dist&&S.dist[id])||0);
const owned=id=>dlv(id)>0;
const ownedList=()=>Object.keys(ILV).filter(id=>id!=="fatih"&&owned(id));
const ownCount=()=>ownedList().length;
const canOpen=id=>(S.dep||0)>=1&&!owned(id)&&IL&&IL[id]&&IL[id].adj.some(o=>owned(o));
const distCost=(id,lv)=>Math.round(ilV(id)*[0,1100,4200,13000][lv]*(1+.03*ownCount())/100)*100;
const distSecs=(id,lv)=>Math.round([0,45,150,420][lv]+ilV(id)*[0,6,15,30][lv]);
/* ilçe seferinin kapısı ve süresi: Fatih'e uzaklığa göre */
function ilGate(id){ const c=IL[id].c,asia=IL[id].asia; if(asia) return c[1]<41.0?"sahil":"ata"; if(c[0]>28.965) return "ata"; if(c[1]>41.06) return "edk"; if(c[1]<41.0) return "sahil"; return "d100"; }
const ilKm=id=>{ const c=IL[id].c; return Math.hypot((c[0]-28.95)*84.2,(c[1]-41.01)*111.2); };
const KAP=["toptancıları","mağazaları","AVM'si","sanayi sitesi","çarşısı","marketleri","halı"];
/* stok: kendi malın */
const stockCap=()=>[0,150,600,2000][S.dep||0]+ownedList().reduce((a,id)=>a+DLV[dlv(id)].cap,0);
const stockTx=()=>`${fmt(S.stock||0)}/${fmt(stockCap())} koli`;
// şehir dışı: kapı ilçesi sahipliği gerekir
const DEXT={"Gebze OSB":[29.43,40.81,"tuzla"],"Dilovası OSB":[29.54,40.78,"tuzla"],"İzmit liman":[29.92,40.77,"tuzla"],"Hadımköy lojistik":[28.62,41.15,"arnavutkoy"],"Çorlu sanayi":[27.8,41.16,"silivri"],
 "Adapazarı · Hendek OSB":[30.4,40.78,"tuzla"],"Bursa · Nilüfer OSB":[29.0,40.2,"tuzla"],"Ankara · Ostim":[32.75,39.97,"tuzla"],"İzmir · Kemalpaşa":[27.42,38.43,"tuzla"],"Edirne · Kapıkule":[26.55,41.68,"silivri"]};

function othFC(){ if(!IL) return fc([]); return fc(Object.keys(IL).filter(id=>id!=="fatih").map(id=>({type:"Feature",properties:{id,st:owned(id)?2:canOpen(id)?1:0,lv:dlv(id)},geometry:{type:"MultiPolygon",coordinates:IL[id].p}}))); }
function othLFC(){ if(!IL) return fc([]); return fc(Object.keys(IL).filter(id=>id!=="fatih").map(id=>{ const lv=dlv(id),b=S.dbuild&&S.dbuild.id===id;
  return {type:"Feature",properties:{n:ilN(id).toLocaleUpperCase("tr-TR")+"\n"+(b?"İNŞAAT":lv?DLV[lv].t.toLocaleUpperCase("tr-TR"):canOpen(id)?"ŞUBE KUR":"KİLİTLİ"),st:lv?2:canOpen(id)?1:0},geometry:{type:"Point",coordinates:IL[id].c}}; })); }
function refreshDistricts(){ if(map&&map.getSource("oth")){ map.getSource("oth").setData(othFC()); map.getSource("othL").setData(othLFC()); } }
function buildDist(id){ const lv=dlv(id)+1; if(lv>3) return; if(S.dbuild){ toast(`Ustalar ${ilN(S.dbuild.id)} inşaatında; bir iş bitsin.`,"bad"); return; }
  if(lv===1&&!canOpen(id)){ toast((S.dep||0)<1?"Önce Fatih'te rampalı depoyu kur.":"Yalnızca sahip olduğun bir ilçeye komşu ilçeye şube kurabilirsin.","bad"); SFX.bad(); return; }
  if(lv>=2&&(S.dep||0)<lv){ toast(`${DLV[lv].t} seviyesi için Fatih'te ${DEPO[lv].t} gerekiyor.`,"bad"); SFX.bad(); return; }
  const c=distCost(id,lv); if(S.money<c){ toast(`₺${fmt(c-S.money)} daha gerekiyor.`,"bad"); SFX.bad(); return; }
  S.money-=c; const s=distSecs(id,lv); S.dbuild={id,lv,until:Date.now()+s*1000,total:s}; SFX.accept(); toast(`<b>${ilN(id)}</b> ${DLV[lv].t.toLocaleLowerCase("tr-TR")} inşaatı başladı · ${clockTx(s)}`); refreshDistricts(); ui(); save(1); }
function distTick(){ const b=S.dbuild; if(!b||Date.now()<b.until) return; S.dbuild=null; S.dist[b.id]=b.lv; refreshDistricts(); SFX.chapter(); buzz(25);
  toast(b.lv===1?`<b>${ilN(b.id)}</b> şubesi açıldı · oraya iş gelir, komşuları açılabilir`:`<b>${ilN(b.id)}</b> ${DLV[b.lv].t.toLocaleLowerCase("tr-TR")} oldu · ücretler ×${DLV[b.lv].pay.toFixed(2).replace(".",",")}, stok +${DLV[b.lv].cap}`,"gold");
  G.board=G.board.filter(j=>j===G.fsel||j.k!=="ilce"); G.nextJob=0; ui(); save(1); }
function selectDist(id){ if(G.sel) deselect(true); if(G.fsel){ G.fsel=null; if(G.jm){ G.jm.forEach(m=>m.remove()); G.jm=null; } map.getSource("preview").setData(fc([])); }
  G.zsel=null; G.dsel=id; G.follow=false; $("fFollow").classList.remove("on"); ui(); }
function distHtml(id){ const lv=dlv(id),v=ilV(id),b=S.dbuild,here=b&&b.id===id,nx=lv+1,op=lv===0?canOpen(id):true;
  const jobs=G.board.filter(j=>j.dist===id).length,adjO=IL[id].adj.filter(owned).map(ilN);
  let h=`<div class="sec offer"><div class="top"><button class="back" data-a="dback" aria-label="Geri">${ic("back")}</button><div class="ttl"><div class="k" style="color:var(--cini)">${ic("home")}${IL[id].asia?"Anadolu yakası":"Avrupa yakası"} · değer ${"★".repeat(Math.ceil(v/2))}</div><div class="h">${ilN(id)}</div></div><div class="pay" style="font-size:22px">${lv?DLV[lv].t:"Yok"}</div></div>
    <div class="facts"><div class="fact"><span class="lbl">Fatih'e</span><span class="num">${Math.round(ilKm(id))} km</span></div><div class="fact"><span class="lbl">Sefer</span><span class="num">~${durTx(4+ilKm(id)*.35+(IL[id].asia?2:0))}</span></div><div class="fact"><span class="lbl">Ücret</span><span class="num">×${lv?DLV[lv].pay.toFixed(2).replace(".",","):"–"}</span></div></div>`;
  if(here) h+=`<div class="fl"><span class="lbl">İnşaat</span>${bar(1-(b.until-Date.now())/(b.total*1000),"cy")}<b class="num">${clockTx((b.until-Date.now())/1000)}</b></div>`;
  else if(nx<=3){ const c=distCost(id,nx),okD=nx===1?op:(S.dep||0)>=nx;
    h+=`<p class="hint" style="margin:0 0 8px">${nx===1?(op?`Komşu: ${adjO.join(", ")}. Şube kurunca ${ilN(id)} için ilçe seferi gelir ve komşuları açılabilir.`:(S.dep||0)<1?"Önce Fatih'te rampalı depoyu kur (Şirket sekmesi).":`Kilitli. Önce komşularından birine şube kur: ${IL[id].adj.map(ilN).join(", ")}.`)
      :`${DLV[nx].t}: bu ilçeye giden işler ×${DLV[nx].pay.toFixed(2).replace(".",",")} öder, stok kapasitesi +${DLV[nx].cap} koli.${okD?"":` Fatih'te ${DEPO[nx].t} gerekir.`}`}</p>
      <button class="btn ${okD&&S.money>=c&&!b?"gold":""}" data-dbuild="${id}" ${okD&&!b?"":"disabled"}>${b?`Ustalar ${ilN(b.id)}'da`:`${nx===1?"Şube kur":DLV[nx].t+"'ya yükselt"} · ₺${fmt(c)} · ${clockTx(distSecs(id,nx))}`}</button>`; }
  else h+=`<p class="hint">En üst seviye. ${ilN(id)} artık senin aktarma noktan.</p>`;
  if(lv&&jobs) h+=`<p class="hint" style="margin-top:8px">Panoda ${ilN(id)} için ${jobs} iş var.</p>`;
  return h+`</div>`; }
function distListHtml(){ if(!IL||(S.dep||0)<1) return ""; const mine=ownedList(),av=Object.keys(ILV).filter(canOpen);
  let h=`<span class="lbl sect">İstanbul · ${mine.length+1}/39 ilçe · stok ${stockTx()}</span><div class="crd">`;
  if(S.dbuild) h+=`<div class="dl"><span>${ic("wrench")}</span><b>${ilN(S.dbuild.id)} · ${DLV[S.dbuild.lv].t}</b><small>${clockTx((S.dbuild.until-Date.now())/1000)}</small></div>`;
  for(const id of mine) h+=`<div class="dl op"><span>${ic("check")}</span><b>${ilN(id)}</b><small>${DLV[dlv(id)].t}</small><button class="btn xs ghost" data-dsel="${id}">Aç</button></div>`;
  for(const id of av.sort((a,b)=>distCost(a,1)-distCost(b,1)).slice(0,6)) h+=`<div class="dl"><span>${ic("plus")}</span><b>${ilN(id)}</b><small>₺${fmt(distCost(id,1))}</small><button class="btn xs ghost" data-dsel="${id}">Bak</button></div>`;
  return h+`<p class="hint">Haritada bir ilçeye dokunarak da şube kurabilir, depoyu yükseltebilirsin.</p></div>`; }
/* uzaktaki seferler haritada: kapıdan hedefe kesik çizgi, üstünde araç noktası */
function tripsTick(){ if(!map||!map.getSource("trips")) return; const L=[],P=[];
  for(const c of G.cs){ const r=c.s.run; if(!r||r.ph!=="away"||!r.to) continue; const g=LL(GATES[r.gate].node),to=r.to,tot=r.dur*60000,f=Math.max(0,Math.min(1,1-(r.until-Date.now())/tot)),t=f<.5?f*2:(1-f)*2;
    L.push(line([g,to],{col:dcol(drvOf(c.s))})); P.push({type:"Feature",properties:{col:dcol(drvOf(c.s)),n:vName(c)},geometry:{type:"Point",coordinates:[g[0]+(to[0]-g[0])*t,g[1]+(to[1]-g[1])*t]}}); }
  map.getSource("trips").setData(fc(L)); map.getSource("tripsP").setData(fc(P)); }
