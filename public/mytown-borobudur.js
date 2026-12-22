/* MyTown — BOROBUDUR (Fase 3): candi di lembah barat danau Alpen (x=90, z=-1440), alas 60 m.
   Pasang setelah semua script game: <script src="mytown-borobudur.js"></script>
   Cara kerja: semua batu digabung jadi 1 geometri (UV dunia, tekstur relief canvas); stupa berlubang belah ketupat = InstancedMesh.
   Pijakan lewat rantai __P3H, dinding dan pagar langkan lewat __P3C (naik hanya lewat 4 tangga). Pohon Alpen yang tertimpa
   disembunyikan (bisa dikembalikan). Tombol E: pemandu, suvenir, Easter egg di stupa utama. Matahari terbit 05:30-07:00.
   Tier 3 (dibaca saat muat): stupa lebih sederhana, tanpa tekstur dan sinar. Mati: ?borobudur=0, nyala: ?borobudur=1.
   Konsol: MT_BOROBUDUR.state() · .go() · .enable(false) */
(function(){'use strict';
var T=window.THREE;if(!T||window.MT_BOROBUDUR)return;
var on=true;
try{var q=location.search;if(/[?&]borobudur=0\b/.test(q))localStorage.setItem('myTownBorobudur','0');else if(/[?&]borobudur=1\b/.test(q))localStorage.removeItem('myTownBorobudur');on=localStorage.getItem('myTownBorobudur')!=='0'}catch(e){}

var CX=90,CZ=-1440,P=40,RUN=2.3,y0=0,rw=3,ready=false,shown=false,inside=false,egg=null,meshes=[],hidden=[],rays=null,guide=null,low=false;
var L=[[30,1.6],[26.5,1.6],[23,1.6],[19.5,1.6],[16,1.6],[13,1.2],[10,1.2],[7,1.2]],TOP=11.6,o=new T.Object3D(),seed=91;
function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}

/* tinggi pijakan & tabrakan */
function floor(x,z){var dx=x-CX,dz=z-CZ,c=Math.max(Math.abs(dx),Math.abs(dz));if(c>P+rw)return null;
 if(c>P){var t=(c-P)/rw;return y0*(1-t)+ALP.raw(x,z)*t}
 var st=Math.min(Math.abs(dx),Math.abs(dz))<2,rr=Math.hypot(dx,dz),h=y0;
 for(var i=0;i<8;i++){var m=st||i<5?c:rr,r=L[i][0];if(m<=r)h+=L[i][1];else if(st&&m<r+RUN)h+=L[i][1]*(1-(m-r)/RUN)}
 return h}
function block(p){var dx=p.x-CX,dz=p.z-CZ,c=Math.max(Math.abs(dx),Math.abs(dz));if(c>P)return false;
 var rad=window.__P3R||.45,hit=false,top=y0;
 if(pl.car){var lim=34;if(c<lim){if(Math.abs(dx)>Math.abs(dz))p.x=CX+(dx<0?-lim:lim);else p.z=CZ+(dz<0?-lim:lim);return true}return false}
 for(var i=0;i<8;i++){top+=L[i][1];dx=p.x-CX;dz=p.z-CZ;
  if(Math.min(Math.abs(dx),Math.abs(dz))<2-rad*.5)continue;
  var sq=i<5,m=sq?Math.max(Math.abs(dx),Math.abs(dz)):Math.hypot(dx,dz),r=L[i][0],to=0;
  if(pl.y<top-.7){if(m<r+rad)to=r+rad}else if(pl.y<top+.5&&m>r-rad&&m<r+.6)to=r-rad;
  if(to){hit=true;if(!sq){p.x=CX+dx*to/(m||1);p.z=CZ+dz*to/(m||1)}else if(Math.abs(dx)>Math.abs(dz))p.x=CX+(dx<0?-to:to);else p.z=CZ+(dz<0?-to:to)}}
 var d=Math.hypot(p.x-CX,p.z-CZ);if(pl.y>y0+TOP-.7&&d<3.6+rad){p.x=CX+(p.x-CX)*(3.6+rad)/(d||1);p.z=CZ+(p.z-CZ)*(3.6+rad)/(d||1);hit=true}
 return hit}

/* penggabung geometri, UV mengikuti posisi dunia */
function bag(){return{p:[],n:[],u:[]}}
function add(b,g,x,y,z,ry,sx,sy,sz){o.position.set(x,y,z);o.rotation.set(0,ry||0,0);o.scale.set(sx||1,sy||1,sz||1);o.updateMatrix();
 var h=g.index?g.toNonIndexed():g.clone();h.applyMatrix4(o.matrix);var p=h.attributes.position.array,n=h.attributes.normal.array;
 for(var i=0;i<p.length;i+=3){b.p.push(p[i],p[i+1],p[i+2]);b.n.push(n[i],n[i+1],n[i+2]);
  if(Math.abs(n[i+1])>.7)b.u.push(p[i]/4,p[i+2]/4);else b.u.push((Math.abs(n[i])>Math.abs(n[i+2])?p[i+2]:p[i])/4,(p[i+1]-y0)/1.6)}}
function geo(b){var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(b.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(b.u,2));return g}
function tex(w,h,draw){var c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));var t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
function relief(x){x.fillStyle='#8b857c';x.fillRect(0,0,256,128);
 for(var i=0;i<2600;i++){x.fillStyle=rnd()<.5?'rgba(30,28,25,.22)':'rgba(215,205,185,.16)';x.fillRect(rnd()*256,rnd()*128,1+rnd()*3,1+rnd()*3)}
 x.strokeStyle='rgba(25,22,20,.55)';x.lineWidth=2;for(var r=0;r<8;r++){x.strokeRect(-2,r*16,260,16);for(var k=(r%2)*16;k<256;k+=32)x.strokeRect(k,r*16,32,16)}
 for(var p=0;p<4;p++){var px=p*64+8;x.fillStyle='#5d574f';x.fillRect(px,30,48,68);x.lineWidth=3;x.strokeRect(px,30,48,68);x.fillStyle='#a39c90';
  for(var f=0;f<3;f++){var fx=px+10+f*14,fy=52+rnd()*14;x.beginPath();x.arc(fx,fy,5,0,7);x.fill();x.fillRect(fx-5,fy+5,10,92-fy)}}
 x.fillStyle='rgba(20,18,16,.5)';x.fillRect(0,18,256,5);x.fillRect(0,106,256,5)}

