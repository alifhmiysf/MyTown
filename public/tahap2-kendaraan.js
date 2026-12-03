/* ===================== MYTOWN TAHAP 2: KENDARAAN & OTOMOTIF ===================== */
(()=>{'use strict';
const T2=window.T2={cp:0,cr:0,vib:0,fov:0,nosKey:false,fx:false};
const X={acc:15,top:32,brake:34,steer:1.9,steerFall:.03,shake:0,taper:v=>clamp(1-Math.pow(Math.max(0,v)/X.top,2.6),.03,1)};
T2.drive=()=>X; // fallback sampai modul siap
const UB=new THREE.BoxGeometry(1,1,1);
const lm=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const darkM=mat('#1b1e25'),chromeM=mat('#c9ced6'),redM=mat('#d4182f');

/* ---------- 1. DATA MODEL MOBIL ---------- */
// prof = [zNosHidung,yHidung, zDasarKaca,yDasar, zAtapDepan,yAtap, zAtapBelakang, zDasarKacaBelakang,yDasar, zEkor,yEkor]
const MODELS={
 sedan:{name:'Sentra GT',cls:'Sedan',price:0,pm:1,rep:40000,top:150,acc:15,steer:1.9,brake:34,nosTop:.18,nosDur:6,W:1.95,belt:.8,r:.44,wb:[1.5,-1.5],
  prof:[2.3,.8,.85,1,.1,1.5,-1,-1.55,1,-2.3,.92],int:{seat:'#3b342d',acc:'#c9a45c',dash:'#2a2d33'},
  fpp:{cabin:{front:.82,back:-1.45,halfW:.9,roof:1.48,floor:.42,wsTop:.18,bPillar:-.6},eye:[-.48,1.32,-.64],hip:[-.48,.96,-.66],wheel:[-.48,1.02,-.12],dashY:1,dashFace:.28,dashBack:.78,lookLimit:2.1,fovAdd:5,wheelR:.175},
  desc:'Sedan keluarga seimbang: nyaman, stabil, mudah dikendalikan. Mobil awal yang sudah kamu miliki.'},
 suv:{name:'Terra X4',cls:'SUV',price:45e6,pm:1.2,rep:50000,top:135,acc:12.5,steer:1.7,brake:30,nosTop:.15,nosDur:5,W:2.08,belt:1,r:.55,wb:[1.6,-1.55],
  prof:[2.35,1.02,1,1.13,.5,1.8,-1.9,-2.15,1.15,-2.35,1.1],int:{seat:'#4a3a2c',acc:'#d9822b',dash:'#2f2a26'},
  fpp:{cabin:{front:.95,back:-2,halfW:.95,roof:1.74,floor:.5,wsTop:.5,bPillar:-.8},eye:[-.5,1.54,-.55],hip:[-.5,1.1,-.62],wheel:[-.5,1.22,-.05],dashY:1.13,dashFace:.33,dashBack:.85,lookLimit:2.1,fovAdd:5,wheelR:.175},
  desc:'SUV tinggi dan lapang dengan ban besar. Kokoh di segala medan, tapi paling lambat dan berat.'},
 sport:{name:'Vortex RS',cls:'Sport Car',price:95e6,pm:1.8,rep:80000,top:195,acc:19,steer:2.1,brake:40,nosTop:.2,nosDur:5,W:2.02,belt:.62,r:.43,wb:[1.45,-1.45],
  prof:[2.25,.72,.55,.88,-.15,1.3,-.85,-1.7,.95,-2.2,.9],int:{seat:'#1c1c20',acc:'#e0312b',dash:'#17181c'},
  fpp:{cabin:{front:.68,back:-1.3,halfW:.92,roof:1.27,floor:.36,wsTop:-.12,bPillar:-.55},eye:[-.46,1.1,-.58],hip:[-.46,.74,-.62],wheel:[-.46,.86,-.14],dashY:.88,dashFace:.22,dashBack:.62,tilt:.42,knee:[.15,.8,-.08],foot:[.34,.42],lookLimit:2.1,fovAdd:5,wheelR:.175},
  desc:'Coupe fastback bertenaga besar dengan sayap belakang. Lincah dan cepat berakselerasi.'},
 super:{name:'Aventra SV',cls:'Supercar',price:260e6,pm:3,rep:150000,top:215,acc:24,steer:2.2,brake:48,nosTop:.16,nosDur:4.5,W:2.12,belt:.55,r:.42,wb:[1.4,-1.4],
  prof:[2.3,.55,.4,.76,-.35,1.13,-.9,-1.65,.85,-2.25,.8],int:{seat:'#0e0e10',acc:'#ffd400',dash:'#0d0d10'},
  fpp:{cabin:{front:.6,back:-1,halfW:.93,roof:1.14,floor:.26,wsTop:-.3,bPillar:-.5},eye:[-.46,.99,-.54],hip:[-.46,.64,-.58],wheel:[-.46,.77,-.14],dashY:.76,dashFace:.18,dashBack:.54,tilt:.42,knee:[.14,.7,-.06],foot:[.3,.42],lookLimit:2.1,fovAdd:5,wheelR:.175},
  desc:'Supercar low-profile dengan interior hitam-kuning. Kecepatan puncak tertinggi, mencapai sekitar 250 km/j dengan NOS.'}
};
const ORDER=['sedan','suv','sport','super'];
const UPS=[['engine','🔧 Mesin','Akselerasi & tenaga',6e6],['speed','⚡ Kecepatan','Kecepatan maksimal',5e6],['handling','🎯 Handling','Belok lebih responsif & stabil',4e6],['brake','🛑 Rem','Daya pengereman',3e6],['nos','💨 NOS','Kapasitas, tenaga & isi ulang',5e6]];
const MAXLV=5,fmt=n=>'Rp '+Math.round(n).toLocaleString('id-ID');

function statOf(id,up,hp){const M=MODELS[id],f=.7+.3*hp/100,tk=Math.min(M.top*(1+.035*up.speed+.02*up.engine)*f,255);
 return{topKmh:tk,top:tk/3.6,acc:M.acc*(1+.09*up.engine)*(.8+.2*hp/100),steer:M.steer*(1+.06*up.handling),steerFall:.03*(1-.09*up.handling),brake:M.brake*(1+.12*up.brake),
  nosTop:M.nosTop+.015*up.nos,nosPow:2.1+.18*up.nos,nosDur:M.nosDur*(1+.22*up.nos),nosRech:100/(26-2.6*up.nos)}}

/* ---------- 2. PENYIMPANAN GARASI (pola sama dengan wardrobe/treasure) ---------- */
const KEY='myTownGarage';let G={owned:{sedan:{up:{engine:0,speed:0,handling:0,brake:0,nos:0},hp:100}},active:'sedan'};
try{const s=JSON.parse(localStorage.getItem(KEY)||'null');if(s&&s.owned){const o={};for(const id of ORDER)if(s.owned[id]){const u=s.owned[id].up||{};o[id]={up:{engine:+u.engine||0,speed:+u.speed||0,handling:+u.handling||0,brake:+u.brake||0,nos:+u.nos||0},hp:clamp(Number(s.owned[id].hp)||100,0,100)}}
 if(o.sedan){G={owned:o,active:o[s.active]?s.active:'sedan'}}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){if(!save.w){save.w=1;toast('Garasi tidak dapat disimpan di perangkat ini')}}};

/* ---------- 3. PEMBANGUN BODI MOBIL ---------- */
function bodyParts(id,cm){
 const M=MODELS[id],[zf,yf,zw,yw,zr1,yr,zr2,zb,yb,zt,yt]=M.prof,W=M.W,g=new THREE.Group(),hide=[];
 const P=(w,h,d,x,y,z,m,rx,keep)=>{const o=new THREE.Mesh(UB,m||cm);o.scale.set(w,h,d);o.position.set(x,y,z);if(rx)o.rotation.x=rx;o.castShadow=true;g.add(o);if(!keep)return o;return o};
 const sl=(w,a,b,m,th,x,hd)=>{const dz=b[0]-a[0],dy=b[1]-a[1],L=Math.hypot(dz,dy),o=P(w,L,th,x||0,(a[1]+b[1])/2,(a[0]+b[0])/2,m,Math.atan2(dz,dy));if(hd)hide.push(o);return o};
 const lowTop=Math.min(M.belt,yf,yt);
 const ys=Math.min(yw,yb),lh=lowTop-.3,fl=M.fpp.cabin.floor;                  // bodi bawah: berongga di kabin (tidak menutupi interior)
 P(W,lh,zf-zw,0,(lowTop+.3)/2,(zf+zw)/2);P(W,lh,zb-zt,0,(lowTop+.3)/2,(zb+zt)/2);
 for(const sd of[-1,1]){P(.14,lh,zw-zb,sd*(W/2-.07),(lowTop+.3)/2,(zw+zb)/2);P(.12,ys-lowTop,zw-zb,sd*(W/2-.06),(lowTop+ys)/2,(zw+zb)/2)}
 P(W-.3,.04,zw-zb,0,fl-.02,(zw+zb)/2,darkM);
 const hood=sl(W-.08,[zf,yf],[zw,yw],cm,.1,0,true);                        // kap mesin
 P(W-.04,yf-.3,.14,0,(yf+.3)/2,zf-.02);P(W-.04,yt-.3,.14,0,(yt+.3)/2,zt+.02);   // fascia depan/belakang
 sl(W-.08,[zb,yb],[zt,yt],cm,.1,0,false);                                   // bagasi
 sl(W-.16,[zw,yw],[zr1,yr],glassM,.05,0,true);                              // kaca depan
 sl(W-.2,[zr1,yr],[zr2,yr],cm,.06,0,true);                                  // atap
 sl(W-.16,[zr2,yr],[zb,yb],glassM,.05,0,true);                              // kaca belakang
 const sh=new THREE.Shape();sh.moveTo(-zw,yw);sh.lineTo(-zr1,yr);sh.lineTo(-zr2,yr);sh.lineTo(-zb,yb);sh.lineTo(-zw,yw);
 const sg=new THREE.ExtrudeGeometry(sh,{depth:.03,bevelEnabled:false});
 for(const sd of[-1,1]){const o=new THREE.Mesh(sg,glassM);o.rotation.y=Math.PI/2;o.position.x=sd*(W/2-.05);g.add(o);hide.push(o);
  hide.push(sl(.07,[zw,yw],[zr1,yr],cm,.07,sd*(W/2-.06)));hide.push(sl(.1,[zr2,yr],[zb,yb],cm,.1,sd*(W/2-.08)));
  hide.push(P(.06,yr-ys,.07,sd*(W/2-.06),(yr+ys)/2,(zw+zb)/2+.1));
  P(.14,.1,.22,sd*(W/2+.08),yw+.12,zw-.12);                                 // spion
  P(.03,lowTop-.4,.03,sd*(W/2+.005),(lowTop+.3)/2+.05,.35,darkM);P(.03,lowTop-.4,.03,sd*(W/2+.005),(lowTop+.3)/2+.05,-.8,darkM)}  // garis pintu
 for(const sd of[-1,1]){P(.8,.12,.1,sd*.7,yf-.1,zf+.02,headM);P(.62,.1,.1,sd*.7,yt-.1,zt-.03,tailM)}     // lampu
 P(W*.5,.14,.06,0,yf-.22,zf+.06,grillM);P(W,.07,.3,0,.3,zf+.02,darkM);P(W,.07,.3,0,.3,zt-.02,darkM);       // grill, splitter, diffuser
 P(.04,.12,zf-zt-1.5,W/2+.01,.38,0,darkM);P(.04,.12,zf-zt-1.5,-W/2-.01,.38,0,darkM);                      // side skirt
 if(id==='sedan'){P(.02,.03,3.2,W/2+.01,lowTop+.08,-.1,chromeM);P(.02,.03,3.2,-W/2-.01,lowTop+.08,-.1,chromeM);P(.1,.06,.06,.5,.42,zt-.05,chromeM);P(.1,.06,.06,-.5,.42,zt-.05,chromeM)}
 if(id==='suv'){const L=zr1-zr2;for(const sd of[-1,1]){hide.push(P(.05,.06,L,sd*(W/2-.18),yr+.07,(zr1+zr2)/2,darkM))}hide.push(P(W-.5,.04,.06,0,yr+.07,zr1-.3,darkM),P(W-.5,.04,.06,0,yr+.07,zr2+.3,darkM));
  for(const sd of[-1,1])for(const z of[1.6,-1.55]){P(.14,.1,1.0,sd*(W/2+.02),M.r+.5,z,darkM)} P(W-.3,.14,.5,0,.38,zf-.1,chromeM);P(W-.3,.14,.4,0,.38,zt+.1,chromeM)}
 if(id==='sport'){hide.push(P(W-.5,.05,.3,0,yt+.16,zt+.18));for(const sd of[-1,1])P(.05,.14,.2,sd*(W/2-.4),yt+.08,zt+.2,darkM);P(.5,.03,.9,0,yf+.03,zf-.75,darkM,.06,true);hide.push(P(.5,.012,3,0,yr+.035,-.1,mat('#f2f2f2')))}
 if(id==='super'){hide.push(P(W+.04,.05,.55,0,1.04,zt-.1,cm,-.12));for(const sd of[-1,1]){P(.05,.28,.55,sd*(W/2+.02),1,zt-.1);P(.06,.34,.06,sd*.55,.88,zt+.05,darkM);P(.1,.26,.8,sd*(W/2-.02),.62,-1.05,darkM);P(.1,.14,.5,sd*(W/2),.5,.35,darkM)}
  P(.9,.05,.5,0,.42,zf-.2,darkM,-.08);P(.36,.12,.1,0,.46,zt-.04,darkM);P(.16,.14,.06,.18,.46,zt-.08,chromeM);P(.16,.14,.06,-.18,.46,zt-.08,chromeM);
  hide.push(P(.5,.02,1.2,0,yr+.03,-.4,darkM)) }
 return{g,hood,hide,M}}
function addWheels(host,M,wheels){const[fz,rz]=M.wb,x=M.W/2-.1;
 [[-x,rz],[-x,fz],[x,rz],[x,fz]].forEach((p,i)=>{const w=wheels[i];w.position.set(p[0],M.r,p[1]);const s=M.r/.46;w.scale.set(s*(M.cls==='Supercar'&&p[1]<0?1.3:1),s,s)})}
function standalone(id,col){const cm=mat(col),b=bodyParts(id,cm),g=new THREE.Group();g.add(b.g);const wh=[];
 for(let i=0;i<4;i++){const wg=new THREE.Group(),t=new THREE.Mesh(CG.tire,tireM),r=new THREE.Mesh(CG.rim,rimM);t.rotation.z=r.rotation.z=Math.PI/2;wg.add(t,r);g.add(wg);wh.push(wg)}
 addWheels(g,b.M,wh);return g}
function applyModel(car,id,col){const u=car.userData,M=MODELS[id];if(!u||!M)return;
 if(u.t2g){car.remove(u.t2g)}else for(const ch of[...car.children])if(ch.isMesh)car.remove(ch);
 const b=bodyParts(id,mat(col||carCol));u.t2g=b.g;car.add(b.g);u.model=id;addWheels(car,M,u.wheels);
 const[zf,yf,,,zr1,yr,zr2,,,zt,yt]=M.prof,hl=u.headlights;if(hl){hl[0].position.set(-.7,yf-.05,zf+.02);hl[1].position.set(.7,yf-.05,zf+.02)}
 if(u.snowRoof){const c=u.snowRoof.children;while(c.length>1)u.snowRoof.remove(c[c.length-1]);if(c[0]){c[0].rotation.x=0;c[0].position.set(0,yr+.06,(zr1+zr2)/2);c[0].scale.set((M.W-.2)/1.98,1,Math.max(.2,zr1-zr2)/1.94)}}
 u.fppHood=b.hood;u.fppHide=[...b.hide,u.snowRoof].filter(Boolean);u.fpp=M.fpp;u._fppCfg=null;u.stat=u.stat||statOf(id,{engine:0,speed:0,handling:0,brake:0,nos:0},100);
 if(u.nos==null)u.nos=100;if(typeof carFpp!=='undefined'&&carFpp.car===car){_cockpitCar=null}}

/* ---------- 4. FISIKA: NOS, TOP SPEED, KERUSAKAN ---------- */
T2.drive=(car,dt,fw,rt)=>{const u=car.userData,s=u.stat||statOf(u.model||'sedan',{engine:0,speed:0,handling:0,brake:0,nos:0},100);
 if(u.nos==null)u.nos=100;const want=(T2.nosKey||T2.wNos)&&fw>.2&&u.nos>0&&!(u.nosCd>0);
 if(want){u.nosOn=true;u.nos=Math.max(0,u.nos-100/s.nosDur*dt);u.nosIdle=0;if(u.nos<=0){u.nosOn=false;u.nosCd=2.2}}
 else{u.nosOn=false;u.nosIdle=(u.nosIdle||0)+dt;if(u.nosCd>0)u.nosCd-=dt;if(u.nosIdle>1.5)u.nos=Math.min(100,u.nos+s.nosRech*dt)}
 X.acc=s.acc;X.top=s.top;X.brake=s.brake;X.steer=s.steer;X.steerFall=s.steerFall;X.shake=0;
 if(u.nosOn){X.acc*=s.nosPow;X.top*=1+s.nosTop;X.shake=.1}
 const ax=(u.v-(u.pv==null?u.v:u.pv))/Math.max(dt,.001);u.pv=u.v;const k=Math.min(1,dt*6);
 T2.cp+=(clamp(ax*.0016,-.05,.05)-T2.cp)*k;T2.cr+=(clamp(-rt*Math.abs(u.v)*.0007,-.07,.07)-T2.cr)*Math.min(1,dt*4);
 T2.vib=(Math.random()-.5)*Math.min(.0022,Math.abs(u.v)*.00005)*(u.nosOn?2:1);
 T2.fov+=(clamp(Math.abs(u.v)*.22,0,14)+(u.nosOn?9:0)-T2.fov)*Math.min(1,dt*3);
 return X};
T2.hit=(car,v)=>{if(car!==cars[0])return;const u=car.userData,o=G.owned[G.active];if(!o)return;u.hp=Math.max(0,(u.hp==null?o.hp:u.hp)-Math.min(18,(Math.abs(v)-5)*.45));o.hp=u.hp;u.stat=statOf(G.active,o.up,u.hp);T2.dirty=1;
 if(u.hp<30&&!T2.warned){T2.warned=1;toast('⚠️ Mobil rusak parah — performa turun. Perbaiki di bengkel!')}};

/* ---------- 5. SUARA & EFEK NOS ---------- */
let AC=null,nz=null;
function nosSound(on){try{if(!soundEnabled&&on)return;if(on){AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const n=AC.sampleRate,b=AC.createBuffer(1,n,n),d=b.getChannelData(0);for(let i=0;i<n;i++)d[i]=Math.random()*2-1;
  const src=AC.createBufferSource();src.buffer=b;src.loop=true;const f=AC.createBiquadFilter();f.type='bandpass';f.frequency.value=1400;f.Q.value=.7;const gn=AC.createGain();gn.gain.value=0;gn.gain.linearRampToValueAtTime(.12,AC.currentTime+.08);src.connect(f);f.connect(gn);gn.connect(AC.destination);src.start();nz={src,gn,f};beep(90,.35,'sawtooth',.06)}
 else if(nz){const z=nz;nz=null;z.gn.gain.cancelScheduledValues(AC.currentTime);z.gn.gain.linearRampToValueAtTime(0,AC.currentTime+.18);z.src.stop(AC.currentTime+.2);beep(300,.12,'triangle',.04)}}catch(e){}}
const flames=new THREE.Group(),fm=new THREE.MeshBasicMaterial({color:0xff9a2a,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,depthWrite:false}),fb=new THREE.MeshBasicMaterial({color:0x4aa8ff,transparent:true,opacity:.8,blending:THREE.AdditiveBlending,depthWrite:false});
for(const sd of[-1,1]){const o=new THREE.Mesh(new THREE.ConeGeometry(.14,1.6,8),fm);o.rotation.x=-Math.PI/2;o.position.set(sd*.45,0,-.8);flames.add(o);const i=new THREE.Mesh(new THREE.ConeGeometry(.07,1,8),fb);i.rotation.x=-Math.PI/2;i.position.set(sd*.45,0,-.5);flames.add(i)}
flames.visible=false;
const css=document.createElement('style');css.textContent='#nosFx{position:fixed;inset:0;pointer-events:none;opacity:0;transition:opacity .25s;z-index:4;background:radial-gradient(circle at 50% 58%,transparent 42%,rgba(60,140,255,.38) 100%)}body.nosOn #nosFx{opacity:1;animation:nosP .12s infinite alternate}@keyframes nosP{to{opacity:.7}}'
 +'#bNos{position:fixed;left:14px;top:44%;width:58px;height:58px;border-radius:50%;z-index:30;font:800 13px sans-serif;color:#fff;background:rgba(40,110,230,.75);border:2px solid #9cc8ff;touch-action:none}body:not(.inCar) #bNos{display:none}'
 +'#t2hud{margin-top:6px;font:700 10px/13px sans-serif;color:#cfe3f5;text-align:left;white-space:nowrap;overflow:hidden}#t2hud .tr{height:5px;border-radius:9px;background:#ffffff26;overflow:hidden;margin:2px 0 6px}#t2hud .tr b{display:block;height:100%;width:0}'
 +'.t2s{display:grid;grid-template-columns:78px 1fr 40px;gap:6px;align-items:center;font:12px sans-serif;margin:3px 0}.t2s i{height:7px;border-radius:9px;background:#ffffff22;overflow:hidden}.t2s i b{display:block;height:100%;background:linear-gradient(90deg,#4aa8ff,#7dff9a)}'
 +'.t2c{background:#ffffff12;border:1px solid #ffffff25;border-radius:10px;padding:10px;font:13px/1.4 sans-serif;color:#eaf2fb}.t2c h4{margin:0 0 4px;font-size:15px}.t2tabs{display:flex;gap:6px;flex-wrap:wrap}.t2tabs .bBtn.on{outline:2px solid #7dff9a}#t2pvh canvas{width:100%;height:auto;border-radius:10px;background:radial-gradient(#34404f,#10151c)}';
document.head.appendChild(css);
const fx=document.createElement('div');fx.id='nosFx';document.body.appendChild(fx);
const bn=document.createElement('button');bn.id='bNos';bn.textContent='NOS';document.body.appendChild(bn);
bn.addEventListener('pointerdown',e=>{e.preventDefault();T2.nosKey=true});['pointerup','pointercancel','pointerleave'].forEach(t=>bn.addEventListener(t,()=>T2.nosKey=false));
addEventListener('keydown',e=>{if(e.code==='KeyN'&&!/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))T2.nosKey=true});addEventListener('keyup',e=>{if(e.code==='KeyN')T2.nosKey=false});addEventListener('blur',()=>{T2.nosKey=false;T2.wNos=false});
let lastW=0; // tekan W dua kali lalu tahan = NOS terus aktif (seperti lari otomatis, tapi di mobil)
addEventListener('keydown',e=>{if(e.code!=='KeyW'||e.repeat||/INPUT|TEXTAREA/.test((document.activeElement||{}).tagName||''))return;const n=performance.now();if(pl.car&&pl.seat===0&&n-lastW<300)T2.wNos=true;lastW=n});
addEventListener('keyup',e=>{if(e.code==='KeyW')T2.wNos=false});
const hud=document.createElement('div');hud.id='t2hud';hud.innerHTML='<div id="t2n">NOS</div><div class="tr"><b id="t2nb" style="background:linear-gradient(90deg,#2d7cff,#8fd0ff)"></b></div><div id="t2h">KONDISI</div><div class="tr"><b id="t2hb" style="background:linear-gradient(90deg,#ff5c5c,#ffd23f,#5be37d)"></b></div>';
$('speedo').appendChild(hud);

/* ---------- 6. INTERIOR FPP: dashboard, speedometer, jok, tangan ---------- */
const mkCv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const t=new THREE.CanvasTexture(c);t.minFilter=THREE.LinearFilter;return{c,x:c.getContext('2d'),t}};
const CL=mkCv(256,128),SC=mkCv(160,100),clM=new THREE.MeshBasicMaterial({map:CL.t}),scM=new THREE.MeshBasicMaterial({map:SC.t});
const cluster=new THREE.Mesh(new THREE.PlaneGeometry(.3,.15),clM),screen=new THREE.Mesh(new THREE.PlaneGeometry(.26,.16),scM);
const mSeat=lm('#222'),mAcc=lm('#ffd400'),mDash=lm('#111'),mTun=lm('#18181b'),mDoor=lm('#1d1d21'),mRed=lm('#d4182f'),mChrome=lm('#b9bec8');
const IB=[];const ib=(m)=>{const o=new THREE.Mesh(UB,m);o.castShadow=false;carCockpit.add(o);IB.push(o);return o};
const stripe=ib(mAcc),tunnel=ib(mTun),knob=ib(mChrome),cover=ib(mRed),pSeat=[ib(mSeat),ib(mSeat),ib(mSeat)],seatStr=[0,1,2,3].map(()=>ib(mAcc)),doorStr=[0,1].map(()=>ib(mAcc)),arm=[0,1].map(()=>ib(mDoor)),vents=[0,1,2].map(()=>ib(mDash)),pedals=[0,1].map(()=>ib(mChrome)),btns=[0,1,2,3,4].map(()=>ib(mAcc));
cluster.rotation.set(.5,Math.PI,0);screen.rotation.set(.5,Math.PI,0);carCockpit.add(cluster,screen);
const badge=new THREE.Mesh(UB,mAcc),mark=new THREE.Mesh(UB,mAcc);badge.scale.set(.05,.05,.006);badge.position.z=-.03;mark.scale.set(.03,.05,.03);mark.position.set(0,FPP_DEFAULT.wheelR,0);steeringWheel.add(badge,mark);
for(const h of cockpitHands){h.grip.position.set(h.side*FPP_DEFAULT.wheelR*.8,FPP_DEFAULT.wheelR*.58,-.03);const th=new THREE.Mesh(UB,h.hand.material);th.scale.set(.02,.02,.05);th.position.set(-h.side*.03,.02,-.02);h.hand.add(th)}
carCockpit.traverse(o=>{if(o.isMesh)o.frustumCulled=false});
const SS=(m,w,h,d,x,y,z)=>{m.scale.set(w,h,d);m.position.set(x,y,z)};
function layoutInterior(car){const u=car.userData,c=fppCfg(car),M=MODELS[u.model]||MODELS.sedan,th=M.int,cb=c.cabin,hp=c.hip,ey=c.eye,dy=c.dashY,df=c.dashFace;
 mSeat.color.set(th.seat);mAcc.color.set(th.acc);mDash.color.set(th.dash);mTun.color.set(th.dash);mDoor.color.set(th.dash);
 seatCushion.material=seatBack.material=seatHead.material=mSeat;doors[0].material=doors[1].material=mDoor;dashBase.material=dashFace.material=mDash;dashScreen.visible=false;
 cluster.position.set(c.wheel[0],dy+.1,df+.13);screen.position.set(ey[0]+.76,dy+.11,df+.08);SS(stripe,c.dashW*.98,.012,.022,0,dy+.008,df+.035);
 const top=hp[1],z0=hp[2]-.3,z1=df+.15,zc=(z0+z1)/2;SS(tunnel,.3,top-cb.floor,z1-z0,0,(top+cb.floor)/2,zc);SS(knob,.06,.08,.06,0,top+.05,zc+.12);SS(cover,.1,.03,.08,0,top+.016,zc-.12);cover.visible=u.model==='super';
 btns.forEach((b,i)=>SS(b,.035,.015,.03,-.1+i*.05,top+.012,zc+.28));
 const px=-hp[0];SS(pSeat[0],.56,.14,.6,px,hp[1]-.1,hp[2]+.06);SS(pSeat[1],.56,.72,.12,px,hp[1]+.3,hp[2]-.26);pSeat[1].rotation.x=-.12;SS(pSeat[2],.32,.2,.12,px,ey[1]+.02,ey[2]-.24);
 [[hp[0],0],[px,1]].forEach(([x],i)=>{SS(seatStr[i*2],.014,.5,.01,x-.14,hp[1]+.3,hp[2]-.195);SS(seatStr[i*2+1],.014,.5,.01,x+.14,hp[1]+.3,hp[2]-.195);seatStr[i*2].rotation.x=seatStr[i*2+1].rotation.x=-.12});
 for(let i=0;i<2;i++){const sd=i?1:-1,len=cb.front-cb.back;SS(doorStr[i],.02,.025,len*.85,sd*(cb.halfW-.06),dy-.1,(cb.front+cb.back)/2);SS(arm[i],.06,.05,.24,sd*(cb.halfW-.07),dy-.2,ey[2]+.1)}
 SS(vents[0],.11,.04,.02,ey[0]+.4,dy-.1,df-.004);SS(vents[1],.11,.04,.02,ey[0]+1.12,dy-.1,df-.004);SS(vents[2],.14,.04,.02,0,dy-.1,df-.004);
 SS(pedals[0],.07,.02,.11,c.wheel[0]-.06,c.foot[0],c.foot[1]+.12);SS(pedals[1],.05,.02,.1,c.wheel[0]+.1,c.foot[0],c.foot[1]+.12);pedals[0].rotation.x=pedals[1].rotation.x=-.5;
 T2.intFor=u.model}
