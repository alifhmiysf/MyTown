/* MyTown — KLINIK KECANTIKAN (Three.js r128): custom badan, wajah, rambut, warna kulit & mata di toko Beauty & Kosmetik MyTown Mall.
   Dimuat SETELAH mytown-fashion.js dan mytown-shop.js, SEBELUM script game.
   Cara kerja: semua perubahan hanya berupa skala/posisi pivot rig human() + beberapa mesh tambahan (rambut, tonjolan dada berwarna pakaian),
   jadi pakaian dari mytown-fashion ikut menyesuaikan dan tidak ada geometri baru yang berat. Data tersimpan di wardrobeState.beauty
   (ikut tersimpan bersama baju) dan dikirim ke pemain lain lewat string outfit (kunci "bt").
   Selama di studio karakter memakai pakaian dasar (tank top + celana pendek olahraga); badan tidak ditampilkan telanjang.
   Konsol: MT_BEAUTY.open() · MT_BEAUTY.state() */
(function(){'use strict';
if(window.MT_BEAUTY)return;
const B=window.MT_BEAUTY={},clamp=(v,a,b)=>v<a?a:v>b?b:v,TH=()=>window.THREE;
const PRICE=1500000;
/* [kunci, label, grup, min, max] — nilai bulat -100..100 (dada 0..100); 0 = bentuk bawaan */
const SL=[
 ['ht','Tinggi badan','body',-100,100],['wg','Berat badan (kurus – gemuk)','body',-100,100],['mu','Otot','body',0,100],['wd','Lebar badan','body',-100,100],['dp','Tebal badan (depan-belakang)','body',-100,100],
 ['sh','Lebar bahu','body',-100,100],['ch','Ukuran dada','body',0,100],['hp','Jarak pinggul','body',-100,100],['bt','Bokong','body',0,100],['ar','Ukuran lengan','body',-100,100],['lg','Ketebalan kaki','body',-100,100],['nk','Panjang leher','body',-100,100],
 ['hs','Ukuran kepala','face',-100,100],['fw','Lebar wajah','face',-100,100],['fh','Tinggi wajah','face',-100,100],['fd','Kedalaman wajah','face',-100,100],
 ['jw','Lebar rahang','face',-100,100],['cn','Dagu (pendek – panjang)','face',-100,100],['ck','Pipi (tirus – berisi)','face',-100,100],
 ['ey','Ukuran mata','face',-100,100],['ep','Jarak antar mata','face',-100,100],['eh','Posisi mata (naik/turun)','face',-100,100],['ns','Ukuran hidung','face',-100,100],['er','Ukuran telinga','face',-100,100]];
/* tipe badan siap pakai (titik awal; slider tetap bisa diubah) */
const PRESET=[['Ramping',{wg:-45,ht:10,ar:-20,lg:-20}],['Atletis',{mu:65,sh:30,wg:-10,ar:20,lg:15}],['Berisi',{wg:55,ar:15,lg:25,ck:30}],['Berotot',{mu:100,sh:50,wg:15,ar:30,lg:25,nk:-30}],['Jam pasir',{ch:60,hp:35,bt:60,wg:8,sh:-15}],['Pir',{hp:55,bt:45,wg:25,sh:-30,lg:35}],['Tinggi kurus',{ht:70,wg:-55,lg:-20,nk:30}],['Mungil',{ht:-65,wg:-15,hs:10}]];
const KEYS=SL.map(s=>s[0]),RNG={};for(const s of SL)RNG[s[0]]=[s[3],s[4]];
const HSTY=[['0','Bawaan'],['pendek','Pendek rapi'],['bob','Bob'],['panjang','Panjang'],['poni','Bob + poni'],['cepak','Cepak'],['kuda','Kuncir kuda'],['cepol','Cepol'],['kepang','Kuncir dua'],['jabrik','Jabrik'],['mohawk','Mohawk'],['afro','Afro'],['ikal','Ikal'],['undercut','Undercut']];
const HCOL=['#0d0d10','#1b1310','#3b2417','#6b4226','#a9732f','#d8b45a','#e8d9a8','#8a1f2a','#c2503a','#c76d9e','#6a4aa8','#2f6fb3','#2e8b6f','#b9bcc4','#f2f2f2'];
const SKIN=['#f5d6bd','#f2c6a0','#e0ac84','#c68e65','#a86f4c','#8a5a3c','#6b4429','#4b2e1c'];
const ICOL=['#5a3a22','#3b2a1e','#3d6b4f','#2f6fb3','#6a7f8f','#7a5aa8','#b5651d','#111111'];
const hex=s=>{if(typeof s!=='string')return'';const m=/^#?([0-9a-f]{6})$/i.exec(s.trim());return m?'#'+m[1].toLowerCase():''};

/* ---------- data ---------- */
B.clean=function(c){const o={v:{},hs:'0',hc:'',sk:'',ec:''};if(!c||typeof c!=='object')return o;
 if(c.v&&typeof c.v==='object')for(const k of KEYS){const n=Math.round(+c.v[k]);if(n&&isFinite(n))o.v[k]=clamp(n,RNG[k][0],RNG[k][1])}
 if(typeof c.hs==='string'&&HSTY.some(h=>h[0]===c.hs))o.hs=c.hs;o.hc=hex(c.hc);o.sk=hex(c.sk);o.ec=hex(c.ec);return o};
B.isDefault=c=>{c=B.clean(c);return!Object.keys(c.v).length&&c.hs==='0'&&!c.hc&&!c.sk&&!c.ec};
B.net=function(c){c=B.clean(c);if(B.isDefault(c))return null;const o={};if(Object.keys(c.v).length)o.v=c.v;if(c.hs!=='0')o.hs=c.hs;if(c.hc)o.hc=c.hc;if(c.sk)o.sk=c.sk;if(c.ec)o.ec=c.ec;return o};
const same=(a,b)=>JSON.stringify(B.net(a))===JSON.stringify(B.net(b));

/* ---------- geometri rambut (koordinat lokal kepala), dibuat sekali lalu dipakai bersama ----------
   Rambut = kulit kepala berbentuk elips yang mengikuti tengkorak (garis rambut melengkung: dahi, pelipis, tengkuk)
   + helai-helai runcing yang jatuh mengikuti gravitasi. Warna per-vertex (akar gelap -> ujung terang, tiap helai sedikit berbeda)
   memberi kesan serat rambut; warna pilihan pemain dikalikan di atasnya. */
const HC=new Map(),TAU=Math.PI*2,SKL={rx:.115,ry:.1288,rz:.1226,cz:-.0018};
const sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=seed=>{let s=seed>>>0;return()=>{s=(s+0x6D2B79F5)>>>0;let t=Math.imul(s^s>>>15,1|s);t=(t+Math.imul(t^t>>>7,61|t))^t;return((t^t>>>14)>>>0)/4294967296}};
const sp=(a,th,t)=>{const s=Math.sin(th);return[(SKL.rx+t)*s*Math.sin(a),(SKL.ry+t)*Math.cos(th),SKL.cz+(SKL.rz+t)*s*Math.cos(a)]};
function mx(x,y,z,sx,sy,sz,q){const t=TH();return new t.Matrix4().compose(new t.Vector3(x,y,z),q||new t.Quaternion(),new t.Vector3(sx==null?1:sx,sy==null?1:sy,sz==null?1:sz))}
function Bld(){this.P=[];this.N=[];this.C=[]}
Bld.prototype.add=function(g0,m,sh){const g=g0.index?g0.toNonIndexed():g0.clone();if(m)g.applyMatrix4(m);if(!g.attributes.normal)g.computeVertexNormals();
 const p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color?g.attributes.color.array:null;
 for(let i=0;i<p.length;i+=3){this.P.push(p[i],p[i+1],p[i+2]);this.N.push(n[i],n[i+1],n[i+2]);
  const s=c?c[i]:typeof sh==='function'?sh(p[i],p[i+1],p[i+2]):sh==null?1:sh;this.C.push(s,s,s)}g.dispose()};
Bld.prototype.geo=function(){const t=TH(),g=new t.BufferGeometry();g.setAttribute('position',new t.Float32BufferAttribute(this.P,3));
 g.setAttribute('normal',new t.Float32BufferAttribute(this.N,3));g.setAttribute('color',new t.Float32BufferAttribute(this.C,3));g.computeBoundingSphere();return g};
const STREAK=(x,y,z)=>{const a=Math.atan2(x,z-SKL.cz);return(.8+.2*sm(-.05,.13,y))*(.84+.16*(.5+.5*Math.sin(a*19+y*33+Math.sin(y*71+a*7)*1.3)))};
/* garis rambut: f = depan (dahi), s = samping (pelipis), k = belakang (tengkuk); nilai = sudut kutub dari puncak kepala */
const HL=(f,s,k)=>a=>{const c=Math.cos(a);return c>=0?s+(f-s)*c:s+(k-s)*-c};
const TF=(t0,t1)=>(a,th)=>t1+(t0-t1)*(1-sm(0,1.25,th));
function scalp(b,o){const t=TH(),na=o.na||48,nr=o.nr||14,P=[],I=[];
 P.push(...sp(0,0,o.tf(0,0)));
 for(let r=1;r<=nr;r++)for(let i=0;i<na;i++){const a=i/na*TAU,th=o.hl(a)*r/nr;P.push(...sp(a,th,o.tf(a,th)))}
 for(let i=0;i<na;i++)I.push(0,1+i,1+(i+1)%na);
 for(let r=1;r<nr;r++)for(let i=0;i<na;i++){const a=1+(r-1)*na+i,c=1+(r-1)*na+(i+1)%na,d=1+r*na+i,e=1+r*na+(i+1)%na;I.push(a,d,c,c,d,e)}
 const g=new t.BufferGeometry();g.setAttribute('position',new t.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 {const n=g.attributes.normal,p=g.attributes.position;let d=0;for(let i=0;i<p.count;i+=5)d+=n.getX(i)*p.getX(i)+n.getY(i)*p.getY(i)+n.getZ(i)*(p.getZ(i)-SKL.cz);
  if(d<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const k=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=k}g.computeVertexNormals()}}
 b.add(g,null,o.sh||STREAK);g.dispose()}
/* helai: tabung runcing mengikuti kurva; r0 pangkal -> r1 ujung, s0 -> s1 = kecerahan akar -> ujung */
function strand(b,pts,r0,r1,s0,s1,seg,rad){const t=TH();seg=seg||Math.max(6,pts.length*2);rad=rad||5;
 const c=new t.CatmullRomCurve3(pts.map(p=>p.isVector3?p:new t.Vector3(p[0],p[1],p[2]))),g=new t.TubeGeometry(c,seg,1,rad,false),p=g.attributes.position,cl=new Float32Array(p.count*3);
 for(let i=0;i<=seg;i++){const cc=c.getPointAt(i/seg),u=i/seg,f=r0+(r1-r0)*Math.pow(u,.8),sh=s0+(s1-s0)*u;
  for(let j=0;j<=rad;j++){const k=i*(rad+1)+j;p.setXYZ(k,cc.x+(p.getX(k)-cc.x)*f,cc.y+(p.getY(k)-cc.y)*f,cc.z+(p.getZ(k)-cc.z)*f);cl[k*3]=cl[k*3+1]=cl[k*3+2]=sh}}
 g.setAttribute('color',new t.BufferAttribute(cl,3));b.add(g);g.dispose()}
/* jalur helai: menyusuri kepala (th0->th1) lalu jatuh; wave = gelombang/ikal, tuck = merapat ke leher, curl = ujung melengkung ke dalam */
function hpath(a,o){const pts=[],n=3;for(let i=0;i<=n;i++){const th=o.th0+(o.th1-o.th0)*i/n;pts.push(sp(a,th,o.t0+(o.t1-o.t0)*i/n))}
 const e=pts[n],m=o.m||5,tx=Math.cos(a),tz=-Math.sin(a),rx=Math.sin(a),rz=Math.cos(a);
 for(let i=1;i<=m;i++){const u=i/m,w=o.wave?Math.sin(u*(o.fq||6)+(o.ph||0)+a*(o.pa||0))*o.wave*u:0,cv=(o.curl||0)*u*u;
  pts.push([e[0]*(1-(o.tuck||0)*u)+tx*w-rx*cv,e[1]-o.len*u,e[2]-(o.back||0)*u+tz*w-rz*cv])}
 return pts}
function hang(b,a,o){strand(b,hpath(a,o),o.r0||.017,o.r1||.005,o.s0==null?.7:o.s0,o.s1==null?1:o.s1,o.seg||10,o.rad||4)}
/* lembaran rambut (menutup celah antar helai): grid dari banyak jalur berdampingan */
function curtain(b,a0,a1,na,o,lenf){const t=TH(),J=12,P=[],I=[];
 for(let i=0;i<na;i++){const a=a0+(a1-a0)*i/(na-1),pts=hpath(a,Object.assign({},o,{len:lenf(a,i)})),c=new t.CatmullRomCurve3(pts.map(p=>new t.Vector3(p[0],p[1],p[2])));
  for(let j=0;j<=J;j++){const p=c.getPointAt(j/J);P.push(p.x,p.y,p.z)}}
 for(let i=0;i<na-1;i++)for(let j=0;j<J;j++){const A=i*(J+1)+j,Bq=A+1,C=(i+1)*(J+1)+j,D=C+1;I.push(A,Bq,C,Bq,D,C)}
 const g=new t.BufferGeometry();g.setAttribute('position',new t.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 {const n=g.attributes.normal,p=g.attributes.position;let d=0;for(let i=0;i<p.count;i+=3)d+=n.getX(i)*p.getX(i)+n.getZ(i)*(p.getZ(i)-SKL.cz);
  if(d<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const k=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=k}g.computeVertexNormals()}}
 b.add(g,null,(x,y,z)=>(.66+.2*sm(-.3,.05,y))*(.84+.16*(.5+.5*Math.sin(Math.atan2(x,z)*26+y*20))));g.dispose()}
/* kepang: rantai elips berselang-seling di sepanjang kurva */
function braid(b,pts,rr,s0){const t=TH(),c=new t.CatmullRomCurve3(pts.map(p=>new t.Vector3(p[0],p[1],p[2]))),N=11,up=new t.Vector3(0,1,0),sph=new t.SphereGeometry(1,8,6);
 strand(b,pts,rr*.8,rr*.5,s0*.8,s0*.8,10,6);
 for(let i=0;i<=N;i++){const u=i/N,p=c.getPointAt(u),tg=c.getTangentAt(u),q=new t.Quaternion().setFromUnitVectors(up,tg),sd=i%2?1:-1,r=rr*(1-.4*u),
   off=new t.Vector3(1,0,0).applyQuaternion(q).multiplyScalar(sd*r*.42);
  b.add(sph,mx(p.x+off.x,p.y+off.y,p.z+off.z,r*.95,r*.95*1.35,r*.8,q),sd>0?s0:s0*1.18)}
 const e=c.getPointAt(1);b.add(sph,mx(e.x,e.y-rr*.2,e.z,rr*.75,rr*.6,rr*.75),.28);sph.dispose()}
/* gumpalan rambut (afro): bola berumbai di sekeliling kepala, tepinya menutup ke tengkorak */
function puff(b,o){const t=TH(),na=o.na||72,nr=o.nr||18,tk=3,P=[],I=[],C=o.c;
 const rho=(a,th)=>o.r+.008*Math.sin(a*13+th*7)*Math.sin(th*11+a*5)+.006*Math.sin(a*21-th*6),ball=(a,th)=>{const r=rho(a,th),s=Math.sin(th);return[C[0]+r*1.02*s*Math.sin(a),C[1]+r*Math.cos(th),C[2]+r*s*Math.cos(a)]};
 P.push(...ball(0,0));
 for(let r=1;r<=nr;r++)for(let i=0;i<na;i++){const a=i/na*TAU;P.push(...ball(a,o.hl(a)*r/nr))}
 for(let k=1;k<=tk;k++)for(let i=0;i<na;i++){const a=i/na*TAU,e=ball(a,o.hl(a)),thk=Math.acos(clamp(e[1]/SKL.ry,-1,1)),q=sp(a,Math.max(thk,.2),.003),s=sm(0,1,k/tk);P.push(e[0]+(q[0]-e[0])*s,e[1]+(q[1]-e[1])*s,e[2]+(q[2]-e[2])*s)}
 for(let i=0;i<na;i++)I.push(0,1+i,1+(i+1)%na);
 for(let r=1;r<nr+tk;r++)for(let i=0;i<na;i++){const a=1+(r-1)*na+i,c=1+(r-1)*na+(i+1)%na,d=1+r*na+i,e=1+r*na+(i+1)%na;I.push(a,d,c,c,d,e)}
 const g=new t.BufferGeometry();g.setAttribute('position',new t.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();
 {const n=g.attributes.normal,p=g.attributes.position;let d=0;for(let i=0;i<p.count;i+=5)d+=n.getX(i)*(p.getX(i)-C[0])+n.getY(i)*(p.getY(i)-C[1])+n.getZ(i)*(p.getZ(i)-C[2]);
  if(d<0){const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const k=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=k}g.computeVertexNormals()}}
 b.add(g,null,(x,y,z)=>(.62+.38*sm(-.06,.2,y))*(.8+.2*(.5+.5*Math.sin(x*190+y*160+Math.sin(z*210)*2)*Math.sin(z*170+y*210))));g.dispose()}
function hairGeo(id,bt){let g=HC.get(id);if(g)return g;if(id==='0')return bt&&bt.hairO[0]?bt.hairO[0].geometry:null;
 const t=TH(),b=new Bld(),R=rnd(id.split('').reduce((s,ch)=>s*31+ch.charCodeAt(0),17)),up=new t.Vector3(0,1,0),
  tip=(p,d,len,bend,r0,s0,s1)=>{const v=new t.Vector3(p[0],p[1],p[2]),dd=new t.Vector3(d[0],d[1],d[2]).normalize(),m=v.clone().addScaledVector(dd,len*.55).add(new t.Vector3(0,bend*.5,0)),e=v.clone().addScaledVector(dd,len).add(new t.Vector3(0,bend,0));
   strand(b,[v.clone().addScaledVector(dd,-.012),v,m,e],r0,.0015,s0,s1,6,5)},
  sweep=(n,a0,a1,tfn)=>{for(let i=0;i<n;i++){const u=n>1?i/(n-1):.5,a=a0+(a1-a0)*u,j=(R()-.5)*.05;tfn(a+j,i)}},
  bobLike=(len,o)=>{o=o||{};const n=o.n||30,aa=o.a0||.95,base={th0:1.1,th1:1.52,t0:.015,t1:.022,tuck:o.tuck||.05,back:o.back||0,curl:o.curl||.02,wave:o.wave||0,fq:o.fq,pa:o.pa,ph:0};
   curtain(b,aa,TAU-aa,34,base,(a,i)=>len*(1-.1*Math.abs(Math.cos(a)))-(i%2)*(o.alt||.008)-R()*.01);
   for(let i=0;i<n;i++){const u=i/(n-1),a=aa+(TAU-2*aa)*u,sd=Math.abs(Math.cos(a));
    hang(b,a,Object.assign({},base,{th0:.75+R()*.2,t0:.016,t1:.0245+.006*(1-sd),len:len*(1-.1*sd)-(i%2)*(o.alt||.008)-R()*.014,ph:(i%3)*.35,r0:.013,r1:.0045,s0:.66+R()*.12,s1:.9+R()*.12,m:5}))}
   /* helai pembingkai wajah */
   for(const s of[-1,1])for(let k=0;k<4;k++)hang(b,s*(.92+k*.14),Object.assign({},base,{th0:.45,t0:.014,t1:.0245,len:len*(.97-.06*k),ph:k*.4,r0:.013,r1:.0045,s0:.78,s1:.96}))},
  fringe=(n,y,spread)=>{for(let i=0;i<n;i++){const u=i/(n-1)*2-1,a=u*spread,th1=Math.acos(clamp(y/(SKL.ry+.012),-1,1))+(.04*Math.abs(u));
   strand(b,[sp(a*.2,.1,.017),sp(a*.55,.55,.02),sp(a*.9,th1-.3,.02),sp(a*1.08,th1,.015)],.014,.004,.82,.97,7,5)}},
  tailBase=[0,.1,-.12];
 switch(id){
  case'pendek':{scalp(b,{hl:HL(1.0,1.4,2.0),tf:TF(.017,.005)});
   sweep(10,-.65,.65,(a,i)=>{const s=a<0?-1:1;strand(b,[sp(a*.25,.1,.017),sp(a*.55,.5,.024),sp(a*.95,.82,.023),sp(a*1.3+s*.1,1.04,.016)],.013,.004,.8,.98,7,5)});
break}
  case'cepak':{scalp(b,{hl:HL(1.02,1.42,2.05),tf:TF(.005,.003),sh:(x,y,z)=>.58+.3*(.5+.5*Math.sin(x*310+y*270)*Math.sin(z*290+y*130))});break}
  case'bob':bobLike(.085,{});scalp(b,{hl:HL(1.0,1.45,2.0),tf:TF(.018,.011)});break;
  case'poni':bobLike(.085,{});scalp(b,{hl:HL(.95,1.45,2.0),tf:TF(.018,.011)});fringe(13,.064,.8);break;
  case'panjang':bobLike(.3,{n:30,tuck:.45,back:.03,curl:.03,wave:.012,fq:7,alt:.03,a0:.85});scalp(b,{hl:HL(1.0,1.45,2.0),tf:TF(.018,.011)});break;
  case'ikal':bobLike(.17,{n:32,tuck:.3,back:.015,curl:.03,wave:.016,fq:11,pa:.5,alt:.02,a0:.8});scalp(b,{hl:HL(1.0,1.45,2.0),tf:TF(.024,.013)});
   for(let i=0;i<10;i++){const a=(i/9*2-1)*.8;hang(b,a,{th0:.2,th1:.95,t0:.02,t1:.024,len:.03+R()*.02,tuck:0,wave:.01,fq:9,ph:i,r0:.016,r1:.006,s0:.85,s1:1,m:2})}break;
  case'kuda':{scalp(b,{hl:HL(.86,1.3,2.0),tf:TF(.012,.006)});
   for(let k=0;k<12;k++){const o=(k%6-2.5)*.009,zz=(Math.floor(k/6)-.5)*.014+(R()-.5)*.006;strand(b,[[o*.5,.09,-.1+zz*.3],[o,.098,-.15+zz*.5],[o*1.4,.07,-.2+zz],[o*1.8,.01,-.235+zz],[o*1.4,-.07,-.24+zz],[o,-.13+(k%2)*.01,-.222+zz],[o*.7,-.2+(k%3)*.008,-.2+zz]],.017,.005,.66+R()*.1,.95+R()*.1,12,5)}
   b.add(new t.TorusGeometry(.03,.0085,6,12),mx(0,.088,-.118,1,1,1,new t.Quaternion().setFromAxisAngle(new t.Vector3(1,0,0),Math.PI/2-.9)),.3);break}
  case'cepol':{scalp(b,{hl:HL(.88,1.3,2.0),tf:TF(.012,.006)});const sph=new t.SphereGeometry(1,14,10);
   b.add(sph,mx(0,.14,-.075,.056,.05,.056),.92);
   for(let k=0;k<4;k++)b.add(new t.TorusGeometry(.05,.0075,5,14),mx(0,.14+(k-1.5)*.017,-.075,1,1,1,new t.Quaternion().setFromAxisAngle(up,0).multiply(new t.Quaternion().setFromAxisAngle(new t.Vector3(1,0,0),Math.PI/2+(k%2?.25:-.25)))),.7+k*.08);
   b.add(new t.TorusGeometry(.036,.007,6,12),mx(0,.1,-.108,1,1,1,new t.Quaternion().setFromAxisAngle(new t.Vector3(1,0,0),Math.PI/2-.6)),.3);sph.dispose();break}
  case'kepang':{scalp(b,{hl:HL(.9,1.36,2.0),tf:TF(.012,.006),sh:(x,y,z)=>STREAK(x,y,z)*(Math.abs(x)<.0035&&z>-.03?.45:1)});
   for(const s of[-1,1])braid(b,[[s*.1,.045,-.065],[s*.133,-.01,-.05],[s*.146,-.085,-.04],[s*.144,-.145,-.03],[s*.14,-.205,-.02]],.026,.8);break}
  case'jabrik':{scalp(b,{hl:HL(1.0,1.4,1.95),tf:TF(.015,.006)});
   for(let i=0;i<30;i++){const a=R()*TAU,th=.08+R()*1.05,p=sp(a,th,.012),n=new t.Vector3(p[0]/SKL.rx,p[1]/SKL.ry,(p[2]-SKL.cz)/SKL.rz).normalize();
    n.y+=.75;n.x+=(R()-.5)*.4;n.z+=(R()-.5)*.4;tip(p,[n.x,n.y,n.z],.04+R()*.045,(R()-.2)*.012,.021,.76,1)}break}
  case'mohawk':{scalp(b,{hl:HL(1.02,1.42,2.05),tf:TF(.004,.003),sh:(x,y,z)=>.5+.25*(.5+.5*Math.sin(x*310+y*270)*Math.sin(z*290+y*130))});
   for(let r=0;r<4;r++)for(let i=0;i<21;i++){const u=i/20,ph=-1.0+u*2.8,hgt=(.058+.03*Math.sin(u*Math.PI))*(1-.14*Math.abs(r-1.5))*(.92+R()*.16),lx=(r-1.5)*.0105+(R()-.5)*.003,
     base=[lx,(SKL.ry+.004)*Math.cos(ph),SKL.cz-(SKL.rz+.004)*Math.sin(ph)],nx=[0,Math.cos(ph),-Math.sin(ph)];
    tip(base,[nx[0]-lx*5,nx[1]+.65,nx[2]-.22],hgt,-.002,.0145,.7+R()*.14,.98)}break}
  case'afro':puff(b,{c:[0,.035,-.02],r:.168,hl:HL(1.22,1.55,2.1)});break;
  case'undercut':{scalp(b,{hl:HL(1.0,1.42,2.05),tf:TF(.004,.003),sh:(x,y,z)=>.5+.25*(.5+.5*Math.sin(x*310+y*270)*Math.sin(z*290+y*130))});
   scalp(b,{hl:HL(1.0,1.2,1.4),tf:TF(.021,.006)});
   sweep(14,-.9,.9,(a,i)=>{strand(b,[sp(a*.35,.12,.024),sp(a*.55,.45,.031),sp(a*.8+(a<0?-.1:.1),.75,.027),sp(a*1.05,.99,.017)],.016,.004,.82,.99,7,5)});
   for(let i=0;i<10;i++){const a=Math.PI*(.7+i*.067);hang(b,a,{th0:.5,th1:1.35,t0:.024,t1:.011,len:.006,r0:.014,r1:.007,s0:.7,s1:.9,m:2})}break}
  default:return null}
 g=b.geo();HC.set(id,g);return g}
/* ---------- penerapan ke rig ---------- */
function capture(g,u){const hd=u.head,G=window.HG||(typeof HG!=='undefined'?HG:null),P=o=>o.position.clone(),S=o=>o.scale.clone(),eyes=(u.face&&u.face.eyes)||[];
 const bt={gs:g.scale.x,body:S(u.body),sL:[P(u.sL),S(u.sL)],sR:[P(u.sR),S(u.sR)],hL:[P(u.hL),S(u.hL)],hR:[P(u.hR),S(u.hR)],hd:S(hd),hdY:hd.position.y,
  shp:[u.shirtParts&&u.shirtParts[1],u.shirtParts&&u.shirtParts[2]].map(m=>m?[m,m.position.x,S(m)]:null),
  eyes:eyes.map(e=>[e,P(e),S(e),e.children[1]&&e.children[1].material]),nose:[],ears:[],hairO:[],caps:[],neck:null,headM:null,skin:hd.children[0]?hd.children[0].material:null,skinC:null};
 if(bt.skin&&bt.skin.color)bt.skinC=bt.skin.color.clone();
 if(G){for(const c of u.body.children)if(c.isMesh&&c.geometry===G.neck){bt.neck=[c,P(c),S(c)];break}
  for(const c of hd.children){if(!c.isMesh)continue;
   if(c.geometry===G.head||c.geometry===G.headF){if(!bt.headM)bt.headM=[c,c.geometry]}
   else if(c.geometry===G.ear){if(c.position.z>.105&&c.position.y<0&&Math.abs(c.position.x)<.02)bt.nose.push([c,P(c),S(c)]);else if(Math.abs(c.position.x)>.1)bt.ears.push([c,P(c),S(c)])}
   else if(c.geometry===G.cap&&Math.abs(c.position.y-.085)<.01&&Math.abs(c.position.z-.05)<.01)bt.caps.push(c)
   else if(c.geometry===G.hairLong||c.geometry===G.hairShort||c.geometry===G.hairBob)bt.hairO.push(c)}}
 /* rambut bawaan = mesh yang dibuat human() tepat setelah mesh kepala, di titik asal kepala; dikenali lewat posisi
    (bukan hanya geometri) karena modul pakaian bisa mengganti geometri/materialnya */
 {const c1=hd.children[1];if(c1&&c1.isMesh&&!bt.hairO.includes(c1)&&c1!==bt.headM?.[0]&&c1.position.lengthSq()<1e-8&&(!G||(c1.geometry!==G.ear&&c1.geometry!==G.mouth&&c1.geometry!==G.eye&&c1.geometry!==G.eyeS)))bt.hairO.push(c1)}
 return bt}
/* bentuk kepala per-karakter: rahang, dagu, pipi (sphere dasar dideformasi lalu normal dihaluskan; di-cache per karakter) */
function headShape(u,bt,jw,cn,ck){const t=TH();if(!bt.headM)return;const m=bt.headM[0],base=bt.headM[1];
 if(!jw&&!cn&&!ck){if(m.geometry!==base)m.geometry=base;return}
 const key=jw+'|'+cn+'|'+ck;if(u._btHG&&u._btHG.key===key){if(m.geometry!==u._btHG.geo)m.geometry=u._btHG.geo;return}
 const g=base.clone(),p=g.attributes.position,R=.115;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const ny=y/R;
  if(jw){const w=sm(.35,-.75,ny);x*=1+.24*jw*Math.pow(w,1.2);if(z>0)z*=1+.03*jw*w}
  if(cn){const w=sm(-.45,-1,ny);y-=.022*cn*w;if(z>0)z+=.012*cn*w;x*=1-.12*cn*w}
  if(ck){const w=Math.exp(-Math.pow((ny+.28)/.34,2))*sm(.25,-.1,ny);x*=1+.13*ck*w;if(z>0)z*=1+.045*ck*w}
  p.setXYZ(i,x,y,z)}
 const n=g.attributes.normal;g.computeVertexNormals();const mp=new Map(),k=i=>Math.round(p.getX(i)*1e4)+','+Math.round(p.getY(i)*1e4)+','+Math.round(p.getZ(i)*1e4);
 for(let i=0;i<p.count;i++){const q=k(i);let e=mp.get(q);if(!e)mp.set(q,e=[0,0,0]);e[0]+=n.getX(i);e[1]+=n.getY(i);e[2]+=n.getZ(i)}
 for(let i=0;i<p.count;i++){const e=mp.get(k(i)),l=Math.hypot(e[0],e[1],e[2])||1;n.setXYZ(i,e[0]/l,e[1]/l,e[2]/l)}
 if(u._btHG)u._btHG.geo.dispose();u._btHG={key,geo:g};m.geometry=g}
/* tonjolan berwarna pakaian/kulit: dada/otot dada, perut (berat badan), bokong */
function pads(u,c){const t=TH(),v=c.v,ch=(v.ch||0)/100,mu=(v.mu||0)/100,wg=Math.max(0,(v.wg||0)/100),bu=(v.bt||0)/100,F=u.gender==='f',pe=Math.max(ch,.7*mu);let P=u._btPad;
 if(pe<=0&&wg<.05&&bu<=0){if(P)P.grp.visible=false;return}
 if(!P){const geo=B._sph||(B._sph=new t.SphereGeometry(1,16,12)),grp=new t.Group(),sk=u._btBt&&u._btBt.skin,mk=(x,y,z)=>{const m=new t.Mesh(geo,sk);m.position.set(x,y,z);grp.add(m);return m};
  P=u._btPad={grp,pec:[mk(-.062,1.375,.085),mk(.062,1.375,.085)],belly:mk(0,1.2,.05),glute:[mk(-.062,.965,-.08),mk(.062,.965,-.08)]};u.body.add(grp)}
 const mats=u._mt&&u._mt.mats,top=(mats&&(mats.get('oa')||mats.get('ta')))||(u.shirtParts&&u.shirtParts[0]&&u.shirtParts[0].material),sk=u._btSkin||(u._btBt&&u._btBt.skin),pm=u.pantsParts&&u.pantsParts[6]&&u.pantsParts[6].material||sk;
 for(const m of P.pec){m.visible=pe>0;m.material=top||sk;m.scale.set(.055+.02*pe,.05+.025*pe,.045+.03*pe);m.position.y=ch>=.7*mu?1.375:1.4}
 const bl=P.belly,zf=F?.08:.115;bl.visible=wg>=.05;bl.material=top||sk;bl.position.set(0,1.2,zf-.034);bl.scale.set((F?.1:.15)*(.9+.15*wg),.085,.04+.055*wg);
 for(const m of P.glute){m.visible=bu>0;m.material=pm;m.scale.set(.062+.02*bu,.07+.015*bu,.05+.03*bu);m.position.z=-(F?.085:.07)}
 P.grp.visible=true}
function run(g,cfg){const u=g&&g.userData;if(!u||!u.body||!u.head||!u.sL||!u.hL)return;const t=TH(),c=B.clean(cfg);let bt=u._bt;if(!bt)bt=u._bt=capture(g,u);u._btBt=bt;
 const v=c.v,f=k=>(v[k]||0)/100,wg=f('wg'),mu=f('mu');
 g.scale.setScalar(bt.gs*(1+.1*f('ht')));
 /* torso saja yang melebar/menebal; kepala, lengan, dan kaki dikembalikan skalanya (ix, iz) supaya tidak ikut melar */
 const bx=1+.08*f('wd')+.19*wg+.06*mu,bz=1+.08*f('dp')+.21*wg+.05*mu,ix=1/bx,iz=1/bz;
 u.body.scale.set(bt.body.x*bx,bt.body.y,bt.body.z*bz);
 const nk=f('nk'),dy=.04*nk;
 if(bt.neck){const[m,p,s]=bt.neck,th=1+.22*wg+.12*mu;m.position.y=p.y+dy*.5;m.scale.set(s.x*th*ix,s.y*(1+dy/.135),s.z*th*iz)}
 u.head.position.y=bt.hdY+dy;
 const hs=1+.1*f('hs'),cheek=clamp(f('ck')+.5*wg,-1,1);
 u.head.scale.set(bt.hd.x*hs*(1+.08*f('fw')+.03*wg)*ix,bt.hd.y*hs*(1+.08*f('fh')),bt.hd.z*hs*(1+.08*f('fd'))*iz);
 headShape(u,bt,f('jw'),f('cn'),cheek);
 const sw=1+.18*f('sh')+.1*mu;u.sL.position.x=bt.sL[0].x*sw;u.sR.position.x=bt.sR[0].x*sw;
 for(const s of bt.shp)if(s){s[0].position.x=s[1]*sw;s[0].scale.copy(s[2]).multiplyScalar(1+.28*mu+.08*f('sh'))}
 const at=1+.12*f('ar')+.2*wg+.24*mu,al=1+.04*f('ar');
 for(const[o,b]of[[u.sL,bt.sL],[u.sR,bt.sR]])o.scale.set(b[1].x*at*ix,b[1].y*al,b[1].z*at*iz);
 const ls=1+.12*f('lg')+.2*wg+.08*mu,hw=1+.25*f('hp')+.22*wg;
 for(const[p,b]of[[u.hL,bt.hL],[u.hR,bt.hR]]){p.scale.set(b[1].x*ls*ix,b[1].y,b[1].z*ls*iz);p.position.x=b[0].x*hw*ix}
 const es=1+.25*f('ey'),ep=1+.3*f('ep');for(const[e,p,s]of bt.eyes){e.scale.copy(s).multiplyScalar(es);e.position.x=p.x*ep;e.position.y=p.y+.012*f('eh')}
 const ns=1+.5*f('ns');for(const[m,p,s]of bt.nose){m.scale.copy(s).multiplyScalar(ns);m.position.z=p.z+.006*f('ns')}
 const rs=1+.4*f('er');for(const[m,p,s]of bt.ears)m.scale.copy(s).multiplyScalar(rs);
 /* kulit: material milik karakter ini menggantikan semua material berwarna kulit asli (kepala, leher, lengan, tangan, kaki).
    Dikenali lewat warna asli, bukan hanya identitas material, karena modul pakaian bisa membuat salinan material kulit sendiri. */
 if(bt.skin){let M=u._btSkin;if(c.sk){if(!M)M=u._btSkin=new t.MeshLambertMaterial({color:c.sk});else M.color.set(c.sk)}
  const to=c.sk?M:bt.skin,sc=bt.skinC,near=k=>Math.abs(k.r-sc.r)<.03&&Math.abs(k.g-sc.g)<.03&&Math.abs(k.b-sc.b)<.03;
  if(c.sk||M)g.traverse(o=>{if(!o.isMesh||o===u._btH||bt.hairO.includes(o))return;const m=o.material;if(!m||Array.isArray(m)||m===to||!m.color)return;
   if(m===bt.skin||m===M||(sc&&m.isMeshLambertMaterial&&!m.transparent&&!m.vertexColors&&near(m.color)))o.material=to})}
 /* iris */
 let IM=u._btIris;if(c.ec){if(!IM)IM=u._btIris=new t.MeshLambertMaterial({color:c.ec});else IM.color.set(c.ec)}
 for(const e of bt.eyes)if(e[0].children[1]&&e[3])e[0].children[1].material=c.ec?IM:e[3];
 /* rambut */
 const use=c.hs!=='0'||!!c.hc,hat=!!u._btHat;let H=u._btH;
 if(!use||hat){if(H)H.visible=false;for(const o of bt.hairO)o.visible=!hat}
 else{const geo=hairGeo(c.hs,bt);
  if(!geo){if(H)H.visible=false;for(const o of bt.hairO)o.visible=true}
  else{if(!H){H=u._btH=new t.Mesh(geo,new t.MeshLambertMaterial({color:'#1b1310'}));H.castShadow=true;u.head.add(H)}
   const vc=!!geo.attributes.color;if(H.material.vertexColors!==vc){H.material.vertexColors=vc;H.material.needsUpdate=true}
   H.geometry=geo;H.material.color.set(c.hc||(bt.hairO[0]?bt.hairO[0].material.color:'#1b1310'));H.visible=true;for(const o of bt.hairO)o.visible=false}}
 /* topi kecil bawaan tampilan mantel (HG.cap) ikut disembunyikan saat memakai rambut custom */
 for(const k of bt.caps){if(use){if(k.visible){k.visible=false;k.userData._btHid=1}}else if(k.userData._btHid){k.visible=true;k.userData._btHid=0}}
 pads(u,c)}
B._hair=hairGeo;B.apply=function(g,cfg){try{run(g,cfg)}catch(e){try{console.warn('[beauty]',e)}catch(x){}}};

/* ---------- pasang ke F.dress / F.release: konfigurasi mengikuti karakter, selalu diterapkan setelah pakaian ---------- */
function wrap(){const F=window.MT_FASHION;if(!F||F.dress.__bt)return;const d0=F.dress,r0=F.release;
 const f=function(g,worn,o){d0.apply(this,arguments);
  try{const u=g&&g.userData;if(u&&u.body&&u.head&&u.sL){const bt=u._bt||(u._bt=capture(g,u));u._btHat=bt.hairO.some(h=>!h.visible);
   let cfg;if(o&&o.beauty!==undefined)cfg=o.beauty;
   else if((typeof pl!=='undefined'&&pl&&g===pl.g)||(o&&o.shadow===false&&!o.studio))cfg=(typeof wardrobeState!=='undefined'&&wardrobeState.beauty)||null;
   else cfg=u._btCfg;
   u._btCfg=cfg;run(g,cfg)}}catch(e){try{console.warn('[beauty]',e)}catch(x){}}};
 f.__bt=1;F.dress=f;
 F.release=function(g){try{const u=g&&g.userData;if(u){for(const k of['_btSkin','_btIris'])if(u[k]){u[k].dispose();u[k]=null}
   if(u._btHG){u._btHG.geo.dispose();u._btHG=null}
   if(u._btH){if(u._btH.parent)u._btH.parent.remove(u._btH);u._btH.material.dispose();u._btH=null}
   if(u._btPad){if(u._btPad.grp.parent)u._btPad.grp.parent.remove(u._btPad.grp);u._btPad=null}u._bt=null}}catch(e){}
  return r0.apply(this,arguments)}}
wrap();

/* ================= STUDIO (UI + pratinjau 3D) ================= */
const BASE={shirt:'top-tank',pants:'bot-sport'},BASEC={'top-tank':'#f4f4f2','bot-sport':'#f4f4f2'};
let root=null,el={},isOpen=false,tab='body',draft=B.clean(null),R=null,scene=null,cam=null,fig=null,figKey='',raf=0,yaw=.3,view='body',zoom=1,drag=null;
const rp=n=>'Rp '+n.toLocaleString('id-ID'),saved=()=>B.clean(typeof wardrobeState!=='undefined'?wardrobeState.beauty:null);
const changed=()=>!same(draft,saved());

function css(){const s=document.createElement('style');s.textContent=`
#mtBeauty{position:fixed;inset:0;z-index:1500;display:none;background:#0a1418ee;font-family:system-ui,sans-serif;color:#eaf6f6;pointer-events:auto}
#mtBeauty .wrap{display:flex;width:100%;height:100%}
#mtBeauty .pv{position:relative;flex:1 1 42%;min-width:240px;background:linear-gradient(#cfe3e6,#9fc0c4)}
#mtBeauty .pv canvas{width:100%;height:100%;display:block;cursor:grab;touch-action:none}
#mtBeauty .views{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:6px}
#mtBeauty .side{flex:1 1 58%;max-width:720px;display:flex;flex-direction:column;min-width:0;padding:12px 14px;gap:8px}
#mtBeauty .head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#mtBeauty h2{margin:0;font-size:19px;color:#7fe0d4;flex:1}
#mtBeauty .money{color:#7ee08a;font-weight:700}
#mtBeauty button{font:600 12px system-ui;color:#fff;background:#173238;border:1px solid #ffffff33;border-radius:8px;padding:7px 11px;cursor:pointer}
#mtBeauty button:hover{border-color:#7fe0d4}#mtBeauty button.on{background:#7fe0d4;color:#06201d}#mtBeauty button.buy{background:#1f8a63}#mtBeauty button:disabled{opacity:.45;cursor:default}
#mtBeauty .tabs{display:flex;gap:5px;flex-wrap:wrap}
#mtBeauty .body{flex:1;overflow-y:auto;overflow-x:hidden;padding-right:4px;display:flex;flex-direction:column;gap:6px}
#mtBeauty .sl{display:grid;grid-template-columns:150px 1fr 38px;gap:8px;align-items:center;font-size:12px}#mtBeauty .sl input{width:100%}#mtBeauty .sl b{text-align:right;color:#ffd36a;font-weight:600}
#mtBeauty .grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px}
#mtBeauty .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px}
#mtBeauty .sw{width:26px;height:26px;min-width:0;border-radius:50%;padding:0}#mtBeauty .sw.on{box-shadow:0 0 0 3px #7fe0d4}
#mtBeauty input[type=color]{width:40px;height:28px;border:0;background:none;padding:0;cursor:pointer}
#mtBeauty .foot{display:flex;gap:8px;align-items:center;flex-wrap:wrap;border-top:1px solid #ffffff22;padding-top:8px}#mtBeauty .foot .sp{flex:1;font-size:12px;color:#bfe6e1}
@media(max-width:720px){#mtBeauty .wrap{flex-direction:column}#mtBeauty .pv{flex:0 0 40%}#mtBeauty .sl{grid-template-columns:110px 1fr 34px}}`;document.head.appendChild(s)}
function build(){if(root)return;css();root=document.createElement('div');root.id='mtBeauty';root.setAttribute('role','dialog');
 root.innerHTML='<div class="wrap"><div class="pv"><canvas></canvas><div class="views"></div></div><div class="side"><div class="head"><h2>🏥 Klinik Kecantikan MyTown</h2><span class="money"></span><button data-a="x">Tutup (Esc)</button></div><div class="tabs"></div><div class="body"></div><div class="foot"><span class="sp"></span><button data-a="r">Reset</button><button data-a="c">Batal</button><button data-a="s" class="buy">Simpan</button></div></div></div>';
 document.body.appendChild(root);
 el={cv:root.querySelector('canvas'),money:root.querySelector('.money'),tabs:root.querySelector('.tabs'),body:root.querySelector('.body'),views:root.querySelector('.views'),sp:root.querySelector('.foot .sp'),save:root.querySelector('[data-a=s]')};
 root.querySelector('[data-a=x]').onclick=root.querySelector('[data-a=c]').onclick=()=>close();
 root.querySelector('[data-a=r]').onclick=()=>{draft=B.clean(null);refit();render()};
 el.save.onclick=save;
 for(const[k,n]of[['body','Seluruh badan'],['face','Wajah']]){const b=document.createElement('button');b.textContent=n;b.dataset.v=k;b.onclick=()=>{view=k;zoom=1;vbtn()};el.views.appendChild(b)}
 for(const[k,n]of[['body','🧍 Badan'],['face','🙂 Wajah'],['hair','💇 Rambut'],['color','🎨 Kulit & Mata']]){const b=document.createElement('button');b.textContent=n;b.dataset.t=k;b.onclick=()=>{tab=k;view=k==='face'||k==='hair'?'face':'body';zoom=1;vbtn();render()};el.tabs.appendChild(b)}
 el.cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:yaw};el.cv.setPointerCapture(e.pointerId)});
 el.cv.addEventListener('pointermove',e=>{if(drag)yaw=drag.y+(e.clientX-drag.x)*.012});
 el.cv.addEventListener('pointerup',()=>drag=null);el.cv.addEventListener('pointercancel',()=>drag=null);
 el.cv.addEventListener('wheel',e=>{e.preventDefault();zoom=clamp(zoom*(e.deltaY>0?1.08:.93),.6,1.5)},{passive:false});
 for(const t of['mousedown','mouseup','click','touchstart','wheel','contextmenu','keydown','keyup'])root.addEventListener(t,e=>{if(t==='keydown'&&e.key==='Escape')return;e.stopPropagation()},{passive:t!=='wheel'?true:false});
 document.addEventListener('keydown',e=>{if(isOpen&&e.key==='Escape'){e.preventDefault();e.stopPropagation();close()}},true)}
