/* MyTown — REALISM v3 (v2 + AWAN VOLUMETRIK, BINTANG MALAM, COLOR GRADE): lapisan cahaya/warna/langit sinematik berbiaya sangat rendah (Three.js r128). Tanpa mengubah dunia, model, atau kode game.
   Dimuat SETELAH mytown-perf.js (dan boleh sebelum/sesudah mytown-boost.js); dipanggil sekali oleh Index.html tepat setelah renderer utama dibuat.
   Tiga lapis, semuanya tanpa render-target, tanpa pass tambahan, tanpa tekstur baru:
   1) Tone mapping ACES Filmic (tetap seperti v1): highlight tidak "gosong", bayangan lebih dalam, warna senja/malam lebih natural.
   2) LANGIT GRADASI (baru): satu kubah 64x32 segmen (±2.100 vertex, 1 draw call) berwarna vertex. Warna HORIZON = warna kabut game (jadi gedung jauh
      menyatu mulus dengan langit), warna ZENIT = biru lebih pekat (cerah) / ungu (senja) / abu-abu rata (hujan, salju, berkabut), ditambah halo
      matahari di arah piringan matahari. Warna mengikuti S.background/S.fog yang SUDAH diatur game tiap cuaca & jam, jadi siklus hari, hujan,
      terowongan, bawah laut, dan ruang dalam tetap bekerja tanpa kode tambahan. Kubah hanya DIPASANG ke scene selama panggilan render lalu dicabut
      (kode game yang melakukan traverse / raycast / setFromObject pada scene tidak pernah melihatnya). Vertex hanya dihitung ulang bila warna/arah berubah.
   3) VIGNETTE (baru): satu <div> CSS bergradasi radial di atas kanvas (tidak menghalangi klik). Menggelapkan sudut layar tipis agar fokus ke tengah.
   4) AWAN LEMBUT (v3): material awan game (Lambert transparan) ditambal shader kecil: tepi menghilang lembut (bukan siluet dodecahedron keras) dan sisi bawah
      lebih gelap; tiap awan diberi puff tambahan pipih (Tinggi +6, Sedang +4, Rendah +0 puff, hanya tambalan shader). Tanpa tekstur, tanpa draw call baru per frame selain puff.
   5) BINTANG MALAM (v3): 650 titik (1 draw call) di kubah langit, muncul hanya saat warna kabut sangat gelap (malam); hujan/senja/siang tidak terpengaruh. Tier <= Rendah.
   7) LAUT (v3): pantulan langit pada fresnel (bukan sekadar warna kabut) + kilau matahari berkelap-kelip; shader laut game ditambal sekali, ?sea=0 mematikan.
   8) KONTRAS CAHAYA (v3): saat render, cahaya langit (hemisphere) dikurangi dan matahari ditambah (nilai asli dipulihkan sesudah render) -> bayangan lebih dalam; ?light=0 mematikan.
   9) FILM GRAIN (v3): noise halus beranimasi, hanya profil Tinggi; ?grain=0 mematikan.
   6) COLOR GRADE (v3): filter CSS kontras/saturasi tipis pada kanvas (Tinggi/Sedang saja) untuk tampilan lebih sinematik.
   Per profil grafis: Tinggi/Sedang/Rendah = semua aktif; Sangat Rendah (VERY LOW) = mati total agar laptop RAM 2 GB tetap seringan semula.
   Mati-kan: ?real=0 (semua) · ?sky=0 (langit gradasi) · ?vig=0 (vignette) · ?cloud=0 (awan) · ?stars=0 (bintang) · ?grade=0 (color grade); ?real=1 / ?sky=1 / ?vig=1 menyalakan lagi (tersimpan, perlu muat ulang).
   Konsol: MT_REAL.exposure(1.0) · MT_REAL.sky(false) · MT_REAL.vignette(.2) · MT_REAL.state() */
