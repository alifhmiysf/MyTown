/* MyTown — BOOST: pemangkasan beban CPU per frame pada scene besar (Three.js r128). Tanpa mengubah dunia, fitur, atau kode game.
   Dimuat SETELAH three.min.js dan SEBELUM script game:  <script src="mytown-boost.js"></script>
   Tiga teknik, semuanya dirancang agar hasil gambar identik (C = static batching, lihat bagian C di bawah):
   A) Dirty-check matriks: Object3D.updateMatrixWorld bawaan three memanggil compose() + perkalian matriks untuk SETIAP objek SETIAP frame
      (scene ini ±47.000 objek, hampir semuanya diam). Di sini compose() dan perkalian hanya dijalankan bila posisi/rotasi/skala/induk objek
      benar-benar berubah atau matrixWorldNeedsUpdate diminta. Hasil matriks sama persis dengan bawaan three.
   B) Culling grup statis: grup tingkat-atas yang sudah diam >4 dtk dihitung bola pembatasnya sekali. Selama render, grup yang
      (1) lebih jauh dari batas kabut, atau (2) di luar frustum kamera DAN di luar jangkauan peta bayangan, disembunyikan sementara
      (visible=false hanya selama panggilan render, lalu dikembalikan persis) sehingga traversal render, traversal bayangan, dan update
      matriksnya dilewati sekaligus. Kode game tidak pernah melihat flag yang berubah.
   Mati-kan: ?boost=0 di URL (batching saja: ?batch=0) (tersimpan), ?boost=1 untuk menyalakan lagi, atau MT_BOOST.enable(false) di konsol.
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
function mark(o){var t=o;o._mtMv=nowMs;if(o._mtBt!==undefined)bDirty.push(o);while(t.parent&&t.parent.parent)t=t.parent;t._mtMv=nowMs}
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
 for(var i=0;i<ch.length;i++){var g=ch[i];if(g===bRoot||g.isMesh||g.isLight||g.isCamera||g.isPoints||g.isLine||g.isSprite)continue;if(g.children.length<MIN_MESH/2)continue;list.push(g)}
 listAt=nowMs}

function plan(cam){ // -> daftar grup yang boleh disembunyikan untuk kamera ini (tanpa mengubah apa pun)
 var sc=mainScene,out=planOut;out.length=0;if(!sc)return out;
 cam.updateMatrixWorld();pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);
 var e=cam.matrixWorld.elements;cp.set(e[12],e[13],e[14]);
 var f=sc.fog,far=(f&&!f.isFogExp2&&f.far>120&&f.far<1e5)?f.far+FOG_MARGIN:1e9;
 if(window.__mtIndoor&&far>INDOOR_FAR)far=INDOOR_FAR; // di dalam rumah: kota jauh (kabut >40%) tidak digambar
 curFar=far;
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
 curHid=prevHid;prevHid=cur;
 if(bOn){try{bBegin(cam)}catch(err){bFail(err)}}else if(bList.length)bClear('off')}
function end(){bEnd();for(var i=0;i<hidden.length;i++){var g=hidden[i];g.visible=g._mtV;g._mtSkip=0}hidden.length=0}

/* ---------- C) static batching: mesh statis berdekatan + kelas material sama -> 1 draw call ----------
   Objek ASLI tidak diubah, dipindah, atau dihapus. Batch hanyalah salinan geometri (koordinat dunia, warna material dibake ke vertex color) yang
   digambar MENGGANTIKAN objek asalnya, dan hanya selama panggilan render() (sumber disembunyikan sementara lalu dikembalikan persis, sama seperti culling grup).
   Raycast, collision, traversal, userData, dan kode game tetap bekerja pada objek asli.
   Yang digabung (semua syarat): mesh opak (Lambert/Basic/Standard/Phong polos, tanpa normalMap/alphaMap/dll), 1 material, tanpa anak, tanpa onBeforeRender,
   layer normal, castShadow/receiveShadow sama, dan SELURUH rantai induknya diam >=BAT_SETTLE ms (memakai penanda _mtMv milik dirty-check A).
   Yang TIDAK digabung: InstancedMesh, SkinnedMesh, transparan, ShaderMaterial, emissive, renderOrder, frustumCulled=false, LOD, multi-material, morph.
   Batch dibongkar otomatis (sumber kembali digambar sendiri) bila: matriks sumber/induk berubah, visible/parent/geometry/material/castShadow berubah,
   warna/opacity/properti material berubah, atau layer sumber jadi 0. Material/objek yang membongkar >=2x dikecualikan permanen (tidak ada churn).
   Mati-kan: ?batch=0 di URL (tersimpan), ?batch=1 untuk menyalakan lagi, atau MT_BATCH.enable(false). Konsol: MT_BATCH.stats() */
