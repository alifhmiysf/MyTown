/* MyTown — VILLAGE (Fase 2, bagian 1-4): desa chalet tepi danau Alpen, gereja berlonceng, pondok pendaki, padang bunga.
   Pasang setelah semua script game: <script src="mytown-village.js"></script>
   Cara kerja: lokasi dicari otomatis dari ALP.raw (datar, tidak di air/jalan). Semua bagian bangunan dikumpulkan lalu dibuat
   satu InstancedMesh per bahan (±14 draw call). Pohon yang tertimpa disembunyikan dan bisa dikembalikan. Asap = satu Points.
   Tier: 0/1 penuh, 2 bunga/rumput separuh, 3 seperempat tanpa asap. Mati: ?village=0 (tersimpan), nyala: ?village=1.
   Konsol: MT_VILLAGE.state() · MT_VILLAGE.enable(false) · MT_VILLAGE.go('dalam'|'desa'|'gereja'|'pondok') */
(function(){'use strict';
var T=window.THREE;if(!T||window.MT_VILLAGE)return;
var on=true;
try{var q=location.search;if(/[?&]village=0\b/.test(q))localStorage.setItem('myTownVillage','0');else if(/[?&]village=1\b/.test(q))localStorage.removeItem('myTownVillage');on=localStorage.getItem('myTownVillage')!=='0'}catch(e){}

var A,raw,ready=false,shown=false,meshes=[],veg=[],boxes=[],sites=[],church=null,hut=null,chim=[],smoke=null,winMat,hidden=[],bags={},last=0,hour=-1,inner=[],AC=null,healing=false;
var LK={x:230,z:-1330,rx:110,rz:70},seed=4211,o=new T.Object3D(),base=new T.Object3D(),M=new T.Matrix4();
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
function ground(x,z){var h=window.__P3H?window.__P3H(x,z):NaN;return isFinite(h)?h:raw(x,z)}
function segD(x,z,a,b){var dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)}
function roadD(x,z){var b=A.BR,R=[[[b.x,b.z0],[b.x,-1245],[b.x+90,-1330],[400,-1450],[450,-1560],[470,-1638]],[[400,-1450],[345,-1560],[318,-1600],[300,-1640]],[[20,-1450],[55,-1560],[95,-1650]]],d=1e9;
 R.forEach(function(p){for(var i=1;i<p.length;i++)d=Math.min(d,segD(x,z,p[i-1],p[i]))});return d}
function flat(x,z,r){var lo=1e9,hi=-1e9;for(var i=-1;i<=1;i++)for(var j=-1;j<=1;j++){var h=raw(x+i*r,z+j*r);lo=Math.min(lo,h);hi=Math.max(hi,h)}return{lo:lo,hi:hi}}
function free(x,z,gap){return sites.every(function(s){return Math.hypot(s.x-x,s.z-z)>gap})}
function find(r,range,gap,ld0,ld1,n){var out=[];
 for(var ld=ld0;ld<=ld1&&out.length<n;ld+=.22)for(var i=0;i<30&&out.length<n;i++){var a=i*.2094+ld,x=LK.x+Math.cos(a)*LK.rx*ld,z=LK.z+Math.sin(a)*LK.rz*ld,f=flat(x,z,r);
  if(f.lo>.4&&f.hi-f.lo<range&&roadD(x,z)>r+7&&free(x,z,gap)){var s={x:x,z:z,y:f.hi,lo:f.lo,rot:Math.atan2(LK.x-x,LK.z-z),r:r};sites.push(s);out.push(s)}}
 return out}

/* kumpulkan instance per bahan */
function put(k,lx,ly,lz,sx,sy,sz,ry,rz,col){
 o.position.set(lx,ly,lz);o.rotation.set(0,ry||0,rz||0);o.scale.set(sx,sy,sz);o.updateMatrix();
 (bags[k]||(bags[k]=[])).push([new T.Matrix4().multiplyMatrices(base.matrix,o.matrix),col])}
function frame(x,y,z,rot){base.position.set(x,y,z);base.rotation.set(0,rot,0);base.updateMatrix()}
function collide(s,hw,hd){boxes.push({x:s.x,z:s.z,c:Math.cos(s.rot),s:Math.sin(s.rot),hw:hw,hd:hd})}

var houses=[],cur=null,FL=.2;
function toW(h,lx,lz){var c=Math.cos(h.rot),n=Math.sin(h.rot);return{x:h.x+lx*c+lz*n,z:h.z-lx*n+lz*c}}
function toL(h,x,z){var c=Math.cos(h.rot),n=Math.sin(h.rot),dx=x-h.x,dz=z-h.z;return{x:dx*c-dz*n,z:dx*n+dz*c}}
function solid(s,lx,lz,hw,hd){var w=toW(s,lx,lz);boxes.push({x:w.x,z:w.z,c:Math.cos(s.rot),s:Math.sin(s.rot),hw:hw,hd:hd})}
function chalet(s,small){
 var W=small?5.4:6.6+rnd()*1.4,D=small?4.6:5.6,H=small?2.8:4.6,dep=s.y-s.lo+1,top=.8+H,DW=1.8,DT=2.6;
 var logs=[0x8a5a36,0x7b4e2e,0x96663f],stones=[0x8d8a84,0x77746f,0xa19c92],i,k;
 frame(s.x,s.y,s.z,s.rot);houses.push({x:s.x,y:s.y,z:s.z,rot:s.rot,W:W,D:D,g:ground(toW(s,0,D/2+1.8).x,toW(s,0,D/2+1.8).z)});
 // fondasi batu bersusun + lantai papan
 put('stone',0,(FL-dep)/2-.03,0,W+.2,dep+FL,D+.2);
 for(k=0;k<3;k++)for(i=0;i<10;i++){var u=-W/2+(i+.5)*W/10,y=FL-.2-k*.34;
  [-1,1].forEach(function(sd){if(!(sd>0&&Math.abs(u)<DW/2))put('rock',u,y,sd*(D/2+.14),W/10-.05,.3,.16,0,0,stones[(i+k)%3]);put('rock',sd*(W/2+.14),y,u*D/W,.16,.3,D/10-.05,0,0,stones[(i+k+1)%3])})}
 for(i=0;i<10;i++)put('floor',-W/2+(i+.5)*W/10,FL,0,W/10-.03,.06,D-.1,0,0,i%2?0xb5834f:0xa87645);
 // dinding balok kayu, pintu benar-benar terbuka
 var side=(W-DW)/2;
 function wall(lx,y,lz,sx,sy,sz){put('log',lx,y,lz,sx,sy,sz,0,0,logs[Math.round(y/.3)%3])}
 for(var y=FL+.15;y<top;y+=.3){wall(0,y,-D/2,W,.28,.25);wall(-W/2,y,0,.25,.28,D);wall(W/2,y,0,.25,.28,D);
  if(y<DT)[-1,1].forEach(function(sd){wall(sd*(DW+side)/2,y,D/2,side,.28,.25)});else wall(0,y,D/2,W,.28,.25)}
 [-1,1].forEach(function(a){[-1,1].forEach(function(b){put('wood',a*W/2,(top+FL)/2,b*D/2,.34,top-FL,.34)})});
 solid(s,0,-D/2,W/2,.14);solid(s,-W/2,0,.14,D/2);solid(s,W/2,0,.14,D/2);
 [-1,1].forEach(function(sd){solid(s,sd*(DW+side)/2,D/2,side/2,.14);put('wood',sd*DW/2,(FL+DT)/2,D/2+.04,.16,DT-FL,.3)});
 put('wood',0,DT,D/2+.04,DW+.3,.18,.32);put('wood',-DW/2-.45,(FL+DT)/2,D/2+.2,.85,DT-FL-.1,.09);
 put('stone',0,FL-.14,D/2+.5,DW+.4,.2,.8);put('stone',0,FL-.34,D/2+1.1,DW+.7,.2,.6);
 // jendela berkusen + daun jendela
 function window_(lx,y,lz,f){var fx=f?.1:1,fz=f?1:.1;
  put('win',lx,y,lz,f?.32:.95,1,f?.95:.32);
  [-.55,.55].forEach(function(d){put('frame',lx+(f?0:d),y,lz+(f?d:0),f?.36:.1,1.2,f?.1:.36);put('shutter',lx+(f?0:d*1.62),y,lz+(f?d*1.62:0),f?.3:.42,1.1,f?.42:.3);put('frame',lx,y+d,lz,f?.36:1.2,.1,f?1.2:.36)});
  put('frame',lx,y,lz,f?.34:.06,1,f?.06:.34)}
 [-1,1].forEach(function(sd){window_(sd*W*.32,1.7,D/2,false);window_(sd*W/2,1.7,0,true);if(!small)window_(sd*W*.26,4.3,D/2,false)});
 // atap dua bidang, barisan sirap, dinding segitiga kayu
 var half=(W+1.6)/2,ang=Math.atan(2.5/half),len=Math.hypot(half,2.5);
 put('gable',0,top,0,W,2.5*W/(W+1.6),D+.1);
 [-1,1].forEach(function(sd){put('roof',sd*half/2,top+1.25,0,len,.16,D+1.6,0,-sd*ang);
  for(var j=0;j<7;j++){var t=(j+.5)/7;put('shingle',sd*half*(1-t),top+2.5*t+.11,0,.2,.07,D+1.64,0,-sd*ang)}
  [-1,1].forEach(function(e){put('wood',sd*half/2,top+1.2,e*(D/2+.8),len,.22,.1,0,-sd*ang)})});
 put('wood',0,top+2.58,0,.22,.2,D+1.7);
 if(!small){put('wood',0,3.35,D/2+.6,W+.4,.16,1.2);put('wood',0,4.15,D/2+1.15,W+.4,.1,.1);
  for(i=0;i<=8;i++){var bx=-W/2+i*W/8;put('wood',bx,3.75,D/2+1.15,.09,.8,.09);if(i<8){put('leaf',bx+W/16,4.22,D/2+1.2,.55,.22,.28);put('bloom',bx+W/16,4.4,D/2+1.2,.17,.17,.17,0,0,i%2?0xe33b4f:0xff7aa8)}}}
 for(i=0;i<10;i++)for(k=0;k<2;k++)put('rock',W*.27+(k-.5)*.34,top+.9+i*.22,-D*.2,.33,.2,.66,0,0,stones[(i+k)%3]);
 chim.push(new T.Vector3(W*.27,top+3.2,-D*.2).applyMatrix4(base.matrix));
 // interior: plafon, ranjang, perapian, meja-kursi, rak, karpet
 put('floor',0,3.12,0,W-.2,.08,D-.2,0,0,0xc49a6c);
 for(i=-1;i<=1;i++)put('wood',0,3.02,i*D*.28,W-.2,.14,.16);
 var bx0=-W/2+.85,bz=-D/2+1.25;
 put('wood',bx0,FL+.25,bz,1.3,.4,2.1);put('cloth',bx0,FL+.52,bz+.25,1.25,.18,1.5,0,0,0xb83a3a);put('cloth',bx0,FL+.55,bz-.75,1,.2,.45,0,0,0xf2eee4);put('wood',bx0,FL+.65,bz-1.05,1.3,.9,.1);solid(s,bx0,bz,.65,1.05);
 var hx=W*.22,hz=-D/2+.4;
 put('stone',hx,FL+.65,hz,1.5,1.3,.55);put('stone',hx,FL+2.1,hz-.08,.9,1.7,.4);put('dark',hx,FL+.45,hz+.27,.85,.7,.04);put('fire',hx,FL+.3,hz+.31,.45,.35,.05);put('fire',hx,FL+.55,hz+.31,.2,.3,.05);put('wood',hx,FL+1.36,hz+.05,1.7,.1,.7);solid(s,hx,hz,.75,.3);
 var tx=W/2-1.2,tz=D*.12;
 put('cloth',tx-.5,FL+.05,tz,2,.02,1.9,0,0,0x8c2f39);put('wood',tx,FL+.78,tz,.95,.08,.95);put('wood',tx,FL+.4,tz,.14,.76,.14);put('gold',tx,FL+.95,tz,.12,.26,.12);put('fire',tx,FL+1.13,tz,.07,.1,.07);solid(s,tx,tz,.48,.48);
 [-1,1].forEach(function(sd){var cz=tz+sd*.8;put('floor',tx,FL+.45,cz,.48,.08,.48,0,0,0x9a6a42);put('wood',tx,FL+.22,cz,.36,.42,.36);put('wood',tx,FL+.8,cz+sd*.22,.48,.65,.07)});
 for(k=0;k<2;k++){put('wood',-W/2+.3,1.9+k*.55,D*.22,.3,.06,1.4);for(i=0;i<6;i++)put('cloth',-W/2+.3,2.1+k*.55,D*.22-.55+i*.2,.22,.32,.12,0,0,[0x2f6690,0xc9a227,0x5b8c5a][(i+k)%3])}
 // pagar halaman depan
 for(k=-6;k<=6;k++){if(Math.abs(k)<2)continue;var fx=k*.75,fz=D/2+3.4,w=new T.Vector3(fx,0,fz).applyMatrix4(base.matrix),gy=ground(w.x,w.z)-s.y;
  put('wood',fx,gy+.45,fz,.12,.9,.12);if(k!==6&&k!==-2)put('wood',fx+.375,gy+.7,fz,.75,.08,.06)}}

function kirk(s){
 var dep=s.y-s.lo+1;frame(s.x,s.y,s.z,s.rot);collide(s,3.9,6.2);
 put('stone',0,.3-dep/2,0,7.8,dep+.6,12.4);put('plaster',0,3.1,-1.2,7,5,9.6);put('kroof',0,5.6,-1.2,8,3,10.4);
 put('plaster',0,6,4.8,3.4,11,3);put('wood',0,1.9,6.34,1.6,2.8,.1);
 [-1,1].forEach(function(sd){for(var i=0;i<3;i++)put('win',sd*3.53,3.2,-4.4+i*3,.1,2.2,.9);put('wood',sd*1.72,10,4.8,.06,1.6,1.2)});
 put('wood',0,10,6.32,1.2,1.6,.06);put('bell',0,10,6.5,.55,.8,.55);
 put('spire',0,14,4.8,2.6,5,2.6,Math.PI/4);put('gold',0,17,4.8,.12,1.4,.12);put('gold',0,17.2,4.8,.7,.12,.12)}

function meadow(center){
 var n=0,f=0,cols=[0xffffff,0xffe14a,0xb78cff,0xff8fb1];
 base.position.set(0,0,0);base.rotation.set(0,0,0);base.updateMatrix();
 for(var t=0;t<9000&&(n<1500||f<700);t++){var x=center.x+(rnd()-.5)*150,z=center.z+(rnd()-.5)*130,h=raw(x,z);
  if(h<.6||h>22||Math.abs(raw(x+2,z)-h)>1||roadD(x,z)<5||!free(x,z,7))continue;var y=ground(x,z);
  if(n<1500){var s=.25+rnd()*.35;put('tuft',x,y+s/2,z,.16,s,.16,rnd()*6,(rnd()-.5)*.3);n++}
  if(f<700&&rnd()<.6){put('petal',x+.3,y+.28,z+.2,.09,.07,.09,0,0,cols[f%4]);f++}}}

function path(a,b){var L=Math.hypot(b.x-a.x,b.z-a.z),ry=Math.atan2(b.x-a.x,b.z-a.z);base.position.set(0,0,0);base.rotation.set(0,0,0);base.updateMatrix();
 for(var d=5;d<L-4;d+=1.25){var x=a.x+(b.x-a.x)*d/L,z=a.z+(b.z-a.z)*d/L,y=ground(x,z);if(y>.2)put('path',x,y+.04,z,1.3,.08,1.1,ry+(rnd()-.5)*.25)}}

function prism(){var v=[-.5,0,.5, .5,0,.5, 0,1,.5, -.5,0,-.5, .5,0,-.5, 0,1,-.5],ix=[0,1,2,4,3,5,0,2,5,0,5,3,1,4,5,1,5,2,0,3,4,0,4,1],p=[];
 ix.forEach(function(i){p.push(v[i*3],v[i*3+1],v[i*3+2])});var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();return g}

function hideTrees(){var tr=A.trees;if(!tr)return;var Z=new T.Matrix4().makeScale(0,0,0);
 tr.T.forEach(function(t,i){if(sites.some(function(s){return Math.hypot(t[0]-s.x,t[2]-s.z)<s.r+5}))[tr.tr,tr.fo,tr.fo2].forEach(function(m){var old=new T.Matrix4();m.getMatrixAt(i,old);hidden.push([m,i,old,Z])})})}

function build(){
 var ch=find(6,1.8,15,1.35,2.5,10),kk=find(8,2.4,19,1.6,3,1)[0];
 ch.forEach(function(s){chalet(s)});if(kk){church=kk;kirk(kk)}
 var best=null;for(var x=270;x<=370;x+=5)for(var z=-1495;z<=-1405;z+=5){var f=flat(x,z,4);if(f.hi-f.lo<4&&roadD(x,z)>12&&free(x,z,12)&&(!best||f.lo>best.lo))best={x:x,z:z,y:f.hi,lo:f.lo,rot:Math.atan2(LK.x-x,LK.z-z),r:5}}
 if(best){hut=best;sites.push(best);chalet(best,true)}
 if(ch.length){var c={x:0,z:0};ch.forEach(function(s){c.x+=s.x/ch.length;c.z+=s.z/ch.length});
  var hubs=kk?[kk].concat(ch):ch;for(var i=1;i<hubs.length;i++){var p=hubs[i],near=hubs.slice(0,i).sort(function(a,b){return Math.hypot(a.x-p.x,a.z-p.z)-Math.hypot(b.x-p.x,b.z-p.z)})[0];if(Math.hypot(near.x-p.x,near.z-p.z)<60)path(p,near)}
  meadow(c)}
 var box=new T.BoxGeometry(1,1,1),lam=function(c,x){return new T.MeshLambertMaterial(Object.assign({color:c},x))};
 winMat=lam(0x2a3a4a,{emissive:0xffb347,emissiveIntensity:0});
 var W0=0xffffff,fireMat=new T.MeshBasicMaterial({color:0xff9a2e});inner=[];
 var spec={kroof:[prism(),lam(0x7a3b30,{side:T.DoubleSide})],rock:[box,lam(W0)],log:[box,lam(W0)],floor:[box,lam(W0)],cloth:[box,lam(W0)],frame:[box,lam(0xeee6d2)],shutter:[box,lam(0x2f5d46)],shingle:[box,lam(0x55271f)],dark:[box,lam(0x17120f)],fire:[box,fireMat],gable:[prism(),lam(0x6b4429,{side:T.DoubleSide})],stone:[box,lam(0x8d8a84)],wall:[box,lam(0x9a6a42)],plaster:[box,lam(0xe9e2d0)],wood:[box,lam(0x54351f)],roof:[box,lam(0x7a3b30,{side:T.DoubleSide})],win:[box,winMat],
  leaf:[box,lam(0x3f7a35)],bloom:[new T.IcosahedronGeometry(1,0),lam(0xffffff)],petal:[new T.IcosahedronGeometry(1,0),lam(0xffffff)],tuft:[new T.ConeGeometry(.5,1,3),lam(0x5f9a3a)],
  path:[box,lam(0xb3a68a)],bell:[new T.CylinderGeometry(.55,1,1,10),lam(0xc59a3d)],spire:[new T.ConeGeometry(1,1,4),lam(0x4f5358)],gold:[box,lam(0xd8b44a)]};
 Object.keys(bags).forEach(function(k){var list=bags[k],m=new T.InstancedMesh(spec[k][0],spec[k][1],list.length);
  list.forEach(function(e,i){m.setMatrixAt(i,e[0]);if(e[1]!==undefined)m.setColorAt(i,new T.Color(e[1]))});
  m.frustumCulled=false;m.visible=false;m.receiveShadow=k==='stone'||k==='path';m.userData.n=list.length;S.add(m);meshes.push(m);if(k==='tuft'||k==='petal')veg.push(m)});
 var sp=new Float32Array(chim.length*24);smoke=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xcfd3d8,size:.8,transparent:true,opacity:.4,depthWrite:false}));
 smoke.geometry.setAttribute('position',new T.BufferAttribute(sp,3));smoke.frustumCulled=false;smoke.visible=false;S.add(smoke);
 inner=['log','floor','cloth','wood'].map(function(k){return spec[k][1]});
 hideTrees();
 var oldH=window.__P3H;window.__P3H=function(x,z){var h=oldH?oldH(x,z):-Infinity;if(!shown)return h;
  for(var i=0;i<houses.length;i++){var q=houses[i],l=toL(q,x,z);if(Math.abs(l.x)<q.W/2&&Math.abs(l.z)<=q.D/2)return q.y+FL+.03;
   var t=(l.z-q.D/2)/1.8;if(Math.abs(l.x)<1.2&&t>0&&t<1)return (q.y+FL+.03)*(1-t)+q.g*t}return h};
 // kamera tetap di dalam ruangan saat pemain di dalam rumah
 var draw=R.render;R.render=function(sc,cm){if(shown&&cur&&sc===S&&cm===C){var l=toL(cur,C.position.x,C.position.z),mx=cur.W/2-.4,mz=cur.D/2-.4,w=toW(cur,Math.max(-mx,Math.min(mx,l.x)),Math.max(-mz,Math.min(mz,l.z)));
   C.position.set(w.x,Math.max(cur.y+1.7,Math.min(cur.y+2.8,C.position.y)),w.z);C.lookAt(pl.x,pl.y+1.2,pl.z);C.updateMatrixWorld(true)}return draw.apply(this,arguments)};
 var oldC=window.__P3C;window.__P3C=function(p){var r=oldC?oldC(p):0;if(!shown)return r;var rad=window.__P3R||.45;
  for(var i=0;i<boxes.length;i++){var b=boxes[i],dx=p.x-b.x,dz=p.z-b.z,lx=dx*b.c-dz*b.s,lz=dx*b.s+dz*b.c,ex=b.hw+rad-Math.abs(lx),ez=b.hd+rad-Math.abs(lz);
   if(ex>0&&ez>0){if(ex<ez)lx+=lx<0?-ex:ex;else lz+=lz<0?-ez:ez;p.x=b.x+lx*b.c+lz*b.s;p.z=b.z-lx*b.s+lz*b.c;r=2}}return r}}

