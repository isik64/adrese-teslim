/* ================= kurumsal sözleşmeler ve ihaleler =================
   Firmalar, şube kurduğun ilçelerden (ve Fatih'ten) teklif verir: belli sayıda oyun günü boyunca, her gün
   belli sayıda sefer. Sözleşmeli işler panoya kendiliğinden düşer, normalden fazla öder, rakip kapamaz.
   Gün sonunda kota dolmadıysa eksik sefer başına ceza ve itibar kaybı; sözleşme bitince prim, itibar ve teminat iadesi.
   Büyük işler ihaleye çıkar: rakipler de teklif verir, şansı fiyat ve itibar belirler. Firma adları uydurmadır.
   Bir oyun günü = 24 gerçek dakika (oyun saati). */
const FIRMS=["Anadolu Market Zinciri","Boğaz Tekstil","Marmara Yapı Market","Haliç Elektronik","Yıldız İlaç Deposu","Kuzey Mobilya","Liman Gıda","Ege Beyaz Eşya","Çınar Kırtasiye","Deniz Kozmetik","Toros Un Fabrikası","Atlas Otomotiv Yedek Parça","Kardelen Süt","Mavi Kargo Toptan","Pera Kitabevleri"];
const gameDay=()=>Math.floor((11*60+20+S.t)/1440);
const K=()=>S.kont||(S.kont={offers:[],act:[],rep:50,nid:1,nextOff:0});
const kMax=()=>1+(S.dep||0)+Math.floor(ownCount()/6);
const KVT={dag:"panelvan",ilce:"kamyonet",sehir:"kamyon",uzun:"tir"};
function kSample(kind,dist){ const j=kind==="ilce"?ilceJob({id:-1,k:"ilce",vt:"kamyonet",born:S.t,life:1},{dist}):mkJob(kind); return j; }
function kGen(){ const k=K(),opts=[];
  if(cntVt("panelvan")||level().l>=3) opts.push({kind:"dag",dist:"fatih"});
  if((S.dep||0)>=1) for(const id of ownedList()) opts.push({kind:"ilce",dist:id});
  if((S.dep||0)>=2&&(owned("tuzla")||owned("arnavutkoy")||owned("silivri"))) opts.push({kind:"sehir",dist:null},{kind:"sehir",dist:null});
  if((S.dep||0)>=3&&(owned("tuzla")||owned("silivri"))) opts.push({kind:"uzun",dist:null});
  if(!opts.length) return null; const o=pick(opts),smp=kSample(o.kind,o.dist); if(!smp) return null;
  const vt=KVT[o.kind],q=o.kind==="dag"?Math.floor(R(3,6)):o.kind==="ilce"?Math.floor(R(2,4)):o.kind==="sehir"?Math.floor(R(1,3)):1,days=Math.floor(R(3,7));
  const v=o.dist&&o.dist!=="fatih"?ilV(o.dist):6,mul=+(1.25+v*.03+R(0,.12)+(k.rep-50)/600).toFixed(2),base=smp.pay;
  const bonus=Math.round(base*q*days*.3/50)*50,ihale=vt==="kamyon"||vt==="tir"||v>=8;
  const used=new Set(k.offers.concat(k.act).map(x=>x.firm)),fr=FIRMS.filter(f=>!used.has(f));
  return {id:k.nid++,firm:pick(fr.length?fr:FIRMS),kind:o.kind,dist:o.dist,dest:o.dist&&o.dist!=="fatih"?ilN(o.dist):smp.dest||"Fatih",vt,q,days,mul,base,bonus,
    dep:Math.round(bonus*.4/50)*50,pen:Math.round(base*.6/50)*50,ihale,repMin:ihale?Math.min(70,30+v*4):0,born:S.t,life:R(600,1100)}; }