var bOn=true;
try{var qb=location.search;if(/[?&]batch=0\b/.test(qb))localStorage.setItem('myTownBatch','0');else if(/[?&]batch=1\b/.test(qb))localStorage.removeItem('myTownBatch');bOn=localStorage.getItem('myTownBatch')!=='0'}catch(e){}
var BAT_SETTLE=3000,BAT_CELL=64,BAT_MAXV=24000,BAT_MINM=2,BAT_BUDGET=4,BAT_SCAN_MS=2,BAT_SCAN_EVERY=2500,BAT_POLL=8;
var bRoot=null,bList=[],bCand=new Map(),bQ=[],bScanI=-1,bScanAt=-1e9,bFrame=0,bDirty=[],bClassMat=new Map(),bStartAt=0,bFirstBuild=0;
var bStack=[],bQuiet=0;
var BS={built:0,killed:0,why:{},srcsNow:0,vertsNow:0,trisNow:0,buildMs:0,scanned:0,noBat:0,inel:{}};
var curFar=1e9,MatP=T.Material.prototype,nm3=new T.Matrix3(),v3a=new T.Vector3();
var OBC=MatP.onBeforeCompile,CPK=MatP.customProgramCacheKey;
function why(k){if(!bQuiet)BS.inel[k]=(BS.inel[k]||0)+1;return 0}

/* kelas batch = semua yang HARUS sama agar satu material bisa mewakili; warna bukan bagian kelas (dibake ke vertex color) */
function bClass(o){
 var m=o.material;
 if(!m||Array.isArray(m))return why('multi');
 if(m.transparent||m.opacity!==1||m.alphaTest>0||m.wireframe||m.visible===false||m._mtNoBat)return why('mat');
 var ty=m.isMeshPhysicalMaterial||m.isMeshToonMaterial?0:m.isMeshStandardMaterial?'S':m.isMeshPhongMaterial?'P':m.isMeshLambertMaterial?'L':m.isMeshBasicMaterial?'B':0;
 if(!ty)return why('type');
 if(m.alphaMap||m.normalMap||m.emissiveMap||m.lightMap||m.aoMap||m.bumpMap||m.displacementMap||m.envMap||m.roughnessMap||m.metalnessMap||m.specularMap||m.gradientMap||m.clippingPlanes&&m.clippingPlanes.length)return why('maps');
 if(m.emissive&&m.emissive.getHex()!==0)return why('emissive');
 if(m.onBeforeCompile!==OBC||m.customProgramCacheKey!==CPK)return why('custom');
 var ge=o.geometry;if(!ge||!ge.isBufferGeometry)return why('geo');
 var A=ge.attributes,P=A.position;
 if(!P||P.itemSize!==3||!P.array||P.count<3)return why('geo');
 if(ge.morphAttributes&&(ge.morphAttributes.position||ge.morphAttributes.normal))return why('morph');
 var dr=ge.drawRange;if(dr.start!==0||dr.count!==Infinity)return why('range');
 for(var k in A)if(k!=='position'&&k!=='normal'&&k!=='uv'&&k!=='color')return why('attr');
 var vc=!!m.vertexColors;
 if(vc&&(!A.color||A.color.itemSize!==3))return why('vc');
 if(ty!=='B'&&!A.normal)return why('nonormal');
 if(m.map&&!A.uv)return why('nouv');
 return ty+(vc?'v':'')+'|'+(m.map?m.map.uuid:'')+'|'+m.side+'|'+(m.flatShading?1:0)+'|'+(m.fog?1:0)+'|'+(m.depthWrite?1:0)+(m.depthTest?1:0)+'|'+(m.polygonOffset?m.polygonOffsetFactor+','+m.polygonOffsetUnits:'')+'|'+m.blending+'|'+(m.roughness!==undefined?m.roughness+','+m.metalness:'')+(m.shininess!==undefined?'|'+m.shininess+','+m.specular.getHex():'')+(m.combine!==undefined?'|'+m.combine+','+m.reflectivity:'')+'|'+(o.castShadow?1:0)+(o.receiveShadow?1:0)+(m.dithering?1:0)+(m.toneMapped?1:0)}

