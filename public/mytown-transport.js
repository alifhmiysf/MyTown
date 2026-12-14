/* MyTown — Cabang tol layang ke pantai, kereta layang Sekolah Angker–Mountain Cafe, taksi kuning + halte */
window.__mtCam=()=>typeof C!=='undefined'?C:null; // kamera utama game (di dalam modul, nama C dipakai helper silinder)
(function(){'use strict';
function boot(){
if(!window.THREE||!window.P3||!P3.post||!P3.spot||typeof S==='undefined'||typeof pl==='undefined'||typeof floorY!=='function'||typeof FLY==='undefined'||typeof pathTo!=='function')return setTimeout(boot,500);
for(const[n,f]of[['tol',initToll],['kereta',initRail],['taksi',initTaxi]])try{f()}catch(e){console.error('[TRANSPORT] '+n,e)}
try{if(typeof R!=='undefined'&&R.render&&!R.__mtRide){const rr=R.render.bind(R);R.render=function(a,b){if(ride&&a===S){try{placeCam()}catch(e){}}return rr(a,b)};R.__mtRide=1}}catch(e){console.error('[RIDE] render',e)}
P3.post.push(tickRide)}
const M={},lm=c=>M[c]||(M[c]=new THREE.MeshLambertMaterial({color:c}));
const BOX=new THREE.BoxGeometry(1,1,1),CYL=new THREE.CylinderGeometry(.5,.5,1,12);
const mk=(p,geo,c,x,y,z,w,h,d,rx,ry,rz)=>{const o=new THREE.Mesh(geo,typeof c==='string'?lm(c):c);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx||0,ry||0,rz||0);o.userData.keep=true;p.add(o);return o};
const B=(p,c,x,y,z,w,h,d,rx,ry,rz)=>mk(p,BOX,c,x,y,z,w,h,d,rx,ry,rz),C=(p,c,x,y,z,r,h,rx,ry,rz)=>mk(p,CYL,c,x,y,z,r*2,h,r*2,rx,ry,rz);
const grp=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g};
function sign(p,text,w,h,x,y,z,ry,bg,fg){const c=document.createElement('canvas');c.width=512;c.height=Math.max(64,Math.round(512*h/w));const q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,c.width,c.height);q.strokeStyle=fg;q.lineWidth=8;q.strokeRect(6,6,c.width-12,c.height-12);q.fillStyle=fg;q.textAlign='center';q.textBaseline='middle';
 const L=text.split('\n');let fs=c.height/(L.length+.7);q.font='bold '+fs+'px Arial';const wd=Math.max(...L.map(l=>q.measureText(l).width));if(wd>470){fs*=470/wd;q.font='bold '+fs+'px Arial'}L.forEach((l,i)=>q.fillText(l,256,c.height/2+(i-(L.length-1)/2)*fs*1.15));
 const t=new THREE.CanvasTexture(c),m=new THREE.MeshBasicMaterial({map:t}),g=grp(p,x,y,z);g.rotation.y=ry;for(const s of[0,Math.PI]){const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);o.rotation.y=s;o.position.z=s?-.03:.03;o.userData.keep=true;g.add(o)}return g}
const say=t=>{try{toast(t)}catch(e){}},rp=n=>'Rp '+n.toLocaleString('id-ID');
const pay=n=>{if(money<n){say('💸 Uang tidak cukup: '+rp(n));return false}money-=n;return true};
const poi=(n,e,x,z,lo)=>{try{if(!POIS.some(p=>p.n===n))POIS.push({n,e,x,z,lo:lo||[0,-22],miniLabel:false})}catch(e2){}};
// ---------- sistem "sedang menumpang" (kereta & taksi) ----------
let ride=null,avatar=null;
const bar=document.createElement('div');bar.style.cssText='position:fixed;left:50%;bottom:120px;transform:translateX(-50%);z-index:30;display:none;gap:8px;flex-wrap:wrap;justify-content:center;width:max-content;max-width:94vw';document.body.appendChild(bar);
const button=(t,fn,p)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='padding:10px 16px;border:0;border-radius:999px;background:#f2c230;color:#1c1c1c;font:bold 14px sans-serif;cursor:pointer';b.onclick=()=>{b.blur();fn()};p.appendChild(b);return b};
const cam={az:0,el:.3,dist:14,view:0},VIEWS=['🎥 Bebas','➡️ Samping kanan','⬅️ Samping kiri','🦅 Dari atas','⬆️ Depan','💺 Dalam'];
let viewBtn=null;const ptr=new Map();
function setView(i){cam.view=i;const P2=Math.PI/2,v=[[.6,.3,14],[-P2,.14,14],[P2,.14,14],[0,1.45,30],[Math.PI,.2,16],[1.05,.08,0]][i];cam.az=i===5&&ride&&ride.inAz!==undefined?ride.inAz:v[0];cam.el=v[1];cam.dist=ride&&ride.dist&&i<5?ride.dist*(i===3?2:1):v[2];if(viewBtn)viewBtn.textContent=VIEWS[i]+' (C)'}
function orbit(dx,dy){if(cam.view&&cam.view<5){cam.view=0;if(viewBtn)viewBtn.textContent=VIEWS[0]+' (C)'}cam.az-=dx;cam.el=Math.max(cam.view===5?-1:-.12,Math.min(cam.view===5?1:1.5,cam.el+dy))}
const zoom=k=>{cam.dist=Math.max(4,Math.min(45,cam.dist*k))};
const onCanvas=e=>e.target&&e.target.tagName==='CANVAS';
addEventListener('mousemove',e=>{if(ride&&(document.pointerLockElement||(e.buttons&1&&onCanvas(e)))&&Math.abs(e.movementX)<300&&Math.abs(e.movementY)<300)orbit(e.movementX*.0045,e.movementY*.0035)});
addEventListener('pointerdown',e=>{if(ride&&e.pointerType==='touch'&&onCanvas(e))ptr.set(e.pointerId,[e.clientX,e.clientY])},true);
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>ptr.delete(e.pointerId),true);
addEventListener('pointermove',e=>{const q=ptr.get(e.pointerId);if(!ride||!q)return;const nx=e.clientX,ny=e.clientY;
 if(ptr.size===1)orbit((nx-q[0])*.007,(ny-q[1])*.005);else{const o=[...ptr.entries()].find(a=>a[0]!==e.pointerId)[1],d0=Math.hypot(q[0]-o[0],q[1]-o[1]),d1=Math.hypot(nx-o[0],ny-o[1]);if(d1>5)zoom(d0/d1)}ptr.set(e.pointerId,[nx,ny])},true);
