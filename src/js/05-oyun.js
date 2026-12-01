/* ================= kuryeler ================= */
function nearestNode(lon,lat){ let b=0,bd=1e18; for(const q of QUIET){ const i=q[0]; const dx=(LON[i]-lon)*MPERLON,dy=(LAT[i]-lat)*MPERLAT,d=dx*dx+dy*dy; if(d<bd){bd=d;b=i;} } return b; }
function mkRun(s){ const n=s.node>=0&&s.node<N?s.node:G.depot; return {s,node:n,lon:LON[n],lat:LAT[n],b:60,edge:eStart[n],path:null,legs:[],stops:[],dwell:null}; }
const curFrom=c=>(c.path&&c.path.i<c.path.seg.length)?c.path.nodes[c.path.i+1]:c.node;
const realSecs=(r,c)=>r.time/TIME_SCALE/motorM(c);
const inBag=c=>c.stops.filter(s=>s.type==="drop").length;
const carrying=c=>c.stops.filter(s=>s.type==="drop"&&s.o.state==="picked").length;
function legPath(c,r,startPt){ const pts=r.nodes.map(LL); if(startPt) pts.unshift(startPt);
  const seg=[],ed=r.edges.slice(); if(startPt){ const dx=(pts[1][0]-pts[0][0])*MPERLON,dy=(pts[1][1]-pts[0][1])*MPERLAT; seg.push(Math.sqrt(dx*dx+dy*dy)); ed.unshift(c.edge); }
  for(const k of r.edges) seg.push(eLen[k]); return {pts,seg,ed,nodes:startPt?[-1].concat(r.nodes):r.nodes,i:0,off:0,time:r.time}; }
function replan(c){
  c.legs=[]; if(!c.stops.length){ c.path=null; setRoutes(true); return; }
  let from=c.node,startPt=null;
  if(c.path&&c.path.i<c.path.seg.length){ from=c.path.nodes[c.path.i+1]; startPt=[c.lon,c.lat]; }
  c.stops.forEach((st,i)=>{ const r=route(from,st.node)||{nodes:[from,st.node],edges:[eStart[from]],time:60,len:dist(from,st.node)};
    c.legs.push(legPath(c,r,i===0?startPt:null)); from=st.node; });
  c.path=c.legs[0]; setRoutes(true);
}
function remaining(p){ if(!p) return 0; let d=-p.off; for(let i=p.i;i<p.seg.length;i++) d+=p.seg[i]; return Math.max(0,d); }
const line=(coords,props)=>({type:"Feature",properties:props||{},geometry:{type:"LineString",coordinates:coords}});
function setRoutes(all){
  if(!map||!map.getSource("route")) return; const fs=[];
  G.cs.forEach((c,i)=>{ const p=c.path; if(p&&p.i<p.seg.length) fs.push(line([[c.lon,c.lat]].concat(p.pts.slice(p.i+1)),{sel:i===G.cur,col:dcol(drvOf(c.s))})); });
  map.getSource("route").setData(fc(fs));
  if(all){ const c=G.cs[G.cur]; map.getSource("route2").setData(fc(c?c.legs.slice(1).map(l=>line(l.pts)):[])); }
}
function moveCourier(c,dt){
  if(c.away||inShop(c)||(c.hold&&S.t<c.hold)) return;
  if(c.dwell){ c.dwell.t+=dt; if(c.dwell.t>=c.dwell.d){ const st=c.dwell.stop; c.dwell=null; arrive(c,st); } return; }
  const p=c.path; if(!p) return;
  if(p.i>=p.seg.length){ const st=c.stops[0]; if(!st){ c.path=null; return; } c.dwell={t:0,d:dwellFor(c,st),stop:st}; return; }
  const k=p.ed[p.i]; c.edge=k;
  let step=edgeSpeed(k)*TIME_SCALE*motorM(c)*(G.rain?.86:1)*(c.s.fuel<=0?.3:1)*dt, moved=0;
  while(step>0&&p.i<p.seg.length){ const left=p.seg[p.i]-p.off; if(step<left){ p.off+=step;moved+=step;step=0; } else { step-=left;moved+=left;p.i++;p.off=0; if(p.nodes[p.i]>=0) c.node=p.nodes[p.i]; } }
  if(p.i<p.seg.length){ const a=p.pts[p.i],b=p.pts[p.i+1],f=p.off/p.seg[p.i]; c.lon=a[0]+(b[0]-a[0])*f; c.lat=a[1]+(b[1]-a[1])*f;
    const br=Math.atan2((b[0]-a[0])*MPERLON,(b[1]-a[1])*MPERLAT)*180/Math.PI; const d=((br-c.b+540)%360)-180; c.b+=d*Math.min(1,dt*9); }
  else { const e=p.pts[p.pts.length-1]; c.lon=e[0];c.lat=e[1]; }
  S.km+=moved/1000; if(c.s.vt==="motor"&&c.s.fuel>0){ c.s.fuel=Math.max(0,c.s.fuel-moved/rangeM(c)); if(c.s.fuel<=0){ toast(`<b>${c.s.name}</b> yakıtsız kaldı, sürünerek gidiyor.`,"bad");SFX.bad(); } }
}
function arrive(c,st){
  const si=c.stops.indexOf(st); if(si>=0) c.stops.splice(si,1);
  if(st.type==="pickup"){ st.o.state="picked"; removeMarker(st.o,"pm"); if(G.cs[G.cur]===c) SFX.pick(); }
  else if(st.type==="drop") deliver(c,st.o);
  else if(FSTOP.has(st.type)) freightArrive(c,st);
  else if(st.type==="fuel"){ let cost=Math.round((1-c.s.fuel)*FUEL_FULL); if(S.money>=cost) c.s.fuel=1; else { c.s.fuel=Math.min(1,c.s.fuel+S.money/FUEL_FULL); cost=Math.floor(S.money); }
    S.money-=cost; S.paidFuel+=cost; G.rateAcc-=cost; floater([c.lon,c.lat],`−₺${cost}`,"yakıt","#ff9f8f"); if(G.cs[G.cur]===c) SFX.fuel(); }
  replan(c); ui();
}
function goFuel(c,manual){
  if(c.stops.some(s=>s.type==="fuel")||inShop(c)){ if(manual) toast("Zaten istasyon yolunda."); return; }
  if(c.s.fuel>.95){ if(manual) toast("Depo dolu."); return; }
  if(c.dwell){ if(manual) toast("Önce buradaki iş bitsin."); return; }
  let best=null,bt=1e9; const from=curFrom(c); for(const f of D.fuel){ const r=route(from,f.n); if(r&&r.time<bt){bt=r.time;best=f;} }
  if(!best) return; c.stops.unshift({type:"fuel",node:best.n}); replan(c); if(manual){ toast(`<b>${c.s.name}</b> en yakın istasyona gidiyor.`); } ui();
}
function statusTx(c){ if(c.s.run) return freightStatus(c); if(c.s.dr<0) return "Şoför yok"; if(inShop(c)) return "Atölyede"; if(c.s.vt!=="motor") return c.stops.length?"Depoya dönüyor":"Depoda, iş bekliyor"; if(c.hold&&S.t<c.hold) return "Çevirmede bekliyor"; const st=c.stops[0],z=c.s.post&&ZMAP[c.s.post];
  if(!st) return z?z.n+" bölgesinde iş bekliyor":S.disp&&c.s.auto?"Sipariş bekliyor":"Boşta · haritadan iş ver";
  return st.type==="post"?(z?z.n:"Bölge")+" bölgesine gidiyor":st.type==="fuel"?"Yakıt almaya":st.type==="pickup"?"Alıyor: "+st.o.nm:"Teslim: "+st.o.addr; }
