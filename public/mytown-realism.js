/* MyTown — REALISM v2: lapisan cahaya/warna/langit sinematik berbiaya sangat rendah (Three.js r128). Tanpa mengubah dunia, model, atau kode game.
   Dimuat SETELAH mytown-perf.js (dan boleh sebelum/sesudah mytown-boost.js); dipanggil sekali oleh Index.html tepat setelah renderer utama dibuat.
   Tiga lapis, semuanya tanpa render-target, tanpa pass tambahan, tanpa tekstur baru:
   1) Tone mapping ACES Filmic (tetap seperti v1): highlight tidak "gosong", bayangan lebih dalam, warna senja/malam lebih natural.
   2) LANGIT GRADASI (baru): satu kubah 64x32 segmen (±2.100 vertex, 1 draw call) berwarna vertex. Warna HORIZON = warna kabut game (jadi gedung jauh
      menyatu mulus dengan langit), warna ZENIT = biru lebih pekat (cerah) / ungu (senja) / abu-abu rata (hujan, salju, berkabut), ditambah halo
      matahari di arah piringan matahari. Warna mengikuti S.background/S.fog yang SUDAH diatur game tiap cuaca & jam, jadi siklus hari, hujan,
      terowongan, bawah laut, dan ruang dalam tetap bekerja tanpa kode tambahan. Kubah hanya DIPASANG ke scene selama panggilan render lalu dicabut
      (kode game yang melakukan traverse / raycast / setFromObject pada scene tidak pernah melihatnya). Vertex hanya dihitung ulang bila warna/arah berubah.
   3) VIGNETTE (baru): satu <div> CSS bergradasi radial di atas kanvas (tidak menghalangi klik). Menggelapkan sudut layar tipis agar fokus ke tengah.
   Per profil grafis: Tinggi/Sedang/Rendah = semua aktif; Sangat Rendah (VERY LOW) = mati total agar laptop RAM 2 GB tetap seringan semula.
   Mati-kan: ?real=0 (semua) · ?sky=0 (hanya langit gradasi) · ?vig=0 (hanya vignette); ?real=1 / ?sky=1 / ?vig=1 menyalakan lagi (tersimpan, perlu muat ulang).
   Konsol: MT_REAL.exposure(1.0) · MT_REAL.sky(false) · MT_REAL.vignette(.2) · MT_REAL.state() */
(function(){'use strict';
var T=window.THREE;if(!T||window.MT_REAL)return;
var on=true,skyOn=true,vigOn=true;
try{var q=location.search,ls=localStorage;
 function sw(name,key){if(new RegExp('[?&]'+name+'=0\\b').test(q))ls.setItem(key,'0');else if(new RegExp('[?&]'+name+'=1\\b').test(q))ls.removeItem(key);return ls.getItem(key)!=='0'}
 on=sw('real','myTownReal');skyOn=sw('sky','myTownSky');vigOn=sw('vig','myTownVig')}catch(e){}
var EXPO=[.86,.82,.8,1]; // per tier; three membagi eksposur dengan 0,6 pada ACES, jadi nilai <1 sudah setara terang bawaan
var VIG=[.34,.28,.2,0];  // kekuatan vignette per tier
var R=null,active=false,tierNow=0;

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
 o.position.copy(cp);o.scale.set(rad,rad,rad);o.parent=sc;sc.children.push(o);return true}
function skyDetach(sc){var o=sky.mesh,ch=sc.children;
 if(ch[ch.length-1]===o)ch.pop();else{var i=ch.indexOf(o);if(i>=0)ch.splice(i,1)}
 o.parent=null}
function hook(r){
 var R0=r.render;if(typeof R0!=='function'||R0.__mtr)return;
 var f=function(scene,camera){
  if(!skyActive||!scene||!camera||!scene.isScene||!camera.isPerspectiveCamera)return R0.apply(this,arguments);
  if(mainScene===null){if(scene.children.length>1500){mainScene=scene;mainCam=camera}else return R0.apply(this,arguments)}
  if(scene!==mainScene||camera!==mainCam)return R0.apply(this,arguments);
  var added=false;
  try{added=skyAttach(scene,camera)}catch(err){added=false;skyActive=false;try{if(sky)skyDetach(scene)}catch(x){}try{console.warn('[MyTown realism] langit dimatikan karena galat:',err)}catch(x){}}
  try{return R0.apply(this,arguments)}finally{if(added)skyDetach(scene)}};
 f.__mtr=1;r.render=f}

/* ================= 3) VIGNETTE ================= */
var vig=null,vigA=0;
function vigStyle(a){return 'position:fixed;inset:0;pointer-events:none;background:radial-gradient(ellipse at 50% 46%,rgba(0,0,0,0) 58%,rgba(8,12,24,'+a+') 100%)'}
function mkVig(a){
 vigA=a;if(a<=0)return;
 var put=function(){try{if(vig||!R)return;var cv=R.domElement,d=document.createElement('div');d.id='mtVig';d.style.cssText=vigStyle(vigA);
  if(cv&&cv.parentNode)cv.parentNode.insertBefore(d,cv.nextSibling);else document.body.insertBefore(d,document.body.firstChild);vig=d}catch(e){}};
 setTimeout(put,0)} // kanvas baru dipasang ke DOM setelah init() kembali

window.MT_REAL={
 init:function(renderer,perf){
  R=renderer;var tier=perf&&typeof perf.tier==='number'?perf.tier:0;tierNow=Math.max(0,Math.min(3,tier));
  if(!on||tier>=3||!R||T.ACESFilmicToneMapping===undefined)return false;
  R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=EXPO[tierNow];active=true;
  if(skyOn&&tier<=2){skyActive=true;hook(R)}
  if(vigOn&&tier<=2)mkVig(VIG[tierNow]);
  return true},
 exposure:function(v){if(R&&active&&isFinite(v))R.toneMappingExposure=Math.max(.5,Math.min(2,+v));return R?R.toneMappingExposure:null},
 sky:function(v){if(!active)return false;skyActive=!!v;if(skyActive&&R)hook(R);return skyActive},
 vignette:function(a){a=Math.max(0,Math.min(.8,+a||0));vigA=a;if(vig){vig.style.cssText=vigStyle(a);vig.style.display=a>0?'block':'none'}else if(active)mkVig(a);return a},
 state:function(){return{aktif:active,setelanTersimpan:on,langit:skyActive,vignette:vigA,eksposur:R?R.toneMappingExposure:null}}};
})();
