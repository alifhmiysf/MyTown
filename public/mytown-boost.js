/* MyTown — BOOST: pemangkasan beban CPU per frame pada scene besar (Three.js r128). Tanpa mengubah dunia, fitur, atau kode game.
   Dimuat SETELAH three.min.js dan SEBELUM script game:  <script src="mytown-boost.js"></script>
   Dua teknik, keduanya dirancang agar hasil gambar identik:
   A) Dirty-check matriks: Object3D.updateMatrixWorld bawaan three memanggil compose() + perkalian matriks untuk SETIAP objek SETIAP frame
      (scene ini ±47.000 objek, hampir semuanya diam). Di sini compose() dan perkalian hanya dijalankan bila posisi/rotasi/skala/induk objek
      benar-benar berubah atau matrixWorldNeedsUpdate diminta. Hasil matriks sama persis dengan bawaan three.
   B) Culling grup statis: grup tingkat-atas yang sudah diam >4 dtk dihitung bola pembatasnya sekali. Selama render, grup yang
      (1) lebih jauh dari batas kabut, atau (2) di luar frustum kamera DAN di luar jangkauan peta bayangan, disembunyikan sementara
      (visible=false hanya selama panggilan render, lalu dikembalikan persis) sehingga traversal render, traversal bayangan, dan update
      matriksnya dilewati sekaligus. Kode game tidak pernah melihat flag yang berubah.
   Mati-kan: ?boost=0 di URL (tersimpan), ?boost=1 untuk menyalakan lagi, atau MT_BOOST.enable(false) di konsol.
   Konsol: MT_BOOST.stats() · MT_BOOST.verify() (bandingkan matriks dengan hitungan penuh bawaan three; harus mismatch=0). */