addEventListener('wheel',e=>{if(!ride)return;e.preventDefault();e.stopImmediatePropagation();zoom(e.deltaY>0?1.12:.89)},{capture:true,passive:false});
function placeCam(){const G=window.__mtCam();if(!G||!ride)return;const v=ride.seat.getWorldPosition(new THREE.Vector3()),a=ride.heading()+cam.az+Math.PI,ce=Math.cos(cam.el),se=Math.sin(cam.el);
 if(cam.view===5){const h=ride.heading()+cam.az;const e=ride.eye?ride.eye():new THREE.Vector3(v.x,v.y+1.25,v.z);G.position.copy(e);G.lookAt(e.x+Math.sin(h)*ce*10,e.y-se*10,e.z+Math.cos(h)*ce*10);return}
 G.position.set(v.x+Math.sin(a)*ce*cam.dist,Math.max(.6,v.y+1+se*cam.dist),v.z+Math.cos(a)*ce*cam.dist);G.lookAt(v.x,v.y+.8,v.z)}
function startRide(r){ride=r;bar.innerHTML='';for(const[t,fn]of r.buttons)button(t,fn,bar);viewBtn=button('',()=>setView((cam.view+1)%VIEWS.length),bar);button('＋',()=>zoom(.8),bar);button('－',()=>zoom(1.25),bar);ptr.clear();setView(0);bar.style.display='flex';P3.busy=true;
 try{if(typeof human==='function'){avatar=human(playerLook(myGender,myShirt));try{MT_FASHION.dress(avatar,wardrobeState.worn,{colors:wardrobeState.colors,glassesOff:!!wardrobeState.glassesOff,shadow:false})}catch(e){}
  const u=avatar.userData;u.hL.rotation.x=u.hR.rotation.x=-1.45;u.kL.rotation.x=u.kR.rotation.x=1.4;u.sL.rotation.x=u.sR.rotation.x=-.3;r.seat.add(avatar)}}catch(e){avatar=null}}
function endRide(x,z,msg){if(!ride)return;if(avatar){try{MT_FASHION.release(avatar)}catch(e){}ride.seat.remove(avatar);avatar=null}try{yaw=ride.heading()}catch(e){}ride=null;bar.style.display='none';P3.busy=false;
 try{if(!BF.on&&BF.lock<900)BF.lock=0}catch(e){}pl.x=x;pl.z=z;pl.y=floorY(x,z);pl.vy=0;pl.g.visible=true;pl.g.position.set(x,pl.y,z);if(msg)say(msg)}
const TAXI={on:false,r:null,v:0}; // suara mesin taksi (taxi.mp3 lewat GA.loop): aktif hanya selama perjalanan taksi berlangsung, berhenti saat turun/selesai
function tickRide(dt){if(TAXI.on){const act=!!ride&&TAXI.r===ride;try{GA.loop('taxi',act?.22+.42*Math.min(1,TAXI.v/26):0,dt,act?4:9)}catch(e){}if(!act)TAXI.on=false}
 if(!ride)return;try{BF.lock=Math.max(BF.lock,3)}catch(e){}pl.running=false;pl.vy=0;pl.g.visible=false;try{ride.update(dt)}catch(e){if(!ride._e){ride._e=1;console.error('[RIDE]',e)}}if(ride){if(avatar){avatar.visible=cam.view!==5;const u=avatar.userData;u.hL.rotation.x=u.hR.rotation.x=-1.45;u.kL.rotation.x=u.kR.rotation.x=1.4}placeCam()}}
addEventListener('keydown',e=>{if(ride&&(e.code==='KeyE'||e.code==='Space'||e.code==='KeyC')){if(e.code==='KeyC'&&!e.repeat)setView((cam.view+1)%VIEWS.length);e.preventDefault();e.stopImmediatePropagation();if(e.code==='KeyE'&&!e.repeat)ride.buttons[0][1]()}},true);

