/* MyTown — Medan Perang Gurun: suasana tempur untuk Zona Militer (815,-300) */
(function(){'use strict';
function boot(){
if(!window.THREE||!window.P3||!P3.post||typeof S==='undefined'||typeof pl==='undefined'||typeof floorY!=='function'||typeof hemi==='undefined'||typeof sun==='undefined')return setTimeout(boot,500);
try{init()}catch(e){console.error('[PERANG] init',e)}}
function init(){
const CX=815,CZ=-300,R_IN=110,R_OUT=200,TAU=Math.PI*2;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd(),mr=(a,b)=>a+(b-a)*Math.random();
const Y=(x,z)=>{const y=floorY(x,z);return isFinite(y)?y:0};
const G=new THREE.Group();S.add(G);
const lm=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const BOX=new THREE.BoxGeometry(1,1,1),ROCK=new THREE.DodecahedronGeometry(.5,0),CYL=new THREE.CylinderGeometry(.5,.5,1,10),SPH=new THREE.SphereGeometry(.5,10,8);
const keep=o=>{o.userData.keep=true;return o};
const mesh=(p,geo,m,x,y,z,sx,sy,sz,rx,ry,rz)=>{const o=keep(new THREE.Mesh(geo,m));o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx||0,ry||0,rz||0);p.add(o);return o};
const inst=(geo,m,list)=>{const im=keep(new THREE.InstancedMesh(geo,m,list.length)),d=new THREE.Object3D();list.forEach((a,i)=>{d.position.set(a[0],a[1],a[2]);d.scale.set(a[3],a[4],a[5]);d.rotation.set(a[6]||0,a[7]||0,a[8]||0);d.updateMatrix();im.setMatrixAt(i,d.matrix)});im.frustumCulled=false;im.userData.__noChunk=true;im.receiveShadow=true;G.add(im);return im};
// jalan gurun & area kendaraan tidak boleh diberi rintangan
const ROAD=[[700,-190],[735,-195],[790,-260],[815,-300]];
const onRoad=(x,z)=>ROAD.slice(1).some((b,i)=>{const a=ROAD[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)<10});
const inBase=(x,z)=>Math.abs(x-CX)<80&&Math.abs(z-CZ)<68;
const spotOut=(min,max)=>{for(let i=0;i<60;i++){const a=rnd()*TAU,d=rr(min,max),x=CX+Math.cos(a)*d,z=CZ+Math.sin(a)*d*.9;if(!inBase(x,z)&&!onRoad(x,z))return[x,z]}return[CX+120,CZ]};
// ---------- tekstur ----------
const radial=(stops,noise)=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,2,64,64,62);for(const[p,col]of stops)g.addColorStop(p,col);x.fillStyle=g;x.fillRect(0,0,128,128);
 if(noise)for(let i=0;i<noise;i++){const a=Math.random()*TAU,d=Math.random()*52,px=64+Math.cos(a)*d,py=64+Math.sin(a)*d;x.fillStyle=Math.random()<.6?'rgba(20,14,8,.35)':'rgba(150,120,80,.2)';x.beginPath();x.arc(px,py,1+Math.random()*4,0,TAU);x.fill()}
 return new THREE.CanvasTexture(c)};