function mesh(g,m){var k=new T.Mesh(g,m);k.receiveShadow=true;k.visible=false;S.add(k);meshes.push(k);return k}
function inst(g,m,list){var k=new T.InstancedMesh(g,m,list.length);list.forEach(function(e,i){o.position.set(e[0],e[1],e[2]);o.rotation.set(0,e[3]||0,0);o.scale.setScalar(e[4]||1);o.updateMatrix();k.setMatrixAt(i,o.matrix)});k.frustumCulled=false;k.visible=false;S.add(k);meshes.push(k)}

function build(){
 low=!!(window.MT_PERF&&MT_PERF.tier>=3);
 var lo=1e9,hi=-1e9;for(var i=-P;i<=P;i+=4)for(var j=-P;j<=P;j+=4){var h=ALP.raw(CX+i,CZ+j);lo=Math.min(lo,h);hi=Math.max(hi,h)}
 y0=hi+.15;var dep=y0-lo+.5;rw=dep*1.5;
 var B=new T.BoxGeometry(1,1,1),batu=bag(),grass=bag(),dirt=bag(),wood=bag();
 function box(b,w,h,d,x,y,z,ry){add(b,B,x,y,z,ry,w,h,d)}
 var pg=new T.CylinderGeometry(P*Math.SQRT2,(P+rw)*Math.SQRT2,dep,4,1);pg=pg.toNonIndexed();pg.computeVertexNormals();
 add(grass,pg,CX,y0-dep/2,CZ,Math.PI/4);
 box(dirt,70,.06,70,CX,y0,CZ);box(dirt,10,.08,8,CX-37,y0,CZ);
 var y=y0;
 L.forEach(function(l,i){var r=l[0],h=l[1],sq=i<5;
  if(sq){box(batu,r*2,h,r*2,CX,y+h/2,CZ);box(batu,r*2+.5,.22,r*2+.5,CX,y+h-.11,CZ);box(batu,r*2+.4,.25,r*2+.4,CX,y+.125,CZ);
   for(var s=0;s<4;s++){var a=s*Math.PI/2,ca=Math.cos(a),sa=Math.sin(a);
    for(var u=-r+.6;u<r-.3;u+=low?3:1.5){if(Math.abs(u)<2.4)continue;var x=CX+u*ca+(r-.3)*sa,z=CZ-u*sa+(r-.3)*ca;
     box(batu,1.1,.7,.5,x,y+h+.35,z,a);box(batu,.6,.3,.45,x,y+h+.85,z,a);box(batu,.18,.45,.18,x,y+h+1.2,z,a)}}}
  else{var cg=new T.CylinderGeometry(r,r+.15,h,low?24:48);add(batu,cg,CX,y+h/2,CZ)}
  // anak tangga di empat sisi
  for(var s2=0;s2<4;s2++){var a2=s2*Math.PI/2;for(var k=0;k<6;k++){var d=r+RUN*(k+.5)/6,sh=h*(1-(k+.5)/6);
    box(batu,4,sh,RUN/6+.02,CX+Math.sin(a2)*d,y+sh/2,CZ+Math.cos(a2)*d,a2)}
   [-2.2,2.2].forEach(function(e){box(batu,.4,h*.7,RUN,CX+Math.sin(a2)*(r+RUN/2)+Math.cos(a2)*e,y+h*.35,CZ+Math.cos(a2)*(r+RUN/2)-Math.sin(a2)*e,a2)})}
  y+=h});
 // gerbang (gapura) di tiap tangga
 for(var s3=0;s3<4;s3++){var a3=s3*Math.PI/2,gx=CX+Math.sin(a3)*32.9,gz=CZ+Math.cos(a3)*32.9,ex=Math.cos(a3),ez=-Math.sin(a3);
  [-2.7,2.7].forEach(function(e){box(batu,1.2,4,1.2,gx+ex*e,y0+2,gz+ez*e,a3)});
  [[6.8,.7,4.3],[5,.6,4.95],[3,.6,5.55],[1.4,.8,6.25]].forEach(function(g){box(batu,g[0],g[1],1.1,gx,y0+g[2],gz,a3)})}
 // stupa utama
 var lathe=function(pts,seg){return new T.LatheGeometry(pts.map(function(p){return new T.Vector2(p[0],p[1])}),seg)};
 add(batu,lathe([[3.6,0],[3.6,.4],[3.1,.5],[3.1,.9],[2.9,1],[2.8,2.6],[2.3,3.6],[1.4,4.2],[0,4.3]],low?16:32),CX,y0+TOP,CZ);
 box(batu,1.8,.9,1.8,CX,y0+TOP+4.6,CZ);add(batu,new T.CylinderGeometry(.18,.55,3.6,8),CX,y0+TOP+6.8,CZ);
 // 72 stupa: 32, 24, 16
 var bells=[],caps=[],bud=[],n=0;
 [[32,11.6,9.2],[24,8.6,10.4],[16,5.4,11.6]].forEach(function(q){for(var k=0;k<q[0];k++){var a=(k+.5)/q[0]*Math.PI*2;
   if(Math.min(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)))*q[1]<2.6)a+=Math.PI/q[0]*.9;
   var e=[CX+Math.sin(a)*q[1],y0+q[2],CZ+Math.cos(a)*q[1],a,1];caps.push(e);if(n++%9===4){bud.push(e)}else bells.push(e)}});
 var bellTex=tex(256,128,function(x){x.fillStyle='#fff';x.fillRect(0,0,256,128);x.fillStyle='#000';for(var r=0;r<3;r++)for(var c=0;c<10;c++){var px=c*25.6+(r%2)*12.8+7,py=30+r*30;x.beginPath();x.moveTo(px,py-12);x.lineTo(px+8,py);x.lineTo(px,py+12);x.lineTo(px-8,py);x.fill()}});
 var rt=low?null:tex(256,128,relief),stone=new T.MeshLambertMaterial({color:low?0x77726a:0xbdb7ad,map:rt});
 inst(lathe([[1,.25],[.98,.7],[.86,1.15],[.6,1.45],[.3,1.55]],low?8:18),new T.MeshLambertMaterial({color:0x8b857b,alphaMap:low?null:bellTex,alphaTest:low?0:.5,side:T.DoubleSide}),bells);
 var cp=bag();add(cp,lathe([[1.25,0],[1.25,.18],[1.05,.25],[1,.3],[0,.3]],low?8:18),0,0,0);add(cp,B,0,1.65,0,0,.55,.3,.55);add(cp,new T.CylinderGeometry(.06,.2,1,6),0,2.25,0);
 inst(geo(cp),stone,caps);
 var bu=bag(),ball=new T.SphereGeometry(1,8,6);
 add(bu,ball,0,.45,0,0,.62,.18,.45);add(bu,new T.CylinderGeometry(.22,.3,.6,8),0,.85,-.05);add(bu,ball,0,1.38,-.03,0,.21,.25,.21);add(bu,ball,0,1.63,-.05,0,.11,.11,.11);
 [-.32,.32].forEach(function(x){add(bu,B,x,.82,.04,0,.14,.55,.18);add(bu,B,x*.55,.58,.24,0,.3,.13,.3)});
 inst(geo(bu),stone,bud);
 // pagar tepi, jalan barat, pepohonan
 for(var f=-P+1;f<P;f+=2.5)[[f,-P+1],[f,P-1],[-P+1,f],[P-1,f]].forEach(function(p){if(Math.abs(p[1])<5&&p[0]<0)return;box(wood,.16,.9,.16,CX+p[0],y0+.45,CZ+p[1]);box(wood,p[0]===f?2.5:.08,.08,p[0]===f?.08:2.5,CX+p[0],y0+.75,CZ+p[1])});
 var trees=[];for(var t=0;t<(low?50:160);t++){var an=rnd()*6.283,rad=P+rw+2+rnd()*9,tx=CX+Math.cos(an)*rad*1.1,tz=CZ+Math.sin(an)*rad*1.1,th=ALP.raw(tx,tz);
  if(th<.6||tx<CX-P-12||(tx<CX&&Math.abs(tz-CZ)<7))continue;trees.push([tx,th,tz,rnd()*6,.8+rnd()*.7])}
 var tr=new T.CylinderGeometry(.22,.35,2.6,6);tr.translate(0,1.3,0);inst(tr,new T.MeshLambertMaterial({color:0x5a4030}),trees);
 var cr=new T.IcosahedronGeometry(2.1,1);cr.scale(1,.8,1);cr.translate(0,3.6,0);inst(cr,new T.MeshLambertMaterial({color:0x3f7a34}),trees);
 // kios suvenir
 var sx=CX-37,sz=CZ+11;box(wood,4,1,1.2,sx,y0+.5,sz);[-1.9,1.9].forEach(function(e){[-1,1.4].forEach(function(f2){box(wood,.15,2.8,.15,sx+e,y0+1.4,sz+f2)})});box(wood,4.6,.2,3.4,sx,y0+2.85,sz+.2);
 for(var m=0;m<6;m++)add(wood,new T.CylinderGeometry(.04,.22,.5,8),sx-1.5+m*.6,y0+1.25,sz);
 mesh(geo(batu),stone);mesh(geo(grass),new T.MeshLambertMaterial({color:0x6f9446}));mesh(geo(dirt),new T.MeshLambertMaterial({color:0xc2a77c}));mesh(geo(wood),new T.MeshLambertMaterial({color:0x6b4528}));
 if(!low){var ry=bag(),pn=new T.PlaneGeometry(1,1);for(var v=0;v<9;v++){o.position.set(CX,y0+13,CZ-22+v*5.5);o.rotation.set(-Math.PI/2,.33,0);o.scale.set(46,.5+rnd(),1);o.updateMatrix();var h2=pn.toNonIndexed();h2.applyMatrix4(o.matrix);ry.p.push.apply(ry.p,h2.attributes.position.array);ry.n.push.apply(ry.n,h2.attributes.normal.array);ry.u.push.apply(ry.u,h2.attributes.uv.array)}
  rays=new T.Mesh(geo(ry),new T.MeshBasicMaterial({color:0xffb45a,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,map:tex(128,32,function(x){var g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,8,128,16)})}));rays.visible=false;S.add(rays)}
 try{guide=human({shirt:'#8a5a2b',pants:'#333',hair:'#1b1410',skin:'#c68e65'});guide.position.set(CX-37,y0,CZ-6);guide.rotation.y=-Math.PI/2;guide.visible=false;S.add(guide)}catch(e){}
 var A=ALP.trees;if(A){var Z=new T.Matrix4().makeScale(0,0,0);A.T.forEach(function(e,i){if(Math.max(Math.abs(e[0]-CX),Math.abs(e[2]-CZ))<P+rw+3)[A.tr,A.fo,A.fo2].forEach(function(k){var old=new T.Matrix4();k.getMatrixAt(i,old);hidden.push([k,i,old,Z])})})}
 var oh=window.__P3H;window.__P3H=function(x,z){if(shown){var f=floor(x,z);if(f!==null)return f}return oh?oh(x,z):-Infinity};
 var oc=window.__P3C;window.__P3C=function(p){var r=oc?oc(p):0;return shown&&block(p)?2:r};
 var oa=window.act;window.act=function(){if(shown&&st==='play'&&!pl.car&&use())return;return oa.apply(this,arguments)};
 // Easter egg terdaftar sebagai lokasi rahasia game (poi:borobudur-stupa): ikut arsip, save, dan hitungan 38
 try{if(window.P3&&P3.defPOI){egg={id:'borobudur-stupa',n:'Rongga Stupa Induk',e:'🛕',x:CX,z:CZ,r:0,secret:true,msg:'Seberkas cahaya keemasan menyambutmu di dalam rongga yang sunyi'};P3.defPOI(egg);
  if(localStorage.getItem('myTownEggBoro')==='1')P3.discover(egg)}}catch(e){console.warn('[MyTown borobudur] egg',e)}
 try{POIS.push({n:'Borobudur',e:'🛕',x:CX,z:CZ,lo:[0,-22]})}catch(e){}}

