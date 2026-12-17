/* MyTown — kerusakan kendaraan. Sumber kondisi TETAP: cars[0].userData.hp (garasi) dan VX (kendaraan lain). */
(function(){'use strict';
if(typeof T2==='undefined'||typeof VX==='undefined'||!window.P3)return console.warn('[MTD] sistem lama tidak ditemukan');
const low=(navigator.deviceMemory||4)<=4,MAX=low?5:10,deb=[],live=new Set(),rolls=new Map();
const V=new THREE.Vector3(),eg=new THREE.BoxGeometry(1,1,1),em=new THREE.MeshLambertMaterial({color:0x34383c}),dm=new THREE.MeshLambertMaterial({color:0x111214});
const cond=g=>{const u=g.userData;if(u.wrecked)return 0;if(g===cars[0])return u.hp==null?100:u.hp;return u.vx?u.vx.hp/u.vx.max*100:100};
const shake=k=>{sh=Math.max(sh,Math.min(.6,k))};

function parts(g){const L=[],w=new Set(g.userData.wheels||[]);g.updateMatrixWorld(true);
 g.traverse(o=>{if(!o.isMesh||!o.visible||o.userData.mtd)return;for(let p=o;p&&p!==g;p=p.parent)if(w.has(p))return;
  const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();const s=geo.boundingBox.getSize(new THREE.Vector3());g.worldToLocal(o.getWorldPosition(V));L.push({o,x:V.x,y:V.y,z:V.z,w:s.x})});
 const z=L.map(p=>p.z),x=L.map(p=>Math.abs(p.x));return{L,zf:Math.max(...z),zr:Math.min(...z),xm:Math.max(...x)}}

function drop(mesh,g,vx,vz){ // salinan mesh (geometry/material dipakai bersama) jatuh mengikuti momentum
 if(deb.length>=MAX)S.remove(deb.shift().m);
 const m=new THREE.Mesh(mesh.geometry,mesh.material);mesh.getWorldPosition(m.position);mesh.getWorldQuaternion(m.quaternion);mesh.getWorldScale(m.scale);S.add(m);
 deb.push({m,vx:vx+(Math.random()-.5)*3,vy:2+Math.random()*2,vz:vz+(Math.random()-.5)*3,floor:g.position.y+.08,t:25})}
function detach(g,o,vx,vz){if(o.userData.mtdOff)return;o.userData.mtdOff=1;drop(o,g,vx,vz);o.visible=false;g.userData.mtd.off.push(o)}
function bend(g,o,dx,dz,rx,rz){if(o.userData.mtdB)return;o.userData.mtdB={p:o.position.clone(),r:o.rotation.clone()};o.position.x+=dx;o.position.z+=dz;o.rotation.x+=rx;o.rotation.z+=rz;g.userData.mtd.bent.push(o)}
function add(g,w,h,d,x,y,z,mat){const o=new THREE.Mesh(eg,mat);o.scale.set(w,h,d);o.position.set(x,y,z);o.userData.mtd=1;g.add(o);g.userData.mtd.add.push(o);return o}

const crack=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='rgba(170,200,215,.45)';x.fillRect(0,0,64,64);x.strokeStyle='#fff';
 for(let i=0;i<11;i++){const a=i*.57;x.beginPath();x.moveTo(30,30);x.lineTo(30+Math.cos(a)*18+(i%3)*4,30+Math.sin(a)*18);x.lineTo(30+Math.cos(a+.2)*46,30+Math.sin(a+.2)*46);x.stroke()}
 return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false,side:THREE.DoubleSide})})();
/* penyok nyata: titik bodi di sisi benturan didorong ke dalam (salinan geometry per mobil, sekali per tingkat).
   Pekerjaan berat (clone geometry + geser vertex + hitung normal) TIDAK lagi dikerjakan sekaligus di frame tabrakan: tiap mesh bodi menjadi satu pekerjaan
   yang diproses bertahap dengan anggaran waktu per frame (crumpleStep), jadi tidak ada hentakan. Matriks dihitung saat tabrakan, hasil penyok sama. */