function drawCluster(u,kmh){const x=CL.x,st=u.stat||{topKmh:200,nosTop:.15},mx=Math.ceil(st.topKmh*(1+st.nosTop)/50)*50,acc=(MODELS[u.model]||MODELS.sedan).int.acc,a0=.75*Math.PI,f=clamp(kmh/mx,0,1);
 x.fillStyle='#05070b';x.fillRect(0,0,256,128);x.lineWidth=7;x.lineCap='round';x.strokeStyle='#1c2a3a';x.beginPath();x.arc(70,72,52,a0,a0+1.5*Math.PI);x.stroke();
 x.strokeStyle=acc;x.beginPath();x.arc(70,72,52,a0,a0+f*1.5*Math.PI);x.stroke();x.lineWidth=2;x.strokeStyle='#8aa';x.fillStyle='#9ab';x.font='9px sans-serif';x.textAlign='center';
 for(let v=0;v<=mx;v+=mx>=250?50:25){const a=a0+v/mx*1.5*Math.PI;x.beginPath();x.moveTo(70+Math.cos(a)*43,72+Math.sin(a)*43);x.lineTo(70+Math.cos(a)*49,72+Math.sin(a)*49);x.stroke();x.fillText(v,70+Math.cos(a)*34,75+Math.sin(a)*34)}
 const na=a0+f*1.5*Math.PI;x.strokeStyle='#ff3b3b';x.lineWidth=3;x.beginPath();x.moveTo(70,72);x.lineTo(70+Math.cos(na)*46,72+Math.sin(na)*46);x.stroke();
 x.fillStyle='#fff';x.font='bold 30px sans-serif';x.fillText(Math.round(kmh),70,98);x.font='10px sans-serif';x.fillStyle='#8aa';x.fillText('KM/J',70,111);
 const gear=kmh<2?'N':String(clamp(Math.ceil(kmh/(st.topKmh/6)),1,6)),rp=kmh<2?.12:((kmh%(st.topKmh/6))/(st.topKmh/6))*.8+.15;
 x.fillStyle=acc;x.font='bold 44px sans-serif';x.fillText(gear,195,60);x.fillStyle='#8aa';x.font='10px sans-serif';x.fillText('GEAR',195,74);
 for(let i=0;i<16;i++){x.fillStyle=i/16<rp?(i>12?'#ff3b3b':acc):'#1c2a3a';x.fillRect(138+i*7,84,5,10)}
 x.fillStyle='#8aa';x.fillText('RPM',195,108);x.fillStyle='#1c2a3a';x.fillRect(138,114,112,6);x.fillStyle='#4aa8ff';x.fillRect(138,114,112*(u.nos||0)/100,6);x.fillStyle='#4aa8ff';x.font='bold 9px sans-serif';x.textAlign='left';x.fillText('NOS',138,111);CL.t.needsUpdate=true}
