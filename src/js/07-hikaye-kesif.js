/* ================= hikâye: kişiler ================= */
const WHO={
 ferda:{n:"Av. Ferda Öz",r:"Vasiyet avukatı",a:{bg:"#3b4a63",skin:"#e9c3a0",hair:"#3a2a1e",st:"bob",sh:"#1e293b",gl:1}},
 hacer:{n:"Hacer Abla",r:"Hacer'in Yeri · Aksaray",a:{bg:"#7a3b2e",skin:"#e2b48c",st:"scarf",sc:"#c2566b",sh:"#5b2a33"}},
 unk:{n:"Bilinmeyen numara",r:"Kayıtlı değil",a:{bg:"#1f2937",anon:1}},
 nuri:{n:"Sahaf Nuri",r:"Beyazıt · sahaf",a:{bg:"#5a4a2a",skin:"#dcae86",hair:"#d9d9d9",st:"bald",beard:"#d9d9d9",sh:"#3f3a2a",gl:1}},
 mel:{n:"Terzi Melahat",r:"Balat · terzi",a:{bg:"#5b3a66",skin:"#e6bc98",hair:"#5a3a2a",st:"bun",sh:"#7c4a86"}},
 aziz:{n:"Balıkçı Aziz",r:"Kumkapı · balıkçı",a:{bg:"#2f5a6b",skin:"#c99468",st:"cap",cap:"#1f3a4a",mu:"#2a2a2a",sh:"#1f4a5a"}},
 tuna:{n:"Tuna",r:"Kurye",a:{bg:"#1f6b63",skin:"#e0b088",hair:"#1f1a17",st:"short",sh:"#2fd6c3"}},
 nevzat:{n:"Nevzat Karaca",r:"Haliç Kurye · sahibi",a:{bg:"#4b3a7a",skin:"#d4a57e",hair:"#5a5a5a",st:"short",mu:"#3a3a3a",sh:"#2a2140"}},
 selin:{n:"Selin Aktan",r:"Yedikule Lojistik · bölge müdürü",a:{bg:"#8a4a22",skin:"#ecc7a6",hair:"#1f1a17",st:"long",sh:"#f4f1ea"}}
};
function avSvg(who,sz=40){ const a=WHO[who].a; let s=`<svg class="pav" width="${sz}" height="${sz}" viewBox="0 0 64 64"><defs><clipPath id="cp-${who}-${sz}"><circle cx="32" cy="32" r="32"/></clipPath></defs><g clip-path="url(#cp-${who}-${sz})"><rect width="64" height="64" fill="${a.bg}"/>`;
  if(a.anon) return s+`<circle cx="32" cy="26" r="11" fill="#4b5563"/><path d="M10 66c2-17 12-23 22-23s20 6 22 23z" fill="#4b5563"/><text x="32" y="31" text-anchor="middle" font-size="14" font-weight="700" fill="#9ca3af" font-family="sans-serif">?</text></g></svg>`;
  s+=`<path d="M8 66c2-17 12-23 24-23s22 6 24 23z" fill="${a.sh}"/><rect x="27" y="36" width="10" height="9" rx="3" fill="${a.skin}"/>`;
  if(a.st==="long") s+=`<path d="M17 28c0-12 7-18 15-18s15 6 15 18v20H17z" fill="${a.hair}"/>`;
  if(a.st==="bob") s+=`<path d="M18 27c0-11 6-17 14-17s14 6 14 17v10H18z" fill="${a.hair}"/>`;
  if(a.st==="scarf") s+=`<path d="M15 30c0-13 8-20 17-20s17 7 17 20c0 9-4 14-6 18H21c-2-4-6-9-6-18z" fill="${a.sc}"/>`;
  s+=`<ellipse cx="32" cy="27" rx="11" ry="13" fill="${a.skin}"/>`;
  if(a.st==="short") s+=`<path d="M21 24c0-8 5-12 11-12s11 4 11 12c-3-4-7-6-11-6s-8 2-11 6z" fill="${a.hair}"/>`;
  if(a.st==="long"||a.st==="bob") s+=`<path d="M21 25c1-8 5-12 11-12s10 4 11 12c-4-5-8-6-13-6-4 0-7 2-9 6z" fill="${a.hair}"/>`;
  if(a.st==="bun") s+=`<circle cx="32" cy="10" r="6" fill="${a.hair}"/><path d="M21 24c0-8 5-12 11-12s11 4 11 12c-3-4-7-5-11-5s-8 1-11 5z" fill="${a.hair}"/>`;
  if(a.st==="scarf") s+=`<path d="M21 23c1-7 5-10 11-10s10 3 11 10c-4-3-7-4-11-4s-7 1-11 4z" fill="${a.sc}"/>`;
  if(a.st==="cap") s+=`<path d="M20 22c0-7 5-11 12-11s12 4 12 11z" fill="${a.cap}"/><rect x="18" y="21" width="23" height="3.5" rx="1.7" fill="${a.cap}"/>`;
  if(a.st==="bald") s+=`<path d="M21 26c-1-3 0-6 1-8M43 26c1-3 0-6-1-8" stroke="${a.hair}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
  s+=`<circle cx="27.5" cy="27" r="1.4" fill="#1b1b1b"/><circle cx="36.5" cy="27" r="1.4" fill="#1b1b1b"/><path d="M28.5 34q3.5 2.2 7 0" stroke="#7a3d2c" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
  if(a.gl) s+=`<g fill="none" stroke="#1f2937" stroke-width="1.3"><circle cx="27.5" cy="27" r="3.6"/><circle cx="36.5" cy="27" r="3.6"/><path d="M31.1 27h1.8"/></g>`;
  if(a.mu) s+=`<path d="M27 32.2q5-2.4 10 0q-5 1.6-10 0z" fill="${a.mu}"/>`;
  if(a.beard) s+=`<path d="M22 30c1 8 5 11 10 11s9-3 10-11c-3 4-6 5-10 5s-7-1-10-5z" fill="${a.beard}"/>`;
  return s+`</g></svg>`; }