const jobs=[],CV=new THREE.Vector3();
function crumple(g,side){const D=g.userData.mtd,n=D.s[side],lv=n>=26?3:n>=12?2:n>=3?1:0,done=D.lv[side]||0;if(lv<=done)return;D.lv[side]=lv;
 const P=D.P,ax=side==='f'||side==='b'?'z':'x',sg=side==='f'||side==='l'?1:-1,edge=ax==='z'?(sg>0?P.zf:-P.zr):P.xm,amp=(lv-done)*.09,I=new THREE.Matrix4();
 g.updateMatrixWorld(true);I.copy(g.matrixWorld).invert();
 for(const{o,x,z}of P.L){if(edge-(ax==='z'?z:x)*sg>2.4)continue;const M=new THREE.Matrix4().multiplyMatrices(I,o.matrixWorld);jobs.push({g,D,o,M,inv:M.clone().invert(),ax,sg,edge,amp})}}
/* satu pekerjaan = satu panel bodi, dapat dilanjutkan: loop vertex dipotong per 2048 titik, lalu hitung normal sebagai langkah tersendiri.
   Mengembalikan true bila selesai. t0/ms = anggaran waktu frame ini. */
function crumpleJob(j,t0,ms){const{g,D,o,M,inv,ax,sg,edge,amp}=j;if(g.userData.mtd!==D)return true; // mobil sudah dipulihkan/diganti: lewati
 let geo=o.geometry;
 if(j.st===1){geo.computeVertexNormals();geo.computeBoundingSphere();return true}
 const v=CV,s0=j.i||0;let a=geo.attributes.position;
 for(let i=s0;i<a.count;i++){
  if((i&2047)===2047&&i>s0&&performance.now()-t0>ms){j.i=i;return false} // i>s0: setiap langkah minimal maju satu potongan (tanpa ini bisa macet)
  v.fromBufferAttribute(a,i).applyMatrix4(M);const d=edge-v[ax]*sg;if(d>.85)continue;
  if(!j.hit){j.hit=true;if(!o.userData.mtdG){o.userData.mtdG=geo;o.geometry=geo=geo.clone();a=geo.attributes.position;D.geo.push(o)}}
  const h=Math.abs(Math.sin(Math.round(v.x*9)*12.9+Math.round(v.y*9)*78.2+Math.round(v.z*9)*37.7)),k=amp*(1-Math.max(0,d)/.85)*(.35+h*1.3);
  v[ax]-=sg*k;v.y+=(h-.6)*k*.7;v.applyMatrix4(inv);a.setXYZ(i,v.x,v.y,v.z)}
 if(j.hit){a.needsUpdate=true;j.st=1;return false}
 return true}
function crumpleStep(ms){if(!jobs.length)return;const t0=performance.now();
 while(jobs.length){if(crumpleJob(jobs[0],t0,ms))jobs.shift();if(performance.now()-t0>=ms)break}}

function visual(g,side,vx,vz){const D=g.userData.mtd,n=D.s[side],P=D.P;if(!P.L.length)return;
 const front=side==='f',end=front||side==='b',sx=side==='l'?1:-1,ze=front?P.zf:P.zr,dir=front?1:-1;
 for(const p of P.L){const o=p.o;
  if(end){if(Math.abs(p.z-ze)>.3)continue;
   if(p.y<.9&&p.w>1){if(n>=18){if(front&&!D.engine){D.engine=1;add(g,1.1,.35,.5,0,.65,ze-.15,em);for(let i=-1;i<2;i++)add(g,.2,.18,.4,i*.3,.9,ze-.15,dm)}detach(g,o,vx,vz)}else if(n>=5)bend(g,o,0,dir*.06,0,.28)}
   else if(p.w<1&&n>=10)detach(g,o,vx,vz);else if(n>=5)bend(g,o,0,-dir*.07,dir*.05,0)}
  else if(p.x*sx>P.xm*.55){
   if(Math.abs(p.x)>P.xm-.08&&p.w<.4&&p.y>.6&&n>=6)detach(g,o,vx,vz);
   else if(n>=8)bend(g,o,-sx*.07,0,0,sx*.05)}}
 const hood=g.userData.fppHood;if(front&&hood&&n>=10)bend(g,hood,0,-.15,n>=20?-.45:-.18,.08);
 for(const{o,x,z}of P.L){if(!o.material.transparent||o.material===crack||n<8)continue;if(end?z*dir>.2:x*sx>.3){o.userData.mtdM=o.material;o.material=crack;D.glass.push(o)}}
 crumple(g,side);
 if(!end&&!g.userData.noRoll&&n>=16&&!D['door'+side]){D['door'+side]=1;const x=sx*((g.userData.bodyW||P.xm*2)/2+.02),skin=P.L.find(p=>p.w>1);
  add(g,.04,.6,1.05,x,.78,0,dm);if(skin){const d=add(g,.07,.65,1.1,x+sx*.04,.78,0,skin.o.material);d.updateMatrixWorld(true);drop(d,g,vx,vz);d.visible=false}}}

