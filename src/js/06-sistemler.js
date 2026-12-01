/* ================= işletme kademeleri ================= */
const hash=(i,s)=>{ let x=Math.imul(i+1,374761393)+Math.imul(s,668265263); x=Math.imul(x^(x>>>13),1274126177); return ((x^(x>>>16))>>>0)/4294967296; };
const TIER=[null,{t:"Esnaf",k:3,rep:0,lvl:1},{t:"Tanınmış",k:4,rep:4.3,lvl:3,trial:4},{t:"Gözde",k:6,rep:4.6,lvl:5,trial:6,tender:1}];
function buildBiz(){ G.biz=D.pois.map((p,i)=>{ const h=hash(i,1),tier=h<.5?1:h<.84?2:3,u=hash(i,2),v=hash(i,3);
  const iv=tier===1?34+u*10:tier===2?24+u*8:16+u*6, tk=tier===1?1+v*.15:tier===2?1.25+v*.2:1.6+v*.3, perMin=60/iv, avg=(KIND[p.k].base+32)*tk*1.2;
  return {tier,iv,tk,pat:.8+hash(i,4)*.4,perMin,avg,price:Math.round(perMin*avg*TIER[tier].k/50)*50}; });
  let hb=-1,hd=1e18; D.pois.forEach((p,i)=>{ if(p.k!=="yemek") return; const d=dist(p.n,G.depot); if(d<hd){hd=d;hb=i;} }); G.hacer=hb; D.pois[hb].nm="Hacer'in Yeri"; Object.assign(G.biz[hb],{tier:1,iv:30,tk:1.1,pat:1.2,perMin:2,price:0}); }
function initRct(){ S.rct={}; RIV.forEach((r,ri)=>{ const l=D.pois.map((p,i)=>i).filter(i=>G.biz[i].tier>=2&&!(i in S.rct)&&!S.contracts[i]).sort((a,b)=>dll(LL(D.pois[a].n),r.home)-dll(LL(D.pois[b].n),r.home)); l.slice(0,5).forEach(i=>S.rct[i]=ri); }); }
const dll=(a,b)=>Math.hypot((a[0]-b[0])*MPERLON,(a[1]-b[1])*MPERLAT);
function bizReq(pi){ const b=G.biz[pi],T=TIER[b.tier]; if(!S.seen[D.pois[pi].m]) return "Keşfet"; if(ctCount()>=maxCt()) return "Hak dolu"; if(level().l<T.lvl) return "Seviye "+T.lvl;
  if(T.rep&&(S.scores.length<5||rating()<T.rep)) return "Puan "+T.rep.toFixed(1).replace(".",","); if(G.cd[pi]&&S.t<G.cd[pi]) return Math.ceil(G.cd[pi]-S.t)+" sn"; return null; }
function sign(pi){ if(S.contracts[pi]) return; const why=bizReq(pi); if(why){ toast(why==="Keşfet"?"Bu firma keşfetmediğin bir mahallede. Oraya bir teslimat yapınca açılır.":why==="Hak dolu"?"Sözleşme hakkın doldu. Seviye atlayınca yenisi açılır.":`Bu firma için şart: <b>${why}</b>`,"bad"); SFX.bad(); return; }
  const b=G.biz[pi]; if(TIER[b.tier].tender||pi in S.rct){ openDlg("tender",pi); return; }
  if(S.money<b.price){ toast(`₺${fmt(b.price-S.money)} daha gerekiyor.`,"bad"); SFX.bad(); return; } S.money-=b.price; startCt(pi,b.price); }
function startCt(pi,paid){ const T=TIER[G.biz[pi].tier]; S.contracts[pi]={sat:65,n:0,paid,trial:T.trial?{need:T.trial,ok:0}:null}; delete S.rct[pi]; G.ctNext[pi]=S.t+R(3,8); SFX.win();
  toast(T.trial?`<b>${D.pois[pi].nm}</b> deneme süresi başladı · ${T.trial} siparişi hatasız teslim et`:`<b>${D.pois[pi].nm}</b> ile anlaşıldı · düzenli sipariş, ücret +%20`,"good"); refreshPoi(); ui(); save(1); }
function bidOdds(pi,k){ const p=D.pois[pi],sh=shareOf(p.m)[0]; let o=[.28,.52,.8][k]+(sh-.3)*.5+(rating()-4.5)*.3-(pi in S.rct?.18:0); return Math.max(.05,Math.min(.95,o)); }
function bid(pi,k){ const b=G.biz[pi],cost=Math.round(b.price*[.8,1,1.3][k]/50)*50; if(S.money<cost){ toast(`₺${fmt(cost-S.money)} daha gerekiyor.`,"bad"); SFX.bad(); return; }
  closeDlg(); if(Math.random()<bidOdds(pi,k)){ S.money-=cost; emit("tender"); startCt(pi,cost); toast(`İhale senin · <b>${D.pois[pi].nm}</b>`,"gold"); }
  else { S.money=Math.max(0,S.money-100); G.cd[pi]=S.t+90; const r=pi in S.rct?S.rct[pi]:Math.floor(Math.random()*2); S.rct[pi]=r; toast(`İhaleyi <b>${RIV[r].n}</b> aldı. Dosya masrafı ₺100.`,"bad"); SFX.bad(); refreshPoi(); ui(); } }