/* ================= siparişler ================= */
function spawnOffer(opt={}){
  const busy=new Set(G.offers.map(o=>o.p)),ph=phase(),z=opt.zone; let pi=opt.pi,p;
  if(z){ const a=pick(z.nodes); p={k:pick(z.kinds),nm:z.n+" "+pick(z.shops),n:a[0],s:a[1],m:a[2]}; pi=-1; }
  else { if(pi==null){ let cand=D.pois.map((q,i)=>i).filter(i=>!busy.has(i)&&!S.contracts[i]&&!(i in S.rct)); if(!cand.length) return; const ref=G.cs[0].node;
      if(opt.near){ cand.sort((a,b)=>dist(D.pois[a].n,ref)-dist(D.pois[b].n,ref)); let bl=1e9; for(const i of cand.slice(0,6)){ const r=route(ref,D.pois[i].n); if(r&&r.len>120&&r.len<bl){bl=r.len;pi=i;} } if(pi==null) pi=cand[0]; }
      else { const ks=Object.keys(ph.w); let tot=0; for(const k of ks) tot+=ph.w[k]; let x=Math.random()*tot,kind=ks[0]; for(const k of ks){ x-=ph.w[k]; if(x<=0){kind=k;break;} }   // saate göre tür
        const kc=cand.filter(i=>D.pois[i].k===kind); if(kc.length) cand=kc;
        const near=cand.filter(i=>G.cs.some(c=>dist(D.pois[i].n,c.node)<1900)); pi=(near.length&&Math.random()<.6)?pick(near):pick(cand); } }
    else if(busy.has(pi)) return;
    p=D.pois[pi]; }
  let drop=null,r=null; const mx=opt.firsat?2200:1250;
  for(let t=0;t<40&&!r;t++){ const a=pick(D.addr),d=dist(a[0],p.n); if(d<250||d>mx) continue; const rr=route(p.n,a[0]); if(rr&&rr.len<mx*1.6){ drop=a;r=rr; } }
  if(!r) return;
  const urgent=!opt.firsat&&S.delivered>=2&&Math.random()<.14, bz=pi>=0?G.biz[pi]:null;
  let pay=(KIND[p.k].base+r.len/1000*30)*(bz?bz.tk:1)*ph.pay*(z?zmult(z):1); if(urgent) pay*=1.6; if(opt.firsat) pay*=2.4; pay=Math.round(pay/5)*5;
  const o={id:G.oid++,p:pi,k:p.k,nm:p.nm,pn:p.n,dn:drop[0],mh:drop[2],addr:`${shortName(D.names[drop[1]])} No:${Math.floor(R(1,64))}`,mah:D.mah[drop[2]].nm,pmah:D.mah[p.m].nm,pst:shortName(D.names[p.s]),
    len:r.len,rt:r,pay,urgent,firsat:!!opt.firsat,ct:pi>=0&&!!S.contracts[pi],hot:z?z.id:null,state:"offer",born:S.t,life:opt.firsat?26:R(42,62),pts:r.nodes.map(LL)};
  G.offers.push(o); addOfferMarker(o); if(o.firsat) SFX.alert(); ui();
}
function planCost(c,arr,o){ // toplam yol + mevcut siparişleri geciktirmenin cezası
  let cost=0,prev=curFrom(c),t=S.t; const v=7.6*TIME_SCALE*motorM(c);
  for(const s of arr){ const d=dist(prev,s.node)*1.3; cost+=d; t+=d/v+2.2; prev=s.node; if(s.type==="drop"&&s.o!==o&&s.o.deadline!=null&&t>s.o.deadline-2) cost+=(t-s.o.deadline+2)*400+1500; }
  return cost; }
function planInsert(c,o){
  const P={type:"pickup",node:o.pn,o},Q={type:"drop",node:o.dn,o},stops=c.stops.filter(s=>s.type!=="post"),lock=c.dwell&&stops[0]===c.dwell.stop?1:0; let best=null,bc=1e18;
  for(let i=Math.min(lock,stops.length);i<=stops.length;i++) for(let j=i;j<=stops.length;j++){ const arr=stops.slice(); arr.splice(i,0,P); arr.splice(j+1,0,Q); const k=planCost(c,arr,o); if(k<bc-1){bc=k;best=arr;} }
  return {c,arr:best,delta:bc-planCost(c,stops,null)}; }
function estTo(c,stops,o){ let t=0,prev=curFrom(c); for(const s of stops){ const r=route(prev,s.node); t+=(r?realSecs(r,c):20)+2.2; prev=s.node; if(s.o===o&&s.type==="drop") break; } return t; }
const free=(c,manual,o)=>c.s.vt==="motor"&&c.s.dr>=0&&!inShop(c)&&inBag(c)<bagCap(c)+(o&&o.firsat?1:0)&&(manual||(S.disp&&c.s.auto));   // fırsat siparişi çantaya fazladan sığar
function bestFor(o,manual){ let b=null; for(const c of G.cs){ if(!free(c,manual,o)) continue; const q=planInsert(c,o); if(!b||q.delta<b.delta) b=q; } return b; }
const limitOf=(o,est)=>Math.round(o.story?est*1.6+12:o.urgent||o.firsat?est*1.1+3:est*1.25+5);
function assign(o,q,manual){
  const est=estTo(q.c,q.arr,o)+2; o.state="accepted"; o.c=q.c; o.limit=limitOf(o,est); o.deadline=S.t+o.limit;
  q.c.stops=q.arr; replan(q.c);
  if(G.sel===o){ G.sel=null; map.getSource("preview").setData(fc([])); }
  const el=o.pm.getElement(); el.classList.remove("sel","rvl"); el.classList.add("acc"); el.style.setProperty("--kc",COL[G.cs.indexOf(q.c)%4]); dropMarker(o,false);
  if(manual){ SFX.accept(); dispatchSound("motor"); emit("manual"); } if(o.firsat){ emit("firsat"); dEmit("firsat"); toast(`Fırsat <b>${q.c.s.name}</b>'e verildi · ₺${o.pay}`,"gold"); }
  ui();
}
function dispatch(){
  const R_=S.rules; let best=null,bs=-1e18;
  for(const o of G.offers){ if(o.state!=="offer"||o.firsat||o.story||o===G.sel||S.t-o.born<1.2||!R_.kinds[o.k]) continue;
    for(const c of G.cs){ if(!free(c,false)) continue; const z=c.s.post&&ZMAP[c.s.post];
      if(z&&z.on){ if(dist(o.pn,z.node)>1300) continue; } else if(dist(c.node,o.pn)>R_.radius*1000) continue;
      const q=planInsert(c,o), pay=o.pay*(o.ct?1.5:1)*(o.urgent?1.15:1);
      let sc=R_.mode==="yakin"?-(q.delta-(o.ct?500:0)):R_.mode==="kar"?pay*30-q.delta*.15:pay/(q.delta+500)*1e4;
      if(z&&o.hot===z.id) sc+=1e6;   // bölgeye yerleşen kurye bölgenin işini önce alır
      if(sc>bs){bs=sc;best=[o,q];} } }
  if(best) assign(best[0],best[1],false);
}
function addOfferMarker(o){
  const el=document.createElement("button"); el.className=`pin k-${o.k}${o.urgent?" urg":""}${o.firsat?" frs":""}${o.ct?" ctr":""}${o.hot?" hot":""}${o.story?" sty":""}`; el.setAttribute("aria-label",o.nm);
  el.innerHTML=`<span class="bd"></span><svg class="ring" viewBox="0 0 46 46"><circle cx="23" cy="23" r="21" style="animation-duration:${o.life}s"/></svg>${ic(o.story?"book":o.firsat?"bolt":o.k)}<b class="pay">₺${o.pay}</b>`;
  el.addEventListener("click",e=>{ e.stopPropagation(); if(o.state==="offer") select(o); });
  o.pm=new maplibregl.Marker({element:el,anchor:"center"}).setLngLat(LL(o.pn)).addTo(map);
}
function removeMarker(o,key){ if(o[key]){ o[key].remove(); o[key]=null; } }
function dropMarker(o,pre){ removeMarker(o,"dm"); const el=document.createElement("div"); el.className="drop"+(pre?" pre":""); if(o.c) el.style.setProperty("--dc",COL[G.cs.indexOf(o.c)%4]); el.innerHTML=ic("home");
  o.dm=new maplibregl.Marker({element:el,anchor:"bottom"}).setLngLat(LL(o.dn)).addTo(map); }
function select(o){
  if(G.sel&&G.sel!==o) deselect(true);
  if(G.tab!=="map") setTab("map");
  G.zsel=null; G.sel=o; const q=bestFor(o,true); o.q=q; o.est=q?limitOf(o,estTo(q.c,q.arr,o)+2):null; o.pm.getElement().classList.add("sel"); dropMarker(o,true);
  map.getSource("preview").setData(line(o.pts)); G.follow=false; $("fFollow").classList.remove("on"); ui();
  const b=new maplibregl.LngLatBounds(); o.pts.forEach(p=>b.extend(p)); if(q) b.extend([q.c.lon,q.c.lat]);
  requestAnimationFrame(()=>map.fitBounds(b,{padding:{top:70,bottom:40,left:46,right:56},pitch:25,duration:700,maxZoom:16}));
}
function deselect(silent){ const o=G.sel; if(!o) return; G.sel=null; if(o.pm) o.pm.getElement().classList.remove("sel"); if(o.state==="offer") removeMarker(o,"dm");
  map.getSource("preview").setData(fc([])); if(!silent){ ui(); setFollow(true); } }
