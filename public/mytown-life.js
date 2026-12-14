/* MyTown — Kehidupan Kota: mobil, bus, penunggang kuda, pesepeda, dan warga NPC tambahan.
   Muat PALING AKHIR (setelah semua skrip lain). Tidak menambah motor/truk. Memakai senjata & pukulan yang sudah ada. */
(function(){'use strict';
function boot(){
if(!window.THREE||!window.P3||!P3.post||typeof peds==='undefined'||typeof tr==='undefined'){return setTimeout(boot,500)}
const TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const ROOT=new THREE.Group();ROOT.userData.keep=ROOT.userData.__noChunk=true;S.add(ROOT);
const VM=new THREE.MeshLambertMaterial({vertexColors:true});
const mk=(geo,parent,x,y,z)=>{const m=new THREE.Mesh(geo,VM);m.position.set(x||0,y||0,z||0);m.userData.keep=m.userData.__noChunk=true;(parent||ROOT).add(m);return m};
const grp=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);g.userData.keep=g.userData.__noChunk=true;p.add(g);return g};
/* ---------- geometri gabungan (1 mesh = 1 draw call) ---------- */
const U={b:new THREE.BoxGeometry(1,1,1),c:new THREE.CylinderGeometry(.5,.5,1,10),s:new THREE.SphereGeometry(.5,10,8),k:new THREE.ConeGeometry(.5,1,8),t:new THREE.TorusGeometry(.5,.06,6,18)};
for(const k in U)U[k]=U[k].toNonIndexed();
function G(fn){const P=[],N=[],C=[],o=new THREE.Object3D(),v=new THREE.Vector3(),n=new THREE.Matrix3(),c=new THREE.Color();
 const a=(t,col,x,y,z,w,h,d,rx,ry,rz)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx||0,ry||0,rz||0);o.updateMatrix();n.getNormalMatrix(o.matrix);c.set(col);const p=U[t].attributes.position,q=U[t].attributes.normal;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrix);P.push(v.x,v.y,v.z);v.fromBufferAttribute(q,i).applyMatrix3(n).normalize();N.push(v.x,v.y,v.z);C.push(c.r,c.g,c.b)}};
 // batang dari titik ke titik
 a.rod=(col,x0,y0,z0,x1,y1,z1,t)=>{const d=new THREE.Vector3(x1-x0,y1-y0,z1-z0),L=d.length();o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());const e=o.rotation;a('c',col,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,t,L,t,e.x,e.y,e.z)};
 fn(a);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeBoundingSphere();return g}
const GC={};const geo=(k,fn)=>GC[k]||(GC[k]=G(fn));
const PAINT=['#d8342c','#1f6fd0','#f2f2ee','#1c1e22','#c0c4ca','#f0b81c','#2a8a5a','#e86a1c','#7a3ac0','#18a0b0','#8a1c2c','#e890a8'];
const SKIN=['#f2c6a0','#e0ac84','#c68e65','#a86f4c','#8a5a3c'],HAIR=['#1b1310','#2b1a12','#4a2c1a','#7a4a2a','#c9a227','#0d0d0d','#8a8a8a'];
const SHIRT=['#e8e4da','#d8342c','#1f6fd0','#2a8a5a','#f0b81c','#7a3ac0','#e86a1c','#2b2d31','#e890a8','#18a0b0','#8a9a5a','#f8f8f8'],PANTS=['#2b3b5e','#33353a','#6a5a40','#1c1c20','#4a6a8a','#7a2a3a','#c8b890'];
/* ---------- kendaraan ---------- */
const wheelGeo=r=>geo('w'+r,a=>{a('c','#17181a',0,0,0,r*2,.26,r*2,0,0,Math.PI/2);a('c','#c8ccd2',0,0,0,r*1.15,.28,r*1.15,0,0,Math.PI/2);for(let i=0;i<3;i++)a('b','#55585e',0,0,0,.3,r*1.05,.06,i*1.047)});
// [nama, panjang, lebar, tinggi bodi, kabin: panjang, tinggi, geser z]
const CARS=[['hatch',3.6,1.8,.62,2.1,.68,-.45],['sedan',4.5,1.95,.62,2.2,.62,-.3],['suv',4.6,2.1,.82,2.9,.8,-.5],['sport',4.4,2.0,.46,1.6,.46,-.35],['city',3.0,1.65,.68,2.0,.74,-.2],['mpv',4.6,2.0,.7,3.3,.82,-.4],['klasik',4.3,1.85,.66,1.8,.7,-.25]];
function carGeo(t,col){const [nm,L,W,H,cL,cH,cz]=CARS[t];return geo('car'+t+col,a=>{const y=.42+H/2,top=.42+H;
 a('b',col,0,y,0,W,H,L*.86);for(const s of[-1,1]){a('c',col,0,y,s*L*.43,H,W,H,0,0,Math.PI/2);a('b','#23252a',0,.5,s*(L*.5-.02),W*.94,.24,.22)}
 a('b','#1d2c3c',0,top+cH/2,cz,W*.86,cH,cL);a('b',col,0,top+cH+.04,cz,W*.82,.1,cL*(nm==='sport'?.55:.82));
 a('b','#1d2c3c',0,top+cH*.45,cz+cL/2+.14,W*.82,.06,cH*1.25,.9);a('b','#1d2c3c',0,top+cH*.45,cz-cL/2-.08,W*.82,.06,cH*1.1,-1.05);
 for(const s of[-1,1]){for(const q of[-.5,0,.5])a('b',col,s*W*.432,top+cH/2,cz+q*cL,.06,cH,.11);a('b','#111216',s*(W/2+.1),top+.14,cz+cL/2+.15,.24,.14,.1);
  a('b','#fff6c8',s*W*.33,y+.06,L*.5+.04,.34,.17,.08);a('b','#d81c14',s*W*.33,y+.08,-L*.5-.04,.34,.16,.08);for(const z of[-1,1])a('c','#1a1b1e',s*(W/2-.02),.42,z*L*.31,.94,.05,.94,0,0,Math.PI/2);a('b','#c8ccd2',s*(W/2+.01),top-.14,cz,.03,.05,.3)}
 a('b','#111216',0,y-.02,L*.5+.04,W*.34,.2,.05);a('b','#f4f4f0',0,.55,-L*.5-.15,.5,.17,.03);
 if(nm==='suv'||nm==='mpv')for(const s of[-1,1])a('b','#2a2c30',s*W*.3,top+cH+.16,cz,.08,.08,cL*.7);
 if(nm==='sport'){a('b',col,0,top+.3,-L*.45,W*.9,.06,.35);for(const s of[-.6,.6])a('b','#23252a',s,top+.15,-L*.45,.08,.3,.12)}})}