function show(v){shown=v;meshes.forEach(function(m){m.visible=v});hidden.forEach(function(h){h[0].setMatrixAt(h[1],v?h[3]:h[2]);h[0].instanceMatrix.needsUpdate=true});if(!v&&smoke)smoke.visible=false}

function ring(n){if(!AC||!church)return;var d=Math.hypot(pl.x-church.x,pl.z-church.z);if(d>260)return;var vol=.22*Math.pow(1-d/260,1.5);
 for(var i=0;i<n;i++)[1,2.4,3.9].forEach(function(h,j){var t=AC.currentTime+i*1.2,os=AC.createOscillator(),g=AC.createGain();os.frequency.value=330*h;g.gain.setValueAtTime(vol/(j+1),t);g.gain.exponentialRampToValueAtTime(.001,t+1.8);os.connect(g);g.connect(AC.destination);os.start(t);os.stop(t+1.9)})}
function unlock(){try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}}
addEventListener('keydown',unlock);addEventListener('pointerdown',unlock);

function tick(now){
 requestAnimationFrame(tick);var dt=Math.min(.1,(now-last)/1000||0);last=now;
 if(typeof S==='undefined'||typeof pl==='undefined'||!window.ALP||!ALP.ok)return;
 if(!ready){if(!on)return;A=ALP;raw=A.raw;ready=true;try{build()}catch(e){console.warn('[MyTown village]',e);on=false}return}
 var far=Math.hypot(pl.x-250,pl.z+1370)>650,want=on&&!far&&!window.__mtIndoor;
 if(want!==shown)show(want);
 var wm=typeof worldMin==='number'?worldMin:720,hr=Math.floor(wm/60);
 if(hr!==hour){if(hour>=0&&on)ring(hr%12||12);hour=hr}
 if(!want){cur=null;return}
 cur=null;if(!pl.car)for(var h=0;h<houses.length;h++){var q=houses[h],l=toL(q,pl.x,pl.z);if(Math.abs(l.x)<q.W/2&&Math.abs(l.z)<q.D/2&&pl.y<q.y+3){cur=q;break}}
 var glow=cur&&(wm<360||wm>1080);inner.forEach(function(m){m.emissive.setHex(glow?0x2a1a0c:0)});
 var tier=window.MT_PERF?MT_PERF.tier:1;veg.forEach(function(m){m.count=Math.ceil(m.userData.n*(tier<2?1:tier===2?.5:.25))});
 winMat.emissiveIntensity=wm<360||wm>1080?.9:0;
 smoke.visible=tier<3;
 if(smoke.visible){var p=smoke.geometry.attributes.position;chim.forEach(function(c,i){for(var k=0;k<8;k++){var u=(now*.00012+k/8+i*.37)%1;p.setXYZ(i*8+k,c.x+u*u*2.2+Math.sin(u*9+i)*.25,c.y+u*4,c.z+u*.8)}});p.needsUpdate=true}
 // pondok pendaki: istirahat memulihkan darah
 var near=hut&&!pl.car&&Math.hypot(pl.x-hut.x,pl.z-hut.z)<6&&pl.hp<100;
 if(near){if(!healing&&window.toast)toast('🛖 Beristirahat di pondok pendaki…');pl.hp=Math.min(100,pl.hp+dt*6)}healing=near}
requestAnimationFrame(tick);

// di dalam rumah = aman dari monster
window.__mtSafe=function(){return shown&&!pl.car&&houses.some(function(q){var l=toL(q,pl.x,pl.z);return Math.abs(l.x)<q.W/2+.3&&Math.abs(l.z)<q.D/2+.3&&pl.y<q.y+3})};
window.MT_VILLAGE={
 enable:function(v){on=!!v;try{if(on)localStorage.removeItem('myTownVillage');else localStorage.setItem('myTownVillage','0')}catch(e){}if(!on&&shown)show(false)},
 go:function(n){if(n==='dalam'){var q=houses[0];if(!q)return false;pl.x=q.x;pl.z=q.z;pl.y=q.y+FL+.05;return true}var s=n==='gereja'?church:n==='pondok'?hut:sites[0];if(!s)return false;pl.x=s.x+Math.sin(s.rot)*11;pl.z=s.z+Math.cos(s.rot)*11;pl.y=ground(pl.x,pl.z)+.1;return true},
 state:function(){return{aktif:on,tampil:shown,chalet:Math.max(0,sites.length-(church?1:0)-(hut?1:0)),gereja:!!church,pondok:!!hut,drawCall:meshes.length+1}}};
})();
