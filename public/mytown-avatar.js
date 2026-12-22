/* MyTown — avatar realistis untuk karakter pemain pria & wanita (rig otomatis). Dimuat SETELAH script game.
   Model: "Man base mesh" oleh BlakkMato (sketchfab.com/BlakkMato), lisensi CC-BY-4.0; dimodifikasi: rig, pose lengan, warna pakaian.
   File model: public/man_base_mesh.glb   Matikan: ?avatar=0   Hidupkan: ?avatar=1 */
(function(){'use strict';
if(window.MT_AVATAR)return;
var on=true;try{var q=new URLSearchParams(location.search).get('avatar');if(q==='0'||q==='1')localStorage.setItem('mtAvatar',q);on=localStorage.getItem('mtAvatar')!=='0'}catch(e){}
var A=window.MT_AVATAR={on:on};if(!on)return;
/* tulang: 0 badan,1 kepala,2 hL,3 hR,4 kL,5 kR,6 sL,7 sR,8 eL,9 eR */
var J=[[0,0,0],[0,1.6,0],[-.095,.93,0],[.095,.93,0],[-.1,.49,0],[.1,.49,0],[-.205,1.45,-.02],[.205,1.45,-.02],[-.243,1.18,-.02],[.243,1.18,-.02]];
var INDUK=[-1,0,0,0,2,3,0,0,6,7],PIV=[null,'head','hL','hR','kL','kR','sL','sR','eL','eR'];
function halus(a,b,v){var t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t)}
/* geo sudah dalam satuan game (kaki di y=0, hadap +z). jenis: 'badan' | 'celana' | 'kepala' */
A.rig=function(geo,jenis){
 var P=geo.attributes.position,N=geo.attributes.normal,n=P.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),kel=new Uint8Array(n);
 for(var i=0;i<n;i++){
  var x=P.getX(i),y=P.getY(i),z=P.getZ(i),s=x<0?-1:1,L=x<0,w={},rot=0,
   dx=s*.88,dy=-.47,px=x-s*.205,py=y-1.45,t=px*dx+py*dy,jarak=Math.abs(px*dy-py*dx),
   lengan=(Math.abs(x)>.14&&y>1&&jarak<.15)?halus(-.04,.08,t):0;
  if(jenis==='kepala')w[1]=1;
  else if(lengan>0){var f=halus(.23,.33,t);w[L?6:7]=lengan*(1-f);w[L?8:9]=lengan*f;w[0]=1-lengan;rot=lengan}
  else if(y>1.52){var h=halus(1.52,1.62,y);w[1]=h;w[0]=1-h}
  else{var kaki=halus(1.0,.82,y)*(y>.8?halus(0,.07,Math.abs(x)):1),lutut=halus(.55,.43,y);
   w[L?2:3]=kaki*(1-lutut);w[L?4:5]=kaki*lutut;w[0]=1-kaki}
  /* kelompok warna: 0 kulit, 1 baju, 2 celana, 3 sepatu */
  kel[i]=jenis==='celana'?2:jenis==='kepala'?0:lengan>.5?(t<.17?1:t<.47?4:0):y>1.52?0:y>1.07?1:y>.09?2:3;
  var k=Object.keys(w).filter(function(b){return w[b]>0}).sort(function(a,b){return w[b]-w[a]}).slice(0,4),tot=0;
  k.forEach(function(b){tot+=w[b]});k.forEach(function(b,c){si[i*4+c]=+b;sw[i*4+c]=w[b]/tot});
  if(rot){ /* turunkan lengan dari pose A ke samping badan */
   var a=-s*.96*rot,c=Math.cos(a),sn=Math.sin(a);P.setXY(i,s*.205+px*c-py*sn,1.45+px*sn+py*c);
   var nx=N.getX(i),ny=N.getY(i);N.setXY(i,nx*c-ny*sn,nx*sn+ny*c)}
 }
 geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
 return kel};
A.tulang=function(){var B=J.map(function(){return new THREE.Bone()});B.forEach(function(b,i){var p=INDUK[i];b.position.fromArray(J[i]);if(p>=0){b.position.sub(new THREE.Vector3().fromArray(J[p]));B[p].add(b)}});return B};
A.ikut=function(B,u){for(var i=1;i<10;i++){B[i].quaternion.copy(u[PIV[i]].quaternion);if(i!==4&&i!==5&&i<8)B[i].scale.copy(u[PIV[i]].scale)}
 B[1].position.y=J[1][1]+u.head.position.y-1.75;
 B[2].position.x=J[2][0]*u.hL.position.x/-.09;B[3].position.x=J[3][0]*u.hR.position.x/.09;
 B[6].position.x=J[6][0]*u.sL.position.x/-.255;B[7].position.x=J[7][0]*u.sR.position.x/.255};

/* ---------- pas-badan: baju lemari/mall & mantel dibungkuskan ke badan model lalu ikut tulangnya ---------- */
var SEL=.05;
function kunci(x,y,z){return Math.floor(x/SEL)+','+Math.floor(y/SEL)+','+Math.floor(z/SEL)}
A.kisi=function(geo){var P=geo.attributes.position,m=new Map();for(var i=0;i<P.count;i++){var k=kunci(P.getX(i),P.getY(i),P.getZ(i)),a=m.get(k);if(!a)m.set(k,a=[]);a.push(i)}/* titik tengah tiap lengan/kaki per ketinggian (5 cm) */
 var G={6:6,8:6,7:7,9:7,2:2,4:2,3:3,5:3},BI=geo.attributes.skinIndex,T={};
 for(var v=0;v<P.count;v++){var r=G[BI.getX(v)];if(!r)continue;var h=r+':'+Math.round(P.getY(v)/.05),e=T[h]||(T[h]=[1e9,-1e9,1e9,-1e9]),px=P.getX(v),pz=P.getZ(v);
  if(px<e[0])e[0]=px;if(px>e[1])e[1]=px;if(pz<e[2])e[2]=pz;if(pz>e[3])e[3]=pz}
 return{geo:geo,m:m,profil:profil(geo),tengah:function(r,y){var k=Math.round(y/.05);for(var d=0;d<8;d++){var e=T[r+':'+(k+d)]||T[r+':'+(k-d)];if(e)return[(e[0]+e[1])/2,(e[2]+e[3])/2]}return null}}};
/* profil kulit model: radius badan/lengan/kaki per ketinggian dan sudut, dibaca dari permukaan segitiga */
var TY=.03,NA=24,GRUP={0:'t',1:'t',2:'t',3:'t',6:'aL',8:'aL',7:'aR',9:'aR'},KAKI={2:'kL',4:'kL',3:'kR',5:'kR'};
function profil(geo){
 var P=geo.attributes.position,BI=geo.attributes.skinIndex,I=geo.index?geo.index.array:null,n=I?I.length:P.count,titik={},hasil={};
 function taruh(g,x,y,z){(titik[g]||(titik[g]=[])).push([x,y,z])}
 for(var i=0;i<n;i+=3){var v=[0,1,2].map(function(k){return I?I[i+k]:i+k}),
  p=v.map(function(j){return[P.getX(j),P.getY(j),P.getZ(j)]}),b=BI.getX(v[0]),
  m=Math.max(Math.hypot(p[0][0]-p[1][0],p[0][1]-p[1][1],p[0][2]-p[1][2]),Math.hypot(p[0][0]-p[2][0],p[0][1]-p[2][1],p[0][2]-p[2][2])),
  S=Math.min(12,Math.max(1,Math.ceil(m/.015)));
  for(var u=0;u<=S;u++)for(var w=0;w<=S-u;w++){var q=[0,1,2].map(function(c){return p[0][c]+(p[1][c]-p[0][c])*u/S+(p[2][c]-p[0][c])*w/S});
   if(GRUP[b])taruh(GRUP[b],q[0],q[1],q[2]);if(KAKI[b])taruh(KAKI[b],q[0],q[1],q[2])}}
 Object.keys(titik).forEach(function(g){var baris={};
  titik[g].forEach(function(q){var k=Math.round(q[1]/TY);(baris[k]||(baris[k]=[])).push(q)});
  Object.keys(baris).forEach(function(k){var l=baris[k],x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,r=[],i;
   l.forEach(function(q){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);z0=Math.min(z0,q[2]);z1=Math.max(z1,q[2])});
   var cx=g==='t'?0:(x0+x1)/2,cz=(z0+z1)/2;for(i=0;i<NA;i++)r[i]=0;
   l.forEach(function(q){var dx=q[0]-cx,dz=q[2]-cz,a=((Math.round(Math.atan2(dx,dz)/(2*Math.PI)*NA)%NA)+NA)%NA;r[a]=Math.max(r[a],Math.hypot(dx,dz))});
   var rata=Math.max((x1-x0),(z1-z0))/2;
   for(i=0;i<NA;i++)if(!r[i]){for(var d=1;d<NA/2;d++){var s=Math.max(r[(i+d)%NA],r[(i-d+NA)%NA]);if(s){r[i]=s;break}}if(!r[i])r[i]=rata}
   var h=r.map(function(v,i){return Math.max(v,(r[(i+NA-1)%NA]+2*v+r[(i+1)%NA])/4)});
   baris[k]={cx:cx,cz:cz,r:h}});
  hasil[g]=baris});
 return hasil}