const vbtn=()=>{for(const b of el.views.children)b.classList.toggle('on',b.dataset.v===view);for(const b of el.tabs.children)b.classList.toggle('on',b.dataset.t===tab)};

/* ---------- ruang klinik: lantai ubin, dinding hijau-muda, ranjang tindakan, lampu operasi, monitor, tirai ---------- */
function studio(){const t=TH(),L=(c,o)=>new t.MeshLambertMaterial(Object.assign({color:c},o||{})),add=(geo,m,x,y,z,rx,ry,rz)=>{const o=new t.Mesh(geo,m);o.position.set(x,y,z);if(rx)o.rotation.x=rx;if(ry)o.rotation.y=ry;if(rz)o.rotation.z=rz;scene.add(o);return o};
 scene.background=new t.Color(0xcfe3e6);
 scene.add(new t.HemisphereLight(0xffffff,0x9fb8bc,.95));const d=new t.DirectionalLight(0xffffff,.6);d.position.set(1.5,4,3);scene.add(d);
 add(new t.CylinderGeometry(3.6,3.6,.04,40),L(0xe9f0f1),0,-.02,0);                                   // lantai
 add(new t.BoxGeometry(7.5,3.4,.1),L(0xb8dcd6),0,1.7,-2.6);                                          // dinding belakang
 add(new t.BoxGeometry(7.5,.08,.12),L(0x2f9a8a),0,1.0,-2.52);                                        // list dinding
 add(new t.BoxGeometry(.1,3.4,5),L(0xb8dcd6),-3.5,1.7,0);add(new t.BoxGeometry(.1,3.4,5),L(0xb8dcd6),3.5,1.7,0);
 add(new t.CylinderGeometry(.62,.7,.05,36),L(0xf4f6f7),0,.025,0);                                    // alas berdiri
 const tb=add(new t.BoxGeometry(.8,.12,2),L(0xdfe7ea),-2.1,.72,-.8);add(new t.BoxGeometry(.7,.06,.5),L(0x7fc8c0),-2.1,.8,-1.5);   // ranjang tindakan
 for(const[x,z]of[[-2.4,-1.6],[-1.8,-1.6],[-2.4,-.0],[-1.8,-.0]])add(new t.CylinderGeometry(.035,.035,.66,8),L(0xb7c2c7),x,.36,z);
 add(new t.CylinderGeometry(.03,.03,2.2,8),L(0xc9d3d7),1.9,1.7,-1.4);                                  // tiang lampu
 add(new t.CylinderGeometry(.02,.02,1.5,8),L(0xc9d3d7),1.2,2.7,-1.4,0,0,Math.PI/2);
 add(new t.CylinderGeometry(.55,.62,.12,28),L(0xf6f6f6),.5,2.62,-1.4);add(new t.CylinderGeometry(.44,.44,.04,28),L(0xfff6c9,{emissive:0xffe9a0,emissiveIntensity:.85}),.5,2.55,-1.4); // lampu operasi
 add(new t.BoxGeometry(.8,.55,.06),L(0x1a2a2e),2.5,1.35,-1.9);add(new t.BoxGeometry(.7,.45,.02),L(0x0d3b2e,{emissive:0x1fbf8a,emissiveIntensity:.55}),2.5,1.35,-1.86);   // monitor
 add(new t.BoxGeometry(.9,.05,.5),L(0xdbe5e8),2.5,.9,-1.7);add(new t.CylinderGeometry(.04,.04,.9,8),L(0xb7c2c7),2.5,.45,-1.7);
 add(new t.BoxGeometry(1.4,2.2,.05),L(0x8fc9d6,{transparent:true,opacity:.55}),-1.4,1.1,-2.2);        // tirai kaca
 add(new t.BoxGeometry(.5,.9,.4),L(0xe8eef0),3.0,.45,.6)}                                              // lemari