/* ================= hikâye: bölümler ve mesajlar ================= */
const dn=id=>!!S.st.done[id], an=id=>S.st.ans[id]!==undefined, cnt=k=>S.st.c[k]||0, FL=()=>S.st.fl;
const CH=[
 {t:"Miras",x:"Dayın Cemal'den sana üç şey kaldı: Aksaray'da bir dükkân, on beş yaşında bir motor ve kilitli çekmecede bir defter.",r:400,obs:[
   {t:"3 teslimat yap",p:()=>[Math.min(S.delivered,3),3]},{t:"Hacer Abla'yla anlaş",p:()=>[FL().hacer?1:0,1]},{t:"Bir mahallede hâkimiyet kur",p:()=>[Math.min(myOwn(),1),1]}]},
 {t:"Borç Defteri",x:"Defterin ilk sayfalarında isimler ve rakamlar var. Son sayfa yırtılmış. Kenarında dayının el yazısı: \"Balat işi. N.'ye güvenme.\"",r:900,obs:[
   {t:"Defteri üç adrese götür",p:()=>[Math.min(cnt("dft"),3),3]},{t:"Ekibe ikinci kuryeyi kat",p:()=>[Math.min(S.couriers.length,2)-1,1]},{t:"2 mahallede hâkim ol",p:()=>[Math.min(myOwn(),2),2]}]},
 {t:"Nevzat",x:"Tuna'nın gelişi kuzeyde duyuldu. Haliç Kurye'nin mor motorları artık Aksaray'dan da geçiyor.",r:1500,obs:[
   {t:"Nevzat'a cevabını ver",p:()=>[an("nev1")?1:0,1]},{t:"Haliç Kurye'den bir mahalle al",p:()=>[Math.min(cnt("hal"),1),1]},{t:"Tanınmış bir firmanın denemesini geç",p:()=>[Math.min(cnt("trial"),1),1]}]},
 {t:"Teklif",x:"Turuncu motorların sahibi şimdiye kadar sessizdi. Yedikule Lojistik'ten bir mesaj geldi; kibar, kısa ve rakamlı.",r:2500,obs:[
   {t:"Selin'in teklifine karar ver",p:()=>[an("sel1")?1:0,1]},{t:"Bir ihale kazan",p:()=>[Math.min(cnt("tender"),1),1]},{t:"5 mahallede hâkim ol",p:()=>[Math.min(myOwn(),5),5]}]},
 {t:"Balat İşi",x:"Bilinmeyen numara sonunda adını yazdı. 2019'da Balat'ta ne olduğunu bilen son kişi o.",r:5000,obs:[
   {t:"İlhan'ın iki zarfını ulaştır",p:()=>[Math.min(cnt("ilh"),2),2]},{t:"Fatih pazarının %25'ini al",p:()=>[Math.min(25,Math.floor(totalShare()[0]*100)),25]},{t:"Balat işini kapat",p:()=>[an("fin")?1:0,1]}]}
];
const DFT=[{nm:"Sahaf Nuri",ll:[28.9655,41.0105]},{nm:"Terzi Melahat",ll:[28.949,41.029]},{nm:"Balıkçı Aziz",ll:[28.964,41.004]}];
const ILH=[{nm:"Yedikule'deki emanetçi",ll:[28.924,40.9945]},{nm:"Edirnekapı'daki emanetçi",ll:[28.9365,41.0285]}];
const BEATS=[
 {id:"fer1",ch:0,who:"ferda",when:()=>true,m:["Merhaba, ben Avukat Ferda Öz. Dayınız Cemal Yıldırım'ın vasiyeti için aramıştım, ulaşamayınca yazıyorum.","Size üç şey bırakmış: Aksaray'daki dükkân, 2011 model bir motor ve kilitli çekmecede duran bir defter.","Dükkânın bir yıllık kirası ödenmiş. Motor çalışıyor. Defterden ben bir şey anlamadım, belki siz anlarsınız."],
  q:[{t:"Dayım kurye miydi?",re:["Fatih'in ilk motorlu kuryelerindendi. Bir ara büyük bir şirketi de vardı, sonra ortağıyla yolları ayrıldı.","Gerisini bana anlatmadı. Anahtar dükkânın karşısındaki lokantada, Hacer Hanım'da."]},{t:"Motoru bugün teslim alıyorum.",re:["Anahtar dükkânın karşısındaki lokantada, Hacer Hanım'da. Sizi bekliyor.","Dayınızı iyi tanırdı. Belki defteri de o açıklar."]}]},
 {id:"hac1",ch:0,who:"hacer",when:()=>an("fer1"),m:["Cemal'in yeğeni sen misin? Gözlerin ona benziyormuş, öyle dediler.","Anahtar bende. Ama önce bir şey göreyim: dayın yirmi yıl boyunca benim çorbamı bir kere bile soğuk götürmedi.","Üç teslimat yap, gel. Elin ayağın tutuyor mu bakalım."]},
 {id:"hac2",ch:0,who:"hacer",when:()=>dn("hac1")&&S.delivered>=3,m:["Fena değilmiş. Cemal olsa \"acele etme, yolu oku\" derdi ama idare eder.","Lokantanın paket işini sana veriyorum. Para pul istemem, zamanında gelsin yeter."],
  q:[{t:"Mahcup etmem, Hacer Abla.",fx:()=>hacerCt(),re:["Etme.","Bir de çekmecedeki defteri aç. Cemal onu sana boşuna bırakmadı."]},{t:"Dayımla ne yaşadınız siz?",fx:()=>hacerCt(),re:["Yirmi yıllık komşuluk, bir de onun bitmeyen inadı.","İş senin. Defteri aç, gerisini orada görürsün."]}]},
 {id:"unk1",ch:0,who:"unk",when:()=>FL().hacer&&S.delivered>=6,m:["O defteri kapalı tut.","Bazı hesaplar kapanmış kalmalı. Dayın bunu geç anladı."],
  q:[{t:"Kimsiniz?",re:["Seni tanıyan biri değilim. Onu tanıyan biriyim."]},{t:"Tehdit mi bu?",re:["Tavsiye. Fatih küçük yerdir."]}]},
 {id:"hac3",ch:1,who:"hacer",when:()=>true,fx:()=>{FL().dft=1;},m:["Defterde üç isim göreceksin: Sahaf Nuri, Terzi Melahat, Balıkçı Aziz.","Üçü de dayına borçlu sanırsın. Değil. Dayın onlara borçluydu ve kuruşu kuruşuna ödedi.","Defteri götür, imzalasınlar, hesap kapansın. Haritada işaretledim; kuryene kendin ver.","Gittiğin yerde kulağını aç. Herkes Cemal'i başka türlü tanır."]},
 {id:"nuri",ch:1,who:"nuri",when:()=>cnt("dft")>=1,m:["Cemal'in yeğeni ha. Otur çay söyleyeyim diyeceğim ama kuryenin oturacak vakti olmaz.","Dayın 2019'da benden borç istedi. Kendisi için değil. Hastanede yatan bir gencin masrafı içindi.","Kim olduğunu sormadım. O da söylemedi. İmzam defterde."]},
 {id:"mel",ch:1,who:"mel",when:()=>cnt("dft")>=2,m:["İmzamı attım, hesabımız kapandı.","Sana bir şey söyleyeyim mi? Cemal ile Nevzat ortakken bu sokaktan günde kırk motor geçerdi. Bir gün hepsi durdu.","Ertesi sabah Nevzat yeni tabelayı astı: Haliç Kurye. Dayının adı yoktu üstünde."]},
 {id:"aziz",ch:1,who:"aziz",when:()=>cnt("dft")>=3,m:["Defter kapandı, hakkım helal olsun.","Balat işini soracaksan bana sorma. O gün orada olan bir çocuk vardı: Tuna. Dayının çırağıydı.","Şimdi Nevzat'ın yanında çalışıyor diye duydum. Mutlu değilmiş."]},
 {id:"tuna1",ch:1,who:"tuna",when:()=>dn("aziz"),m:["Selam, ben Tuna. Aziz Abi seni sormuş, haber uçtu.","Motoru bana Cemal Abi öğretti. Öldüğünü üç gün sonra duydum, Nevzat Bey cenazeye izin vermedi.","Yanında yer var mı? Primim yüksek değil. Tek şartım var: Balat'a sipariş çıkarsa ben götürmem."],
  q:[{t:"Yarın başla.",fx:()=>tunaJoin(),re:["Sabah yedide dükkândayım.","Cemal Abi'nin kaskı hâlâ duruyor mu?"]},{t:"Balat'ta ne oldu, Tuna?",fx:()=>tunaJoin(),re:["Abim oradaydı. Fazlasını şimdi anlatamam.","Ama geliyorum. Sabah yedide dükkândayım."]}]},
 {id:"nev1",ch:2,who:"nevzat",when:()=>true,m:["Cemal'in yeğeni. Sonunda tanıştık sayılır.","Çırağımı almışsın, helal olsun. Zaten yavaştı.","Açık konuşayım: Fatih'in kuzeyi benim. Sen merkezde oyna, ben karışmam. Kuzeye çıkarsan karışırım."],
  q:[{t:"Anlaştık. Şimdilik.",fx:()=>{FL().truce=S.t+300; toast("Ateşkes: Haliç Kurye 5 dakika siparişlerine dokunmayacak.","good");},re:["Akıllıca.","Dayın bu kadar akıllı olsaydı hâlâ ortak olurduk."]},{t:"Kuzeyde görüşürüz.",fx:()=>{FL().defy=1; syncRivals(); toast("Nevzat sahaya bir kurye daha sürdü.","bad");},re:["Dayının ağzıyla konuşuyorsun.","Onun sonunu da biliyorsun."]}]},
 {id:"tuna2",ch:2,who:"tuna",when:()=>an("nev1")&&cnt("hal")>=1,m:["Kuzeyde bir mahalle almışız, doğru mu? Nevzat Bey sabah telsizde bağırıyormuş.","Sana borçluyum, anlatayım. Abim Sarp o şirkette kuryeydi. 2019'da Balat'ta kaza yaptı.","Sigortası yoktu. Nevzat Bey onu kâğıt üstünde hiç çalıştırmamış.","Hastane masrafını Cemal Abi ödedi. Ortaklığı da o gün bozdu."]},
 {id:"unk2",ch:2,who:"unk",when:()=>dn("tuna2"),m:["Tuna sana abisini anlatmıştır.","Anlatamadığı şey şu: o gün Balat siparişini sisteme kimin girdiği. Kayıtlar duruyor."],
  q:[{t:"Kayıtlar kimde?",re:["Bende. Ama henüz sana güvenmiyorum."]},{t:"Adınızı söyleyin.",re:["Zamanı gelince."]}]},
 {id:"sel1",ch:3,who:"selin",when:()=>true,m:["Merhaba, Selin Aktan. Yedikule Lojistik'te bölge müdürüyüm.","Rakamlarınızı izliyoruz. Küçük bir ekiple iyi iş çıkarıyorsunuz.","Şirketinizin yüzde kırkı için 5.000 lira öneriyorum. Yönetim sizde kalır, biz kazancın onda birini alırız. Nevzat Bey'le uğraşmak zorunda da kalmazsınız."],
  q:[{t:"Kabul ediyorum.",fx:()=>{FL().sold=1; S.money+=5000; bump(); SFX.cash(); toast("Yedikule Lojistik ortak oldu · <b>+₺5.000</b> · kazancın %10'u artık onların","gold");},re:["Sevindim. Sözleşme yarın elinizde olur.","Para bugün hesabınızda."]},
     {t:"Satılık değiliz.",fx:()=>{FL().nosell=1; syncRivals();},re:["Anlıyorum.","Yalnız bilin, bu teklifi bir kere yaparım. Sahada görüşürüz."]},
     {t:"Dayımı tanır mıydınız?",fx:()=>{FL().nosell=1; syncRivals();},re:["Tanırdım. 2019'da ona da aynı teklifi yaptım.","O da sizin gibi soru sorup konuyu değiştirmişti. Cevabınızı hayır sayıyorum."]}]},
 {id:"hac4",ch:3,who:"hacer",when:()=>an("sel1"),m:()=>FL().sold?["Duydum. Selin'e ortak olmuşsun.","Kızmadım. Cemal olsa kızardı, ben değilim. Ama her ay onda birini sayarken beni hatırla."]:["Selin'i geri çevirmişsin, bütün çarşı konuşuyor.","Cemal de çevirmişti. Aynı kanı taşıyorsunuz, Allah sonunuzu benzetmesin."]},
 {id:"ilh1",ch:4,who:"unk",when:()=>true,fx:()=>{FL().ilh=1; WHO.unk.n="İlhan"; WHO.unk.r="Eski muhasebeci";},m:["Adım İlhan. Haliç Kurye'nin muhasebesini on iki yıl ben tuttum.","2019 kayıtlarının bir kopyası bende. Karşılığında senden bir iyilik istiyorum: iki zarfım var, dükkânından Yedikule ve Edirnekapı'daki tanıdıklarıma ulaşacak.","Kuryelerin kendiliğinden almaz. Haritadan sen ver, sen takip et."]},
 {id:"ilh2",ch:4,who:"unk",when:()=>cnt("ilh")>=2,m:["İki zarf da ulaşmış. Belgeler dükkânının posta kutusunda.","O gün Balat siparişini sisteme Nevzat girdi. Sigortasız kuryeye, yağmurda, yirmi dakikalık süreyle.","Dayın itiraz etmiş, kayıtta yazıyor. Ne yapacağın sana kalmış. Ben borcumu ödedim."]},
 {id:"fin",ch:4,who:"nevzat",when:()=>dn("ilh2")&&totalShare()[0]>=.25,m:["İlhan'ın sana ne bıraktığını biliyorum.","Yüz yüze konuşacak yaşı geçtim. Ne istiyorsun?"],
  q:[{t:"Sarp'ın tazminatını ve dayımın ödediği her kuruşu ödeyeceksin.",fx:()=>{FL().end="pay"; S.money+=8000; bump(); SFX.cash(); toast("Nevzat borcunu ödedi · <b>+₺8.000</b>","gold");},re:["...","Hesap numaranı yaz. Cemal haklıydı. Bunu ona söyleyemedim, sana söylüyorum."]},
     {t:"Belgeler yarın gazetede.",fx:()=>{FL().end="expose"; FL().expose=1; for(const s of S.share) s[1]*=.4; syncRivals(); toast("Haliç Kurye sarsıldı: pazar payı çöktü, kuryeleri ayrılıyor.","gold");},re:["Yap.","Ama bil ki o şirkette kırk kişi ekmek yiyor."]},
     {t:"Hiçbir şey. Tuna'dan ve abisinden özür dile, yeter.",fx:()=>{FL().end="forgive"; FL().peace=1; toast("Barış: Haliç Kurye artık siparişlerine dokunmuyor.","gold");},re:["...","Cemal de böyle yapardı. Kuzeyde sana karışan olmayacak."]}]},
 {id:"end1",ch:4,who:"hacer",when:()=>an("fin"),m:["Olanı duydum. Ne seçtiysen seçtin, defter kapandı.","Cemal'in dükkânı artık senin dükkânın. Yarın çorba benden."]},
 {id:"end2",ch:4,who:"selin",when:()=>dn("end1"),m:["Tebrikler. Fatih'te artık sizden soruluyor.","Galata Köprüsü'nün öbür ucunda, Beyoğlu'nda bir masa ayırttım. Orada işler burada olduğu gibi yürümez.","Geldiğinizde konuşalım."]}
];
function initStory(){ if(!S.st) S.st={ch:0,done:{},ans:{},fl:{},th:{},un:{},wait:null,c:{}}; if(S.st.fl.ilh){ WHO.unk.n="İlhan"; WHO.unk.r="Eski muhasebeci"; }
  G.shown={}; for(const w in S.st.th) G.shown[w]=S.st.th[w].filter(m=>m[2]<=S.t).length; }