const craterT=radial([[0,'rgba(15,10,6,.96)'],[.35,'rgba(34,24,14,.92)'],[.55,'rgba(70,50,28,.8)'],[.68,'rgba(150,112,68,.75)'],[.8,'rgba(60,42,24,.45)'],[1,'rgba(40,28,16,0)']],160);
const puffT=radial([[0,'rgba(255,255,255,.95)'],[.45,'rgba(255,255,255,.55)'],[1,'rgba(255,255,255,0)']]);
// ---------- kawah mengikuti kontur tanah ----------
const decalMat=new THREE.MeshLambertMaterial({map:craterT,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
function decal(x,z,w,h,ry){const g=new THREE.PlaneGeometry(w,h,8,8);g.rotateX(-Math.PI/2);g.rotateY(ry||0);const p=g.attributes.position;for(let i=0;i<p.count;i++){const px=p.getX(i)+x,pz=p.getZ(i)+z;p.setXYZ(i,px,Y(px,pz)+.09,pz)}g.computeVertexNormals();const o=keep(new THREE.Mesh(g,decalMat));o.renderOrder=1;G.add(o)}
const rubble=[],craters=[];
for(let i=0;i<70;i++){const inner=i<22,[x,z]=inner?[CX+rr(-66,66),CZ+rr(-54,54)]:spotOut(70,170),d=inner?rr(3,7):rr(5,15);craters.push([x,z]);decal(x,z,d,d*rr(.75,1.1),rnd()*TAU);
 for(let k=0;k<(inner?5:12);k++){const a=rnd()*TAU,q=d*rr(.3,.55),px=x+Math.cos(a)*q,pz=z+Math.sin(a)*q,s=rr(.2,inner?.5:.9);rubble.push([px,Y(px,pz)+s*.18,pz,s,s*rr(.4,.8),s,rnd()*3,rnd()*3,rnd()*3])}}
inst(ROCK,lm('#6b5638'),rubble);
// ---------- jejak tank ----------
{const tread=[];for(let t=0;t<9;t++){let[x,z]=spotOut(75,140),a=rnd()*TAU;for(let i=0;i<34;i++){a+=rr(-.09,.09);x+=Math.cos(a)*.9;z+=Math.sin(a)*.9;for(const s of[-1,1]){const px=x-Math.sin(a)*s*1.2,pz=z+Math.cos(a)*s*1.2;tread.push([px,Y(px,pz)+.05,pz,.5,.04,1.0,0,1.5708-a,0])}}}inst(BOX,lm('#7a6038'),tread)}
// ---------- rintangan anti-tank & kawat berduri ----------
{const hog=[];for(let i=0;i<46;i++){const[x,z]=spotOut(84,120),y=Y(x,z)+.75,r=rnd()*3;hog.push([x,y,z,.2,2.4,.2,.95,r,0],[x,y,z,.2,2.4,.2,-.95,r,0],[x,y,z,.2,2.4,.2,0,r,1.5708]);addWallCollider(x,z,1.3,1.3,y+.6,y-.8)}inst(BOX,lm('#4a3a2e'),hog)}
{const pts=[],stakes=[];const coil=(ax,az,bx,bz)=>{const L=Math.hypot(bx-ax,bz-az),ux=(bx-ax)/L,uz=(bz-az)/L,n=Math.floor(L*22);let prev=null;
  for(let i=0;i<=n;i++){const t=i/n*L,a=t*9,x=ax+ux*t-uz*Math.cos(a)*.5,z=az+uz*t+ux*Math.cos(a)*.5,y=Y(x,z)+.6+Math.sin(a)*.5,q=[x+ux*Math.sin(a*.5)*.12,y,z];if(prev)pts.push(...prev,...q);if(i%9===0)pts.push(q[0],q[1],q[2],q[0]+mr(-.14,.14),q[1]+mr(-.14,.14),q[2]+mr(-.14,.14));prev=q}
  for(let t=0;t<=L;t+=3){const x=ax+ux*t,z=az+uz*t;for(const s of[-1,1])stakes.push([x,Y(x,z)+.65,z,.1,1.5,.1,s*.35,0,s*.35])}};
 for(const[a,b,c,d]of[[-72,76,-20,78],[-5,79,50,75],[88,-40,86,12],[84,26,88,62],[-48,-77,8,-80],[24,-78,70,-74],[-92,30,-88,66]])coil(CX+a,CZ+b,CX+c,CZ+d);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pts,3));const l=keep(new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:'#3a352e'})));G.add(l);inst(BOX,lm('#4d3b26'),stakes)}