function busGeo(col){return geo('bus'+col,a=>{a('b',col,0,1.25,0,2.6,1.5,10);a('b','#efe6d0',0,2.05,0,2.62,.16,10.02);a('b','#1d2c3c',0,2.65,0,2.5,1.05,9.8);a('b',col,0,3.3,0,2.62,.32,10);a('b','#efe6d0',0,3.52,0,2.3,.16,9.4);
 for(let z=-4.8;z<=4.9;z+=1.37)for(const s of[-1.27,1.27])a('b',col,s,2.65,z,.08,1.1,.14);
 a('b','#111216',0,3.3,5.02,1.8,.24,.04);a('b','#ffc83a',0,3.3,5.05,1.2,.09,.02);for(const s of[-.95,.95]){a('b','#fff6c8',s,.9,5.02,.36,.2,.06);a('b','#d81c14',s,.9,-5.02,.36,.2,.06);a('b','#111216',s*1.55,2.6,4.7,.14,.4,.1)}
 for(const z of[3.9,-.4]){a('b','#2a3440',1.31,1.75,z,.04,2.2,1.1);a('b','#c8ccd2',1.34,1.75,z,.02,2.2,.05)}a('b','#23252a',0,.55,0,2.62,.22,10.05)})}
function vehicle(kind){const g=grp(ROOT),a={kind,g,wheels:[],v:0,max:0,len:4,wid:1,wait:0,stuck:0,q:[],horn:0,stop:0,nextStop:rnd(15,40),ph:rnd(0,9)};
 const wheel=(r,x,z)=>{const w=mk(wheelGeo(r),g,x,r,z);a.wheels.push([w,r])};
 if(kind==='car'&&window.T2_MODEL){const id=pick(['sedan','sedan','suv','sport','super']),m=window.T2_MODEL(id,pick(PAINT));g.add(m);for(const w of m.children.slice(1))a.wheels.push([w,.46]);a.max=rnd(8,14)*(id==='sport'||id==='super'?1.3:1);a.len=4.7;a.wid=1.05;a.off=4}
 else if(kind==='car'){const t=Math.random()*CARS.length|0,[,L,W]=CARS[t];mk(carGeo(t,pick(PAINT)),g);for(const x of[-1,1])for(const z of[-1,1])wheel(.42,x*(W/2-.06),z*L*.31);a.max=rnd(8,14)*(CARS[t][0]==='sport'?1.3:1);a.len=L;a.wid=W/2;a.off=4}
 else{mk(busGeo(pick(['#2b7de9','#e0533c','#2ca868','#f0a81c','#8a3ac0'])),g);for(const x of[-1.24,1.24])for(const z of[-3.3,3.3])wheel(.55,x,z);a.max=rnd(7,9.5);a.len=10.2;a.wid=1.35;a.off=4}
 return a}
/* ---------- orang (geometri dibagi antar varian) ---------- */
const STYLES=[];for(let i=0;i<18;i++){const f=i%2===1;STYLES.push({f,sk:SKIN[i%5],hr:HAIR[(i*3)%7],sh:SHIRT[(i*5)%12],pt:PANTS[(i*2)%7],hair:f?['long','bun','hijab','long','bob'][(i>>1)%5]:['short','cap','short','spiky','bald'][(i>>1)%5],h:.9+((i*7)%9)*.028,w:.9+((i*4)%7)*.04,skirt:f&&i%6===1})}
const torsoG=i=>geo('t'+i,a=>{const s=STYLES[i];a('c',s.sh,0,1.18,0,s.f?.36:.44,.56,.25);a('s',s.sh,0,1.43,0,s.f?.4:.5,.2,.26);a('c',s.pt,0,.9,0,.33,.2,.23);if(s.skirt)a('k',s.pt,0,.76,0,.56,.5,.42);a('c',s.sk,0,1.54,0,.11,.12,.11)});
const headG=i=>geo('h'+i,a=>{const s=STYLES[i];a('s',s.sk,0,0,0,.27,.32,.28);for(const x of[-.055,.055])a('s','#20160f',x,.025,.133,.035,.035,.02);a('b','#a85a4a',0,-.075,.128,.08,.018,.02);a('s',s.sk,0,-.015,.14,.045,.06,.05);
 if(s.hair==='hijab'){a('s',s.pt,0,.035,-.035,.34,.37,.32);a('k',s.pt,0,-.19,-.03,.44,.28,.3)}else if(s.hair!=='bald'){a('s',s.hair==='cap'?s.pt:s.hr,0,.085,-.025,.3,.22,.31);if(s.hair==='cap')a('b',s.pt,0,.09,.16,.2,.025,.14);if(s.hair==='long')a('b',s.hr,0,-.1,-.11,.27,.36,.09);if(s.hair==='bob')a('s',s.hr,0,-.03,-.07,.32,.26,.24);if(s.hair==='bun')a('s',s.hr,0,.13,-.15,.14,.14,.14);if(s.hair==='spiky')for(let k=-1;k<2;k++)a('k',s.hr,k*.07,.21,0,.08,.13,.08)}});
const legG=i=>geo('l'+STYLES[i].pt+STYLES[i].skirt+STYLES[i].sk,a=>{const s=STYLES[i];a('c',s.skirt?s.sk:s.pt,0,-.22,0,.15,.46,.15)});
const shinG=i=>geo('s'+STYLES[i].pt+STYLES[i].skirt+STYLES[i].sk,a=>{const s=STYLES[i];a('c',s.skirt?s.sk:s.pt,0,-.2,0,.125,.42,.125);a('b','#26221e',0,-.42,.05,.14,.1,.27)});
const armG=i=>geo('a'+STYLES[i].sh+STYLES[i].sk,a=>{const s=STYLES[i];a('c',s.sh,0,-.15,0,.115,.32,.115);a('c',s.sk,0,-.42,0,.085,.26,.085);a('s',s.sk,0,-.58,0,.095,.12,.09)});
const farG=i=>geo('f'+i,a=>{const s=STYLES[i];a('c',s.pt,0,.45,0,.3,.9,.2);a('c',s.sh,0,1.2,0,.44,.62,.26);a('s',s.sk,0,1.68,0,.28,.32,.28);if(s.hair!=='bald')a('s',s.hair==='hijab'?s.pt:s.hr,0,1.77,-.02,.3,.2,.3)});
function person(i,parent){const s=STYLES[i],g=grp(parent||ROOT),near=grp(g),far=mk(farG(i),g);far.visible=false;const body=grp(near);mk(torsoG(i),body);const head=mk(headG(i),body,0,1.72,0);
 const limb=(x,y,gu,gl)=>{const u=grp(body,x,y,0);mk(gu,u);let l=null;if(gl){l=grp(u,0,-.45,0);mk(gl,l)}return[u,l]};
 const [hl,kl]=limb(-.095,.89,legG(i),shinG(i)),[hr,kr]=limb(.095,.89,legG(i),shinG(i)),[al]=limb(-(s.f?.24:.29),1.43,armG(i)),[ar]=limb(s.f?.24:.29,1.43,armG(i));
 g.scale.set(s.h*s.w,s.h,s.h*s.w);return{g,near,far,body,head,hl,kl,hr,kr,al,ar}}