/* seluruh rantai induk (sampai scene) harus diam >= BAT_SETTLE, terlihat, dan tidak dikecualikan */
function bSettled(o){
 var t=nowMs-BAT_SETTLE,a=o;
 while(a&&a!==mainScene){
  if(a._mtMv===undefined||a._mtMv>t||a._mtNoBat||a.visible===false||a.isLOD||a.isSkinnedMesh||a.isCamera)return false;
  a=a.parent}
 return a===mainScene}

function bVisit(o){
 BS.scanned++;
 if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||o._mtIn||o._mtNoBat)return;
 if(!o.visible||o.frustumCulled===false||o.renderOrder!==0||o.children.length||o.customDepthMaterial||o.customDistanceMaterial)return;
 var lm=o.layers.mask;if(lm!==1&&lm!==32)return;
 if(o.onBeforeRender!==noop||o.onAfterRender!==O.onAfterRender)return;
 var cls=bClass(o);if(!cls||!bSettled(o))return;
 var ge=o.geometry;if(!ge.boundingSphere)ge.computeBoundingSphere();var bs=ge.boundingSphere;if(!bs||!isFinite(bs.radius))return;
 v3a.copy(bs.center).applyMatrix4(o.matrixWorld);
 var e=o.matrixWorld.elements,sc=Math.sqrt(Math.max(e[0]*e[0]+e[1]*e[1]+e[2]*e[2],e[4]*e[4]+e[5]*e[5]+e[6]*e[6],e[8]*e[8]+e[9]*e[9]+e[10]*e[10])),r=bs.radius*sc;
 if(!isFinite(r)||!isFinite(v3a.x))return;
 /* ember kecil jauh disembunyikan PERF4 pada jarak 40+r*140; batch dipisah per ukuran agar jarak culling-nya tetap setara */
 var bk=o.userData&&o.userData.keep?4:r<.4?0:r<1.5?1:r<5?2:3;
 var key=cls+'#'+bk+'#'+Math.floor(v3a.x/BAT_CELL)+','+Math.floor(v3a.y/BAT_CELL)+','+Math.floor(v3a.z/BAT_CELL);
 var a=bCand.get(key);if(!a){a=[];bCand.set(key,a)}a.push(o);o._mtR=r;o._mtBk=bk}

function bScanStep(){
 var sc=mainScene;if(!sc||!bRoot)return;
 if(bScanI<0){if(nowMs-bScanAt<BAT_SCAN_EVERY||bQ.length)return;bScanI=0;bScanAt=nowMs;bCand.clear();bStack.length=0}
 var dl=performance.now()+BAT_SCAN_MS,n=0,ch=sc.children;
 for(;;){
  if(!bStack.length){if(bScanI>=ch.length)break;var g=ch[bScanI++];if(g===bRoot||g._mtNoBat)continue;bStack.push(g)}
  var o=bStack.pop();if(o._mtNoBat)continue;
  bVisit(o);var c=o.children;for(var i=c.length-1;i>=0;i--)bStack.push(c[i]);
  if((++n&31)===0&&performance.now()>dl)return}
 bScanI=-1;bScanAt=nowMs;
 bCand.forEach(function(arr,key){if(arr.length>=BAT_MINM)bQ.push({k:key,a:arr,ch:null})});bCand.clear()}

var BF=Float32Array;
function f32(at){if(at.isBufferAttribute&&!at.isInterleavedBufferAttribute&&at.array instanceof BF&&!at.normalized)return at.array;
 var n=at.count,s=at.itemSize,out=new BF(n*s);for(var i=0;i<n;i++){out[i*s]=at.getX(i);if(s>1)out[i*s+1]=at.getY(i);if(s>2)out[i*s+2]=at.getZ(i)}return out}