var FACTS=['Candi Borobudur dibangun sekitar abad ke-8 sampai ke-9 oleh wangsa Syailendra.','Ada 72 stupa berlubang di tiga teras bundar, mengelilingi satu stupa induk.','Naiklah berputar searah jarum jam, begitulah cara peziarah melakukannya.'],fi=0;
function use(){
 var d=Math.hypot(pl.x-CX,pl.z-CZ);
 if(d<6.5&&pl.y>y0+TOP-1){
  if(egg&&!P3.disc.has(egg.id))P3.discover(egg);else banner('STUPA UTAMA','Rahasia ini sudah kamu temukan.',3200);return true}
 if(Math.hypot(pl.x-(CX-37),pl.z-(CZ-6))<3){toast('🧑‍🏫 '+FACTS[fi++%FACTS.length]);return true}
 if(Math.hypot(pl.x-(CX-37),pl.z-(CZ+11))<3.5){if(money<25000)toast('💸 Uangmu kurang!');else{money-=25000;try{syncInv()}catch(e){}try{localStorage.setItem('myTownMiniStupa',String(1+(+localStorage.getItem('myTownMiniStupa')||0)))}catch(e){}toast('🛕 Miniatur stupa dibeli (Rp25.000)')}return true}
 return false}

function show(v){shown=v;meshes.forEach(function(m){m.visible=v});if(guide)guide.visible=v;if(!v&&rays)rays.visible=false;hidden.forEach(function(h){h[0].setMatrixAt(h[1],v?h[3]:h[2]);h[0].instanceMatrix.needsUpdate=true})}
function tick(){
 requestAnimationFrame(tick);
 if(typeof S==='undefined'||typeof pl==='undefined'||!window.ALP||!ALP.ok)return;
 if(!ready){if(!on)return;ready=true;try{build()}catch(e){on=false;console.warn('[MyTown borobudur]',e)}return}
 var want=on&&!window.__mtIndoor&&Math.hypot(pl.x-CX,pl.z-CZ)<650;if(want!==shown)show(want);if(!want)return;
 var near=Math.max(Math.abs(pl.x-CX),Math.abs(pl.z-CZ))<P;if(near&&!inside&&st==='play')banner('BOROBUDUR','Candi Buddha di lembah Alpen · naiklah sampai stupa utama',4200);inside=near;
 if(rays){var wm=typeof worldMin==='number'?worldMin:720,k=wm>330&&wm<420?Math.sin((wm-330)/90*Math.PI):0;rays.visible=k>0&&(!window.MT_PERF||MT_PERF.tier<2);rays.material.opacity=k*.2}}
requestAnimationFrame(tick);

window.MT_BOROBUDUR={
 enable:function(v){on=!!v;try{if(on)localStorage.removeItem('myTownBorobudur');else localStorage.setItem('myTownBorobudur','0')}catch(e){}if(!on&&shown)show(false)},
 go:function(){pl.x=CX-38;pl.z=CZ;pl.y=y0+.1},
 state:function(){return{aktif:on,tampil:shown,drawCall:meshes.length+(rays?1:0),lantai:y0,pohonDisembunyikan:hidden.length/3}}};
})();