function kTick(){ const k=K(),gd=gameDay();
  k.offers=k.offers.filter(o=>S.t<o.born+o.life);
  if(S.t>=k.nextOff&&k.offers.length<3){ const o=kGen(); if(o) k.offers.push(o); k.nextOff=S.t+R(40,90); }
  for(const a of k.act.slice()){
    if(gd>a.day){ const miss=Math.max(0,a.q-a.done); a.left--; a.day=gd;
      if(miss){ const p=a.pen*miss; S.money=Math.max(0,S.money-p); k.rep=Math.max(0,k.rep-6*miss); a.miss+=miss; toast(`<b>${a.firm}</b> bugünkü ${a.q} seferden ${a.done} tanesini aldı · ceza −₺${fmt(p)}, itibar −${6*miss}`,"bad"); SFX.bad(); }
      a.done=0;
      if(a.left<=0){ k.act=k.act.filter(x=>x!==a); const full=!a.miss,pr=full?a.bonus:Math.round(a.bonus*.3/50)*50; S.money+=pr+a.dep; k.rep=Math.min(100,k.rep+(full?10:2));
        toast(`<b>${a.firm}</b> sözleşmesi bitti · ${full?"kusursuz! ":""}prim ₺${fmt(pr)} + teminat ₺${fmt(a.dep)}`,"gold"); payday(pr+a.dep); } } }
  // sözleşmeli işler panoda dursun: bugünkü kota dolmadıkça, yolda olanlar dahil
  for(const a of k.act){ const onBoard=G.board.filter(j=>j.kont===a.id).length,onRoad=G.cs.filter(c=>c.s.run&&c.s.run.kont===a.id).length;
    if(a.done+onBoard+onRoad<a.q&&onBoard<1){ const j=a.kind==="ilce"?ilceJob({id:G.jid++,k:"ilce",vt:"kamyonet",born:S.t,life:1},{dist:a.dist}):mkJob(a.kind);
      if(j){ j.kont=a.id; j.pay=Math.round(j.pay*a.mul/10)*10; j.life=900; j.t=j.t; j.sub=`Sözleşme · ${a.firm} · bugün ${a.done}/${a.q}`; G.board.unshift(j); } } } }
function kDone(id){ const a=K().act.find(x=>x.id===id); if(!a) return; a.done++; if(a.done===a.q){ toast(`<b>${a.firm}</b> · bugünkü kota tamam`,"good"); K().rep=Math.min(100,K().rep+1); } }
function kSign(id){ const k=K(),o=k.offers.find(x=>x.id===id); if(!o) return; const why=kWhy(o); if(why){ toast(why,"bad"); SFX.bad(); return; }
  if(o.ihale){ kBidDlg(o); return; } kStart(o,o.mul); }
function kWhy(o){ const k=K(); if(k.act.length>=kMax()) return `Aynı anda en fazla ${kMax()} sözleşme. Daha fazlası için depo ve şube büyüt.`;
  if(!cntVt(o.vt)&&!S.couriers.some(v=>v.vt!=="motor"&&vRank(v.vt)>=vRank(o.vt))) return `${VT[o.vt].t} gerekiyor.`;
  if(k.rep<o.repMin) return `İtibarın ${o.repMin} olmalı (şu an ${Math.round(k.rep)}).`; if(S.money<o.dep) return `Teminat için ₺${fmt(o.dep-S.money)} daha gerekiyor.`; return null; }
function kStart(o,mul){ const k=K(); S.money-=o.dep; k.offers=k.offers.filter(x=>x!==o); k.act.push({id:o.id,firm:o.firm,kind:o.kind,dist:o.dist,dest:o.dest,vt:o.vt,q:o.q,days:o.days,left:o.days,mul,bonus:o.bonus,dep:o.dep,pen:o.pen,done:0,miss:0,day:gameDay()});
  SFX.win(); toast(`<b>${o.firm}</b> ile imzalandı · ${o.days} gün, günde ${o.q} sefer · teminat −₺${fmt(o.dep)}`,"gold"); ui(); save(1); }
const kOdds=(o,b)=>Math.max(.05,Math.min(.92,[.78,.55,.3][b]+(K().rep-55)/120));
function kBidDlg(o){ const ms=[o.mul-.12,o.mul,o.mul+.15].map(m=>+m.toFixed(2));
  $("dlg").innerHTML=`<div class="hd"><div><span class="lbl" style="color:var(--gold)">İhale · ${o.firm}</span><h2>${o.dest}</h2><p>${RIV[0].n} ve ${RIV[1].n} da masada. Düşük teklif kazanmayı kolaylaştırır ama az kazandırır. İtibarın şansını artırır. Kaybedersen dosya masrafı ₺${fmt(Math.round(o.dep*.1/10)*10)}.</p></div><button class="x" data-a="close" aria-label="Kapat">${ic("x")}</button></div><div class="chs">`
    +["Düşük teklif","Dengeli teklif","Yüksek teklif"].map((t,b)=>`<button data-kbid="${o.id}:${b}:${ms[b]}"><b>${t} · ücret ×${ms[b].toFixed(2).replace(".",",")}</b><small>Kazanma şansı %${Math.round(kOdds(o,b)*100)}</small></button>`).join("")+`</div>`; $("veil").classList.add("on"); }
