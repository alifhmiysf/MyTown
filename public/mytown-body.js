/* MyTown — BODI KENDARAAN MELENGKUNG (Three.js r128). Hanya geometri: tidak mengubah sistem kendaraan, roda, suspensi, pintu, kerusakan, dealer, atau penyimpanan.
   Dimuat SETELAH three.min.js dan SEBELUM skrip game. Dipanggil oleh bodyParts() di Index.html lewat MT_BODY.build(M,id,{rbox}).
   Prinsip (mengikuti kualitas bentuk "Admiral"): satu lambung (hull) loft menerus dari hidung ke ekor dengan lengkung kap/bagasi, lebar sedikit menyempit di ujung,
   sudut ujung membulat (radius denah + radius tepi), fender menonjol mengikuti lingkaran roda, lalu rumah kaca (greenhouse) berkaca melengkung dengan tumblehome,
   pilar A/B/C ramping (tabung), atap melengkung, lampu/grille/bumper/spion/gagang pintu mengikuti kontur.
   Semua geometri dibangun SEKALI per model (cache) dan dipakai bersama semua mobil; draw call per mobil turun karena detail digabung per material.
   Mati-kan: ?body=0 di URL (tersimpan) · ?body=1 menyalakan lagi · MT_BODY.enable(false). Model tidak cocok / galat -> null -> bodyParts memakai bodi lama. */
(function(){'use strict';
var T=window.THREE;if(!T||window.MT_BODY)return;
var on=true;try{var q=location.search;if(/[?&]body=0\b/.test(q))localStorage.setItem('myTownBody','0');else if(/[?&]body=1\b/.test(q))localStorage.removeItem('myTownBody');on=localStorage.getItem('myTownBody')!=='0'}catch(e){}

var cl=function(v,a,b){return v<a?a:v>b?b:v},lerp=function(a,b,t){return a+(b-a)*t},
 sm=function(a,b,x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x)},
 smax=function(a,b,k){return .5*(a+b+Math.sqrt((a-b)*(a-b)+k*k))};

/* spline Catmull-Rom terbuka melalui titik kontrol C (sudah berisi titik hantu di kedua ujung) -> n sampel */
function spline(C,n){var out=[],m=C.length-3;
 for(var i=0;i<n;i++){var u=i/(n-1)*m,s=Math.min(m-1,Math.floor(u)),t=u-s,p0=C[s],p1=C[s+1],p2=C[s+2],p3=C[s+3],t2=t*t,t3=t2*t;
  out.push([.5*(2*p1[0]+(-p0[0]+p2[0])*t+(2*p0[0]-5*p1[0]+4*p2[0]-p3[0])*t2+(-p0[0]+3*p1[0]-3*p2[0]+p3[0])*t3),
            .5*(2*p1[1]+(-p0[1]+p2[1])*t+(2*p0[1]-5*p1[1]+4*p2[1]-p3[1])*t2+(-p0[1]+3*p1[1]-3*p2[1]+p3[1])*t3)])}
 return out}
/* titik kontrol separuh kanan (dari x=0 bawah ke x=0 atas) -> sampel separuh; fantom dicerminkan terhadap x=0 */
function half(P,H){var a=P[0],b=P[P.length-1],c=P[1],d=P[P.length-2];
 return spline([[-c[0],c[1]]].concat(P,[[-d[0],d[1]]]),H)}
function ringOf(h){var H=h.length,r=h.slice();for(var j=H-2;j>=1;j--)r.push([-h[j][0],h[j][1]]);return r}
function blur(arr,rad,passes){var n=arr.length,a=Float32Array.from(arr),b=new Float32Array(n);
 for(var p=0;p<passes;p++){for(var i=0;i<n;i++){var s=0,c=0;for(var k=-rad;k<=rad;k++){var j=cl(i+k,0,n-1);s+=a[j];c++}b[i]=s/c}var t=a;a=b;b=t}
 return a}

/* ---------- penggabung geometri (per material) ---------- */
function Merge(){this.p=[];this.n=[]}
Merge.prototype.add=function(geo,mat4){var g=geo.index?geo.toNonIndexed():geo.clone();if(mat4)g.applyMatrix4(mat4);if(!g.attributes.normal)g.computeVertexNormals();
 var a=g.attributes.position.array,b=g.attributes.normal.array;for(var i=0;i<a.length;i++){this.p.push(a[i]);this.n.push(b[i])}g.dispose();return this};
Merge.prototype.geo=function(){if(!this.p.length)return null;var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(this.n,3));g.computeBoundingSphere();g.computeBoundingBox();return g};
var _M4=new T.Matrix4(),_Q=new T.Quaternion(),_V=new T.Vector3(),_S=new T.Vector3(),_E=new T.Euler();
function xf(x,y,z,rx,ry,rz,sx,sy,sz){_E.set(rx||0,ry||0,rz||0,'YXZ');_Q.setFromEuler(_E);return new T.Matrix4().compose(_V.set(x,y,z),_Q,_S.set(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz))}
var SPH=null;function sph(){return SPH||(SPH=new T.SphereGeometry(1,10,6))}
var BX=null;function bxg(){return BX||(BX=new T.BoxGeometry(1,1,1))}