function initPrev(){if(R!==null)return;const t=TH();try{R=new t.WebGLRenderer({canvas:el.cv,antialias:true});R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5))}catch(e){R=false;console.warn('[klinik] pratinjau 3D tidak tersedia',e);return}
 scene=new t.Scene();cam=new t.PerspectiveCamera(32,1,.05,40);studio()}
function refit(){if(!R||!fig)return;MT_FASHION.dress(fig,BASE,{colors:BASEC,shadow:false,studio:true,beauty:draft})}
function mkFig(){if(!R)return;const key=(typeof myGender!=='undefined'?myGender:'m')+(typeof myShirt!=='undefined'?myShirt:'');
 if(fig&&figKey===key)return;if(fig){MT_FASHION.release(fig);scene.remove(fig)}
 fig=human(playerLook(myGender,myShirt));figKey=key;scene.add(fig);refit()}
function loop(){if(!isOpen)return;raf=requestAnimationFrame(loop);if(!R||!fig)return;
 const w=el.cv.clientWidth,h=el.cv.clientHeight;if(!w||!h)return;
 if(el.cv.width!==Math.round(w*R.getPixelRatio())||el.cv.height!==Math.round(h*R.getPixelRatio())){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 const V={body:[.9,.93,3.8],face:[1.66,1.68,1.05]}[view];
 cam.position.set(0,V[1],V[2]*zoom*Math.max(1,.62/cam.aspect));cam.lookAt(0,V[0],0);
 if(!drag)yaw+=.003;fig.rotation.y=yaw;R.render(scene,cam)}

/* ---------- panel ---------- */
function setV(k,n){n=clamp(Math.round(+n)||0,RNG[k][0],RNG[k][1]);if(n)draft.v[k]=n;else delete draft.v[k];if(fig)B.apply(fig,draft);foot()}
function swatches(label,list,cur,fn,custom){const r=document.createElement('div');r.className='row';r.append(label+' ');
 for(const c of list){const b=document.createElement('button');b.className='sw'+(c===cur?' on':'');b.style.background=c;b.title=c;b.onclick=()=>{fn(c);render()};r.appendChild(b)}
 if(custom){const i=document.createElement('input');i.type='color';i.value=cur||list[0];i.title='Warna bebas';i.oninput=()=>{fn(i.value);for(const b of r.querySelectorAll('.sw'))b.classList.remove('on')};r.appendChild(i)}
 const z=document.createElement('button');z.textContent='Bawaan';z.onclick=()=>{fn('');render()};r.appendChild(z);return r}
function foot(){const ch=changed();el.money.textContent='Uangmu: '+rp(typeof money!=='undefined'?money:0);
 el.sp.textContent=ch?'Biaya tindakan: '+rp(PRICE):'Belum ada perubahan';el.save.textContent=ch?'Simpan · '+rp(PRICE):'Simpan';el.save.disabled=!ch||(typeof money!=='undefined'&&money<PRICE)}
function render(){vbtn();el.body.replaceChildren();
 if(tab==='body'||tab==='face'){const info=document.createElement('div');info.className='row';info.textContent=tab==='body'?'Pilih tipe badan sebagai titik awal, lalu sesuaikan dengan slider (klik dua kali slider untuk mengembalikan ke 0).':'Geser slider untuk mengubah bentuk wajah. Putar karakter dengan menggeser gambar.';el.body.appendChild(info);
  if(tab==='body'){const pr=document.createElement('div');pr.className='row';pr.append('Tipe badan ');for(const[n,vals]of PRESET){const b=document.createElement('button');b.textContent=n;b.onclick=()=>{draft.v=B.clean({v:vals}).v;if(fig)B.apply(fig,draft);foot();render()};pr.appendChild(b)}el.body.appendChild(pr)}
  for(const[k,label,grp,mn,mx2]of SL){if(grp!==tab)continue;const r=document.createElement('div');r.className='sl';const l=document.createElement('span');l.textContent=label;const i=document.createElement('input');i.type='range';i.min=mn;i.max=mx2;i.step=1;i.value=draft.v[k]||0;const b=document.createElement('b');b.textContent=i.value;
   i.oninput=()=>{b.textContent=i.value;setV(k,i.value)};i.ondblclick=()=>{i.value=0;b.textContent=0;setV(k,0)};r.append(l,i,b);el.body.appendChild(r)}}
 else if(tab==='hair'){const g=document.createElement('div');g.className='grid';
  for(const[id,n]of HSTY){const b=document.createElement('button');b.textContent=n;if(draft.hs===id)b.className='on';b.onclick=()=>{draft.hs=id;if(fig)B.apply(fig,draft);foot();render()};g.appendChild(b)}el.body.appendChild(g);
  el.body.appendChild(swatches('Warna rambut',HCOL,draft.hc,c=>{draft.hc=hex(c);if(fig)B.apply(fig,draft);foot()},true))}
 else{el.body.appendChild(swatches('Warna kulit',SKIN,draft.sk,c=>{draft.sk=hex(c);if(fig)B.apply(fig,draft);foot()},true));
  el.body.appendChild(swatches('Warna mata',ICOL,draft.ec,c=>{draft.ec=hex(c);if(fig)B.apply(fig,draft);foot()},true))}
 foot()}
function save(){if(!changed())return;if(typeof money==='undefined'||money<PRICE){toast('💸 Uangmu tidak cukup untuk tindakan ini');beep(200,.2,'square');return}
 money-=PRICE;wardrobeState.beauty=B.clean(draft);saveWardrobe();try{applyWardrobe(wardrobeState.worn)}catch(e){}try{sendNow()}catch(e){}
 toast('✨ Penampilan barumu tersimpan');beep(880,.1);close()}

function open(){if(typeof pl==='undefined'||!pl||!pl.g)return;build();draft=saved();tab='body';view='body';zoom=1;yaw=.3;
 isOpen=true;shopOpen=true;{const t=document.getElementById('toast');if(t)t.style.zIndex=1600}clearKeys();try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}
 root.style.display='block';initPrev();mkFig();if(fig)refit();render();cancelAnimationFrame(raf);loop()}
function hide(){if(!isOpen)return;isOpen=false;cancelAnimationFrame(raf);root.style.display='none';
 try{if(fig&&scene){MT_FASHION.release(fig);scene.remove(fig);fig=null;figKey=''}}catch(e){console.warn('[klinik] bersihkan pratinjau',e)}}
function close(){hide();try{closeMenu()}catch(e){}}
B.open=open;B.hide=hide;B.isOpen=()=>isOpen;B.isBeautyStore=s=>!!s&&/beauty|kosmetik|kecantikan|klinik/i.test([s.label,s.name,s.id,s.title,s.tab].filter(Boolean).join(' '));
B.state=()=>({tersimpan:B.net(saved()),draft:B.net(draft),buka:isOpen,harga:PRICE});
})();