(function(){'use strict';
var T=window.THREE;if(!T||window.MT_REAL)return;
var on=true,skyOn=true,vigOn=true,cloudOn=true,starOn=true,gradeOn=true,seaOn=true,lightOn=true,grainOn=true;
try{var q=location.search,ls=localStorage;
 function sw(name,key){if(new RegExp('[?&]'+name+'=0\\b').test(q))ls.setItem(key,'0');else if(new RegExp('[?&]'+name+'=1\\b').test(q))ls.removeItem(key);return ls.getItem(key)!=='0'}
 on=sw('real','myTownReal');skyOn=sw('sky','myTownSky');vigOn=sw('vig','myTownVig');cloudOn=sw('cloud','myTownCloud');starOn=sw('stars','myTownStars');gradeOn=sw('grade','myTownGrade');seaOn=sw('sea','myTownSea');lightOn=sw('light','myTownLight');grainOn=sw('grain','myTownGrain')}catch(e){}
var EXPO=[.86,.82,.8,1]; // per tier; three membagi eksposur dengan 0,6 pada ACES, jadi nilai <1 sudah setara terang bawaan
var VIG=[.34,.28,.2,0];  // kekuatan vignette per tier
var R=null,active=false,tierNow=0,sceneOnly=false;

/* ================= 2) LANGIT GRADASI ================= */
var SW=64,SH=32,sky=null,skyActive=false,mainScene=null,mainCam=null;
var sunM,sunTry=0,lastSig=null,cp=new T.Vector3(),sp=new T.Vector3(),sd=new T.Vector3();
function buildSky(){
 var g=new T.SphereGeometry(1,SW,SH),p=g.attributes.position,n=p.count;
 var U=new Float32Array(n*3),Wt=new Float32Array(n),Y=new Float32Array(n);
 for(var i=0;i<n;i++){var x=p.getX(i),y=p.getY(i),z=p.getZ(i),l=Math.sqrt(x*x+y*y+z*z)||1;
  U[i*3]=x/l;U[i*3+1]=y/l;U[i*3+2]=z/l;Y[i]=y>0?y/l:0;
  var t=Y[i];Wt[i]=1-Math.pow(1-t,2.2)} // bobot gradasi horizon -> zenit (statis)
 g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3),3));
 var m=new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthTest:false,depthWrite:false,toneMapped:false});
 var o=new T.Mesh(g,m);o.name='mtSky';o.frustumCulled=false;o.renderOrder=-10000;o.raycast=function(){};o.castShadow=false;o.receiveShadow=false;
 sky={mesh:o,col:g.attributes.color,U:U,W:Wt,Y:Y,n:n}}
function findSun(sc){ // piringan matahari game: SphereGeometry r=18, MeshBasic, fog:false
 var ch=sc.children;
 for(var i=0;i<ch.length;i++){var o=ch[i];
  if(o.isMesh&&o.geometry&&o.geometry.type==='SphereGeometry'&&o.geometry.parameters&&o.geometry.parameters.radius===18&&o.material&&o.material.isMeshBasicMaterial&&o.material.fog===false){sunM=o;return}}
 sunM=null}
function paint(hr,hg,hb,sx,sy,sz,tr,tg,tb,gl){
 var mx=Math.max(hr,hg,hb),mn=Math.min(hr,hg,hb),sat=mx>0?(mx-mn)/mx:0,k=Math.max(0,Math.min(1,(sat-.3)/.12)); // k: 1 = langit berwarna, 0 = mendung/kabut
 var L=.3*hr+.59*hg+.11*hb;
 var zr=hr*.55*k+hr*.82*(1-k),zg=hg*.68*k+hg*.82*(1-k),zb=Math.min(1,hb*.95+.1*L)*k+hb*.82*(1-k);
 var U=sky.U,W=sky.W,Y=sky.Y,c=sky.col.array,n=sky.n,wide=.36*(.4+.6*k)*gl,core=.55*k*gl;
 for(var i=0;i<n;i++){var w=W[i],r=hr+(zr-hr)*w,g=hg+(zg-hg)*w,b=hb+(zb-hb)*w;
  if(gl>0){var d=U[i*3]*sx+U[i*3+1]*sy+U[i*3+2]*sz;
   if(d>0){var a=wide*Math.pow(d,5)*(1-.55*Y[i])+core*Math.pow(d,80);r+=tr*a;g+=tg*a;b+=tb*a}}
  c[i*3]=r>1?1:r;c[i*3+1]=g>1?1:g;c[i*3+2]=b>1?1:b}
 sky.col.needsUpdate=true}
