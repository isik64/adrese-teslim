"use strict";
/* ================= sabitler ================= */
const TIME_SCALE=16;                    // araç hızı çarpanı (oyun temposu)
const SPEED=[70,50,42,36,28,15];        // km/sa, yol sınıfına göre
const KIND={yemek:{t:"Yemek",base:45},tatli:{t:"Tatlı",base:40},eczane:{t:"Eczane",base:62},market:{t:"Market",base:50}};
const UP={
  motor:{t:"Motor",ic:"moto",lv:[{d:"125 cc",m:1},{d:"150 cc · %15 hızlı",m:1.15,c:900,s:25},{d:"200 cc · %30 hızlı",m:1.3,c:2400,s:75},{d:"250 cc · %45 hızlı",m:1.45,c:5200,s:180}]},
  bag:{t:"Çanta",ic:"box",lv:[{d:"2 paket",m:2},{d:"3 paket",m:3,c:1200,s:25},{d:"4 paket",m:4,c:3200,s:90}]},
  tank:{t:"Depo",ic:"fuel",lv:[{d:"20 km menzil",m:20},{d:"30 km menzil",m:30,c:600,s:20},{d:"42 km menzil",m:42,c:1800,s:60}]}
};
const FUEL_FULL=150;                    // ₺, boş depoyu doldurma
const HIRE=[null,{c:1200,l:2},{c:4000,l:4},{c:9000,l:6}];   // kurye yuvası: maliyet ve gereken seviye
const COL=["#2fd6c3","#63e6cf","#39c8e0","#8fe9d6"];   // bütün kuryelerin şirket rengi: çini turkuazı
const RIV=[{n:"Haliç Kurye",col:"#b48cff",home:[28.948,41.028]},{n:"Yedikule Lojistik",col:"#ff8a4c",home:[28.93,41.0]}];
const NAMES=["Emre","Burak","Zeynep","Hakan","Elif","Murat","Seda","Onur","Deniz","Cem","Aylin","Kaan","Merve","Volkan","Sinan","Gizem","Yahya","Recep","Fatma","Hüseyin","Ayşe","Mehmet","Kemal","Dilek","Serkan","Nuri","Gül","Tarık","Esra","Ufuk","Selim","Hülya","Barış","Sevgi","Erkan","Nazlı","Orhan","Pınar","Rıza","Tülay"];
const MODES={denge:{t:"Dengeli",d:"Yol başına en çok kazandıran işi seçer."},yakin:{t:"En yakın",d:"En az yol yaptıran işi alır; hızlı döner, yakıt yakmaz."},kar:{t:"En kârlı",d:"Ücreti yüksek işi kovalar; uzak yola da gider."}};
const MISSIONS=[
  {t:"İlk teslimatı tamamla",st:()=>S.delivered>=1,r:100},
  {t:"Operasyon sekmesinde sipariş kuralını değiştir",ev:"rule",r:100},
  {t:"İlk işletme sözleşmeni imzala",st:()=>ctCount()>=1,r:300},
  {t:"Bir sıcak bölgeye kurye yerleştir",ev:"post",r:250},
  {t:"Bir mahallede hâkimiyet kur",st:()=>myOwn()>=1,r:400},
  {t:"İkinci kuryeni işe al",st:()=>S.couriers.length>=2,r:500},
  {t:"Bir fırsat siparişi yakala",ev:"firsat",r:300},
  {t:"Tanınmış bir firmanın deneme süresini geç",ev:"trial",r:700},
  {t:"Bir aracı atölyede yükselt",ev:"upgrade",r:300},
  {t:"5 mahallede hâkim ol",st:()=>myOwn()>=5,r:1000},
  {t:"Bir ihale kazan",ev:"tender",r:1200},
  {t:"Üçüncü kuryeni işe al",st:()=>S.couriers.length>=3,r:1500},
  {t:"12 mahallede hâkim ol",st:()=>myOwn()>=12,r:2500},
  {t:"Fatih pazarının %40'ını al",st:()=>totalShare()[0]>=.4,r:4000}
];
const LANDMARKS=[["Ayasofya",28.9802,41.0086],["Sultanahmet",28.9768,41.0054],["Topkapı Sarayı",28.9838,41.0118],["Kapalıçarşı",28.9680,41.0107],["Süleymaniye",28.9639,41.0162],["Mısır Çarşısı",28.9705,41.0166],["Galata Köprüsü",28.9733,41.0201],["Sirkeci Garı",28.9772,41.0152],["Fatih Camii",28.9498,41.0196],["Yedikule Hisarı",28.9226,40.9934],["Yenikapı",28.9545,41.0030],["Edirnekapı",28.9357,41.0297]];
const WATERS=[["MARMARA DENİZİ",28.951,40.991],["HALİÇ",28.9585,41.0277],["İSTANBUL BOĞAZI",28.9935,41.018]];
const DNAME={bayrampasa:"Bayrampaşa",besiktas:"Beşiktaş",beyoglu:"Beyoğlu",eyupsultan:"Eyüpsultan",sisli:"Şişli",zeytinburnu:"Zeytinburnu"};
const DEPOT=[28.9532,41.0118];
const IC={
  yemek:'<path d="M7 3v8M5 3v4a2 2 0 0 0 4 0V3M7 11v10M16 3c-2 2-2 7 0 9v9"/>',
  tatli:'<path d="M6 12h12l-1.5 8h-9zM6 12a6 6 0 0 1 12 0M12 6V4"/>',
  eczane:'<path d="M10 4h4v6h6v4h-6v6h-4v-6H4v-4h6z"/>',
  market:'<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>',
  fuel:'<path d="M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M4 20h11M7 8h5v4H7zM14 10h2a2 2 0 0 1 2 2v4a1.5 1.5 0 0 0 3 0V9l-3-3"/>',
  home:'<path d="M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6"/>',
  box:'<path d="M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8"/>',
  moto:'<circle cx="5.5" cy="16.5" r="3"/><circle cx="18.5" cy="16.5" r="3"/><path d="M8.5 16.5h5l2.5-6.5h-3M16 10l2.5 6.5M4 11h5l2 3"/>',
  back:'<path d="M15 5l-7 7 7 7"/>', x:'<path d="M6 6l12 12M18 6L6 18"/>', check:'<path d="M5 12l5 5 9-10"/>',
  lock:'<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  wrench:'<path d="M14.5 6.5a4 4 0 0 0-5.3 5.3L3 18l3 3 6.2-6.2a4 4 0 0 0 5.3-5.3l-2.5 2.5-2.5-.5-.5-2.5z"/>',
  map:'<path d="M9 4L3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5zM9 4v13.5M15 6.5V20"/>',
  ops:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  biz:'<path d="M4 10l1.5-5h13L20 10M4 10v10h16V10M4 10a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0M9 20v-5h6v5"/>',
  co:'<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 14v4M8 20h8"/>',
  bolt:'<path d="M13 3L5 14h6l-1 7 8-11h-6z"/>', star:'<path d="M12 3l2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 2.8 1.1-6.1L3.2 9.4l6.1-.8z"/>',
  rain:'<path d="M7 15a4 4 0 0 1 .5-8 5.5 5.5 0 0 1 10.6 1.5A3.3 3.3 0 0 1 17.5 15zM9 18l-1 3M13 18l-1 3M17 18l-1 3"/>',
  eye:'<circle cx="12" cy="12" r="4"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  book:'<path d="M5 4h10a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h10M9 8h5"/>', phone:'<path d="M5 5h9l5 0v10H11l-4 4v-4H5z"/><path d="M9 9h6M9 12h4"/>',
  wait:'<circle cx="12" cy="12" r="8"/>',
  snd:'<path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 0 1 0 6"/>', plus:'<path d="M12 5v14M5 12h14"/>', minus:'<path d="M5 12h14"/>'
};
const ic=(n,cls="")=>`<svg class="i ${cls}" viewBox="0 0 24 24">${IC[n]}</svg>`;
const $=id=>document.getElementById(id);
const fmt=n=>Math.round(n).toLocaleString("tr-TR");
const R=(a,b)=>a+Math.random()*(b-a);
const pick=a=>a[Math.floor(Math.random()*a.length)];
const km=m=>(m/1000).toFixed(1).replace(".",",")+" km";
const dk=s=>{ s=Math.ceil(Math.abs(s)); return (s>=60?Math.floor(s/60)+" sa ":"")+(s%60)+" dk"; };
const clockTx=s=>{ s=Math.max(0,Math.ceil(s)); const m=Math.floor(s/60); return m+":"+String(s%60).padStart(2,"0"); };

