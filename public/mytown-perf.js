/* MyTown — profil grafis + utilitas performa bersama (Three.js r128).
   Dimuat SEBELUM script game. Tier: 0 = Tinggi, 1 = Sedang, 2 = Rendah, 3 = Sangat Rendah (VERY LOW / mode kentang). ULTRA = tier 0 + flag P.ultra (kode game yang membaca P.tier tetap melihat HIGH; hanya cfg() yang lebih tinggi).
   Urutan prioritas: ?gfx=vlow|low|mid|high|ultra|auto  >  tombol "Grafik" (localStorage 'myTownGfx')  >  deteksi otomatis.
   Deteksi otomatis hanya untuk perangkat non-sentuh (laptop/PC); HP tetap memakai optimasi mobile bawaan. */
(function(){'use strict';
if(window.MT_PERF)return;
var cs=document.currentScript,noBtn=!!(cs&&cs.getAttribute('data-btn')==='0'); // data-btn="0": jangan buat tombol melayang (Index4 punya tombolnya sendiri)
var MAP={ultra:0,high:0,mid:1,low:2,vlow:3},KEYS=['high','mid','low','vlow','ultra'],NAME=['Tinggi','Sedang','Rendah','Sangat Rendah','ULTRA'],pref=null;
try{var q=new URLSearchParams(location.search).get('gfx');if(q==='auto'){localStorage.removeItem('myTownGfx')}else if(q&&MAP.hasOwnProperty(q)){localStorage.setItem('myTownGfx',q)}}catch(e){}
try{pref=localStorage.getItem('myTownGfx')}catch(e){}
if(!MAP.hasOwnProperty(pref))pref=null;
var coarse=false;try{coarse=matchMedia('(pointer:coarse)').matches}catch(e){}
if(coarse&&pref==='ultra')pref='high'; /* ULTRA hanya untuk PC/laptop */
var info={mem:navigator.deviceMemory||8,cores:navigator.hardwareConcurrency||4,gpu:'',soft:false,dgpu:false,maxTex:4096};
function probe(){
 try{var c=document.createElement('canvas'),g=c.getContext('webgl')||c.getContext('experimental-webgl');if(!g)return;
  var e=g.getExtension('WEBGL_debug_renderer_info');
  if(e)info.gpu=String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)||'');
  info.maxTex=g.getParameter(g.MAX_TEXTURE_SIZE)||4096;
  var l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext()}catch(err){}
 info.soft=/SwiftShader|llvmpipe|Software|Basic Render/i.test(info.gpu);
 info.dgpu=/RTX|GTX|Quadro|Radeon (RX|Pro)|\bRX \d|Arc\b|Apple M\d (Pro|Max|Ultra)/i.test(info.gpu)}
probe();
/* ULTRA hanya DISARANKAN bila perangkat jelas mampu: GPU diskrit, >=8 core, RAM >=8 GB (nilai maks deviceMemory), tekstur >=8192, bukan renderer perangkat lunak, bukan layar sentuh. Tidak pernah dipilih otomatis. */
var ultraOK=!coarse&&!info.soft&&info.dgpu&&info.cores>=8&&info.mem>=8&&info.maxTex>=8192;
function detect(){
 if(coarse)return 0;
 var gpu=info.gpu,igpu=!info.dgpu&&/Intel|UHD|Iris|HD Graphics|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d+ Graphics|Apple/i.test(gpu);
 if(info.soft||info.mem<=2||(igpu&&info.cores<=2))return 3; /* RAM<=2 GB (deviceMemory), renderer perangkat lunak, atau iGPU + 2 core */
 if(info.mem<=4||info.cores<=2||(igpu&&info.cores<=4))return 2;
 if(igpu||info.cores<=4||(!gpu&&info.mem<=8))return 1;
 return 0}

/* Tabel profil (desktop). pr = batas pixel ratio, min = batas bawah resolusi adaptif, draw = pengali jarak pandang,
   points/spots = jumlah lampu aktif tetap, tiny/shadow = jarak (m) detail kecil & bayangan karakter, low = FPS pemicu turun resolusi. */