function pose(p,mode,t,amt){const{hl,hr,kl,kr,al,ar,body}=p;body.position.y=0;body.rotation.x=0;al.rotation.set(0,0,-.07);ar.rotation.set(0,0,.07);
 if(mode==='walk'){const s=Math.sin(t),run=amt>1;hl.rotation.x=s*.55*amt;hr.rotation.x=-s*.55*amt;kl.rotation.x=Math.max(0,Math.cos(t))*.8*amt;kr.rotation.x=Math.max(0,-Math.cos(t))*.8*amt;al.rotation.x=-s*.45*amt;ar.rotation.x=s*.45*amt;body.position.y=Math.abs(Math.cos(t))*.035*amt;body.rotation.x=run?.2:0}
 else if(mode==='sit'){hl.rotation.x=hr.rotation.x=-1.5;kl.rotation.x=kr.rotation.x=1.45;al.rotation.x=ar.rotation.x=-.5;body.position.y=-.35}
 else if(mode==='hide'){hl.rotation.x=hr.rotation.x=-1.7;kl.rotation.x=kr.rotation.x=2.3;body.position.y=-.45;body.rotation.x=.35;al.rotation.x=ar.rotation.x=-2.5}
 else{hl.rotation.x=hr.rotation.x=kl.rotation.x=kr.rotation.x=0;al.rotation.x=ar.rotation.x=0;body.position.y=Math.sin(t*.5)*.006;
  if(mode==='chat'){ar.rotation.x=-.6-Math.max(0,Math.sin(t*.9))*.7;al.rotation.x=Math.sin(t*.35)>.6?-.8:0}else if(mode==='view'){al.rotation.x=ar.rotation.x=-.15;al.rotation.z=.15;ar.rotation.z=-.15}}}
/* ---------- jumlah sesuai preset grafis ---------- */
const PRESET=[{car:22,bus:4,bike:16,horse:8,ped:110,near:55,veh:520},{car:16,bus:3,bike:12,horse:6,ped:70,near:42,veh:460},{car:10,bus:2,bike:8,horse:4,ped:44,near:30,veh:340},{car:6,bus:1,bike:5,horse:3,ped:26,near:20,veh:260}];
const tier=()=>window.MT_PERF?cl(MT_PERF.tier,0,3):1;let Q=PRESET[tier()];
/* ---------- jaringan jalan ---------- */
const DIR=[[1,0],[0,1],[-1,0],[0,-1]],NN=N;
const inGrid=(i,j)=>i>=0&&j>=0&&i<=NN&&j<=NN;
const openSeg=(i,j,d)=>{const ni=i+DIR[d][0],nj=j+DIR[d][1];if(!inGrid(ni,nj))return false;for(const t of[.1,.3,.5,.7,.9])if(trafficBlockedAt((i+DIR[d][0]*t)*P,(j+DIR[d][1]*t)*P))return false;return true};
const offs=(d,o)=>[-DIR[d][1]*o,DIR[d][0]*o];
function extend(a){const{i,j,d}=a.nav,ni=i+DIR[d][0],nj=j+DIR[d][1];
 let c=[d,d,d,(d+1)%4,(d+3)%4].filter(x=>openSeg(ni,nj,x)&&!(a.kind==='bike'&&DIR[x][0]===0&&ni*P===304));
 const nd=c.length?pick(c):(d+2)%4,o=a.off,R=10,[ax,az]=offs(d,o),[bx,bz]=offs(nd,o),X=ni*P,Z=nj*P;
 const p0=[X-DIR[d][0]*R+ax,Z-DIR[d][1]*R+az],p2=[X+DIR[nd][0]*R+bx,Z+DIR[nd][1]*R+bz];
 const p1=nd===d?[(p0[0]+p2[0])/2,(p0[1]+p2[1])/2]:nd===(d+2)%4?[X+DIR[d][0]*8,Z+DIR[d][1]*8]:[X+ax+bx,Z+az+bz];
 a.q.push({x:p0[0],z:p0[1],node:{axis:d%2?'z':'x',lane:(d%2?i:j)*P,pos:(d%2?nj:ni)*P-(DIR[d][0]+DIR[d][1])*R,dir:DIR[d][0]+DIR[d][1]}});
 for(let k=1;k<=8;k++){const t=k/8,u=1-t;a.q.push({x:u*u*p0[0]+2*u*t*p1[0]+t*t*p2[0],z:u*u*p0[1]+2*u*t*p1[1]+t*t*p2[1],turn:nd!==d})}
 a.nav={i:ni,j:nj,d:nd}}
function spawnRoad(a,minD){for(let k=0;k<40;k++){const i=Math.random()*(NN+1)|0,j=Math.random()*(NN+1)|0,d=Math.random()*4|0;if(!openSeg(i,j,d))continue;
  const t=rnd(.2,.75),[ox,oz]=offs(d,a.off),x=(i+DIR[d][0]*t)*P+ox,z=(j+DIR[d][1]*t)*P+oz;
  if(Math.hypot(x-pl.x,z-pl.z)<minD||blockers.some(b=>b!==a&&Math.hypot(b.g.position.x-x,b.g.position.z-z)<12))continue;
  a.g.position.set(x,0,z);a.g.rotation.y=Math.atan2(DIR[d][0],DIR[d][1]);a.nav={i,j,d};a.q=[];a.v=0;a.stuck=0;return true}
 return false}
/* ---------- area taman/pedesaan (bebas tembok & jalan) ---------- */
const AREAS=[];
function findAreas(){const ok=(x,z,r)=>{if(typeof outD==='function'&&outD(x,z)>0)return false;for(let k=0;k<20;k++){const an=k*TAU/20;for(const q of[r,r*.55]){const X=x+Math.sin(an)*q,Z=z+Math.cos(an)*q;
    if(Math.abs(X-Math.round(X/P)*P)<10||Math.abs(Z-Math.round(Z/P)*P)<10)return false;const o={x:X,z:Z};if(push(o,1.4)||mountainHeightAt(X,Z)!==null||trafficBlockedAt(X,Z)||Math.abs(floorY(X,Z))>1.5)return false}}return true};
 for(let k=0;k<2600&&AREAS.length<9;k++){const r=rnd(9,17),x=rnd(12,SZ-12),z=rnd(12,SZ-12);if(!AREAS.some(a=>Math.hypot(a.x-x,a.z-z)<90)&&ok(x,z,r))AREAS.push({x,z,r:r-1.5})}}