function sayTo(who,texts){ const th=S.st.th[who]||(S.st.th[who]=[]); let at=Math.max(S.t,th.length?th[th.length-1][2]:0); for(const x of texts){ at+=1.1+Math.min(2.4,x.length*.028); th.push(["t",x,at]); } }
const pendingMsg=()=>Object.keys(S.st.th).some(w=>{ const th=S.st.th[w]; return th.length&&th[th.length-1][2]>S.t; });
function storyTick(){
  for(const w in S.st.th){ const th=S.st.th[w],vis=th.filter(m=>m[2]<=S.t).length; if(vis>(G.shown[w]||0)){ const last=th[vis-1]; G.shown[w]=vis;
      if(last[0]==="t"){ if(G.tab==="tel"&&G.thread===w) G.scrollB=true; else { S.st.un[w]=(S.st.un[w]||0)+1; if(G.tab!=="tel") toast(`<b>${WHO[w].n}:</b> ${last[1].length>70?last[1].slice(0,68)+"…":last[1]}`); } SFX.msg(); buzz(12); } ui(); } }
  if(!S.st.wait&&!pendingMsg()&&S.t>G.beatAt){ const b=BEATS.find(b=>!dn(b.id)&&b.ch<=S.st.ch&&b.when()); if(b){ S.st.done[b.id]=1; sayTo(b.who,typeof b.m==="function"?b.m():b.m); if(b.fx) b.fx(); if(b.q) S.st.wait={who:b.who,id:b.id}; G.beatAt=S.t+7; save(1); } }
  if(FL().dft&&cnt("dft")<3&&!G.offers.some(o=>o.story)) spawnStory("dft",cnt("dft"));
  else if(FL().ilh&&cnt("ilh")<2&&!G.offers.some(o=>o.story)) spawnStory("ilh",cnt("ilh"));
}
function reply(i){ const w=S.st.wait; if(!w) return; const b=BEATS.find(x=>x.id===w.id),q=b.q[i]; S.st.ans[b.id]=i; S.st.th[w.who].push(["m",q.t,S.t]); G.shown[w.who]=S.st.th[w.who].filter(m=>m[2]<=S.t).length; S.st.wait=null; SFX.send(); sayTo(w.who,q.re); if(q.fx) q.fx(); G.scrollB=true; ui(); save(1); }
function hacerCt(){ FL().hacer=1; const pi=G.hacer; if(!S.contracts[pi]){ S.contracts[pi]={sat:75,n:0,paid:0,trial:null}; delete S.rct[pi]; G.ctNext[pi]=S.t+4; refreshPoi(); toast("<b>Hacer'in Yeri</b> ile anlaşıldı · ilk sözleşmen","good"); SFX.win(); } }
function tunaJoin(){ if(S.couriers.some(c=>c.name==="Tuna")||S.couriers.length>=4) return; const s=mkCourier(S.couriers.length,{name:"Tuna",spd:1.1,care:1.15,cut:.14}); S.couriers.push(s); G.cs.push(mkRun(s)); toast("<b>Tuna</b> ekibe katıldı.","good"); SFX.win(); }
function spawnStory(kind,idx){ const T=(kind==="dft"?DFT:ILH)[idx]; let a=null,bd=1e18; for(const q of D.addr){ const d=dll(LL(q[0]),T.ll); if(d<bd){bd=d;a=q;} } const r=route(G.depot,a[0]); if(!r) return;
  const o={id:G.oid++,p:-1,k:"market",nm:kind==="dft"?"Dayının defteri":"İlhan'ın zarfı",pn:G.depot,dn:a[0],mh:a[2],addr:T.nm,mah:D.mah[a[2]].nm,pmah:"Aksaray",pst:"Dükkân",len:r.len,rt:r,pay:kind==="dft"?120:220,urgent:false,firsat:false,ct:false,hot:null,story:{kind,idx},state:"offer",born:S.t,life:1e9,pts:r.nodes.map(LL)};
  G.offers.push(o); addOfferMarker(o); SFX.alert(); toast(`Haritada özel iş: <b>${o.nm}</b> → ${T.nm}`,"gold"); ui(); }