function irisan(b,y){var k=Math.round(y/TY);for(var d=0;d<20;d++){var e=b[k-d]||b[k+d];if(e)return e}return null}
function kulit(b,y,a){ /* interpolasi antar ketinggian & sudut */
 var k=Math.floor(y/TY),f=y/TY-k,A0=irisan(b,k*TY),A1=irisan(b,(k+1)*TY),t=a/(2*Math.PI)*NA,i=Math.floor(t),g=t-i,i0=((i%NA)+NA)%NA,i1=(i0+1)%NA;
 function rr(e){return e.r[i0]*(1-g)+e.r[i1]*g}
 return{cx:A0.cx+(A1.cx-A0.cx)*f,cz:A0.cz+(A1.cz-A0.cz)*f,r:rr(A0)+(rr(A1)-rr(A0))*f}}
/* radius badan LAMA (tempat baju dirancang), pria */
var LAMA_T=[[.9,.162,.115],[.985,.168,.118],[1.03,.181,.118],[1.1,.177,.111],[1.2,.181,.113],[1.3,.193,.12],[1.4,.213,.133],[1.48,.241,.15],[1.53,.23,.143],[1.575,.146,.091],[1.595,.067,.06],[1.7,.062,.058]],
 LAMA_U=[[-.3,.046],[-.18,.053],[-.08,.064],[0,.067],[.09,.067]],LAMA_F=[[-.27,.03],[-.2,.037],[-.07,.049],[0,.046],[.05,.046]],
 LAMA_P=[[-.46,.063],[-.23,.079],[-.1,.093],[0,.099],[.07,.095]],LAMA_B=[[-.45,.038],[-.3,.051],[-.12,.065],[0,.063],[.07,.063]];
function tabel(t,y){if(y<=t[0][0])return t[0];for(var i=1;i<t.length;i++)if(y<=t[i][0]){var a=t[i-1],b=t[i],k=(y-a[0])/(b[0]-a[0]);return a.map(function(v,j){return v+(b[j]-v)*k})}return t[t.length-1]}
var LONGGAR=.008,SKALA=.35,MAKS=.045; /* jarak kain dari kulit (m): naikkan SKALA bila ingin baju lebih longgar */
/* per sendi rig lama: [tulang utama, tulang tubuh yang boleh ditiru] */
var ATUR={body:[0,[0,1,2,3]],head:[1,[1]],hL:[2,[2,4,0]],hR:[3,[3,5,0]],kL:[4,[4,2]],kR:[5,[5,3]],sL:[6,[6,8,0]],sR:[7,[7,9,0]],eL:[8,[8,6]],eR:[9,[9,7]]};
var REGION={body:'t',sL:'aL',eL:'aL',sR:'aR',eR:'aR',hL:'kL',kL:'kL',hR:'kR',kR:'kR'};
A.pas=function(mesh,nama,kisi){
 var at=ATUR[nama],g=mesh.geometry.clone();mesh.updateMatrix();g.applyMatrix4(mesh.matrix);
 var P=g.attributes.position,n=P.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4),
  B=kisi.geo,Q=B.attributes.position,N=B.attributes.normal,BI=B.attributes.skinIndex,BW=B.attributes.skinWeight,
  bidang=kisi.profil[REGION[nama]],o=nama==='head'?[0,1.75,0]:J[at[0]];
 for(var i=0;i<n;i++){
  var lx=P.getX(i),ly=P.getY(i),lz=P.getZ(i),x=lx+o[0],y=ly+o[1],z=lz+o[2];
  if(bidang&&y>.13){ /* radius kain = radius kulit baru + kelonggaran (diperkecil) dari desain asli */
   var lengan=nama.charAt(0)==='s'||nama.charAt(0)==='e',puncak=0;
   if(nama.charAt(0)==='s'&&ly>-.02){puncak=halus(-.02,.09,ly);if(ly>0)y=o[1]+ly*.4}
   var sud=Math.atan2(lx,lz),rc=Math.hypot(lx,lz),r0;
   if(nama==='body'){var e=tabel(LAMA_T,y),sx=Math.sin(sud)/e[1],cz=Math.cos(sud)/e[2];r0=1/Math.sqrt(sx*sx+cz*cz)}
   else r0=tabel(nama.charAt(0)==='s'?LAMA_U:nama.charAt(0)==='e'?LAMA_F:nama.charAt(0)==='h'?LAMA_P:LAMA_B,ly)[1];
   var s=kulit(bidang,y,sud),lebih=rc-r0,maks=(nama==='body'&&lz<0&&y>1.38)?.06:MAKS,
    r=lebih>=0?s.r+Math.min(maks,LONGGAR+lebih*SKALA):(s.r+LONGGAR)*rc/r0;
   r*=1-.45*puncak;
   x=s.cx+Math.sin(sud)*r;z=s.cz+Math.cos(sud)*r}
  else if(at[0]>=2){var tg=kisi.tengah(at[0]>=8?at[0]-2:at[0]>=6?at[0]:at[0]>=4?at[0]-2:at[0],y);if(tg){x+=tg[0]-o[0];z+=tg[1]-o[2]}} /* sepatu: cukup digeser */
  var best=-1,bd=1e9,cx=Math.floor(x/SEL),cy=Math.floor(y/SEL),czz=Math.floor(z/SEL);
  for(var a=-2;a<=2;a++)for(var b=-2;b<=2;b++)for(var c=-2;c<=2;c++){var l=kisi.m.get((cx+a)+','+(cy+b)+','+(czz+c));if(!l)continue;
   for(var t=0;t<l.length;t++){var v=l[t];if(at[1].indexOf(BI.getX(v))<0)continue;var dx=x-Q.getX(v),dy=y-Q.getY(v),dz=z-Q.getZ(v),q=dx*dx+dy*dy+dz*dz;if(q<bd){bd=q;best=v}}}
  if(best<0){si[i*4]=at[0];sw[i*4]=1}
  else{si.set([BI.getX(best),BI.getY(best),BI.getZ(best),BI.getW(best)],i*4);sw.set([BW.getX(best),BW.getY(best),BW.getZ(best),BW.getW(best)],i*4)}
  P.setXYZ(i,x,y,z)}
 g.computeVertexNormals();
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
 return g};