var DESK=[
 {pr:2,  min:1,   shadow:2048,soft:true, draw:1.2, points:14,spots:4,tiny:45,charShadow:60,low:34,up:56,aniso:16},
 {pr:1.25,min:.8, shadow:1536,soft:false,draw:.95, points:6, spots:3,tiny:28,charShadow:34,low:46,up:57,aniso:8},
 {pr:1,  min:.75, shadow:1024,soft:false,draw:.85, points:5, spots:2,tiny:16,charShadow:20,low:45,up:56,aniso:4},
 /* VERY LOW: tanpa bayangan dinamis (shadow:0 = peta bayangan tidak dibuat sama sekali), resolusi dasar 1x dengan lantai adaptif .7,
    antialias bawaan (MSAA) tetap dipertahankan karena tanpa render-target/pass tambahan, 3 PointLight + 1 SpotLight, jarak pandang x.62 */
 {pr:1,  min:.7,  shadow:0,   soft:false,draw:.62, points:3, spots:1,tiny:10,charShadow:0, low:32,up:50,aniso:1},
 /* ULTRA (indeks 4, hanya lewat cfg(4)): bayangan 4096 (3072 bila bukan GPU diskrit), supersampling 1.25x pada layar 1x, jarak pandang x1.35, lampu 18+5, detail kecil & bayangan karakter lebih jauh.
    Resolusi adaptif tetap aktif (ambang FPS 40) sehingga perangkat yang tidak sanggup diturunkan resolusinya, bukan dipaksa. */
 {pr:2.25,ss:1.25,min:1,shadow:4096,soft:true,draw:1.35,points:18,spots:5,tiny:70,charShadow:90,low:40,up:58,aniso:16}];
var CACHE=[];
var dpr=function(){return window.devicePixelRatio||1};
var rec=detect(),tier=pref?MAP[pref]:1,ultra=pref==='ultra'; // Tahap E: bawaan = MEDIUM; hasil deteksi hanya menjadi REKOMENDASI (P.rec), tidak memaksa
var A={acc:0,n:0,step:0,hold:0,good:0,bad:0,warm:0,ups:0},adaptOn=true;
try{adaptOn=localStorage.getItem('myTownAdapt')!=='0'}catch(e){}
var SCALE=[1,.9,.8,.7];
var subs=[],buildTier=tier;
var P=window.MT_PERF={rec:rec,tier:tier,ultra:ultra,ultraOK:ultraOK,name:ultra?'ULTRA':NAME[tier],auto:!pref,info:info,buildTier:buildTier,adaptOn:adaptOn,
 /* antialias ditetapkan saat renderer dibuat: aktif di semua profil desktop (termasuk Rendah) agar tepi tidak bergerigi */
 aa:!coarse&&!info.soft,
 cfg:function(t){ /* di-cache: dipanggil tiap frame, jadi tidak boleh membuat objek baru */
  var i=t==null?(P.ultra?4:P.tier):t;if(CACHE[i])return CACHE[i];var c=Object.assign({},DESK[i]);
  if(i===0&&info.maxTex>=8192)c.shadow=3072;
  if(i===4)c.shadow=info.maxTex>=8192?(info.dgpu?4096:3072):2048; /* peta bayangan dibatasi kemampuan GPU */ /* HIGH: bayangan 3072 bila GPU mendukung tekstur >=8192 (sebelumnya hanya GPU diskrit; HIGH & MEDIUM sama-sama 2048 di iGPU) */
  if(coarse&&i<3){c.pr=1.5;c.min=1;c.shadow=1024;c.soft=true;c.draw=1}
  return CACHE[i]=c},
 ratio:function(){var c=P.cfg(),base=Math.min(dpr()*(c.ss||1),c.pr),floor=Math.min(base,c.min);return Math.max(floor,base*SCALE[A.step])},
 get step(){return A.step},
 resetAdapt:function(){A.acc=A.n=A.step=A.hold=A.good=A.bad=A.warm=A.ups=0},
 scale:function(){return P.adaptOn?SCALE[A.step]:1}, /* pengali resolusi adaptif saat ini (1 = penuh) */
 /* kontrol eksplisit: pengguna dapat mematikan resolusi adaptif; resolusi kembali penuh dan profil TIDAK pernah diubah otomatis */
 setAdapt:function(on){on=!!on;try{if(on)localStorage.removeItem('myTownAdapt');else localStorage.setItem('myTownAdapt','0')}catch(e){}
  P.adaptOn=on;P.resetAdapt();for(var i=0;i<subs.length;i++){try{subs[i](P)}catch(e){console.warn('[MyTown] gagal menerapkan resolusi',e)}}label()},
 /* resolusi adaptif: turun hanya bila DUA jendela berturut-turut lambat, naik setelah tiga jendela lancar + masa tahan (anti kedip) */
 adapt:function(R,dt,rs){
  var now=performance.now();
  if(!A.warm)A.warm=now+5000;
  if(!P.adaptOn||now<A.warm||document.hidden){A.acc=A.n=0;return}
  A.acc+=dt;A.n++;if(A.acc<2)return;
  var f=A.n/A.acc;A.acc=A.n=0;var s=A.step,low=P.cfg().low;
  if(f<low){A.good=0;if(++A.bad>=2&&s<SCALE.length-1){s++;A.bad=0;A.ups++;A.hold=now+30000*Math.min(8,A.ups)}}
  else if(f>(P.cfg().up||56)){A.bad=0;if(s>0&&now>A.hold&&++A.good>=3){s--;A.good=0}}
  else{A.bad=0;A.good=0}
  if(s!==A.step){var before=P.ratio();A.step=s;var r=P.ratio();if(Math.abs(r-before)>.001){R.setPixelRatio(r);if(rs)rs()}}},
 /* ganti profil langsung tanpa muat ulang. mode: 'auto'|'low'|'mid'|'high' */
 set:function(mode){
  if(coarse&&mode==='ultra')mode='high';
  var auto=!MAP.hasOwnProperty(mode);
  try{if(auto)localStorage.removeItem('myTownGfx');else localStorage.setItem('myTownGfx',mode)}catch(e){}
  P.auto=auto;P.tier=auto?1:MAP[mode];P.ultra=!auto&&mode==='ultra';P.name=P.ultra?'ULTRA':NAME[P.tier];P.resetAdapt();
  for(var i=0;i<subs.length;i++){try{subs[i](P)}catch(e){console.warn('[MyTown] gagal menerapkan profil',e)}}
  label()},
 onChange:function(fn){subs.push(fn)}
};