/* tabung menyapu sepanjang polyline pts [[x,y,z]...] dengan radius rf(i,n) */
function tube(pts,rf,sides){sides=sides||6;var n=pts.length,P=[],I=[],prev=null;
 for(var i=0;i<n;i++){var a=pts[Math.max(0,i-1)],b=pts[Math.min(n-1,i+1)],tx=b[0]-a[0],ty=b[1]-a[1],tz=b[2]-a[2],l=Math.hypot(tx,ty,tz)||1;tx/=l;ty/=l;tz/=l;
  var ux=0,uy=1,uz=0;if(prev){ux=prev[0];uy=prev[1];uz=prev[2]}
  var d=ux*tx+uy*ty+uz*tz;ux-=tx*d;uy-=ty*d;uz-=tz*d;var ul=Math.hypot(ux,uy,uz);if(ul<1e-4){ux=1;uy=0;uz=0;d=tx;ux-=tx*d;uy-=ty*d;uz-=tz*d;ul=Math.hypot(ux,uy,uz)||1}
  ux/=ul;uy/=ul;uz/=ul;prev=[ux,uy,uz];var vx=ty*uz-tz*uy,vy=tz*ux-tx*uz,vz=tx*uy-ty*ux,r=rf(i,n);
  for(var k=0;k<sides;k++){var th=k/sides*6.2831853,c=Math.cos(th)*r,s=Math.sin(th)*r;P.push(pts[i][0]+ux*c+vx*s,pts[i][1]+uy*c+vy*s,pts[i][2]+uz*c+vz*s)}}
 for(var i2=0;i2<n-1;i2++)for(var k2=0;k2<sides;k2++){var a2=i2*sides+k2,b2=i2*sides+(k2+1)%sides,c2=(i2+1)*sides+k2,d2=(i2+1)*sides+(k2+1)%sides;I.push(a2,c2,b2,b2,c2,d2)}
 var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();return g}

/* ---------- loft: stasi z dengan cincin (x,y) berjumlah sama ---------- */
function ringGrid(Z,R){var N=Z.length,M=R[0].length,P=new Float32Array(N*M*3);
 for(var i=0;i<N;i++)for(var j=0;j<M;j++){var k=(i*M+j)*3;P[k]=R[i][j][0];P[k+1]=R[i][j][1];P[k+2]=Z[i]}
 return{N:N,M:M,P:P}}
/* orientasi belitan: segitiga di puncak harus menghadap +Y. Hasil: tanda (+1/-1) untuk urutan indeks (a,b,c) vs (a,c,b) */
function windSign(G,iTop){var M=G.M,i=iTop,j=M>>2,a=(i*M+j)*3,b=(i*M+(j+1)%M)*3,c=((i+1)*M+j)*3,P=G.P,
 ux=P[b]-P[a],uy=P[b+1]-P[a+1],uz=P[b+2]-P[a+2],vx=P[c]-P[a],vy=P[c+1]-P[a+1],vz=P[c+2]-P[a+2];
 return (uz*vx-ux*vz)>=0?1:-1}
/* ambil subset kuad (i0..i1, j-list) -> BufferGeometry kompak, normal dari array normal yang diberikan */
function pickGeo(G,Nrm,quads,sign,dbl,caps){var P=G.P,vm=new Map(),pos=[],nor=[],idx=[];
 function V(vi){var r=vm.get(vi);if(r===undefined){r=pos.length/3;vm.set(vi,r);pos.push(P[vi*3],P[vi*3+1],P[vi*3+2]);nor.push(Nrm[vi*3],Nrm[vi*3+1],Nrm[vi*3+2])}return r}
 function tri(a,b,c){var A=V(a),B=V(b),C=V(c);if(sign>0)idx.push(A,B,C);else idx.push(A,C,B);
  if(dbl){var n0=pos.length/3;for(var q=0;q<3;q++){var s=[A,B,C][q];pos.push(pos[s*3],pos[s*3+1],pos[s*3+2]);nor.push(-nor[s*3],-nor[s*3+1],-nor[s*3+2])}
   if(sign>0)idx.push(n0,n0+2,n0+1);else idx.push(n0,n0+1,n0+2)}}
 for(var q2=0;q2<quads.length;q2++){var a=quads[q2][0],b=quads[q2][1],c=quads[q2][2],d=quads[q2][3];tri(a,b,c);tri(b,d,c)}
 if(caps)for(var ci=0;ci<caps.length;ci++){var cp=caps[ci],base=pos.length/3,ring=cp.ring,sx=0,sy=0;
  for(var k=0;k<ring.length;k++){pos.push(ring[k][0],ring[k][1],cp.z);nor.push(0,0,cp.nz);sx+=ring[k][0];sy+=ring[k][1]}
  pos.push(sx/ring.length,sy/ring.length,cp.z);nor.push(0,0,cp.nz);var cc=base+ring.length,ar=0;
  for(var k2=0;k2<ring.length;k2++){var p=ring[k2],p2=ring[(k2+1)%ring.length];ar+=p[0]*p2[1]-p2[0]*p[1]}
  var ccw=(ar>0)===(cp.nz>0);
  for(var k3=0;k3<ring.length;k3++){var a2=base+k3,b2=base+(k3+1)%ring.length;if(ccw)idx.push(cc,a2,b2);else idx.push(cc,b2,a2)}}
 var g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setIndex(idx);return g}
/* pusatkan geometri pada mesh (modul kerusakan & rig pintu memakai posisi mesh) */
function cenX(g,x){if(!g)return null;g.computeBoundingBox();var b=g.boundingBox,cy=(b.min.y+b.max.y)/2,cz=(b.min.z+b.max.z)/2;g.translate(-x,-cy,-cz);g.computeBoundingSphere();g.computeBoundingBox();return{g:g,x:x,y:cy,z:cz}}
function cen(g){if(!g)return null;g.computeBoundingBox();var b=g.boundingBox,cx=(b.min.x+b.max.x)/2,cy=(b.min.y+b.max.y)/2,cz=(b.min.z+b.max.z)/2;g.translate(-cx,-cy,-cz);g.computeBoundingSphere();g.computeBoundingBox();return{g:g,x:cx,y:cy,z:cz}}