/* ---------- baju dilukis ke badan: warna/motif baju lama dibaca secara radial, lalu dipasang pada kulit model (tanpa kain terpisah = tidak bisa pecah) ---------- */
var TEBAL={p:.010,t:.014,o:.022,c:.020},halusBadan=null;
function badanHalus(){ /* badan dipecah halus sekali saja; titik bersama tetap menyatu */
 if(halusBadan)return halusBadan;
 var g=model.utama.g,P=g.attributes.position,N=g.attributes.normal,BI=g.attributes.skinIndex,BW=g.attributes.skinWeight,I=g.index.array,V=[],T=[],tengah=new Map();
 for(var i=0;i<P.count;i++){var w={};for(var k=0;k<4;k++){var q=BW.array[i*4+k];if(q)w[BI.array[i*4+k]]=(w[BI.array[i*4+k]]||0)+q}
  V.push({p:[P.getX(i),P.getY(i),P.getZ(i)],n:[N.getX(i),N.getY(i),N.getZ(i)],w:w,tangan:false})}
 /* normal disatukan per posisi agar sambungan UV tidak membuka celah */
 var satu=new Map(),id=[];V.forEach(function(v,i){var k=v.p.map(function(c){return Math.round(c*2000)}).join();if(!satu.has(k))satu.set(k,i);else{var a=V[satu.get(k)];for(var c=0;c<3;c++)a.n[c]+=v.n[c]}id[i]=satu.get(k)});
 function mid(a,b){var k=a<b?a+'_'+b:b+'_'+a,m=tengah.get(k);if(m!==undefined)return m;var A=V[a],B=V[b],w={};
  [A,B].forEach(function(v){for(var j in v.w)w[j]=(w[j]||0)+v.w[j]/2});
  V.push({p:[0,1,2].map(function(c){return(A.p[c]+B.p[c])/2}),n:[0,1,2].map(function(c){return A.n[c]+B.n[c]}),w:w});tengah.set(k,V.length-1);return V.length-1}
 function jarak(a,b){var A=V[a].p,B=V[b].p;return Math.hypot(A[0]-B[0],A[1]-B[1],A[2]-B[2])}
 function pecah(a,b,c,d){ /* bagi sisi terpanjang sampai < 1.1 cm */
  var ab=jarak(a,b),bc=jarak(b,c),ca=jarak(c,a),m=Math.max(ab,bc,ca);
  if(m<.011||d>9){T.push(a,b,c);return}
  if(m===ab){var x=mid(a,b);pecah(a,x,c,d+1);pecah(x,b,c,d+1)}else if(m===bc){var y=mid(b,c);pecah(a,b,y,d+1);pecah(a,y,c,d+1)}else{var z=mid(c,a);pecah(a,b,z,d+1);pecah(z,b,c,d+1)}}
 for(var t=0;t<I.length;t+=3){var a=id[I[t]],b=id[I[t+1]],c=id[I[t+2]],hi=Math.min(V[a].p[1],V[b].p[1],V[c].p[1]);if(hi<1.6)pecah(a,b,c,0)}
 V.forEach(function(v){var l=Math.hypot(v.n[0],v.n[1],v.n[2])||1;v.n=v.n.map(function(c){return c/l});
  var k=Object.keys(v.w).sort(function(a,b){return v.w[b]-v.w[a]}).slice(0,4),tot=0;k.forEach(function(j){tot+=v.w[j]});
  v.si=[0,0,0,0];v.sw=[0,0,0,0];k.forEach(function(j,c){v.si[c]=+j;v.sw[c]=v.w[j]/tot});v.tulang=+k[0]});
 return halusBadan={V:V,T:T}}
var SLAB=.02;
function sumber(u){ /* segitiga semua lapisan baju, dikelompokkan per sendi & ketinggian */
 var bin={},st=u._mt,added=(st&&st.added)||[],kunciMat=new Map(),atasan=false,bawahan=false,sepatu=false,daftar=[];
 if(st)st.mats.forEach(function(m,k){kunciMat.set(m,k)});
 var part={body:u.body,sL:u.sL,sR:u.sR,eL:u.eL,eR:u.eR,hL:u.hL,hR:u.hR,kL:u.kL,kR:u.kR};
 added.forEach(function(m){var k=kunciMat.get(m.material)||'';if(m.userData.skirt)return;var s=k.charAt(0);
  if(s==='t'||s==='o'){atasan=true;daftar.push([m,s])}else if(s==='p'){bawahan=true;daftar.push([m,s])}else if(s==='f')sepatu=true});
 if(u.coatLook&&!atasan)(u.coatMeshes||[]).forEach(function(m){if(m.visible){daftar.push([m,'c']);if(m.parent===u.body)atasan=true}});
 var kulitWarna=st&&st.skin&&st.skin.color.getHex();
 function dasar(l,s){(l||[]).forEach(function(m){if(m.visible&&m.material.color&&m.material.color.getHex()!==kulitWarna)daftar.push([m,s])})}
 if(!atasan)dasar(u.shirtParts,'t');
 if(!bawahan)dasar(u.pantsParts,'p');
 var v=[new THREE.Vector3(),new THREE.Vector3(),new THREE.Vector3()];
 daftar.forEach(function(d){var m=d[0],nama=null;for(var k in part)if(m.parent===part[k])nama=k;if(!nama)return;
  var P=m.geometry.attributes.position,I=m.geometry.index&&m.geometry.index.array,n=I?I.length:P.count;m.updateMatrix();
  for(var i=0;i<n;i+=3){for(var j=0;j<3;j++)v[j].fromBufferAttribute(P,I?I[i+j]:i+j).applyMatrix4(m.matrix);
   var tri=[v[0].x,v[0].y,v[0].z,v[1].x,v[1].y,v[1].z,v[2].x,v[2].y,v[2].z,m.material.color,d[1]],
    a=Math.floor(Math.min(tri[1],tri[4],tri[7])/SLAB),b=Math.floor(Math.max(tri[1],tri[4],tri[7])/SLAB);
   for(var y=a;y<=b;y++)(bin[nama+y]||(bin[nama+y]=[])).push(tri)}});
 return{bin:bin,sepatu:sepatu,bawahan:bawahan||!!u.pantsParts}}
function tembak(src,nama,y,sud){ /* sinar dari sumbu ke luar; ambil lapisan paling luar */
 var l=src.bin[nama+Math.floor(y/SLAB)];if(!l)return null;var dx=Math.sin(sud),dz=Math.cos(sud),jauh=0,kena=null;
 for(var i=0;i<l.length;i++){var t=l[i],e1x=t[3]-t[0],e1y=t[4]-t[1],e1z=t[5]-t[2],e2x=t[6]-t[0],e2y=t[7]-t[1],e2z=t[8]-t[2],
  px=-dz*e2y,py=dz*e2x-dx*e2z,pz=dx*e2y,det=e1x*px+e1y*py+e1z*pz;if(det>-1e-12&&det<1e-12)continue;
  var inv=1/det,tx=-t[0],ty=y-t[1],tz=-t[2],uu=(tx*px+ty*py+tz*pz)*inv;if(uu<-.001||uu>1.001)continue;
  var qx=ty*e1z-tz*e1y,qy=tz*e1x-tx*e1z,qz=tx*e1y-ty*e1x,vv=(dx*qx+dz*qz)*inv;if(vv<-.001||uu+vv>1.001)continue;
  var d=(e2x*qx+e2y*qy+e2z*qz)*inv;var nilai=d+TEBAL[t[10]]*1.5;if(d>0&&nilai>jauh){jauh=nilai;kena=t}} /* atasan menang atas celana */
 return kena&&{r:jauh,t:kena}}