function failTrial(pi,why){ const ct=S.contracts[pi]; if(!ct) return; const back=Math.round((ct.paid||0)/2); S.money+=back; delete S.contracts[pi]; delete G.ctNext[pi]; G.cd[pi]=S.t+120;
  toast(`<b>${D.pois[pi].nm}</b> denemeyi bitirdi (${why}). ₺${fmt(back)} iade edildi.`,"bad"); SFX.bad(); refreshPoi(); }
function cancelCt(pi){ delete S.contracts[pi]; delete G.ctNext[pi]; refreshPoi(); ui(); }
function satAdj(pi,d){ const ct=S.contracts[pi]; if(!ct) return; const b=ct.sat; ct.sat=Math.max(0,Math.min(100,ct.sat+(d<0?d*(2-G.biz[pi].pat):d)));
  if(b<90&&ct.sat>=90){ toast(`<b>${D.pois[pi].nm}</b> altın müşteri oldu · ücret +%35`,"gold"); SFX.win(); }
  if(ct.sat<25){ delete S.contracts[pi]; delete G.ctNext[pi]; S.rct[pi]=Math.floor(Math.random()*2); toast(`<b>${D.pois[pi].nm}</b> sözleşmeyi feshetti, ${RIV[S.rct[pi]].n} ile anlaştı.`,"bad"); SFX.bad(); refreshPoi(); } }

/* ================= pazar payı ve rakipler ================= */
function initShare(){ S.share=D.mah.map(m=>[0].concat(RIV.map(r=>Math.max(.5,7-dll(m.c,r.home)/1000*3.2)))); }
function shareOf(m){ const s=S.share[m],t=s[0]+s[1]+s[2]; return t>0?s.map(x=>x/t):[0,0,0]; }
function ownerOf(m){ const s=S.share[m],t=s[0]+s[1]+s[2]; if(t<3) return -1; for(let i=0;i<3;i++) if(s[i]/t>.45&&s[i]>=1.5) return i; return -1; }
function addShare(m,who,p){ if(m>=0&&S.share[m]) S.share[m][who]+=p; }
const myOwn=()=>G.own.filter(o=>o===0).length;
function totalShare(){ const t=[0,0,0]; for(const s of S.share){ const x=s[0]+s[1]+s[2]; if(x>0) for(let i=0;i<3;i++) t[i]+=s[i]/x; } const z=t[0]+t[1]+t[2]||1; return t.map(x=>x/z); }
function mahFC(){ return fc(D.mah.map((m,i)=>({type:"Feature",properties:{t:(i*37%10)/10,o:G.own?G.own[i]:-1,s:S.seen?S.seen[i]:1},geometry:{type:"MultiPolygon",coordinates:m.p}}))); }
function tickShare(first){ if(!first) for(const s of S.share) for(let i=0;i<3;i++) s[i]*=.992;
  const now=S.share.map((_,i)=>ownerOf(i)); let ch=false;
  if(G.own) now.forEach((o,i)=>{ const b=G.own[i]; if(o===b) return; ch=true; if(first) return;
    if(o===0){ if(b===1) emit("hal"); toast(`<b>${D.mah[i].nm}</b> artık senin mahallen · buradaki ücretler +%10`,"gold"); SFX.win(); dEmit("own"); } else if(b===0){ toast(`<b>${D.mah[i].nm}</b> elinden çıktı${o>0?" · "+RIV[o-1].n+" aldı":""}`,"bad"); } });
  G.own=now; if((ch||first)&&map&&map.getSource("mah")) map.getSource("mah").setData(mahFC()); }
function mkRivals(){ const out=[]; RIV.forEach((r,ri)=>{ const n=rivalCount(ri); for(let k=0;k<n;k++){ const a=pick(G.rhome[ri]); out.push({r:ri,node:a[0],lon:LON[a[0]],lat:LAT[a[0]],b:R(0,360),path:null,job:null,wait:R(0,4)}); } }); return out; }
function rivalGo(v,node){ const r=route(v.node,node); if(!r||r.nodes.length<2){ return false; } v.path={pts:r.nodes.map(LL),seg:r.edges.map(k=>eLen[k]),ed:r.edges,nodes:r.nodes,i:0,off:0}; return true; }
function rivalThink(v){
  const calm=v.r===0&&(S.st.fl.peace||S.st.fl.truce>S.t);
  const pool=calm?[]:G.offers.filter(o=>o.state==="offer"&&!o.firsat&&!o.story&&!o.ct&&!o.rv&&o!==G.sel&&S.t-o.born>(o.hot?5:8)&&dist(v.node,o.pn)<2200);
  if(pool.length&&Math.random()<.65){ pool.sort((a,b)=>dist(v.node,a.pn)-dist(v.node,b.pn)); const o=pool[0]; if(rivalGo(v,o.pn)){ o.rv=v; if(o.pm){ const el=o.pm.getElement(); el.classList.add("rvl"); el.style.setProperty("--rc",RIV[v.r].col); } v.job={o,ph:0}; return; } }
  const mine=Object.keys(S.rct).filter(k=>S.rct[k]===v.r); let pn; const zs=ZONES.filter(z=>z.on);
  if(zs.length&&Math.random()<.3) pn=pick(pick(zs).nodes)[0]; else if(mine.length&&Math.random()<.6) pn=D.pois[pick(mine)].n; else pn=pick(G.rhome[v.r])[0];
  let d=null; for(let t=0;t<12&&!d;t++){ const a=pick(Math.random()<.7?G.rhome[v.r]:D.addr); const x=dist(a[0],pn); if(x>250&&x<1500) d=a; } if(!d) d=pick(G.rhome[v.r]);
  if(rivalGo(v,pn)) v.job={ph:0,dn:d[0],dm:d[2]}; else v.wait=2;
}
function moveRival(v,dt){
  if(v.wait>0){ v.wait-=dt; return; } const p=v.path; if(!p){ rivalThink(v); return; }
  let step=edgeSpeed(p.ed[Math.min(p.i,p.ed.length-1)])*TIME_SCALE*.95*(G.rain?.86:1)*dt;
  while(step>0&&p.i<p.seg.length){ const left=p.seg[p.i]-p.off; if(step<left){ p.off+=step;step=0; } else { step-=left;p.i++;p.off=0; v.node=p.nodes[p.i]; } }
  if(p.i<p.seg.length){ const a=p.pts[p.i],b=p.pts[p.i+1],f=p.off/p.seg[p.i]; v.lon=a[0]+(b[0]-a[0])*f; v.lat=a[1]+(b[1]-a[1])*f; const br=Math.atan2((b[0]-a[0])*MPERLON,(b[1]-a[1])*MPERLAT)*180/Math.PI,d=((br-v.b+540)%360)-180; v.b+=d*Math.min(1,dt*9); return; }
  v.lon=LON[v.node]; v.lat=LAT[v.node]; v.path=null; v.wait=2; const j=v.job; if(!j) return;
  if(j.ph===0){ if(j.o){ const o=j.o; if(o.state!=="offer"||!G.offers.includes(o)){ v.job=null; return; }
      if(G.sel===o) deselect(); removeMarker(o,"pm"); removeMarker(o,"dm"); G.offers=G.offers.filter(x=>x!==o); S.lost=(S.lost||0)+1; floater(LL(o.pn),RIV[v.r].n,"siparişi kaptı",RIV[v.r].col); if(G.tab==="map") SFX.steal(); j.dn=o.dn; j.dm=o.mh; j.o=null; ui(); }
    j.ph=1; if(!rivalGo(v,j.dn)){ addShare(j.dm,1+v.r,.8); v.job=null; } }
  else { addShare(j.dm,1+v.r,.9); v.job=null; }
}