/* ================= durum ================= */
const SAVE_KEY="fatih-ekspres-v2";
/* kayıt v3: S.couriers araçlardır (vt: motor, panelvan, kamyonet, kamyon, tır); şoförler S.staff'ta.
   Araç kaydındaki name/spd/care/cut, oturan şoförün kopyasıdır (dr: şoför kimliği, -1 boş). */
const mkCourier=(id,vt="motor")=>({id,vt,name:"",plate:`34 AT ${String(id+1).padStart(3,"0")}`,spd:1,care:1,cut:0,dr:-1,node:-1,fuel:1,up:{motor:0,bag:0,tank:0},auto:1,job:null,del:0,ins:0,run:null});
const fresh=()=>{ const v=Object.assign(mkCourier(0,"motor"),{dr:0,name:"Sen"});
  return {v:3,money:300,xp:0,delivered:0,ontime:0,missed:0,km:0,earned:0,paidCut:0,paidFuel:0,scores:[],t:0,sound:true,mi:0,mp:0,
  couriers:[v],staff:[{id:0,name:"Sen",spd:1,care:1,cut:0,lic:["A2","B"],src:0,kurs:null}],vid:1,did:1,disp:0,till:0,car:0,cc:{},dep:0,depJob:null,depV:1,cv:4,dist:{},stock:0,dbuild:null,
  rules:{mode:"denge",kinds:{yemek:1,tatli:1,eczane:1,market:1},radius:2.5,autoFuel:1},
  contracts:{},cands:null,rate:0,last:Date.now(),share:null,rct:null,day:null,streak:0,lost:0,mv:3,st:null,seen:null,book:{},gfx:1}; };