function lihat(src,v){ /* titik badan baru -> koordinat desain baju lama */
 var x=v.p[0],y=v.p[1],z=v.p[2],b=v.tulang,hasil=null;
 function coba(nama,ly,sud){var h=tembak(src,nama,ly,sud);if(h&&(!hasil||h.r>hasil.r))hasil=h}
 if(b===6||b===8||b===7||b===9){var L=b===6||b===8,c=kulit(kisi.profil[L?'aL':'aR'],y,0),a=Math.atan2(x-c.cx,z-c.cz),d=1.45-y;
  if(d<.27)coba(L?'sL':'sR',Math.min(.04,-d*1.1),a);else if(d<.5)coba(L?'eL':'eR',-(d-.27)*1.1,a);
  if(d<.04)coba('body',y>1.45?1.45+(y-1.45)*1.55:y,Math.atan2(x,z))}
 else{var oy=y>1.45?1.45+(y-1.45)*1.55:y;if(y>.86)coba('body',oy,Math.atan2(x,z)); /* kerah berhenti di pangkal leher */
  if(y<1){var kiri=x<0,n=kiri?'kL':'kR',k=kisi.profil[n],q=kulit(k,y,0),s=Math.atan2(x-q.cx,z-q.cz);
   if(y>.49)coba(kiri?'hL':'hR',-(.93-y)*1.045,s);else if(y>.09)coba(n,-(.49-y),s)}}
 return hasil}
function lukis(u){
 var H=badanHalus(),src=sumber(u),V=H.V,T=H.T,hit=new Array(V.length),tebal=new Float32Array(V.length),sepatu={color:new THREE.Color('#23262e')};
 for(var i=0;i<V.length;i++){var v=V[i],h=v.p[1]<1.6?lihat(src,v):null;
  if(h){hit[i]=h.t;tebal[i]=TEBAL[h.t[10]]}
  else if(!src.sepatu&&v.p[1]<.09){hit[i]=[0,0,0,0,0,0,0,0,0,sepatu.color,'p'];tebal[i]=.012}}
 var pos=[],nor=[],col=[],si=[],sw=[];
 for(var t=0;t<T.length;t+=3){var a=T[t],b=T[t+1],c=T[t+2],ha=hit[a],hb=hit[b],hc=hit[c];
  if((!!ha)+(!!hb)+(!!hc)<2)continue;
  var w=ha&&hb&&ha[9]===hb[9]?ha:ha&&hc&&ha[9]===hc[9]?ha:hb&&hc?hb:ha||hc,warna=w[9];
  [a,b,c].forEach(function(k){var v=V[k],d=tebal[k]||.006;
   pos.push(v.p[0]+v.n[0]*d,v.p[1]+v.n[1]*d,v.p[2]+v.n[2]*d);nor.push(v.n[0],v.n[1],v.n[2]);col.push(warna.r,warna.g,warna.b);
   si.push(v.si[0],v.si[1],v.si[2],v.si[3]);sw.push(v.sw[0],v.sw[1],v.sw[2],v.sw[3])})}
 var g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));
 g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
 return g}

/* ---------- kacamata, sepatu, jam: tetap benda 3D ---------- */
var bahan=new WeakMap();
function kain(m){var x=bahan.get(m);if(!x){x=m.clone();x.skinning=true;bahan.set(m,x)}x.color&&x.color.copy(m.color);return x}
function kacamata(mesh){var g=mesh.geometry.clone();mesh.updateMatrix();g.applyMatrix4(mesh.matrix);
 var P=g.attributes.position,n=P.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);
 for(var i=0;i<n;i++){ /* mata desain lama (±.043, .02, .1) -> mata model (±.033, 1.677, .08) */
  P.setXYZ(i,P.getX(i)*.8,1.677+(P.getY(i)-.02)*.75,.097+(P.getZ(i)-.115));si[i*4]=1;sw[i*4]=1}
 g.computeVertexNormals();g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));return g}
function busana(p){
 var u=p.u,st=u._mt,added=(st&&st.added)||[],kunci2=new Map(),benda=[],tanda=[];
 if(st)st.mats.forEach(function(m,k){kunci2.set(m,k)});
 added.forEach(function(m){var k=kunci2.get(m.material)||'',s=k.charAt(0);tanda.push(m.uuid,m.material.color&&m.material.color.getHex());
  if(!m.isMesh||m.userData.skirt)return;
  if(s==='g')benda.push([m,'head']);else if(s==='f'||s==='w'){for(var n in ATUR)if(n!=='head'&&m.parent===u[n])benda.push([m,n])}});
 (u.coatMeshes||[]).forEach(function(m){tanda.push(m.visible)});
 (u.shirtParts||[]).concat(u.pantsParts||[]).forEach(function(m){tanda.push(m.material.color&&m.material.color.getHex(),m.visible)});
 tanda=tanda.join();if(tanda===p.tanda)return;p.tanda=tanda;
 p.baju.forEach(function(s){p.root.remove(s);s.geometry.dispose()});p.baju=[];
 function pasangKe(geo,mat){var s=new THREE.SkinnedMesh(geo,mat);s.frustumCulled=false;s.castShadow=true;p.root.add(s);s.bind(p.rangka,new THREE.Matrix4());p.baju.push(s)}
 if(!p.cat)p.cat=new THREE.MeshLambertMaterial({vertexColors:true,skinning:true,side:THREE.DoubleSide,emissive:0x111111});
 var g=lukis(u);pasangKe(g,p.cat);
 p.dalaman.visible=!g.attributes.position.count; /* celana dalam model tidak boleh menyembul */
 benda.forEach(function(d){pasangKe(d[1]==='head'?kacamata(d[0]):A.pas(d[0],d[1],kisi),kain(d[0].material))})}

/* ---------- Klinik Kecantikan: bentuk wajah, rambut, warna kulit & mata pada kepala model ---------- */
function wajah(v){var f=function(k){return(v[k]||0)/100},jw=f('jw'),cn=f('cn'),ck=f('ck')+.5*Math.max(0,f('wg')),ey=f('ey'),ep=f('ep'),eh=f('eh'),ns=f('ns'),er=f('er');
 if(!(jw||cn||ck||ey||ep||eh||ns||er))return null;
 function g(d2,r){return Math.exp(-d2/(r*r))}
 return function(q){var x=q[0],y=q[1],z=q[2];if(y<1.52)return q;var s=x<0?-1:1,w;
  function skala(cx,cy,cz,r,k){var w=g((x-cx)*(x-cx)+(y-cy)*(y-cy)+(z-cz)*(z-cz),r);x+=(x-cx)*k*w;y+=(y-cy)*k*w;z+=(z-cz)*k*w;return w}
  if(z>-.02){x*=1+.22*jw*g(Math.pow(y-1.59,2),.035);x*=1+.16*ck*g(Math.pow(y-1.635,2),.025)}
  if(z>.02){w=g(Math.pow(y-1.56,2),.035)*g(x*x,.045);y-=.025*cn*w;z+=.012*cn*w}
  if(ey||ep||eh){w=skala(s*.031,1.677,.076,.018,.35*ey);x+=s*.007*ep*w;y+=.008*eh*w}
  if(ns)skala(0,1.65,.1,.022,.55*ns);
  if(er)skala(s*.082,1.66,-.018,.028,.5*er);
  return[x,y,z]}}
function bentuk(geo,f){var g=geo.clone(),P=g.attributes.position;for(var i=0;i<P.count;i++){var q=f([P.getX(i),P.getY(i),P.getZ(i)]);P.setXYZ(i,q[0],q[1],q[2])}g.computeVertexNormals();return g}
var KULIT_ASLI=[.70,.48,.37];
function putih(t){ /* tekstur rambut jadi abu terang supaya bisa diwarnai; alpha dipertahankan */
 if(t._putih)return t._putih;try{var im=t.image,c=document.createElement('canvas');c.width=im.width;c.height=im.height;var x=c.getContext('2d');x.drawImage(im,0,0);
  var d=x.getImageData(0,0,c.width,c.height),a=d.data;for(var i=0;i<a.length;i+=4){var l=Math.min(255,90+(a[i]+a[i+1]+a[i+2])*1.1);a[i]=a[i+1]=a[i+2]=l}x.putImageData(d,0,0);
  var n=t.clone();n.image=c;n.needsUpdate=true;return t._putih=n}catch(e){return t}}
