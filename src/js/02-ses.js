/* ================= ses ================= */
let AC=null,MG=null;
/* iPhone: ses oturumu "playback" olursa yan taraftaki sessiz anahtarı web sesini kesmez (iOS 17+).
   Ses sistemi parmak kalkınca (touchend/click) açılır; parmak değdiği anda açılırsa bazı iOS sürümlerinde kilitli kalır. */
function audioSessionPlayback(){ try{ if(navigator.audioSession&&navigator.audioSession.type!=="playback") navigator.audioSession.type="playback"; }catch(e){} }
function audioUnlock(){ G.gest=true; if(!S.sound) return; audioSessionPlayback(); const A=ac(); if(!A) return; if(A.state!=="running") A.resume();
  if(!G.unlocked){ G.unlocked=1; try{ const b=A.createBuffer(1,1,22050),s=A.createBufferSource(); s.buffer=b; s.connect(A.destination); s.start(0); }catch(e){} } }
for(const ev of ["touchend","click","keydown"]) document.addEventListener(ev,audioUnlock,true);
function ac(){ if(!S.sound||!G.gest) return null; try{ if(!AC){ audioSessionPlayback(); AC=new (window.AudioContext||window.webkitAudioContext)(); MG=AC.createGain(); MG.gain.value=.85; const cp=AC.createDynamicsCompressor(); MG.connect(cp); cp.connect(AC.destination); }
  if(AC.state==="suspended") AC.resume(); loadKasa(); return AC; }catch(e){ return null; } }
/* gerçek kasa sesi (kasa.mp3, oyuncunun gönderdiği kayıt, başındaki sessizlik kırpıldı): ₺1.000 ve üstü kazançta çalar */
let KASA=null,kasaLoading=false;
function loadKasa(){ if(KASA||kasaLoading||!AC) return; kasaLoading=true;
  fetch("kasa.mp3").then(r=>r.arrayBuffer()).then(b=>AC.decodeAudioData(b,buf=>{ KASA=buf; },()=>{ kasaLoading=false; })).catch(()=>{ kasaLoading=false; }); }
function playKasa(){ const A=ac(); if(!A||!KASA) return false; try{ const s=A.createBufferSource(),g=A.createGain(); g.gain.value=.95; s.buffer=KASA; s.connect(g); g.connect(MG); s.start(); return true; }catch(e){ return false; } }
function payday(n){ if(n>=1000){ if(!playKasa()) SFX.cash(); buzz(25); } else SFX.coin(); }
function tone(f,t,d,o={}){ const os=AC.createOscillator(),g=AC.createGain(); os.type=o.type||"sine"; os.frequency.setValueAtTime(f,t); if(o.to) os.frequency.exponentialRampToValueAtTime(o.to,t+d);
  g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(o.vol||.1,t+(o.a||.006)); g.gain.exponentialRampToValueAtTime(.0005,t+d); os.connect(g); g.connect(MG); os.start(t); os.stop(t+d+.03); }
let NB=null;
function noise(t,d,o={}){ if(!NB){ NB=AC.createBuffer(1,AC.sampleRate*.5,AC.sampleRate); const ch=NB.getChannelData(0); for(let i=0;i<ch.length;i++) ch[i]=Math.random()*2-1; }
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain(); s.buffer=NB; f.type=o.type||"bandpass"; f.frequency.setValueAtTime(o.freq||2500,t); if(o.to) f.frequency.exponentialRampToValueAtTime(o.to,t+d); f.Q.value=o.q||1;
  g.gain.setValueAtTime(o.vol||.1,t); g.gain.exponentialRampToValueAtTime(.0005,t+d); s.connect(f); f.connect(g); g.connect(MG); s.start(t); s.stop(t+d+.02); }
const bell=(t,fs,d,vol)=>fs.forEach((f,i)=>tone(f,t,d*(1-i*.14),{vol:vol/(1+i*.7),type:i?"sine":"triangle"}));
const fx=fn=>()=>{ const A=ac(); if(!A) return; try{ fn(A.currentTime); }catch(e){} };
const SFX={
  tap:fx(t=>{ noise(t,.022,{vol:.05,freq:3200,type:"highpass"}); tone(1500,t,.035,{to:700,vol:.035}); }),                      // parmak tıkı
  accept:fx(t=>{ tone(523,t,.09,{type:"triangle",vol:.08}); tone(784,t+.075,.16,{type:"triangle",vol:.08}); }),                 // iş verildi
  pick:fx(t=>{ tone(190,t,.1,{to:85,vol:.16}); noise(t,.05,{vol:.05,freq:700,type:"lowpass"}); }),                               // paket alındı
  cash:fx(t=>{   // yazar kasa: kol sesi, bozuk para şıkırtısı, zil
    noise(t,.05,{vol:.13,freq:900,type:"lowpass"}); tone(120,t,.07,{to:55,vol:.12});
    noise(t+.03,.24,{vol:.06,freq:7500,type:"highpass"});
    for(let i=0;i<11;i++){ const f=3400+Math.random()*4200,st=t+.03+Math.random()*.2; tone(f,st,.05+Math.random()*.06,{vol:.035,type:i%2?"triangle":"sine"}); }
    bell(t+.13,[2093,3136,4186,5274],.95,.085); bell(t+.2,[2637,3951,5274],.8,.05); }),
  coin:fx(t=>{ tone(1568,t,.07,{vol:.06}); tone(2093,t+.06,.2,{vol:.06}); }),
  bad:fx(t=>{ tone(196,t,.2,{to:130,type:"sawtooth",vol:.045}); tone(147,t+.13,.26,{to:98,type:"sawtooth",vol:.045}); }),
  msg:fx(t=>{ tone(880,t,.13,{vol:.09}); tone(1175,t+.1,.28,{vol:.085}); tone(2350,t+.1,.12,{vol:.02}); }),                      // mesaj geldi
  send:fx(t=>{ tone(600,t,.09,{to:1200,vol:.05}); }),
  win:fx(t=>{ [523,659,784,1047].forEach((f,i)=>tone(f,t+i*.085,.3,{type:"triangle",vol:.08})); tone(2093,t+.34,.5,{vol:.03}); }),
  chapter:fx(t=>{ [392,523,659,784].forEach((f,i)=>tone(f,t+i*.05,1.3,{type:"triangle",vol:.06})); bell(t+.3,[1568,2349,3136],1.2,.05); noise(t,.5,{vol:.03,freq:500,to:5000}); }),
  alert:fx(t=>{ for(let i=0;i<2;i++){ tone(1245,t+i*.14,.09,{type:"square",vol:.03}); tone(1661,t+i*.14,.09,{vol:.05}); } }),   // fırsat, karar
  steal:fx(t=>{ tone(660,t,.28,{to:290,type:"triangle",vol:.07}); }),
  fuel:fx(t=>{ [300,360,440].forEach((f,i)=>tone(f,t+i*.09,.12,{to:f*1.25,vol:.08})); }),
  discover:fx(t=>{ [659,988,1319].forEach((f,i)=>tone(f,t+i*.11,.9,{vol:.06})); noise(t,.6,{vol:.025,freq:6000,type:"highpass"}); }),
  sheet:fx(t=>{ noise(t,.12,{vol:.035,freq:900,to:3500}); })
};
const buzz=ms=>{ try{ if(navigator.vibrate) navigator.vibrate(ms); }catch(e){} };