function sound(n){beep(70+Math.random()*30,.22,'square',.12);if(n>15){setTimeout(()=>beep(2400+Math.random()*900,.09,'triangle',.06),80);setTimeout(()=>beep(3100,.07,'triangle',.04),160)}}

/* nx,nz = arah dari mobil ke titik benturan (dunia); speed = kecepatan relatif m/s */
function impact(g,speed,nx,nz){const u=g.userData;if(typeof CHEAT!=='undefined'&&CHEAT.god&&(g===cars[0]||g===pl.car))return; // cheat Kebal: mobil pemain tidak rusak
 if(!g.visible||u.wrecked||speed<=4)return;
 const now=performance.now();if(now-(u.mtdT||0)<300)return;u.mtdT=now;
 const pct=Math.min(35,(speed*speed-16)*.11);
 if(u.mtd&&u.mtd.body!==u.t2g)restore(g);
 if(g===cars[0])(T2.dmg(g,pct),VX.hit({group:g,point:g.position},{dmg:0,quiet:1}));else VX.hit({group:g,point:g.position.clone().setY(g.position.y+1)},{dmg:pct*2.4,quiet:1});
 const a=g.rotation.y,f=nx*Math.sin(a)+nz*Math.cos(a),r=nx*Math.cos(a)-nz*Math.sin(a),side=Math.abs(f)>=Math.abs(r)?(f>0?'f':'b'):(r>0?'l':'r');
 const D=u.mtd||(u.mtd=blank(g));live.add(g);D.s[side]+=pct;
 visual(g,side,-nx*speed*.25,-nz*speed*.25);sound(pct);shake(pct*.015);
 if((side==='l'||side==='r')&&speed>17&&!u.noRoll&&!rolls.has(g))rolls.set(g,{a:0,w:(side==='l'?1:-1)*(speed-13)*.8,h:0,vy:(speed-17)*.35,base:g.position.y,set:null,idle:0});
 if(cond(g)<=0&&!u.wrecked)VX.hit({group:g,point:g.position},{dmg:9999})}

const blank=g=>({s:{f:0,b:0,l:0,r:0},lv:{},off:[],bent:[],add:[],geo:[],glass:[],body:g.userData.t2g,P:parts(g)});
function restore(g){for(let i=jobs.length;i--;)if(jobs[i].g===g)jobs.splice(i,1);const D=g.userData.mtd;if(D){
  for(const o of D.geo){o.geometry.dispose();o.geometry=o.userData.mtdG;delete o.userData.mtdG}
  for(const o of D.glass)o.material=o.userData.mtdM;for(const o of D.off){o.visible=true;delete o.userData.mtdOff}
  for(const o of D.bent){const b=o.userData.mtdB;o.position.copy(b.p);o.rotation.copy(b.r);delete o.userData.mtdB}
  for(const o of D.add)g.remove(o);delete g.userData.mtd}
 if(rolls.has(g)){g.rotation.z=0;g.position.y=rolls.get(g).base;rolls.delete(g)}live.delete(g)}

let fading=false;
const veil=document.createElement('div');veil.style.cssText='position:fixed;inset:0;background:#000;opacity:0;pointer-events:none;z-index:99999;transition:opacity 1.4s';document.body.appendChild(veil);
function faint(){if(fading)return;fading=true;veil.style.opacity=1;clearKeys();
 setTimeout(()=>{try{setCarFPP(false,true);pl.car=null;pl.seat=0;pl.g.visible=true;pl.tumble=null;pl.lying=false;spawnAtHome();sendNow()}catch(e){console.warn('[MTD]',e)}
  setTimeout(()=>{veil.style.opacity=0;fading=false;toast('🛏️ Kamu pingsan karena kecelakaan dan terbangun di kamar')},900)},1600)}

