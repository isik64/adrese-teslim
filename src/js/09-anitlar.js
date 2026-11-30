/* ================= anıtlar: camiler ve tarihî yapılar (3B siluet) =================
   MapLibre yalnızca dik bloklar çizebiliyor (fill-extrusion, taban ve tavan yüksekliği).
   Kubbe: üst üste küçülen halkalar. Minare: ince gövde, şerefe halkaları, kurşun külah.
   Ölçüler gerçeğe yakın (metre); konum ve yön elle girildi, birebir model değil. */
const LMC={tas:"#e6dece",tas2:"#d8cdb8",kursun:"#8d99a6",kulah:"#7a8694",altin:"#e8b64c",pembe:"#d49a78",sur:"#b8a27f",kemer:"#c2a782",cati:"#a7a094",bina:"#d7c7aa"};
function lmGeo(){
  const fs=[],X=[];   // X: üretilen binaların girmeyeceği daireler [lon,lat,r]
  let O=null,cb=0,sb=0;   // yerel çerçeve: x sağ, y ileri (kıble yönü), metre
  const at=(lon,lat,brg)=>{ O=[lon,lat]; const a=brg*Math.PI/180; cb=Math.cos(a); sb=Math.sin(a); };
  const P=(x,y)=>{ const e=x*cb+y*sb,n=-x*sb+y*cb; return [+(O[0]+e/MPERLON).toFixed(7),+(O[1]+n/MPERLAT).toFixed(7)]; };
  const poly=(pts,b,h,c)=>{ const r=pts.map(([x,y])=>P(x,y)); r.push(r[0]); fs.push({type:"Feature",properties:{b:+b.toFixed(2),h:+h.toFixed(2),c},geometry:{type:"Polygon",coordinates:[r]}}); };
  const box=(x,y,w,d,b,h,c)=>poly([[x-w/2,y-d/2],[x+w/2,y-d/2],[x+w/2,y+d/2],[x-w/2,y+d/2]],b,h,c);
  const circ=(x,y,r,n=18,a0=0,a1=Math.PI*2)=>{ const o=[],full=a1-a0>=6.28; for(let i=0;i<(full?n:n+1);i++){ const a=a0+(a1-a0)*i/n; o.push([x+Math.cos(a)*r,y+Math.sin(a)*r]); } if(!full) o.push([x,y]); return o; };
  const cyl=(x,y,r,b,h,c,n)=>poly(circ(x,y,r,n||(r>6?22:r>2.5?14:8)),b,h,c);
  const alem=(x,y,h,s=1)=>{ cyl(x,y,.35*s,h,h+2.2*s,LMC.altin,6); cyl(x,y,.75*s,h+.6*s,h+1.1*s,LMC.altin,6); };
  // kubbe: tabanı hb, yarıçapı r, yükseklik oranı k; yarım kubbe için yön açısı verilir
  const dome=(x,y,r,hb,k=.95,c=LMC.kursun,steps=7,half=null)=>{ for(let i=0;i<steps;i++){ const t0=i/steps*Math.PI/2,t1=(i+1)/steps*Math.PI/2,rr=r*Math.cos(t0+(t1-t0)*.35);
      const b=hb+r*k*Math.sin(t0),h=hb+r*k*Math.sin(t1)+.05; if(half==null) cyl(x,y,rr,b,h,c,r>6?24:14); else poly(circ(x,y,rr,12,half-Math.PI/2,half+Math.PI/2),b,h,c); }
    if(half==null) alem(x,y,hb+r*k,r>8?1.3:.8); };
  // minare: gövde, şerefeler, külah
  const minare=(x,y,h,n=2,r=2.3)=>{ box(x,y,r*2+1.6,r*2+1.6,0,h*.14,LMC.tas2); cyl(x,y,r,0,h*.8,LMC.tas,10);
    const fr=n===1?[.64]:n===2?[.52,.68]:[.44,.58,.72]; for(const f of fr){ const z=h*f; cyl(x,y,r+1.1,z,z+1.4,LMC.tas2,10); }
    const z0=h*.8,st=5; for(let i=0;i<st;i++){ const rr=r*(1-i/st)+.15; cyl(x,y,rr,z0+(h-z0)*i/st,z0+(h-z0)*(i+1)/st,LMC.kulah,8); } alem(x,y,h,.7); };
  const ex=(lon,lat,r)=>X.push([lon,lat,r]);
  // klasik Osmanlı selâtin camisi: harim + kubbe + yarım kubbeler + avlu + minareler
  function cami(o){ at(o.ll[0],o.ll[1],o.brg??150); const W=o.w,Dp=o.d,wh=o.wall||W*.36;
    box(0,0,W,Dp,0,wh,LMC.tas);
    const r=o.r,hb=o.hb||wh+r*.75; cyl(0,0,r*1.05,wh,hb,LMC.tas2,24); dome(0,0,r,hb,o.k||.9);
    for(const [dx,dy,a] of (o.semi||[]).map(s=>s==="f"?[0,r,Math.PI/2]:s==="b"?[0,-r,-Math.PI/2]:s==="l"?[-r,0,Math.PI]:[r,0,0])) dome(dx,dy,r,hb-r*.55,o.k||.9,LMC.kursun,6,a);
    const cr=o.cr||r*.42; if(o.corner) for(const sx of [-1,1]) for(const sy of [-1,1]) { dome(sx*(r+cr*.9),sy*(r+cr*.9),cr,wh,.85,LMC.kursun,4); cyl(sx*(r+cr*.9),sy*(r+cr*.9),cr*.5,wh,wh+cr*1.3,LMC.tas2,8); }
    if(o.court){ const cd=o.court, cy=-Dp/2-cd/2; box(0,cy,W,cd,0,7.5,LMC.tas2);
      const nx=Math.max(3,Math.round(W/9.5)),ny=Math.max(3,Math.round(cd/9.5));
      for(let i=0;i<nx;i++) for(const yy of [cy-cd/2+3.8,cy+cd/2-3.8]) dome(-W/2+3.8+(W-7.6)*i/(nx-1),yy,2.9,7.5,.8,LMC.kursun,3);
      for(let j=1;j<ny-1;j++) for(const xx of [-W/2+3.8,W/2-3.8]) dome(xx,cy-cd/2+3.8+(cd-7.6)*j/(ny-1),2.9,7.5,.8,LMC.kursun,3);
      cyl(0,cy,3.2,0,4,LMC.tas2,10); dome(0,cy,3.6,4,.7,LMC.kursun,3); }
    for(const m of o.min) minare(m[0],m[1],m[2],m[3]||2);
    ex(o.ll[0],o.ll[1],Math.max(W,Dp+(o.court||0))*.85+12); }
  cami({ll:[28.97685,41.00535],brg:152,w:53,d:51,wall:21,r:11.7,hb:31,k:1,semi:["f","b","l","r"],corner:1,cr:5.4,court:56,
    min:[[-28.5,-27.5,64,3],[28.5,-27.5,64,3],[-28.5,27,64,3],[28.5,27,64,3],[-28.5,-82,58,2],[28.5,-82,58,2]]});            // Sultanahmet: altı minare
  cami({ll:[28.96395,41.01608],brg:150,w:58,d:58,wall:22,r:13.2,hb:39,k:1,semi:["f","b"],corner:1,cr:5,court:46,
    min:[[-31,-31,76,3],[31,-31,76,3],[-31,-77,56,2],[31,-77,56,2]]});                                                   // Süleymaniye: dört minare
  cami({ll:[28.94975,41.01945],brg:150,w:50,d:50,wall:19,r:13,hb:34,k:.95,semi:["f","b","l","r"],corner:1,cr:4.2,court:44,min:[[-27,-27,60,2],[27,-27,60,2]]});   // Fatih Camii
  cami({ll:[28.97135,41.01705],brg:150,w:41,d:41,wall:17,r:8.7,hb:27,k:1,semi:["f","b","l","r"],corner:1,cr:3.6,court:38,min:[[-22,-22,62,3],[22,-22,62,3]]});      // Yeni Cami
  cami({ll:[28.95515,41.01412],brg:150,w:38,d:38,wall:16,r:9.5,hb:26,k:1,semi:["f","b","l","r"],corner:1,cr:3.6,court:38,min:[[-21,-21,55,2],[21,-21,55,2]]});      // Şehzade
  cami({ll:[28.96445,41.01035],brg:150,w:40,d:40,wall:16,r:8.9,hb:26,k:1,semi:["f","b"],court:36,min:[[-39,-4,52,2],[39,-4,52,2]]});                                // Beyazıt: kanatların ucunda iki minare
  cami({ll:[28.9708,41.01115],brg:150,w:36,d:36,wall:20,r:12.9,hb:27,k:1,semi:[],court:30,min:[[-21,-20,58,2],[21,-20,58,2]]});                                      // Nuruosmaniye: tek büyük kubbe
  cami({ll:[28.93605,41.0293],brg:150,w:30,d:30,wall:24,r:10,hb:28,k:.95,semi:[],min:[[-17,-15,50,1]]});                                                           // Mihrimah Sultan, Edirnekapı
  // Ayasofya: pembe gövde, alçak geniş kubbe, iki yarım kubbe, payandalar, dört farklı minare
  at(28.98005,41.00855,118); box(0,0,70,72,0,28,LMC.pembe); cyl(0,0,16.6,28,40,LMC.pembe,28); for(let i=0;i<20;i++){ const a=i/20*Math.PI*2; box(Math.cos(a)*16.4,Math.sin(a)*16.4,1.6,1.6,28,41,LMC.pembe); }
  dome(0,0,15.6,40,.72,LMC.kursun,8); dome(0,15.6,15.6,30,.8,LMC.kursun,6,Math.PI/2); dome(0,-15.6,15.6,30,.8,LMC.kursun,6,-Math.PI/2);
  dome(0,33,7,26,.8,LMC.kursun,4,Math.PI/2); dome(0,-33,7,26,.8,LMC.kursun,4,-Math.PI/2);
  for(const sx of [-1,1]) for(const y of [-22,-8,8,22]) box(sx*30,y,10,7,0,38,LMC.pembe);
  box(0,-44,56,10,0,15,LMC.pembe);
  minare(-38,-40,60,1,2.6); minare(38,-40,60,1,2.6); minare(-36,40,58,1,2.4); minare(36,40,62,1,2.2);
  ex(28.98005,41.00855,75);
  // Galata Kulesi (Beyoğlu yakası): taş silindir, seyir balkonu, sivri kurşun külah
  at(28.97412,41.02559,0); cyl(0,0,8.5,0,49,LMC.tas2,22); cyl(0,0,9.6,49,50.6,LMC.tas,22); cyl(0,0,8.3,50.6,54,LMC.tas,22);
  for(let i=0;i<7;i++) cyl(0,0,8.6*(1-i/7)+.2,54+i*1.75,54+(i+1)*1.75,LMC.kulah,16); alem(0,0,66.2,.9);
  // Kapalıçarşı: alçak çarşı kitlesi ve kurşun kubbe tarlası
  at(28.96805,41.01075,165); box(0,0,190,130,0,8,LMC.cati);
  for(let i=0;i<14;i++) for(let j=0;j<9;j++){ const x=-85+i*13,y=-56+j*14; if((i*7+j*3)%11===0) continue; dome(x,y,4.2,8,.75,LMC.kursun,3); }
  box(-18,6,36,26,0,10,LMC.tas2); for(let i=0;i<5;i++) for(let j=0;j<3;j++) dome(-32+i*7,-2+j*8,3.4,10,.9,LMC.kursun,3);   // İç Bedesten
  ex(28.96805,41.01075,120);
  // Topkapı Sarayı: Adalet Kulesi, Babüsselam'ın iki kulesi, mutfak bacaları, alçak köşkler
  at(28.98335,41.0118,135); box(-30,0,60,40,0,9,LMC.tas); box(40,10,70,30,0,8,LMC.tas); box(0,-55,110,18,0,10,LMC.tas2);
  box(-10,0,9,9,0,22,LMC.tas); cyl(-10,0,5,22,30,LMC.tas,8); for(let i=0;i<6;i++) cyl(-10,0,5.4*(1-i/6)+.2,30+i*2,32+i*2,LMC.kulah,8); alem(-10,0,42,.7);
  for(const x of [-6,6]){ at(28.98225,41.0108,135); cyl(x,0,4.6,0,16,LMC.tas,10); for(let i=0;i<6;i++) cyl(x,0,5*(1-i/6)+.2,16+i*1.6,17.6+i*1.6,LMC.kulah,10); alem(x,0,25.6,.6); }
  at(28.98335,41.0118,135); for(let i=0;i<8;i++){ box(-50+i*9,-30,7,7,0,10,LMC.tas2); cyl(-50+i*9,-30,1.6,10,15,LMC.tas2,8); dome(-50+i*9,-30,3,10,.8,LMC.kursun,3); }
  for(let i=0;i<5;i++) dome(30+i*9,10,4,8,.8,LMC.kursun,3);
  ex(28.98335,41.0118,95);
  // Bozdoğan Kemeri: iki katlı taş kemerler
  { const pts=[[28.96115,41.01338],[28.95436,41.01462],[28.95315,41.01735]],H=[15,26,13]; let tot=0; const L=[];
    for(let i=0;i<pts.length-1;i++){ const dx=(pts[i+1][0]-pts[i][0])*MPERLON,dy=(pts[i+1][1]-pts[i][1])*MPERLAT; L.push(Math.hypot(dx,dy)); }
    for(let i=0;i<pts.length-1;i++){ const [a,b2]=[pts[i],pts[i+1]],brg=Math.atan2((b2[0]-a[0])*MPERLON,(b2[1]-a[1])*MPERLAT)*180/Math.PI; at(a[0],a[1],brg);
      for(let s=0;s<L[i];s+=10.5){ const f=s/L[i],h=H[i]+(H[i+1]-H[i])*f; box(0,s+2.2,7.8,4.4,0,h-3.2,LMC.kemer); box(0,s+5.25,7.8,10.5,h*.5,h*.5+2.2,LMC.kemer); box(0,s+5.25,8.2,10.5,h-3.2,h,LMC.kemer); }
      tot+=L[i]; }
    for(const p of pts) ex(p[0],p[1],40); ex(28.9578,41.014,60); ex(28.9535,41.0160,40); }
  // Galata Köprüsü: güverte ve ortadaki dört kule
  { const a=[28.97195,41.01825],b2=[28.97452,41.02185],brg=Math.atan2((b2[0]-a[0])*MPERLON,(b2[1]-a[1])*MPERLAT)*180/Math.PI,L=Math.hypot((b2[0]-a[0])*MPERLON,(b2[1]-a[1])*MPERLAT);
    at(a[0],a[1],brg); for(const sx of [-1,1]) box(sx*21,L/2,1.2,L,0,1.6,"#aab4bf"); for(const sx of [-1,1]) for(const y of [L/2-28,L/2+28]) { box(sx*18,y,7,7,4.2,13,"#c9ced4"); box(sx*18,y,8,8,13,14,"#8d99a6"); } }
  // Kara surları: Marmara'dan Haliç'e kuleli sur (ilçe sınırını izler) ve Yedikule
  { const ring=D.fatih.reduce((a,p)=>p[0].length>a.length?p[0]:a,[]); let i0=-1,i1=-1,b0=1e9,b1=1e9;
    ring.forEach((q,i)=>{ const d0=Math.hypot((q[0]-28.9199)*MPERLON,(q[1]-40.9889)*MPERLAT),d1=Math.hypot((q[0]-28.9417)*MPERLON,(q[1]-41.0397)*MPERLAT); if(d0<b0){b0=d0;i0=i;} if(d1<b1){b1=d1;i1=i;} });
    let path=[]; if(i0>=0&&i1>=0){ const n=ring.length; const f=[],bk=[]; for(let i=i0;;i=(i+1)%n){ f.push(ring[i]); if(i===i1||f.length>n) break; } for(let i=i0;;i=(i-1+n)%n){ bk.push(ring[i]); if(i===i1||bk.length>n) break; } path=f.length<bk.length?f:bk; }
    let carry=0; for(let i=0;i<path.length-1;i++){ const a=path[i],b2=path[i+1],dx=(b2[0]-a[0])*MPERLON,dy=(b2[1]-a[1])*MPERLAT,L=Math.hypot(dx,dy); if(L<1) continue; const brg=Math.atan2(dx,dy)*180/Math.PI;
      at(a[0],a[1],brg); box(16,L/2,4.5,L+2,0,11,LMC.sur); box(16,L/2,5.5,L+2,11,12.2,LMC.sur);
      let s=carry; for(;s<L;s+=58){ box(16,s,11,11,0,19,LMC.sur); box(16,s,12,12,19,20.5,LMC.sur); } carry=s-L; } }
  at(28.92255,40.99335,0); { const pts=[]; for(let i=0;i<5;i++){ const a=Math.PI/2+i*Math.PI*2/5; pts.push([Math.cos(a)*62,Math.sin(a)*62]); }
    for(let i=0;i<5;i++){ const a=pts[i],b2=pts[(i+1)%5]; poly([[a[0]-2,a[1]],[b2[0]-2,b2[1]],[b2[0]+2,b2[1]],[a[0]+2,a[1]]],0,15,LMC.sur); cyl(a[0],a[1],8.5,0,28,LMC.sur,14); for(let k=0;k<5;k++) cyl(a[0],a[1],8.8*(1-k/5)+.3,28+k*2,30+k*2,LMC.kulah,12); }
    box(-70,-10,14,14,0,24,LMC.tas); box(-70,22,14,14,0,24,LMC.tas); ex(28.92255,40.99335,90); }
  return {fc:fc(fs),ex:X};
}
let LMX=null;
const lmBlocked=(lon,lat)=>{ if(!LMX) return false; for(const e of LMX){ const dx=(lon-e[0])*MPERLON,dy=(lat-e[1])*MPERLAT; if(dx*dx+dy*dy<e[2]*e[2]) return true; } return false; };