function drawScreen(u){const x=SC.x,t=Math.floor(worldMin),hd=Math.round(((-(pl.car?pl.car.rotation.y:0)*180/Math.PI)%360+360)%360),rad=(typeof radioCur!=='undefined'&&radioCur&&typeof RADIO_NAMES!=='undefined')?RADIO_NAMES[radioCur-1]:'Radio mati';
 x.fillStyle='#07131f';x.fillRect(0,0,160,100);x.strokeStyle='#17405f';x.lineWidth=1;for(let i=0;i<8;i++){x.beginPath();x.moveTo(0,i*14);x.lineTo(160,i*14+8);x.stroke();x.beginPath();x.moveTo(i*22,0);x.lineTo(i*22+10,100);x.stroke()}
 x.fillStyle='#69cfff';x.font='bold 12px sans-serif';x.textAlign='left';x.fillText('MYTOWN NAV',8,16);x.fillStyle='#fff';x.font='bold 20px sans-serif';x.fillText(String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'),8,42);
 x.font='11px sans-serif';x.fillStyle='#bfe';x.fillText((MODELS[u.model]||MODELS.sedan).name,8,60);x.fillText('Arah '+hd+'°',8,76);x.fillStyle='#ffd23f';x.fillText('📻 '+String(rad).slice(0,16),8,92);
 x.fillStyle='#ff3b3b';x.beginPath();x.moveTo(128,50);x.lineTo(138,76);x.lineTo(128,70);x.lineTo(118,76);x.closePath();x.fill();SC.t.needsUpdate=true}
const _lc=layoutCockpit;let _dc=0,_ds=0;
layoutCockpit=function(car,steer){const reb=_cockpitCar!==car;_lc(car,steer);if(reb||T2.intFor!==car.userData.model)layoutInterior(car);
 const now=performance.now(),u=car.userData;if(now-_dc>55){_dc=now;drawCluster(u,Math.abs(u.v||0)*3.6)}if(now-_ds>500){_ds=now;drawScreen(u)}};

/* ---------- 7. DEALER & BENGKEL (bangunan di dunia) ---------- */
const LOT={x:0,z:0,ok:false};
function rectFree(x,z,w,d){for(let sx=x;sx<=x+w;sx+=3.5)for(let sz=z;sz<=z+d;sz+=3.5){if(push({x:sx,z:sz,y:0},1.4))return false;const y=carY(sx,sz,0);if(y>.5||y<-.2)return false}return true}
function findLot(w,d){const hx=41,hz=268,c=[];for(let x=14;x<SZ-60;x+=6)for(let z=14;z<SZ-60;z+=6){const mx=((x%P)+P)%P,mz=((z%P)+P)%P;if(mx<10||mx+w>66||mz<10||mz+d>66)continue;c.push([x,z,Math.hypot(x+w/2-hx,z+d/2-hz)])}
 c.sort((a,b)=>a[2]-b[2]);let n=0;for(const[x,z]of c){if(++n>1800)break;if(rectFree(x,z,w,d))return{x:x+w/2,z:z+d/2}}return null}
const lotG=new THREE.Group(),turn=[];
const bx=(w,h,d,x,y,z,m)=>{const o=new THREE.Mesh(UB,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;lotG.add(o);return o};
function signPlane(t1,t2,w,h,col){const c=mkCv(512,128),x=c.x;x.fillStyle='#0b0f16';x.fillRect(0,0,512,128);x.fillStyle=col;x.fillRect(0,120,512,8);x.fillStyle='#fff';x.font='bold 54px sans-serif';x.textAlign='center';x.fillText(t1,256,66);x.fillStyle=col;x.font='bold 26px sans-serif';x.fillText(t2,256,102);c.t.needsUpdate=true;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:c.t}))}
function tagPlane(id){const M=MODELS[id],c=mkCv(256,96),x=c.x;x.fillStyle='#0b0f16';x.fillRect(0,0,256,96);x.fillStyle='#ffd23f';x.font='bold 30px sans-serif';x.textAlign='center';x.fillText(M.name,128,36);x.fillStyle='#7dff9a';x.font='bold 24px sans-serif';x.fillText(M.price?fmt(M.price):'Mobil awal',128,72);c.t.needsUpdate=true;return new THREE.Mesh(new THREE.PlaneGeometry(2.6,.98),new THREE.MeshBasicMaterial({map:c.t}))}
function buildLot(){const f=findLot(40,26);LOT.ok=!!f;if(!f){console.warn('[T2] lot kosong tidak ditemukan, memakai posisi cadangan');}const c=f||{x:100,z:330};LOT.x=c.x;LOT.z=c.z;lotG.position.set(c.x,0,c.z);
 const fl=mat('#5c6068'),wall=mat('#e9edf2'),acc=mat('#d4182f'),roof=mat('#232830');
 bx(40,.06,26,0,.15,0,fl);                                                // pelataran
 bx(24,.08,12,-8,.19,-7,mat('#2d3139'));bx(12.6,.08,12,7.5,.19,-7,mat('#3a3f48'));
 bx(24,5,.4,-8,2.7,-13,wall);bx(.4,5,12,-20,2.7,-7,wall);bx(.4,5,12,4,2.7,-7,wall);bx(25,.5,12.8,-8,5.4,-7,roof);bx(25,.3,.3,-8,5.0,-.6,acc);  // dealer
 bx(12.6,5,.4,10.5,2.7,-13,wall);bx(.4,5,12,17,2.7,-7,wall);bx(13.2,.5,12.8,10.5,5.4,-7,roof);bx(13,.3,.3,10.5,5.0,-.6,acc);                 // bengkel
 const s1=signPlane('AUTO MEGA','DEALER MOBIL',9,2.25,'#ffd23f');s1.position.set(-8,6.5,-.4);lotG.add(s1);const s2=signPlane('BENGKEL','TURBO GARAGE',6,1.5,'#4aa8ff');s2.position.set(10.5,6.4,-.4);lotG.add(s2);
 [-14,-8,-2,4].forEach((px,i)=>{const id=ORDER[i],pad=new THREE.Mesh(new THREE.CylinderGeometry(2.6,2.6,.25,24),mat('#15181e'));pad.position.set(px-3,.3,-7);lotG.add(pad);
  const col=['#c9c9d4','#3fa7ff','#e0312b','#ffd23f'][i],car=standalone(id,col);car.position.set(px-3,.45,-7);car.rotation.y=.6;lotG.add(car);turn.push(car);
  const tg=tagPlane(id);tg.position.set(px-3,1.25,-3.4);lotG.add(tg)});
 // alat bengkel: lift, lemari, ban
 bx(5.2,.3,2.6,10.5,.3,-6,mat('#e8b400'));bx(.3,2.3,.3,8.1,1.3,-6,mat('#444'));bx(.3,2.3,.3,12.9,1.3,-6,mat('#444'));bx(2.4,1.4,.8,14.6,.85,-12,mat('#c0392b'));
 for(let i=0;i<4;i++){const t=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.35,12),tireM);t.rotation.x=Math.PI/2;t.position.set(5.5,.35+(i>1?.7:0),-11.7+(i%2)*1.1);lotG.add(t)}
 S.add(lotG);
 const wc=(x,z,w,d)=>addWallCollider(c.x+x,c.z+z,w,d,5);wc(-8,-13,24,.6);wc(-20,-7,.6,12);wc(4,-7,.6,12);wc(10.5,-13,12.6,.6);wc(17,-7,.6,12);
 [-14,-8,-2,4].forEach(px=>addWallCollider(c.x+px-3,c.z-7,4.6,3.6,1.2));addWallCollider(c.x+10.5,c.z-6,5.4,2.8,1);
 T2.parkD={x:c.x-8,z:c.z+5.5};T2.parkW={x:c.x+10.5,z:c.z+5.5};
 P3.spot({id:'t2-dealer',x:c.x-8,z:c.z-3,r:10,label:'🏪 Dealer mobil — lihat & beli kendaraan',when:()=>!shopOpen,fn:openDealer});
 P3.spot({id:'t2-bengkel',x:c.x+10.5,z:c.z-3,r:7,label:'🔧 Bengkel — perbaikan & upgrade',when:()=>!shopOpen,fn:openWorkshop})}