// ================= CABANG TOL LAYANG ke PANTAI =================
function initToll(){
 // cabang layang dari tol utama (z=342) lurus ke utara di atas jalan tengah x=304, turun di tepi utara kota
 const X=304,ZS=14,ZF=300,Z1=342,H=22,HW=6,el=z=>z>=ZF?H:Math.max(.04,H*(z-ZS)/(ZF-ZS));
 const q0=FLY.q;FLY.q=(x,z)=>{const a=q0(x,z);if(z<ZS||z>Z1||Math.abs(x-X)>14)return a;const d=Math.abs(x-X);if(a&&a.d<d)return a;return{d,px:X,pz:z,s:Z1-z,y:el(z)}};
 TRAFFIC_BLOCK.push({x0:296,x1:312,z0:ZS,z1:66,ea:null,ez:null});
 const g=grp(S),pos=[],side=[],uv=[],ix=[],six=[];const zs=[];for(let z=ZS;z<336.5;z+=4)zs.push(z);zs.push(336.5);
 zs.forEach(z=>{const y=el(z);pos.push(X-HW,y+.03,z,X+HW,y+.03,z);uv.push(z/10,0,z/10,1);side.push(X-HW,y,z,X+HW,y,z,X-HW,Math.max(0,y-.55),z,X+HW,Math.max(0,y-.55),z)});
 for(let i=0;i<zs.length-1;i++){const a=i*2,c=i*4;ix.push(a,a+2,a+1,a+1,a+2,a+3);six.push(c,c+2,c+4,c+2,c+6,c+4,c+1,c+5,c+3,c+3,c+5,c+7,c+2,c+3,c+6,c+3,c+7,c+6)}
 const geo=(p,i,u)=>{const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.Float32BufferAttribute(p,3));if(u)b.setAttribute('uv',new THREE.Float32BufferAttribute(u,2));b.setIndex(i);b.computeVertexNormals();return b};
 const tx=new THREE.CanvasTexture(tolCv);tx.wrapS=THREE.RepeatWrapping;
 for(const o of[new THREE.Mesh(geo(pos,ix,uv),new THREE.MeshLambertMaterial({map:tx,side:THREE.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})),new THREE.Mesh(geo(side,six),new THREE.MeshLambertMaterial({color:0xa9adb5,side:THREE.DoubleSide}))]){o.userData.keep=true;o.frustumCulled=false;g.add(o)}
 for(let i=0;i<zs.length-1;i++){const a=zs[i],b=zs[i+1],ya=el(a),yb=el(b),L=Math.hypot(b-a,yb-ya);for(const s of[-1,1])B(g,'#a9adb5',X+s*5.9,(ya+yb)/2+.45,(a+b)/2,.25,.9,L+.2,Math.atan2(ya-yb,b-a))}
 // tiang cabang tol: TIDAK lagi di tengah jalan x=304. Portal di tepi jalan (x=304±10.6, di luar badan jalan) + balok kepala melintang di bawah dek (bukaan bersih 21 m); jarak bebas bawah balok ≥ 2.6 m
 let last=0;for(let z=54;z<330;z+=4){const h=el(z)-.55,cross=Math.abs(z-Math.round(z/76)*76)<11;if(h>3.3&&!cross&&z-last>=26){for(const s of[-1,1]){B(g,'#c9ccd2',X+s*10.6,h/2,z,1.3,h,1.3);addWallCollider(X+s*10.6,z,1.3,1.3,h-1.2)}B(g,'#c9ccd2',X,h-.4,z,23,.7,1.5);B(g,'#b9bdc5',X,h-.74,z,12.4,.16,1.2);last=z}}

 for(let z=40;z<320;z+=26)for(const s of[-1,1]){C(g,'#2c3038',X+s*5.6,el(z)+2.6,z,.11,5.2);B(g,new THREE.MeshBasicMaterial({color:'#fff0c0'}),X+s*5.3,el(z)+5.2,z,.7,.2,.45)}
 // dinding bawah ramp yang rendah agar tidak bisa ditembus dari samping
 for(let z=28;z<52;z+=3){const h=el(z)-.8;if(h<.3)continue;for(const s of[-1,1]){B(g,'#8d9199',X+s*5.85,h/2,z+1.5,.3,h,3);addWallCollider(X+s*5.85,z+1.5,.3,3,h)}}
 sign(g,'⬆ JALAN TOL MYTOWN\nBarat · Timur',9,2,X,el(34)+5.6,34,0,'#0d6b3d','#ffffff');for(const s of[-1,1])C(g,'#555a63',X+s*5.6,(el(34)+5)/2,34,.14,el(34)+5);
 sign(g,'⬅ Tol Barat      Tol Timur ➡\nKota Utara lurus',10,2,X,H+5.4,318,0,'#0d6b3d','#ffffff');for(const s of[-1,1])C(g,'#555a63',X+s*5.6,H+3,318,.14,6);
 // gerbang e-toll
 const GZ=66,gy=el(GZ),FARE=15000,gate=grp(g,X,gy,GZ),arms=[];
 for(const s of[-1,1]){B(gate,'#d5d9de',s*6.4,2.6,0,.5,6.4,.7);B(gate,'#2c5fa0',s*6.4,.9,1.2,.9,1.8,1.2);B(gate,'#f2c230',s*5.7,.55,0,.5,1.4,.5);
  const piv=grp(gate,s*5.6,1.15,0);for(let i=0;i<6;i++)B(piv,i%2?'#f4f4f4':'#d8262b',-s*(.45+i*.9),0,0,.9,.14,.14);arms.push([piv,s])}
 B(gate,'#e3e6ea',0,5.9,0,14.2,.45,4.6);B(gate,'#0d6b3d',0,6.55,0,13.6,.9,.3);sign(gate,'GERBANG E-TOLL UTARA · '+rp(FARE),12.8,1,0,6.55,.2,0,'#0d6b3d','#ffffff');
 const lampG=new THREE.MeshBasicMaterial({color:'#ff3b30'});for(const s of[-3,3])B(gate,lampG,s,5.3,.3,1.2,.8,.15);
 let pz=null,open=0,paid=-1e9;
 P3.post.push(dt=>{const o=pl.car?pl.car.position:pl,on=Math.abs(o.x-X)<HW+1&&Math.abs(o.y-el(o.z))<2.6,near=on&&Math.abs(o.z-GZ)<16;
  if(on&&pz!==null&&(pz-GZ)*(o.z-GZ)<=0&&pz!==o.z&&Math.abs(o.z-pz)<8&&performance.now()-paid>6000){paid=performance.now();if(money>=FARE){money-=FARE;say('💳 E-Toll '+rp(FARE)+' terbayar')}else say('⚠️ Saldo e-toll kurang, palang dibuka sebagai dispensasi')}
  pz=o.z;open+=((near?1:0)-open)*Math.min(1,dt*7);for(const[p,s]of arms)p.rotation.z=-s*1.45*open;lampG.color.set(open>.6?'#30e070':'#ff3b30')});
 poi('Gerbang E-Toll Utara','🛣️',X,GZ,[0,28])}