(function(){'use strict';
var T=window.THREE;if(!T||window.MT_BOOST)return;
var on=true;
try{var q=location.search;if(/[?&]boost=0\b/.test(q))localStorage.setItem('myTownBoost','0');else if(/[?&]boost=1\b/.test(q))localStorage.removeItem('myTownBoost');on=localStorage.getItem('myTownBoost')!=='0'}catch(e){}

var O=T.Object3D.prototype,origUMW=O.updateMatrixWorld;
var nowMs=0,S={dirty:0,clean:0,skipped:0,frames:0};
var SETTLE=4000;        // ms tanpa perubahan sebelum grup boleh di-cull
var SHADOW_SAFE=230;    // m: caster dalam jarak ini dari kamera tetap digambar (volume bayangan matahari ±72 x 320 m)
var FOG_MARGIN=40;      // m di luar batas kabut baru boleh dibuang
var MIN_MESH=6,MAX_NODES=6000,BUILD_PER_FRAME=3;
var INDOOR_FAR=240;     // m: jarak render grup saat pemain di dalam rumah (di luar itu kabut sudah >40% menutup)
var CAM_SAFE=16;        // m: tanpa bayangan dinamis (VERY LOW) cukup margin kecil di sekitar kamera; grup di luar frustum langsung dilewati
function shadowSafe(){if(window.__mtIndoor)return CAM_SAFE;var P=window.MT_PERF;try{var c=P&&P.cfg&&P.cfg();if(c&&c.shadow===0)return CAM_SAFE}catch(e){}return SHADOW_SAFE}

/* ---------- A) dirty-check matriks ---------- */
function mark(o){var t=o;while(t.parent&&t.parent.parent)t=t.parent;t._mtMv=nowMs}
O.updateMatrixWorld=function(force){
 if(this._mtSkip===1&&!force){S.skipped++;return}
 if(on&&this.matrixAutoUpdate){
  var p=this.position,qq=this.quaternion,s=this.scale,c=this._mtc,dirty;
  if(c===undefined){c=this._mtc=new Float64Array(10);dirty=true}
  else dirty=c[0]!==p.x||c[1]!==p.y||c[2]!==p.z||c[3]!==qq._x||c[4]!==qq._y||c[5]!==qq._z||c[6]!==qq._w||c[7]!==s.x||c[8]!==s.y||c[9]!==s.z||this._mtp!==this.parent;
  if(dirty){c[0]=p.x;c[1]=p.y;c[2]=p.z;c[3]=qq._x;c[4]=qq._y;c[5]=qq._z;c[6]=qq._w;c[7]=s.x;c[8]=s.y;c[9]=s.z;this._mtp=this.parent;
   this.updateMatrix();S.dirty++;mark(this)}   // updateMatrix() ikut menyalakan matrixWorldNeedsUpdate
  else S.clean++;
 }else if(this.matrixAutoUpdate)this.updateMatrix();
 if(this.matrixWorldNeedsUpdate||force){
  if(this.parent===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix);
  this.matrixWorldNeedsUpdate=false;force=true;
  if(on&&!this.matrixAutoUpdate)mark(this);   // objek bermatriks manual yang diminta update = perubahan
 }
 var ch=this.children;for(var i=0,l=ch.length;i<l;i++)ch[i].updateMatrixWorld(force)};

/* ---------- B) culling grup statis ---------- */
var mainScene=null,mainCam=null,list=[],listAt=-1e9,hidden=[],prevHid=new Set(),curHid=new Set(),planOut=[],buildQ=0;
var pm=new T.Matrix4(),fr=new T.Frustum(),sp=new T.Sphere(),v3=new T.Vector3(),cp=new T.Vector3();
var noop=T.Object3D.prototype.onBeforeRender;

function bound(g){ // bola pembatas dunia untuk seluruh subtree; null bila grup tidak aman di-cull
 g.updateMatrixWorld(true);
 var n=0,meshes=0,ok=true,x0=1e30,y0=1e30,z0=1e30,x1=-1e30,y1=-1e30,z1=-1e30;
 g.traverse(function(o){
  if(!ok)return;n++;
  if(n>MAX_NODES){ok=false;return}
  if(o.isInstancedMesh||o.isPoints||o.isLine||o.isSkinnedMesh||o.isSprite||o.isCamera){ok=false;return}
  if(o.onBeforeRender!==noop||o.onAfterRender!==O.onAfterRender){ok=false;return}
  if(!o.isMesh)return;
  if(o.frustumCulled===false||!o.geometry||!o.geometry.attributes||!o.geometry.attributes.position){ok=false;return}
  var m=o.material,ms=Array.isArray(m)?m:[m];
  for(var i=0;i<ms.length;i++){if(!ms[i]||ms[i].fog===false||ms[i].isShaderMaterial&&ms[i].uniforms&&ms[i].uniforms.time){ok=false;return}}
  var g0=o.geometry;if(!g0.boundingSphere)g0.computeBoundingSphere();var bs=g0.boundingSphere;
  if(!bs||!isFinite(bs.radius)){ok=false;return}
  v3.copy(bs.center).applyMatrix4(o.matrixWorld);
  var e=o.matrixWorld.elements,sc=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10])),r=bs.radius*sc;
  if(!isFinite(r)||!isFinite(v3.x)){ok=false;return}
  if(v3.x-r<x0)x0=v3.x-r;if(v3.y-r<y0)y0=v3.y-r;if(v3.z-r<z0)z0=v3.z-r;if(v3.x+r>x1)x1=v3.x+r;if(v3.y+r>y1)y1=v3.y+r;if(v3.z+r>z1)z1=v3.z+r;meshes++});
 if(!ok||meshes<MIN_MESH)return null;
 var r=Math.sqrt((x1-x0)*(x1-x0)+(y1-y0)*(y1-y0)+(z1-z0)*(z1-z0))/2;
 if(r>700)return null;                    // grup raksasa (daratan/laut/langit): biarkan culling bawaan
 return{x:(x0+x1)/2,y:(y0+y1)/2,z:(z0+z1)/2,r:r+1.5,at:nowMs,meshes:meshes}}

function rescan(sc){
 list=[];var ch=sc.children;
 for(var i=0;i<ch.length;i++){var g=ch[i];if(g.isMesh||g.isLight||g.isCamera||g.isPoints||g.isLine||g.isSprite)continue;if(g.children.length<MIN_MESH/2)continue;list.push(g)}
 listAt=nowMs}

function plan(cam){ // -> daftar grup yang boleh disembunyikan untuk kamera ini (tanpa mengubah apa pun)
 var sc=mainScene,out=planOut;out.length=0;if(!sc)return out;
 cam.updateMatrixWorld();pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);
 var e=cam.matrixWorld.elements;cp.set(e[12],e[13],e[14]);
 var f=sc.fog,far=(f&&!f.isFogExp2&&f.far>120&&f.far<1e5)?f.far+FOG_MARGIN:1e9;
 if(window.__mtIndoor&&far>INDOOR_FAR)far=INDOOR_FAR; // di dalam rumah: kota jauh (kabut >40%) tidak digambar
 if(nowMs-listAt>1500)rescan(sc);
 var built=0,safe=shadowSafe();
 for(var i=0;i<list.length;i++){var g=list[i];
  if(g.visible===false||g.parent!==sc)continue;
  var mv=g._mtMv;if(mv===undefined||nowMs-mv<SETTLE)continue;
  var b=g._mtB;
  if(b===undefined||b!==null&&b.at<mv||b===null&&g._mtBn<mv){ // belum dihitung / sudah usang
   if(built>=BUILD_PER_FRAME)continue;built++;
   b=bound(g);g._mtB=b;g._mtBn=nowMs;if(b===null)continue}
  if(b===null)continue;
  var dx=b.x-cp.x,dy=b.y-cp.y,dz=b.z-cp.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)-b.r;
  if(d>far){out.push(g);continue}
  if(d>safe){sp.center.set(b.x,b.y,b.z);sp.radius=b.r*1.05+4;if(!fr.intersectsSphere(sp))out.push(g)}}
 return out}