/* ---- awan lembut ---- */
var cloudDone=false,cloudTry=0,cloudAt=0,CLOUD_EXTRA=[6,4,0,0];
function patchClouds(sc){
 var now=performance.now();if(cloudDone||now-cloudAt<3000)return;cloudAt=now;if(++cloudTry>6){cloudDone=true;return}
 var ch=sc.children,groups=[],mat=null;
 for(var i=0;i<ch.length;i++){var g=ch[i];
  if(g.isMesh||!g.children||g.children.length!==3||g.position.y<60||g.position.y>140)continue;
  var a=g.children[0];
  if(!a.isMesh||!a.geometry||a.geometry.type!=='DodecahedronGeometry'||!a.material||!a.material.isMeshLambertMaterial||!a.material.transparent)continue;
  mat=a.material;groups.push(g)}
 if(groups.length<8||!mat)return;
 cloudDone=true;
 mat.onBeforeCompile=function(sh){
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying float vMtR;varying float vMtU;')
   .replace('#include <fog_vertex>','#include <fog_vertex>\n vMtR=abs(dot(normalize(normalMatrix*objectNormal),normalize(-mvPosition.xyz)));vMtU=clamp((mat3(modelMatrix)*objectNormal).y*.5+.5,0.,1.);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying float vMtR;varying float vMtU;')
   .replace('#include <dithering_fragment>','#include <dithering_fragment>\n gl_FragColor.a*=smoothstep(.04,.62,vMtR);gl_FragColor.rgb*=mix(.74,1.,vMtU);')};
 mat.needsUpdate=true;
 var extra=CLOUD_EXTRA[tierNow]||0;if(!extra)return;
 for(var j=0;j<groups.length;j++){var G=groups[j],geo=G.children[0].geometry;
  for(var k=0;k<extra;k++){var s=7+((j*7+k*13)%9),m=new T.Mesh(geo,mat);
   m.scale.set(s*1.25,s*.5,s*.95);
   m.position.set(((k+.5)/extra-.5)*34+((j*5+k*3)%5-2),-3.2+((j+k*2)%4)*1.7,((j*3+k*5)%9)-4);
   m.castShadow=false;m.receiveShadow=false;G.add(m)}}}
/* ---- kontras cahaya: matahari lebih tegas, cahaya langit lebih rendah -> bayangan lebih dalam, bentuk lebih terbaca ---- */
var LH=null,LS=null,lightAt=0,LK=[[.8,1.2],[.82,1.18],[.88,1.1],[1,1]];
function findLights(sc){
 var now=performance.now();if(LH&&LS)return;if(now-lightAt<3000)return;lightAt=now;
 var ch=sc.children;for(var i=0;i<ch.length;i++){var o=ch[i];
  if(o.isHemisphereLight&&!LH)LH=o;else if(o.isDirectionalLight&&o.castShadow&&!LS)LS=o}}
function lightPush(sc){ // -> [h0,s0] untuk dipulihkan, atau null
 if(!lightOn||tierNow>2||window.__mtIndoor)return null;findLights(sc);if(!LH||!LS||LS.intensity<.6||LH.parent!==sc)return null;
 var k=LK[tierNow],r=[LH.intensity,LS.intensity];LH.intensity=r[0]*k[0];LS.intensity=r[1]*k[1];return r}
function lightPop(r){if(r){LH.intensity=r[0];LS.intensity=r[1]}}
/* ---- laut: pantulan langit + kilau matahari ---- */
var seaDone=false,seaTry=0,seaAt=0;
function patchSea(sc){
 var now=performance.now();if(seaDone||now-seaAt<3000)return;seaAt=now;if(++seaTry>6){seaDone=true;return}
 var ch=sc.children;
 for(var i=0;i<ch.length;i++){var o=ch[i],m=o.material;
  if(!o.isMesh||!m||!m.isShaderMaterial||!m.uniforms||!m.uniforms.uSunDir||!m.uniforms.uColorDeep||typeof m.fragmentShader!=='string')continue;
  var F=m.fragmentShader,a="float fr=pow(1.-clamp(dot(N,V),0.,1.),4.)*.5+.02;col=mix(col,uFogColor,fr);",
   b="col+=vec3(1.,.95,.82)*min(pow(clamp(dot(N,H),0.,1.),160.),1.)*uSpec*(1.-smoothstep(80.,500.,dist)*.6);";
  if(F.indexOf(a)<0||F.indexOf(b)<0){seaDone=true;return}
  F=F.replace(a,"vec3 Rv=reflect(-V,N);float mxc=max(uFogColor.r,max(uFogColor.g,uFogColor.b)),mnc=min(uFogColor.r,min(uFogColor.g,uFogColor.b)),kc=clamp(((mxc>0.?(mxc-mnc)/mxc:0.)-.3)/.12,0.,1.);"+
   "vec3 zen=mix(uFogColor*.82,vec3(uFogColor.r*.55,uFogColor.g*.68,min(1.,uFogColor.b*.95+.04)),kc);vec3 skyR=mix(uFogColor,zen,smoothstep(0.,.55,Rv.y));"+
   "float fr=.02+.72*pow(1.-clamp(dot(N,V),0.,1.),5.);col=mix(col,skyR,fr);");
  F=F.replace(b,b+"\n   col+=vec3(1.,.95,.85)*pow(clamp(dot(N,H),0.,1.),48.)*smoothstep(.55,.9,vnoise(p*3.1+vec2(t*.7,t*.5)))*uSpec*.45*(1.-smoothstep(60.,300.,dist));");
  m.fragmentShader=F;m.needsUpdate=true;seaDone=true;return}}