function klinik(p){
 var u=p.u,c=u._btCfg||null,v=(c&&c.v)||{},H=u._btH,pakaiRambut=!!(c&&c.hs!=='0'&&H&&H.visible),
  tanda=JSON.stringify(c)+pakaiRambut+(H&&H.geometry.uuid);if(tanda===p.tk)return;p.tk=tanda;
 var f=wajah(v);
 p.badan.forEach(function(b){if(b.mesh.geometry!==b.asli){b.mesh.geometry.dispose();b.mesh.geometry=b.asli}if(f)b.mesh.geometry=bentuk(b.asli,f);
  var m=b.mesh.material,baru=m;
  if(b.ciri==='rambut'||b.ciri==='jenggot'){baru=b.mat;if(c&&c.hc){if(!b.cat){b.cat=b.mat.clone();if(b.cat.map){b.cat.map=putih(b.cat.map);b.cat.emissiveMap=b.cat.map}}b.cat.color.set(c.hc);b.cat.emissive.set(c.hc).multiplyScalar(.15);baru=b.cat}
   b.mesh.visible=!(pakaiRambut&&b.ciri==='rambut')}
  else if(b.ciri!=='celana'){var asli=Array.isArray(m)?m[0]:m;baru=b.mat;
   if(c&&c.sk){if(!b.cat)b.cat=b.mat.clone();var w=new THREE.Color(c.sk);b.cat.color.setRGB(w.r/KULIT_ASLI[0],w.g/KULIT_ASLI[1],w.b/KULIT_ASLI[2]);baru=b.cat}}
  b.mesh.material=baru});
 ['rambutKlinik','iris'].forEach(function(k){if(p[k]){p[k].forEach(function(s){p.root.remove(s);s.geometry.dispose()})}p[k]=[]});
 function tempel(k,geo,mat){var n=geo.attributes.position.count,si=new Uint16Array(n*4),sw=new Float32Array(n*4);for(var i=0;i<n;i++){si[i*4]=1;sw[i*4]=1}
  geo.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));geo.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
  var s=new THREE.SkinnedMesh(geo,mat);s.frustumCulled=false;p.root.add(s);s.bind(p.rangka,new THREE.Matrix4());p[k].push(s)}
 if(pakaiRambut){var g=H.geometry.clone(),P=g.attributes.position;for(var i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)*.75,1.805+(P.getY(i)-.129)*.8,-.012+P.getZ(i)*.82);g.computeVertexNormals();
  var mr=H.material.clone();mr.skinning=true;tempel('rambutKlinik',g,mr)}
 if(c&&c.ec){var mi=new THREE.MeshBasicMaterial({color:c.ec,skinning:true});
  [-1,1].forEach(function(s){var q=[s*.031,1.677,.0795];if(f)q=f(q);var d=new THREE.RingGeometry(.0012,.0029,14);d.translate(q[0],q[1],q[2]);tempel('iris',d,mi)})}}

var model=null,pasang=null,kisi=null;
var CERAH=.28; /* terang tambahan 0..1: naikkan bila masih gelap */
function terang(m){ /* bahan asli metalik 0.7 -> gelap tanpa environment map; ganti Lambert seperti bagian game lain */
 var t=m.map||null;if(t){t.encoding=THREE.LinearEncoding;t.needsUpdate=true}
 var x=new THREE.MeshLambertMaterial({map:t,skinning:true,side:m.side,transparent:m.transparent,depthWrite:!m.transparent,alphaTest:m.transparent?.35:m.alphaTest});
 x.emissive.setRGB(CERAH,CERAH*.92,CERAH*.86);x.emissiveMap=t;return x}
function siapkan(gl){
 gl.scene.updateMatrixWorld(true);var list=[];
 gl.scene.traverse(function(o){if(o.isMesh){var g=o.geometry.clone();g.applyMatrix4(o.matrixWorld);list.push({g:g,m:o.material,nama:(o.material&&o.material.name)||''})}});
 var utama=list.reduce(function(a,b){return b.g.attributes.position.count>a.g.attributes.position.count?b:a});
 utama.g.computeBoundingBox();var bb=utama.g.boundingBox,cx=(bb.min.x+bb.max.x)/2,base=bb.min.y,sk=1.86/190;
 list.forEach(function(e){e.g.translate(-cx,-base,0);e.g.scale(sk,sk,sk);e.g.computeBoundingBox();var b=e.g.boundingBox;
  e.jenis=e===utama?'badan':b.min.y>1.4?'kepala':(b.max.y<1.2?'celana':'badan');e.kel=A.rig(e.g,e.jenis);
  e.ciri=/__40$/.test(e.nama)?'rambut':/__26$/.test(e.nama)?'jenggot':e.jenis;e.m=terang(e.m)});
 list.utama=utama;
 kisi=A.kisi(list.filter(function(e){return e.g===utama.g})[0].g);
 return list}
function pakai(h){
 var u=h.userData;if(!u.body||!u.sL||typeof HG==='undefined')return null;
 var B=A.tulang(),root=new THREE.Group(),rangka,badan=[],dalaman=null;
 root.add(B[0]);root.updateMatrixWorld(true);rangka=new THREE.Skeleton(B);
 model.forEach(function(e){var m=new THREE.SkinnedMesh(e.g,e.m);m.frustumCulled=false;m.castShadow=true;root.add(m);m.updateMatrixWorld(true);m.bind(rangka,m.matrixWorld);
  if(e.jenis==='celana')dalaman=m;badan.push({mesh:m,asli:e.g,mat:e.m,ciri:e.ciri,cat:null})});
 u.body.add(root);return{h:h,B:B,u:u,root:root,rangka:rangka,badan:badan,dalaman:dalaman||{visible:true},baju:[],tanda:null}}
/* sembunyikan tubuh, mantel, kacamata, sepatu bot & pakaian toko lama; barang yang dipegang tetap terlihat.
   Diulang tiap frame karena pakaian bisa diganti dan LOD bisa mengembalikan layer. */
var lama=null;
function sembunyi(p){var u=p.u,i;
 if(!lama){lama=new Set();Object.keys(HG).forEach(function(k){lama.add(HG[k])});if(typeof HGC!=='undefined')Object.keys(HGC).forEach(function(k){lama.add(HGC[k])})}
 if(typeof HGC!=='undefined')for(var k in HGC)lama.add(HGC[k]);
 function off(o){o.layers.set(31)}
 u.body.traverse(function(o){if(o.isMesh&&!o.isSkinnedMesh&&lama.has(o.geometry))off(o)});
 if(u.coatGlasses)u.coatGlasses.traverse(off);
 if(u._bt){if(u._bt.headM)off(u._bt.headM[0]);u._bt.hairO.forEach(off)} /* klinik mengganti geometri kepala */
 if(u._btH)off(u._btH);if(u._btPad)u._btPad.grp.traverse(off); /* rambut & tonjolan klinik dibuat untuk badan lama */
 if(u.coatBoots)for(i=0;i<u.coatBoots.length;i++)off(u.coatBoots[i]);
 if(u._mt&&u._mt.added)for(i=0;i<u._mt.added.length;i++)u._mt.added[i].traverse(off)}
