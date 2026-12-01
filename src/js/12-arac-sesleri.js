/* ================= araç sesleri =================
   Ekranın ortasına yakın en fazla 3 araç duyulur. Yaklaşırken ses yükselir ve incelir, yanından geçip
   uzaklaşırken kalınlaşıp söner (Doppler). Motor vızıltılı, panelvan ve kamyonet benzinli araba,
   kamyon ve tır dizel takırtılı. Depoda yükleme yapan büyük araç geri vites uyarısı öter.
   Yalnızca filoda olan araç sınıfları duyulur; rakip kuryeler motor sesiyle geçer. */
const VPROF={motor:{f:[82,128],lp:1500,vol:.05,am:0,o2:.35},panelvan:{f:[50,74],lp:760,vol:.06,am:0,o2:.2},kamyonet:{f:[45,66],lp:660,vol:.065,am:.1,o2:.2},
  kamyon:{f:[31,45],lp:430,vol:.085,am:.35,o2:.15},tir:{f:[26,39],lp:380,vol:.095,am:.4,o2:.15}};
const VS={voices:[],acc:0,beep:0,on:false};
function mkVoice(A){ const o1=A.createOscillator(),o2=A.createOscillator(),o2g=A.createGain(),lp=A.createBiquadFilter(),am=A.createGain(),g=A.createGain(),lfo=A.createOscillator(),lfoG=A.createGain();
  o1.type="sawtooth"; o2.type="square"; lp.type="lowpass"; lp.Q.value=2; g.gain.value=0; am.gain.value=1; lfo.frequency.value=13; lfoG.gain.value=0; o2g.gain.value=.25;
  o1.connect(lp); o2.connect(o2g); o2g.connect(lp); lp.connect(am); am.connect(g); g.connect(MG); lfo.connect(lfoG); lfoG.connect(am.gain);
  o1.start(); o2.start(); lfo.start(); return {o1,o2,o2g,lp,g,lfo,lfoG,id:null,pd:null}; }
function vsQuiet(){ if(!VS.on||!AC) return; const t=AC.currentTime; for(const v of VS.voices){ v.g.gain.setTargetAtTime(0,t,.12); v.id=null; } VS.on=false; }
function vehSound(dt){
  if(!S.sound||S.vsnd===0||G.tab!=="map"||document.hidden||!map||!G.gest){ vsQuiet(); return; }
  VS.acc+=dt; if(VS.acc<.08) return; const step=VS.acc; VS.acc=0;
  const A=ac(); if(!A) return; if(!VS.voices.length) for(let i=0;i<3;i++) VS.voices.push(mkVoice(A));
  VS.on=true; const t=A.currentTime,ce=map.getCenter(),z=map.getZoom(),R=Math.max(60,Math.min(3000,260*Math.pow(2,16-z)));
  const near=[];
  for(const c of G.cs){ if(c.away&&!c.hp) continue; const d=Math.hypot((c.lon-ce.lng)*MPERLON,(c.lat-ce.lat)*MPERLAT); if(d>R) continue;
    const mov=!c.away?!!(c.path&&!c.dwell&&!inShop(c)&&!(c.hold&&S.t<c.hold)):true; const idle=!mov&&c.s.vt!=="motor"&&c.dwell&&/load|unload/.test(c.dwell.stop.type);
    if(!mov&&!idle) continue; near.push({id:"c"+c.s.id,vt:c.s.vt,d,mov,idle,fol:G.follow&&c===G.cs[G.cur]}); }
  for(let i=0;i<G.rv.length;i++){ const v=G.rv[i]; if(!v.path) continue; const d=Math.hypot((v.lon-ce.lng)*MPERLON,(v.lat-ce.lat)*MPERLAT); if(d<R) near.push({id:"r"+i,vt:"motor",d,mov:true,riv:1}); }
  near.sort((a,b)=>a.d-b.d); const pick3=near.slice(0,3);
  for(const v of VS.voices) if(!pick3.some(p=>p.id===v.id)){ if(v.id) v.g.gain.setTargetAtTime(0,t,.15); v.id=null; v.pd=null; }
  let beepG=0;
  for(const p of pick3){ let v=VS.voices.find(x=>x.id===p.id)||VS.voices.find(x=>!x.id); if(!v) continue; if(v.id!==p.id){ v.id=p.id; v.pd=null; }
    const P=VPROF[p.vt]||VPROF.motor,vr=v.pd==null?0:(p.d-v.pd)/step; v.pd=p.d;
    const dop=Math.max(.72,Math.min(1.35,1-vr/(R*1.1))),base=p.mov?P.f[1]:P.f[0]*.9,f=base*dop,near1=1-p.d/R,gain=P.vol*near1*near1*(p.mov?1:.5)*(p.riv?.6:1)*(p.fol?.3:1);   // takip edilen araç hep ortada; kısık kalsın, geçenler duyulsun
    v.o1.frequency.setTargetAtTime(f,t,.06); v.o2.frequency.setTargetAtTime(f*2.01,t,.06); v.o2g.gain.setTargetAtTime(P.o2,t,.1);
    v.lp.frequency.setTargetAtTime(P.lp*(.7+.6*near1)*dop,t,.08); v.lfoG.gain.setTargetAtTime(P.am,t,.1); v.lfo.frequency.setTargetAtTime(p.mov?14:9,t,.1);
    v.g.gain.setTargetAtTime(gain,t,.09);
    if(p.idle) beepG=Math.max(beepG,near1); }
  // geri vites uyarısı: bip... bip... (depoda yanaşan büyük araç)
  if(beepG>0){ VS.beep+=step; if(VS.beep>=.9){ VS.beep=0; tone(1040,t,.24,{type:"square",vol:.022*beepG}); tone(2080,t,.2,{vol:.006*beepG}); } } else VS.beep=.8; }