/* ---------- Anggaran lampu: jumlah PointLight/SpotLight yang dihitung shader SELALU TETAP ----------
   Di three r128 perubahan jumlah lampu memaksa kompilasi ulang shader (freeze). Lampu yang tidak terpilih dikeluarkan lewat
   layers.mask=0 (properti .visible milik game tidak disentuh); kekurangannya diisi lampu kosong berintensitas 0. */
P.lights=function(T,scene,camera){
 var list=[],known=new Set(),dum={p:[],s:[]},sel={p:[],s:[]},lastSort=-1e9,lastScan=-1e9,scans=0,cp=new T.Vector3(),lp=new T.Vector3(),dummies=new Set();
 /* Lampu baru langsung disembunyikan dari shader begitu di-add (layers.mask=0). Tanpa ini lampu yang dibuat setelah pemindaian terakhir ikut terhitung
    (jumlah lampu berubah -> SEMUA shader dikompilasi ulang -> freeze), sampai pemindaian berikutnya (hingga 1 detik) menemukannya. Lampu pilihan anggaran diaktifkan lagi oleh apply(). */
 var proto=T.Object3D&&T.Object3D.prototype;
 if(proto&&!proto.add.__mt){var add0=proto.add,hooked=function(){for(var i=0;i<arguments.length;i++){var a=arguments[i];if(a&&(a.isPointLight||a.isSpotLight)&&!a.__mtDummy)a.layers.mask=0}return add0.apply(this,arguments)};hooked.__mt=1;proto.add=hooked}
 var started=false;
 function scan(){scene.traverse(function(o){if((o.isPointLight||o.isSpotLight)&&!known.has(o)&&!dummies.has(o)){known.add(o);list.push(o);o.layers.mask=0}})}
 /* pemindaian lampu berkala dibuat bertahap (tanpa hitch pada scene 47.000 objek) */
 var scanI=-1,scanN=0;
 function scanVisit(o){scanN++;if((o.isPointLight||o.isSpotLight)&&!known.has(o)&&!dummies.has(o)){known.add(o);list.push(o);o.layers.mask=0}}
 function scanStep(){if(scanI<0)return;var ch=scene.children;scanN=0;while(scanI<ch.length&&scanN<3000)ch[scanI++].traverse(scanVisit);if(scanI>=ch.length)scanI=-1}
 function effective(l){var o=l;while(o){if(!o.visible)return false;if(o===scene)return true;o=o.parent}return false}
 function dummy(k,i){var a=dum[k];while(a.length<=i){var l=k==='p'?new T.PointLight(0x000000,0,1):new T.SpotLight(0x000000,0,1);l.__mtDummy=true;dummies.add(l);scene.add(l);a.push(l)}return a[i]}
 function pick(k,cap){
  var c=[];
  for(var i=0;i<list.length;i++){var l=list[i];if((k==='p')!==!!l.isPointLight)continue;l.layers.mask=0;if(!effective(l))continue;
   l.getWorldPosition(lp);l._mtK=lp.distanceTo(cp)-(l.distance||60)-(l.intensity>.001?1e5:0)-(sel[k].indexOf(l)>=0?4:0);c.push(l)}
  c.sort(function(a,b){return a._mtK-b._mtK});
  if(c.length>cap)c.length=cap;sel[k]=c}
 function apply(k,cap){
  var s=sel[k],n=0,i;
  for(i=0;i<s.length;i++){if(n<cap&&effective(s[i])){s[i].layers.mask=1;n++}else s[i].layers.mask=0}
  var need=cap-n,total=Math.max(need,dum[k].length);
  for(i=0;i<total;i++){var d=dummy(k,i);d.visible=i<need}}
 return{
  resort:function(){lastSort=-1e9;lastScan=-1e9},
  ensure:function(){if(!started)this.update(performance.now())}, /* dipanggil sebelum compile/render pertama agar jumlah lampu shader sudah tetap */
  update:function(now){
   started=true;var c=P.cfg(),caps=this.caps||c;
   if(now-lastScan>(scans<8?1000:4000)){lastScan=now;scans++;if(scans<=8)scan();else scanI=0}
   scanStep();
   if(now-lastSort>250){lastSort=now;camera.getWorldPosition(cp);pick('p',caps.points);pick('s',caps.spots)}
   apply('p',caps.points);apply('s',caps.spots)},
  count:function(){return list.length}
 }};