/* ---------- 8. UI DEALER & BENGKEL (memakai #shopModal yang sudah ada) ---------- */
const PVCOL={sedan:'#c9c9d4',suv:'#3fa7ff',sport:'#e0312b',super:'#ffd23f'},NOSR={sedan:.55,suv:.45,sport:.75,super:.85},ZERO=()=>({engine:0,speed:0,handling:0,brake:0,nos:0});
const money$=()=>{$('shopMoney').textContent='Uang: '+fmt(money)};
const bar=(n,v,t)=>`<div class="t2s"><span>${n}</span><i><b style="width:${Math.round(clamp(v,0,1)*100)}%"></b></i><small>${t}</small></div>`;
function pvShow(id){if(!T2.pv){const c=document.createElement('canvas');c.width=420;c.height=190;const r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true});r.setSize(420,190,false);const s=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,420/190,.1,60);
  s.add(new THREE.HemisphereLight(0xffffff,0x445566,1.1));const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(5,8,6);s.add(dl);cam.position.set(7.5,3.3,8.5);cam.lookAt(0,.9,0);T2.pv={c,r,s,cam,m:null,id:null}}
 const p=T2.pv;if(p.id!==id){if(p.m)p.s.remove(p.m);p.m=standalone(id,PVCOL[id]);p.s.add(p.m);p.id=id}}