/* ---------- kuda & sepeda ---------- */
function horse(){const g=grp(ROOT),a={kind:'horse',g,legs:[],ph:rnd(0,9),len:2.6,wid:.5,v:0};const col=pick(['#7a4a28','#3a2618','#c89858','#e8e4da','#1c1814','#9a5a2c']),mane=col==='#e8e4da'?'#b8b0a0':'#1c120c';
 const body=a.body=grp(g);
 mk(geo('hb'+col,m=>{m('s',col,0,1.35,0,.75,.8,1.75);m('s',col,0,1.4,.55,.72,.86,.7);m('s',col,0,1.42,-.58,.76,.86,.72);m.rod(col,0,1.5,.65,0,2.15,1.15,.34);m('s',col,0,2.22,1.25,.32,.36,.46);m.rod(col,0,2.2,1.3,0,1.96,1.68,.22);m('s','#3a2a22',0,1.95,1.7,.2,.18,.2);
  for(const x of[-.1,.1]){m('k',col,x,2.47,1.16,.1,.22,.09);m('s','#100c08',x*1.5,2.26,1.38,.06,.06,.06)}for(let i=0;i<8;i++)m('b',mane,0,1.74+i*.085,.66+i*.07,.08,.24,.16,.7);m.rod(mane,0,1.6,-.88,0,.9,-1.2,.17);
  m('b','#5a2a18',0,1.76,-.05,.5,.1,.6);m('b','#a8342c',0,1.7,-.05,.8,.06,.72);for(const x of[-.42,.42])m.rod('#2a1a10',x*.6,2.0,1.6,x*.5,2.1,.35,.025)}),body);
 const up=geo('hu'+col,m=>{m.rod(col,0,.05,0,0,-.52,0,.2)}),lo=geo('hl'+col,m=>{m.rod(col,0,0,0,0,-.52,0,.12);m('c','#1a1410',0,-.57,0,.17,.14,.19)});
 for(const[x,z,ph]of[[-.24,.6,0],[.24,.6,.5],[-.24,-.6,.75],[.24,-.6,.25]]){const u=grp(body,x,1.15,z);mk(up,u);const l=grp(u,0,-.52,0);mk(lo,l);a.legs.push({u,l,ph,front:z>0})}
 const r=a.rider=person(Math.random()*STYLES.length|0,body);r.g.position.set(0,.95,-.05);pose(r,'sit',0,1);r.hl.rotation.set(-1.15,0,-.42);r.hr.rotation.set(-1.15,0,.42);r.kl.rotation.x=r.kr.rotation.x=1.2;r.al.rotation.x=r.ar.rotation.x=-.95;
 return a}
function bike(){const g=grp(ROOT),a={kind:'bike',g,wheels:[],len:2,wid:.4,v:0,max:rnd(3.5,7),off:5.9,q:[],stuck:0,ph:rnd(0,9)};const col=pick(PAINT),si=Math.random()*STYLES.length|0,s=STYLES[si];
 const wg=geo('bw',m=>{m('t','#141518',0,0,0,.8,.8,1.2,0,Math.PI/2);m('t','#c8ccd2',0,0,0,.7,.7,.5,0,Math.PI/2);for(let i=0;i<6;i++)m('b','#b8bcc2',0,0,0,.012,.68,.012,i*.524)});
 for(const z of[-.62,.62])a.wheels.push([mk(wg,g,0,.43,z),.43]);
 mk(geo('bf'+col,m=>{const r=(x0,y0,z0,x1,y1,z1)=>m.rod(col,x0,y0,z0,x1,y1,z1,.06);r(0,.43,-.62,0,.45,-.05);r(0,.43,-.62,0,.95,-.22);r(0,.45,-.05,0,1.0,-.25);r(0,.95,-.22,0,1.0,.42);r(0,.45,-.05,0,1.0,.42);m('b','#1a1a1e',0,1.04,-.27,.14,.07,.3)}),g);
 const bar=a.bar=grp(g,0,0,.45);mk(geo('bh'+col,m=>{m.rod(col,0,1.14,-.05,0,.43,.17,.055);m('b','#1a1a1e',0,1.14,-.05,.56,.05,.05)}),bar);
 const b=grp(g);mk(geo('br'+si,m=>{m.rod(s.sh,0,1.16,-.24,0,1.6,.08,.3);m.rod(s.pt,-.1,1.12,-.25,.1,1.12,-.25,.2);for(const x of[-.2,.2]){m.rod(s.sh,x,1.55,.05,x*1.15,1.34,.24,.11);m.rod(s.sk,x*1.15,1.34,.24,x*1.25,1.16,.4,.08)}}),b);mk(headG(si),b,0,1.82,.17);a.torso=b;
 a.legs=[-1,1].map(sd=>{const u=mk(geo('bt'+s.pt,m=>m('c',s.pt,0,-.5,0,.14,1,.14)),g),l=mk(geo('bs'+s.pt,m=>{m('c',s.pt,0,-.5,0,.11,1,.11);m('b','#26221e',0,-1,.12,1.2,.14,.3)}),g);return{u,l,sd}});
 return a}
const V3=THREE.Vector3,dn=new V3(0,-1,0),tv=new V3();
const seg=(m,x0,y0,z0,x1,y1,z1)=>{tv.set(x1-x0,y1-y0,z1-z0);const L=tv.length();m.position.set(x0,y0,z0);m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(dn,tv.divideScalar(L))};
function pedal(a){for(const l of a.legs){const t=a.ph+(l.sd>0?Math.PI:0),fy=.46+Math.sin(t)*.17,fz=-.04+Math.cos(t)*.17,hy=1.1,hz=-.25,dy=fy-hy,dz=fz-hz,D=Math.min(Math.hypot(dy,dz),.91),h=Math.sqrt(Math.max(0,.46*.46-D*D/4)),ky=(hy+fy)/2+dz/D*h,kz=(hz+fz)/2-dy/D*h,x=l.sd*.13;seg(l.u,x,hy,hz,x,ky,kz);seg(l.l,x,ky,kz,x,fy,fz)}}
/* ---------- daftar kendaraan ---------- */
const cars_=[],horses=[],blockers=[];
function fill(kind,n){let have=0;for(const a of blockers)if(a.kind===kind)have++;
 while(have<n){const a=kind==='bike'?bike():vehicle(kind);if(!spawnRoad(a,45)){ROOT.remove(a.g);break}blockers.push(a);cars_.push(a);have++}
 for(const a of blockers){if(a.kind!==kind)continue;a.on=n-->0}}