/* ---------- LOD karakter: sembunyikan detail sangat kecil & bayangan karakter yang jauh (tanpa menyentuh .visible) ---------- */
function lodCache(g){
 var tiny=[],cast=[];
 g.traverse(function(o){if(!o.isMesh||!o.geometry)return;
  if(o.castShadow)cast.push(o);
  if(!o.geometry.boundingSphere)o.geometry.computeBoundingSphere();
  var s=o.scale,r=o.geometry.boundingSphere.radius*Math.max(Math.abs(s.x),Math.abs(s.y),Math.abs(s.z));
  if(r<.045)tiny.push(o)});
 return{tiny:tiny,cast:cast,t:false,s:false}}
P.charLod=function(g,dist){
 var c=g.userData._mtLod||(g.userData._mtLod=lodCache(g)),k=P.cfg(),i;
 var t=dist>(c.t?k.tiny-2:k.tiny+2),s=dist>(c.s?k.charShadow-2:k.charShadow+2);
 if(t!==c.t){c.t=t;for(i=0;i<c.tiny.length;i++)c.tiny[i].layers.mask=t?0:1}
 if(s!==c.s){c.s=s;for(i=0;i<c.cast.length;i++)c.cast[i].castShadow=!s}};

/* ---------- Pemasangan ke renderer: resolusi, bayangan, jarak pandang, lampu; diterapkan ulang saat profil diganti ---------- */
P.attach=function(o){
 var T=o.THREE,R=o.renderer,S=o.scene,C=o.camera,sun=o.sun,L=P.lights(T,S,C);
 function shadows(){
  var c=P.cfg(),type=c.soft?T.PCFSoftShadowMap:T.PCFShadowMap,on=c.shadow>0,dirty=false;
  if(R.shadowMap.enabled!==on){R.shadowMap.enabled=on;dirty=true}
  if(sun.castShadow!==on){sun.castShadow=on;dirty=true}
  if(on){
   if(sun.shadow.mapSize.width!==c.shadow){sun.shadow.mapSize.set(c.shadow,c.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
   if(R.shadowMap.type!==type){R.shadowMap.type=type;dirty=true}
  }else if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null} /* VERY LOW: bebaskan VRAM peta bayangan */
  if(dirty)S.traverse(function(x){var m=x.material;if(!m)return;if(Array.isArray(m))m.forEach(function(y){y.needsUpdate=true});else m.needsUpdate=true});
  R.shadowMap.needsUpdate=true}
 R.setPixelRatio(P.ratio());shadows();
 /* Anisotropic filtering mengikuti preset: nilai yang diminta kode game (4/8) dibatasi oleh batas preset; tekstur yang sudah terunggah memakai nilai baru
    saat diunggah ulang (muat ulang / tekstur baru). Satu accessor di prototype -> tidak ada duplikasi per-tekstur dan tidak ada pekerjaan per frame. */
 if(T.Texture&&!Object.getOwnPropertyDescriptor(T.Texture.prototype,'anisotropy')){
  Object.defineProperty(T.Texture.prototype,'anisotropy',{configurable:true,enumerable:true,
   get:function(){var w=this._mtAn===undefined?1:this._mtAn,cap=P.cfg().aniso||1;return w<cap?w:cap},
   set:function(v){this._mtAn=v}})}
 /* ---------- Pemanasan tekstur: unggah ke GPU sedikit demi sedikit di latar, bukan saat objek pertama kali terlihat ----------
    Tekstur diunggah (texImage2D + mipmap) pada render pertama yang memakainya -> hentakan sesaat setiap memasuki area baru. Di sini seluruh tekstur scene
    didaftar bertahap (pindai berkala, tanpa hitch) lalu diunggah dengan anggaran ~1,5 ms/frame, hanya saat frame sedang sehat. VERY LOW dilewati (hemat VRAM). */
 var W={q:[],h:0,seen:new WeakSet(),i:-1,n:0,next:0,rounds:0,done:0,last:0},WK=['map','emissiveMap','normalMap','roughnessMap','metalnessMap','alphaMap','aoMap','bumpMap','lightMap'];
 function wmat(m){if(!m)return;for(var k=0;k<WK.length;k++){var t=m[WK[k]];if(t&&!W.seen.has(t)){W.seen.add(t);W.q.push(t)}}}
 function wvisit(o){W.n++;var m=o.material;if(!m)return;if(Array.isArray(m)){for(var j=0;j<m.length;j++)wmat(m[j])}else wmat(m)}
 function warmStep(now){
  if(P.tier>=3||!R.initTexture||document.hidden)return;
  var gap=now-W.last;W.last=now;if(gap>34||gap<=0)return; /* frame lambat/baru kembali dari tab lain: jangan menambah beban */
  var t0=performance.now();
  if(W.i<0&&now>W.next){W.i=0;W.next=now+(W.rounds<6?5000:30000);W.rounds++}
  if(W.i>=0){var ch=S.children;W.n=0;while(W.i<ch.length&&W.n<2500)ch[W.i++].traverse(wvisit);if(W.i>=ch.length)W.i=-1}
  while(W.h<W.q.length&&performance.now()-t0<1.5){
   var t=W.q[W.h++],im=t.image;
   if(!im||t.isVideoTexture||t.isCubeTexture||t.isCompressedTexture||(im.complete===false)||im.width===0||im.videoWidth===0){W.seen.delete(t);continue} /* belum siap: daftarkan ulang pada pemindaian berikutnya */
   try{R.initTexture(t);W.done++}catch(e){}}
  if(W.h>=W.q.length&&W.h>0){W.q.length=0;W.h=0}}
 /* HP / GPU dengan uniform terbatas: pakai jumlah lampu yang aman untuk shader */
 var gl=R.getContext(),mx=Math.min(gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)||256,gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS)||256);
 var lim=mx>=1024?(coarse?{points:6,spots:4}:null):mx>=512?{points:6,spots:4}:mx>=256?{points:4,spots:2}:{points:2,spots:1};
 function caps(){L.caps=lim}
 caps();
 P.onChange(function(){R.setPixelRatio(P.ratio());shadows();caps();L.resort();if(o.resize)o.resize()});
 /* game memanggil R.compile (preload shader) dan R.render langsung, sebelum PERF3.render pertama -> dulu 19 shader dikompilasi dengan 36 lampu lalu dibuang. */
 var rc0=R.compile,rr0=R.render;
 R.compile=function(sc,cm){if(sc===S)L.ensure();return rc0.call(this,sc,cm)};
 R.render=function(sc,cm){if(sc===S)L.ensure();return rr0.call(this,sc,cm)};
 return{
  lights:L,warm:W,
  /* render dengan jarak pandang sesuai profil. Nilai fog milik game dipulihkan setelah render, jadi efek cuaca/ruangan tidak berubah. */
  render:function(now,extraUniforms){
   L.update(now);warmStep(now);
   var f=S.fog,k=P.cfg().draw,far,den,u=0;
   if(f&&k!==1){
    if(f.isFogExp2){den=f.density;if(den<.004)f.density=den/k}
    else if(f.far>300){far=f.far;f.far=far*k;if(extraUniforms&&extraUniforms.uFogFar){u=extraUniforms.uFogFar.value;extraUniforms.uFogFar.value=u*k}}}
   R.render(S,C);
   if(far!==undefined)f.far=far;if(den!==undefined)f.density=den;if(u)extraUniforms.uFogFar.value=u}
 }};