/* figur pratinjau (rak baju, mall, klinik) = karakter pria yang dipakaikan baju dan berada di scene selain dunia game */
var calon=new Map();
function pasangKait(){var F=window.MT_FASHION;if(!F||F.dress.__av)return;var d0=F.dress,r0=F.release;
 var f=function(g){d0.apply(this,arguments);
  if(g&&g.userData){var o=arguments[2]||{};g.userData.mtWorn={worn:Object.assign({},arguments[1]),colors:Object.assign({},o.colors)}}
  if(!g||!g.userData||(typeof pl!=='undefined'&&g===pl.g))return;
  if(!calon.has(g))calon.set(g,null);else if(calon.get(g))perbarui(calon.get(g))};
 f.__av=1;f.__bt=d0.__bt;F.dress=f;
 F.release=function(g){if(calon.has(g)&&calon.get(g))lepas(calon.get(g));calon.delete(g);return r0.apply(this,arguments)};
 /* pemain sudah berpakaian sebelum kait terpasang: pakaikan ulang sekali agar pilihannya terekam */
 try{if(typeof pl!=='undefined'&&pl.g&&typeof applyWardrobe==='function')applyWardrobe(wardrobeState.worn)}catch(e){console.warn('[PAKAIAN]',e)}}
/* ---------- karakter wanita: "Claudia Rigged 002" oleh Renderpeople (sketchfab.com/renderpeople), lisensi CC-BY-4.0; dimodifikasi: pose lengan, warna pakaian ---------- */
var FILE_W='claudia_rigged_002_-_3d_rigged_business_women.glb',SK_W=.0092,PINGGANG=112.5,modelW=null;
var PETA=[['head_07','head'],['upperarm_l_','sR'],['lowerarm_l_0','eR'],['upperarm_r_','sL'],['lowerarm_r_0','eL'],['upperleg_l_','hR'],['lowerleg_l_0','kR'],['upperleg_r_','hL'],['lowerleg_r_0','kL']];
var RANTAI={head:['head'],sL:['sL'],sR:['sR'],eL:['sL','eL'],eR:['sR','eR'],hL:['hL'],hR:['hR'],kL:['hL','kL'],kR:['hR','kR']};
function salin(src){ /* gandakan model berangka (geometri & tekstur dipakai bersama) */
 var c=src.clone(true),a=[],b=[];src.traverse(function(o){a.push(o)});c.traverse(function(o){b.push(o)});a.forEach(function(o,i){b[i].peta=o.peta});
 a.forEach(function(o,i){if(o.isSkinnedMesh){var m=b[i];m.skeleton=new THREE.Skeleton(o.skeleton.bones.map(function(x){return b[a.indexOf(x)]}),o.skeleton.boneInverses);m.bind(m.skeleton,o.bindMatrix)}});return c}
function siapkanW(gl){
 var sc=gl.scene;sc.updateMatrixWorld(true);
 sc.traverse(function(o){if(!o.isSkinnedMesh)return;var g=o.geometry,P=g.attributes.position,BI=g.attributes.skinIndex,BW=g.attributes.skinWeight,nama=o.skeleton.bones.map(function(b){return b.name}),
   bag=new Float32Array(P.count*2),zona=new Float32Array(P.count),v=new THREE.Vector3();
  for(var i=0;i<P.count;i++){var best=0,w=-1;for(var k=0;k<4;k++){var q=BW.array[i*4+k];if(q>w){w=q;best=BI.array[i*4+k]}}
   var n=nama[best]||'',lengan=/shoulder|upperarm|lowerarm/.test(n),kepala=/head|jaw|eye|mouth|brow|hand|thumb|index|middle|ring|pinky|foot|ball/.test(n);
   v.fromBufferAttribute(P,i);o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld);
   zona[i]=zonaDari(n,v.y);
   if(!kepala){if(lengan||v.y>=PINGGANG)bag[i*2]=1;else if(v.y>10)bag[i*2+1]=1}}
  g.setAttribute('bagian',new THREE.BufferAttribute(bag,2));g.setAttribute('zona',new THREE.BufferAttribute(zona,1));
  var t=o.material.map;if(t){t.encoding=THREE.LinearEncoding;t.needsUpdate=true}o.peta=t});
 return sc}
/* ---------- lemari pakaian GLB (karakter wanita) ----------
   item: {slot:'atas'|'luar'|'bawah'|'penuh'|'sepatu'|'aksesori:nama', file, tutup:[zona tertutup kain], buka:[zona yang jadi kulit telanjang],
          tulang:['foot_l','foot_r'] (hanya GLB tanpa rig), skala:1, geser:[0,0,0]}
   zona: badan, lengan_atas, lengan_bawah, pinggul, betis, kaki */
var ZONA={badan:1,lengan_atas:2,lengan_bawah:3,pinggul:4,betis:5,kaki:6},BARANG={},DASAR=null,berkas={},siap={};
function inti(n){n=String(n).replace(/^mixamorig:?/i,'').replace(/_0*\d+$/,function(x){return /^(thumb|index|middle|ring|pinky|spine)$/i.test(n.slice(0,-x.length))?x:''}).toLowerCase();return ALIAS[n]||n}
var ALIAS={hips:'hip',spine:'spine_01',spine1:'spine_02',spine2:'spine_03',neck:'neck',head:'head',leftshoulder:'shoulder_l',leftarm:'upperarm_l',leftforearm:'lowerarm_l',lefthand:'hand_l',
 rightshoulder:'shoulder_r',rightarm:'upperarm_r',rightforearm:'lowerarm_r',righthand:'hand_r',leftupleg:'upperleg_l',leftleg:'lowerleg_l',leftfoot:'foot_l',lefttoebase:'ball_l',
 rightupleg:'upperleg_r',rightleg:'lowerleg_r',rightfoot:'foot_r',righttoebase:'ball_r'};
function zonaDari(n,y){return /upperarm|shoulder/.test(n)?2:/lowerarm/.test(n)?3:/foot|ball/.test(n)?6:/lowerleg/.test(n)?5:/upperleg/.test(n)?4:/spine|hip|root/.test(n)?(y>=PINGGANG?1:4):0}
function kerangkaW(){var m=null;modelW.traverse(function(o){if(o.isSkinnedMesh&&!m)m=o});return m.skeleton.bones}
function muat(url){if(!berkas[url])berkas[url]=new Promise(function(ok,gagal){var L=new THREE.GLTFLoader();if(window.MeshoptDecoder)L.setMeshoptDecoder(MeshoptDecoder);L.load(url,ok,undefined,gagal)});return berkas[url]}
/* ubah GLB menjadi geometri di ruang Claudia dengan indeks tulang Claudia; dihitung sekali per file lalu dipakai bersama */
function olah(gl,it){
 var B=kerangkaW(),peta={},hasil=[],sk=it.skala||1,g0=it.geser||[0,0,0];B.forEach(function(b,i){peta[inti(b.name)]=i});
 var diam=B.map(function(b){return new THREE.Vector3().setFromMatrixPosition(b.matrixWorld)});
 gl.scene.updateMatrixWorld(true);
 gl.scene.traverse(function(o){if(!o.isMesh)return;
  var g=o.geometry.clone(),P=g.attributes.position,n=P.count,pos=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),zona=new Float32Array(n),v=new THREE.Vector3(),idx=null,pilih=null;
  if(o.isSkinnedMesh)idx=o.skeleton.bones.map(function(b){for(var q=b;q;q=q.parent){var i=peta[inti(q.name)];if(i!==undefined)return i}throw new Error('tulang tidak dikenal: '+b.name)});
  else{pilih=(it.tulang||[]).map(function(t){var i=peta[inti(t)];if(i===undefined)throw new Error('tulang tidak ada: '+t);return i});if(!pilih.length)throw new Error('GLB tanpa rig perlu "tulang": '+it.file)}
  for(var i=0;i<n;i++){v.fromBufferAttribute(P,i);if(idx)o.boneTransform(i,v);v.applyMatrix4(o.matrixWorld).multiplyScalar(sk);v.x+=g0[0];v.y+=g0[1];v.z+=g0[2];pos.set([v.x,v.y,v.z],i*3);
   var utama=0,w=-1;
   if(idx){var BI=g.attributes.skinIndex,BW=g.attributes.skinWeight,a=[BW.getX(i),BW.getY(i),BW.getZ(i),BW.getW(i)],b=[BI.getX(i),BI.getY(i),BI.getZ(i),BI.getW(i)],jum=a[0]+a[1]+a[2]+a[3]||1;
    for(var k=0;k<4;k++){si[i*4+k]=idx[b[k]];sw[i*4+k]=a[k]/jum;if(a[k]>w){w=a[k];utama=idx[b[k]]}}}
   else{var dekat=Infinity;pilih.forEach(function(j){var d=v.distanceToSquared(diam[j]);if(d<dekat){dekat=d;utama=j}});si[i*4]=utama;sw[i*4]=1}
   zona[i]=zonaDari(B[utama].name,v.y)}
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('skinIndex',new THREE.BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('zona',new THREE.BufferAttribute(zona,1));
  delete g.attributes.tangent;g.morphAttributes={};g.computeVertexNormals();
  hasil.push({g:g,m:Array.isArray(o.material)?o.material[0]:o.material})});
 if(!hasil.length)throw new Error('tidak ada mesh: '+it.file);return hasil}