function afterDeliver(c,o){ reveal(o.mh); if(o.p>=0) reveal(D.pois[o.p].m); bookCheck(LL(o.dn)); if(o.story){ emit(o.story.kind); toast(`<b>${o.addr}</b> teslim aldı.`,"gold"); } }
const chReady=()=>{ const c=CH[S.st.ch]; return !!c&&c.obs.every(o=>{ const [a,b]=o.p(); return a>=b; }); };
function chClaim(){ if(!chReady()) return; const c=CH[S.st.ch]; S.money+=c.r; S.earned+=c.r; S.st.ch++; bump(); SFX.chapter(); G.beatAt=S.t+3; save(1); chapterDlg(c.r); ui(); }
function chapterDlg(r){ const i=S.st.ch,c=CH[i]; let h;
  if(c) h=`<div class="chap"><span class="lbl">${r?`Bölüm ödülü +₺${fmt(r)} · `:""}Bölüm ${i+1}</span><h2>${c.t}</h2><p>${c.x}</p><div class="obl">${c.obs.map(o=>`<div><i></i>${o.t}</div>`).join("")}</div></div><button class="btn" data-a="close">Devam et</button>`;
  else h=`<div class="chap"><span class="lbl">Bölüm ödülü +₺${fmt(r)} · Fatih tamamlandı</span><h2>Defter kapandı</h2><p>Dayının dükkânı artık senin şirketin. Hacer Abla'nın çorbası sıcak, Tuna'nın kaskı yerinde. Köprünün öbür ucunda yeni bir masa seni bekliyor: Beyoğlu.</p><div class="obl"><div><i></i>Sıradaki bölge hazırlanıyor</div></div></div><button class="btn" data-a="close">Fatih'te devam et</button>`;
  $("dlg").innerHTML=h; $("veil").classList.add("on"); }