/* ---------- UI pengaturan grafis (Tahap E): 3 kartu LOW / MEDIUM / HIGH, dipakai di menu SETTINGS, menu pause, dan tombol melayang ---------- */
var PRE=[ /* indeks = tier */
 {k:'high',name:'HIGH',tag:'Kualitas maksimal',desc:'Bayangan paling detail, jarak pandang terjauh, lampu dinamis terbanyak. Untuk GPU diskrit atau laptop gaming.'},
 {k:'mid',name:'MEDIUM',tag:'Seimbang · bawaan',desc:'Keseimbangan kualitas dan kelancaran. Cocok untuk kebanyakan laptop.'},
 {k:'low',name:'LOW',tag:'Performa',desc:'Mengutamakan FPS stabil di laptop spesifikasi rendah. Bayangan lebih ringan dan jarak pandang lebih pendek; bentuk dunia tetap sama.'},
 {k:'vlow',name:'VERY LOW',tag:'Mode kentang · RAM ≈2 GB',desc:'Paling ringan, untuk laptop jadul RAM 2 GB / GPU terintegrasi lama: tanpa bayangan dinamis, jarak pandang pendek, vegetasi & partikel dijarangkan, lampu dinamis minimum. Semua fitur, kendaraan, NPC penting, dan mekanik tetap ada.'},
{k:'ultra',name:'ULTRA',tag:'Maksimum · hanya PC kuat',desc:'Bayangan 4096, supersampling, jarak pandang & lampu dinamis terjauh, detail karakter jauh dipertahankan. Hanya untuk GPU diskrit; resolusi adaptif tetap menjaga FPS.'}];
var SHOW=coarse?[3,2,1,0]:[3,2,1,0,4]; /* urutan tampil: VERY LOW, LOW, MEDIUM, HIGH, ULTRA (ULTRA tidak ditawarkan di layar sentuh) */
function cur(){return P.ultra?4:P.tier}
function facts(t){var c=P.cfg(t);return (c.shadow?'Bayangan '+c.shadow+'px'+(c.soft?' lembut':' standar'):'Tanpa bayangan dinamis')+' · resolusi maks ×'+c.pr+' · jarak pandang ×'+c.draw+' · lampu dinamis '+c.points+'+'+c.spots}
function recIdx(){return P.ultraOK?4:P.rec}
function recText(){return 'Rekomendasi untuk perangkat ini: <b>'+PRE[recIdx()].name+'</b>'+(P.ultraOK?' (atau HIGH)':'')+' (hanya saran, tidak diubah otomatis)'}
var pickers=[],btns=[],modal=null,mOpen=false,styled=false;
function css(){if(styled)return;styled=true;var s=document.createElement('style');s.id='mtgCss';
 s.textContent='#mtgOv{position:fixed;inset:0;z-index:2147483100;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.72);padding:14px;font-family:system-ui,sans-serif;color:#eaf2fb}'
 +'#mtgBox{width:min(560px,96vw);max-height:88vh;overflow-y:auto;border:1px solid #ffffff2e;border-radius:14px;background:#0b1118f2;box-shadow:0 18px 50px #000a;padding:14px}'
 +'#mtgBox h3{margin:0 0 4px;font:800 13px system-ui;letter-spacing:.2em;color:#f3c75b}#mtgBox .sub{font:12px/1.4 system-ui;color:#9fb2c6;margin:0 0 10px}'
 +'.mtgPick{display:grid;gap:8px}.mtgCard{display:block;width:100%;text-align:left;padding:10px 12px;border-radius:10px;border:1px solid #ffffff2e;background:#ffffff0a;color:#eaf2fb;cursor:pointer;font:13px/1.4 system-ui}'
 +'.mtgCard:hover,.mtgCard:focus{border-color:#f3c75b88;outline:none}.mtgCard.on{border-color:#f3c75b;background:#f3c75b1f;box-shadow:0 0 0 1px #f3c75b inset}'
 +'.mtgCard b{font:800 14px system-ui;letter-spacing:.1em}.mtgCard i{font-style:normal;font-size:11px;color:#f3c75b;margin-left:8px}.mtgCard .rec{float:right;font-size:10px;font-weight:700;color:#1a1405;background:#7ee08a;border-radius:8px;padding:1px 7px}'
 +'.mtgCard .d{color:#c3d2e0;margin-top:2px}.mtgCard .f{color:#7f93a7;font-size:11px;margin-top:3px}'
 +'.mtgNote{margin-top:8px;font:12px/1.45 system-ui;color:#9fb2c6}.mtgNote button,#mtgClose{font:700 12px system-ui;padding:5px 11px;border-radius:8px;border:1px solid #ffffff40;background:#ffffff10;color:#fff;cursor:pointer;margin-left:6px}'
 +'.mtgAd{margin-top:10px;padding:8px 10px;border:1px solid #ffffff22;border-radius:10px;background:#ffffff08;font:12px/1.45 system-ui;color:#c3d2e0}.mtgAd label{display:flex;gap:8px;align-items:center;cursor:pointer;font-weight:700;color:#eaf2fb}.mtgAd .st{color:#9fb2c6;margin-top:3px}'
 +'#mtgClose{margin:12px 0 0;width:100%;padding:9px}';
 document.head.appendChild(s)}