let slow=0;
const good=new WeakMap();
P3.post.push(dt=>{
 crumpleStep(2.5);
 if(pl.car){const c=pl.car,p=c.position;if(Number.isFinite(p.x+p.y+p.z+c.rotation.y))good.set(c,[p.x,p.y,p.z,c.rotation.y]);else{const k=good.get(c);if(k){p.set(k[0],k[1],k[2]);c.rotation.set(0,k[3],0);c.userData.v=0;rolls.delete(c)}}}
 for(const k of['hx','hz','cp','cr','vib','fov','sy'])if(!Number.isFinite(T2[k]))T2[k]=0;
 const me=cars[0],mu=me.userData;
 if(pl.car&&pl.car.userData.wrecked)faint();
 if(mu.wrecked&&mu.wkOwn&&mu.hp>0){VX.repair(me);restore(me)}
 for(const[g,R]of rolls){
  if(g.position.y!==R.set)R.base=g.position.y;
  R.vy-=14*dt;R.h=Math.max(0,R.h+R.vy*dt);const air=R.h>0;
  R.a+=R.w*dt;
  if(!air){R.w*=Math.pow(.18,dt);if(Math.abs(R.w)<2){const t=Math.round(R.a/(Math.PI/2))*Math.PI/2;R.a+=(t-R.a)*Math.min(1,dt*7);R.w*=.8}else if(Math.random()<dt*9){beep(55+Math.random()*40,.1,'sawtooth',.08);shake(.2)}}
  g.rotation.z=R.a;g.position.y=R.set=R.base+R.h+Math.abs(Math.sin(R.a))*1+(1-Math.cos(R.a))*.75;
  const still=!air&&Math.abs(R.w)<.1,upright=Math.cos(R.a)>.95;
  if(g===me&&pl.car===me&&!upright)mu.v=(mu.v||0)*Math.pow(.2,dt);
  if(still&&upright){g.rotation.z=0;g.position.y=R.base;rolls.delete(g)}
  else if(still&&(R.idle+=dt)>(pl.car===g?3:25)){g.rotation.z=0;g.position.y=R.base;rolls.delete(g)} // diderek
 }
 for(const d of deb){const p=d.m.position;d.t-=dt;if(d.vy||p.y>d.floor){d.vy-=14*dt;p.x+=d.vx*dt;p.y+=d.vy*dt;p.z+=d.vz*dt;d.m.rotation.x+=d.vy*dt;
   if(p.y<=d.floor){p.y=d.floor;d.vx*=.5;d.vz*=.5;d.vy=Math.abs(d.vy)>2?-d.vy*.3:0}}}
 while(deb.length&&deb[0].t<=0)S.remove(deb.shift().m);
 npcTick(dt);
 if((slow-=dt)>0)return;slow=.5;
 for(const g of live)if(cond(g)>=99.5)restore(g);
 // muat ulang game: tampilan mengikuti kondisi tersimpan
 if(me.visible&&!mu.mtd&&!mu.wrecked&&typeof mu.hp==='number'&&Number.isFinite(mu.hp)&&mu.hp<51){mu.mtd=blank(me);mu.mtd.s.f=mu.hp<26?30:20;live.add(me);visual(me,'f',0,0)}
});
/* ===== NPC: lepas kendali, menabrak lingkungan/mobil/bus, reaksi warga ===== */
const crash=new Map();let nextAcc=30+Math.random()*30,react=0;
for(const b of buses)b.g.userData.noRoll=1;
const px=()=>pl.car?pl.car.position.x:pl.x,pz=()=>pl.car?pl.car.position.z:pl.z;
function lose(t,vx,vz){if(crash.has(t)||crash.size>=(low?2:4)||t.g.userData.wrecked)return;trafficInit(t);t.ka=t.kl=t.lo=0;
 crash.set(t,{x:t.g.position.x,z:t.g.position.z,a:t.g.rotation.y,vx,vz,w:(Math.random()-.5)*3,idle:0})}
function onlookers(x,z){const n=performance.now();if(n-react<2500)return;react=n;
 for(const p of peds){if(p.dead||p.abd||p.sitSeat||!p.g.visible)continue;const dx=p.x-x,dz=p.z-z,d=Math.hypot(dx,dz);if(d>22)continue;
  p.speechTime=3;if(d<8){p.a=Math.atan2(dx,dz);p.sp=4;p.t=2.8;p.reactTime=2.2;p.reactCooldown=7}else{p.a=Math.atan2(-dx,-dz);p.sp=0;p.t=4}}}