function migrate3(){   // v2: her kurye kendi motoruyla tek paketti → araç + şoför
  S.staff=[]; S.couriers.forEach((c,i)=>{ c.vt="motor"; c.run=null; S.staff.push({id:i,name:c.name,spd:c.spd,care:c.care,cut:c.cut,lic:["A2","B"],src:0,kurs:null}); c.dr=i; });
  S.did=S.couriers.length; S.vid=S.couriers.reduce((m,c)=>Math.max(m,c.id+1),0); S.disp=1; S.till=0; S.cc={dag:0}; S.car=-1; S.cands=null; S.v=3; }
let S=fresh();
function loadState(d){ if(!d) return;
  if(d.v===2||d.v===3){ S=Object.assign(fresh(),d); if(d.v===2) migrate3(); if(d.depV!==1) S.dep=null; if(d.cv!==4) S.cv=0; if(!d.dist) S.dist=null; S.rules=Object.assign(fresh().rules,d.rules||{}); S.rules.kinds=Object.assign({yemek:1,tatli:1,eczane:1,market:1},(d.rules||{}).kinds||{}); if(S.mv!==3){ S.mi=0;S.mp=0;S.mv=3; } }
  else if(d.v===1){ const f=fresh(); for(const k of ["money","xp","delivered","ontime","km","earned","scores","sound"]) if(d[k]!=null) f[k]=d[k]; f.couriers[0].up=Object.assign(f.couriers[0].up,d.up||{}); f.couriers[0].fuel=d.fuel??1; f.couriers[0].del=d.delivered||0; S=f; } }