// ---------- reruntuhan ----------
const conc=['#8f8473','#7d7264','#9c907c'].map(c=>lm(c)),char=lm('#24201c'),iron=lm('#4a3428');
function ruin(x,z,ry){const g=new THREE.Group(),y=Y(x,z);g.position.set(x,y,z);g.rotation.y=ry;G.add(g);const c=Math.cos(ry),s=Math.sin(ry);
 const wall=(lx,lz,along,n)=>{for(let i=0;i<n;i++){const px=lx+(along?i*1.4:0),pz=lz+(along?0:i*1.4),hole=n>4&&i===2,h=hole?.9:rr(1.2,4.6)*(1-i/n*.55);
   mesh(g,BOX,conc[i%3],px,h/2-.2,pz,along?1.42:.45,h,along?.45:1.42);if(!hole&&h>2.2)mesh(g,BOX,char,px,1.9,pz,along?.6:.5,.8,along?.5:.6);
   if(rnd()<.6)mesh(g,CYL,iron,px+rr(-.4,.4),h+.15,pz,.06,rr(.6,1.4),.06,rr(-.5,.5),0,rr(-.6,.6));
   addWallCollider(x+px*c+pz*s,z-px*s+pz*c,1.4,1.4,y+h,y)}};
 wall(-4.2,-3,true,7);wall(-4.9,-2.3,false,5);if(rnd()<.6)wall(4.9,-2.3,false,3);
 for(let i=0;i<26;i++){const s2=rr(.3,1.2);mesh(g,ROCK,conc[i%3],rr(-4.5,4.5),s2*.2,rr(-2.5,4.5),s2,s2*.5,s2,rnd()*3,rnd()*3,0)}
 mesh(g,BOX,conc[1],rr(-2,2),.6,1.2,3.4,.25,2.4,.45,rr(-.6,.6),.12);for(let i=0;i<4;i++)mesh(g,BOX,char,rr(-3,3),.25,rr(-2,3),rr(1.8,3.2),.16,.2,0,rnd()*3,rr(-.25,.25))}
for(const[a,b,r]of[[-104,-34,.4],[-98,42,2.2],[-30,-98,.1],[46,-104,-.5],[104,-46,-1.4],[106,40,4.1],[34,100,3.3],[-44,104,2.8]])if(!onRoad(CX+a,CZ+b))ruin(CX+a,CZ+b,r);
// ---------- helikopter jatuh ----------
{const x=CX-100,z=CZ+4,g=new THREE.Group();g.position.set(x,Y(x,z),z);g.rotation.set(0,.7,0);G.add(g);const hull=lm('#3b3f2c');
 const b=new THREE.Group();b.rotation.z=.28;b.position.y=1;g.add(b);mesh(b,SPH,hull,0,.2,0,5.6,2.4,2.6);mesh(b,SPH,lm('#151a1c'),2.1,.5,0,1.8,1.4,2);mesh(b,BOX,char,-.3,.1,1.25,1.7,1.3,.15);mesh(b,CYL,iron,.1,1.55,0,.3,.9,.3);
 for(const a of[.3,1.9,3.5])mesh(b,BOX,char,.1+Math.cos(a)*3,2-(a>3?.9:0),Math.sin(a)*3,6,.08,.45,0,-a,a>3?-.3:.05);
 mesh(g,CYL,hull,-5.2,.7,1.6,.6,4.6,.6,0,.5,1.5);mesh(g,BOX,hull,-7.6,1.3,3,.2,2,1,0,.5,.3);mesh(g,BOX,char,-7.9,1.4,3.4,.1,.25,2.4,.7,.5,0);
 for(const s of[-1,1])mesh(g,CYL,iron,.4,.25,s*1.5,.16,4,.16,0,0,1.5708);addWallCollider(x,z,5,4,Y(x,z)+2.5,Y(x,z))}