function manualAssign(o){ const q=bestFor(o,true); if(!q){ toast("Uygun kurye yok: çantalar dolu ya da araçlar atölyede.","bad"); SFX.bad(); return false; } assign(o,q,true); return true; }
function deliver(c,o){
  const late=S.t-o.deadline, on=late<=0, stars=on?5:late<6?4:late<14?3:2, ct=S.contracts[o.p], mine=G.own&&G.own[o.mh]===0;
  const bonus=ct?(ct.trial||ct.nob>0?1:ct.sat>=90?1.35:1.2):1;
  const pay=Math.round(o.pay*(G.rush?1.25:1)*(G.rain?1.5:1)*bonus*(mine?1.1:1)*(S.t<G.discount?.85:1)*(S.st.fl.sold?.9:1)*(on?1:late<14?.8:.6));
  const tip=on?Math.round(o.pay*R(.08,.22)*c.s.care*(1+.02*Object.keys(S.book).length)*(rating()>=4.6?1.2:1)):0, cut=Math.round(pay*c.s.cut), net=pay+tip-cut;
  S.money+=net; S.earned+=net; S.paidCut+=cut; G.rateAcc+=net; S.delivered++; c.s.del++; if(on) S.ontime++; S.scores.push(stars); if(S.scores.length>30) S.scores.shift();
  const before=level().l; S.xp+=Math.round(12+o.len/1000*6+(on?4:0)+(o.firsat?15:0));
  o.state="done"; removeMarker(o,"dm"); removeMarker(o,"pm"); G.offers=G.offers.filter(x=>x!==o);
  floater(LL(o.dn),`+₺${net}`,on?(tip?`₺${tip} bahşiş`:""):"geç teslim",on?null:"#ff9f8f"); payday(net); bump();
  if(!on) toast(`<b>${c.s.name}</b> geç kaldı · ${o.nm} · ${"★".repeat(stars)}${"☆".repeat(5-stars)}`,"bad");
  addShare(o.mh,0,on?1:.3); afterDeliver(c,o); dEmit("deliver"); dEmit("earn",net); if(on) dEmit("ontime"); if(o.hot) dEmit("hot");
  if(ct){ ct.n++; if(ct.nob>0) ct.nob--;
    if(ct.trial){ if(!on) failTrial(o.p,"geç teslimat"); else if(++ct.trial.ok>=ct.trial.need){ ct.trial=null; emit("trial"); SFX.win(); toast(`<b>${o.nm}</b> denemeyi geçtin · sözleşme kalıcı, ücret +%20`,"gold"); } }
    else satAdj(o.p,on?5:-12); }
  const after=level().l; if(after>before) setTimeout(()=>{ toast(`<b>Seviye ${after}</b> · yeni sözleşme hakkı açıldı`,"gold"); SFX.win(); },700);
}
/* ================= sözleşmeler, işe alım, atölye ================= */
const upsOf=c=>c.s.vt==="motor"?UP:FUP;
const upCost=(c,n)=>n.c<1?Math.round(VT[c.s.vt].price*n.c/50)*50:n.c;
function startUp(ci,key){ const c=G.cs[ci],U=upsOf(c),n=U[key].lv[c.s.up[key]+1]; if(!n||inShop(c)) return; n.c=n.c; const cost=upCost(c,n);
  if(c.s.vt!=="motor"&&(vBusy(c)||c.away)){ toast("Araç işteyken atölyeye giremez.","bad"); return; }
  if(c.s.vt==="motor"&&c.stops.length){ toast(`${c.s.name} önce elindeki işi bitirsin. Otomatiği kapatıp boşalmasını bekle.`,"bad"); return; }
  if(S.money<cost){ toast(`₺${fmt(cost-S.money)} daha gerekiyor.`,"bad"); SFX.bad(); return; }
  S.money-=cost; c.s.job={key,until:Date.now()+n.s*1000,total:n.s}; toast(`<b>${c.s.name}</b> atölyeye girdi · ${clockTx(n.s)}`); ui(); save(1); }
function finishJobs(){ for(const c of G.cs){ const j=c.s.job; if(j&&Date.now()>=j.until){ c.s.job=null; if(j.key){ c.s.up[j.key]++; emit("upgrade"); SFX.win(); toast(`<b>${vName(c)}</b> atölyeden çıktı · ${upsOf(c)[j.key].t}: ${upsOf(c)[j.key].lv[c.s.up[j.key]].d}`,"good"); } else toast(`<b>${c.s.name}</b> yola döndü.`,"good"); ui(); } } }
function emit(ev){ if(S.st) S.st.c[ev]=(S.st.c[ev]||0)+1; }

