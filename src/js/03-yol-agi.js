/* ================= harita verisi ve yol ağı ================= */
let D,N,LON,LAT,eStart,eTo,eLen,eCls,eWay,eWrong,minCls,QUIET,MPERLON,MPERLAT=110574;
function buildGraph(){
  const b=D.bbox; N=D.nodes.length/2; LON=new Float64Array(N); LAT=new Float64Array(N);
  for(let i=0;i<N;i++){ LON[i]=b[0]+D.nodes[2*i]/1e5; LAT[i]=b[1]+D.nodes[2*i+1]/1e5; }
  MPERLON=111320*Math.cos(41.012*Math.PI/180);
  const deg=new Uint32Array(N+1);
  for(const w of D.ways){ const p=w[4]; for(let i=0;i<p.length-1;i++){ deg[p[i]]++; deg[p[i+1]]++; } }
  eStart=new Uint32Array(N+1); let s=0; for(let i=0;i<N;i++){ eStart[i]=s; s+=deg[i]; } eStart[N]=s;
  eTo=new Int32Array(s); eLen=new Float32Array(s); eCls=new Uint8Array(s); eWay=new Uint16Array(s); eWrong=new Uint8Array(s);
  const fill=eStart.slice(0,N); minCls=new Uint8Array(N).fill(9);
  for(const w of D.ways) for(const n of w[4]) if(w[0]<minCls[n]) minCls[n]=w[0];
  D.addr=D.addr.filter(a=>minCls[a[0]]>=2); QUIET=D.addr.filter(a=>minCls[a[0]]>=3);
  D.ways.forEach((w,wi)=>{ const p=w[4],o=w[1]; for(let i=0;i<p.length-1;i++){ const a=p[i],c=p[i+1],L=Math.max(1,dist(a,c));
    let k=fill[a]++; eTo[k]=c;eLen[k]=L;eCls[k]=w[0];eWay[k]=wi;eWrong[k]=o===-1?1:0;
    k=fill[c]++; eTo[k]=a;eLen[k]=L;eCls[k]=w[0];eWay[k]=wi;eWrong[k]=o===1?1:0; } });
}
function dist(a,b){ const dx=(LON[a]-LON[b])*MPERLON,dy=(LAT[a]-LAT[b])*MPERLAT; return Math.sqrt(dx*dx+dy*dy); }
const edgeSpeed=k=>SPEED[eCls[k]]/3.6*(G.cong&&G.rush&&G.cong[eWay[k]]?.5:1)*(eWrong[k]?(eCls[k]>=3?.62:.4):1);
const wrongCost=k=>eWrong[k]?(eCls[k]>=3?1.25:5):1;   // ara sokakta ters yöne kısa kaçamak olur, bulvarda olmaz
/* A* — maliyet saniye cinsinden gerçek seyahat süresi */
let gS,cameE,prevN,stamp,stampN=0,hN,hF,hLen;
function hPush(n,f){ let i=hLen++; while(i>0){ const p=(i-1)>>1; if(hF[p]<=f) break; hN[i]=hN[p];hF[i]=hF[p];i=p; } hN[i]=n;hF[i]=f; }
function hPop(){ const top=hN[0]; const n=hN[--hLen],f=hF[hLen]; let i=0; for(;;){ let c=2*i+1; if(c>=hLen) break; if(c+1<hLen&&hF[c+1]<hF[c]) c++; if(hF[c]>=f) break; hN[i]=hN[c];hF[i]=hF[c];i=c; } hN[i]=n;hF[i]=f; return top; }
function route(a,b){
  if(!gS){ gS=new Float32Array(N);cameE=new Int32Array(N);prevN=new Int32Array(N);stamp=new Uint32Array(N);hN=new Int32Array(N*4);hF=new Float32Array(N*4); }
  if(a===b) return {nodes:[a],edges:[],time:0,len:0};
  stampN++; hLen=0; gS[a]=0;stamp[a]=stampN;cameE[a]=-1; hPush(a,0);
  const HV=1/(SPEED[0]/3.6);
  while(hLen){ const u=hPop(); if(u===b) break; const gu=gS[u];
    for(let k=eStart[u];k<eStart[u+1];k++){ const v=eTo[k]; const g=gu+eLen[k]/edgeSpeed(k)*wrongCost(k);
      if(stamp[v]!==stampN||g<gS[v]){ stamp[v]=stampN;gS[v]=g;cameE[v]=k;prevN[v]=u; if(hLen<hN.length-1) hPush(v,g+dist(v,b)*HV); } } }
  if(stamp[b]!==stampN) return null;
  const nodes=[b],edges=[]; let u=b,len=0,time=0;
  while(u!==a){ const k=cameE[u]; edges.push(k); len+=eLen[k]; time+=eLen[k]/edgeSpeed(k); u=prevN[u]; nodes.push(u); }
  nodes.reverse();edges.reverse(); return {nodes,edges,time,len};
}
function shortName(s){ return s.replace(/ Caddesi$/," Cd.").replace(/ Sokağı$/," Sk.").replace(/ Sokak$/," Sk.").replace(/ Bulvarı$/," Blv.").replace(/ Yokuşu$/," Yk."); }