// ---------- api & asap ----------
const sprite=(color,add)=>{const m=new THREE.SpriteMaterial({map:puffT,color,transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending}),s=keep(new THREE.Sprite(m));G.add(s);return s};
const fires=[],smokes=[],lights=[];
function burn(x,z,y,size,light){const by=Y(x,z)+y;for(let i=0;i<9;i++)fires.push({s:sprite(i%3?'#ff6a14':'#ffc030',true),x,y:by,z,size,ph:i/9,o:mr(0,TAU)});
 for(let i=0;i<22;i++)smokes.push({s:sprite(i%2?'#1c1916':'#35302a'),x,y:by+size,z,size,ph:i/22,h:14+size*9});
 if(light){const l=new THREE.PointLight(0xff7a22,1.4,28);l.position.set(x,by+2,z);G.add(l);lights.push(l)}}
burn(CX+22,CZ-44,2,2,true);burn(CX-45,CZ+44,2,1.6,true);burn(897,-225,2,2.2,true);burn(919,-215,2,1.5);burn(CX-100,CZ+4,1.6,2.4,true);burn(CX-30,CZ-98,.4,1.1);burn(CX+106,CZ+40,.4,1.3);
for(const[x,z]of[[CX+150,CZ-120],[CX+40,CZ+165],[CX-130,CZ-130]]){const y=Y(x,z);for(let i=0;i<24;i++)smokes.push({s:sprite('#2b2620'),x,y,z,size:7,ph:i/24,h:95,far:true})}
// ---------- debu beterbangan & bara ----------
const mkPts=(n,color,size,add)=>{const a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=mr(-30,30);a[i*3+1]=mr(0,9);a[i*3+2]=mr(-30,30)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(a,3));
 const p=keep(new THREE.Points(g,new THREE.PointsMaterial({color,size,map:puffT,transparent:true,depthWrite:false,opacity:.75,blending:add?THREE.AdditiveBlending:THREE.NormalBlending})));p.frustumCulled=false;p.visible=false;S.add(p);return p};