function bClassMaterial(cls,m0){
 var cm=bClassMat.get(cls);if(cm)return cm;
 cm=m0.clone();cm.vertexColors=true;cm.color.setRGB(1,1,1);cm.userData={};cm.name='mtBatch';cm._mtBatchMat=1;
 bClassMat.set(cls,cm);return cm}

function bMatSnap(m){return[m.color.r,m.color.g,m.color.b,m.opacity,m.transparent,m.side,m.map,m.roughness,m.metalness,m.flatShading,m.wireframe,m.visible,m.emissive?m.emissive.getHex():0,m.vertexColors,m.alphaTest,m.depthWrite,m.fog,m.shininess,m.onBeforeCompile,m.polygonOffset]}
function bMatSame(m,s){var c=bMatSnap(m);for(var i=0;i<c.length;i++)if(c[i]!==s[i])return false;return true}

function bPrep(job){ // saring ulang kandidat (keadaan bisa berubah sejak pindai) lalu pecah per BAT_MAXV vertex
 var list=[],i,o,cls=job.k.split('#')[0];bQuiet=1;
 for(i=0;i<job.a.length;i++){o=job.a[i];
  if(o._mtIn||!o.visible||o.parent===null||o.children.length||!bSettled(o))continue;
  var lm=o.layers.mask;if(lm!==1&&lm!==32)continue;
  if(bClass(o)!==cls)continue;list.push(o)}
 bQuiet=0;job.ch=[];job.cls=cls;
 var chunk=[],verts=0;
 for(i=0;i<list.length;i++){o=list[i];var pc=o.geometry.attributes.position.count;
  if(pc>BAT_MAXV)continue;
  if(verts+pc>BAT_MAXV&&chunk.length){if(chunk.length>=BAT_MINM)job.ch.push(chunk);chunk=[];verts=0}
  chunk.push(o);verts+=pc}
 if(chunk.length>=BAT_MINM)job.ch.push(chunk)}
function bBuildStep(){
 var dl=performance.now()+BAT_BUDGET,t0=performance.now();
 while(bQ.length&&performance.now()<dl){
  var job=bQ[bQ.length-1];if(!job.ch)bPrep(job);
  if(job.ch.length)bMerge(job.ch.pop(),job.cls);
  if(!job.ch.length)bQ.pop()}
 BS.buildMs+=performance.now()-t0}