function goalInfo(){ const w=S.st.wait; if(w&&!pendingMsg()) return {t:`${WHO[w.who].n} cevabını bekliyor`,k:"tel",w:w.who,hot:1};
  const c=CH[S.st.ch]; if(!c) return {t:"Fatih tamam · sıradaki bölge hazırlanıyor",k:"co"}; if(chReady()) return {t:`Bölüm ${S.st.ch+1} tamam · ödülü al`,k:"claim",hot:1};
  const o=c.obs.find(o=>{ const [a,b]=o.p(); return a<b; }),[a,b]=o.p(); return {t:o.t+(b>1?` · ${a}/${b}`:""),k:"co"}; }
function chapterHtml(){ const i=S.st.ch,c=CH[i]; if(!c) return `<span class="lbl sect">Hikâye</span><p class="hint">Fatih bölümleri tamam. Beyoğlu hazırlanıyor.</p>`; const rd=chReady();
  return `<span class="lbl sect">Bölüm ${i+1}/${CH.length} · ${c.t}</span><div class="crd chc${rd?" done":""}"><p class="hint" style="margin:0 0 8px;color:var(--ink);font-size:13.5px">${c.x}</p>`
    +c.obs.map(o=>{ const [a,b]=o.p(),ok=a>=b; return `<div class="li${ok?" dim":""}" style="padding:7px 0"><span class="d" style="color:${ok?"var(--cini)":"var(--mute)"}">${ok?ic("check"):ic("wait")}</span><span class="n"><b>${o.t}</b></span><span class="num mut">${b>1?a+"/"+b:""}</span></div>`; }).join("")
    +`<button class="btn xs ${rd?"gold":"ghost"} wide" data-a="chclaim" ${rd?"":"disabled"}>${rd?`Bölümü tamamla · ₺${fmt(c.r)}`:`Ödül ₺${fmt(c.r)}`}</button></div>`; }