function pvLoop(){const p=T2.pv;if(T2.mode!=='dealer'||$('shopModal').style.display==='none'){T2.mode=null;return}if(p&&p.m){p.m.rotation.y+=.014;p.r.render(p.s,p.cam)}requestAnimationFrame(pvLoop)}
function renderDealer(){const id=T2.sel,M=MODELS[id],own=G.owned[id],L=$('shopList');money$();
 L.innerHTML='<div class="t2tabs">'+ORDER.map(k=>`<button class="bBtn${k===id?' on':''}" data-a="sel" data-i="${k}">${MODELS[k].cls}${G.owned[k]?' ✓':''}</button>`).join('')+'</div><div id="t2pvh"></div>'
 +`<div class="t2c"><h4>${M.name} · ${M.cls}</h4>${M.desc}`
 +bar('Kecepatan',M.top/260,M.top+' km/j')+bar('Akselerasi',M.acc/26,M.acc.toFixed(0))+bar('Handling',M.steer/2.3,M.steer.toFixed(1))+bar('Rem',M.brake/50,M.brake.toFixed(0))+bar('NOS',NOSR[id],'+'+Math.round(M.nosTop*100)+'%')
 +`<div style="margin-top:6px;opacity:.85">Dengan NOS ±${Math.round(M.top*(1+M.nosTop))} km/j · NOS ${M.nosDur} dtk · 2 kursi · setir kanan</div></div>`
 +(own?(G.active===id?'<button class="bBtn" disabled style="padding:12px;opacity:.7">✔ Mobil yang sedang dipakai</button>':`<button class="bBtn" data-a="use" data-i="${id}" style="padding:12px">🚗 Pakai mobil ini (muncul di depan dealer)</button>`)
  :`<button class="bBtn" data-a="buy" data-i="${id}" style="padding:12px;display:flex;justify-content:space-between"><span>🛒 Beli ${M.name}</span><span>${fmt(M.price)}</span></button>`);
 pvShow(id);$('t2pvh').appendChild(T2.pv.c)}