/* ---- bintang ---- */
var stars=null,starAmt=0;
function buildStars(){
 var N=650,P=new Float32Array(N*3),C=new Float32Array(N*3),sd=12345;
 function rnd(){sd=(sd*1664525+1013904223)>>>0;return sd/4294967296}
 for(var i=0;i<N;i++){var y=.06+Math.pow(rnd(),.85)*.94,a=rnd()*6.2832,r=Math.sqrt(1-y*y),b=.4+.6*Math.pow(rnd(),2.4),t=rnd();
  P[i*3]=r*Math.cos(a);P[i*3+1]=y;P[i*3+2]=r*Math.sin(a);C[i*3]=b*(.86+.14*t);C[i*3+1]=b*.94;C[i*3+2]=b*(1-.12*t)}
 var g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('color',new T.BufferAttribute(C,3));
 var m=new T.PointsMaterial({size:1.9,sizeAttenuation:false,vertexColors:true,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false});
 var o=new T.Points(g,m);o.name='mtStars';o.frustumCulled=false;o.renderOrder=-9999;o.raycast=function(){};stars=o}
var attached=[];
function skyAttach(sc,cam){
 if(!sky)buildSky();
 var f=sc.fog,bg=sc.background,h=(f&&f.color)?f.color:(bg&&bg.isColor?bg:null);if(!h)return false;
 cam.getWorldPosition(cp);
 var gl=0,sx=0,sy=1,sz=0,tr=1,tg=.9,tb=.6,now=performance.now();
 if(sunM===undefined||(sunM===null&&now-sunTry>4000)){sunTry=now;findSun(sc)}
 if(sunM&&sunM.visible!==false){sunM.getWorldPosition(sp);sd.subVectors(sp,cp);var l=sd.length();
  if(l>1){sx=sd.x/l;sy=sd.y/l;sz=sd.z/l;gl=Math.max(0,Math.min(1,(sy+.25)/.25));var tc=sunM.material.color;tr=tc.r;tg=tc.g;tb=tc.b}}
 var sig=[h.r,h.g,h.b,sx,sy,sz,tr,tg,tb,gl],dirty=!lastSig;
 if(!dirty)for(var i=0;i<10;i++)if(Math.abs(sig[i]-lastSig[i])>.0025){dirty=true;break}
 if(dirty){paint(h.r,h.g,h.b,sx,sy,sz,tr,tg,tb,gl);lastSig=sig}
 var o=sky.mesh,rad=Math.max(60,Math.min(560,(cam.far||900)*.9));
 o.position.copy(cp);o.scale.set(rad,rad,rad);o.parent=sc;sc.children.push(o);attached.length=0;attached.push(o);
 if(cloudOn&&tierNow<=2)patchClouds(sc);
 if(seaOn&&tierNow<=2)patchSea(sc);
 if(starOn&&tierNow<=2){var Lh=.3*h.r+.59*h.g+.11*h.b,nf=Math.max(0,Math.min(1,(.16-Lh)/.1));
  if(nf>.01&&!window.__mtIndoor){if(!stars)buildStars();starAmt=nf;stars.material.opacity=nf;stars.position.copy(cp);stars.scale.set(rad*.97,rad*.97,rad*.97);stars.parent=sc;sc.children.push(stars);attached.push(stars)}}
 return true}
function skyDetach(sc){var ch=sc.children;
 for(var k=attached.length-1;k>=0;k--){var o=attached[k];
  if(ch[ch.length-1]===o)ch.pop();else{var i=ch.indexOf(o);if(i>=0)ch.splice(i,1)}
  o.parent=null}
 attached.length=0}
function hook(r){
 var R0=r.render;if(typeof R0!=='function'||R0.__mtr)return;
 var f=function(scene,camera){
  if(sceneOnly){ // halaman yang punya langit sendiri (mis. Pulau Awan): hanya kontras cahaya
   if(scene!==mainScene||camera!==mainCam)return R0.apply(this,arguments);
   var l2=null;try{l2=lightPush(scene)}catch(err){l2=null;lightOn=false}
   try{return R0.apply(this,arguments)}finally{lightPop(l2)}}
  if(!skyActive||!scene||!camera||!scene.isScene||!camera.isPerspectiveCamera)return R0.apply(this,arguments);
  if(mainScene===null){if(scene.children.length>1500){mainScene=scene;mainCam=camera}else return R0.apply(this,arguments)}
  if(scene!==mainScene||camera!==mainCam)return R0.apply(this,arguments);
  var added=false,lr=null;
  try{added=skyAttach(scene,camera)}catch(err){added=false;skyActive=false;try{if(sky)skyDetach(scene)}catch(x){}try{console.warn('[MyTown realism] langit dimatikan karena galat:',err)}catch(x){}}
  try{lr=lightPush(scene)}catch(err){lr=null;lightOn=false}
  try{return R0.apply(this,arguments)}finally{lightPop(lr);if(added)skyDetach(scene)}};
 f.__mtr=1;r.render=f}