const dust=mkPts(550,'#c9a878',.22),ember=mkPts(90,'#ff8a2a',.16,true);
function drift(p,dt,vx,vy){const a=p.geometry.attributes.position;for(let i=0;i<a.count;i++){let x=a.getX(i)+vx*dt*(1+i%3*.3),y=a.getY(i)+(vy+Math.sin(i+performance.now()/600)*.5)*dt,z=a.getZ(i)+vx*.35*dt;if(x>30)x-=60;if(z>30)z-=60;if(y>9)y=0;if(y<0)y=9;a.setXYZ(i,x,y,z)}a.needsUpdate=true}
// ---------- suara ----------
let AC=null,noise=null;
function sfx(kind,vol,delay){if((typeof soundEnabled!=='undefined'&&!soundEnabled)||vol<.01)return;try{
 if(!AC){AC=new(window.AudioContext||window.webkitAudioContext)();noise=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 if(AC.state==='suspended')AC.resume();
 const t=AC.currentTime+(delay||0),src=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();src.buffer=noise;src.loop=true;src.connect(f);f.connect(g);g.connect(AC.destination);
 const env=(a,dur)=>{g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(vol,t+a);g.gain.exponentialRampToValueAtTime(.001,t+dur);src.start(t);src.stop(t+dur+.05)};
 if(kind==='boom'){f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(50,t+1.6);env(.01,1.9)}
 else if(kind==='shot'){f.type='bandpass';f.frequency.value=1300;f.Q.value=.8;env(.003,.09)}
 else if(kind==='jet'){f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(300,t);f.frequency.linearRampToValueAtTime(1800,t+2.2);f.frequency.linearRampToValueAtTime(200,t+5);env(2.2,5)}
 else{f.type='bandpass';f.Q.value=14;f.frequency.setValueAtTime(2600,t);f.frequency.exponentialRampToValueAtTime(600,t+1);env(.6,1.05)}
}catch(e){}}
// ---------- ledakan artileri (hanya efek, tidak melukai) ----------
const booms=[];for(let n=0;n<3;n++){const parts=[];for(let i=0;i<16;i++){const fire=i<6,s=sprite(fire?'#ff8a20':i<11?'#4a3c2a':'#a58a5c',fire);s.visible=false;parts.push({s,fire,dx:0,dz:0,vy:0})}
 const chunks=[];for(let i=0;i<10;i++){const c=mesh(G,ROCK,char,0,-50,0,.35,.3,.35);c.visible=false;chunks.push({c,vx:0,vy:0,vz:0})}booms.push({t:9,wait:-1,parts,chunks,x:0,y:0,z:0})}
const flashL=new THREE.PointLight(0xffb050,0,60);G.add(flashL);
let shake=0,flashA=0,fx=true;try{fx=localStorage.getItem('myTownWarFx')!=='0'}catch(e){}
function shell(){const b=booms.find(o=>o.t>3&&o.wait<0);if(!b)return;const a=mr(0,TAU),d=mr(24,75);b.x=pl.x+Math.cos(a)*d;b.z=pl.z+Math.sin(a)*d;b.y=Y(b.x,b.z);b.wait=1;sfx('whistle',.05)}
function explode(b){b.t=0;for(const p of b.parts){p.dx=mr(-1,1);p.dz=mr(-1,1);p.vy=p.fire?mr(2,6):mr(3,11)}for(const c of b.chunks){c.vx=mr(-7,7);c.vz=mr(-7,7);c.vy=mr(7,15);c.c.position.set(b.x,b.y+.3,b.z)}
 const d=Math.hypot(pl.x-b.x,pl.z-b.z),k=Math.max(0,1-d/110);flashL.position.set(b.x,b.y+3,b.z);flashL.intensity=3.5;if(fx){shake=Math.max(shake,k*9);flashA=Math.max(flashA,k*.28)}sfx('boom',.5*k,Math.min(.3,d/340))}
// ---------- peluru pelacak ----------
const tracers=[];for(let i=0;i<14;i++){const m=new THREE.MeshBasicMaterial({color:i%2?'#ffb340':'#7dff6a',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}),o=mesh(G,BOX,m,0,0,0,.14,.14,4);o.visible=false;tracers.push({o,v:new THREE.Vector3(),t:0})}
function burst(){const a=mr(0,TAU),x=CX+Math.cos(a)*130,z=CZ+Math.sin(a)*130,y=Y(x,z)+2,tx=CX+mr(-70,70)-x,tz=CZ+mr(-70,70)-z,n=4+(Math.random()*4|0),vol=.16*Math.max(.15,1-Math.hypot(pl.x-x,pl.z-z)/300),up=mr(.08,.3),L=Math.hypot(tx,tz);let k=0;
 for(const t of tracers){if(t.t>0||k>=n)continue;t.v.set(tx/L,up,tz/L).multiplyScalar(95);t.o.position.set(x,y,z).addScaledVector(t.v,-k*.11);t.o.lookAt(t.o.position.x+t.v.x,t.o.position.y+t.v.y,t.o.position.z+t.v.z);t.t=1.8+k*.11;t.d=k*.11;sfx('shot',vol,k*.11);k++}}
// ---------- jet tempur ----------
const jet=new THREE.Group();G.add(jet);{const m=lm('#4a5058');mesh(jet,CYL,m,0,0,0,1.3,10,1.3,1.5708);mesh(jet,new THREE.ConeGeometry(.5,1,10),m,0,0,6.2,1.3,2.6,1.3,1.5708);for(const s of[-1,1]){mesh(jet,BOX,m,s*3,0,-.8,5,.18,2.2,0,s*.55,0);mesh(jet,BOX,m,s*1.5,0,-4.6,2.4,.12,1.1,0,s*.4,0);mesh(jet,BOX,m,s*.8,1,-4.4,.12,2,1.4,-.3,0,-s*.3)}mesh(jet,SPH,lm('#10181e'),0,.6,3,.9,.6,2.4);mesh(jet,SPH,new THREE.MeshBasicMaterial({color:'#ff9030'}),0,0,-5.2,.9,.9,.7)}jet.visible=false;let jt=-1,jdir=0;
// ---------- lampu sorot malam ----------
const beams=[];{const geo=new THREE.ConeGeometry(5,55,20,1,true);geo.translate(0,-27.5,0);geo.rotateX(-Math.PI/2);const m=new THREE.MeshBasicMaterial({color:'#cfe4ff',transparent:true,opacity:.09,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending});
 for(const[dx,dz]of[[-66,-54],[64,54]]){const o=keep(new THREE.Mesh(geo,m));o.position.set(CX+dx,Y(CX+dx,CZ+dz)+11,CZ+dz);G.add(o);beams.push(o)}}
// ---------- tampilan layar ----------
const ov=(css)=>{const e=document.createElement('div');e.style.cssText='position:fixed;inset:0;pointer-events:none;z-index:3;opacity:0;'+css;document.body.appendChild(e);return e};
const vig=ov('background:radial-gradient(ellipse at center,rgba(60,35,15,0) 42%,rgba(45,24,10,.6) 100%)'),fl=ov('background:#ffb46a');
const btn=document.createElement('button');btn.style.cssText='position:fixed;right:12px;bottom:150px;z-index:8;display:none;padding:7px 11px;border:1px solid #ffffff55;border-radius:999px;background:#1a120acc;color:#ffe2b8;font:bold 12px sans-serif;cursor:pointer';document.body.appendChild(btn);
const label=()=>btn.textContent='💥 Kilatan & guncangan: '+(fx?'ON':'OFF');label();btn.onclick=()=>{fx=!fx;try{localStorage.setItem('myTownWarFx',fx?'1':'0')}catch(e){}label();btn.blur()};
const cv=()=>typeof renderer!=='undefined'&&renderer.domElement;
const haze=new THREE.Color(),DAY=new THREE.Color('#94765a'),NIGHT=new THREE.Color('#1c100c'),warm=new THREE.Color('#ff9a55');
let k=0,tShell=3,tShot=2,tJet=12,inside=false,shaken=false;
P3.post.push(dt=>{
 const dist=Math.hypot(pl.x-CX,pl.z-CZ),T=performance.now()/1000,near=dist<520;G.visible=near;
 const target=P3.inRoom?0:Math.max(0,Math.min(1,(R_OUT-dist)/(R_OUT-R_IN)));k+=(target-k)*Math.min(1,dt*1.5);
 const on=k>.02;dust.visible=ember.visible=on;btn.style.display=k>.3?'block':'none';vig.style.opacity=k.toFixed(2);
 flashA=Math.max(0,flashA-dt*1.4);fl.style.opacity=flashA.toFixed(2);
 if(shake>.2&&cv()){cv().style.transform='translate('+mr(-shake,shake).toFixed(1)+'px,'+mr(-shake,shake).toFixed(1)+'px) scale(1.025)';shaken=true}else if(shaken&&cv()){cv().style.transform='';shaken=false}shake*=Math.exp(-dt*5);
 if(on){const h=((typeof worldMin==='number'?worldMin:600)/60)%24,night=h<5.8||h>18.2;
  haze.copy(night?NIGHT:DAY);S.background.lerp(haze,k*.82);S.fog.color.lerp(haze,k*.9);S.fog.near+=(22-S.fog.near)*k;S.fog.far+=((night?190:260)-S.fog.far)*k;
  hemi.intensity*=1-.42*k;sun.intensity*=1-.38*k;sun.color.lerp(warm,k*.4);hemi.color.lerp(warm,k*.3);hemi.groundColor.lerp(haze,k*.4);
  dust.position.set(pl.x,pl.y,pl.z);ember.position.set(pl.x,pl.y,pl.z);drift(dust,dt,9,0);drift(ember,dt,3,.9)}
 if(k>.5&&!inside){inside=true;try{toast('⚠️ ZONA TEMPUR — artileri aktif, tetap waspada!')}catch(e){}}else if(k<.1)inside=false;
 if(!near)return;
 for(const f of fires){const u=(T*1.5+f.ph)%1,sz=f.size*(1.5-u);f.s.position.set(f.x+Math.sin(f.o+T*3)*f.size*.45*(1-u),f.y+u*f.size*2.2,f.z+Math.cos(f.o*2+T*2)*f.size*.45*(1-u));f.s.scale.set(sz,sz*1.4,1);f.s.material.opacity=(1-u)*.9}
 for(const s of smokes){const u=(T*(s.far?.022:.11)+s.ph)%1,sz=s.size*(s.far?1.6+u*5:1.5+u*4);s.s.position.set(s.x+u*u*s.h*.45+Math.sin(u*9+s.ph*20)*s.size*.3,s.y+u*s.h,s.z+u*u*s.h*.14);s.s.scale.set(sz,sz,1);s.s.material.opacity=Math.min(1,u*7)*(1-u)*.85}
 lights.forEach((l,i)=>l.intensity=1.2+Math.sin(T*13+i*2)*.3+Math.sin(T*29+i)*.2);
 if(on){if((tShell-=dt)<=0){tShell=mr(3,8);if(k>.35)shell()}if((tShot-=dt)<=0){tShot=mr(1,3.5);burst()}if((tJet-=dt)<=0&&jt<0){tJet=mr(22,45);jt=0;jdir=mr(0,TAU);sfx('jet',.14*k)}}
 for(const b of booms){if(b.wait>=0){if((b.wait-=dt)<0)explode(b);continue}if(b.t>3)continue;b.t+=dt;const t=b.t;
  for(const p of b.parts){const life=p.fire?.7:2.8,u=t/life,vis=u<1;p.s.visible=vis;if(!vis)continue;const sp=(1-Math.exp(-t*3));p.s.position.set(b.x+p.dx*sp*(p.fire?2.5:4.5),b.y+1+p.vy*sp*(p.fire?.5:.8)-(p.fire?0:t*t*.4),b.z+p.dz*sp*(p.fire?2.5:4.5));const sz=(p.fire?3.5:2.5)+sp*(p.fire?3:5);p.s.scale.set(sz,sz,1);p.s.material.opacity=(1-u)*(p.fire?1:.85)}
  for(const c of b.chunks){const o=c.c;o.visible=t<2;c.vy-=20*dt;o.position.x+=c.vx*dt;o.position.y+=c.vy*dt;o.position.z+=c.vz*dt;o.rotation.x+=dt*9;if(o.position.y<b.y){o.position.y=b.y;c.vx=c.vz=c.vy=0}}}
 flashL.intensity=Math.max(0,flashL.intensity-dt*9);
 for(const t of tracers){if(t.t<=0)continue;t.t-=dt;t.o.position.addScaledVector(t.v,dt);if(t.d>0)t.d-=dt;t.o.visible=t.d<=0&&t.t>0}
 if(jt>=0){jt+=dt;const u=jt*75-260,c=Math.cos(jdir),s=Math.sin(jdir);jet.visible=true;jet.position.set(pl.x+c*u-s*25,Y(CX,CZ)+38,pl.z+s*u+c*25);jet.rotation.set(0,Math.atan2(c,s),Math.sin(T)*.12);if(u>260){jt=-1;jet.visible=false}}
 const h=((typeof worldMin==='number'?worldMin:600)/60)%24,night=h<5.8||h>18.2;
 beams.forEach((o,i)=>{o.visible=night;o.rotation.set(-.35-Math.sin(T*.6+i)*.2,T*(i?-.35:.3)+i*3,0,'YXZ')})});
}
boot();
})();