function fillHorses(n){if(!AREAS.length)return;while(horses.length<n){const a=horse(),A=AREAS[horses.length%AREAS.length];a.area=A;a.ang=rnd(0,TAU);a.sign=horses.length%AREAS.length%2?1:-1;a.gait=1.8;a.nextG=rnd(5,14);
   for(const h of horses)if(h.area===A){a.ang=h.ang+Math.PI;a.sign=h.sign}a.g.position.set(A.x+Math.sin(a.ang)*A.r,floorY(A.x,A.z),A.z+Math.cos(a.ang)*A.r);horses.push(a)}
 horses.forEach((h,i)=>h.on=i<n)}
/* ---------- warga ---------- */
const folk=[],benches=[];
const free=(x,z,r=.45)=>{const o={x,z};return!push(o,r)&&mountainHeightAt(x,z)===null&&!(typeof outD==='function'&&outD(x,z)>0)};
const benchG=()=>geo('bench',a=>{for(let k=0;k<3;k++)a('b','#9a6a3a',0,.5,-.16+k*.16,1.7,.05,.13);for(let k=0;k<2;k++)a('b','#9a6a3a',0,.72+k*.18,-.27,1.7,.12,.05,-.12);for(const x of[-.72,.72]){a('b','#2a2e32',x,.25,0,.08,.5,.46);a('b','#2a2e32',x,.7,-.27,.07,.5,.07)}});
function walkSpot(){ // trotoar (80%) atau taman
 for(let k=0;k<30;k++){if(AREAS.length&&Math.random()<.2){const A=pick(AREAS),an=rnd(0,TAU),r=rnd(0,A.r*.7);return{x:A.x+Math.sin(an)*r,z:A.z+Math.cos(an)*r,park:A}}
  const ax=Math.random()<.5,line=(Math.random()*(NN+1)|0)*P,along=rnd(14,SZ-14),side=Math.random()<.5?9:-9;if(Math.abs(along-Math.round(along/P)*P)<11)continue;
  const x=ax?along:line+side,z=ax?line+side:along;if(free(x,z))return{x,z,ax,line,side}}
 return null}
function newWalker(i){const sp=walkSpot();if(!sp)return null;const p=person(i%STYLES.length);
 const n={g:p.g,p,x:sp.x,z:sp.z,a:sp.ax===undefined?rnd(0,TAU):(sp.ax?Math.PI/2:0)+(Math.random()<.5?Math.PI:0),sp:rnd(.9,1.9),t:rnd(0,9),mode:'walk',mt:rnd(4,20),hp:10,dead:false,stun:0,vx:0,vz:0,deathTime:0,panic:0,hide:0,park:sp.park||null,leader:null,y:0};
 n.g.position.set(n.x,floorY(n.x,n.z),n.z);return n}
function fillFolk(count){let guard=0;while(folk.length<count&&guard++<count*3){const n=newWalker(folk.length);if(!n)continue;folk.push(n);
   const r=Math.random();if(r<.22&&folk.length<count){const m=newWalker(folk.length);if(m){m.leader=n;m.sp=n.sp;m.x=n.x+.8;m.z=n.z+.4;folk.push(m);if(r<.07&&folk.length<count){const q=newWalker(folk.length);if(q){q.leader=n;q.x=n.x-.8;q.z=n.z-.3;folk.push(q)}}}}}
 folk.forEach((n,i)=>{n.on=i<count;n.g.visible=n.on})}
function makeBenches(){for(let k=0;k<400&&benches.length<34;k++){const s=walkSpot();if(!s||s.park&&Math.random()<.5)continue;let x=s.x,z=s.z,ry=rnd(0,TAU);
   if(s.ax!==undefined){const e=Math.sign(s.side)*1.7;if(s.ax){z+=e;ry=e>0?Math.PI:0}else{x+=e;ry=e>0?-Math.PI/2:Math.PI/2}}
   if(!free(x,z,1.1)||benches.some(b=>Math.hypot(b.x-x,b.z-z)<14))continue;const y=floorY(x,z),m=mk(benchG(),ROOT,x,y,z);m.rotation.y=ry;benches.push({x,z,y,ry,m,used:null});addWallCollider(x,z,1,1,y+.6,y)}}
/* ---------- bahaya: tembakan, api, pukulan, tabrakan ---------- */
let danger=null;
function alarm(x,z,r){danger={x,z,r,t:1.2};
 for(const n of folk){if(n.dead)continue;const d=Math.hypot(n.x-x,n.z-z);if(d>r)continue;const q=Math.random();n.panic=rnd(5,10);n.hide=q<.18?rnd(3,7):q<.3?rnd(.5,1.4):0;n.a=Math.atan2(n.x-x,n.z-z)+rnd(-.5,.5);if(n.bench){n.bench.used=null;n.bench=null}n.leader=null}
 for(const p of peds){if(p.dead||!p.g.visible||p.abd||Math.hypot(p.x-x,p.z-z)>r)continue;p.a=Math.atan2(p.x-x,p.z-z)+rnd(-.5,.5);p.sp=rnd(3.6,5);p.t=rnd(3,6);p.reactTime=p.t}
 for(const a of cars_){const d=Math.hypot(a.g.position.x-x,a.g.position.z-z);if(d<r*.7){if(d<14)a.stop=rnd(2,4);else a.boost=5}}}
if(typeof WG!=='undefined'&&WG.shoot){const orig=WG.shoot;WG.shoot=function(d){
  alarm(pl.x,pl.z,d.fw===5?110:65);
  try{const ray=this.ray||(this.ray=new THREE.Raycaster());ray.setFromCamera(fpsScreenCenter,C);const o=ray.ray.origin,v=ray.ray.direction;let best=null,bt=d.range||80;
   for(const n of folk){if(n.dead||!n.on)continue;const rx=n.x-o.x,ry=n.y+1.1-o.y,rz=n.z-o.z,t=rx*v.x+ry*v.y+rz*v.z;if(t<.5||t>bt)continue;if(Math.hypot(rx-v.x*t,(ry-v.y*t)*.55,rz-v.z*t)<.42){best=n;bt=t}}
   if(best){let clear=true;for(let t=1.5;t<bt-.6;t+=1.5)if(push({x:o.x+v.x*t,z:o.z+v.z*t,y:o.y+v.y*t,h:.3},.12)){clear=false;break}
    if(clear&&d.fw===5){for(const n of folk)if(!n.dead&&Math.hypot(n.x-best.x,n.z-best.z)<6)hurt(n,10,v.x*6,v.z*6)}else if(clear)hurt(best,Math.max(1,Math.round(d.dmg/10)),v.x*3,v.z*3)}}catch(e){console.warn('[life] tembak',e)}
  return orig.apply(this,arguments)}}