// ================= KERETA LAYANG Sekolah Angker – Mountain Cafe =================
function initRail(){
 const RY=9.5,PY=RY+1.15,R=26,XE=380,ZT=-48,pts=[[-16,-22],[-16,430]];
 const arc=(cx,cz,a0,a1)=>{for(let i=1;i<=32;i++){const a=a0+(a1-a0)*i/32;pts.push([cx+Math.cos(a)*R,cz+Math.sin(a)*R])}};
 // lingkaran tertutup: barat (x=-16) -> selatan (Mountain Cafe, z=456) -> timur lewat kota (x=380) -> utara (z=-48) -> kembali ke Sekolah Angker
 arc(10,430,Math.PI,Math.PI/2);pts.push([XE-R,456]);arc(XE-R,430,Math.PI/2,0);pts.push([XE,ZT+R]);arc(XE-R,ZT+R,0,-Math.PI/2);pts.push([10,ZT]);arc(10,ZT+R,-Math.PI/2,-Math.PI);pts.push([-16,-22]);
 const S0=[0];for(let i=1;i<pts.length;i++)S0.push(S0[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const LEN=S0[S0.length-1];
 const at=s=>{s=((s%LEN)+LEN)%LEN;let i=1;while(i<pts.length-1&&S0[i]<s)i++;const a=pts[i-1],b=pts[i],t=(s-S0[i-1])/(S0[i]-S0[i-1]);return{x:a[0]+(b[0]-a[0])*t,z:a[1]+(b[1]-a[1])*t,a:Math.atan2(b[0]-a[0],b[1]-a[1])}};
 const g=grp(S);
 const iA=pts.findIndex(q=>Math.abs(q[0]-10)<1e-6&&Math.abs(q[1]-456)<1e-6),sMC=S0[iA]+86;
 const inst=(col,arr)=>{if(!arr.length)return;const m=new THREE.InstancedMesh(BOX,lm(col),arr.length),o=new THREE.Object3D();arr.forEach((a,i)=>{o.position.set(a[0],a[1],a[2]);o.rotation.set(0,a[6],0);o.scale.set(a[3],a[4],a[5]);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true;m.frustumCulled=false;m.userData.keep=true;g.add(m)};
 const bed=[],rl=[],gd=[],sl=[];
 for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],L=S0[i]-S0[i-1],h=Math.atan2(b[0]-a[0],b[1]-a[1]),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2,c=Math.cos(h),n=Math.sin(h),P=(lx,ly,lz,w,hh,d)=>[cx+lx*c+lz*n,RY+ly,cz-lx*n+lz*c,w,hh,d,h];
  bed.push(P(0,-.45,0,3,.5,L+.15));for(const s of[-.75,.75])rl.push(P(s,0,0,.12,.18,L+.1));for(let z=-L/2+.3;z<L/2;z+=1.2)sl.push(P(0,-.12,z,2.3,.12,.4));for(const s of[-1.55,1.55])gd.push(P(s,-.3,0,.12,.55,L+.15))}
 inst('#8d9199',bed);inst('#aeb4bc',rl);inst('#624b37',sl);inst('#3f6a4a',gd);
 for(let s=8;s<LEN;s+=22){const p=at(s),ew=Math.abs(p.z-456)<2&&p.x>-6&&p.x<XE+2,ns=Math.abs(p.x-XE)<2&&p.z>-6&&p.z<460,x76=v=>Math.abs((((v+38)%76)+76)%76-38)<11;
  if(ew||ns){if(ew?x76(p.x):x76(p.z))continue;for(const k of[-8.6,8.6]){const px=ns?p.x+k:p.x,pz=ew?p.z+k:p.z;C(g,'#b6bac0',px,(RY-.6)/2,pz,.45,RY-.6);addWallCollider(px,pz,.9,.9,RY-1)}B(g,'#b6bac0',p.x,RY-1,p.z,ns?18.2:1,.7,ew?18.2:1)}
  else{const h=RY-.7;C(g,'#b6bac0',p.x,h/2,p.z,.65,h);B(g,'#b6bac0',p.x,h,p.z,3.4,.5,1.2,0,p.a);addWallCollider(p.x,p.z,1.3,1.3,h-.5)}}
 // ---- stasiun: peron bisa dipijak + tangga beton penuh (tanpa celah) ----
 const ST=[{n:'Sekolah Angker',s:12,ax:'z',x0:-16,z0:-10,V:4.6,sv:[2.2,4.6],d:1},
           {n:'Transit Barat',s:174,ax:'z',x0:-16,z0:152,V:4.6,sv:[2.2,4.6],d:1},
           {n:'Mountain Cafe',s:sMC,ax:'x',x0:96,z0:456,V:11.6,sv:[9.2,11.6],d:-1}];
 const HU=10,T=1.65;
 for(const st of ST){
  const W=(u,v)=>st.ax==='z'?[st.x0+v,st.z0+u]:[st.x0+u,st.z0+v];
  // kotak di koordinat stasiun (u = searah rel, v = menjauhi rel)
  const box=(c,u,v,y,du,dv,h)=>{const[x,z]=W(u,v);return B(g,c,x,y,z,st.ax==='z'?dv:du,h,st.ax==='z'?du:dv)};
  const col=(u,v,du,dv,top,y0)=>{const[x,z]=W(u,v);addWallCollider(x,z,st.ax==='z'?dv:du,st.ax==='z'?du:dv,top,y0||0)};
  const surf=(u0,u1,v0,v1,o)=>{const a=W(u0,v0),b=W(u1,v1);WALKSURF.push(Object.assign({x0:Math.min(a[0],b[0]),x1:Math.max(a[0],b[0]),z0:Math.min(a[1],b[1]),z1:Math.max(a[1],b[1])},o))};
  // peron
  box('#c9c3b0',0,(T+st.V)/2,PY-.2,HU*2,st.V-T,.4);box('#f2c230',0,T+.3,PY+.01,HU*2,.3,.03);
  surf(-HU,HU,T,st.V,{y:PY});
  for(const u of[-8,0,8]){const v=st.V-.35;box('#8d9199',u,v,(PY-.4)/2,.45,.45,PY-.4);col(u,v,.45,.45,PY-.6);box('#d5d9de',u,v,PY+1.6,.16,.16,3.2)}
  box('#8c3f2e',0,(T+st.V)/2+.2,PY+3.3,HU*2+.6,st.V-T,.18);
  for(const u of[-6,0,6]){const[x,z]=W(u,(T+st.V)/2);B(g,new THREE.MeshBasicMaterial({color:'#fff2c4'}),x,PY+3.18,z,.5,.06,.5)}
  // pagar pengaman (berikut tabrakan) - sisakan bukaan ke tangga
  const rail=(u,v,du,dv)=>{box('#2f6b47',u,v,PY+1.05,du,dv,.1);box('#2f6b47',u,v,PY+.55,du,dv,.06);const L=Math.max(du,dv),n=Math.ceil(L/1.6);for(let i=0;i<=n;i++){const q=-L/2+i*L/n;box('#2f6b47',u+(du>dv?q:0),v+(dv>=du?q:0),PY+.52,.08,.08,1.05)}col(u,v,du,dv,PY+1.2,PY-.3)};
  rail(0,st.V,HU*2,.12);rail(0,T,HU*2,.12);
  rail(-st.d*HU,(T+st.V)/2,.12,st.V-T);                                  // ujung tertutup
  if(st.sv[0]-T>.3)rail(st.d*HU,(T+st.sv[0])/2,.12,st.sv[0]-T);           // ujung sisi tangga
  // tangga
  const uTop=st.d*HU,RUN=19,uBot=uTop+st.d*RUN,[bx,bz]=W(uBot+st.d*.5,(st.sv[0]+st.sv[1])/2),gy=floorY(bx,bz),n=Math.round((PY-gy)/.18),vc=(st.sv[0]+st.sv[1])/2,wd=st.sv[1]-st.sv[0];
  for(let i=0;i<n;i++){const top=PY-(i+1)*(PY-gy)/(n+1),u=uTop+st.d*(i+.5)*RUN/n;box(i%2?'#b9bcb4':'#adb0a8',u,vc,top/2,RUN/n+.01,wd,top);box('#e8c23a',u+st.d*(RUN/n/2-.04),vc,top+.005,.07,wd,.012)}
  {const lo=Math.min(uTop,uBot),hi=Math.max(uTop,uBot);surf(lo,hi,st.sv[0],st.sv[1],{axis:st.ax,a:st.d>0?PY:gy,b:st.d>0?gy:PY})}
  for(const v of st.sv){const L=Math.hypot(RUN,PY-gy),mid=(uTop+uBot)/2,[x,z]=W(mid,v),tilt=Math.atan2(PY-gy,RUN)*st.d,h=grp(g,x,(PY+gy)/2+1.05,z);
   if(st.ax==='x')h.rotation.y=Math.PI/2;B(h,'#2f6b47',0,0,0,.1,.1,L,tilt);
   for(let i=0;i<=10;i++){const u=uTop+st.d*RUN*i/10,y=PY-(PY-gy)*i/10;box('#2f6b47',u,v,y+.5,.09,.09,1.1)}
   for(let i=0;i<13;i++){const u=uTop+st.d*RUN*(i+.5)/13,top=PY-(PY-gy)*i/13;col(u,v+(v===st.sv[0]?-.08:.08),RUN/13,.16,top+1.1,0)}}
  // papan nama
  const ry=st.ax==='z'?Math.PI/2:0;{const[x,z]=W(0,st.V-.3);sign(g,'🚉 STASIUN '+st.n.toUpperCase(),7,.9,x,PY+2.6,z,ry,'#1f4a36','#ffffff')}
  {const[x,z]=W(uBot+st.d*1.2,st.sv[1]+.6);sign(g,'⬆ KERETA LAYANG\n'+st.n,2.8,1.2,x,gy+2.3,z,ry,'#1f4a36','#ffe28a');C(g,'#555a63',x,gy+.85,z,.08,1.7)}
  st.stand=W(0,(T+Math.min(st.V,4.4))/2+.2);
  P3.spot({x:st.stand[0],z:st.stand[1],r:5,label:'Naik kereta layang · '+st.n+' (Rp 25.000)',when:()=>pl.y>PY-1,fn:()=>board(st)});
  P3.spot({x:bx,z:bz,r:2.6,label:'Stasiun '+st.n+' · naik tangga ke peron',when:()=>pl.y<gy+1.5,fn:()=>say('⬆ Jalan menaiki tangga, lalu tunggu kereta di peron')});
  poi('Kereta: '+st.n,'🚆',bx,bz,[0,28])}
 // ---- rangkaian kereta ----
 const glass=new THREE.MeshLambertMaterial({color:'#bfe8ff',transparent:true,opacity:.22,depthWrite:false,side:THREE.DoubleSide}),
  dark=new THREE.MeshLambertMaterial({color:'#12202c',emissive:'#0a1622'}),lamp=new THREE.MeshBasicMaterial({color:'#fff4c0'}),tail=new THREE.MeshBasicMaterial({color:'#ff2a1a'}),strip=new THREE.MeshBasicMaterial({color:'#fdf6dc'});
 const RED='#c4202a',WHITE='#eef0f2',GREY='#3a3f46',L=8.6,wheels=[];
 // hidung aerodinamis: profil samping yang diekstrusi
 const sh=new THREE.Shape();sh.moveTo(0,.55);sh.lineTo(2.2,.55);sh.quadraticCurveTo(2.95,.7,2.95,1.35);sh.quadraticCurveTo(2.9,1.85,2.3,2.05);sh.lineTo(1.05,3.25);sh.quadraticCurveTo(.75,3.5,0,3.52);sh.lineTo(0,.55);
 const noseGeo=new THREE.ExtrudeGeometry(sh,{depth:2.5,bevelEnabled:true,bevelSize:.07,bevelThickness:.1,bevelSegments:3,curveSegments:10});noseGeo.translate(0,0,-1.25);noseGeo.rotateY(-Math.PI/2);
 function nose(c,end){const n=grp(c,0,0,end*L/2);if(end<0)n.rotation.y=Math.PI;const o=new THREE.Mesh(noseGeo,lm(RED));o.userData.keep=true;n.add(o);
  const tilt=-Math.atan2(1.25,1.2);                        // kaca depan mengikuti kemiringan
  B(n,dark,0,2.73,1.75,2.25,.07,1.55,-tilt);B(n,RED,0,2.75,1.76,.09,.1,1.6,-tilt);for(const x of[-.55,.55])B(n,GREY,x,2.62,1.93,.04,.04,.9,-tilt);
  for(const x of[-1.34,1.34]){B(n,dark,x,2.45,.55,.05,.75,.8);B(n,WHITE,x,1.45,1.25,.05,.22,2.4);B(n,lamp,x*.62,1.38,2.93,.36,.24,.1);B(n,tail,x*.62,1.08,2.93,.3,.1,.1)}
  B(n,GREY,0,2.05,-.14,.95,1.95,.04);B(n,dark,0,2.45,-.17,.7,.75,.02);sign(n,'MYTOWN EXPRESS',1.9,.3,0,3.05,-.18,0,'#12202c','#ffd36a'); // pintu kabin masinis
  B(n,lamp,0,3.33,1.02,.5,.14,.12);B(n,WHITE,0,1.55,2.93,.9,.34,.06);sign(n,'MT-01',.8,.3,0,1.55,2.99,0,'#eef0f2','#1c1c1c');
  B(n,GREY,0,.62,2.55,2.6,.3,.55);B(n,'#f2c230',0,.42,2.75,2.3,.1,.3);for(const x of[-.9,-.45,0,.45,.9])B(n,GREY,x,.3,2.7,.08,.3,.1,-.4);C(n,'#55585a',0,.7,3,.14,.35,Math.PI/2);
  for(const x of[-1.55,1.55]){B(n,GREY,x*.95,2.2,.15,.2,.06,.06);B(n,dark,x,2.2,.2,.08,.45,.26)}}
 const roofGeo=new THREE.CylinderGeometry(1,1,1,20,1,false,-Math.PI/2,Math.PI);roofGeo.rotateX(-Math.PI/2);
 function mkCar(end){const c=grp(g),h=L/2;
  B(c,GREY,0,.68,0,2.4,.26,L);B(c,'#6b6f76',0,.95,0,2.62,.2,L);                 // rangka & lantai (atas 1.05)
  for(const x of[-1.34,1.34]){B(c,RED,x,1.36,0,.1,.9,L);B(c,WHITE,x*1.03,1.76,0,.08,.14,L);B(c,'#f2c230',x*1.05,1.02,0,.06,.07,L);
   B(c,RED,x,3.1,0,.1,.3,L);B(c,glass,x,2.37,0,.03,1.16,L-.2);
   for(const z of[-h+.1,-2.75,-1.35,.05,1.45,2.75,h-.1])B(c,GREY,x*1.02,2.37,z,.08,1.18,.1);
   for(const z of[-2.05,2.1]){B(c,'#d8dade',x*1.03,2.0,z,.03,1.9,.04);B(c,'#f2c230',x*1.06,1.9,z-.12,.03,.3,.05);B(c,'#f2c230',x*1.06,1.9,z+.12,.03,.3,.05)}
   const sgn=sign(c,'MYTOWN EXPRESS',2.6,.42,x*1.06,1.36,.35,Math.PI/2,'#c4202a','#ffffff')}
  const roof=new THREE.Mesh(roofGeo,lm('#d9dce0'));roof.position.y=3.22;roof.scale.set(1.39,.42,L);roof.userData.keep=true;c.add(roof);
  B(c,WHITE,0,3.22,0,2.72,.08,L);for(const z of[-2,2]){B(c,'#8a8f96',0,3.72,z,1.5,.22,1.7);for(const x of[-.4,.4])C(c,GREY,x,3.85,z,.3,.05)}
  for(const x of[-.55,.55]){B(c,strip,x,3.15,0,.16,.04,L-1);C(c,'#d8dade',x,2.95,0,.025,L-.8,Math.PI/2);for(let z=-3;z<=3;z+=1.5)C(c,'#d8dade',x,3.07,z,.02,.25)}
  for(const e of[-1,1]){if(e===end)continue;for(const x of[-.98,.98])B(c,RED,x,2.15,e*h,.7,2.2,.1);B(c,RED,0,3.1,e*h,2.7,.3,.1);B(c,'#22262b',0,2.05,e*(h+.2),1.3,2.2,.35)}
  for(const z of[-3,-1.6,-.2,1.2,2.6])for(const x of[-.82,.82]){B(c,'#8a8f96',x,1.27,z,.12,.44,.12);B(c,'#2457a6',x,1.55,z,.62,.14,.6);B(c,'#2457a6',x,2.02,z-.3,.62,.82,.12);B(c,'#f2c230',x,2.46,z-.3,.62,.06,.14)}
  for(const z of[-2.8,2.8]){B(c,'#1d1f23',0,.45,z,1.9,.24,2);for(const x of[-.78,.78]){B(c,GREY,x*1.3,.45,z,.14,.2,1.9);for(const q of[-.6,.6]){const w=grp(c,x,.42,z+q);C(w,'#55585a',0,0,0,.33,.14,0,0,Math.PI/2);B(w,'#c8ccd0',x>0?.08:-.08,0,0,.02,.5,.07);wheels.push(w)}}}
  nose(c,end);return c}
 const cars=[mkCar(1),mkCar(-1)],seat=grp(cars[0],.82,.82,1.2);
 let s=12,dir=1,wait=10,cur=0,v=0;
 const place=()=>cars.forEach((c,i)=>{const m=s+(i?-4.55:4.55),a=at(m+2.8),b=at(m-2.8);c.position.set((a.x+b.x)/2,RY+.1,(a.z+b.z)/2);c.rotation.y=Math.atan2(a.x-b.x,a.z-b.z)});
 function board(st){if(ride)return;if(!(wait>0&&ST[cur]===st)){say('🚆 Kereta belum tiba di '+st.n+'. Tunggu di peron, ya.');return}
  if(!pay(25000))return;wait=Math.max(wait,3);
  startRide({seat,eye:()=>cars[0].localToWorld(new THREE.Vector3(0,2.75,.6)),heading:()=>cars[0].rotation.y,buttons:[['🚪 Turun (E)',()=>{if(wait>0){const t=ST[cur];endRide(t.stand[0],t.stand[1],'🚉 Tiba di '+t.n);pl.y=PY;pl.g.position.y=PY}else say('Tunggu kereta berhenti di stasiun')}]],
   update(){cars[0].updateMatrixWorld(true);const p=seat.getWorldPosition(new THREE.Vector3());pl.x=p.x;pl.z=p.z;pl.y=p.y;pl.ang=cars[0].rotation.y}});say('🎫 Geser layar/mouse untuk melihat sekitar · C ganti sudut pandang')}
 P3.post.push(dt=>{dt=Math.min(dt,.05);if(wait>0){wait-=dt;v=0}else{
   let i=ST.findIndex(q=>q.s>s+.01);const d=i<0?ST[0].s+LEN-s:ST[i].s-s;if(i<0)i=0;
   v=Math.min(v+4*dt,14,Math.max(1.2,Math.sqrt(6*d)));
   if(v*dt>=d){s=ST[i].s;cur=i;wait=10;if(ride&&ride.seat===seat)say('🚉 '+ST[i].n+' — tekan E untuk turun')}else{s+=v*dt;if(s>=LEN)s-=LEN}
   for(const w of wheels)w.rotation.x+=v*dt/.33}
  place()});place()}

// ================= TAKSI KUNING + HALTE =================
function initTaxi(){
 const D=[[532,0],[532,-8]],MIL=[...D,[560,-60],[620,-120],[700,-190],[735,-195]];
 // n, x, z halte, via = jalur dari jalan kota ke halte
 const H=[
  ['Rumah Kita','🏠',38,295],['Sekolah Angker','🏫',14,-28,[[0,0],[10,-12]]],['Stasiun Barat','🚉',164,162],['Stasiun Timur','🚉',446,162],
  ['Mountain Cafe','⛰️',136,465],['Pantai · Warung & Es Krim','🍜',290,617],['Rumah Jepang','🌸',534,599],['Downtown','🏙️',313,295],
  ['Pusat Kota Barat','🏪',86,314],['Eiffel Plaza','🗼',342,162],['Bioskop & Hiburan','🎬',465,162],['Karnaval','🎡',599,10],
  ['Toko Tani (Pertanian)','🌾',522,-106,[...D,[540,-70]]],['Zona Militer','🪖',780,-250,[...MIL,[770,-236]]],['Hutan & Danau','🌲',86,162]
 ].map(([n,e,x,z,via])=>({n,e,x,z,via:via||[snapSt(x,z)]}));
 for(const h of H){ // geser halte bila menimpa bangunan
  if(typeof push==='function'){const free=(x,z)=>!push({x,z,y:floorY(x,z),h:1.8},1.3);if(!free(h.x,h.z))search:for(let r=2;r<=14;r+=2)for(let a=0;a<12;a++){const x=h.x+Math.cos(a*.524)*r,z=h.z+Math.sin(a*.524)*r;if(free(x,z)){h.x=x;h.z=z;break search}}}
  const y=floorY(h.x,h.z),g=grp(S,h.x,y,h.z),road=h.via[h.via.length-1];g.rotation.y=Math.atan2(road[0]-h.x,road[1]-h.z);
  B(g,'#9a9ea6',0,.04,0,4.6,.08,2.6);for(const s of[-2,2])C(g,'#55585a',s,1.35,-1,.08,2.7);B(g,'#f2c230',0,2.75,-.3,4.8,.16,2.2);B(g,'#2b2d33',0,2.64,-.3,4.82,.08,2.22);
  B(g,'#8a5a35',0,.55,-.8,2.8,.1,.5);for(const s of[-1.2,1.2])B(g,'#3a3f46',s,.28,-.8,.1,.5,.4);
  sign(g,'🚕 HALTE TAKSI\n'+h.n,3.6,.95,0,2.05,-1.02,0,'#f2c230','#1c1c1c');
  P3.spot({x:h.x,z:h.z,r:3.4,label:'Panggil taksi · '+h.n,fn:()=>menu(h)});poi('Halte '+h.n,'🚕',h.x,h.z)}
 // mobil taksi: bodi membulat hasil ekstrusi profil samping
 const car=grp(S);car.visible=false;const wheels=[],people=grp(car);
 const solid=(o)=>{o.userData.keep=true;return o};
 function prism(shape,width,bevel,mat_){const g0=new THREE.ExtrudeGeometry(shape,{depth:width-bevel*2,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelOffset:-bevel,bevelSegments:4,curveSegments:14});g0.translate(0,0,-(width-bevel*2)/2);g0.rotateY(-Math.PI/2);const o=solid(new THREE.Mesh(g0,mat_));car.add(o);return o}
 const paint=new THREE.MeshPhongMaterial({color:'#ffc50a',shininess:90,specular:'#777766'}),chrome=new THREE.MeshPhongMaterial({color:'#d5d9de',shininess:120,specular:'#ffffff'}),
  glass=new THREE.MeshPhongMaterial({color:'#bfe4ff',transparent:true,opacity:.16,shininess:140,specular:'#ffffff',depthWrite:false,side:THREE.DoubleSide});
 {const sh=new THREE.Shape();                                   // bodi bawah dengan lengkung roda
  sh.moveTo(-2.22,.42);sh.lineTo(-1.93,.4);sh.absarc(-1.38,.4,.55,Math.PI,0,true);sh.lineTo(.87,.4);sh.absarc(1.42,.4,.55,Math.PI,0,true);sh.lineTo(2.12,.42);
  sh.quadraticCurveTo(2.33,.5,2.3,.72);sh.quadraticCurveTo(2.27,.93,2.0,.98);sh.quadraticCurveTo(1.45,1.1,.98,1.13);sh.lineTo(-1.5,1.13);sh.quadraticCurveTo(-2.1,1.13,-2.25,.98);sh.quadraticCurveTo(-2.34,.7,-2.22,.42);
  prism(sh,1.94,.06,paint);
  const rf=new THREE.Shape();rf.moveTo(-1.08,1.98);rf.quadraticCurveTo(-.35,2.16,.45,1.98);rf.lineTo(.4,1.91);rf.quadraticCurveTo(-.35,2.06,-1.03,1.91);rf.lineTo(-1.08,1.98);prism(rf,1.74,.05,paint);
  const gl=new THREE.Shape();gl.moveTo(1.0,1.16);gl.lineTo(.42,1.93);gl.quadraticCurveTo(-.35,2.07,-1.04,1.93);gl.lineTo(-1.52,1.16);gl.lineTo(1.0,1.16);prism(gl,1.74,.02,glass).renderOrder=3}
 const bar_=(x,y0,z0,y1,z1,t)=>{const L=Math.hypot(y1-y0,z1-z0);B(car,paint,x,(y0+y1)/2,(z0+z1)/2,.07,L,t,Math.atan2(z1-z0,y1-y0))};
 for(const x of[-.88,.88]){bar_(x,1.13,1.02,1.96,.43,.1);bar_(x,1.13,-.2,2.0,-.25,.11);bar_(x,1.13,-1.54,1.96,-1.05,.22);
  B(car,chrome,x*1.09,1.14,-.27,.015,.04,2.6);B(car,'#1c1c1e',x*1.1,.5,0,.06,.16,1.9);                 // lis jendela & sill
  for(const z of[-.85,.45]){B(car,chrome,x*1.11,.98,z,.03,.05,.22)}
  for(const z of[.98,-.2,-1.3])B(car,'#9a7a10',x*1.108,.82,z,.008,.55,.015);
  for(let i=0;i<14;i++){B(car,i%2?'#161616':'#f4f4f4',x*1.112,.78,-.72+i*.11,.008,.09,.11);B(car,i%2?'#f4f4f4':'#161616',x*1.112,.69,-.72+i*.11,.008,.09,.11)}
  sign(car,'TAKSI MYTOWN',1.05,.2,x*1.125,.95,.1,Math.PI/2,'#ffc50a','#161616');
  B(car,paint,x*1.2,1.24,.82,.2,.13,.16);B(car,'#1c1c1e',x*1.12,1.2,.84,.12,.05,.07)}
 B(car,'#1c1c1e',0,2.14,-.3,.72,.07,.34);sign(car,'🚕 TAXI',.66,.24,0,2.3,-.3,0,'#fff6d0','#161616');
 const head=new THREE.MeshBasicMaterial({color:'#fff8d8'}),red=new THREE.MeshBasicMaterial({color:'#e8231a'}),amber=new THREE.MeshBasicMaterial({color:'#ffa31a'});
 for(const x of[-.66,.66]){B(car,chrome,x,.8,2.305,.46,.2,.05);B(car,head,x,.8,2.335,.4,.15,.03);B(car,amber,x*1.34,.8,2.29,.09,.14,.04);B(car,red,x,.88,-2.315,.42,.17,.05);B(car,amber,x*1.3,.88,-2.3,.1,.17,.04)}
 B(car,'#1c1c1e',0,.77,2.32,.72,.22,.05);for(let i=0;i<4;i++)B(car,chrome,0,.69+i*.055,2.35,.68,.016,.02);
 for(const z of[2.29,-2.3]){B(car,'#24262a',0,.52,z,1.82,.2,.12);B(car,'#f4f4f4',0,.55,z+(z>0?.07:-.07),.52,.15,.015)}
 sign(car,'B 1234 MT',.5,.13,0,.55,2.375,0,'#f4f4f4','#161616');sign(car,'B 1234 MT',.5,.13,0,.55,-2.385,0,'#f4f4f4','#161616');
 // roda: ban membulat + velg
 const tyre=new THREE.TorusGeometry(.29,.13,12,24),rim=new THREE.TorusGeometry(.2,.028,8,24);
 for(const x of[-.93,.93])for(const z of[-1.38,1.42]){const w=grp(car,x,.42,z);mk(w,tyre,'#17181a',0,0,0,1,1,1.15,0,Math.PI/2);mk(w,rim,chrome,x>0?.13:-.13,0,0,1,1,1,0,Math.PI/2);C(w,'#6b7077',0,0,0,.2,.2,0,0,Math.PI/2);for(let i=0;i<5;i++)B(w,chrome,x>0?.12:-.12,0,0,.03,.38,.05,i*Math.PI/2.5);C(w,chrome,x>0?.14:-.14,0,0,.06,.03,0,0,Math.PI/2);wheels.push(w)}
 // interior: dasbor, setir (kanan, seperti di Indonesia), kursi
 B(car,'#22242a',0,1.15,.82,1.7,.1,.3);const wheel=new THREE.Mesh(new THREE.TorusGeometry(.19,.028,8,22),lm('#141416'));solid(wheel);wheel.position.set(-.43,1.3,.55);wheel.rotation.x=-.45;car.add(wheel);C(car,'#141416',-.43,1.23,.66,.025,.26,1.1);
 for(const[x,z]of[[-.43,-.12],[.43,-.12],[-.43,-1.05],[.43,-1.05]]){B(car,'#33363d',x,1.32,z-.2,.5,.46,.13,-.1);B(car,'#33363d',x,1.63,z-.23,.24,.14,.09,-.1)}
 B(car,'#2a2d33',0,1.138,-.27,1.72,.015,2.5);                                  // pelapis lantai kabin
 // sopir & penumpang: model manusia sungguhan, duduk
 const sitPose=(h,drive)=>{const u=h.userData;u.hL.rotation.x=u.hR.rotation.x=-1.45;u.kL.rotation.x=u.kR.rotation.x=1.45;u.sL.rotation.x=u.sR.rotation.x=drive?-.95:-.3;if(u.eL)u.eL.rotation.x=u.eR.rotation.x=drive?-.55:-.5};
 const SC=.9,HY=1.0-.94*SC;
 if(typeof human==='function')try{const d=human({shirt:'#2c5fa0',pants:'#20242e',hair:'#14100e'});d.scale.setScalar(SC);d.position.set(-.43,HY,-.06);sitPose(d,true);people.add(d);
   B(people,'#1d2f55',-.43,HY+1.95*SC,-.06,.3,.08,.3);B(people,'#1d2f55',-.43,HY+1.92*SC,.1,.26,.03,.14)}catch(e){console.error('[TAKSI] sopir',e)}
 const seat=grp(car,.43,HY,-.98);seat.scale.setScalar(SC);
 const route=(a,b)=>{const va=a.via.slice().reverse(),vb=b.via,raw=[[a.x,a.z],...va,...pathTo(va[va.length-1],vb[0]).slice(1,-1),...vb,[b.x,b.z]],out=[raw[0]];for(const p of raw){const l=out[out.length-1];if(Math.hypot(p[0]-l[0],p[1]-l[1])>1)out.push(p)}return out};
 const length=r=>r.slice(1).reduce((t,p,i)=>t+Math.hypot(p[0]-r[i][0],p[1]-r[i][1]),0);
 const fare=r=>Math.round((8000+length(r)*30)/1000)*1000;
 const ov=document.createElement('div');ov.style.cssText='position:fixed;inset:0;z-index:46;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.6)';document.body.appendChild(ov);
 const box=document.createElement('div');box.style.cssText='width:min(420px,92vw);max-height:80vh;overflow:auto;background:#1b1b1d;border:3px solid #f2c230;border-radius:16px;padding:14px;font:14px sans-serif;color:#fff';ov.appendChild(box);
 const close=()=>ov.style.display='none';addEventListener('keydown',e=>{if(e.code==='Escape')close()});
 function menu(from){if(ride)return;box.innerHTML='<b style="font-size:17px;color:#f2c230">🚕 Taksi MyTown — mau ke mana?</b>';
  for(const to of H){if(to===from)continue;const r=route(from,to),f=fare(r),b=button(to.e+' '+to.n+' — '+rp(f),()=>go(r,to,f),box);b.style.cssText+=';display:block;width:100%;margin-top:7px;border-radius:10px;text-align:left'}
  const c=button('✖ Batal',close,box);c.style.cssText+=';display:block;width:100%;margin-top:10px;background:#555;color:#fff';ov.style.display='flex'}
 function go(r,to,f){close();if(!pay(f))return;let i=1,x=r[0][0],z=r[0][1],v=4,h=Math.atan2(r[1][0]-x,r[1][1]-z),boardT=1;
  const done=msg=>{car.visible=false;endRide(to.x,to.z,msg)};
  car.visible=true;car.position.set(x,floorY(x,z),z);car.rotation.y=h;
  startRide({seat,dist:8.5,inAz:.22,eye:()=>{car.updateMatrixWorld(true);return car.localToWorld(new THREE.Vector3(.14,1.74,-.62))},heading:()=>h,buttons:[['⏩ Lewati perjalanan (E)',()=>done('🚕 Sampai di '+to.n)],['🛑 Turun di sini',()=>{car.visible=false;endRide(x+Math.cos(h)*2.4,z-Math.sin(h)*2.4,'🚕 Turun di tengah jalan')}]],
   update(dt){TAXI.r=ride;TAXI.on=true;TAXI.v=boardT>0?0:v;if(boardT>0)boardT-=dt;else{const rest=Math.hypot(r[i][0]-x,r[i][1]-z),corner=i<r.length-1&&rest<12,last=i===r.length-1&&rest<18;v+=((corner?11:last?7:26)-v)*Math.min(1,dt*2);let step=v*dt;
      while(step>0&&i<r.length){const dx=r[i][0]-x,dz=r[i][1]-z,d=Math.hypot(dx,dz);if(d<=step){x=r[i][0];z=r[i][1];step-=d;i++}else{x+=dx/d*step;z+=dz/d*step;step=0}}
      for(const w of wheels)w.rotation.x+=v*dt/.42}
    if(i>=r.length){done('🚕 Sampai di '+to.n);return}
    const th=Math.atan2(r[i][0]-x,r[i][1]-z),dh=Math.atan2(Math.sin(th-h),Math.cos(th-h));h+=dh*Math.min(1,dt*7);
    const lane=2.8*Math.max(0,Math.min(1,Math.hypot(x-r[0][0],z-r[0][1])/14,Math.hypot(x-to.x,z-to.z)/14)),px=x+Math.cos(h)*lane,pz=z-Math.sin(h)*lane;
    car.position.set(px,floorY(px,pz)+.02,pz);car.rotation.y=h;pl.x=px;pl.z=pz;pl.y=floorY(px,pz);pl.ang=h;}})
  say('🚕 Menuju '+to.n+' · '+rp(f))}
}
boot();
})();