function bMerge(list,cls){
 var m0=list[0].material,hasN=!m0.isMeshBasicMaterial,hasUV=!!m0.map,V=0,I=0,i,j,o;
 for(i=0;i<list.length;i++){var g0=list[i].geometry;V+=g0.attributes.position.count;I+=g0.index?g0.index.count:g0.attributes.position.count}
 /* pusat batch = rata-rata pusat bola sumber (koordinat relatif -> presisi float32 lebih baik) */
 var cx=0,cy=0,cz=0;
 for(i=0;i<list.length;i++){o=list[i];var gb=o.geometry.boundingSphere;v3a.copy(gb.center).applyMatrix4(o.matrixWorld);cx+=v3a.x;cy+=v3a.y;cz+=v3a.z}
 cx/=list.length;cy/=list.length;cz/=list.length;
 var P=new BF(V*3),N=hasN?new Int16Array(V*3):null,U=hasUV?new BF(V*2):null,C=new Uint8Array(V*3),X=new Uint16Array(I),
     vo=0,io=0,minx=1e30,miny=1e30,minz=1e30,maxx=-1e30,maxy=-1e30,maxz=-1e30,rmax=0,mats=new Map(),anc=new Set();
 for(i=0;i<list.length;i++){
  o=list[i];var ge=o.geometry,A=ge.attributes,e=o.matrixWorld.elements,m=o.material,n=A.position.count;
  var pa=f32(A.position),na=hasN?f32(A.normal):null,ua=hasUV?f32(A.uv):null,ca=m.vertexColors?f32(A.color):null;
  var neg=o.matrixWorld.determinant()<0;if(hasN)nm3.getNormalMatrix(o.matrixWorld);var ne=nm3.elements;
  var cr=m.color.r,cg=m.color.g,cb=m.color.b;
  for(j=0;j<n;j++){var x=pa[j*3],y=pa[j*3+1],z=pa[j*3+2],k=(vo+j)*3;
   var wx=e[0]*x+e[4]*y+e[8]*z+e[12]-cx,wy=e[1]*x+e[5]*y+e[9]*z+e[13]-cy,wz=e[2]*x+e[6]*y+e[10]*z+e[14]-cz;
   P[k]=wx;P[k+1]=wy;P[k+2]=wz;
   if(wx<minx)minx=wx;if(wx>maxx)maxx=wx;if(wy<miny)miny=wy;if(wy>maxy)maxy=wy;if(wz<minz)minz=wz;if(wz>maxz)maxz=wz;
   if(hasN){var nx=na[j*3],ny=na[j*3+1],nz=na[j*3+2];
    var tx=ne[0]*nx+ne[3]*ny+ne[6]*nz,ty=ne[1]*nx+ne[4]*ny+ne[7]*nz,tz=ne[2]*nx+ne[5]*ny+ne[8]*nz,l=Math.sqrt(tx*tx+ty*ty+tz*tz)||1;
    N[k]=Math.round(tx/l*32767);N[k+1]=Math.round(ty/l*32767);N[k+2]=Math.round(tz/l*32767)}
   if(hasUV){U[(vo+j)*2]=ua[j*2];U[(vo+j)*2+1]=ua[j*2+1]}
   var r0=cr,g0=cg,b0=cb;if(ca){r0*=ca[j*3];g0*=ca[j*3+1];b0*=ca[j*3+2]}
   C[k]=Math.max(0,Math.min(255,Math.round(r0*255)));C[k+1]=Math.max(0,Math.min(255,Math.round(g0*255)));C[k+2]=Math.max(0,Math.min(255,Math.round(b0*255)))}
  var ix=ge.index;
  if(ix){var ia=ix.array,ic=ix.count;for(j=0;j<ic;j+=3){var a0=ia[j]+vo,a1=ia[j+1]+vo,a2=ia[j+2]+vo;X[io++]=a0;if(neg){X[io++]=a2;X[io++]=a1}else{X[io++]=a1;X[io++]=a2}}}
  else{for(j=0;j<n;j+=3){X[io++]=vo+j;if(neg){X[io++]=vo+j+2;X[io++]=vo+j+1}else{X[io++]=vo+j+1;X[io++]=vo+j+2}}}
  vo+=n;if(o._mtR>rmax)rmax=o._mtR;
  if(!mats.has(m))mats.set(m,bMatSnap(m));
 }
  var geo=new T.BufferGeometry(),drop=function(){this.array=null};
 geo.setAttribute('position',new T.BufferAttribute(P,3).onUpload(drop));
 if(hasN)geo.setAttribute('normal',new T.BufferAttribute(N,3,true).onUpload(drop));
 if(hasUV)geo.setAttribute('uv',new T.BufferAttribute(U,2).onUpload(drop));
 geo.setAttribute('color',new T.BufferAttribute(C,3,true).onUpload(drop));
 geo.setIndex(new T.BufferAttribute(X,1).onUpload(drop));
 geo.boundingBox=new T.Box3(new T.Vector3(minx,miny,minz),new T.Vector3(maxx,maxy,maxz));
 var bc=new T.Vector3((minx+maxx)/2,(miny+maxy)/2,(minz+maxz)/2),rad=0;
 for(j=0;j<V;j++){var dx=P[j*3]-bc.x,dy=P[j*3+1]-bc.y,dz=P[j*3+2]-bc.z,d2=dx*dx+dy*dy+dz*dz;if(d2>rad)rad=d2}
 geo.boundingSphere=new T.Sphere(bc,Math.sqrt(rad)+.01);
 var mesh=new T.Mesh(geo,bClassMaterial(cls,m0));
 mesh.castShadow=list[0].castShadow;mesh.receiveShadow=list[0].receiveShadow;mesh.matrixAutoUpdate=false;
 mesh.position.set(cx,cy,cz);mesh.updateMatrix();mesh.matrixWorldNeedsUpdate=true;mesh.visible=false;mesh.name='mtBatch';
 mesh.raycast=function(){};mesh.userData.keep=true;mesh.userData.__mtBatch=1;mesh.userData.__noChunk=true;
 bRoot.add(mesh);
 /* pantau: sumber + semua leluhur (matriks/visible/parent) */
 var b={mesh:mesh,s:list,h:0,i:bList.length,snap:new Array(list.length),w:[],wp:[],mats:mats,
  cx:cx+bc.x,cy:cy+bc.y,cz:cz+bc.z,r:geo.boundingSphere.radius,cullD:list[0]._mtBk===4?1e9:40+rmax*140,at:nowMs};
 for(i=0;i<list.length;i++){o=list[i];o._mtIn=b;o._mtP=o.parent;b.snap[i]=[o.parent,o.geometry,o.material,o.castShadow,o.receiveShadow];
  for(var a=o;a&&a!==mainScene;a=a.parent)anc.add(a)}
 anc.forEach(function(a){b.w.push(a);b.wp.push(a.parent);(a._mtBt||(a._mtBt=[])).push(b)});
 bList.push(b);BS.built++;BS.srcsNow+=list.length;BS.vertsNow+=V;BS.trisNow+=io/3;
 if(!bFirstBuild)bFirstBuild=nowMs}