/* ================= gece ve gündüz ================= */
const sm=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
const sunF=()=>{ const h=clockMin()/60; return Math.min(sm(5.4,7.6,h),1-sm(17.8,20.6,h)); };
const warmF=()=>{ const h=clockMin()/60,g=(c,w)=>Math.exp(-((h-c)*(h-c))/(2*w*w)); return Math.max(g(6.5,.75),g(19.1,.9)); };
function mix(a,b,t){ const p=x=>[parseInt(x.slice(1,3),16),parseInt(x.slice(3,5),16),parseInt(x.slice(5,7),16)],A=p(a),B=p(b); return "#"+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,"0")).join(""); }
function phase(){ const h=clockMin()/60;
  if(h>=6&&h<11) return {n:"Sabah",d:"market ve pastane işleri yoğun",w:{market:3,tatli:2,eczane:1,yemek:.5},rate:.9,pay:1};
  if(h>=11&&h<15) return {n:"Öğle servisi",d:"yemek siparişleri yoğun",w:{yemek:4,tatli:1,market:1,eczane:1},rate:1.15,pay:1};
  if(h>=15&&h<18) return {n:"İkindi",d:"tatlı ve market işleri",w:{tatli:2.5,market:2,eczane:1.5,yemek:1},rate:.9,pay:1};
  if(h>=18&&h<22) return {n:"Akşam servisi",d:"yemek ve tatlı yoğun",w:{yemek:4,tatli:2,market:1,eczane:1},rate:1.2,pay:1};
  return {n:"Gece",d:"az sipariş, nöbetçi eczaneler, gece tarifesi ×1,4",w:{eczane:3,yemek:1.5,tatli:.3,market:.3},rate:.5,pay:1.4}; }
function applySky(force){ if(!map) return; const d=sunF(); if(!force&&Math.abs(d-G.sky)<.012) return; G.sky=d;
  const c=(n,dy)=>mix(n,dy,d), P=(l,p,v)=>map.setPaintProperty(l,p,v), n=1-d;
  P("sea","background-color",c("#06131d","#a8d2e4")); P("oth","fill-color",c("#0b1722","#d9d5ca"));
  P("mah","fill-color",["interpolate",["linear"],["get","t"],0,c("#0f1c2c","#f1ecdf"),1,c("#132438","#e7e0d1")]);
  P("own","fill-opacity",.17+d*.1); P("shore","line-opacity",.16*n+.05); P("edge","line-color",c("#3d6f86","#7da7b6")); P("mahline","line-color",c("#5f7ea3","#9a917e"));
  P("r5","line-color",c("#263950","#ffffff")); P("r3","line-color",c("#3a5273","#ffffff")); P("r2","line-color",c("#8f6a3a","#fbe3a0")); P("r1","line-color",c("#d69640","#f6cc63")); P("r0","line-color",c("#ffc66e","#eeb445"));
  P("rg","line-opacity",.2*n); if(map.getLayer("hw0")){ P("hw0","line-color",c("#ffc66e","#eeb445")); P("hw1","line-color",c("#c98a3a","#f6cc63")); P("hw2","line-color",c("#7a5c34","#fbe3a0")); }
  const halo=c("#0a1420","#ffffff"); for(const [l,a,b] of [["rl1","#fff0d2","#5c4a1f"],["rl2","#8ea4c2","#6b7280"],["poil","#b9c7da","#4b5563"],["mahL","#6f86a8","#8a8068"],["lm","#ffe2ae","#7a4b12"],["me","#eaf0f7","#17202b"]]){ P(l,"text-color",c(a,b)); P(l,"text-halo-color",halo); }
  P("wt","text-color",c("#2f6f86","#4f8fa8")); P("othL","text-color",["match",["get","st"],2,c("#2fd6c3","#0c8f86"),1,c("#ffd166","#a3730d"),c("#4d6079","#9a968a")]); P("poi","circle-stroke-color",["case",["==",["get","ct"],1],"#2fd6c3",["==",["get","ct"],2],"#8a7fa8",halo]);
  skyExtra(d);
  $("vig").style.opacity=.25+.75*n; const w=warmF(); $("tint").style.opacity=(w*.55).toFixed(3);
  $("skyI").innerHTML=d>.5?'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>':'<path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z"/>';
}