try{ loadState(JSON.parse(localStorage.getItem(SAVE_KEY)||localStorage.getItem("fatih-ekspres-v1")||"null")); }catch(e){}
function save(force){ if(G.noSave) return; for(const c of G.cs) c.s.node=c.node; S.last=Date.now(); try{ localStorage.setItem(SAVE_KEY,JSON.stringify(S)); }catch(e){} cloudSave(force); }
/* kalıcı kayıt: tarayıcı belleği silinse de ilerleme sayfanın kendi deposunda durur, kişiye özeldir */
let CLOUD=null,cloudBusy=false,cloudAt=0,cloudOk=0;
async function cloudInit(){ try{ if(!window.claude||!window.claude.use) return; const [db,user]=await Promise.all([window.claude.use("db"),window.claude.use("user")]); if(!db||!user) return; const id=await user.id(); if(id) CLOUD=db.doc("data/users/"+id+"/save"); }catch(e){} }
async function cloudLoad(){ if(!CLOUD) return null; try{ const snap=await CLOUD.get(); if(snap&&snap.exists){ const d=snap.data(); return d&&d.json?JSON.parse(d.json):null; } }catch(e){} return null; }
function cloudSave(force){ if(!CLOUD||cloudBusy) return; const now=Date.now(); if(now-cloudAt<(force?3000:25000)) return; cloudBusy=true; cloudAt=now;
  CLOUD.set({json:JSON.stringify(S),at:now}).then(()=>{cloudOk=now;},()=>{}).finally(()=>{cloudBusy=false;}); }
const wait=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
const G={offers:[],cs:[],sel:null,fol:0,rush:false,rain:false,rainUntil:0,nextRain:R(150,240),nextSpawn:1.5,nextF:R(35,50),oid:1,cong:null,ctNext:{},tab:"map",bizF:"all",upFor:-1,down:false,dirty:false,rateAcc:0,rateT:0,rv:[],own:null,biz:null,cd:{},sky:-1,zsel:null,card:null,nextCard:R(55,80),discount:0,rhome:null,shT:0,zinit:false,thread:null,shown:{},beatAt:4,ft:"cs",scrollB:false,hacer:-1,bld:null};
const lvlNeed=l=>Math.round(90*Math.pow(l,1.45));
function level(){ let l=1,x=S.xp; while(x>=lvlNeed(l)){x-=lvlNeed(l);l++;} return {l,x,need:lvlNeed(l)}; }
const motorM=c=>(c.s.vt==="motor"?UP.motor.lv[c.s.up.motor].m:VT[c.s.vt].spd*FUP.motor.lv[c.s.up.motor].m)*c.s.spd*(c.s.dmg?.85:1)*(c.buff&&S.t<c.buff.until?c.buff.m:1)*(c.s.run&&c.s.run.ov&&!c.s.run.off?Math.pow(.85,c.s.run.ov):1), bagCap=c=>UP.bag.lv[c.s.up.bag].m, rangeM=c=>UP.tank.lv[c.s.up.tank].m*1000*c.s.care;
const rating=()=>S.scores.length?S.scores.reduce((a,b)=>a+b,0)/S.scores.length:0;
const clockMin=()=>(11*60+20+S.t+(S.clkOff||0))%1440;   // clkOff: saat kaydırma (gün sayacını etkilemez)
const isRush=m=>(m>=720&&m<840)||(m>=1110&&m<1260);
const maxCt=()=>Math.min(10,1+level().l);
const ctCount=()=>Object.keys(S.contracts).length;
const inShop=c=>!!(c.s.job&&Date.now()<c.s.job.until);