function makePicker(){css();var el=document.createElement('div'),cards=document.createElement('div'),note=document.createElement('div'),ad=document.createElement('div');cards.className='mtgPick';cards.setAttribute('role','radiogroup');cards.setAttribute('aria-label','Kualitas grafis');note.className='mtgNote';ad.className='mtgAd';
 ad.innerHTML='<label><input type="checkbox" class="mtgAdOn"> Resolusi adaptif</label><div class="st"></div>';
 ad.querySelector('input').addEventListener('change',function(e){e.stopPropagation();P.setAdapt(this.checked)});ad.addEventListener('mousedown',function(e){e.stopPropagation()});
 for(var si=0;si<SHOW.length;si++)(function(t){var b=document.createElement('button');b.type='button';b.className='mtgCard';b.setAttribute('role','radio');b.setAttribute('data-t',t);
  b.innerHTML='<span class="rec" style="display:none">DISARANKAN</span><b>'+PRE[t].name+'</b><i>'+PRE[t].tag+'</i><div class="d">'+PRE[t].desc+'</div><div class="f">'+facts(t)+'</div>';
  b.addEventListener('click',function(e){e.stopPropagation();P.set(PRE[t].k);b.blur()});b.addEventListener('mousedown',function(e){e.stopPropagation()});cards.appendChild(b)})(SHOW[si]);
 el.appendChild(cards);el.appendChild(ad);el.appendChild(note);pickers.push({el:el,cards:cards,note:note,ad:ad});refreshUI();return el}