/* ================= sıcak bölgeler ================= */
const ZONES=[
 {id:"kc",n:"Kapalıçarşı",c:[28.968,41.0107],r:420,h:[10,18],kinds:["market","tatli"],m:1.5,shops:["Lokumcusu","Baharatçısı","Kuruyemişçisi","Çaycısı"]},
 {id:"em",n:"Eminönü",c:[28.9712,41.0168],r:400,h:[7,11],kinds:["market","tatli"],m:1.4,shops:["Simitçisi","Kahvecisi","Şekercisi"]},
 {id:"sa",n:"Sultanahmet",c:[28.976,41.0062],r:480,h:[18,23],kinds:["yemek","tatli"],m:1.6,shops:["Teras Lokantası","Kebapçısı","Tatlıcısı"]},
 {id:"cp",n:"Cerrahpaşa",c:[28.9392,41.0042],r:450,h:[22,6],kinds:["eczane"],m:1.7,shops:["Nöbetçi Eczanesi","Gece Eczanesi"]},
 {id:"fc",n:"Fatih Çarşısı",c:[28.9498,41.0186],r:400,h:[12,15],kinds:["yemek"],m:1.4,shops:["Büryancısı","Pidecisi","Lokantası"]},
 {id:"ba",n:"Balat",c:[28.9488,41.0293],r:380,h:[15,19],kinds:["tatli","yemek"],m:1.5,shops:["Kahvecisi","Pastanesi","Balıkçısı"]}];
const ZMAP={}; ZONES.forEach(z=>ZMAP[z.id]=z);
const today=(off=0)=>{ const d=new Date(Date.now()-off*864e5); return d.getFullYear()+"-"+(d.getMonth()+1)+"-"+d.getDate(); };
function initZones(){ const ds=today().split("-").reduce((a,b)=>a*31+ +b,7); G.dayZone=ZONES[ds%ZONES.length];
  for(const z of ZONES){ z.node=nearestNode(z.c[0],z.c[1]); let r=z.r; do{ z.nodes=D.addr.filter(a=>dll(LL(a[0]),z.c)<r); r+=120; }while(z.nodes.length<6); z.on=false; z.next=0; } }
const zmult=z=>z.m+(z===G.dayZone?.5:0);
const zHours=z=>`${String(z.h[0]).padStart(2,"0")}:00–${String(z.h[1]).padStart(2,"0")}:00`;
function zoneOn(z){ const h=clockMin()/60,[a,b]=z.h; return (a<b?h>=a&&h<b:h>=a||h<b)||(z===G.dayZone&&h>=7&&h<23); }
function ring(c,r){ const out=[]; for(let i=0;i<=48;i++){ const a=i/48*Math.PI*2; out.push([c[0]+Math.cos(a)*r/MPERLON,c[1]+Math.sin(a)*r/MPERLAT]); } return out; }
function tickZones(){ let ch=false;
  for(const z of ZONES){ const on=zoneOn(z); if(on!==z.on){ z.on=on; ch=true;
      if(on){ const el=document.createElement("button"); el.className="zn"+(z===G.dayZone?" day":""); el.innerHTML=`${ic("bolt","f")}<b>${z.n}</b><span>×${zmult(z).toFixed(1).replace(".",",")}</span>`; el.addEventListener("click",e=>{ e.stopPropagation(); selectZone(z); });
        z.mk=new maplibregl.Marker({element:el,anchor:"bottom",offset:[0,-6]}).setLngLat(z.c).addTo(map); z.next=S.t+R(2,6); if(G.zinit) toast(`<b>${z.n}</b> hareketlendi · ücretler ×${zmult(z).toFixed(1).replace(".",",")}`,"gold"); }
      else { if(z.mk){ z.mk.remove(); z.mk=null; } if(G.zsel===z) G.zsel=null; for(const c of G.cs) if(c.s.post===z.id){ c.s.post=null; c.stops=c.stops.filter(s=>s.type!=="post"); if(!c.dwell) replan(c); } } }
    if(z.on&&S.t>z.next){ if(G.offers.filter(o=>o.hot===z.id&&o.state==="offer").length<2) spawnOffer({zone:z}); z.next=S.t+R(9,14)/(1+.2*(G.cs.length-1)); } }
  if(ch||!G.zinit){ G.zinit=true; map.getSource("zones").setData(fc(ZONES.filter(z=>z.on).map(z=>({type:"Feature",properties:{},geometry:{type:"Polygon",coordinates:[ring(z.c,z.r)]}})))); ui(); }
  for(const c of G.cs){ const z=c.s.post&&ZMAP[c.s.post]; if(z&&!c.stops.length&&!inShop(c)&&!c.dwell&&dist(c.node,z.node)>260){ c.stops=[{type:"post",node:z.node}]; replan(c); } }
}
function selectZone(z){ if(G.sel) deselect(true); G.zsel=z; G.follow=false; $("fFollow").classList.remove("on"); ui(); map.easeTo({center:z.c,zoom:15.2,duration:600}); }
function setPost(i,z){ const c=G.cs[i]; if(c.s.post===z.id){ c.s.post=null; c.stops=c.stops.filter(s=>s.type!=="post"); if(!c.dwell) replan(c); } else { c.s.post=z.id; emit("post"); toast(`<b>${c.s.name}</b> ${z.n} bölgesine yerleşiyor.`,"good"); } ui(); }
function zoneHtml(z){ return `<div class="sec offer"><div class="top"><button class="back" data-a="zback" aria-label="Geri">${ic("back")}</button><div class="ttl"><div class="k" style="color:var(--gold)">${ic("bolt","f")}${z===G.dayZone?"Günün bölgesi":"Sıcak bölge"}</div><div class="h">${z.n}</div></div><div class="pay">×${zmult(z).toFixed(1).replace(".",",")}</div></div>
  <p class="hint" style="margin:8px 0 4px">${zHours(z)} arası açık · ${z.kinds.map(k=>KIND[k].t.toLocaleLowerCase("tr-TR")).join(", ")}. Buraya yerleşen kurye bölgenin işlerini önce alır ve uzaklaşmaz.</p>`
  +G.cs.map((c,i)=>c.s.vt!=="motor"||c.s.dr<0?"":`<div class="li">${ava(i,c)}<span class="n"><b>${c.s.name}</b><small>${statusTx(c)}</small></span><button class="btn xs ${c.s.post===z.id?"":"gold"}" data-post="${i}">${c.s.post===z.id?"Geri çek":"Yerleştir"}</button></div>`).join("")+`</div>`; }