/* ================= arayüz ================= */
let shownMoney=S.money;
function bump(){ const c=$("cash"); c.classList.remove("bump"); void c.offsetWidth; c.classList.add("bump"); }
function tickMoney(dt){ if(Math.abs(shownMoney-S.money)>.5){ shownMoney+=(S.money-shownMoney)*Math.min(1,dt*7); if(Math.abs(shownMoney-S.money)<1) shownMoney=S.money; $("money").textContent=fmt(shownMoney); } else if($("money").textContent!==fmt(S.money)) $("money").textContent=fmt(S.money); }
const pips=(v,lo,hi)=>{ const n=Math.max(1,Math.min(5,Math.round(1+(v-lo)/(hi-lo)*4))); return `<span class="pp">${"<i class='f'></i>".repeat(n)}${"<i></i>".repeat(5-n)}</span>`; };
const bar=(f,cls="")=>`<span class="mb ${cls}"><i style="width:${Math.round(Math.max(0,Math.min(1,f))*100)}%"></i></span>`;
const ava=(i,c)=>`<span class="av" style="--ac:${COL[i%4]}">${c.s.name[0]}</span>`;
function renderTop(){
  const lv=level(); $("lvNum").textContent=lv.l; $("lvRing").style.strokeDashoffset=75.4*(1-lv.x/lv.need);
  $("rate").textContent=S.scores.length?rating().toFixed(1).replace(".",","):"–";
  const m=clockMin(); $("clock").textContent=String(Math.floor(m/60)).padStart(2,"0")+":"+String(Math.floor(m%60)).padStart(2,"0");
  $("rushI").hidden=!G.rush; $("rainI").hidden=!G.rain;
  const f=G.offers.find(o=>o.firsat&&o.state==="offer"),fb=$("fb");
  if(f){ fb.hidden=false; fb.dataset.id=f.id; $("fbT").textContent=`${f.nm} · ${km(f.len)}`; $("fbP").textContent="₺"+f.pay; $("fbS").textContent=Math.max(0,Math.ceil(f.born+f.life-S.t))+" sn"; } else fb.hidden=true;
  $("page").style.top=fb.hidden?"48px":"106px";
  $("nCo").classList.toggle("has",dayReady()||careerReady());
  const gi=goalInfo(),ge=$("goal"); ge.hidden=G.tab!=="map"||!fb.hidden||!!G.sel||!!G.zsel||!!G.fsel||!!G.dsel; ge.classList.toggle("hot",!!gi.hot); $("goalT").textContent=gi.t; ge.dataset.k=gi.k; ge.dataset.w=gi.w||"";
  $("nFleet").classList.toggle("has",S.couriers.some(v=>v.dr<0)); $("nGal").classList.toggle("has",VORD.some(v=>tierOk(v)&&S.money>=VT[v].price&&(v!=="motor"||cntVt("motor")<2)));
}
function offerHtml(o){ const q=o.q,ci=q?G.cs.indexOf(q.c):-1;
  return `<div class="sec offer k-${o.k}"><div class="top"><button class="back" data-a="back" aria-label="Geri">${ic("back")}</button>
    <div class="ttl"><div class="k"${o.story?' style="color:var(--gold)"':""}>${ic(o.story?"book":o.k)}${o.story?"Özel iş":KIND[o.k].t}${o.firsat?'<span class="tag gold">FIRSAT</span>':o.urgent?'<span class="tag">ACİL</span>':""}${o.ct?'<span class="tag ct">ANLAŞMALI</span>':""}</div><div class="h">${o.nm}</div></div><div class="pay">₺${o.pay}</div></div>
    <div class="leg"><span class="dot"></span><div>${o.pst} <small style="display:inline">· ${o.pmah}</small></div><span class="dot b"></span><div>${o.addr} <small style="display:inline">· ${o.mah}</small></div></div>
    <div class="facts"><div class="fact"><span class="lbl">Yol</span><span class="num">${km(o.len)}</span></div><div class="fact"><span class="lbl">Süre sınırı</span><span class="num">${o.est?o.est+" dk":"–"}</span></div><div class="fact"><span class="lbl">Teklif biter</span><span class="num">${Math.max(0,Math.ceil(o.born+o.life-S.t))} sn</span></div></div>
    <button class="btn" data-a="assign" ${q?"":"disabled"}>${q?`${ava(ci,q.c)} ${q.c.s.name}'e ver`:"Uygun kurye yok"}</button></div>`; }
function renderDock(){
  const d=$("dock"); if(G.sel){ morph(d,offerHtml(G.sel)); return; } if(G.zsel){ morph(d,zoneHtml(G.zsel)); return; } if(G.fsel){ morph(d,jobHtml(G.fsel)); return; } if(G.dsel){ morph(d,distHtml(G.dsel)); return; }
  const c=G.cs[G.cur],st=c&&c.stops[0]; let h="";
  h+=boardHtml();
  if(c){ const dl=st&&st.o&&st.o.deadline!=null?st.o.deadline-S.t:null;
    h+=`<div class="nowl"><span class="tx"><b>${vName(c)}</b> · ${statusTx(c)}</span>${st&&!c.dwell&&!c.away?`<span class="num">${remaining(c.path)>=1000?km(remaining(c.path)):Math.round(remaining(c.path)/10)*10+" m"}</span>`:""}${dl!=null?`<span class="num ${dl<0?"late":""}">${dl<0?dk(dl)+" gecikti":dk(dl)+" kaldı"}</span>`:""}</div>`; }
  h+=`<div class="chipsr" id="chipsr">`+G.cs.map(vehChip).join("")+`<button class="cc add" data-tab="gal">${ic("plus")}<span class="ct"><b>Araç</b><small>galeri</small></span></button></div>`;
  morph(d,h);
}
function pageOps(){ const r=S.rules,ph=phase(); const open=G.offers.filter(o=>o.state==="offer"),act=G.offers.filter(o=>o.state==="accepted"||o.state==="picked");
  let h=`<h2>Operasyon</h2><p class="sub">Kuralı sen koy, siparişleri kuryeler kendi alsın.</p>
  <div class="blk rowb" style="border:1px solid var(--line)"><div><span class="lbl" style="color:var(--sodium)">Şu an · ${ph.n}</span><p class="hint">${ph.d[0].toLocaleUpperCase("tr-TR")+ph.d.slice(1)}.${S.t<G.discount?" Fiyat kırma sürüyor: ücretler −%15.":""}</p></div></div>
  <div class="blk"><span class="lbl">Sipariş kuralı</span><div class="seg">${Object.keys(MODES).map(k=>`<button class="${r.mode===k?"on":""}" data-mode="${k}">${MODES[k].t}</button>`).join("")}</div><p class="hint">${MODES[r.mode].d}</p></div>
  <div class="blk"><span class="lbl">Alınacak türler</span><div class="tgs">${Object.keys(KIND).map(k=>`<button class="tg k-${k}${r.kinds[k]?" on":""}" data-kind="${k}">${ic(k)}${KIND[k].t}</button>`).join("")}</div></div>
  <div class="blk rowb"><div><span class="lbl">Alım yarıçapı</span><p class="hint">Kurye bundan uzaktaki işi almaz.</p></div><div class="step"><button data-rad="-0.5" aria-label="Azalt">${ic("minus")}</button><span class="num">${r.radius.toFixed(1).replace(".",",")} km</span><button data-rad="0.5" aria-label="Artır">${ic("plus")}</button></div></div>
  <div class="blk rowb"><div><span class="lbl">Otomatik yakıt</span><p class="hint">Depo %22'nin altına inince istasyona uğrar.</p></div><button class="sw${r.autoFuel?" on":""}" data-a="autofuel" aria-label="Otomatik yakıt"><i></i></button></div>
  <div class="grid4"><div class="fact"><span class="lbl">Teslimat</span><span class="num">${S.delivered}</span></div><div class="fact"><span class="lbl">Kaçan</span><span class="num ${S.missed>S.delivered*.4?"late":""}">${S.missed}</span></div><div class="fact"><span class="lbl">Rakibe giden</span><span class="num">${S.lost||0}</span></div><div class="fact"><span class="lbl">Net / dk</span><span class="num">₺${fmt(S.rate*60)}</span></div></div>
  <span class="lbl sect">Bekleyen siparişler · ${open.length}</span>`;
  if(!open.length) h+=`<p class="hint">Şu an bekleyen sipariş yok.</p>`;
  for(const o of open) h+=`<div class="li k-${o.k}"><span class="d">${ic(o.firsat?"bolt":o.k)}</span><span class="n"><b>${o.nm}</b><small>${km(o.len)} · ${o.mah}${o.ct?" · anlaşmalı":""}${o.hot?" · sıcak bölge":""}${o.rv?" · rakip yolda":""}${!r.kinds[o.k]?" · tür kapalı":""}</small></span><span class="num gold">₺${o.pay}</span><span class="num mut">${Math.max(0,Math.ceil(o.born+o.life-S.t))} sn</span><button class="btn xs" data-give="${o.id}">Ver</button></div>`;
  h+=`<span class="lbl sect">Yoldaki siparişler · ${act.length}</span>`;
  for(const o of act){ const dl=o.deadline-S.t,ci=G.cs.indexOf(o.c); h+=`<div class="li k-${o.k}">${ava(ci,o.c)}<span class="n"><b>${o.nm}</b><small>${o.state==="picked"?"teslimatta":"alınacak"} · ${o.addr}</small></span><span class="num gold">₺${o.pay}</span><span class="num ${dl<0?"late":""}">${dl<0?"+":""}${dk(dl)}</span></div>`; }
  return h; }
function upRows(i,c){ let h=`<div class="ups">`; const j=inShop(c)?c.s.job:null;
  const U=upsOf(c); for(const k in U){ const u=U[k],l=c.s.up[k],n=u.lv[l+1]; const run=j&&j.key===k; if(n) n.cc=upCost(c,n);
    h+=`<div class="upr"><span class="d">${ic(u.ic)}</span><span class="n"><b>${u.t}</b><small>${u.lv[l].d}${n?` → ${n.d}`:" · en üst"}</small>${run?bar(1-(j.until-Date.now())/(j.total*1000),"cy"):""}</span>${run?`<span class="num">${clockTx((j.until-Date.now())/1000)}</span>`:n?`<button class="btn xs ${S.money>=n.cc&&!j?"gold":"ghost"}" data-up="${i}:${k}" ${j?"disabled":""}>₺${fmt(n.cc)} · ${clockTx(n.s)}</button>`:`<span class="lbl">Tamam</span>`}</div>`; }
  return h+`</div>`; }
const PAGES={gal:pageGal,fleet:pageFleetAll,biz:pageKont,co:pageCo};
/* yeniden çizim: sayfa her saniye baştan yazılmaz, yalnızca değişen düğümler güncellenir.
   Böylece parmağın altındaki düğme yer değiştirmez, kaydırma yeri kaybolmaz. */
function morph(el,html){ const t=document.createElement("template"); t.innerHTML=html; patchKids(el,t.content); }
function patchKids(a,b){ const bn=Array.from(b.childNodes); for(let i=0;i<bn.length;i++){ const o=a.childNodes[i]; if(!o) a.appendChild(bn[i]); else patchNode(o,bn[i]); } while(a.childNodes.length>bn.length) a.removeChild(a.lastChild); }
function patchNode(o,n){ if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName){ o.replaceWith(n); return; }
  if(o.nodeType===3||o.nodeType===8){ if(o.nodeValue!==n.nodeValue) o.nodeValue=n.nodeValue; return; }
  for(const at of Array.from(o.attributes)) if(!n.hasAttribute(at.name)) o.removeAttribute(at.name);
  for(const at of Array.from(n.attributes)) if(o.getAttribute(at.name)!==at.value) o.setAttribute(at.name,at.value);
  if(o.tagName==="BUTTON"||o.tagName==="INPUT") o.disabled=n.hasAttribute("disabled");
  patchKids(o,n); }