function ambil(it){var k=JSON.stringify([it.file,it.skala,it.geser,it.tulang]);return siap[k]||(siap[k]=muat(it.file).then(function(gl){return olah(gl,it)}))}
function buang(p){p.pakai.forEach(function(s){s.parent&&s.parent.remove(s);s.material.dispose()});p.pakai=[]} /* geometri & tekstur tetap di cache */
var SLOT_KATALOG={shirt:'atas',pants:'bawah',outer:'luar',full:'penuh',feet:'sepatu',glasses:'aksesori:kacamata',watch:'aksesori:jam'};
function dariKatalog(k){var o={};for(var s in SLOT_KATALOG){var id=k.worn[s];if(!id||!BARANG[id]||(k.worn.full&&(s==='shirt'||s==='pants')))continue;o[SLOT_KATALOG[s]]={id:id,warna:k.colors[id]||null}}return o}
function sinkron(p){
 var k=p.h.userData.mtWorn,o=k?dariKatalog(k):p.h.userData.mtPakaian||(typeof pl!=='undefined'&&p.h===pl.g?A.pakaian.utama:null)||{},tanda=JSON.stringify([o,!!DASAR,Object.keys(BARANG).length]);
 if(tanda===p.tandaLemari)return;p.tandaLemari=tanda;
 var daftar=[],tutup=[0,0,0,0,0,0,0],buka=[0,0,0,0,0,0,0],salah=null;
 Object.keys(o).forEach(function(slot){var c=o[slot],it=c&&BARANG[c.id];if(!c)return;if(!it){salah='item belum terdaftar: '+c.id;return}
  daftar.push({it:it,warna:c.warna});(it.tutup||[]).forEach(function(z){tutup[ZONA[z]]=1});(it.buka||[]).forEach(function(z){buka[ZONA[z]]=1})});
 var kulit=buka.map(function(b,i){return b&&!tutup[i]?1:0});
 if(!salah&&kulit.indexOf(1)>=0){if(DASAR)daftar.push({it:DASAR,dasar:true});else salah='butuh GLB tubuh dasar wanita untuk bagian kulit yang terbuka'}
 if(salah){console.warn('[PAKAIAN]',salah);return} /* pakaian sebelumnya tetap dipakai */
 Promise.all(daftar.map(function(d){return ambil(d.it)})).then(function(semua){
  if(p.tandaLemari!==tanda||p.mati)return;
  var baru=[];
  semua.forEach(function(bagian,n){var d=daftar[n];bagian.forEach(function(b){
   var m=new THREE.MeshLambertMaterial({map:b.m.map||null,color:b.m.color?b.m.color.clone():0xffffff,skinning:true,side:THREE.DoubleSide,alphaTest:b.m.alphaTest||(b.m.transparent?.35:0)});
   if(d.warna)m.color.set(d.warna);
   if(d.dasar){var u={value:kulit.map(function(x){return 1-x})};m.onBeforeCompile=function(sh){potong(sh,u)}}
   var s=new THREE.SkinnedMesh(b.g,m);s.frustumCulled=false;s.castShadow=true;baru.push(s)})});
  buang(p);baru.forEach(function(s){p.sc.add(s);s.bind(p.rangkaW,new THREE.Matrix4())});p.pakai=baru;
  p.warna.t.value=tutup.map(function(t,i){return t||buka[i]?1:0})
 }).catch(function(e){console.error('[PAKAIAN] gagal, pakaian lama dipertahankan',e)})}
function potong(sh,u){sh.uniforms.tutup=u;
 sh.vertexShader='attribute float zona;\nuniform float tutup[7];\nvarying float vSembunyi;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvSembunyi=tutup[int(zona+0.5)];');
 sh.fragmentShader='varying float vSembunyi;\n'+sh.fragmentShader.replace('#include <map_fragment>','if(vSembunyi>0.5)discard;\n#include <map_fragment>')}
/* API untuk katalog mall. warna: opsional, hanya mengubah warna material. */
function ubah(g,fn){var lama=g.userData.mtPakaian||(typeof pl!=='undefined'&&g===pl.g&&A.pakaian.utama)||{},baru={};for(var k in lama)baru[k]=lama[k];fn(baru);g.userData.mtPakaian=baru;if(typeof pl!=='undefined'&&g===pl.g)A.pakaian.utama=baru;return lama}
A.pakaian={utama:{},
 daftar:function(x){for(var k in x){if(k==='_dasar')DASAR=x[k];else BARANG[k]=x[k]}},
 pasang:function(g,id,warna){var it=BARANG[id];if(!it){console.warn('[PAKAIAN] item belum terdaftar:',id);return null}
  return ubah(g,function(o){if(it.slot==='penuh'){delete o.atas;delete o.bawah}else if(it.slot==='atas'||it.slot==='bawah')delete o.penuh;o[it.slot]={id:id,warna:warna||null}})},
 warna:function(g,slot,warna){return ubah(g,function(o){if(o[slot])o[slot]={id:o[slot].id,warna:warna}})},
 lepas:function(g,slot){return ubah(g,function(o){delete o[slot]})},
 pulihkan:function(g,lama){return ubah(g,function(o){for(var k in o)delete o[k];for(var j in lama)o[j]=lama[j]})}};
if(window.fetch)fetch('pakaian/manifest.json').then(function(r){return r.ok?r.json():{}}).then(A.pakaian.daftar).catch(function(e){console.warn('[PAKAIAN] manifest',e)});

function bahanW(tex,warna){ /* hanya kain (warna pucat) yang diwarnai; kulit, rambut, sepatu tetap asli */
 var m=new THREE.MeshLambertMaterial({map:tex,skinning:true,side:THREE.DoubleSide,alphaTest:.3});
 m.onBeforeCompile=function(sh){sh.uniforms.wAtas=warna.a;sh.uniforms.wBawah=warna.b;sh.uniforms.pakaiA=warna.pa;sh.uniforms.pakaiB=warna.pb;
  sh.vertexShader='attribute vec2 bagian;\nvarying vec2 vBagian;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvBagian=bagian;');
  sh.fragmentShader='uniform vec3 wAtas;uniform vec3 wBawah;uniform float pakaiA;uniform float pakaiB;\nvarying vec2 vBagian;\n'+sh.fragmentShader
   .replace('#include <map_fragment>','#include <map_fragment>\n{vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));float kainnya=(1.0-smoothstep(0.14,0.22,(mx-mn)/max(mx,0.001)))*step(0.3,mx);float l=dot(c,vec3(0.3,0.59,0.11))*1.12;\ndiffuseColor.rgb=mix(diffuseColor.rgb,wAtas*l,kainnya*pakaiA*step(0.5,vBagian.x));diffuseColor.rgb=mix(diffuseColor.rgb,wBawah*l,kainnya*pakaiB*step(0.5,vBagian.y));}')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance=diffuseColor.rgb*0.22;');
  potong(sh,warna.t)};
 return m}
