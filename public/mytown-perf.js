/* MyTown — profil grafis + utilitas performa bersama (Three.js r128).
   Dimuat SEBELUM script game. Tier: 0 = Tinggi, 1 = Sedang, 2 = Rendah.
   Urutan prioritas: ?gfx=low|mid|high|auto  >  tombol "Grafik" (localStorage 'myTownGfx')  >  deteksi otomatis.
   Deteksi otomatis hanya untuk perangkat non-sentuh (laptop/PC); HP tetap memakai optimasi mobile bawaan. */
(function(){'use strict';
if(window.MT_PERF)return;
var MAP={high:0,mid:1,low:2},KEYS=['high','mid','low'],NAME=['Tinggi','Sedang','Rendah'],pref=null;
try{var q=new URLSearchParams(location.search).get('gfx');if(q==='auto'){localStorage.removeItem('myTownGfx')}else if(q&&MAP.hasOwnProperty(q)){localStorage.setItem('myTownGfx',q)}}catch(e){}
try{pref=localStorage.getItem('myTownGfx')}catch(e){}
if(!MAP.hasOwnProperty(pref))pref=null;
var coarse=false;try{coarse=matchMedia('(pointer:coarse)').matches}catch(e){}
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
function detect(){
 if(coarse)return 0;
 var gpu=info.gpu,igpu=!info.dgpu&&/Intel|UHD|Iris|HD Graphics|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d+ Graphics|Apple/i.test(gpu);
 if(info.soft||info.mem<=4||info.cores<=2||(igpu&&info.cores<=4))return 2;
 if(igpu||info.cores<=4||(!gpu&&info.mem<=8))return 1;
 return 0}

/* Tabel profil (desktop). pr = batas pixel ratio, min = batas bawah resolusi adaptif, draw = pengali jarak pandang,
   points/spots = jumlah lampu aktif tetap, tiny/shadow = jarak (m) detail kecil & bayangan karakter, low = FPS pemicu turun resolusi. */
var DESK=[
 {pr:2,  min:1,   shadow:2048,soft:true, draw:1.2, points:14,spots:4,tiny:45,charShadow:60,low:34},
 {pr:1.5,min:.85, shadow:2048,soft:true, draw:1,   points:8, spots:4,tiny:28,charShadow:34,low:40},
 {pr:1,  min:.75, shadow:1024,soft:false,draw:.85, points:5, spots:2,tiny:16,charShadow:20,low:45}];
var CACHE=[];
var dpr=function(){return window.devicePixelRatio||1};
var tier=pref?MAP[pref]:detect();
var A={acc:0,n:0,step:0,hold:0,good:0,bad:0,warm:0,ups:0};
var SCALE=[1,.9,.8,.7];
var subs=[],buildTier=tier;
var P=window.MT_PERF={tier:tier,name:NAME[tier],auto:!pref,info:info,buildTier:buildTier,
 /* antialias ditetapkan saat renderer dibuat: aktif di semua profil desktop (termasuk Rendah) agar tepi tidak bergerigi */
 aa:!coarse&&!info.soft,
 cfg:function(t){ /* di-cache: dipanggil tiap frame, jadi tidak boleh membuat objek baru */
  var i=t==null?P.tier:t;if(CACHE[i])return CACHE[i];var c=Object.assign({},DESK[i]);
  if(i===0&&info.dgpu&&info.maxTex>=8192)c.shadow=3072;
  if(coarse){c.pr=1.5;c.min=1;c.shadow=1024;c.soft=true;c.draw=1}
  return CACHE[i]=c},
 ratio:function(){var c=P.cfg(),base=Math.min(dpr(),c.pr),floor=Math.min(base,c.min);return Math.max(floor,base*SCALE[A.step])},
 get step(){return A.step},
 resetAdapt:function(){A.acc=A.n=A.step=A.hold=A.good=A.bad=A.warm=A.ups=0},
 /* resolusi adaptif: turun hanya bila DUA jendela berturut-turut lambat, naik setelah tiga jendela lancar + masa tahan (anti kedip) */
 adapt:function(R,dt,rs){
  var now=performance.now();
  if(!A.warm)A.warm=now+5000;
  if(now<A.warm||document.hidden){A.acc=A.n=0;return}
  A.acc+=dt;A.n++;if(A.acc<2)return;
  var f=A.n/A.acc;A.acc=A.n=0;var s=A.step,low=P.cfg().low;
  if(f<low){A.good=0;if(++A.bad>=2&&s<SCALE.length-1){s++;A.bad=0;A.ups++;A.hold=now+30000*Math.min(8,A.ups)}}
  else if(f>56){A.bad=0;if(s>0&&now>A.hold&&++A.good>=3){s--;A.good=0}}
  else{A.bad=0;A.good=0}
  if(s!==A.step){var before=P.ratio();A.step=s;var r=P.ratio();if(Math.abs(r-before)>.001){R.setPixelRatio(r);if(rs)rs()}}},
 /* ganti profil langsung tanpa muat ulang. mode: 'auto'|'low'|'mid'|'high' */
 set:function(mode){
  var auto=!MAP.hasOwnProperty(mode);
  try{if(auto)localStorage.removeItem('myTownGfx');else localStorage.setItem('myTownGfx',mode)}catch(e){}
  P.auto=auto;P.tier=auto?detect():MAP[mode];P.name=NAME[P.tier];P.resetAdapt();
  for(var i=0;i<subs.length;i++){try{subs[i](P)}catch(e){console.warn('[MyTown] gagal menerapkan profil',e)}}
  label()},
 onChange:function(fn){subs.push(fn)}
};

/* ---------- Anggaran lampu: jumlah PointLight/SpotLight yang dihitung shader SELALU TETAP ----------
   Di three r128 perubahan jumlah lampu memaksa kompilasi ulang shader (freeze). Lampu yang tidak terpilih dikeluarkan lewat
   layers.mask=0 (properti .visible milik game tidak disentuh); kekurangannya diisi lampu kosong berintensitas 0. */
P.lights=function(T,scene,camera){
 var list=[],known=new Set(),dum={p:[],s:[]},sel={p:[],s:[]},lastSort=-1e9,lastScan=-1e9,scans=0,cp=new T.Vector3(),lp=new T.Vector3(),dummies=new Set();
 function scan(){scene.traverse(function(o){if((o.isPointLight||o.isSpotLight)&&!known.has(o)&&!dummies.has(o)){known.add(o);list.push(o);o.layers.mask=0}})}
 function effective(l){var o=l;while(o){if(!o.visible)return false;if(o===scene)return true;o=o.parent}return false}
 function dummy(k,i){var a=dum[k];while(a.length<=i){var l=k==='p'?new T.PointLight(0x000000,0,1):new T.SpotLight(0x000000,0,1);dummies.add(l);scene.add(l);a.push(l)}return a[i]}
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
  update:function(now){
   var c=P.cfg(),caps=this.caps||c;
   if(now-lastScan>(scans<8?1000:4000)){lastScan=now;scans++;scan()}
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
  var c=P.cfg(),type=c.soft?T.PCFSoftShadowMap:T.PCFShadowMap;
  if(sun.shadow.mapSize.width!==c.shadow){sun.shadow.mapSize.set(c.shadow,c.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}
  if(R.shadowMap.type!==type){R.shadowMap.type=type;S.traverse(function(x){var m=x.material;if(!m)return;if(Array.isArray(m))m.forEach(function(y){y.needsUpdate=true});else m.needsUpdate=true})}
  R.shadowMap.needsUpdate=true}
 R.setPixelRatio(P.ratio());shadows();
 /* HP / GPU dengan uniform terbatas: pakai jumlah lampu yang aman untuk shader */
 var gl=R.getContext(),mx=Math.min(gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS)||256,gl.getParameter(gl.MAX_FRAGMENT_UNIFORM_VECTORS)||256);
 var lim=mx>=1024?(coarse?{points:6,spots:4}:null):mx>=512?{points:6,spots:4}:mx>=256?{points:4,spots:2}:{points:2,spots:1};
 function caps(){L.caps=lim}
 caps();
 P.onChange(function(){R.setPixelRatio(P.ratio());shadows();caps();L.resort();if(o.resize)o.resize()});
 return{
  lights:L,
  /* render dengan jarak pandang sesuai profil. Nilai fog milik game dipulihkan setelah render, jadi efek cuaca/ruangan tidak berubah. */
  render:function(now,extraUniforms){
   L.update(now);
   var f=S.fog,k=P.cfg().draw,far,den,u=0;
   if(f&&k!==1){
    if(f.isFogExp2){den=f.density;if(den<.004)f.density=den/k}
    else if(f.far>300){far=f.far;f.far=far*k;if(extraUniforms&&extraUniforms.uFogFar){u=extraUniforms.uFogFar.value;extraUniforms.uFogFar.value=u*k}}}
   R.render(S,C);
   if(far!==undefined)f.far=far;if(den!==undefined)f.density=den;if(u)extraUniforms.uFogFar.value=u}
 }};

/* tombol kecil pilihan grafis (hanya laptop/PC) */
var btn=null;
function label(){if(btn)btn.textContent='⚙ Grafik: '+(P.auto?'Auto · ':'')+P.name+(P.tier<P.buildTier?' · muat ulang utk detail penuh ↻':'')}
function ui(){if(coarse||document.getElementById('gfxBtn'))return;
 var b=btn=document.createElement('button');b.id='gfxBtn';b.type='button';label();
 b.title='Ganti kualitas grafis (langsung diterapkan). Kepadatan dunia & partikel mengikuti setelah muat ulang. Shift+klik: muat ulang.';
 b.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:25;padding:4px 9px;font:600 11px sans-serif;color:#fff;background:#0b1118b3;border:1px solid #ffffff44;border-radius:12px;opacity:.55;cursor:pointer;pointer-events:auto;white-space:nowrap';
 b.onmouseenter=function(){b.style.opacity=1};b.onmouseleave=function(){b.style.opacity=.55};
 b.addEventListener('click',function(e){e.stopPropagation();if(e.shiftKey){location.reload();return}
  var order=['auto','low','mid','high'],cur=P.auto?'auto':KEYS[P.tier];P.set(order[(order.indexOf(cur)+1)%4]);b.blur()});
 b.addEventListener('mousedown',function(e){e.stopPropagation()});
 b.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
 (document.body||document.documentElement).appendChild(b)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ui);else ui();
try{console.info('[MyTown] Grafik: '+P.name+(P.auto?' (otomatis)':'')+' · RAM≈'+info.mem+'GB · core '+info.cores+(info.gpu?' · GPU '+info.gpu:''))}catch(e){}
})();