/* ================= telefon ================= */
function pageTel(){ if(G.thread&&S.st.th[G.thread]) return threadHtml(G.thread);
  const ws=Object.keys(S.st.th).filter(w=>S.st.th[w].some(m=>m[2]<=S.t)).sort((a,b)=>{ const la=S.st.th[a].filter(m=>m[2]<=S.t).pop()[2],lb=S.st.th[b].filter(m=>m[2]<=S.t).pop()[2]; return lb-la; });
  let h=`<h2>Telefon</h2><p class="sub">Esnaf, kuryeler ve rakipler buradan yazar. Verdiğin cevaplar unutulmaz.</p>`;
  if(!ws.length) h+=`<p class="hint">Henüz mesaj yok. Birazdan biri arar.</p>`;
  for(const w of ws){ const vis=S.st.th[w].filter(m=>m[2]<=S.t),last=vis[vis.length-1],un=S.st.un[w]||0,wait=S.st.wait&&S.st.wait.who===w;
    h+=`<button class="thr" data-th="${w}">${avSvg(w,46)}<span class="n"><b>${WHO[w].n}</b><small>${last[0]==="m"?"Sen: ":""}${last[1]}</small></span>${un?`<span class="bdg">${un}</span>`:wait?`<span class="bdg w">Cevapla</span>`:""}</button>`; }
  return h; }