/* ================= karar kartları ================= */
function shopFor(c,secs){ c.s.job={key:null,until:Date.now()+secs*1000,total:secs}; }
const moving=()=>G.cs.filter(c=>c.stops.length&&!inShop(c));
const CARDS=[
 {ok:()=>moving().length,make(){ const c=pick(moving()); return {t:"Kaza",x:`${c.s.name} ıslak zeminde kaydı. Kendisi iyi ama motorun ön takımı hasarlı.`,ch:[
   c.s.ins>0?{t:"Kaskoya yazdır",s:`Ücretsiz · 20 sn atölye · kalan hak ${c.s.ins-1}`,run(){ c.s.ins--; shopFor(c,20); }}:{t:"Kasko yok",s:"Filo sekmesinden kasko alabilirsin",dis:1},
   {t:"Sanayide tamir ettir",s:"₺400 · 35 sn atölye",cost:400,run(){ S.money-=400; shopFor(c,35); }},
   {t:"Böyle devam etsin",s:"Motor hasarlı kalır, hız −%15",run(){ c.s.dmg=1; }}]}; }},
 {ok:()=>moving().length,make(){ const c=pick(moving()); return {t:"Polis çevirmesi",x:`${c.s.name} çevirmeye denk geldi. Evraklar tamam ama kuyruk uzun.`,ch:[
   {t:"Sırasını beklesin",s:"12 sn kaybeder",run(){ c.hold=S.t+12; }},
   {t:"Ara sokağa kırsın",s:"%60 kurtulur · %40 ₺350 ceza ve puan kaybı",run(){ if(Math.random()<.6) toast(`${c.s.name} ara sokaktan sıyrıldı.`,"good"); else { S.money=Math.max(0,S.money-350); S.scores.push(2); c.hold=S.t+8; toast(`${c.s.name} yakalandı · <b>−₺350</b>`,"bad"); SFX.bad(); } }}]}; }},
 {ok:()=>G.cs.some(c=>c.s.cut>0&&c.s.del>=6),make(){ const c=pick(G.cs.filter(c=>c.s.cut>0&&c.s.del>=6)),r=pick(RIV); return {t:"Zam isteği",x:`${c.s.name}, ${r.n} tarafından aranmış. Primini %${Math.round(c.s.cut*100)}'den %${Math.round(c.s.cut*100)+4}'e çıkarmanı istiyor.`,ch:[
   {t:"Primi artır",s:"Her teslimattan %4 daha fazla alır",run(){ c.s.cut=+(c.s.cut+.04).toFixed(2); }},
   {t:"İkramiye ver",s:"₺400 · 2 dakika daha hızlı çalışır",cost:400,run(){ S.money-=400; c.buff={m:1.08,until:S.t+120}; }},
   {t:"Reddet",s:"%40 ihtimalle küser, 3 dakika ağır çalışır",run(){ if(Math.random()<.4){ c.buff={m:.8,until:S.t+180}; toast(`${c.s.name} küstü.`,"bad"); } }}]}; }},
 {ok:()=>S.share.some(s=>s[0]>1.5),make(){ const ms=S.share.map((s,i)=>i).filter(i=>S.share[i][0]>1.5),m=pick(ms),ri=S.share[m][1]>=S.share[m][2]?0:1; return {t:"Fiyat kırma",x:`${RIV[ri].n}, ${D.mah[m].nm} mahallesinde teslimat ücretini düşürdü. Müşterilerin bakıyor.`,ch:[
   {t:"El ilanı dağıt",s:"₺300 · bu mahallede payın artar",cost:300,run(){ S.money-=300; addShare(m,0,3); }},
   {t:"Sen de fiyat kır",s:"90 sn boyunca bütün ücretler −%15",run(){ G.discount=S.t+90; addShare(m,0,1); }},
   {t:"Görmezden gel",s:"Rakip bu mahallede pay kazanır",run(){ addShare(m,1+ri,3); }}]}; }},
 {ok:()=>G.cs.some(c=>c.s.del-(c.s.mnt||0)>=14&&!inShop(c)),make(){ const c=pick(G.cs.filter(c=>c.s.del-(c.s.mnt||0)>=14&&!inShop(c))); return {t:"Bakım zamanı",x:`${c.s.name}'in motoru çok yol yaptı. Zincir ses veriyor, balatalar incelmiş.`,ch:[
   {t:"Bakıma sok",s:"₺250 · 25 sn atölye",cost:250,run(){ S.money-=250; c.s.mnt=c.s.del; c.s.risk=0; shopFor(c,25); }},
   {t:"Ertele",s:"Yolda kalma riski doğar",run(){ c.s.mnt=c.s.del-6; c.s.risk=1; }}]}; }},
 {ok:()=>G.cs.some(c=>c.s.risk&&c.stops.length&&!inShop(c)),make(){ const c=pick(G.cs.filter(c=>c.s.risk&&c.stops.length&&!inShop(c))); c.s.risk=0; return {t:"Yolda kaldı",x:`Ertelediğin bakım pahalıya patladı: ${c.s.name}'in motoru sokak ortasında durdu.`,ch:[
   c.s.ins>0?{t:"Kasko çekicisi",s:`Ücretsiz · 30 sn · kalan hak ${c.s.ins-1}`,run(){ c.s.ins--; c.s.mnt=c.s.del; shopFor(c,30); }}:{t:"Kasko yok",s:"Filo sekmesinden kasko alabilirsin",dis:1},
   {t:"Çekici çağır",s:"₺600 · 50 sn atölye",run(){ S.money=Math.max(0,S.money-600); c.s.mnt=c.s.del; shopFor(c,50); }}]}; }},
 {ok:()=>S.ontime>=8,make(){ const c=pick(G.cs); return {t:"Teşekkür mesajı",x:`Bir müşteri ${c.s.name} için uzun bir teşekkür yazmış: "Çorba sıcacık geldi."`,ch:[
   {t:"Paylaş",s:"Şirket puanı yükselir",run(){ S.scores.push(5,5,5); }},
   {t:"İkramiye ver",s:"₺150 · 2,5 dakika daha hızlı çalışır",cost:150,run(){ S.money-=150; c.buff={m:1.1,until:S.t+150}; }}]}; }},
 {ok:()=>Object.keys(S.contracts).some(k=>S.contracts[k].sat<55&&!S.contracts[k].trial),make(){ const pi=+pick(Object.keys(S.contracts).filter(k=>S.contracts[k].sat<55&&!S.contracts[k].trial)),r=Math.floor(Math.random()*2); return {t:"Müşteri kaçıyor",x:`${D.pois[pi].nm} gecikmelerden bıkmış, ${RIV[r].n} ile görüşüyor.`,ch:[
   {t:"Özür ziyareti yap",s:"₺200 · memnuniyet +15",cost:200,run(){ S.money-=200; satAdj(pi,15); }},
   {t:"İndirim sözü ver",s:"Memnuniyet +25 · sonraki 6 teslimatta bonus yok",run(){ satAdj(pi,25); if(S.contracts[pi]) S.contracts[pi].nob=6; }},
   {t:"Bırak gitsin",s:"Sözleşme rakibe geçer",run(){ delete S.contracts[pi]; delete G.ctNext[pi]; S.rct[pi]=r; refreshPoi(); }}]}; }}
];
function maybeCard(){ if(G.card){ if(S.t>G.card.until) choose(G.card.ch.length-1); return; }
  if(S.t<G.nextCard||S.car<7||$("veil").classList.contains("on")) return; const ok=CARDS.filter(c=>c.ok()); if(!ok.length) return;
  G.card=pick(ok).make(); G.card.until=S.t+45; SFX.alert(); buzz(30); openDlg("card"); }