function begin(cam){
 nowMs=performance.now();
 var list2=plan(cam),cur=curHid;cur.clear();
 for(var i=0;i<list2.length;i++){var g=list2[i];cur.add(g);g._mtV=g.visible;g.visible=false;g._mtSkip=1;hidden.push(g)}
 // grup yang baru muncul kembali: matriksnya dilewati selama tersembunyi -> segarkan penuh sebelum digambar
 if(prevHid.size){var it=prevHid.values(),n=it.next();while(!n.done){if(!cur.has(n.value))n.value.updateMatrixWorld(true);n=it.next()}}
 curHid=prevHid;prevHid=cur}
function end(){for(var i=0;i<hidden.length;i++){var g=hidden[i];g.visible=g._mtV;g._mtSkip=0}hidden.length=0}

/* three r128: render() adalah method per-instance (this.render=...), bukan prototype -> bungkus konstruktor dan pasang hook pada tiap renderer baru */
function wrapRenderer(r){
 var R0=r.render;if(typeof R0!=='function'||R0.__mtb)return r;
 var f=function(scene,camera){
  if(!on||!camera||!scene||!scene.isScene)return R0.call(this,scene,camera);
  if(mainScene===null&&scene.children.length>1500){mainScene=scene;mainCam=camera}
  if(scene!==mainScene||camera!==mainCam){nowMs=performance.now();return R0.call(this,scene,camera)}
  S.frames++;
  try{begin(camera)}catch(err){end();on=false;try{console.warn('[MyTown boost] dimatikan karena galat:',err)}catch(x){}}
  try{return R0.call(this,scene,camera)}finally{end()}};
 f.__mtb=1;r.render=f;r._mtWrapped=f;(window.__mtRenderers||(window.__mtRenderers=[])).push(r);return r} // daftar renderer untuk mytown-prof.js (render() di r128 milik instance)
var WR=T.WebGLRenderer,WW=function(o){return wrapRenderer(new WR(o))};
WW.prototype=WR.prototype;for(var k in WR)try{WW[k]=WR[k]}catch(e){}
T.WebGLRenderer=WW;

/* ---------- alat uji ---------- */
function verify(root){ // bandingkan matrixWorld sekarang dengan hitungan penuh bawaan three; hanya objek matrixAutoUpdate yang dinilai
 root=root||mainScene;if(!root)return null;
 var snap=new Map(),bad=0,n=0,worst=0,sample=[];
 root.traverse(function(o){snap.set(o,o.matrixWorld.elements.slice())});
 end();origUMW.call(root,true);   // referensi: hitungan penuh murni bawaan three
 root.traverse(function(o){n++;var a=snap.get(o),b=o.matrixWorld.elements;if(!a)return;var m=0;for(var i=0;i<16;i++){var d=Math.abs(a[i]-b[i]);if(d>m)m=d}
  if(m>1e-5){bad++;if(sample.length<5)sample.push({type:o.type,auto:o.matrixAutoUpdate,err:m,depth:(function(x){var k=0;while(x.parent){x=x.parent;k++}return k})(o)})}if(m>worst)worst=m});
 return{objects:n,mismatch:bad,worstErr:worst,sample:sample}}
window.MT_BOOST={
 enable:function(v){on=!!v;if(!on)end();try{if(on)localStorage.removeItem('myTownBoost');else localStorage.setItem('myTownBoost','0')}catch(e){}},
 get on(){return on},verify:verify,plan:function(cam){nowMs=performance.now();return plan(cam||mainCam).slice()},
 stats:function(){var m=0,k=0;for(var i=0;i<list.length;i++){var b=list[i]._mtB;if(b){k++;m+=b.meshes}}
  return{aktif:on,grupKandidat:list.length,grupTerukur:k,meshTerukur:m,disembunyikanFrameIni:hidden.length,matriksBersih:S.clean,matriksKotor:S.dirty,dilewati:S.skipped,frame:S.frames}},
 _orig:origUMW};
})();