function pakaiW(h){
 var u=h.userData;if(!u.body||!u.sL||typeof HG==='undefined')return null;
 var sc=salin(modelW),root=new THREE.Group(),warna={a:{value:new THREE.Color()},b:{value:new THREE.Color()},pa:{value:0},pb:{value:0},t:{value:[0,0,0,0,0,0,0]}};
 sc.updateMatrixWorld(true);var tulang=[],cari={};
 sc.traverse(function(o){if(o.isSkinnedMesh){o.material=bahanW(o.peta,warna);o.frustumCulled=false;o.castShadow=true}
  if(o.isBone){var pq=o.parent.getWorldQuaternion(new THREE.Quaternion());
   var t={o:o,lokal:o.quaternion.clone(),induk:o.parent.isBone?null:pq,rest:o.getWorldQuaternion(new THREE.Quaternion()),dunia:new THREE.Quaternion(),peta:null,lurus:new THREE.Quaternion()};
   PETA.forEach(function(p){if(o.name.indexOf(p[0])===0){t.peta=p[1];cari[p[1]]=t}});tulang.push(t)}});
 /* lengan pose-A diluruskan ke samping badan */
 function pos(o){return o.getWorldPosition(new THREE.Vector3())}
 [['sL','eL',-1],['sR','eR',1]].forEach(function(l){var atas=cari[l[0]],bawah=cari[l[1]],tangan=null;bawah.o.children.forEach(function(c){if(/^hand_/.test(c.name))tangan=c});
  atas.lurus.setFromUnitVectors(pos(bawah.o).sub(pos(atas.o)).normalize(),new THREE.Vector3(l[2]*.09,-1,0).normalize());
  if(tangan)bawah.lurus.setFromUnitVectors(pos(tangan).sub(pos(bawah.o)).normalize(),new THREE.Vector3(l[2]*.05,-1,.06).normalize())});
 /* satu skeleton bersama untuk semua pakaian; invers dari pose asli (belum diluruskan) */
 var asal=kerangkaW(),klon={};tulang.forEach(function(t){klon[t.o.name]=t.o});
 var rangkaW=new THREE.Skeleton(asal.map(function(b){return klon[b.name]}),asal.map(function(b){return new THREE.Matrix4().copy(b.matrixWorld).invert()}));
 var kepala=cari.head.o,kp=pos(kepala).multiplyScalar(SK_W);
 var model=new THREE.Group();model.scale.setScalar(SK_W);model.add(sc);root.add(model);
 var kaca=new THREE.Group();root.add(kaca);u.body.add(root);
 return{f:true,sc:sc,rangkaW:rangkaW,pakai:[],tandaLemari:null,h:h,u:u,root:root,tulang:tulang,cari:cari,kepala:kepala,kepalaRest:kp,kaca:kaca,warna:warna,baju:[],tanda:null}}
var _q=new THREE.Quaternion();
function gerakW(p){var u=p.u;
 p.tulang.forEach(function(t){ /* urutan induk -> anak */
  var indukW=t.induk||(t.o.parent.userData.dunia);
  if(t.peta){var D=new THREE.Quaternion();RANTAI[t.peta].forEach(function(n){D.multiply(u[n].quaternion)});t.dunia.copy(D).multiply(t.lurus).multiply(t.rest);t.o.quaternion.copy(indukW).invert().multiply(t.dunia)}
  else{t.o.quaternion.copy(t.lokal);t.dunia.copy(indukW).multiply(t.lokal)}
  t.o.userData.dunia=t.dunia});
 /* kacamata mengikuti kepala */
 p.kaca.quaternion.copy(u.head.quaternion);p.kaca.position.copy(p.kepalaRest)}
function busanaW(p){
 var u=p.u,st=u._mt,added=(st&&st.added)||[],kunci2=new Map(),warnaDari={},kacamata=[];
 if(st)st.mats.forEach(function(m,k){kunci2.set(m,k)});
 added.forEach(function(m){var k=kunci2.get(m.material)||'',s=k.charAt(0);
  if(s==='g'){var w0=u.mtWorn&&u.mtWorn.worn.glasses;if(!(w0&&BARANG[w0]))kacamata.push(m)}else if(m.material.color&&(!warnaDari[s]||k===s+'a'))warnaDari[s]=m.material.color;
  m.layers.set(31)});
 var a=warnaDari.o||warnaDari.t,b=warnaDari.p;
 if(!b&&a&&(kunci2.get(u.pantsParts[0].material)||'').charAt(0)==='t')b=a; /* dress: satu warna */
 p.warna.pa.value=a?1:0;p.warna.pb.value=b?1:0;if(a)p.warna.a.value.copy(a);if(b)p.warna.b.value.copy(b);
 var tanda=kacamata.map(function(m){return m.uuid+m.material.color.getHex()}).join();if(tanda===p.tanda)return;p.tanda=tanda;
 p.baju.forEach(function(s){p.kaca.remove(s);s.geometry.dispose()});p.baju=[];
 kacamata.forEach(function(m){var g=m.geometry.clone();m.updateMatrix();g.applyMatrix4(m.matrix);var P=g.attributes.position;
  for(var i=0;i<P.count;i++) /* mata desain lama -> mata model */
   P.setXYZ(i,P.getX(i)*.72,1.572-p.kepalaRest.y+(P.getY(i)-.02)*.68,.103-p.kepalaRest.z+(P.getZ(i)-.115)*.9);
  g.computeVertexNormals();var s=new THREE.Mesh(g,m.material);p.kaca.add(s);p.baju.push(s)})}

function dunia(o){while(o.parent)o=o.parent;return o}
function perbarui(p){if(p.f){if(p.rusak)return;try{gerakW(p);busanaW(p);sinkron(p);sembunyi(p)}catch(e){p.rusak=true;p.root.visible=false;p.u.body.traverse(function(o){o.layers.set(0)});console.error('[AVATAR] wanita',e)}return}sembunyi(p);busana(p);klinik(p);A.ikut(p.B,p.u)}
function lepas(p){p.mati=true;if(p.pakai)buang(p);p.baju.forEach(function(s){s.parent&&s.parent.remove(s);s.geometry.dispose()});p.baju=[];if(p.root.parent)p.root.parent.remove(p.root)}
function buat(g){return g.userData.gender==='f'?(modelW?pakaiW(g):null):(model?pakai(g):null)}
function tick(){requestAnimationFrame(tick);
 calon.forEach(function(p,g){var w=dunia(g);
  if(w===g){if(p){lepas(p);calon.delete(g)}return}
  if(!w.isScene||(typeof S!=='undefined'&&w===S)){calon.delete(g);return}
  if(!p){p=buat(g);if(!p)return;calon.set(g,p)}
  perbarui(p)});
 if(typeof pl==='undefined'||!pl.g)return;
 if(!pasang||pasang.h!==pl.g)pasang=buat(pl.g);if(pasang)perbarui(pasang)}
function mulai(){if(!window.THREE||!THREE.GLTFLoader)return setTimeout(mulai,500);
 var L=new THREE.GLTFLoader();if(window.MeshoptDecoder)L.setMeshoptDecoder(MeshoptDecoder);
 L.load(FILE_W,function(gl){try{modelW=siapkanW(gl)}catch(e){console.error('[AVATAR] wanita',e)}},undefined,function(e){console.error('[AVATAR] model wanita gagal dimuat',e)});
 tick();
 L.load('man_base_mesh.glb',function(gl){try{model=siapkan(gl)}catch(e){console.error('[AVATAR]',e)}},undefined,function(e){console.error('[AVATAR] model gagal dimuat',e)})}
pasangKait();mulai();
})();
