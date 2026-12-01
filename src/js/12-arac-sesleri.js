/* ================= araç sesleri, şehir trafiği, akşam ezanı (gerçek kayıtlar) =================
   - Göreve gönderince: aracın sınıfına göre kayıt (motor.mp3, araba.mp3, dizel.mp3; dosya yoksa sessiz) ve kısa trafik.
   - Şehir trafiği: harita 3B binaların göründüğü yakınlığa (zoom 14,2) gelince araya serpiştirilir; 15-35 sn'de bir,
     kaydın rastgele bir yerinden 5-9 sn'lik parça. Yaklaştıkça yükselir.
   - Akşam ezanı: oyun saati 18:00'de, güneş batmaya başlarken, günde bir kez. Yakındaysan duyulur, tepeden bakarken çok kısık.
     Kayıt: ilk 15 sn ve son 30 sn (oyuncunun gönderdiği yayın kaydından).
   - Büyük araç depoda yüklenirken üç kısa geri vites bipi (kodla; gerçekte de düz bir ton). */
const SND={files:{motor:"motor.mp3",araba:"araba.mp3",dizel:"dizel.mp3",trafik:"trafik-ortam.mp3",ezan:"ezan.mp3"},buf:{},loading:{},next:0,tnext:0,ez:null};
const vtSnd=vt=>vt==="motor"?"motor":vt==="kamyon"||vt==="tir"?"dizel":"araba";
function sndLoad(k){ const A=AC; if(!A||SND.buf[k]!==undefined||SND.loading[k]) return; SND.loading[k]=1;
  fetch(SND.files[k]).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(b=>A.decodeAudioData(b,buf=>{ SND.buf[k]=buf; },()=>{ SND.buf[k]=null; })).catch(()=>{ SND.buf[k]=null; }); }
/* kayıt çal: vol ses, dur süre (0 = tamamı), off başlangıç (null = rastgele), fade giriş/çıkış */
function sndPlay(k,vol=.7,dur=0,off=0,fade=.4){ if(S.vsnd===0) return null; const A=ac(); if(!A) return null; sndLoad(k); const b=SND.buf[k]; if(!b) return null;
  try{ const s=A.createBufferSource(),g=A.createGain(),t=A.currentTime; let o=off==null?Math.random()*Math.max(0,b.duration-dur-.1):off; const d=dur?Math.min(dur,b.duration-o):b.duration-o;
    s.buffer=b; s.connect(g); g.connect(MG); g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+fade); g.gain.setValueAtTime(vol,t+Math.max(fade,d-fade)); g.gain.linearRampToValueAtTime(0,t+d);
    s.start(t,o,d+.05); return {s,g,end:t+d}; }catch(e){ return null; } }
function reverseBeep(){ if(S.vsnd===0) return; const A=ac(); if(!A) return; const t=A.currentTime; for(let i=0;i<3;i++){ tone(1040,t+i*.5,.24,{type:"square",vol:.02}); tone(2080,t+i*.5,.2,{vol:.006}); } }
function dispatchSound(vt){ sndPlay(vtSnd(vt),.75,4,0); setTimeout(()=>sndPlay("trafik",.3*nearF(),4,null,.6),250); }
/* yakınlık: 3B binalar 14,2'de belirir; 12'nin altında tepeden bakış */
const nearF=()=>!map?0:Math.max(0,Math.min(1,(map.getZoom()-12)/(15.2-12)));
function vehSound(dt){
  if(!S.sound||S.vsnd===0||document.hidden||!G.gest||!map) { if(SND.ez&&AC){ SND.ez.g.gain.setTargetAtTime(0,AC.currentTime,.3); } return; }
  if(AC&&!SND.all){ SND.all=1; for(const k in SND.files) sndLoad(k); }
  if(!SND.next){ SND.next=S.t+R(40,110); SND.tnext=S.t+R(5,12); return; }
  const z=map.getZoom(),onMap=G.tab==="map";
  // akşam ezanı: oyun saati 18:00-18:30 arasında günde bir kez başlar; ses yakınlığa göre sürekli ayarlanır
  const h=clockMin()/60,gd=gameDay();
  if(h>=18&&h<18.5&&S.ezanDay!==gd&&!SND.ez&&SND.buf.ezan){ SND.ez=sndPlay("ezan",.05,0,0,1.5); if(SND.ez) S.ezanDay=gd; }
  if(SND.ez&&AC){ if(AC.currentTime>SND.ez.end) SND.ez=null; else { const v=onMap?(z<12?.04:.04+.76*Math.pow(nearF(),1.6)):.03; SND.ez.g.gain.setTargetAtTime(v,AC.currentTime,.4); } }
  if(!onMap) return;
  // şehir trafiği: yalnızca binalar görünecek kadar yakındayken, ezan okunurken susar
  if(z>=14.2&&!SND.ez&&S.t>=SND.tnext){ SND.tnext=S.t+R(15,35); sndPlay("trafik",.22+.4*Math.min(1,(z-14.2)/2),R(5,9),null,1.2); }
  // arada bir arkadan geçen tek bir araç (dosyası varsa)
  if(S.t>=SND.next){ SND.next=S.t+R(40,110); const vts=[...new Set(G.cs.filter(c=>c.s.dr>=0&&(c.path||c.away)).map(c=>c.s.vt))]; if(vts.length&&z>=13.5) sndPlay(vtSnd(pick(vts)),.28*nearF(),3.5,0); } }