function choose(i){ const c=G.card; if(!c) return; let ch=c.ch[i]; if(!ch||ch.dis||(ch.cost&&S.money<ch.cost)){ if(S.t<=c.until){ toast("Bu seçenek için kasada yeterli para yok.","bad"); return; } ch=c.ch[c.ch.length-1]; }
  G.card=null; G.nextCard=S.t+R(75,125); closeDlg(); ch.run(); for(const k of G.cs) if(inShop(k)&&k.path){ /* atölyeye giren kurye olduğu yerde bekler */ } ui(); save(1); }

/* ================= günlük defter ================= */
const DAILY={deliver:{t:"20 teslimat yap",g:20,r:400},earn:{t:"₺2.500 kazan",g:2500,r:400},hot:{t:"Sıcak bölgelerden 6 iş teslim et",g:6,r:500},firsat:{t:"2 fırsat siparişi yakala",g:2,r:450},ontime:{t:"15 siparişi zamanında teslim et",g:15,r:400},own:{t:"Bir mahalleyi ele geçir",g:1,r:600},
  dag:{t:"3 panelvan turu bitir",g:3,r:700,need:()=>cntVt("panelvan")+cntVt("kamyonet")>0},sefer:{t:"2 şehir dışı sefer tamamla",g:2,r:1500,need:()=>cntVt("kamyonet")+cntVt("kamyon")+cntVt("tir")>0}};