function bKill(b,why){
 if(b.dead)return;b.dead=true;
 for(var j=0;j<b.h;j++)b.s[j].visible=true;b.h=0;
 var last=bList.pop();if(last!==b){bList[b.i]=last;last.i=b.i}
 if(b.mesh.parent)b.mesh.parent.remove(b.mesh);b.mesh.geometry.dispose();
 for(var i=0;i<b.s.length;i++){b.s[i]._mtIn=null}
 for(i=0;i<b.w.length;i++){var arr=b.w[i]._mtBt;if(arr){var k=arr.indexOf(b);if(k>=0)arr.splice(k,1);if(!arr.length)b.w[i]._mtBt=undefined}}
 BS.killed++;BS.why[why]=(BS.why[why]||0)+1;BS.srcsNow-=b.s.length;BS.vertsNow-=b.mesh.geometry.attributes.position.count;BS.trisNow-=b.mesh.geometry.index.count/3;
 return b}
function bPunish(o,b){ // objek/material yang berulang membongkar batch dikecualikan permanen (cegah churn)
 if(!o)return;o._mtKills=(o._mtKills||0)+1;if(o._mtKills>=2){o._mtNoBat=1;BS.noBat++}}

function bPoll(b){
 var i,w=b.w,wp=b.wp;
 for(i=0;i<w.length;i++){if(w[i].visible===false||w[i].parent!==wp[i]){bKill(b,'anc');return}}
 var s=b.s,sn=b.snap;
 for(i=0;i<s.length;i++){var o=s[i],q=sn[i];
  if(o.parent!==q[0]||o.geometry!==q[1]||o.material!==q[2]||o.castShadow!==q[3]||o.receiveShadow!==q[4]||o.renderOrder!==0||o.layers.mask===0||o.layers.mask>32){bPunish(o,b);bKill(b,'src');return}}
 var bad=null;b.mats.forEach(function(sn2,m){if(!bad&&!bMatSame(m,sn2))bad=m});
 if(bad){bad._mtKills=(bad._mtKills||0)+1;if(bad._mtKills>=2){bad._mtNoBat=1;BS.noBat++}bKill(b,'mat')}}

function bEnsureRoot(){if(!bRoot){if(!mainScene)return false;bRoot=new T.Group();bRoot.name='mtBatchRoot';bRoot._mtBatchRoot=1;bRoot._mtNoBat=1;mainScene.add(bRoot)}return true}
function bFlush(){ // selesaikan pindai+bangun sekarang juga (uji/benchmark); tanpa batas waktu
 if(!bEnsureRoot())return;nowMs=performance.now();var sv=[BAT_SCAN_MS,BAT_BUDGET];BAT_SCAN_MS=1e9;BAT_BUDGET=1e9;
 try{for(var k=0;k<3;k++){bScanAt=-1e9;bScanI=-1;bScanStep();while(bQ.length)bBuildStep()}}finally{BAT_SCAN_MS=sv[0];BAT_BUDGET=sv[1]}}