function threadHtml(w){ const th=S.st.th[w],vis=th.filter(m=>m[2]<=S.t),typing=vis.length<th.length,wait=S.st.wait&&S.st.wait.who===w&&!typing;
  let h=`<div class="thh"><button class="back" data-a="thback" aria-label="Geri">${ic("back")}</button>${avSvg(w,40)}<span class="n"><b>${WHO[w].n}</b><small>${WHO[w].r}</small></span></div><div class="msgs">`;
  for(const m of vis) h+=`<div class="bub ${m[0]}">${m[1]}</div>`;
  if(typing) h+=`<div class="bub t typ"><i></i><i></i><i></i></div>`;
  h+=`</div>`; if(wait){ const b=BEATS.find(x=>x.id===S.st.wait.id); h+=`<div class="chs rep">`+b.q.map((q,i)=>`<button data-rep="${i}"><b>${q.t}</b></button>`).join("")+`</div>`; }
  return h; }
function openThread(w){ G.thread=w; S.st.un[w]=0; G.scrollB=true; setTab("tel"); ui(); }

/* ================= keşif: sis ve İstanbul defteri ================= */
function initSeen(){ if(!S.seen||S.seen.length!==D.mah.length){ const dep=LL(G.depot); S.seen=D.mah.map((m,i)=>(dll(m.c,dep)<950||(S.share&&S.share[i][0]>.2))?1:0); } if(!S.book) S.book={}; }
function reveal(m){ if(m<0||S.seen[m]) return; S.seen[m]=1; S.xp+=15; toast(`Yeni mahalle keşfedildi: <b>${D.mah[m].nm}</b>`,"good"); SFX.discover(); if(map&&map.getSource("mah")){ map.getSource("mah").setData(mahFC()); map.getSource("mahL").setData(mahLFC()); } }
function mahLFC(){ return fc(D.mah.map((m,i)=>({type:"Feature",properties:{n:(S.seen&&!S.seen[i])?"?":m.nm.toLocaleUpperCase("tr-TR")},geometry:{type:"Point",coordinates:m.c}}))); }
const BOOK=[
 ["Ayasofya","537'de açıldı; bin yıl boyunca dünyanın en büyük kapalı mekânıydı.","Kubbesi denizden görünür"],["Sultanahmet","1617'de tamamlandı. Altı minaresi yüzünden zamanında epey tartışıldı.","Altı minareli"],["Topkapı Sarayı","Yaklaşık dört yüzyıl boyunca imparatorluğun yönetim merkeziydi.","Burnun ucundaki saray"],
 ["Kapalıçarşı","15. yüzyılda kuruldu; bugün binlerce dükkânıyla dünyanın en eski kapalı çarşılarından.","Çatısının altında kaybolunur"],["Süleymaniye","Mimar Sinan'ın eseri, 1557'de tamamlandı. Sinan'ın türbesi de hemen yanında.","Sinan'ın imzası"],["Mısır Çarşısı","17. yüzyıldan beri baharat kokar; adını Mısır'dan gelen vergilerden alır.","Baharat kokusu"],
 ["Galata Köprüsü","Haliç'in iki yakasını bağlar; üstünde oltalar, altında lokantalar durur.","İki yakayı bağlar"],["Sirkeci Garı","1890'da açıldı. Paris'ten gelen Orient Express'in son durağıydı.","Trenin bittiği yer"],["Fatih Camii","İlk yapı 1470'te bitti; 1766 depreminden sonra yeniden yapıldı.","İlçeye adını veren"],
 ["Yedikule Hisarı","Fatih Sultan Mehmet 1458'de, Bizans'ın Altın Kapı'sına ekleyerek yaptırdı.","Yedi kuleli"],["Yenikapı","Marmaray kazılarında burada Bizans limanı ve onlarca batık gemi bulundu.","Toprağın altından liman çıktı"],["Edirnekapı","Kara surlarının en yüksek noktası. 1453'te şehre buradan girildiği anlatılır.","Surların en yüksek kapısı"]];
function bookCheck(ll){ LANDMARKS.forEach((l,i)=>{ if(S.book[i]||dll(ll,[l[1],l[2]])>380) return; S.book[i]=1; S.xp+=25; toast(`İstanbul defteri: <b>${l[0]}</b> · bahşişler +%2`,"gold"); SFX.discover(); }); }
function bookHtml(){ const n=Object.keys(S.book).length; let h=`<span class="lbl sect">İstanbul defteri · ${n}/${BOOK.length} · bahşiş +%${n*2}</span><p class="hint" style="margin:0 0 6px">Bir yapının yakınına ilk teslimatını yapınca sayfası açılır.</p><div class="bk">`;
  BOOK.forEach((b,i)=>{ h+=S.book[i]?`<div class="on"><b>${b[0]}</b><small>${b[1]}</small></div>`:`<div><b>?</b><small>İpucu: ${b[2]}</small></div>`; }); return h+`</div>`; }

