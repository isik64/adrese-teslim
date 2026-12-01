/* ================= anayol: bütün İstanbul'un ana yol ağı ve şehir dışına giden araçlar =================
   Fatih'in sokak ağı ayrıntılı kalır; Fatih'ten çıkan araç, çıkış kapısından sonra bu ağda gerçek rotayla
   (E-5, TEM, köprüler, Avrasya tüneli) hedefe gider ve aynı yoldan döner. Konum sefer saatinden hesaplanır,
   bu yüzden sayfa kapalıyken de doğru yerde olur. */
let HLON,HLAT,HS,HTO,HE,HG,HGL,HN=0;   // düğüm koordinatları, CSR komşuluk (HS başlangıç, HTO hedef, HE kenar), kenar geometrisi
const HSPD=[80,55,40];                  // km/sa: otoyol, birinci, ikinci derece
function buildHW(d){ HN=d.n.length/2; HLON=new Float64Array(HN); HLAT=new Float64Array(HN);
  for(let i=0;i<HN;i++){ HLON[i]=d.n[2*i]/1e5; HLAT[i]=d.n[2*i+1]/1e5; }
  const E=d.e,deg=new Uint32Array(HN+1); for(const e of E){ deg[e[0]]++; deg[e[1]]++; }
  HS=new Uint32Array(HN+1); let s=0; for(let i=0;i<HN;i++){ HS[i]=s; s+=deg[i]; } HS[HN]=s;
  HTO=new Int32Array(s); HE=new Int32Array(s); const fill=HS.slice(0,HN); HG=[]; HGL=new Float32Array(E.length); G.hwCls=new Uint8Array(E.length);
  E.forEach((e,k)=>{ const pts=[[HLON[e[0]],HLAT[e[0]]]]; for(let i=0;i<e[3].length;i+=2) pts.push([e[3][i]/1e5,e[3][i+1]/1e5]); pts.push([HLON[e[1]],HLAT[e[1]]]);
    let L=0; for(let i=1;i<pts.length;i++) L+=Math.hypot((pts[i][0]-pts[i-1][0])*MPERLON,(pts[i][1]-pts[i-1][1])*MPERLAT); HG.push(pts); HGL[k]=L; G.hwCls[k]=e[2];
    let q=fill[e[0]]++; HTO[q]=e[1]; HE[q]=k; q=fill[e[1]]++; HTO[q]=e[0]; HE[q]=k; }); }
function hwFC(){ if(!HG) return fc([]); return fc(HG.map((p,k)=>({type:"Feature",properties:{c:G.hwCls[k]},geometry:{type:"LineString",coordinates:p}}))); }
function hwNear(lon,lat,maxCls){ let b=-1,bd=1e18; for(let i=0;i<HN;i++){ const dx=(HLON[i]-lon)*MPERLON,dy=(HLAT[i]-lat)*MPERLAT,d=dx*dx+dy*dy; if(d<bd){ bd=d; b=i; } } return b; }
function hwRoute(a,b){ if(a<0||b<0) return null; if(a===b) return [[HLON[a],HLAT[a]]];
  const g=new Float32Array(HN).fill(Infinity),pe=new Int32Array(HN).fill(-1),pn=new Int32Array(HN).fill(-1),done=new Uint8Array(HN),hv=1/(HSPD[0]/3.6);
  const H=[]; const push=(f,n)=>{ H.push([f,n]); let i=H.length-1; while(i>0){ const p=(i-1)>>1; if(H[p][0]<=H[i][0]) break; [H[p],H[i]]=[H[i],H[p]]; i=p; } };
  const pop=()=>{ const t=H[0],l=H.pop(); if(H.length){ H[0]=l; let i=0; for(;;){ let c=2*i+1; if(c>=H.length) break; if(c+1<H.length&&H[c+1][0]<H[c][0]) c++; if(H[c][0]>=H[i][0]) break; [H[c],H[i]]=[H[i],H[c]]; i=c; } } return t; };
  const hd=n=>Math.hypot((HLON[n]-HLON[b])*MPERLON,(HLAT[n]-HLAT[b])*MPERLAT)*hv;
  g[a]=0; push(hd(a),a);
  while(H.length){ const [,u]=pop(); if(done[u]) continue; done[u]=1; if(u===b) break;
    for(let q=HS[u];q<HS[u+1];q++){ const v=HTO[q],k=HE[q],ng=g[u]+HGL[k]/(HSPD[G.hwCls[k]]/3.6); if(ng<g[v]){ g[v]=ng; pe[v]=k; pn[v]=u; push(ng+hd(v),v); } } }
  if(pe[b]<0) return null; const chain=[]; let u=b; while(u!==a){ chain.push([pe[u],u]); u=pn[u]; } chain.reverse();
  const out=[[HLON[a],HLAT[a]]];
  for(const [k,to] of chain){ let p=HG[k]; const e=p[p.length-1]; if(Math.abs(e[0]-HLON[to])>1e-7||Math.abs(e[1]-HLAT[to])>1e-7) p=p.slice().reverse(); for(let i=1;i<p.length;i++) out.push(p[i]); }
  return out; }
/* bir seferin şehir içi rotası: Fatih kapısı → ana yol ağı → hedef */
function planHW(c){ const r=c.s.run; if(!HN||!r||!r.to||!r.gate) return null; const g=LL(GATES[r.gate].node),to=r.to;
  const a=hwNear(g[0],g[1]),b=hwNear(to[0],to[1]),mid=hwRoute(a,b); if(!mid) return null;
  const pts=[g].concat(mid); const end=mid[mid.length-1],far=Math.hypot((to[0]-end[0])*MPERLON,(to[1]-end[1])*MPERLAT); if(far<60000&&far>30) pts.push(to);
  const cum=[0]; for(let i=1;i<pts.length;i++) cum.push(cum[i-1]+Math.hypot((pts[i][0]-pts[i-1][0])*MPERLON,(pts[i][1]-pts[i-1][1])*MPERLAT));
  return {pts,cum,tot:cum[cum.length-1]||1}; }
/* yoldaki aracın anlık konumu: yolun ilk yarısı gidiş, ikinci yarısı dönüş */
function placeAway(c){ const r=c.s.run; if(!r||r.ph!=="away") return; if(c.hp===undefined) c.hp=planHW(c); const hp=c.hp; if(!hp) return;
  const f=Math.max(0,Math.min(1,1-(r.until-Date.now())/(r.dur*60000))),back=f>.5,t=back?(1-f)*2:f*2,d=t*hp.tot;
  let i=1; while(i<hp.cum.length-1&&hp.cum[i]<d) i++; const a=hp.pts[i-1],b=hp.pts[i],s=hp.cum[i]-hp.cum[i-1]||1,k=Math.max(0,Math.min(1,(d-hp.cum[i-1])/s));
  c.lon=a[0]+(b[0]-a[0])*k; c.lat=a[1]+(b[1]-a[1])*k; let br=Math.atan2((b[0]-a[0])*MPERLON,(b[1]-a[1])*MPERLAT)*180/Math.PI; if(back) br+=180; c.b=br; }