function bBegin(cam){
 bFrame++;
 if(!bEnsureRoot())return;
 var i,j,b;
 for(i=0;i<bDirty.length;i++){var n=bDirty[i],arr=n._mtBt;if(arr){var cp2=arr.slice();for(j=0;j<cp2.length;j++){bPunish(n,cp2[j]);bKill(cp2[j],'move')}}}
 bDirty.length=0;
 /* pindai & bangun bertahap (anggaran waktu), tidak pernah lebih dari BAT_BUDGET ms per frame */
 bScanStep();
 if(bQ.length)bBuildStep();
 var far=curFar;
 for(i=bList.length-1;i>=0;i--){b=bList[i];if(!b)continue;
  if((bFrame+i)%BAT_POLL===0){bPoll(b);if(b.dead)continue}
  var s=b.s,ok=true;
  for(j=0;j<s.length;j++){var o=s[j];if(o.visible===false||o.parent!==o._mtP){ok=false;break}o.visible=false;b.h=j+1}
  if(!ok){bKill(b,'vis');continue}
  var dx=b.cx-cp.x,dy=b.cy-cp.y,dz=b.cz-cp.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz)-b.r;
  b.mesh.visible=d<=far&&d<=b.cullD}}
function bEnd(){
 for(var i=0;i<bList.length;i++){var b=bList[i],s=b.s;for(var j=0;j<b.h;j++)s[j].visible=true;b.h=0;b.mesh.visible=false}}
function bClear(why){for(var i=bList.length-1;i>=0;i--)bKill(bList[i],why||'clear');bQ.length=0;bCand.clear();bScanI=-1}

function bFail(err){try{bEnd();bClear('error')}catch(x){}bOn=false;try{console.warn('[MyTown boost] batching dimatikan karena galat:',err)}catch(x){}}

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
 f.__mtb=1;r.render=f;r._mtWrapped=f;try{r.domElement.addEventListener('webglcontextlost',function(){bFail('webgl context lost')},false)}catch(x){}(window.__mtRenderers||(window.__mtRenderers=[])).push(r);return r} // daftar renderer untuk mytown-prof.js (render() di r128 milik instance)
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
window.MT_BATCH={
 enable:function(v){bOn=!!v;if(!bOn){bEnd();bClear('off')}try{if(bOn)localStorage.removeItem('myTownBatch');else localStorage.setItem('myTownBatch','0')}catch(e){}},
 get on(){return bOn},clear:function(){bEnd();bClear('manual')},flush:function(){bFlush();return this.stats()},
 stats:function(){var t=0,n=0;for(var i=0;i<bList.length;i++){n+=bList[i].s.length;t+=bList[i].mesh.visible?1:0}
  return{aktif:bOn,batch:bList.length,batchTergambarFrameIni:t,meshDigabung:n,vertex:BS.vertsNow,segitiga:Math.round(BS.trisNow),dibangun:BS.built,dibongkar:BS.killed,alasanBongkar:BS.why,dikecualikanPermanen:BS.noBat,antrean:bQ.length,msBangunTotal:Math.round(BS.buildMs),tidakDigabung:BS.inel}}};
window.MT_BOOST={
 enable:function(v){on=!!v;if(!on)end();try{if(on)localStorage.removeItem('myTownBoost');else localStorage.setItem('myTownBoost','0')}catch(e){}},
 get on(){return on},get scene(){return mainScene},get camera(){return mainCam},verify:verify,plan:function(cam){nowMs=performance.now();return plan(cam||mainCam).slice()},
 stats:function(){var m=0,k=0;for(var i=0;i<list.length;i++){var b=list[i]._mtB;if(b){k++;m+=b.meshes}}
  return{aktif:on,grupKandidat:list.length,grupTerukur:k,meshTerukur:m,disembunyikanFrameIni:hidden.length,matriksBersih:S.clean,matriksKotor:S.dirty,dilewati:S.skipped,frame:S.frames}},
 _orig:origUMW};
})();