/* ================= binalar (3B) ================= */
function genBuildings(){
  let sd=34; const rnd=()=>{ sd|=0; sd=sd+0x6D2B79F5|0; let t=Math.imul(sd^sd>>>15,1|sd); t=t+Math.imul(t^t>>>7,61|t)^t; return ((t^t>>>14)>>>0)/4294967296; };
  const ox=D.bbox[0],oy=D.bbox[1],X=l=>(l-ox)*MPERLON,Y=l=>(l-oy)*MPERLAT,fs=[];
  const rings=D.fatih.map(p=>p[0]),bbs=rings.map(r=>{ let a=1e9,b=1e9,c=-1e9,d=-1e9; for(const q of r){ a=Math.min(a,q[0]);b=Math.min(b,q[1]);c=Math.max(c,q[0]);d=Math.max(d,q[1]); } return [a,b,c,d]; });
  const inF=(x,y)=>{ for(let k=0;k<rings.length;k++){ const bb=bbs[k]; if(x<bb[0]||x>bb[2]||y<bb[1]||y>bb[3]) continue; const r=rings[k]; let ins=false; for(let i=0,j=r.length-1;i<r.length;j=i++){ const xi=r[i][0],yi=r[i][1],xj=r[j][0],yj=r[j][1]; if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi) ins=!ins; } if(ins) return true; } return false; };
  const CELL=24,grid=new Map(),key=(x,y)=>Math.floor(x/CELL)*100003+Math.floor(y/CELL);
  D.ways.forEach((w,wi)=>{ const p=w[4]; for(let i=0;i<p.length-1;i++){ const ax=X(LON[p[i]]),ay=Y(LAT[p[i]]),bx=X(LON[p[i+1]]),by=Y(LAT[p[i+1]]),n=Math.max(1,Math.ceil(Math.hypot(bx-ax,by-ay)/7)); for(let s=0;s<=n;s++){ const px=ax+(bx-ax)*s/n,py=ay+(by-ay)*s/n,k=key(px,py); let arr=grid.get(k); if(!arr) grid.set(k,arr=[]); arr.push(px,py,wi); } } });
  const near=(x,y,wi,r)=>{ for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++){ const arr=grid.get(key(x+dx*CELL,y+dy*CELL)); if(!arr) continue; for(let j=0;j<arr.length;j+=3){ if(arr[j+2]===wi) continue; const a=arr[j]-x,b=arr[j+1]-y; if(a*a+b*b<r*r) return true; } } return false; };
  const bg=new Map(),bkey=(x,y)=>Math.floor(x/14)*100003+Math.floor(y/14);
  const clash=(x,y,r)=>{ for(let dx=-1;dx<=1;dx++) for(let dy=-1;dy<=1;dy++){ const arr=bg.get(bkey(x+dx*14,y+dy*14)); if(!arr) continue; for(let j=0;j<arr.length;j+=3){ const a=arr[j]-x,b=arr[j+1]-y,rr=r+arr[j+2]; if(a*a+b*b<rr*rr) return true; } } return false; };
  D.ways.forEach((w,wi)=>{ if(w[0]<2||w[3]) return; const half=w[0]===2?7.5:w[0]===3?5.5:4,p=w[4];
    for(let i=0;i<p.length-1;i++){ const ax=X(LON[p[i]]),ay=Y(LAT[p[i]]),bx=X(LON[p[i+1]]),by=Y(LAT[p[i+1]]),L=Math.hypot(bx-ax,by-ay); if(L<13) continue; const ux=(bx-ax)/L,uy=(by-ay)/L,nx=-uy,ny=ux; let s=3.5;
      while(s<L-3.5){ const wd=8+rnd()*8; if(s+wd>L-2.5) break;
        for(const side of [1,-1]){ if(rnd()<.1) continue; const dp=8+rnd()*7,off=half+1.2+dp/2,cx=ax+ux*(s+wd/2)+nx*off*side,cy=ay+uy*(s+wd/2)+ny*off*side,rad=Math.min(wd,dp)/2;
          if(near(cx,cy,wi,dp/2+4.5)||clash(cx,cy,rad*.9)) continue; const lon=ox+cx/MPERLON,lat=oy+cy/MPERLAT; if(!inF(lon,lat)) continue;
          const k=bkey(cx,cy); let arr=bg.get(k); if(!arr) bg.set(k,arr=[]); arr.push(cx,cy,rad*.9);
          const hw=wd/2-.5,hd=dp/2,ring=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd],[-hw,-hd]].map(([a,b])=>[+(ox+(cx+ux*a+nx*b)/MPERLON).toFixed(6),+(oy+(cy+uy*a+ny*b)/MPERLAT).toFixed(6)]);
          fs.push({type:"Feature",properties:{h:Math.round(7+rnd()*9+(rnd()<.07?8+rnd()*12:0)),c:Math.floor(rnd()*5)},geometry:{type:"Polygon",coordinates:[ring]}}); }
        s+=wd+(rnd()<.18?3+rnd()*7:.6); } } });
  return fc(fs); }
function skyExtra(d){ const n=1-d; map.setPaintProperty("fog","fill-color",mix("#04080e","#8b9199",d)); map.setPaintProperty("fog","fill-opacity",.66-.14*d);
  map.setLight({anchor:"viewport",position:[1.4,215,38],color:mix("#3a4c80","#fff4dc",d),intensity:.2+.32*d}); map.setPaintProperty("bld","fill-extrusion-opacity",S.gfx===0?0:.93); }
function pageFleetAll(){ return `<div class="seg two"><button class="${G.ft==="cs"?"on":""}" data-ft="cs">Kuryeler</button><button class="${G.ft==="ops"?"on":""}" data-ft="ops">Sevk kuralları</button></div>`+(G.ft==="ops"?pageOps():pageFleet()); }
function rivalCount(ri){ const l=level().l; return Math.max(1,2+(l>=4?1:0)+(l>=7?1:0)+(ri===0?(FL().defy?1:0)-(FL().expose?1:0):(FL().nosell?1:0))); }
function syncRivals(){ G.rv=mkRivals(); }