function hurt(n,loss,vx,vz){n.hp=Math.max(0,n.hp-loss);n.stun=.55;n.vx=vx;n.vz=vz;try{emitBlood(n.x,1,n.z,n.hp?3:12)}catch(e){}if(!n.hp){n.dead=true;n.deathTime=.75;toast('NPC tumbang')}}
// pukulan/tendangan: memakai sistem melee yang sudah ada
{const prev=window.__HORROR_MELEE_FIND;window.__HORROR_MELEE_FIND=dist=>{const z=prev&&prev(dist);if(z)return z;for(const n of folk){if(n.dead||!n.on)continue;const d=Math.hypot(n.x-pl.x,n.z-pl.z);if(d<dist&&((pl.x-n.x)*Math.sin(pl.ang)+(pl.z-n.z)*Math.cos(pl.ang))/Math.max(d,.001)<-.15)return n}return null}}
/* ---------- pembaruan ---------- */
let car=null,pvx=0,pvz=0,pspd=0,lx=pl.x,lz=pl.z,fr=0,slow=0,flT=0;
const angTo=(o,t,f)=>o+Math.atan2(Math.sin(t-o),Math.cos(t-o))*Math.min(1,f);
function ahead(a,hx,hz){const p=a.g.position,range=a.len/2+2+a.v*.8;let near=99;
 const test=(x,z,rad)=>{const dx=x-p.x,dz=z-p.z,f=dx*hx+dz*hz;if(f<=0||f>range+rad)return;if(Math.abs(dx*hz-dz*hx)<a.wid+rad*.8)near=Math.min(near,f-rad-a.len/2)};
 test(car?car.position.x:pl.x,car?car.position.z:pl.z,car?1.5:.7);
 if(a.stuck<6){for(const b of blockers){if(b===a||!b.on)continue;const q=b.g.position;if(Math.abs(q.x-p.x)<22&&Math.abs(q.z-p.z)<22&&Math.cos(b.g.rotation.y-a.g.rotation.y)>-.7)test(q.x,q.z,Math.min(b.len/2,2.4))}
  for(const t of tr)if(Math.cos(t.g.rotation.y-a.g.rotation.y)>-.7)test(t.g.position.x,t.g.position.z,1.8);for(const b of buses)if(Math.cos(b.g.rotation.y-a.g.rotation.y)>-.7)test(b.g.position.x,b.g.position.z,3)
  for(const c of cars)if(c!==car&&c.visible&&Math.abs(c.position.y)<3)test(c.position.x,c.position.z,1.4)}
 const d=Math.hypot(p.x-pl.x,p.z-pl.z);if(d<80){for(const n of folk)if(n.on&&!n.dead)test(n.x,n.z,.45);for(const n of peds)if(!n.dead&&n.g.visible)test(n.x,n.z,.45)}
 return near}
function road(a,dt){const p=a.g.position;while(a.q.length<10)extend(a);
 let tg=a.q[0];while(Math.hypot(tg.x-p.x,tg.z-p.z)<Math.max(.5,a.v*dt*1.5)){if(a.q.shift().turn===false){}while(a.q.length<10)extend(a);tg=a.q[0]}
 const dx=tg.x-p.x,dz=tg.z-p.z,d=Math.hypot(dx,dz),hx=dx/d,hz=dz/d;let want=a.max*(a.boost>0?1.35:1);if(a.boost>0)a.boost-=dt;
 let n=null;for(const q of a.q){if(q.turn)want=Math.min(want,a.kind==='bus'?4:5.5);if(q.node&&!n)n=q}
 if(n){const s=n.node,dist=(s.pos-(s.axis==='x'?p.x:p.z))*s.dir;if(dist>0&&dist<16&&trafficMustStop(s.axis,s.lane,s.axis==='x'?p.x:p.z,s.dir,22,7))want=dist<1.5?0:Math.min(want,dist*.7)}
 if(a.kind==='bus'){a.nextStop-=dt;if(a.nextStop<0){if(a.q[0]&&!a.q[0].turn){a.stop=5;a.nextStop=rnd(30,55)}}}
 const gap=ahead(a,hx,hz);if(gap<.8)want=0;else if(gap<9)want=Math.min(want,(gap-.8)*1.2);
 if(a.stop>0){a.stop-=dt;want=0}
 a.v+=cl(want-a.v,-14*dt,4*dt);if(a.v<.05)a.v=0;
 if(want<.3&&a.stop<=0)a.stuck+=dt;else if(a.v>2)a.stuck=0;
 if(a.stuck>16&&Math.hypot(p.x-pl.x,p.z-pl.z)>90)spawnRoad(a,110);else if(a.stuck>9)a.stuck=0;
 if(gap<1.5&&a.kind!=='bike'&&Math.hypot(p.x-pl.x,p.z-pl.z)<9){a.horn=(a.horn||0)-dt;if(a.horn<=0){a.horn=4;try{beep(a.kind==='bus'?230:390,.25,'square',.04)}catch(e){}}}
 const mv=Math.min(a.v*dt,d);p.x+=hx*mv;p.z+=hz*mv;
 const old=a.g.rotation.y;a.g.rotation.y=angTo(old,Math.atan2(hx,hz),dt*9);return mv}
// dorong pemain keluar dari badan kendaraan
function solid(a){const p=a.g.position,hl=a.len/2,hw=a.wid,o=car?car.position:pl,r=car?1.3:.4;if(Math.abs(o.x-p.x)>hl+r||Math.abs(o.z-p.z)>hl+r||Math.abs(o.y-p.y)>2.5)return;
 const fx=Math.sin(a.g.rotation.y),fz=Math.cos(a.g.rotation.y),dx=o.x-p.x,dz=o.z-p.z,f=dx*fx+dz*fz,s=dx*fz-dz*fx,pf=hl+r-Math.abs(f),ps=hw+r-Math.abs(s);if(pf<=0||ps<=0)return;
 if(ps<pf){const e=Math.sign(s)||1;o.x+=fz*e*ps;o.z-=fx*e*ps}else{const e=Math.sign(f)||1;o.x+=fx*e*pf;o.z+=fz*e*pf}
 if(a.v>5&&!a.hitT){a.hitT=1;alarm(o.x,o.z,22);try{beep(120,.2,'square',.08)}catch(e){}}a.v=0;a.stop=Math.max(a.stop||0,1.2)}