function ui(){ if(!map) return; if(G.down&&performance.now()-G.downAt<1200){ G.dirty=true; return; } G.down=false;   // basılı kalma en fazla 1,2 sn sürer; parmak kalkış haberi kaybolsa da ekran donmaz G.dirty=false; renderTop();
  if(G.tab==="map") renderDock(); else { morph($("pin"),PAGES[G.tab]()); if(G.scrollB&&G.tab==="tel"){ G.scrollB=false; const p=$("page"); p.scrollTop=p.scrollHeight; } } layout(); }
function setTab(t){ if(G.tab===t&&t!=="map") return; if(t!=="map"&&G.sel) deselect(true); if(t!=="map"&&G.fsel){ G.fsel=null; if(G.jm){ G.jm.forEach(m=>m.remove()); G.jm=null; } map.getSource("preview").setData(fc([])); } G.tab=t; document.querySelectorAll("#nav button").forEach(b=>b.classList.toggle("on",b.dataset.tab===t));
  $("page").hidden=t==="map"; $("dock").hidden=t!=="map"; $("fFollow").hidden=t!=="map"; if(t!=="map"){ $("page").scrollTop=0; const p=$("pin"); p.classList.remove("in"); void p.offsetWidth; p.classList.add("in"); if(t==="tel"&&G.thread){ S.st.un[G.thread]=0; G.scrollB=true; } } G.down=false; ui(); }
let padH=-1;
function layout(){ const nav=$("nav").offsetHeight,h=(G.tab==="map"?$("dock").offsetHeight:0)+nav; $("dock").style.bottom=nav+"px"; $("fFollow").style.bottom=(h+12)+"px"; $("toasts").style.bottom=(h+12)+"px";
  if(map&&G.tab==="map"&&Math.abs(h-padH)>24&&map.loaded()&&!G.touch&&!G.down){ padH=h; map.setPadding({top:92,bottom:h,left:0,right:0}); } }
function toast(html,cls=""){ const t=document.createElement("div"); t.className="toast "+cls; t.innerHTML=html; const box=$("toasts"); box.appendChild(t); while(box.children.length>3) box.firstChild.remove(); setTimeout(()=>t.remove(),3100); }
function floater(ll,txt,sub,col){ if(!map||G.tab!=="map") return; const el=document.createElement("div"); el.className="flt"; if(col) el.style.color=col; el.innerHTML=txt+(sub?`<small>${sub}</small>`:""); const m=new maplibregl.Marker({element:el,anchor:"bottom"}).setLngLat(ll).addTo(map); setTimeout(()=>m.remove(),1700); }
function setFollow(v){ G.follow=v; $("fFollow").classList.toggle("on",v); const c=G.cs[G.cur]; if(v&&map&&c) map.easeTo({center:[c.lon,c.lat],zoom:c.away?Math.min(map.getZoom()<11?11.5:map.getZoom(),13):Math.max(map.getZoom(),15.6),pitch:c.away?35:56,padding:{top:92,bottom:Math.max(padH,0),left:0,right:0},duration:650}); }
function watch(i){ G.cur=i; setTab("map"); setRoutes(true); setFollow(true); ui(); }
function refreshPoi(){ if(map&&map.getSource("poi")) map.getSource("poi").setData(poiFC()); }
function openDlg(kind,data){ let h="";
  if(kind==="card"){ const c=G.card; h=`<div class="hd"><div><span class="lbl" style="color:var(--gold)">Karar bekliyor</span><h2>${c.t}</h2><p>${c.x}</p></div></div><div class="chs">`+c.ch.map((x,i)=>`<button data-ch="${i}" ${x.dis||(x.cost&&S.money<x.cost)?"disabled":""}><b>${x.t}</b><small>${x.s}</small></button>`).join("")+`</div><p class="hint">45 saniye içinde seçmezsen son seçenek uygulanır. Oyun bu sırada akmaya devam eder.</p>`; }
  else if(kind==="tender"){ const pi=data,b=G.biz[pi],p=D.pois[pi],T=TIER[b.tier],riv=pi in S.rct?RIV[S.rct[pi]]:null;
    h=`<div class="hd"><div><span class="lbl" style="color:var(--gold)">İhale</span><h2>${p.nm}</h2><p>${riv?`${riv.n} şu an bu firmayla çalışıyor; elinden almak zor.`:"İki rakip de masada."} Kazanırsan ${T.trial||4} siparişlik deneme başlar. Kaybedersen dosya masrafı ₺100 yanar. ${D.mah[p.m].nm} mahallesindeki payın ve şirket puanın şansını artırır.</p></div><button class="x" data-a="close" aria-label="Kapat">${ic("x")}</button></div><div class="chs">`
      +["Düşük teklif","Dengeli teklif","Yüksek teklif"].map((t,k)=>{ const cost=Math.round(b.price*[.8,1,1.3][k]/50)*50; return `<button data-bid="${pi}:${k}" ${S.money<cost?"disabled":""}><b>${t} · ₺${fmt(cost)}</b><small>Kazanma şansı %${Math.round(bidOdds(pi,k)*100)}</small></button>`; }).join("")+`</div>`; }
  else
  if(kind==="away") h=`<div class="hd"><div><h2>Sen yokken</h2><p>${data.t} boyunca kuryeler çalışmaya devam etti.</p></div></div><div class="grid4" style="grid-template-columns:1fr 1fr"><div class="fact"><span class="lbl">Kasaya giren</span><span class="num gold" style="font-size:30px">₺${fmt(data.gain)}</span></div><div class="fact"><span class="lbl">Teslimat</span><span class="num" style="font-size:30px">${data.n}</span></div></div><p class="hint">Uzaktayken kuryeler ağır çalışır ve en fazla 3 saatlik kazanç birikir.</p><button class="btn" data-a="close">Kasaya ekle</button>`;
  else if(kind==="done") h=`<div class="hd"><div><h2>Fatih artık senin</h2><p>Bütün görevler tamam. Filon, sözleşmelerin ve sermayen hazır; sırada tüm İstanbul ve sanayi hattı var.</p></div></div><button class="btn" data-a="close">Devam et</button>`;
  else if(kind==="reset") h=`<div class="hd"><div><h2>Baştan başla</h2><p>Kasa, filo, sözleşmeler ve görevler sıfırlanır. Geri alınamaz.</p></div></div><div style="display:flex;gap:10px"><button class="btn ghost" data-a="close">Vazgeç</button><button class="btn" data-a="doreset" style="background:var(--alarm);color:#fff;box-shadow:none">Sıfırla</button></div>`;
  $("dlg").innerHTML=h; $("veil").classList.add("on"); }
function closeDlg(){ $("veil").classList.remove("on"); }

/* ================= olaylar: trafik, yağmur ================= */
function setRush(on){ G.rush=on; if(on){ G.cong=new Uint8Array(D.ways.length); const seed=Math.floor(S.t/300); const fs=[];
    D.ways.forEach((w,i)=>{ if(w[0]<=2&&((i*2654435761+seed*97)>>>0)%100<26){ G.cong[i]=1; fs.push(line(w[4].map(LL))); } });
    map.getSource("traffic").setData(fc(fs)); toast("<b>Yoğun saat.</b> Ana caddeler tıkalı, ücretler ×1,25","gold"); }
  else { map.getSource("traffic").setData(fc([])); toast("Trafik açıldı."); }
  for(const c of G.cs) if(c.stops.length&&!c.dwell) replan(c); ui(); }
const rc=$("rain"),rx=rc.getContext("2d"); let drops=[];
function setRain(on){ G.rain=on; rc.classList.toggle("on",on); if(on){ rc.width=innerWidth;rc.height=innerHeight; drops=Array.from({length:70},()=>({x:Math.random()*rc.width,y:Math.random()*rc.height,l:R(10,22),v:R(600,900)})); toast("<b>Yağmur.</b> Yol kaygan, ücretler ×1,5","gold"); } ui(); }
function drawRain(dt){ if(!G.rain) return; rx.clearRect(0,0,rc.width,rc.height); rx.strokeStyle="rgba(170,210,255,.34)"; rx.lineWidth=1.1; rx.beginPath();
  for(const d of drops){ d.y+=d.v*dt; d.x-=d.v*dt*.18; if(d.y>rc.height){ d.y=-20; d.x=Math.random()*(rc.width+80); } rx.moveTo(d.x,d.y); rx.lineTo(d.x-d.l*.18,d.y+d.l); } rx.stroke(); }

