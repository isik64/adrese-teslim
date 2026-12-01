/* ================= harita ================= */
let map;
const LL=n=>[LON[n],LAT[n]];
function fc(features){ return {type:"FeatureCollection",features}; }
function makeStyle(){
  const roads=[]; D.ways.forEach((w,i)=>{ roads.push({type:"Feature",properties:{c:w[0],n:shortName(D.names[w[2]]),b:w[3]&1},geometry:{type:"LineString",coordinates:w[4].map(LL)}}); });
  const mah=D.mah.map((m,i)=>({type:"Feature",properties:{t:(i*37%10)/10},geometry:{type:"MultiPolygon",coordinates:m.p}}));
  const mahL=D.mah.map(m=>({type:"Feature",properties:{n:m.nm.toLocaleUpperCase("tr-TR")},geometry:{type:"Point",coordinates:m.c}}));
  const lm=LANDMARKS.map(l=>({type:"Feature",properties:{n:l[0]},geometry:{type:"Point",coordinates:[l[1],l[2]]}}));
  const wt=WATERS.map(l=>({type:"Feature",properties:{n:l[0]},geometry:{type:"Point",coordinates:[l[1],l[2]]}}));
  const poi=D.pois.map((p,i)=>({type:"Feature",properties:{k:p.k,n:p.nm},geometry:{type:"Point",coordinates:LL(p.n)}}));
  const z=(a,b,c,d)=>["interpolate",["exponential",1.6],["zoom"],12,a,14,b,16,c,18,d];
  const F=["Barlow Condensed SemiBold"],cls=n=>["==",["get","c"],n],le=n=>["<=",["get","c"],n];
  return {version:8,
    sources:{roads:{type:"geojson",data:fc(roads),tolerance:.25,buffer:32},mah:{type:"geojson",data:mahFC()},mahL:{type:"geojson",data:mahLFC()},bld:{type:"geojson",data:G.bld||fc([]),tolerance:.2,buffer:8},lmk:{type:"geojson",data:G.lmk||fc([]),tolerance:.05,buffer:16},oth:{type:"geojson",data:othFC()},othL:{type:"geojson",data:othLFC()},
      fatih:{type:"geojson",data:{type:"Feature",properties:{},geometry:{type:"MultiPolygon",coordinates:D.fatih}}},
      lm:{type:"geojson",data:fc(lm)},wt:{type:"geojson",data:fc(wt)},poi:{type:"geojson",data:poiFC()},zones:{type:"geojson",data:fc([])},
      traffic:{type:"geojson",data:fc([])},route:{type:"geojson",data:fc([])},route2:{type:"geojson",data:fc([])},preview:{type:"geojson",data:fc([])},
      me:{type:"geojson",data:fc([])},trips:{type:"geojson",data:fc([])},hw:{type:"geojson",data:hwFC(),tolerance:.4,buffer:16},tripsP:{type:"geojson",data:fc([])}},
    layers:[
      {id:"sea",type:"background",paint:{"background-color":"#06131d"}},
      {id:"oth",type:"fill",source:"oth",paint:{"fill-color":"#0b1722"}},
      {id:"othu",type:"fill",source:"oth",filter:["==",["get","st"],2],paint:{"fill-color":"#2fd6c3","fill-opacity":["*",.07,["get","lv"]]}},
      {id:"othb",type:"line",source:"oth",paint:{"line-color":"#5f7ea3","line-width":.7,"line-opacity":.45}},
      {id:"otha",type:"line",source:"oth",filter:["==",["get","st"],1],paint:{"line-color":"#ffd166","line-width":1.8,"line-dasharray":[2,2],"line-opacity":.85}},
      {id:"othl",type:"line",source:"oth",filter:["==",["get","st"],2],paint:{"line-color":"#2fd6c3","line-width":1.4,"line-opacity":.75}},
      {id:"mah",type:"fill",source:"mah",paint:{"fill-color":["interpolate",["linear"],["get","t"],0,"#0f1c2c",1,"#132438"]}},
      {id:"own",type:"fill",source:"mah",filter:["all",[">=",["get","o"],0],["==",["get","s"],1]],paint:{"fill-color":["match",["get","o"],0,"#2fd6c3",1,RIV[0].col,2,RIV[1].col,"#000000"],"fill-opacity":.18}},
      {id:"ownl",type:"line",source:"mah",filter:["==",["get","o"],0],paint:{"line-color":"#2fd6c3","line-width":1.6,"line-opacity":.75}},
      {id:"shore",type:"line",source:"fatih",paint:{"line-color":"#2fd6c3","line-width":z(5,8,12,16),"line-blur":z(5,8,12,16),"line-opacity":.16}},
      {id:"edge",type:"line",source:"fatih",paint:{"line-color":"#3d6f86","line-width":1.1,"line-opacity":.8}},
      {id:"mahline",type:"line",source:"mah",minzoom:13.5,paint:{"line-color":"#5f7ea3","line-width":.6,"line-opacity":.22,"line-dasharray":[3,3]}},
      {id:"hw2",type:"line",source:"hw",minzoom:10.5,filter:["==",["get","c"],2],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#7a5c34","line-width":z(.4,1,3,8),"line-opacity":.8}},
      {id:"hw1",type:"line",source:"hw",filter:["==",["get","c"],1],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#c98a3a","line-width":z(.7,1.5,4.6,11),"line-opacity":.9}},
      {id:"hw0",type:"line",source:"hw",filter:["==",["get","c"],0],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffc66e","line-width":z(1.1,2.2,5.6,13)}},
      {id:"r5",type:"line",source:"roads",minzoom:13,filter:[">=",["get","c"],4],layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#263950","line-width":z(.4,1,3.4,9)}},
      {id:"r3",type:"line",source:"roads",filter:cls(3),layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#3a5273","line-width":z(.6,1.5,4.6,12)}},
      {id:"rg",type:"line",source:"roads",filter:le(2),layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#f5a742","line-width":z(4,8,16,30),"line-blur":z(4,7,12,20),"line-opacity":["match",["get","c"],0,.3,1,.22,.12]}},
      {id:"r2",type:"line",source:"roads",filter:cls(2),layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#8f6a3a","line-width":z(.8,1.8,5.4,13)}},
      {id:"r1",type:"line",source:"roads",filter:cls(1),layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#d69640","line-width":z(1,2.2,6,14)}},
      {id:"r0",type:"line",source:"roads",filter:cls(0),layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffc66e","line-width":z(1.3,2.6,6.6,15)}},
      {id:"bld",type:"fill-extrusion",source:"bld",minzoom:14.2,paint:{"fill-extrusion-color":["match",["get","c"],0,"#d8c6a6",1,"#c8ae88",2,"#e6dcc6",3,"#b9a68c","#c98f6e"],"fill-extrusion-height":["interpolate",["linear"],["zoom"],14.2,0,15,["get","h"]],"fill-extrusion-opacity":.93,"fill-extrusion-vertical-gradient":true}},
      {id:"lmk",type:"fill-extrusion",source:"lmk",minzoom:12.8,paint:{"fill-extrusion-color":["get","c"],"fill-extrusion-base":["get","b"],"fill-extrusion-height":["interpolate",["linear"],["zoom"],12.8,0,13.6,["get","h"]],"fill-extrusion-opacity":.96,"fill-extrusion-vertical-gradient":true}},
      {id:"fog",type:"fill",source:"mah",filter:["==",["get","s"],0],paint:{"fill-color":"#04080e","fill-opacity":.66}},
      {id:"traffic",type:"line",source:"traffic",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ff4b3a","line-width":z(1.2,2.6,6.4,14),"line-opacity":.85}},
      {id:"trafficg",type:"line",source:"traffic",paint:{"line-color":"#ff4b3a","line-width":z(5,9,18,30),"line-blur":z(5,8,14,22),"line-opacity":.3}},
      {id:"zf",type:"fill",source:"zones",paint:{"fill-color":"#ffd166","fill-opacity":.11}},
      {id:"zl",type:"line",source:"zones",paint:{"line-color":"#ffd166","line-width":1.8,"line-dasharray":[2,2],"line-opacity":.9}},
      {id:"prev",type:"line",source:"preview",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#ffd166","line-width":3.5,"line-dasharray":[.6,1.8],"line-opacity":.95}},
      {id:"rt2",type:"line",source:"route2",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":"#2fd6c3","line-width":3,"line-opacity":.5,"line-dasharray":[1,2]}},
      {id:"rtg",type:"line",source:"route",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","col"],"line-width":z(10,14,20,28),"line-blur":10,"line-opacity":["case",["get","sel"],.45,.14]}},
      {id:"rt",type:"line",source:"route",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["get","col"],"line-width":z(3,4,5.5,8),"line-opacity":["case",["get","sel"],1,.5]}},
      {id:"rtd",type:"line",source:"route",filter:["==",["get","sel"],true],layout:{"line-cap":"butt"},paint:{"line-color":"#ffffff","line-width":z(1.2,1.6,2.2,3),"line-opacity":.9,"line-dasharray":[0,4,3]}},
      {id:"rl1",type:"symbol",source:"roads",minzoom:13.6,filter:le(2),layout:{"symbol-placement":"line","text-field":["get","n"],"text-font":F,"text-size":["interpolate",["linear"],["zoom"],13.6,10.5,17,14],"symbol-spacing":320,"text-letter-spacing":.04,"text-max-angle":35},paint:{"text-color":"#fff0d2","text-halo-color":"#0a1420","text-halo-width":1.2}},
      {id:"rl2",type:"symbol",source:"roads",minzoom:15.3,filter:[">=",["get","c"],3],layout:{"symbol-placement":"line","text-field":["get","n"],"text-font":F,"text-size":["interpolate",["linear"],["zoom"],15.3,10,18,13.5],"symbol-spacing":260,"text-max-angle":35},paint:{"text-color":"#8ea4c2","text-halo-color":"#0a1420","text-halo-width":1.4}},
      {id:"poi",type:"circle",source:"poi",minzoom:13.2,paint:{"circle-radius":["interpolate",["linear"],["zoom"],13.2,["case",["==",["get","ct"],1],3.4,1.6],16,["case",["==",["get","ct"],1],6.5,4]],"circle-color":["match",["get","k"],"yemek","#ff9f43","tatli","#ff7eb6","eczane","#6ee7a8","#7fb2ff"],"circle-opacity":["case",["==",["get","ct"],1],1,.75],"circle-stroke-color":["case",["==",["get","ct"],1],"#2fd6c3","#0a1420"],"circle-stroke-width":["case",["==",["get","ct"],1],2,1]}},
      {id:"poil",type:"symbol",source:"poi",minzoom:15.6,layout:{"text-field":["get","n"],"text-font":F,"text-size":11.5,"text-offset":[0,.9],"text-anchor":"top","text-optional":true},paint:{"text-color":"#b9c7da","text-halo-color":"#0a1420","text-halo-width":1.4}},
      {id:"wt",type:"symbol",source:"wt",layout:{"text-field":["get","n"],"text-font":["Barlow Condensed Medium"],"text-size":["interpolate",["linear"],["zoom"],12,11,16,17],"text-letter-spacing":.42},paint:{"text-color":"#2f6f86","text-opacity":.9}},
      {id:"othL",type:"symbol",source:"othL",layout:{"text-field":["get","n"],"text-font":F,"text-size":12,"text-letter-spacing":.2,"text-line-height":1.25},paint:{"text-color":"#4d6079"}},
      {id:"mahL",type:"symbol",source:"mahL",minzoom:13.4,maxzoom:16.2,layout:{"text-field":["get","n"],"text-font":F,"text-size":11,"text-letter-spacing":.16,"text-max-width":7},paint:{"text-color":"#6f86a8","text-halo-color":"#0a1420","text-halo-width":1.2}},
      {id:"lm",type:"symbol",source:"lm",minzoom:12.6,layout:{"text-field":["concat","◆ ",["get","n"]],"text-font":["Barlow Condensed Bold"],"text-size":["interpolate",["linear"],["zoom"],12.6,11,16,14.5],"text-letter-spacing":.06},paint:{"text-color":"#ffe2ae","text-halo-color":"#0a1420","text-halo-width":1.8}},
      {id:"trips",type:"line",source:"trips",paint:{"line-color":["get","col"],"line-width":2,"line-opacity":.7,"line-dasharray":[2,2]}},
      {id:"tripsP",type:"circle",source:"tripsP",paint:{"circle-radius":["interpolate",["linear"],["zoom"],9,4,13,7],"circle-color":["get","col"],"circle-stroke-color":"#0a1420","circle-stroke-width":2}},
      {id:"meg",type:"circle",source:"me",paint:{"circle-radius":["interpolate",["linear"],["zoom"],12,14,17,34],"circle-color":["coalesce",["get","rc"],"#2fd6c3"],"circle-blur":1,"circle-opacity":["case",["get","sel"],.5,.2],"circle-pitch-alignment":"map"}},
      {id:"me",type:"symbol",source:"me",layout:{"icon-image":["get","img"],"text-field":["get","n"],"text-font":F,"text-size":12,"text-offset":[0,2],"text-anchor":"top","text-allow-overlap":true,"text-ignore-placement":true,"icon-size":["interpolate",["linear"],["zoom"],12,["*",.7,["get","sz"]],15,["*",1.15,["get","sz"]],18,["*",1.75,["get","sz"]]],"icon-rotate":["get","b"],"icon-rotation-alignment":"map","icon-pitch-alignment":"map","icon-allow-overlap":true,"icon-ignore-placement":true},paint:{"icon-opacity":["case",["get","shop"],.35,1],"text-color":"#eaf0f7","text-halo-color":"#0a1420","text-halo-width":1.5}}
    ]};
}
function poiFC(){ return fc(D.pois.map((p,i)=>({type:"Feature",properties:{k:p.k,n:p.nm,ct:S.contracts[i]?1:(S.rct&&i in S.rct)?2:0},geometry:{type:"Point",coordinates:LL(p.n)}}))); }
function drawMoto(col){
  const s=128,c=document.createElement("canvas"); c.width=c.height=s; const x=c.getContext("2d"); x.translate(s/2,s/2);
  const g=x.createLinearGradient(0,-14,0,-62); g.addColorStop(0,"rgba(255,236,170,.75)");g.addColorStop(1,"rgba(255,236,170,0)");
  x.fillStyle=g;x.beginPath();x.moveTo(-3,-18);x.lineTo(-24,-62);x.lineTo(24,-62);x.lineTo(3,-18);x.fill();
  x.fillStyle="#0a121c";x.strokeStyle="#e9eef6";x.lineWidth=2.5;
  rr(x,-4,-27,8,13,3);x.fill(); rr(x,-4.5,16,9,13,3);x.fill();                 // tekerler
  x.fillStyle="#1b2a3d";rr(x,-7,-18,14,36,6);x.fill();x.stroke();              // gövde
  x.strokeStyle="#e9eef6";x.lineWidth=3;x.beginPath();x.moveTo(-13,-13);x.lineTo(13,-13);x.stroke(); // gidon
  x.fillStyle="#f6efe0";x.beginPath();x.arc(0,-4,7,0,7);x.fill();              // kask
  x.fillStyle="#f5a742";x.beginPath();x.arc(0,-6,3.2,Math.PI,0);x.fill();
  x.fillStyle=col;x.strokeStyle="#04201d";x.lineWidth=2;rr(x,-12,5,24,21,5);x.fill();x.stroke(); // kutu
  x.fillStyle="rgba(255,255,255,.55)";rr(x,-8,8,16,4,2);x.fill();
  return x.getImageData(0,0,s,s);
  function rr(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
}