function rollDay(){ const t=today(); if(S.day&&S.day.d===t&&S.day.g.every(g=>DAILY[g.k])) return; if(S.day&&S.day.d===t) S.day.d=null;   // bilinmeyen hedef türü varsa günü yeniden kur S.streak=(S.day&&S.day.d===today(1))?(S.streak||0)+1:1;
  const ks=Object.keys(DAILY).filter(k=>!DAILY[k].need||DAILY[k].need()),seed=t.split("-").reduce((a,b)=>a*31+ +b,3),g=[]; let i=0; while(g.length<3){ const k=ks[Math.floor(hash(seed,i++)*ks.length)]; if(!g.some(x=>x.k===k)) g.push({k,p:0,c:0}); }
  S.day={d:t,g,b:0}; if(S.streak>=7) S.star=1; }
function dEmit(k,n=1){ if(!S.day) return; for(const g of S.day.g) if(g.k===k&&DAILY[k]&&g.p<DAILY[k].g) g.p=Math.min(DAILY[k].g,g.p+n); }
const dayReady=()=>S.day&&(S.day.g.some(g=>DAILY[g.k]&&!g.c&&g.p>=DAILY[g.k].g)||(!S.day.b&&S.day.g.every(g=>g.c)));
function claimDay(i){ const d=S.day; if(i==="b"){ if(d.b||!d.g.every(g=>g.c)) return; d.b=1; const r=250*Math.min(7,S.streak||1); S.money+=r; toast(`Günlük hedefler tamam · seri ${S.streak} gün · <b>+₺${fmt(r)}</b>`,"gold"); }
  else { const g=d.g[i]; if(!g||g.c||g.p<DAILY[g.k].g) return; g.c=1; S.money+=DAILY[g.k].r; toast(`Günlük hedef · <b>+₺${DAILY[g.k].r}</b>`,"gold"); } bump(); payday(i==="b"?250*Math.min(7,S.streak||1):DAILY[d.g[i].k].r); ui(); save(1); }

/* ================= sayfalar: işletmeler, şirket ================= */
const tierB=t=>`<span class="tb t${t}">${TIER[t].t}</span>`;
function pageBiz(){ const ids=Object.keys(S.contracts).map(Number); let h=`<h2>İşletmeler</h2><p class="sub">İyi firma sık sipariş verir ve çok öder, ama şartı ağırdır: puan, deneme süresi, bazen ihale. Geciktirirsen memnuniyet düşer; %25'in altında rakibe gider.</p>
  <span class="lbl sect">Sözleşmelerin · ${ids.length}/${maxCt()}</span>`;
  if(!ids.length) h+=`<p class="hint">Henüz anlaşman yok. Mahalle esnafıyla başla, puanın yükselince büyüklere geç.</p>`;
  for(const pi of ids){ const p=D.pois[pi],c=S.contracts[pi],b=G.biz[pi]; h+=`<div class="li k-${p.k}"><span class="d">${ic(p.k)}</span><span class="n"><b>${p.nm} ${tierB(b.tier)}</b><small>${c.trial?`Deneme ${c.trial.ok}/${c.trial.need} · hata yaparsan biter`:`${D.mah[p.m].nm} · ${c.n} teslimat${c.sat>=90?" · altın müşteri":""}`}</small>${bar(c.sat/100,c.sat>=90?"gd":c.sat<45?"low":"cy")}</span><span class="num ${c.sat<45?"late":c.sat>=90?"gold":""}">%${Math.round(c.sat)}</span><button class="btn xs ghost" data-cancel="${pi}" aria-label="Sözleşmeyi bitir">${ic("x")}</button></div>`; }
  h+=`<span class="lbl sect">Firmalar</span><div class="tgs">${[["all","Hepsi"]].concat(Object.keys(KIND).map(k=>[k,KIND[k].t])).map(([k,t])=>`<button class="tg${G.bizF===k?" on":""}" data-bf="${k}">${t}</button>`).join("")}</div>`;
  const list=D.pois.map((p,i)=>i).filter(i=>!S.contracts[i]&&(G.bizF==="all"||D.pois[i].k===G.bizF)).sort((a,b)=>(bizReq(a)?1:0)-(bizReq(b)?1:0)||G.biz[b].tier-G.biz[a].tier||dist(D.pois[a].n,G.depot)-dist(D.pois[b].n,G.depot)).slice(0,20);   // önce şartını karşıladıkların
  for(const pi of list){ const p=D.pois[pi],b=G.biz[pi],T=TIER[b.tier],why=bizReq(pi),riv=pi in S.rct?RIV[S.rct[pi]]:null,ten=T.tender||riv;
    h+=`<div class="li k-${p.k}"><span class="d">${ic(p.k)}</span><span class="n"><b>${S.seen[p.m]?p.nm:"Bilinmeyen firma"} ${tierB(b.tier)}</b><small>Dakikada ${b.perMin.toFixed(1).replace(".",",")} sipariş · ücret ×${b.tk.toFixed(2).replace(".",",")}</small><small>${!S.seen[p.m]?"Keşfedilmemiş mahalle":riv?`<span style="color:${riv.col}">${riv.n} ile çalışıyor</span>`:D.mah[p.m].nm}${T.trial?` · ${T.trial} siparişlik deneme`:""}${T.rep?` · puan ${T.rep.toFixed(1).replace(".",",")}+`:" · şartsız"}</small></span>
      <button class="btn xs ${why?"ghost":S.money>=b.price*(ten?.8:1)?"gold":"ghost"}" data-sign="${pi}">${why?ic("lock")+why:ten?"İhale":"₺"+fmt(b.price)}</button></div>`; }
  return h; }