/* ================= ana döngü ================= */
let last=0,acc1=0,accR=0,accS=0,accU=0,dashT=0,dashI=-1;
const DASH=[[0,4,3],[.5,4,2.5],[1,4,2],[1.5,4,1.5],[2,4,1],[2.5,4,.5],[3,4,0],[0,.5,3,3.5],[0,1,3,3],[0,1.5,3,2.5],[0,2,3,2],[0,2.5,3,1.5],[0,3,3,1],[0,3.5,3,.5]];
function frame(ts){ requestAnimationFrame(frame);   // önce bir sonraki kareyi iste: bu karede hata olsa bile oyun durmaz
  try{ frameBody(ts); }catch(e){ if(!G.errAt||performance.now()-G.errAt>5000){ G.errAt=performance.now(); console.error(e); } } }
function frameBody(ts){
  const dt=Math.min(.1,(ts-last)/1000||0); last=ts; S.t+=dt;
  for(const c of G.cs) moveCourier(c,dt);
  for(const v of G.rv) moveRival(v,dt);
  if(G.tab==="map"){
    G.meT=(G.meT||0)+dt; if(G.meT>=.04){ G.meT=0; for(const c of G.cs) if(c.away) placeAway(c); map.getSource("me").setData(fc(G.cs.filter(c=>!c.away||c.hp).map(c=>{ const i=G.cs.indexOf(c); return {type:"Feature",properties:{b:c.b,img:c.s.vt==="motor"?"moto"+(i%4):"v_"+c.s.vt,n:c.s.name,sel:i===G.cur,shop:inShop(c),sz:c.s.vt==="motor"?1:1.25},geometry:{type:"Point",coordinates:[c.lon,c.lat]}}; }).concat(G.rv.map(v=>({type:"Feature",properties:{b:v.b,img:"rv"+v.r,n:"",sel:false,shop:false,sz:.8,rc:RIV[v.r].col},geometry:{type:"Point",coordinates:[v.lon,v.lat]}}))))); }
    const c=G.cs[G.cur]; if(G.follow&&c&&!map.isEasing()&&!G.touch) map.jumpTo({center:[c.lon,c.lat]});
    accR+=dt; if(accR>.07){ accR=0; setRoutes(); }
    dashT+=dt*22; const di=Math.floor(dashT)%DASH.length; if(di!==dashI){ dashI=di; map.setPaintProperty("rtd","line-dasharray",DASH[di]); }
    drawRain(dt);
  }
  tickMoney(dt);
  try{ vehSound(dt); }catch(e){}
  acc1+=dt; if(acc1>.33){ acc1=0; second(); }
  accU+=dt; if(accU>1){ accU=0; ui(); }
  accS+=dt; if(accS>6){ accS=0; save(); }
}
function second(){
  for(const o of G.offers.slice()){ if(o.state==="offer"&&S.t>o.born+o.life){ if(G.sel===o) deselect(); removeMarker(o,"pm"); removeMarker(o,"dm"); G.offers=G.offers.filter(x=>x!==o); S.missed++;
      if(o.ct){ const ct=S.contracts[o.p]; if(ct&&ct.trial) failTrial(o.p,"kaçan sipariş"); else satAdj(o.p,-10); } } }
  const ph=phase(), open=G.offers.filter(o=>o.state==="offer"&&!o.ct&&!o.hot&&!o.story).length, max=(G.rush?6:4)+Math.min(3,G.cs.length-1);
  if(S.t>G.nextSpawn){ if(open<max) spawnOffer({near:S.delivered===0&&open===0}); G.nextSpawn=S.t+(G.rush?R(3,6):R(6,10))*(open<2?.5:1)/(1+.25*(G.cs.length-1))/ph.rate; }
  for(const pi in S.contracts){ if(!(pi in G.ctNext)) G.ctNext[pi]=S.t+R(4,14); if(S.t>G.ctNext[pi]){ spawnOffer({pi:+pi}); G.ctNext[pi]=S.t+G.biz[pi].iv*R(.85,1.15)*(G.rush?.7:1)/Math.max(.6,ph.rate); } }
  if(S.t>G.nextF){ if(S.delivered>=2&&!G.offers.some(o=>o.firsat)) spawnOffer({firsat:true}); G.nextF=S.t+R(45,75); }
  for(const f of [tickZones,dispatch,finishJobs,maybeCard,freightTick,rollDay,distTick,tripsTick,kTick]) try{ f(); }catch(e){ console.error(f.name,e); }   // bir sistem hata verirse diğerleri çalışmaya devam eder
  if(S.rules.autoFuel) for(const c of G.cs) if(c.s.vt==="motor"&&c.s.dr>=0&&c.s.fuel<.22) goFuel(c,false);
  const r=isRush(clockMin()); if(r!==G.rush) setRush(r);
  if(!G.rain&&S.t>G.nextRain){ G.rainUntil=S.t+R(70,110); setRain(true); } else if(G.rain&&S.t>G.rainUntil){ setRain(false); G.nextRain=S.t+R(240,400); }
  G.shT+=.33; if(G.shT>=5){ G.shT=0; tickShare(); const want=rivalCount(0)+rivalCount(1); if(G.rv.length!==want){ const more=G.rv.length<want; syncRivals(); if(more) toast("Rakipler sahaya yeni kurye sürdü.","bad"); } }
  applySky();
  G.rateT+=.33; if(G.rateT>=10){ const r10=G.rateAcc/G.rateT; S.rate=S.rate?S.rate*.7+r10*.3:r10; if(S.rate<0) S.rate=0; G.rateAcc=0; G.rateT=0; }
  renderTop();
}
/* ================= başlat ================= */
function calcAway(){ const gone=(Date.now()-(S.last||Date.now()))/1000; S.last=Date.now();
  if(gone<120||!(S.rate>0)||!S.disp||!S.couriers.some(c=>c.auto&&c.vt==="motor"&&c.dr>=0)) return null; const secs=Math.min(gone,3*3600),gain=Math.round(S.rate*secs*.06); if(gain<20) return null;
  const n=Math.max(1,Math.round(gain/85)); S.money+=gain; S.earned+=gain; S.delivered+=n; S.ontime+=n; S.xp+=n*8;
  return {gain,n,t:gone>=3600?Math.floor(gone/3600)+" saat "+Math.floor(gone%3600/60)+" dakika":Math.floor(gone/60)+" dakika"}; }