/* ================= 3) VIGNETTE ================= */
var grain=null;
function mkGrain(){
 setTimeout(function(){try{if(grain||!R)return;var c=document.createElement('canvas');c.width=c.height=128;var g=c.getContext('2d'),d=g.createImageData(128,128),sd=777;
  for(var i=0;i<d.data.length;i+=4){sd=(sd*1664525+1013904223)>>>0;var v=sd>>>24;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}
  g.putImageData(d,0,0);var url=c.toDataURL('image/png'),st=document.createElement('style');
  st.textContent='@keyframes mtGr{0%{background-position:0 0}25%{background-position:-37px 21px}50%{background-position:29px -43px}75%{background-position:-18px -9px}100%{background-position:0 0}}';document.head.appendChild(st);
  var e=document.createElement('div');e.id='mtGrain';e.style.cssText='position:fixed;inset:0;pointer-events:none;opacity:.045;mix-blend-mode:overlay;background:url('+url+');animation:mtGr .6s steps(1) infinite';
  var cv=R.domElement;if(cv&&cv.parentNode)cv.parentNode.insertBefore(e,cv.nextSibling);else document.body.appendChild(e);grain=e}catch(x){}},0)}
var vig=null,vigA=0;
function vigStyle(a){return 'position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 58%,rgba(8,12,24,'+a+') 100%)'}
function mkVig(a){
 vigA=a;if(a<=0)return;
 var put=function(){try{if(vig||!R)return;var cv=R.domElement,d=document.createElement('div');d.id='mtVig';d.style.cssText=vigStyle(vigA);
  if(cv&&cv.parentNode)cv.parentNode.insertBefore(d,cv.nextSibling);else document.body.insertBefore(d,document.body.firstChild);vig=d}catch(e){}};
 setTimeout(put,0)} // kanvas baru dipasang ke DOM setelah init() kembali

window.MT_REAL={
 init:function(renderer,perf,opts){
  R=renderer;var tier=perf&&typeof perf.tier==='number'?perf.tier:0;tierNow=Math.max(0,Math.min(3,tier));
  if(opts&&opts.scene&&opts.camera){ /* mode scene-only: tanpa tone mapping/langit/awan/laut/bintang (shader kustom halaman tidak ikut tone mapping) */
   if(!on||tier>=3||!R)return false;
   sceneOnly=true;active=true;mainScene=opts.scene;mainCam=opts.camera;if(opts.hemi)LH=opts.hemi;if(opts.sun)LS=opts.sun;
   hook(R);
   if(grainOn&&tier===0)mkGrain();
   if(gradeOn&&tier<=1&&R.domElement)R.domElement.style.filter='contrast(1.05) saturate(1.08)';
   if(vigOn&&tier<=2)mkVig(VIG[tierNow]);
   return true}
  if(!on||tier>=3||!R||T.ACESFilmicToneMapping===undefined)return false;
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=EXPO[tierNow];active=true;
  if(skyOn&&tier<=2){skyActive=true;hook(R)}
  if(grainOn&&tier===0)mkGrain();
  if(gradeOn&&tier<=1&&R.domElement)R.domElement.style.filter='contrast(1.06) saturate(1.1)';
  if(vigOn&&tier<=2)mkVig(VIG[tierNow]);
  return true},
 exposure:function(v){if(R&&active&&isFinite(v))R.toneMappingExposure=Math.max(.5,Math.min(2,+v));return R?R.toneMappingExposure:null},
 sky:function(v){if(!active)return false;skyActive=!!v;if(skyActive&&R)hook(R);return skyActive},
 vignette:function(a){a=Math.max(0,Math.min(.8,+a||0));vigA=a;if(vig){vig.style.cssText=vigStyle(a);vig.style.display=a>0?'block':'none'}else if(active)mkVig(a);return a},
 state:function(){return{aktif:active,setelanTersimpan:on,langit:skyActive,awan:cloudOn&&cloudDone,laut:seaOn&&seaDone,kontrasCahaya:lightOn,grain:!!grain,bintang:starAmt,vignette:vigA,eksposur:R?R.toneMappingExposure:null}}};
})();
