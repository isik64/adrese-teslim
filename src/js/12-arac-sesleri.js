/* ================= araç sesleri (olaya bağlı, gerçek kayıtlar) =================
   Sürekli çalan motor sesi kaldırıldı. Sesler olaya bağlı ve kısa:
   - göreve gönderince: aracın sınıfına göre bir kez (motor: motor.mp3, panelvan/kamyonet: araba.mp3, kamyon/tır: dizel.mp3)
     ve şehir trafiği (trafik.mp3);
   - büyük araç depoda yanaşırken: üç kısa geri vites bipi (gerçekte de saf bir ton olduğu için kodla);
   - arada bir, filoda olan sınıflardan biri arkadan kısık bir kez duyulur (40-110 sn'de bir).
   Kayıt dosyası yoksa o ses sessiz geçer; kodla üretilmiş motor sesi kullanılmaz. */
const SND={files:{motor:"motor.mp3",araba:"araba.mp3",dizel:"dizel.mp3",trafik:"trafik.mp3"},buf:{},loading:{},next:0};
const vtSnd=vt=>vt==="motor"?"motor":vt==="kamyon"||vt==="tir"?"dizel":"araba";
function sndLoad(k){ const A=AC; if(!A||SND.buf[k]!==undefined||SND.loading[k]) return; SND.loading[k]=1;
  fetch(SND.files[k]).then(r=>{ if(!r.ok) throw 0; return r.arrayBuffer(); }).then(b=>A.decodeAudioData(b,buf=>{ SND.buf[k]=buf; },()=>{ SND.buf[k]=null; })).catch(()=>{ SND.buf[k]=null; }); }
function sndPlay(k,vol=.7,maxDur=0){ if(S.vsnd===0) return; const A=ac(); if(!A) return; sndLoad(k); const b=SND.buf[k]; if(!b) return;
  try{ const s=A.createBufferSource(),g=A.createGain(),t=A.currentTime; s.buffer=b; g.gain.value=vol; s.connect(g); g.connect(MG); s.start(t);
    if(maxDur&&b.duration>maxDur){ g.gain.setValueAtTime(vol,t+maxDur-.4); g.gain.linearRampToValueAtTime(0,t+maxDur); s.stop(t+maxDur+.05); } }catch(e){} }
function reverseBeep(){ if(S.vsnd===0) return; const A=ac(); if(!A) return; const t=A.currentTime; for(let i=0;i<3;i++){ tone(1040,t+i*.5,.24,{type:"square",vol:.02}); tone(2080,t+i*.5,.2,{vol:.006}); } }
function dispatchSound(vt){ sndPlay(vtSnd(vt),.75,4); setTimeout(()=>sndPlay("trafik",.35,5),250); }
/* arada bir arkadan geçen tek bir motor sesi */
function vehSound(dt){ if(!S.sound||S.vsnd===0||G.tab!=="map"||document.hidden||!G.gest) return;
  if(!SND.next){ SND.next=S.t+R(40,110); for(const k in SND.files) if(AC) sndLoad(k); return; }
  if(S.t<SND.next) return; SND.next=S.t+R(40,110);
  const vts=[...new Set(G.cs.filter(c=>c.s.dr>=0&&(c.path||c.away)).map(c=>c.s.vt))]; if(!vts.length) return; sndPlay(vtSnd(pick(vts)),.28,3.5); }