function pageCo(){ const lv=level(),ts=totalShare(),d=S.day;
  let h=`<h2>Adrese Teslim A.Ş.</h2><p class="sub">Seviye ${lv.l} · sonraki seviyeye ${lv.need-lv.x} puan</p>${bar(lv.x/lv.need,"cy big")}
  <span class="lbl sect">Günlük hedefler · seri ${S.streak||1} gün</span>`;
  d.g.forEach((g,i)=>{ const D_=DAILY[g.k]; if(!D_) return; const ok=g.p>=D_.g; h+=`<div class="li${g.c?" dim":""}"><span class="d" style="color:var(--gold)">${g.c?ic("check"):i+1}</span><span class="n"><b>${D_.t}</b>${bar(g.p/D_.g,"gd")}</span><span class="num mut">${fmt(g.p)}/${fmt(D_.g)}</span>${g.c?"":`<button class="btn xs ${ok?"gold":"ghost"}" data-dclaim="${i}" ${ok?"":"disabled"}>₺${D_.r}</button>`}</div>`; });
  const all=d.g.every(g=>g.c); h+=`<div class="li${d.b?" dim":""}"><span class="d" style="color:var(--gold)">${ic("star","f")}</span><span class="n"><b>Üçünü de bitir</b><small>Seri ödülü her gün büyür, 7. günde usta kurye adayı gelir</small></span>${d.b?"":`<button class="btn xs ${all?"gold":"ghost"}" data-dclaim="b" ${all?"":"disabled"}>₺${fmt(250*Math.min(7,S.streak||1))}</button>`}</div>
  <span class="lbl sect">Pazar · ${myOwn()}/${D.mah.length} mahalle senin</span><div class="shb"><i style="width:${ts[0]*100}%;background:var(--cini)"></i><i style="width:${ts[1]*100}%;background:${RIV[0].col}"></i><i style="width:${ts[2]*100}%;background:${RIV[1].col}"></i></div>
  <div class="lg"><span><i style="background:var(--cini)"></i>Sen %${Math.round(ts[0]*100)}</span><span><i style="background:${RIV[0].col}"></i>${RIV[0].n} %${Math.round(ts[1]*100)} · ${G.own.filter(o=>o===1).length} mah.</span><span><i style="background:${RIV[1].col}"></i>${RIV[1].n} %${Math.round(ts[2]*100)} · ${G.own.filter(o=>o===2).length} mah.</span></div>
  <p class="hint">Bir mahallede teslimatların %45'ini geçince orası senin rengine boyanır ve ücretler %10 artar. Pay, teslimat yapmadıkça yavaşça erir.</p>`;
  h=h.replace('<span class="lbl sect">Günlük',careerHtml()+'<span class="lbl sect">Günlük');
  h+=`<span class="lbl sect">Hesaplar</span><div class="grid4"><div class="fact"><span class="lbl">Net kazanç</span><span class="num">₺${fmt(S.earned)}</span></div><div class="fact"><span class="lbl">Prim gideri</span><span class="num">₺${fmt(S.paidCut)}</span></div><div class="fact"><span class="lbl">Yakıt gideri</span><span class="num">₺${fmt(S.paidFuel)}</span></div><div class="fact"><span class="lbl">Zamanında</span><span class="num">${S.delivered?Math.round(S.ontime/S.delivered*100):0}%</span></div></div>
  <div class="blk rowb"><div><span class="lbl">Kayıt</span><p class="hint">${CLOUD?(cloudOk?"Hesabına kaydediliyor · son kayıt "+new Date(cloudOk).toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}):"Hesabına bağlandı, ilk kayıt birazdan"):"Yalnızca bu cihazda saklanıyor"}</p></div></div>
  <div class="blk rowb"><div><span class="lbl">3B binalar</span><p class="hint">Telefon ısınır ya da takılırsa kapat.</p></div><button class="sw${S.gfx===0?"":" on"}" data-a="gfx" aria-label="3B binalar"><i></i></button></div>
  <div class="blk rowb"><div><span class="lbl">Ses</span><p class="hint">Ses gelmiyorsa telefonun sessiz anahtarına ve ses düzeyine bak, sonra testi çalıştır.</p></div><button class="btn xs ghost" data-a="sndtest">Ses testi</button><button class="sw${S.sound?" on":""}" data-a="sound" aria-label="Ses"><i></i></button></div>
  <div class="blk rowb"><div><span class="lbl">Araç sesleri</span><p class="hint">Yakınlaşınca şehir trafiği, akşam 18:00'de ezan, göreve gönderince araç sesi, yanaşan kamyonda geri vites bipi. Para ₺1.000'i geçince kasa çalar.</p></div><button class="sw${S.vsnd===0?"":" on"}" data-a="vsnd" aria-label="Araç sesleri"><i></i></button></div>
  <div class="road"><b>Yol haritası.</b> Sırada: Gebze aktarma deposu · şube ve müdür · İstanbul'un öbür ilçeleri · 3B garaj. İşletme ve rakip adları örnektir; sokaklar ve mahalleler gerçektir. © OpenStreetMap katkıda bulunanlar.</div>
  <button class="btn xs ghost wide" data-a="reset">Baştan başla</button>`; return h; }