function hitPair(g,o,c,sp,x,z){const l=Math.hypot(x,z)||1,nx=x/l,nz=z/l;impact(g,sp,nx,nz);impact(o,sp,-nx,-nz);onlookers(c.x,c.z);
 c.x-=nx*.25;c.z-=nz*.25;c.vx*=.35;c.vz*=.35;c.w+=(Math.random()-.5)*2}
function npcTick(dt){
 const mx=px(),mz=pz();
 if((nextAcc-=dt)<=0){nextAcc=45+Math.random()*60;
  const L=tr.filter(t=>{const d=Math.hypot(t.g.position.x-mx,t.g.position.z-mz);return d>18&&d<90&&(t.v||0)>.7&&!t.g.userData.wrecked});
  const t=L[Math.random()*L.length|0];if(t){const a=t.g.rotation.y+(Math.random()<.5?-1:1)*(.3+Math.random()*.4),v=15+Math.random()*5;lose(t,Math.sin(a)*v,Math.cos(a)*v);if(crash.has(t))beep(420,.35,'sawtooth',.04)}}
 for(const t of tr){const k=Math.hypot(t.ka||0,t.kl||0);if(k>=7&&!crash.has(t)){const x=t.ax?t.ka:t.kl,z=t.ax?t.kl:t.ka;lose(t,x,z)}} // terpental ditabrak pemain
 for(const b of buses)if(b.g.userData.wrecked)b.hold=Math.max(b.hold||0,1);
 for(const[t,c]of crash){const g=t.g;t.hold=Math.max(t.hold||0,1);
  if(Math.hypot(c.x-mx,c.z-mz)>160){crash.delete(t);continue}
  const sp=Math.hypot(c.vx,c.vz);
  if(sp>.5){const ox=c.x,oz=c.z;c.x+=c.vx*dt;c.z+=c.vz*dt;c.a+=c.w*dt;const k=Math.exp(-1.1*dt);c.vx*=k;c.vz*=k;c.w*=Math.exp(-2*dt);
   const fx=Math.sin(c.a),fz=Math.cos(c.a);
   for(const off of[1.35,-1.35]){const q={x:c.x+fx*off,y:g.position.y,z:c.z+fz*off},bx=q.x,bz=q.z; // bangunan, tiang, pagar, mobil parkir
    if(push(q,1.15)|pushVeh(q,1.15)){const dx=bx-q.x,dz=bz-q.z,l=Math.hypot(dx,dz);if(l<.03)continue;impact(g,sp,dx/l,dz/l);onlookers(ox,oz);c.x=ox;c.z=oz;c.vx*=-.2;c.vz*=-.2;break}}
   g.position.x=c.x;g.position.z=c.z;g.rotation.y=c.a;
   if(sp>7){let done=false;
    for(const o of tr)if(o!==t&&!o.g.userData.wrecked&&npcOverlap(g,o.g)){const ox2=o.g.position.x-c.x,oz2=o.g.position.z-c.z;lose(o,c.vx*.6,c.vz*.6);hitPair(g,o.g,c,sp,ox2,oz2);done=true;break}
    if(!done)for(const b of buses){const h=b.g.rotation.y;for(const no of TRX.bus.off){const dx=b.g.position.x+Math.sin(h)*no-c.x,dz=b.g.position.z+Math.cos(h)*no-c.z;
      if(dx*dx+dz*dz<9){b.hold=Math.max(b.hold||0,4);hitPair(g,b.g,c,sp,dx,dz);done=true;break}}if(done)break}}
  }else{g.position.x=c.x;g.position.z=c.z;g.rotation.y=c.a;
   if((c.idle+=dt)>8&&!rolls.has(g)){crash.delete(t);t.hold=0}}
 }}

setTimeout(()=>{try{VX.init()}catch(e){}},4000);
setTimeout(()=>{try{if(typeof R!=='undefined'&&R.compile){if(R.initTexture&&crack.map)R.initTexture(crack.map);const tmp=new THREE.Scene();tmp.fog=S.fog;tmp.add(new THREE.Mesh(eg,crack));R.compile(tmp,C)}}catch(e){}},6000); // kaca retak: shader & tekstur siap sebelum tabrakan pertama // siapkan asap/api sebelum tabrakan pertama
window.MTD={impact,cond,restore,rolled:g=>{const R=rolls.get(g);return!!R&&Math.cos(R.a)<.95}};
})();