function start(hot){
  if(hot&&hot.v) loadState(hot);
  Promise.all([fetch("fatih.json").then(r=>{ if(!r.ok) throw new Error(r.status); return r.json(); }),fetch("istanbul.json").then(r=>r.ok?r.json():null).catch(()=>null),fetch("anayol.json").then(r=>r.ok?r.json():null).catch(()=>null)]).then(async ([d,il,hw])=>{
    D=d; IL=il; buildGraph(); if(hw) try{ buildHW(hw); }catch(e){ console.error(e); HN=0; }
    $("bootTx").textContent="Kayıt yükleniyor…"; await wait(cloudInit(),6000); const cs=await wait(cloudLoad(),6000);
    if(cs&&(cs.v===2||cs.v===3)&&((S.delivered===0&&S.couriers.length===1&&S.t<5)||(cs.last||0)>(S.last||0))) loadState(cs);
    try{ await Promise.race([Promise.all([document.fonts.load('600 14px "Barlow Condensed"'),document.fonts.load('700 14px "Barlow Condensed"'),document.fonts.load('500 14px "Barlow Condensed"')]),new Promise(r=>setTimeout(r,2500))]); }catch(e){}
    G.depot=nearestNode(DEPOT[0],DEPOT[1]); for(const k of Object.keys(S.contracts)) if(!D.pois[k]) delete S.contracts[k];
    buildBiz(); initStory(); initFreight(); if(S.dep==null) S.dep=Math.max(0,...S.couriers.map(v=>depFor(v.vt)));   // eski kayıt: sahip olduğu araçların deposu kurulmuş sayılır
    if(!S.dist) S.dist=(S.dep||0)>=1?Object.fromEntries(["bayrampasa","eyupsultan","zeytinburnu","beyoglu","sisli","besiktas"].map(id=>[id,1])):{};   // eski kayıt: rampalı depo vardıysa ilçeler açıktı
    if(S.stock==null) S.stock=0;
    if(S.clkFix!==1){ S.clkFix=1; S.clkOff=((15*60+16)-(11*60+20+S.t)%1440+1440)%1440; }   // tek seferlik: oyuncunun isteğiyle saat 15:16
    { const ids=Object.keys(S.contracts||{}); if(ids.length){ const back=ids.reduce((a,k)=>a+((S.contracts[k]&&S.contracts[k].paid)||0),0); S.money+=back; S.contracts={}; G.ctRefund=back; } }   // eski esnaf sözleşmeleri kalktı: ödenen bedel iade
    try{ if(S.car<0||S.cv!==4){ S.car=0; while(S.car<CAREER.length-1&&CAREER[S.car].ok()) S.car++; S.cv=4; } }catch(e){ console.error(e); S.car=Math.max(0,S.car|0); } if(!S.rct) initRct(); delete S.rct[G.hacer]; if(!S.share||S.share.length!==D.mah.length) initShare(); G.rhome=RIV.map(r=>D.addr.filter(a=>dll(LL(a[0]),r.home)<1500));
    initZones(); try{ rollDay(); }catch(e){ console.error(e); S.day=null; rollDay(); } G.own=S.share.map((_,i)=>ownerOf(i)); initSeen();
    $("bootTx").textContent="Şehir kuruluyor…"; await new Promise(r=>setTimeout(r,30)); try{ const L=lmGeo(); LMX=L.ex; G.lmk=L.fc; }catch(e){ console.error(e); LMX=[]; G.lmk=fc([]); } G.bld=genBuildings();
    G.cs=S.couriers.map(mkRun); G.cur=0; G.follow=true; const c0=G.cs[0], b=D.bbox;
    let away=null,back={n:0,sum:0,list:[]}; try{ away=calcAway(); }catch(e){ console.error(e); } try{ back=resumeRuns(); }catch(e){ console.error(e); for(const c of G.cs){ c.s.run=null; c.away=false; } }
    shownMoney=S.money;
    map=new maplibregl.Map({container:"map",style:makeStyle(),center:[c0.lon,c0.lat],zoom:15.9,pitch:56,bearing:-18,minZoom:IL?9.2:12.2,maxZoom:18,maxPitch:60,
      maxBounds:IL?[[27.9,40.72],[29.98,41.62]]:[[b[0]-.01,b[1]-.008],[b[2]+.01,b[3]+.008]],attributionControl:false,localIdeographFontFamily:'"Barlow Condensed","Arial Narrow",sans-serif',fadeDuration:150});
    map.keyboard.disable();
    map.on("load",()=>{
      COL.forEach((col,i)=>map.addImage("moto"+i,drawMoto(col),{pixelRatio:2})); VORD.slice(1).forEach(vt=>map.addImage("v_"+vt,drawTruck(vt),{pixelRatio:2})); RIV.forEach((r,i)=>map.addImage("rv"+i,drawMoto(r.col),{pixelRatio:2}));
      G.rv=mkRivals(); applySky(true);
      for(const f of D.fuel){ const el=document.createElement("div"); el.className="gas"; el.innerHTML=ic("fuel"); new maplibregl.Marker({element:el}).setLngLat(LL(f.n)).addTo(map); }
      freightMarkers(); for(let i=0;i<8;i++) boardTick();
      $("money").textContent=fmt(S.money); setTab("map"); map.jumpTo({center:[c0.lon,c0.lat]});
      for(let i=0;i<3;i++) spawnOffer({near:i===0});
      if(isRush(clockMin())) setRush(true);
      $("boot").classList.add("off"); last=performance.now(); requestAnimationFrame(frame);
      if(away||back.n) awayDlg(away,back); else if(!S.st.intro){ S.st.intro=1; introDlg(); }
      if(G.ctRefund!=null) setTimeout(()=>toast(`Esnaf sözleşmeleri kalktı, yerine kurumsal sözleşmeler geldi${G.ctRefund?` · ödediğin ₺${fmt(G.ctRefund)} iade edildi`:""}`,"gold"),1500);
    });
    map.on("dragstart",e=>{ if(e.originalEvent){ G.follow=false; $("fFollow").classList.remove("on"); } });
    map.on("touchstart",()=>G.touch=true); map.on("touchend",()=>G.touch=false); map.on("mousedown",()=>G.touch=true); map.on("mouseup",()=>G.touch=false);
    map.on("click",e=>{ const t=e.originalEvent&&e.originalEvent.target; if(t&&t.closest&&t.closest(".maplibregl-marker")) return; if(G.sel) deselect(); else if(G.fsel) deselectJob();
      else { const f=map.queryRenderedFeatures(e.point,{layers:["oth"]})[0]; if(f&&f.properties.id) selectDist(f.properties.id); else if(G.dsel){ G.dsel=null; ui(); } } });
    map.on("error",e=>console.warn(e&&e.error));
  }).catch(e=>{ console.error(e); bootFail(e); });
}
/* açılış hatası: sebebi yaz, yeniden denemeyi ve kaydı yedekleyip temiz başlamayı öner (kayıt silinmez, yedeğe alınır) */
function bootFail(e){ G.noSave=true; const net=e&&/fetch|network|Load failed|Failed to fetch|^\d+$/i.test(String(e&&e.message||e));
  const b=$("bootTx"); b.innerHTML=(net?"Harita dosyası inemedi. İnternet bağlantını kontrol et.":"Oyun açılırken bir hata oldu.")+`<br><small style="opacity:.7;font-size:11px">${String(e&&e.message||e).slice(0,160).replace(/</g,"&lt;")}</small><br>`
    +`<button style="margin:12px 6px 0;padding:10px 16px;border-radius:10px;background:#2fd6c3;color:#04201d;font-weight:700" onclick="location.reload()">Yeniden dene</button>`
    +(net?"":`<button style="margin:12px 6px 0;padding:10px 16px;border-radius:10px;background:#243446;color:#eaf0f7" onclick="try{localStorage.setItem('fatih-ekspres-yedek-'+Date.now(),localStorage.getItem(SAVE_KEY)||'');localStorage.removeItem(SAVE_KEY);}catch(x){} location.reload()">Kaydı yedekle, temiz başla</button>`); }