function walker(n,dt,dist){const p=n.p;
 if(n.dead){if(n.deathTime>0){n.deathTime-=dt;n.g.rotation.x=-1.45*(1-Math.max(0,n.deathTime)/.75);n.y=floorY(n.x,n.z);n.g.position.set(n.x,n.y+.15,n.z)}
   else{n.gone=(n.gone||0)+dt;if(n.gone>25&&dist>90){const s=walkSpot();if(s){Object.assign(n,{x:s.x,z:s.z,dead:false,hp:10,gone:0,panic:0,mode:'walk',park:s.park||null,leader:null});n.g.rotation.x=0}}}return}
 if(n.stun>0){n.stun-=dt;n.x+=n.vx*dt;n.z+=n.vz*dt;n.vx*=.93;n.vz*=.93;push(n,.35);n.g.rotation.x=n.stun>0?-1.3:0;n.g.position.set(n.x,floorY(n.x,n.z)+(n.stun>0?.25:0),n.z);if(n.stun<=0){n.panic=8;n.a=Math.atan2(n.x-pl.x,n.z-pl.z)}return}
 let speed=n.sp,mode='walk',amt=.75,look=0;
 const dx=pl.x-n.x,dz=pl.z-n.z,pd=Math.hypot(dx,dz);
 if(car&&pspd>7&&pd<13){n.a=Math.atan2(-dx*.3+pvz*Math.sign(pvx*dz-pvz*dx),-dz*.3-pvx*Math.sign(pvx*dz-pvz*dx));n.panic=Math.max(n.panic,1.5);
   if(pd<1.9){hurt(n,Math.round(cl(pspd/3,2,10)),pvx/pspd*7,pvz/pspd*7);alarm(n.x,n.z,30);return}}
 if(n.panic>0){n.panic-=dt;if(n.hide>0){n.hide-=dt;mode='hide';speed=0}else{speed=n.sp*2.9;amt=1.15}}
 else if(n.leader&&!n.leader.dead){const L=n.leader,side=(folk.indexOf(n)%2?1:-1)*.85;
   if(L.mode==='view'||L.mode==='chat'){const tx=L.x+Math.sin(L.a)*.9+Math.cos(L.a)*side*.6,tz=L.z+Math.cos(L.a)*.9-Math.sin(L.a)*side*.6,d=Math.hypot(tx-n.x,tz-n.z);if(d>.3){n.a=Math.atan2(tx-n.x,tz-n.z);speed=1}else{n.a=Math.atan2(L.x-n.x,L.z-n.z);mode='chat';speed=0}L.mode='chat'}
   else{const tx=L.x+Math.cos(L.a)*side,tz=L.z-Math.sin(L.a)*side,d=Math.hypot(tx-n.x,tz-n.z);if(d>12){n.x=tx;n.z=tz}if(d<.25){n.a=L.a;speed=L.mode==='walk'?L.sp:0;if(!speed)mode='idle'}else{n.a=Math.atan2(tx-n.x,tz-n.z);speed=Math.min(3,L.sp*.8+d)}}}
 else{n.mt-=dt;
   if(n.mode==='sit'){const b=n.bench;if(n.mt<=0||!b){if(b){b.used=null;n.x=b.x+Math.sin(b.ry)*.9;n.z=b.z+Math.cos(b.ry)*.9}n.bench=null;n.mode='walk';n.mt=rnd(10,25);n.a=n.back||rnd(0,TAU)}else{n.x=b.x;n.z=b.z;n.a=b.ry;mode='sit';speed=0}}
   else if(n.mode==='tobench'){const b=n.bench,d=Math.hypot(b.x-n.x,b.z-n.z);if(d<1.3||n.mt<=0){if(d<2.5){n.mode='sit';n.mt=rnd(12,40)}else{b.used=null;n.bench=null;n.mode='walk';n.mt=10}}else n.a=Math.atan2(b.x-n.x,b.z-n.z)}
   else if(n.mode!=='walk'){mode=n.mode;speed=0;if(n.mt<=0){n.mode='walk';n.mt=rnd(8,28);n.a=n.back!=null?n.back:n.a}}
   else if(n.mt<=0){const r=Math.random();n.back=n.a;n.mt=rnd(5,14);
     if(r<.22){n.mode='view';n.a+=Math.PI/2*(Math.random()<.5?1:-1)}
     else if(r<.34){n.mode='chat'}
     else if(r<.55){const b=benches.find(b=>!b.used&&Math.hypot(b.x-n.x,b.z-n.z)<22);if(b){b.used=n;n.bench=b;n.mode='tobench';n.mt=25}}
     else if(r<.72){n.a+=Math.PI/2*(Math.random()<.5?1:-1);n.visit=1;n.mt=rnd(4,8)} // menuju bangunan
     else{if(n.visit){n.visit=0}n.a=n.park?rnd(0,TAU):Math.round(n.a/(Math.PI/2))*(Math.PI/2)+(Math.random()<.2?Math.PI:0)}}}
 if(dist<22&&pd<5&&!n.panic){look=cl(Math.atan2(Math.sin(Math.atan2(dx,dz)-n.a),Math.cos(Math.atan2(dx,dz)-n.a)),-1.1,1.1);
   if(pd<1.25&&mode!=='sit'){n.x-=dz/(pd||1)*dt*1.6-0;n.z+=dx/(pd||1)*dt*1.6;n.x-=dx/(pd||1)*dt;n.z-=dz/(pd||1)*dt}}
 if(speed>0){const ox=n.x,oz=n.z;n.x+=Math.sin(n.a)*speed*dt;n.z+=Math.cos(n.a)*speed*dt;
   if(dist<150){const hit=push(n,.35);const bad=mountainHeightAt(n.x,n.z)!==null||(typeof outD==='function'&&outD(n.x,n.z)>0);
     // jalan raya: tunggu kendaraan berhenti sebelum menyeberang
     if(!n.panic&&!n.park){const cx=Math.abs(n.x-Math.round(n.x/P)*P),cz=Math.abs(n.z-Math.round(n.z/P)*P),wasX=Math.abs(ox-Math.round(ox/P)*P),wasZ=Math.abs(oz-Math.round(oz/P)*P);
       if((cx<7&&wasX>=7)||(cz<7&&wasZ>=7)){const nearCar=cars_.some(a=>a.on&&a.v>1&&Math.hypot(a.g.position.x-n.x,a.g.position.z-n.z)<14)||tr.some(t=>Math.hypot(t.g.position.x-n.x,t.g.position.z-n.z)<14);if(nearCar){n.x=ox;n.z=oz;mode='idle';speed=0}}}
     if(bad){n.x=ox;n.z=oz}if(hit&&Math.hypot(n.x-ox,n.z-oz)<speed*dt*.4||bad){n.a+=n.visit?Math.PI:Math.PI*.5+rnd(0,2);n.visit=0}}
   else{if(n.x<8||n.x>SZ-8||n.z<8||n.z>SZ-8){n.x=ox;n.z=oz;n.a+=Math.PI}if(n.park&&Math.hypot(n.x-n.park.x,n.z-n.park.z)>n.park.r)n.a=Math.atan2(n.park.x-n.x,n.park.z-n.z)}}
 else if(mode==='walk')mode='idle';
 n.t+=dt*(speed>0?speed*3.6:3);n.y=floorY(n.x,n.z);n.g.rotation.x=0;n.g.position.set(n.x,n.y,n.z);n.g.rotation.y=angTo(n.g.rotation.y,n.a,dt*8);
 if(p.near.visible){pose(p,mode,n.t,amt);p.head.rotation.y=look}else p.far.position.y=speed>0?Math.abs(Math.sin(n.t))*.05:0}