function renderWork(){const id=T2.wsel,M=MODELS[id],o=G.owned[id],st=statOf(id,o.up,o.hp),L=$('shopList');money$();
 let h='<div class="t2tabs">'+ORDER.filter(k=>G.owned[k]).map(k=>`<button class="bBtn${k===id?' on':''}" data-a="wsel" data-i="${k}">${MODELS[k].name}${k===G.active?' ★':''}</button>`).join('')+'</div>'
 +`<div class="t2c"><h4>${M.name}</h4>Kondisi ${Math.round(o.hp)}% · Vmax ${Math.round(st.topKmh)} km/j (NOS ±${Math.round(st.topKmh*(1+st.nosTop))})<br>Akselerasi ${st.acc.toFixed(1)} · Rem ${st.brake.toFixed(0)} · Handling ${st.steer.toFixed(2)} · NOS ${st.nosDur.toFixed(1)} dtk, isi ulang ${(100/st.nosRech).toFixed(0)} dtk</div>`
 +`<button class="bBtn" data-a="rep" style="display:flex;justify-content:space-between;padding:11px 14px"><span>🛠️ Perbaiki mobil</span><span>${o.hp>=99.5?'Sudah prima':fmt((100-o.hp)*M.rep)}</span></button>`;
 for(const[k,n,d,b]of UPS){const lv=o.up[k];h+=`<button class="bBtn" data-a="up" data-i="${k}" style="display:block;text-align:left;padding:10px 14px"><div style="display:flex;justify-content:space-between"><span>${n} · Lv ${lv}/${MAXLV}</span><span>${lv>=MAXLV?'MAX':fmt(b*(lv+1)*M.pm)}</span></div><small style="opacity:.8">${d} ${'●'.repeat(lv)+'○'.repeat(MAXLV-lv)}</small></button>`}
 L.innerHTML=h}