function refreshUI(){
 for(var i=0;i<pickers.length;i++){var pk=pickers[i],cs2=pk.cards.children;
  for(var ci=0;ci<cs2.length;ci++){var t=+cs2[ci].getAttribute('data-t'),on=t===cur();cs2[ci].className='mtgCard'+(on?' on':'');cs2[ci].setAttribute('aria-checked',on?'true':'false');cs2[ci].querySelector('.rec').style.display=(t===recIdx())?'inline-block':'none';cs2[ci].querySelector('.f').textContent=facts(t)+(t===4&&!P.ultraOK?' · ⚠ perangkat ini belum memenuhi syarat ULTRA (GPU diskrit, ≥8 core, ≥8 GB); tetap bisa dipakai, resolusi adaptif menjaga FPS':'')}
  var chk=pk.ad.querySelector('input'),sc=P.scale();chk.checked=P.adaptOn;
  pk.ad.querySelector('.st').textContent=P.adaptOn?(sc<1?'Aktif · saat ini resolusi diturunkan ke ×'+sc.toFixed(2)+' karena FPS rendah (profil pilihanmu tidak berubah).':'Aktif · resolusi penuh. Hanya menurunkan resolusi bila FPS rendah terus-menerus; tidak pernah mengganti profil.'):'Mati · resolusi selalu penuh sesuai profil.';
  var stale=P.tier!==P.buildTier;pk.note.innerHTML=recText()+(P.auto?' · belum dipilih: bawaan MEDIUM':'')+'<br>Perubahan langsung diterapkan (resolusi, bayangan, jarak pandang, lampu).'+(stale?' Kepadatan dunia &amp; partikel (pohon, rumput, partikel) mengikuti profil ini setelah muat ulang.<button type="button" class="mtgReload">Muat ulang</button>':'');
  var rb=pk.note.querySelector('.mtgReload');if(rb)rb.onclick=function(e){e.stopPropagation();location.reload()}}
 for(var j=0;j<btns.length;j++)btns[j].textContent=btns[j].getAttribute('data-pre')+PRE[cur()].name}