function tick(dt){dt=Math.min(dt,.05);fr++;
 const hidden=typeof fps!=='undefined'&&fps.active;ROOT.visible=!hidden;if(hidden)return;
 car=pl.car||null;const px=car?car.position.x:pl.x,pz=car?car.position.z:pl.z;if(car){pl.x=px;pl.z=pz}
 const mx=(px-lx)/Math.max(dt,.001),mz=(pz-lz)/Math.max(dt,.001);lx=px;lz=pz;if(Math.hypot(mx,mz)<60){pvx+=(mx-pvx)*.2;pvz+=(mz-pvz)*.2}pspd=Math.hypot(pvx,pvz);
 if((slow-=dt)<=0){slow=2;Q=PRESET[tier()];fill('car',Q.car);fill('bus',Q.bus);fill('bike',Q.bike);fillHorses(Q.horse);fillFolk(Q.ped);for(const a of blockers)a.g.visible=a.on}
 if(danger&&(danger.t-=dt)<=0)danger=null;
 if(typeof FLM!=='undefined'&&FLM.firing&&(flT-=dt)<=0){flT=.3;alarm(pl.x,pl.z,45);for(const n of folk){if(n.dead||!n.on)continue;const dx=n.x-FLM.mp.x,dz=n.z-FLM.mp.z,t=dx*FLM.dir.x+dz*FLM.dir.z;if(t>0&&t<22&&Math.abs(dx*FLM.dir.z-dz*FLM.dir.x)<1+t*.11){const kx=FLM.dir.x*2,kz=FLM.dir.z*2;FLM.ignite(n,()=>hurt(n,99,kx,kz))}}}
 if(typeof TRX!=='undefined'&&TRX.cd>.27)alarm(px,pz,30); // tabrakan kendaraan yang sudah ada
 for(const a of cars_){if(!a.on)continue;const p=a.g.position,d=Math.hypot(p.x-px,p.z-pz);
   a.acc=(a.acc||0)+dt;if(d>200&&(fr+(a.ph*7|0))%4)continue;const step=Math.min(a.acc,.2);a.acc=0;
   const mv=road(a,step);a.g.visible=d<Q.veh;if(a.hitT&&(a.hitT-=step)<0)a.hitT=0;if(d<14)solid(a);
   if(d<130){for(const[w,r]of a.wheels)w.rotation.x+=mv/r}
   for(const[w]of a.wheels)w.visible=d<170;
   if(a.kind==='bike'){const near=d<110;for(const l of a.legs)l.u.visible=l.l.visible=near;if(near){a.ph+=mv*2.1;pedal(a);a.torso.position.y=Math.abs(Math.sin(a.ph))*.02;a.torso.rotation.z=Math.sin(a.ph)*.035;a.bar.rotation.y=Math.sin(a.ph*.5)*.06}}}
 // mobil lama mengalah pada kendaraan baru
 for(const t of tr){const p=t.g.position;if(Math.hypot(p.x-px,p.z-pz)>260)continue;const hx=Math.sin(t.g.rotation.y),hz=Math.cos(t.g.rotation.y);
   for(const a of cars_){if(!a.on||Math.cos(a.g.rotation.y-t.g.rotation.y)<.5)continue;const dx=a.g.position.x-p.x,dz=a.g.position.z-p.z,f=dx*hx+dz*hz;if(f>0&&f<a.len/2+4&&Math.abs(dx*hz-dz*hx)<1.8){t.hold=Math.max(t.hold||0,.2);break}}}
 for(const h of horses){h.g.visible=h.on;if(!h.on)continue;const A=h.area,p=h.g.position,d=Math.hypot(p.x-px,p.z-pz);h.g.visible=d<Q.veh;if(d>Q.veh)continue;
   h.nextG-=dt;if(h.nextG<0){h.nextG=rnd(6,16);h.gait=pick([0,1.8,1.8,4.6])}
   let want=h.gait;if(danger&&Math.hypot(p.x-danger.x,p.z-danger.z)<danger.r)h.flee=5;if(h.flee>0){h.flee-=dt;want=6}
   if(Math.hypot(p.x-px,p.z-pz)<3.5&&!(h.flee>0))want=0;h.v+=cl(want-h.v,-6*dt,2.5*dt);
   h.ang+=h.sign*h.v*dt/A.r;const nx=A.x+Math.sin(h.ang)*A.r,nz=A.z+Math.cos(h.ang)*A.r;p.set(nx,floorY(nx,nz),nz);h.g.rotation.y=h.ang+h.sign*Math.PI/2;
   if(d<130){h.ph+=dt*h.v*(h.v>3?1.7:2.4);const k=cl(h.v/2,0,1),run=h.v>3;
     for(const l of h.legs){const t=h.ph+(run?(l.front?0:2.4)+l.ph*.8:l.ph*TAU);l.u.rotation.x=Math.sin(t)*(run?.62:.38)*k;l.l.rotation.x=Math.max(0,Math.cos(t))*(l.front?1.1:-.7)*k*(l.front?1:-1)}
     h.body.position.y=Math.abs(Math.sin(h.ph))*(run?.14:.04)*k;h.rider.body.rotation.x=run?.3+Math.sin(h.ph*2)*.08:Math.sin(h.ph*2)*.03*k}
   if(d<10){const o=car?car.position:pl,dx=o.x-p.x,dz=o.z-p.z,q=Math.hypot(dx,dz),min=car?2.6:1.3;if(q<min&&q>.01){o.x+=dx/q*(min-q);o.z+=dz/q*(min-q)}}}
 for(let i=0;i<folk.length;i++){const n=folk[i];if(!n.on)continue;const d=Math.hypot(n.x-px,n.z-pz);n.acc=(n.acc||0)+dt;
   const every=d<60?1:d<180?3:8;if((fr+i)%every)continue;const step=Math.min(n.acc,.35);n.acc=0;
   const near=d<Q.near;n.p.near.visible=near;n.p.far.visible=!near;n.g.visible=d<Q.veh;walker(n,step,d)}}
findAreas();makeBenches();
P3.post.push(dt=>tick(dt));
window.MT_LIFE={vehicles:cars_,horses,folk,areas:AREAS,benches,alarm};
console.log('[life] taman/pedesaan:',AREAS.length,'bangku:',benches.length);
}
boot();
})();