function refreshActive(move){const car=cars[0],o=G.owned[G.active];if(!car||!o)return;const u=car.userData;u.hp=o.hp;u.stat=statOf(G.active,o.up,o.hp);u.nos=100;u.nosOn=false;applyModel(car,G.active,carCol);T2.warned=0;
 if(move&&pl.car!==car&&T2.parkD){const x=T2.parkD.x,z=T2.parkD.z;car.position.set(x,Math.max(carY(x,z,0),.12),z);car.rotation.set(0,0,0);u.v=0}}
const refreshStat=()=>{const u=cars[0].userData,o=G.owned[G.active];u.stat=statOf(G.active,o.up,u.hp==null?o.hp:u.hp)};
T2.act=(a,i)=>{
 if(a==='sel'){T2.sel=i;renderDealer();return}
 if(a==='wsel'){T2.wsel=i;renderWork();return}
 if(a==='buy'){const M=MODELS[i];if(G.owned[i])return;if(money<M.price){toast('💸 Uang belum cukup — butuh '+fmt(M.price));beep(180,.2,'square');return}
  money-=M.price;G.owned[i]={up:ZERO(),hp:100};G.active=i;save();refreshActive(true);toast('✅ '+M.name+' dibeli! Mobil menunggu di depan dealer');beep(660,.12);renderDealer();return}
 if(a==='use'){if(!G.owned[i])return;G.active=i;save();refreshActive(true);toast('🚗 '+MODELS[i].name+' dipakai — menunggu di depan dealer');renderDealer();return}
 if(a==='rep'){const o=G.owned[T2.wsel],M=MODELS[T2.wsel];if(o.hp>=99.5){toast('Mobil sudah dalam kondisi prima');return}const c=Math.round((100-o.hp)*M.rep);if(money<c){toast('💸 Biaya perbaikan '+fmt(c)+' — uang belum cukup');return}
  money-=c;o.hp=100;if(T2.wsel===G.active){cars[0].userData.hp=100;refreshStat()}save();T2.warned=0;toast('🛠️ Mobil diperbaiki — kondisi 100%');beep(520,.12);renderWork();return}
 if(a==='up'){const id=T2.wsel,o=G.owned[id],M=MODELS[id],u=UPS.find(q=>q[0]===i);if(!u||o.up[i]>=MAXLV){toast('Upgrade sudah maksimal');return}const c=Math.round(u[3]*(o.up[i]+1)*M.pm);
  if(money<c){toast('💸 Butuh '+fmt(c)+' untuk upgrade ini');beep(180,.2,'square');return}money-=c;o.up[i]++;save();if(id===G.active)refreshStat();toast('✅ '+u[1]+' naik ke Lv '+o.up[i]);beep(700,.12,'triangle');renderWork()}};