function act(e){ const b=e.target.closest("button"); if(!b||b.disabled) return; const d=b.dataset;
  const now=performance.now(); if(b===G.lastB&&now-(G.lastT||0)<350) return; G.lastB=b; G.lastT=now;   // aynı dokunuşun ikinci kez sayılmasını engeller
  if(d.tab) { if(d.tab==="tel") G.thread=G.thread&&G.tab==="tel"?null:G.thread; setTab(d.tab); }
  else if(d.th) openThread(d.th);
  else if(d.rep!=null) reply(+d.rep);
  else if(d.ft){ G.ft=d.ft; ui(); }
  else if(d.a==="thback"){ G.thread=null; ui(); }
  else if(d.a==="chclaim") chClaim();
  else if(d.a==="gfx"){ S.gfx=S.gfx===0?1:0; applySky(true); ui(); save(1); }
  else if(d.c!=null){ G.cur=+d.c; setRoutes(true); if(!G.cs[G.cur].away||G.cs[G.cur].hp) setFollow(true); ui(); }
  else if(d.mode){ S.rules.mode=d.mode; emit("rule"); ui(); }
  else if(d.kind){ S.rules.kinds[d.kind]=S.rules.kinds[d.kind]?0:1; emit("rule"); ui(); }
  else if(d.rad){ S.rules.radius=Math.max(1,Math.min(4,S.rules.radius+ +d.rad)); emit("rule"); ui(); }
  else if(d.give){ const o=G.offers.find(x=>x.id===+d.give); if(o&&o.state==="offer") manualAssign(o); }
  else if(d.auto!=null){ const c=G.cs[+d.auto]; c.s.auto=c.s.auto?0:1; ui(); }
  else if(d.watch!=null) watch(+d.watch);
  else if(d.fuel!=null) goFuel(G.cs[+d.fuel],true);
  else if(d.upfor!=null){ G.upFor=G.upFor===+d.upfor?-1:+d.upfor; ui(); }
  else if(d.up){ const [i,k]=d.up.split(":"); startUp(+i,k); }
  else if(d.hire!=null) hireDriver(+d.hire);
  else if(d.job){ const j=G.board.find(x=>x.id===+d.job); if(j) selectJob(j); }
  else if(d.send!=null&&G.fsel){ sendJob(G.fsel,G.cs[+d.send]); }
  else if(d.buy) buyVehicle(d.buy);
  else if(d.seat!=null) seatDlg(+d.seat);
  else if(d.seatd){ const [vi,di]=d.seatd.split(":").map(Number); seatAsk(vi,di); }
  else if(d.seatok){ const [vi,di]=d.seatok.split(":").map(Number); doSeat(vi,di); }
  else if(d.a==="depo") startDepo();
  else if(d.ksign) kSign(+d.ksign);
  else if(d.kbid){ const [id,b,m]=d.kbid.split(":"); kBid(+id,+b,+m); }
  else if(d.dbuild) buildDist(d.dbuild);
  else if(d.dsel){ setTab("map"); selectDist(d.dsel); if(IL) map.easeTo({center:IL[d.dsel].c,zoom:11,pitch:0,duration:700}); }
  else if(d.a==="dback"){ G.dsel=null; ui(); setFollow(true); }
  else if(d.a==="careerclaim") careerClaim();
  else if(d.a==="req") reqDlg();
  else if(d.a==="reqtight"||d.a==="reqrel"){ G.reqTight=d.a==="reqtight"; reqDlg(); }
  else if(d.req){ const [vt,l]=d.req.split(":"); placeReq(vt,+l); }
  else if(d.unseat!=null){ unseat(G.cs[+d.unseat].s); closeDlg(); ui(); save(1); }
  else if(d.kurs){ const [di,k]=d.kurs.split(":"); startKurs(+di,k); }
  else if(d.a==="jback") deselectJob();
  else if(d.a==="disp"){ if(S.money<1200){ toast("₺1.200 gerekiyor.","bad"); SFX.bad(); } else { S.money-=1200; S.disp=1; S.couriers.forEach(v=>{ if(v.vt==="motor") v.auto=1; }); SFX.win(); toast("Sevk memuru göreve başladı · motorlar kendi iş alıyor","good"); ui(); save(1); } }
  else if(d.a==="collectclose"){ closeDlg(); collect(); }
  else if(d.sign!=null) sign(+d.sign);
  else if(d.cancel!=null) cancelCt(+d.cancel);
  else if(d.bf){ G.bizF=d.bf; ui(); }
  else if(d.ch!=null) choose(+d.ch);
  else if(d.bid){ const [pi,k]=d.bid.split(":"); bid(+pi,+k); }
  else if(d.post!=null&&G.zsel) setPost(+d.post,G.zsel);
  else if(d.dclaim!=null) claimDay(d.dclaim==="b"?"b":+d.dclaim);
  else if(d.kasko!=null){ const c=G.cs[+d.kasko]; if(S.money<500){ toast("Kasko için ₺500 gerekiyor.","bad"); SFX.bad(); } else { S.money-=500; c.s.ins=(c.s.ins||0)+2; toast(`<b>${c.s.name}</b> kaskolandı · 2 hasar hakkı`,"good"); ui(); } }
  else if(d.repair!=null){ const c=G.cs[+d.repair]; if(S.money<300){ toast("Onarım için ₺300 gerekiyor.","bad"); } else if(c.stops.length){ toast(`${c.s.name} önce elindeki işi bitirsin.`,"bad"); } else { S.money-=300; c.s.dmg=0; shopFor(c,20); ui(); } }
  else if(d.a==="zback"){ G.zsel=null; ui(); setFollow(true); }
  else if(d.a==="back") deselect();
  else if(d.a==="assign"&&G.sel){ if(manualAssign(G.sel)) setFollow(true); }
  else if(d.a==="tofleet") setTab("fleet");
  else if(d.a==="autofuel"){ S.rules.autoFuel=S.rules.autoFuel?0:1; ui(); }
  else if(d.a==="recand"){ if(S.money<150){ toast("₺150 gerekiyor.","bad"); return; } S.money-=150; genCands(); ui(); }
  else if(d.a==="sndtest"){ audioUnlock(); const A=ac(); setTimeout(()=>{ playKasa()||SFX.cash(); setTimeout(()=>sndPlay("trafik",.7,4,null,.3),1400); },150);
    const st=k=>SND.buf[k]?"hazır":SND.buf[k]===null?"yok":"yükleniyor"; setTimeout(()=>toast(`Ses sistemi: <b>${A?A.state:"kapalı"}</b> · kasa ${KASA?"hazır":"yükleniyor"} · trafik ${st("trafik")} · ezan ${st("ezan")}${S.sound?"":" · Ses anahtarı kapalı"}`),700); }
  else if(d.a==="vsnd"){ S.vsnd=S.vsnd===0?1:0; ui(); save(1); }
  else if(d.a==="sound"){ S.sound=!S.sound; if(S.sound) ui(); save(1); }
  else if(d.a==="reset") openDlg("reset");
  else if(d.a==="close") closeDlg();
  else if(d.a==="doreset"){ try{localStorage.removeItem(SAVE_KEY);localStorage.removeItem("fatih-ekspres-v1");}catch(e){} G.offers.forEach(o=>{removeMarker(o,"pm");removeMarker(o,"dm");}); G.offers=[];G.sel=null; S=fresh(); initStory(); initRct(); delete S.rct[G.hacer]; initShare(); rollDay(); initSeen(); G.thread=null; G.beatAt=S.t+3; G.own=null; tickShare(true); map.getSource("mahL").setData(mahLFC()); G.rv=mkRivals(); G.cd={}; G.card=null; G.zsel=null; G.cs=S.couriers.map(mkRun); G.cur=0; G.ctNext={}; G.upFor=-1; G.board=[]; G.fsel=null; if(G.jm){ G.jm.forEach(m=>m.remove()); G.jm=null; } S.st.intro=1; G.nextSpawn=S.t+1; G.nextF=R(35,50); G.nextRain=R(150,240); if(G.rain) setRain(false); if(G.rush) setRush(false); shownMoney=S.money; refreshPoi(); closeDlg(); setTab("map"); setRoutes(true); setFollow(true); cloudAt=0; save(1); toast("Yeni şirket kuruldu."); }
}
addEventListener("pointerdown",()=>{G.gest=true;},{once:true});
for(const ev of ["pointerup","pointercancel"]) document.addEventListener(ev,()=>{ if(G.down){ G.down=false; if(G.dirty) setTimeout(()=>{ if(!G.down) ui(); },60); } },true);
for(const id of ["nav","dock","page","veil"]){ const el=$(id); el.addEventListener("click",act);
  el.addEventListener("pointerdown",()=>{G.down=true; G.downAt=performance.now();}); for(const ev of ["pointerup","pointercancel","pointerleave"]) el.addEventListener(ev,()=>{ G.down=false; if(G.dirty) setTimeout(()=>{ if(G.dirty&&!G.down) ui(); },80); }); }
$("fb").addEventListener("click",()=>{ const o=G.offers.find(x=>x.id===+$("fb").dataset.id); if(o&&o.state==="offer") manualAssign(o); });
$("goal").addEventListener("click",()=>goalTap($("goal").dataset.k));
document.addEventListener("pointerdown",e=>{ const t=e.target.closest&&e.target.closest("button,.pin,.zn"); if(t&&!t.disabled){ SFX.tap(); buzz(6); } },true);
$("fFollow").addEventListener("click",()=>{ if(G.sel) deselect(); else if(G.fsel) deselectJob(); else setFollow(true); });
addEventListener("resize",()=>{ layout(); if(G.rain){ rc.width=innerWidth;rc.height=innerHeight; } });
document.addEventListener("visibilitychange",()=>{ if(document.hidden) save(1); else { last=performance.now(); if(map){ const a=calcAway(); if(a){ openDlg("away",a); ui(); } } } });
window.claude?.hot?.snapshot?.(()=>{ for(const c of G.cs) c.s.node=c.node; S.last=Date.now(); return S; });
if(window.claude?.hot?.ready) window.claude.hot.ready(start); else start(window.claude?.hot?.data??{});