function label(){refreshUI()}
function guard(e){if(!mOpen)return;if(e.type==='keydown'&&e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();P.closeSettings();return}e.stopImmediatePropagation()}
['keydown','keyup','keypress'].forEach(function(t){addEventListener(t,guard,true)});
P.openSettings=function(){
 try{if(window.MT_CONTROLS&&MT_CONTROLS.autoPause)MT_CONTROLS.autoPause()}catch(e){} /* jeda game dulu (main: menu AWAY, Index4: menu PAUSE, hell/sky: overlay PAUSE) */
 css();if(!modal){modal=document.createElement('div');modal.id='mtgOv';modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label','Pengaturan grafis');
  var box=document.createElement('div');box.id='mtgBox';box.innerHTML='<h3>KUALITAS GRAFIS</h3><p class="sub">Pilihan disimpan dan berlaku di semua pulau MyTown.</p>';box.appendChild(makePicker());
  var c=document.createElement('button');c.type='button';c.id='mtgClose';c.textContent='Tutup';c.onclick=function(){P.closeSettings()};box.appendChild(c);modal.appendChild(box);
  modal.addEventListener('mousedown',function(e){e.stopPropagation();if(e.target===modal)P.closeSettings()});modal.addEventListener('pointerdown',function(e){e.stopPropagation()});modal.addEventListener('wheel',function(e){e.stopPropagation()},{passive:true});modal.addEventListener('contextmenu',function(e){e.preventDefault()});
  (document.body||document.documentElement).appendChild(modal)}
 try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}
 modal.style.display='flex';mOpen=true;refreshUI();try{modal.querySelector('.mtgCard.on').focus()}catch(e){}};
P.closeSettings=function(){if(!mOpen)return;mOpen=false;modal.style.display='none'};
P.isSettingsOpen=function(){return mOpen};
/* tombol "GRAFIK: ..." di menu yang sudah ada (idempoten) */
P.addButton=function(container,after){if(!container||container.querySelector('[data-mtg]'))return null;css();
 var b=document.createElement('button');b.type='button';b.setAttribute('data-mtg','1');b.setAttribute('data-pre','GRAFIK: ');b.className=container.querySelector('.menuOption')?'menuOption':'mtcBtn';
 if(b.className==='mtcBtn')b.style.cssText='display:block;width:100%;margin-top:9px;font:800 13px system-ui;letter-spacing:.08em;padding:9px 16px;border-radius:9px;border:1px solid #ffffff40;background:#ffffff0b;color:#f4f7fa;cursor:pointer';
 b.addEventListener('click',function(e){e.stopPropagation();P.openSettings()});btns.push(b);b.textContent='GRAFIK: '+PRE[cur()].name;
 if(after&&after.parentNode===container)container.insertBefore(b,after.nextSibling);else container.appendChild(b);return b};
/* tombol melayang kecil (hanya PC/laptop; Index4 menonaktifkannya dengan data-btn="0") */
var fbtn=null;
function ui(){
 /* menu SETTINGS Index.html: tambahkan bagian "Kualitas grafis" (picker inline) */
 var sf=document.querySelector('#settingsPanel .settingsFields');if(sf&&!sf.querySelector('.mtgInline')){var w=document.createElement('div');w.className='mtgInline';w.style.cssText='margin-top:10px';var h=document.createElement('div');h.textContent='Kualitas grafis';h.style.cssText='font:700 13px sans-serif;margin-bottom:6px';w.appendChild(h);w.appendChild(makePicker());sf.appendChild(w)}
 /* menu AWAY (pause) Index.html */
 var ar=document.getElementById('awayResume');if(ar&&ar.parentNode)P.addButton(ar.parentNode,document.querySelector('#awayResume ~ [data-mtc]')||ar);
 if(coarse||noBtn||document.getElementById('gfxBtn'))return;
 var b=fbtn=document.createElement('button');b.id='gfxBtn';b.type='button';b.setAttribute('data-pre','⚙ Grafik: ');b.textContent='⚙ Grafik: '+PRE[cur()].name;btns.push(b);
 b.title='Pengaturan grafis (VERY LOW / LOW / MEDIUM / HIGH / ULTRA). Shift+klik: muat ulang halaman.';
 b.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:25;padding:4px 9px;font:600 11px sans-serif;color:#fff;background:#0b1118b3;border:1px solid #ffffff44;border-radius:12px;opacity:.55;cursor:pointer;pointer-events:auto;white-space:nowrap';
 b.onmouseenter=function(){b.style.opacity=1};b.onmouseleave=function(){b.style.opacity=.55};
 b.addEventListener('click',function(e){e.stopPropagation();if(e.shiftKey){location.reload();return}P.openSettings();b.blur()});
 b.addEventListener('mousedown',function(e){e.stopPropagation()});b.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
 (document.body||document.documentElement).appendChild(b)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ui);else ui();
try{console.info('[MyTown] Grafik: '+P.name+(P.ultraOK?' · perangkat mampu ULTRA':'')+(P.auto?' (otomatis)':'')+' · RAM≈'+info.mem+'GB · core '+info.cores+(info.gpu?' · GPU '+info.gpu:''))}catch(e){}
})();