function kBid(id,b,mul){ const k=K(),o=k.offers.find(x=>x.id===id); closeDlg(); if(!o) return;
  if(Math.random()<kOdds(o,b)){ toast(`İhale senin · <b>${o.firm}</b>`,"gold"); kStart(o,mul); }
  else { const f=Math.round(o.dep*.1/10)*10; S.money=Math.max(0,S.money-f); k.offers=k.offers.filter(x=>x!==o); const r=pick(RIV); toast(`İhaleyi <b>${r.n}</b> aldı · dosya masrafı −₺${fmt(f)}`,"bad"); SFX.bad(); ui(); } }
function pageKont(){ const k=K(),gd=gameDay(),mins=Math.ceil(1440-((11*60+20+S.t)%1440));
  let h=`<h2>Sözleşmeler</h2><p class="sub">Firmalar düzenli iş verir: her oyun günü belli sayıda sefer. Sözleşmeli işler panoya kendiliğinden düşer, fazla öder, rakip kapamaz. Kotayı aksatırsan ceza ve itibar kaybı. Bir oyun günü 24 gerçek dakika; bu gün ${clockTx(mins)} sonra bitiyor.</p>
  <div class="blk rowb"><div><span class="lbl">İtibar</span><p class="hint">İhale şansını ve tekliflerin ücretini artırır.</p></div><b class="num" style="font-size:24px;color:${k.rep>=60?"var(--cini)":k.rep<35?"var(--alarm)":"var(--ink)"}">${Math.round(k.rep)}</b></div>${bar(k.rep/100,"cy big")}
  <span class="lbl sect">Aktif · ${k.act.length}/${kMax()}</span>`;
  if(!k.act.length) h+=`<p class="hint">Henüz sözleşmen yok. Aşağıdaki tekliflerden birini imzala.</p>`;
  for(const a of k.act) h+=`<div class="vc dc" style="--dc:${a.done>=a.q?"#2fd6c3":"#ffd166"}"><div class="vd"><span class="vic">${ic(a.vt)}</span><span class="n"><b>${a.firm}</b><small>${VT[a.vt].t} · ${a.dest} · ücret ×${a.mul.toFixed(2).replace(".",",")} · ${a.left} gün kaldı</small><small>Bugün ${a.done}/${a.q} sefer · eksik sefer cezası ₺${fmt(a.pen)} · bitiş primi ₺${fmt(a.bonus)}${a.miss?" (aksadı, prim düşük)":""}</small>${bar(a.done/a.q,a.done>=a.q?"cy":"gd")}</span></div></div>`;
  h+=`<span class="lbl sect">Teklifler</span>`;
  if(!k.offers.length) h+=`<p class="hint">Şu an teklif yok; firmalar birkaç dakikada bir arar. Şube ve araç sınıfı arttıkça teklifler büyür.</p>`;
  for(const o of k.offers){ const why=kWhy(o);
    h+=`<div class="vc dc" style="--dc:${o.ihale?"#ffd166":"#9cc4ff"}"><div class="vd"><span class="vic">${ic(o.vt)}</span><span class="n"><b>${o.firm}${o.ihale?' <span class="vk" style="color:var(--gold);border-color:rgba(255,209,102,.5)">İhale</span>':""}</b><small>${VT[o.vt].t} · ${o.dest} · ${o.days} gün × günde ${o.q} sefer · ücret ×${o.mul.toFixed(2).replace(".",",")}</small><small>Prim ₺${fmt(o.bonus)} · teminat ₺${fmt(o.dep)} · eksik sefer cezası ₺${fmt(o.pen)}${o.repMin?` · itibar ${o.repMin}+`:""}</small></span>
      <button class="btn xs ${why?"ghost":"gold"}" data-ksign="${o.id}" ${why?"disabled":""}>${why?ic("lock"):o.ihale?"İhaleye gir":"İmzala"}</button></div>${why?`<p class="hint" style="margin:6px 0 0">${why}</p>`:""}</div>`; }
  return h; }