/* ======================================================================== */
function build(M,id,H){
 var F=M.feat||{};if(F.f1||F.exposed||F.bed)return null;
 var pr=M.prof,zf0=pr[0],yf=pr[1],zw=pr[2],yw=pr[3],zr1=pr[4],yr=pr[5],zr2=pr[6],zb=pr[7],yb=pr[8],zt0=pr[9],yt=pr[10],W=M.W,r=M.r,wb=M.wb,open=!!F.open;
 if(!pr.every(Number.isFinite)||!Number.isFinite(W)||!Number.isFinite(r)||!wb||!(zf0>zw+.4&&zw>zb+.6&&zb>zt0+.15&&yr>Math.max(yw,yb)&&W>1.4))return null;
 var key=id+'|'+pr.join(',')+'|'+W+'|'+r+'|'+wb.join(',')+'|'+(open?1:0);if(cache[key])return cache[key];
 var zf=zf0+.04,zt=zt0-.04,y0=.28,crown=id==='suv'?.05:.04,Ra=r+.075,Lw=Ra+.22,a0=W/2-.03,wz=[wb[0],wb[1]],
  bPil=(M.fpp&&M.fpp.cabin&&Number.isFinite(M.fpp.cabin.bPillar))?M.fpp.cabin.bPillar:(zw+zb)/2;
 /* --- garis dek tengah (kap -> sabuk kabin -> bagasi), diperhalus --- */
 var dz0=zt-.25,dz1=zf+.25,ds=.02,dn=Math.round((dz1-dz0)/ds)+1,raw=new Float32Array(dn);
 for(var i=0;i<dn;i++){var z=dz0+i*ds,y;
  if(z>=zw)y=yf+(yw-yf)*cl((zf0-z)/(zf0-zw),-.05,1.2);else if(z>=zb)y=yb+(yw-yb)*(z-zb)/(zw-zb);else y=yb+(yt-yb)*cl((zb-z)/(zb-zt0),0,1.2);raw[i]=y}
 var dk=blur(raw,6,3);
 var deck=function(z){var u=cl((z-dz0)/ds,0,dn-1),i0=Math.floor(u),i1=Math.min(dn-1,i0+1);return lerp(dk[i0],dk[i1],u-i0)};
 var arch=function(z){var y=0;for(var k=0;k<2;k++){var d=Math.abs(z-wz[k]);if(d<Ra)y=Math.max(y,r+Math.sqrt(Ra*Ra-d*d))}return y};
 var fend=function(z){var y=0;for(var k=0;k<2;k++){var d=Math.abs(z-wz[k]);if(d<Lw)y=Math.max(y,r+.07+(Ra+.04)*Math.sqrt(1-(d/Lw)*(d/Lw)))}return y};
 var fwin=function(z){var w=0;for(var k=0;k<2;k++){var d=Math.abs(z-wz[k])/Lw;if(d<1){var c=Math.cos(d*Math.PI/2);w=Math.max(w,c*c)}}return w};
 var A=function(z){var a=a0+.035*fwin(z);if(z>zw)a*=1-.045*Math.pow((z-zw)/(zf-zw),2);else if(z<zb)a*=1-.07*Math.pow((zb-z)/(zb-zt),2);return a};
 var ysh=function(z){return smax(deck(z)-crown,fend(z),.05)};
 var yl=function(z){return Math.max(y0+.05,arch(z))};
 var rcN=Math.min(.42,a0*.42),rcT=Math.min(.38,a0*.4),ryE=.09;
 /* --- cincin lambung pada stasiun z --- */
 var HH=11,MM=2*HH-2;
 function hullRing(z){var a=A(z),yc=deck(z)-(z>zw?.025:0),ys=ysh(z),yL=yl(z),yM=(Math.max(yL,y0+.1)+ys)/2;
  var C=[[0,y0],[a*.5,y0],[a*.84,y0+(yL-y0)*.35],[a*.975,yL+.015],[a*1.0+.012,yM],[a*.985,ys-.09],[a*.91,ys-.012],[a*.6,lerp(ys,yc,.62)],[0,yc]];
  var d,rc,xs=1,hs=1;if(z>zw){d=zf-z;rc=rcN}else if(z<zb){d=z-zt;rc=rcT}else d=1e9;
  if(d<rc){var k=rc-Math.max(0,d);xs=(a-rc+Math.sqrt(Math.max(0,rc*rc-k*k)))/a}
  if(d<ryE){var h=yc-y0,k2=ryE-Math.max(0,d),cut=ryE-Math.sqrt(Math.max(0,ryE*ryE-k2*k2));hs=Math.max(.2,1-2*cut/h)}
  if(xs!==1||hs!==1){var mid=(y0+yc)/2;for(var i=0;i<C.length;i++){C[i]=[C[i][0]*xs,mid+(C[i][1]-mid)*hs]}}
  return ringOf(half(C,HH))}
 /* --- daftar stasiun --- */
 var Zs=[],anch=[zf,zt,zw,zb],ad=function(z){for(var i=0;i<anch.length;i++)if(Math.abs(z-anch[i])<.02)return false;return true};
 for(var k=0;k<=13;k++){var z1=zw+(zf-zw)*Math.sin(k/13*Math.PI/2);if(ad(z1))Zs.push(z1)}
 for(var k3=0;k3<=10;k3++){var z2=zb+(zt-zb)*Math.sin(k3/10*Math.PI/2);if(ad(z2))Zs.push(z2)}
 for(var k4=0;k4<=8;k4++){var z3=zb+(zw-zb)*k4/8;if(ad(z3))Zs.push(z3)}
 for(var w=0;w<2;w++)for(var u=-5;u<=5;u++){var z4=wz[w]+Ra*u/5*1.02;if(z4<zf-.05&&z4>zt+.05&&ad(z4))Zs.push(z4)}
 Zs.push(zf,zt,zw,zb);Zs.sort(function(a,b){return b-a});
 var Z=[Zs[0]];for(var i2=1;i2<Zs.length;i2++)if(Z[Z.length-1]-Zs[i2]>.012)Z.push(Zs[i2]);
 var iW=Z.indexOf(zw),iB=Z.indexOf(zb);if(iW<0||iB<0)return null;
 var R=Z.map(hullRing),G=ringGrid(Z,R),sg=windSign(G,Math.max(0,iW+1));
 /* normal halus dari loft penuh (tanpa tutup) supaya sambungan depan/tengah/belakang mulus */
 var gI=[],N=Z.length;for(var i3=0;i3<N-1;i3++)for(var j=0;j<MM;j++){var a=i3*MM+j,b=i3*MM+(j+1)%MM,c=(i3+1)*MM+j,d=(i3+1)*MM+(j+1)%MM;gI.push(a,b,c,b,d,c)}
 var tg=new T.BufferGeometry();tg.setAttribute('position',new T.BufferAttribute(G.P,3));tg.setIndex(gI);tg.computeVertexNormals();var Nrm=tg.attributes.normal.array;
 if(sg<0)for(var q0=0;q0<Nrm.length;q0++)Nrm[q0]=-Nrm[q0];   // normal menghadap keluar
 var quadsRange=function(i0,i1,j0,j1){var Q=[];for(var i=i0;i<i1;i++)for(var j=j0;j<j1;j++){var jn=(j+1)%MM;Q.push([i*MM+j,i*MM+jn,(i+1)*MM+j,(i+1)*MM+jn])}return Q};
 var front=cen(pickGeo(G,Nrm,quadsRange(0,iW,0,MM),sg,false,[{ring:R[0],z:Z[0],nz:1},{ring:R[iW],z:Z[iW],nz:-1}]));
 var rear=cen(pickGeo(G,Nrm,quadsRange(iB,N-1,0,MM),sg,false,[{ring:R[iB],z:Z[iB],nz:1},{ring:R[N-1],z:Z[N-1],nz:-1}]));
 var jA=Math.round(1.7*(HH-1)/8),jB=Math.round(6.3*(HH-1)/8),midR=cenX(pickGeo(G,Nrm,quadsRange(iW,iB,jA,jB),sg,true),W/2-.06),midL=cenX(pickGeo(G,Nrm,quadsRange(iW,iB,MM-jB,MM-jA),sg,true),-(W/2-.06));
 /* --- kap mesin: panel tipis melengkung di atas lambung --- */
 var hz0=zw+.03,hz1=zf-.3,hl=[],hn=16;
 for(var i4=0;i4<=hn;i4++){var zz=hz0+(hz1-hz0)*i4/hn,f=Math.min(1,sm(0,.12,i4/hn*(hz1-hz0))*sm(0,.1,(hz1-zz)/1)),aa=A(zz)*.8,yy=deck(zz),cw=.035,th=.045,
   hh=[];var C=[[0,yy-th],[aa*.5,yy-th+.002],[aa*.95,yy-th+.012],[aa,yy-.012],[aa*.7,yy+cw*.2],[0,yy+cw*.55]];
  // penampang tertutup tipis: busur atas kiri-kanan lalu sisi bawah
  var top=half([[0,yy+cw],[aa*.45,yy+cw*.85],[aa*.9,yy+cw*.25],[aa,yy-.02]],5),ring=[];
  for(var s=0;s<top.length;s++)ring.push([top[s][0],top[s][1]]);for(var s2=top.length-2;s2>=1;s2--)ring.push([-top[s2][0],top[s2][1]]);
  var bot=[];for(var s3=0;s3<ring.length;s3++){}
  hl.push({z:zz,ring:ring,aa:aa,yy:yy,f:f})}
 var hoodG=null;
 {var K=hl[0].ring.length,Zh=[],Rh=[];
  for(var i5=0;i5<hl.length;i5++){var e=hl[i5],t=i5/(hl.length-1),ez=Math.min(sm(0,.25,t),sm(0,.35,1-t));
   var rr=[];for(var s4=0;s4<K;s4++){var p=e.ring[s4];rr.push([p[0],p[1]])}
   // sisi bawah: cermin dengan ketebalan .05, ujung depan/belakang menyempit supaya tepi membulat
   var out=[];for(var s5=0;s5<K;s5++)out.push([rr[s5][0]*(.88+.12*ez),rr[s5][1]]);
   var inn=[];for(var s6=K-1;s6>=0;s6--)inn.push([rr[s6][0]*(.84+.12*ez),rr[s6][1]-.085*(.35+.65*ez)]);
   var full=out.concat(inn);Zh.push(e.z);Rh.push(full)}
  var GH=ringGrid(Zh,Rh),sH=windSign(GH,Math.floor(Zh.length/2)-1),hI=[],MH=Rh[0].length;
  for(var i6=0;i6<Zh.length-1;i6++)for(var j6=0;j6<MH;j6++){var a6=i6*MH+j6,b6=i6*MH+(j6+1)%MH,c6=(i6+1)*MH+j6,d6=(i6+1)*MH+(j6+1)%MH;hI.push(a6,b6,c6,b6,d6,c6)}
  var hg=new T.BufferGeometry();hg.setAttribute('position',new T.BufferAttribute(GH.P,3));hg.setIndex(hI);hg.computeVertexNormals();
  if(sH<0){var nh=hg.attributes.normal.array;for(var q1=0;q1<nh.length;q1++)nh[q1]=-nh[q1]}
  var hn2=hg.attributes.normal.array,hpos=GH.P,hv=new Map(),pp=[],nn=[],ii=[],ci0=function(vi){var rr=hv.get(vi);if(rr===undefined){rr=pp.length/3;hv.set(vi,rr);pp.push(hpos[vi*3],hpos[vi*3+1],hpos[vi*3+2]);nn.push(hn2[vi*3],hn2[vi*3+1],hn2[vi*3+2])}return rr};
  var capIdx=[];for(var q2=0;q2<hI.length;q2+=3){var A2=ci0(hI[q2]),B2=ci0(hI[q2+1]),C2=ci0(hI[q2+2]);if(sH>0)ii.push(A2,B2,C2);else ii.push(A2,C2,B2)}
  var hg2=new T.BufferGeometry();hg2.setAttribute('position',new T.Float32BufferAttribute(pp,3));hg2.setAttribute('normal',new T.Float32BufferAttribute(nn,3));hg2.setIndex(ii);
  // tutup ujung kap (depan & belakang)
  var capH=function(ring,z,nz){var base=pp.length/3,sx=0,sy=0;for(var k=0;k<ring.length;k++){pp.push(ring[k][0],ring[k][1],z);nn.push(0,0,nz);sx+=ring[k][0];sy+=ring[k][1]}pp.push(sx/ring.length,sy/ring.length,z);nn.push(0,0,nz);var cc=base+ring.length,ar=0;
   for(var k2=0;k2<ring.length;k2++){var p=ring[k2],p2=ring[(k2+1)%ring.length];ar+=p[0]*p2[1]-p2[0]*p[1]}var ccw=(ar>0)===(nz>0);
   for(var k3=0;k3<ring.length;k3++){var a2=base+k3,b2=base+(k3+1)%ring.length;if(ccw)ii.push(cc,a2,b2);else ii.push(cc,b2,a2)}};
  capH(Rh[0],Zh[0],1);capH(Rh[Rh.length-1],Zh[Zh.length-1],-1);
  hg2.setAttribute('position',new T.Float32BufferAttribute(pp,3));hg2.setAttribute('normal',new T.Float32BufferAttribute(nn,3));hg2.setIndex(ii);
  hoodG=cen(hg2)}
 /* ===== rumah kaca ===== */
 var gA=zw+.06,gE=zb-.06,belt=function(z){return deck(z)-.035};
 var kz=[],gn=open?8:18,gEnd=open?zr1:gE;for(var g1=0;g1<=gn;g1++)kz.push(gA+(gEnd-gA)*g1/gn);
 [zr1,zr2,bPil].forEach(function(z){if(z<gA&&z>gEnd)kz.push(z)});kz.sort(function(a,b){return b-a});
 var GZ=[kz[0]];for(var g2=1;g2<kz.length;g2++)if(GZ[GZ.length-1]-kz[g2]>.01)GZ.push(kz[g2]);
 var ts=.02,tn=Math.round((gA-gE)/ts)+1,tr=new Float32Array(tn);
 for(var g3=0;g3<tn;g3++){var zq=gA-g3*ts,yy2;
  if(zq>=zr1)yy2=lerp(belt(gA),yr,cl((gA-zq)/(gA-zr1),0,1));else if(zq>=zr2)yy2=yr+.022*Math.sin(Math.PI*(zq-zr2)/(zr1-zr2));else yy2=lerp(yr,belt(gE),cl((zr2-zq)/(zr2-gE),0,1));tr[g3]=yy2}
 var trs=blur(tr,5,2);
 var topF=function(z){var u=cl((gA-z)/ts,0,tn-1),i0=Math.floor(u),i1=Math.min(tn-1,i0+1);return lerp(trs[i0],trs[i1],u-i0)};
 var HG=11,MG=2*HG-2,gJs0=Math.round(1.5*(HG-1)/7),gJs1=Math.round(5*(HG-1)/7),gJt=Math.round(4.5*(HG-1)/7);
 function gSec(z){var b=belt(z),t=Math.max(b,topF(z)),h=t-b,a=A(z),ab=a*.87,tum=.15*sm(0,.5,h)+.02*sm(0,.1,h),at=ab-tum,cw=.03*sm(0,.4,h);
  return{b:b,t:t,h:h,ab:ab,at:at,cw:cw,
   C:[[0,b],[ab*.5,b],[ab,b],[ab-tum*.5,b+h*.45],[at,t-.07*Math.min(1,h/.2)],[at*.84,t-.012*Math.min(1,h/.2)],[at*.45,t+cw*.7],[0,t+cw]]}}
 var Gs=GZ.map(gSec),GR=Gs.map(function(s){return ringOf(half(s.C,HG))}),GG=ringGrid(GZ,GR),sgg=windSign(GG,Math.max(0,Math.floor(GZ.length/2)-1));
 var gi=[];for(var g4=0;g4<GZ.length-1;g4++)for(var j2=0;j2<MG;j2++){var a3=g4*MG+j2,b3=g4*MG+(j2+1)%MG,c3=(g4+1)*MG+j2,d3=(g4+1)*MG+(j2+1)%MG;gi.push(a3,b3,c3,b3,d3,c3)}
 var gt=new T.BufferGeometry();gt.setAttribute('position',new T.BufferAttribute(GG.P,3));gt.setIndex(gi);gt.computeVertexNormals();var GN=gt.attributes.normal.array;if(sgg<0)for(var q3=0;q3<GN.length;q3++)GN[q3]=-GN[q3];
 var gq=function(j0,j1){return quadsRangeG(0,GZ.length-1,j0,j1)};
 function quadsRangeG(i0,i1,j0,j1){var Q=[];for(var i=i0;i<i1;i++)for(var j=j0;j<j1;j++){var jn=(j+1)%MG;Q.push([i*MG+j,i*MG+jn,(i+1)*MG+j,(i+1)*MG+jn])}return Q}
 var glassTop=cen(pickGeo(GG,GN,quadsRangeG(0,GZ.length-1,gJt,MG-gJt),sgg,false));
 var sideR=cenX(pickGeo(GG,GN,quadsRangeG(0,GZ.length-1,gJs0,gJs1),sgg,false),W/2-.05),sideL=cenX(pickGeo(GG,GN,quadsRangeG(0,GZ.length-1,MG-gJs1,MG-gJs0),sgg,false),-(W/2-.05));
 /* atap: panel tebal tipis di atas busur atas kaca (z zr1..zr2) */
 var roofG=null;
 if(!open){var rz=[],rn=12,rA=zr1+.05,rB=zr2-.05;for(var p1=0;p1<=rn;p1++)rz.push(rA+(rB-rA)*p1/rn);
  var RR=rz.map(function(z,i){var s=gSec(z),h=ringOf(half(s.C,HG)),arc=[];for(var k=gJt;k<=HG-1;k++)arc.push(h[k]);
   var fr=Math.min(sm(0,.2,i/rn*(rA-rB)*-1),sm(0,.2,(rn-i)/rn*(rA-rB)*-1)),f=Math.max(.05,Math.min(1,Math.sqrt(Math.min(fr*1.0,1)))),outer=[],inner=[];
   var rr2=[];for(var k2=0;k2<arc.length;k2++)rr2.push(arc[k2]);for(var k3=arc.length-2;k3>=0;k3--)rr2.push([-arc[k3][0],arc[k3][1]]);// kanan->kiri melewati atas
   var cx0=0,cy0=s.t;
   var o=rr2.map(function(p){return[p[0]*.992*f,cy0+(p[1]-cy0)*f+.014*f]}),n2=rr2.map(function(p){return[p[0]*.965*f,cy0+(p[1]-cy0)*f-.04*f]}).reverse();
   return o.concat(n2)});
  var GRf=ringGrid(rz,RR),sr=windSign(GRf,Math.floor(rz.length/2)-1),MR2=RR[0].length,ri=[];
  for(var i7=0;i7<rz.length-1;i7++)for(var j7=0;j7<MR2;j7++){var a7=i7*MR2+j7,b7=i7*MR2+(j7+1)%MR2,c7=(i7+1)*MR2+j7,d7=(i7+1)*MR2+(j7+1)%MR2;ri.push(a7,b7,c7,b7,d7,c7)}
  var rgt=new T.BufferGeometry();rgt.setAttribute('position',new T.BufferAttribute(GRf.P,3));rgt.setIndex(ri);rgt.computeVertexNormals();var RN=rgt.attributes.normal.array;if(sr<0)for(var q4=0;q4<RN.length;q4++)RN[q4]=-RN[q4];
  var rq=[];for(var i8=0;i8<rz.length-1;i8++)for(var j8=0;j8<MR2;j8++){var jn8=(j8+1)%MR2;rq.push([i8*MR2+j8,i8*MR2+jn8,(i8+1)*MR2+j8,(i8+1)*MR2+jn8])}
  roofG=cen(pickGeo(GRf,RN,rq,sr,false,[{ring:RR[0],z:rz[0],nz:1},{ring:RR[RR.length-1],z:rz[rz.length-1],nz:-1}]))}
 /* ===== bingkai: pilar A/B/C + rel atap (tabung ramping) ===== */
 var body=new Merge(),mir=new Merge(),dark=new Merge(),chrome=new Merge(),lamp=new Merge(),tail=new Merge(),rev=new Merge(),sigP=new Merge(),sigN=new Merge();
 var sideXat=function(z,y){var h=half(hullCtrlHalf(z),HH);for(var i=1;i<h.length;i++){if(h[i][1]>=y&&h[i-1][1]<y&&h[i][0]>h[i-1][0]*.2)return lerp(h[i-1][0],h[i][0],(y-h[i-1][1])/(h[i][1]-h[i-1][1]+1e-9))}return A(z)};
 function hullCtrlHalf(z){var a=A(z),yc=deck(z)-(z>zw?.025:0),ys=ysh(z),yL=yl(z),yM=(Math.max(yL,y0+.1)+ys)/2,C=[[0,y0],[a*.5,y0],[a*.84,y0+(yL-y0)*.35],[a*.975,yL+.015],[a*1.0+.012,yM],[a*.985,ys-.09],[a*.91,ys-.012],[a*.6,lerp(ys,yc,.62)],[0,yc]];
  var d,rc,xs=1,hs=1;if(z>zw){d=zf-z;rc=rcN}else if(z<zb){d=z-zt;rc=rcT}else d=1e9;
  if(d<rc){var k=rc-Math.max(0,d);xs=(a-rc+Math.sqrt(Math.max(0,rc*rc-k*k)))/a}
  if(d<ryE){var h=yc-y0,k2=ryE-Math.max(0,d),cut=ryE-Math.sqrt(Math.max(0,ryE*ryE-k2*k2));hs=Math.max(.2,1-2*cut/h)}
  if(xs!==1||hs!==1){var mid=(y0+yc)/2;for(var i=0;i<C.length;i++)C[i]=[C[i][0]*xs,mid+(C[i][1]-mid)*hs]}return C}
 var cornerOf=function(s){return[s.at+.012,s.t-.045]};
 for(var sd=-1;sd<=1;sd+=2){
  var path=[],beltP=[];
  for(var q5=0;q5<GZ.length;q5++){var s5=Gs[q5],cc=cornerOf(s5);path.push([sd*cc[0],cc[1],GZ[q5]]);beltP.push([sd*(s5.ab+.012),s5.b+.004,GZ[q5]])}
  body.add(tube(path,function(i,n){var z=GZ[i];return z>zr1?.034:z<zr2?.05:.024},6));
  if(open){var s6=Gs[Gs.length-1],c6=cornerOf(s6);/* bingkai atas kaca depan dibuat di bawah */}
  chrome.add(tube(beltP.filter(function(p,i){return GZ[i]<zw-.02&&GZ[i]>zb+.02}),function(){return .011},5));
  if(!open){var zB=bPil,sB=gSec(zB),cB=cornerOf(sB);body.add(tube([[sd*(sB.ab+.01),sB.b+.01,zB],[sd*cB[0],cB[1],zB]],function(){return .031},6))}
 }
 if(open){var sE=gSec(GZ[GZ.length-1]),cE=cornerOf(sE);body.add(tube([[-cE[0],cE[1],GZ[GZ.length-1]],[0,cE[1]+.02,GZ[GZ.length-1]],[cE[0],cE[1],GZ[GZ.length-1]]],function(){return .03},6))}
 /* ===== detail permukaan: garis pintu, gagang, lis, bumper, rok samping ===== */
 var doorZ=[.37,-.82],yBot=y0+.12;
 for(var sd2=-1;sd2<=1;sd2+=2){
  doorZ.forEach(function(z){var ys2=ysh(z)-.03,yb2=Math.max(yl(z)+.04,y0+.14),pts=[];for(var k=0;k<=6;k++){var y=lerp(yb2,ys2,k/6);pts.push([sd2*(sideXat(z,y)+.003),y,z])}dark.add(tube(pts,function(){return .0065},3))});
  var hy=ysh(-.62)-.12;[.12,-.92].forEach(function(z){var x=sideXat(z,hy)+.012;chrome.add(bxg(),xf(sd2*x,hy,z,0,0,0,.022,.03,.2))});
  // bumper: tabung mengelilingi sudut depan & belakang
  [[zf,1,rcN],[zt,-1,rcT]].forEach(function(e){var pts=[],zE=e[0],dir=e[1],rc=e[2],yy=y0+.36*(deck(zE-dir*.25)-y0);
   for(var k=0;k<=10;k++){var z=zE-dir*(rc*2.4*(1-k/10));pts.push([sd2*(sideXat(z,yy)+.012),yy,z])}dark.add(tube(pts,function(i,n){return .052},5))});
  // rok samping di antara roda
  var zs0=wz[1]+Ra+.05,zs1=wz[0]-Ra-.05,sk=[];for(var k5=0;k5<=8;k5++){var z=lerp(zs0,zs1,k5/8);sk.push([sd2*(sideXat(z,y0+.11)+.008),y0+.11,z])}dark.add(tube(sk,function(){return .035},5));
  // spion: tangkai dari bodi + rumah cermin
  var sm0=gSec(zw-.04),mz=zw-.12,mx=sideXat(zw-.08,sm0.b+.04);
  mir.add(tube([[sd2*(mx-.03),sm0.b+.035,zw-.05],[sd2*(mx+.08),sm0.b+.09,mz]],function(){return .022},4));
  mir.add(sph(),xf(sd2*(mx+.11),sm0.b+.11,mz,0,sd2*.25,0,.05,.065,.095));
  // sein samping
  (sd2>0?sigP:sigN).add(sph(),xf(sd2*(sideXat(wb[0]+.55,yl(wb[0]+.55)+.28)+.0),yl(wb[0]+.55)+.28,wb[0]+.55,0,0,0,.012,.03,.085));
 }
 /* ===== depan: grille, intake, lampu ===== */
 var fh=Math.max(.3,a0-rcN),yFc=(y0+deck(zf-.1)-.025)/2,fhH=(deck(zf-.1)-.025-y0)*.5;
 var gw=Math.min(W*.44,fh*2*.78);
 var rb=H.rbox;
 dark.add(rb(gw,.12,.06,.025),xf(0,yFc+fhH*.28,zf-.012,0,0,0));
 for(var k6=0;k6<3;k6++)chrome.add(bxg(),xf(0,yFc+fhH*.28-.04+k6*.04,zf+.004,0,0,0,gw-.02,.012,.02));
 chrome.add(bxg(),xf(0,yFc+fhH*.28+.075,zf+.0,0,0,0,.1,.055,.025));
 dark.add(bxg(),xf(0,y0+.15,zf-.01,0,0,0,gw*1.18,.075,.05));
 var lampAt=function(zE,dir,fhH2,rc,y,sxm,sym,szm,yawK){var out=[];for(var sd3=-1;sd3<=1;sd3+=2){var xo=fhH2+.1,k=Math.sqrt(Math.max(0,rc*rc-(xo-fhH2)*(xo-fhH2))),zc=zE-dir*(rc-k),yaw=Math.atan2(xo-fhH2,k)*dir;out.push({sd:sd3,x:sd3*xo,y:y,z:zc-dir*.012,yaw:sd3*yaw*yawK})}return out};
 lampAt(zf,1,fh,rcN,deck(zf-.2)-.16,0,0,0,1).forEach(function(l){lamp.add(sph(),xf(l.x,l.y,l.z,0,l.yaw,0,.17,.06,.065));dark.add(sph(),xf(l.x,l.y,l.z-.012,0,l.yaw,0,.19,.075,.07));
  var t=Math.abs(l.x)>0?1:0;chrome.add(sph(),xf(l.x,l.y-.095,l.z-.01,0,l.yaw,0,.1,.018,.035));
  (l.sd>0?sigP:sigN).add(sph(),xf(l.x*1.06,y0+.2,l.z-.02,0,l.yaw,0,.065,.028,.04))});
 var fhT=Math.max(.3,a0*.99-rcT);
 lampAt(zt,-1,fhT,rcT,deck(zt+.2)-.1,0,0,0,1).forEach(function(l){
  if(id==='sport'||id==='super'){tail.add(sph(),xf(l.x*.78,l.y,l.z+.01,0,l.yaw,0,.26,.05,.05))}
  else tail.add(sph(),xf(l.x,l.y,l.z+.012,0,l.yaw,0,.14,.07,.05));
  dark.add(sph(),xf(l.x,l.y,l.z+.026,0,l.yaw,0,.16,.085,.05));
  rev.add(sph(),xf(l.x*.8,y0+.2,l.z+.01,0,l.yaw,0,.05,.028,.03))});
 if(id==='sport'||id==='super')tail.add(bxg(),xf(0,deck(zt+.2)-.1,zt+.006,0,0,0,fhT*1.2,.035,.03));
 var plate=new Merge();plate.add(bxg(),xf(0,(deck(zt+.2)+y0)/2+.02,zt-.004,0,0,0,.5,.13,.025));
 dark.add(bxg(),xf(0,(deck(zt+.2)+y0)/2+.02,zt+.003,0,0,0,.54,.16,.02));
 dark.add(bxg(),xf(0,y0+.12,zt+.0,0,0,0,gw*.9,.07,.05));
 /* liner roda (gelap) di balik lengkung fender */
 /* garis strip balap (sport/super): mengikuti kap, atap, bagasi */
 var stripe=null;
 if(id==='sport'||id==='super'){var sm2=new Merge(),sw=.15,pts=[],stz=[];
  var strip=function(z0,z1,fy,n,off){var Pp=[];for(var k=0;k<=n;k++){var z=lerp(z0,z1,k/n),y=fy(z)+off;Pp.push([z,y])}
   for(var k2=0;k2<n;k2++){var a=Pp[k2],b=Pp[k2+1],g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([-sw,a[1],a[0],sw,a[1],a[0],-sw,b[1],b[0],sw,b[1],b[0]],3));g.setIndex([0,2,1,1,2,3]);g.computeVertexNormals();
    var nn=g.attributes.normal.array;for(var q=0;q<12;q+=3){nn[q]=0;nn[q+1]=1;nn[q+2]=0}sm2.add(g)}};
  strip(zf-.32,zw+.04,function(z){return deck(z)+.035*.55},16,.004);
  if(!open)strip(zr1+.02,zr2-.02,function(z){return topF(z)+.03*.7+.016},12,.004);
  strip(zb-.04,zt+.28,function(z){return deck(z)+.012},10,.004);
  stripe=sm2.geo()}
 var out={front:front,rear:rear,midR:midR,midL:midL,hood:hoodG,glassTop:glassTop,sideR:sideR,sideL:sideL,roof:roofG,
  pil:body.geo(),mir:mir.geo(),dark:dark.geo(),chrome:chrome.geo(),lamp:lamp.geo(),tail:tail.geo(),rev:rev.geo(),plate:plate.geo(),sigP:sigP.geo(),sigN:sigN.geo(),stripe:stripe,
  hoodY:0,Ra:Ra,faceHalf:fh,
  info:{stations:Z.length,hullVerts:Z.length*MM,glassStations:GZ.length}};
 cache[key]=out;return out}
var cache={};

/* statistik untuk verifikasi: jumlah vertex & segitiga seluruh geometri hasil */
function count(o){var v=0,t=0;for(var k in o){var g=o[k]&&(o[k].g||o[k]);if(g&&g.attributes&&g.attributes.position){v+=g.attributes.position.count;t+=(g.index?g.index.count:g.attributes.position.count)/3}}return{verts:v,tris:t}}
window.MT_BODY={get on(){return on},enable:function(v){on=!!v;try{if(on)localStorage.removeItem('myTownBody');else localStorage.setItem('myTownBody','0')}catch(e){}},
 build:function(M,id,H){if(!on)return null;try{return build(M,id,H||{})}catch(err){try{console.warn('[MT_BODY]',id,err)}catch(x){}return null}},
 _build:build,count:count,clear:function(){for(var k in cache)delete cache[k]}};
})();