function openModal(t){shopOpen=true;clearKeys();document.exitPointerLock&&document.exitPointerLock();$('shopTitle').textContent=t;$('shopModal').style.display='flex'}
function openDealer(){T2.sel=T2.sel||G.active;T2.mode='dealer';openModal('🏪 AUTO MEGA DEALER');renderDealer();pvLoop()}
function openWorkshop(){T2.wsel=G.owned[T2.wsel]?T2.wsel:G.active;T2.mode='work';openModal('🔧 BENGKEL TURBO');renderWork()}
$('shopList').addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-a]');if(b&&!b.disabled)T2.act(b.dataset.a,b.dataset.i)});

/* ---------- 9. HOOK PER-FRAME ---------- */
P3.post.push(dt=>{const car=pl.car,drv=!!car&&pl.seat===0,u=drv?car.userData:null;
 hud.style.display=drv?'block':'none';if(!drv)T2.wNos=false;
 if(drv){const hpv=car===cars[0]&&u.hp!=null?u.hp:100;$('t2nb').style.width=(u.nos||0)+'%';$('t2hb').style.width=hpv+'%';
  $('t2n').textContent='NOS '+Math.round(u.nos||0)+'%'+(u.nosOn?' · AKTIF':u.nosCd>0?' · panas':(u.nos<100?' · mengisi ulang':' · siap (W 2x / N)'));$('t2h').textContent=(MODELS[u.model]||MODELS.sedan).name+' · kondisi '+Math.round(hpv)+'%'}
 const on=!!(drv&&u.nosOn);if(on!==T2.fx){T2.fx=on;document.body.classList.toggle('nosOn',on);nosSound(on)}
 if(on){if(flames.parent!==car)car.add(flames);flames.position.set(0,.48,((MODELS[u.model]||MODELS.sedan).prof[9])-.1);flames.visible=!carFpp.active;const k=.8+Math.random()*.5;flames.scale.set(1,1,k)}else flames.visible=false;
 if(carFpp.active&&car){const d=((K.PageUp?1:0)-(K.PageDown?1:0))*dt*1.4;if(d)carFpp.pit=clamp((carFpp.pit||0)+d,-.8,.55)}
 for(const t of turn)t.rotation.y+=dt*.5;
 T2.sv=(T2.sv||0)+dt;if(T2.dirty&&T2.sv>3){T2.sv=0;T2.dirty=0;save()}});

/* ---------- 10. INISIALISASI ---------- */
try{const W=['suv','sport','sedan','suv','super','sport'];
 for(let i=1;i<=6&&i<cars.length;i++)if(cars[i]!==raceGridCar)applyModel(cars[i],W[i-1],COLS[i]);
 applyModel(raceGridCar,'sport','#ffd23f');
 [['sport','#33b5e5'],['super','#e95e45']].forEach((m,i)=>raceOpponents[i]&&applyModel(raceOpponents[i].g,m[0],m[1]));
 const TM=['sedan','suv','sedan','sport','suv','sedan','sedan','suv','sport','sedan','suv','sedan'];tr.forEach((t,i)=>applyModel(t.g,TM[i%12],COLS[i%7]));
 refreshActive(false)}catch(e){console.error('[T2] init mobil',e)}
try{buildLot()}catch(e){console.error('[T2] dealer',e)}
// tandai di minimap & peta besar (POIS dipakai keduanya; bisa juga dipilih jadi tujuan rute)
try{const L2=$('mapLeg');[['Dealer Mobil','🏪',LOT.x-8,LOT.z-3,[0,28]],['Bengkel','🔧',LOT.x+10.5,LOT.z-3,[0,-24]]].forEach(([n,e,x,z,lo])=>{const p={n,e,x,z,lo};POIS.push(p);if(L2){const b=document.createElement('button');b.className='chip';b.textContent=e+' '+n;b.onclick=()=>togglePoi(p);L2.appendChild(b)}})}catch(e){console.error('[T2] poi',e)}
})();
