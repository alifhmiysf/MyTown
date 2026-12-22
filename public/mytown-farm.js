/* MyTown — Pertanian & Perikanan (Tahap 1) */
(function(){'use strict';
const P3=window.P3;if(!P3||!P3.spot)return;
const KEY='myTownFarm',rp=n=>'Rp '+Math.round(n).toLocaleString('id-ID');
// id:[nama,ikon,harga bibit,harga jual,detik tumbuh,pH min,pH maks]
const CROP={padi:['Padi','🌾',3000,12000,180,5.5,7],kangkung:['Kangkung','🥬',2000,7000,90,5.5,7],selada:['Selada','🥗',3000,9000,120,6,7],wortel:['Wortel','🥕',4000,14000,200,6,7],tomat:['Tomat','🍅',5000,20000,260,6,6.8],cabai:['Cabai','🌶️',6000,26000,300,6,7],terong:['Terong','🍆',5000,19000,270,5.5,6.8],jagung:['Jagung','🌽',6000,24000,320,5.8,7],bayam:['Bayam','🌿',2000,7500,100,6,7],bawang:['Bawang','🧅',4000,16000,240,6,7],kentang:['Kentang','🥔',5000,18000,280,5,6.5],mangga:['Pohon Mangga','🥭',40000,90000,1200,5.5,7],jati:['Pohon Jati','🌳',50000,600000,1800,6,7.5]};
const FISH={lele:['Lele',1500,12000,240,.3],nila:['Nila',2000,18000,330,.45],mas:['Ikan Mas',3000,26000,420,.6],gurame:['Gurame',5000,55000,720,.9]};
const SUP={pupuk:['Pupuk','🧪',5000],kapur:['Kapur Dolomit (pH naik)','⚪',4000],sulfur:['Belerang (pH turun)','🟡',4000],pestisida:['Pestisida','🧴',8000],pakan:['Pakan Ikan','🟤',2000]};
const IOT={sensor:['Sensor tanah & air',500000],irigasi:['Irigasi otomatis',1500000],feeder:['Pemberi pakan otomatis',1200000],aerator:['Aerator otomatis',900000],hub:['Smart Farm Hub (pupuk, pH, hama, panen, tanam ulang)',7500000]};
const HOUSE=[['Gubuk kayu',0,'#7a5636','#b59a58'],['Rumah kayu',750000,'#a9774a','#8a3b2a'],['Rumah berinterior',2000000,'#e3d3ad','#8a3b2a'],['Rumah tani modern',5000000,'#eee8d6','#3f6a4a'],['Farmhouse mewah',12000000,'#f6f0df','#2f7a55']];
const PL=window.MT_PLANTS;if(PL)Object.assign(CROP,PL.crops); // 297 jenis tambahan dari mytown-plants.js
for(const k in CROP)inventoryCatalog['farm_'+k]={name:CROP[k][0],icon:CROP[k][1],type:'produce',price:CROP[k][3]},inventoryCatalog['seed_'+k]={name:'Bibit '+CROP[k][0],icon:'🌱',type:'tool'};
for(const k in FISH)inventoryCatalog['farm_'+k]={name:FISH[k][0],icon:'🐟',type:'produce',price:FISH[k][2]};
for(const k in SUP)inventoryCatalog[k]={name:SUP[k][0],icon:SUP[k][1],type:'tool'};
const mine=id=>/^(farm_|seed_)/.test(id)||!!SUP[id];
const N=384,COLS=24;
const F={plots:Array.from({length:N},()=>({o:0,till:0,w:20,f:15,ph:+(4.6+Math.random()*1.4).toFixed(1),c:'',g:0,pest:0})),pond:{lv:0,kind:'',n:0,g:0,hp:100,food:0,o2:4,ph:6,dirt:100},iot:{},house:0,items:{}};
try{const s=JSON.parse(localStorage.getItem(KEY));if(s){if(s.plots&&s.plots.length===96){const a=F.plots;s.plots.forEach((p,i)=>a[Math.floor(i/12)*24+i%12]=p);s.plots=a}Object.assign(F,s)}}catch(e){}
for(const id in F.items)if(F.items[id]>0&&!inventoryCount(id))giveInventoryItem(id,F.items[id]);
const save=()=>{F.items={};for(const i of inventory)if(mine(i.id))F.items[i.id]=(F.items[i.id]||0)+i.qty;try{localStorage.setItem(KEY,JSON.stringify(F))}catch(e){}};
const have=id=>inventoryCount(id),use=id=>takeInventoryItem(id,1);
const pay=n=>{if(money<n){toast('Uang tidak cukup: '+rp(n));return false}money-=n;return true};
// ---------- panel ----------
const ui=document.createElement('div');ui.style.cssText='position:fixed;right:12px;top:70px;width:min(340px,90vw);max-height:72vh;overflow:auto;display:none;z-index:40;background:#f6f0df;color:#3b2a18;border:3px solid #3f6a4a;border-radius:14px;padding:12px;font:13px Segoe UI,Arial';document.body.appendChild(ui);
let view=null;
function draw(){if(!view)return;const[title,info,acts]=view();const sc=ui.scrollTop;ui.innerHTML='';const add=(tag,text,css)=>{const e=document.createElement(tag);e.textContent=text;e.style.cssText=css;ui.appendChild(e);return e};
 add('b',title,'display:block;font-size:16px');add('div',info+'\nUang: '+rp(money),'white-space:pre-line;margin:6px 0');
 for(const[t,fn]of acts.concat([['Tutup',null]])){const b=add('button',t,'display:block;width:100%;margin:4px 0;padding:8px;border:0;border-radius:8px;background:#3f6a4a;color:#fff;cursor:pointer');b.onclick=()=>{if(!fn){view=null;ui.style.display='none';return}fn();save();paint();draw()}}ui.scrollTop=sc}
const open=v=>{view=v;ui.style.display='block';draw()};
addEventListener('keydown',e=>{if(e.code==='Escape'){view=null;ui.style.display='none'}});
// ---------- dunia ----------
const CX=548,CZ=-150,G=P3.group(CX,CZ,90,420),Y=(x,z)=>P3.gy(x,z);
const box=(g,w,h,d,c,x,y,z,col)=>P3.box(g,w,h,d,c,x,y,z,{col:!!col,ns:!col});
const U={b:new THREE.BoxGeometry(1,1,1),c:new THREE.CylinderGeometry(.5,.5,1,14),s:new THREE.SphereGeometry(.5,14,10),k:new THREE.ConeGeometry(.5,1,10),t:new THREE.TorusGeometry(.5,.07,8,18)};
const MT={},mt=c=>typeof c==='string'?MT[c]||(MT[c]=new THREE.MeshLambertMaterial({color:c})):c;
const see=(c,o)=>new THREE.MeshLambertMaterial({color:c,transparent:true,opacity:o,depthWrite:false});
const glass=see('#bfe8f0',.3),lit=new THREE.MeshBasicMaterial({color:'#fff1b8'});
// bentuk: posisi pusat, ukuran, rotasi
const m=(g,t,c,x,y,z,w,h,d,rx,ry,rz)=>{const o=new THREE.Mesh(U[t],mt(c));o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx||0,ry||0,rz||0);g.add(o);return o};
const grp=(p,x,y,z)=>{const g=new THREE.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g};
function person(p,shirt,sit){const g=grp(p),h=sit?-.45:0;
 const arms=grp(g,0,1.45+h,0);g.arms=arms;for(const s of[-.13,.13]){if(sit){m(g,'c','#34495e',s,.55,.22,.2,.5,.2,1.57);m(g,'c','#34495e',s,.3,.45,.18,.5,.18)}else m(g,'c','#34495e',s,.42,0,.2,.84,.2);m(arms,'c',shirt,s*2.6,-.3,0,.13,.65,.13,0,0,s);m(arms,'s','#d9a577',s*3.1,-.65,0,.12,.14,.12)}
 m(g,'c',shirt,0,1.15+h,0,.5,.66,.32);m(g,'s',shirt,0,1.45+h,0,.55,.24,.34);m(g,'c','#d9a577',0,1.55+h,0,.14,.14,.14);m(g,'s','#d9a577',0,1.75+h,0,.34,.38,.34);m(g,'s','#3a2818',0,1.85+h,-.03,.37,.25,.37);
 for(const s of[-.07,.07])m(g,'s','#2a2018',s,1.77+h,.16,.045,.045,.03);return g}
// bangunan berpintu yang bisa dimasuki; pintu menghadap +z
function tex(color,draw,rx,ry){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,64,64);draw(x);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);return new THREE.MeshLambertMaterial({color,map:t})}
const plaster=x=>{for(let i=0;i<350;i++){x.fillStyle=i%2?'#e8e8e8':'#f6f6f6';x.fillRect(Math.random()*64,Math.random()*64,2,2)}};
const planks=x=>{for(let r=0;r<4;r++){x.fillStyle=r%2?'#e4e4e4':'#f8f8f8';x.fillRect(0,r*16,64,16);x.fillStyle='#8a8a8a';x.fillRect(0,r*16,64,1);x.fillRect((r*23)%64,r*16,1,16)}};
const tiles=x=>{for(let r=0;r<4;r++)for(let i=-1;i<5;i++){const a=i*16+(r%2)*8;x.fillStyle=(i+r)%3?'#f0f0f0':'#d4d4d4';x.fillRect(a,r*16,15,14);x.fillStyle='#777';x.fillRect(a,r*16+13,15,3)}};
const stones=x=>{x.fillStyle='#777';x.fillRect(0,0,64,64);for(let r=0;r<3;r++)for(let i=-1;i<4;i++){x.fillStyle=(i+r)%2?'#ddd':'#c2c2c2';x.fillRect(i*22+(r%2)*11+1,r*21+1,19,18)}};
const stoneM=tex('#b8b0a0',stones,5,1),woodM=tex('#8a5a35',planks,1,2),beamM=tex('#6a4528',planks,4,1);
function building(x,z,w,d,wall,roof,floor){const y=Y(x,z),g=grp(G,x,y,z),W=3.2,sw=(w-2)/2;
 if(typeof wall==='string'){wall=tex(wall,plaster,3,2);roof=tex(roof,tiles,5,4);floor=tex(floor,planks,3,4)}
 m(g,'b',floor,0,.05,0,w,.1,d);
 const solid=(a,b,c,e)=>{m(g,'b',wall,a,W/2,b,c,W,e);m(g,'b',stoneM,a,.3,b,c+.08,.6,e+.08);addWallCollider(x+a,z+b,c,e,y+W,y)};
 solid(0,-d/2,w,.3);solid(-w/2,0,.3,d);solid(w/2,0,.3,d);for(const s of[-1,1])solid(s*(1+sw/2),d/2,sw,.3);
 m(g,'b',wall,0,2.9,d/2,2,.6,.3);for(const s of[-1,1])m(g,'b',woodM,s*1.05,1.3,d/2,.14,2.6,.42);m(g,'b',woodM,0,2.66,d/2,2.3,.16,.42);
 for(const a of[-w/2,w/2])for(const b of[-d/2,d/2])m(g,'b',beamM,a,W/2,b,.4,W,.4);
 const win=(a,b,ry)=>{const f=grp(g,a,1.75,b);f.rotation.y=ry;m(f,'b','#f4f0e4',0,0,0,1.6,1.3,.1);m(f,'b',glass,0,0,.07,1.4,1.1,.03);m(f,'b','#f4f0e4',0,0,.09,.06,1.1,.03);m(f,'b','#f4f0e4',0,0,.09,1.4,.06,.03);
  for(const s of[-1,1]){m(f,'b',woodM,s*1.02,0,.05,.4,1.3,.08);for(let i=0;i<5;i++)m(f,'b','#4a2f1a',s*1.02,-.45+i*.22,.1,.32,.04,.02)}
  m(f,'b',woodM,0,-.8,.2,1.6,.22,.3);for(let i=0;i<6;i++){m(f,'s','#4a8a3c',-.6+i*.24,-.66,.22,.26,.2,.26);m(f,'s',i%2?'#d9486a':'#e8c23a',-.6+i*.24,-.55,.28,.1,.1,.1)}};
 for(const s of[-1,1]){win(s*(1+sw/2),d/2+.18,0);win(s*(w/2+.18),0,s*1.5708)}
 // atap + plafon
 const run=w/2+.6,rise=run*.42,slope=Math.atan2(rise,run),len=Math.hypot(run,rise);
 for(const s of[-1,1]){m(g,'b',roof,s*run/2,W+rise/2+.05,.35,len,.16,d+1.5,0,0,-s*slope);m(g,'b','#f4f0e4',s*run/2,W+rise/2,d/2+1.1,len,.14,.1,0,0,-s*slope)}
 m(g,'c',beamM,0,W+rise+.16,.35,.26,d+1.6,.26,1.5708);
 for(const s of[-1,1])for(let i=0;i<6;i++)m(g,'b',wall,0,W+rise*(i+.5)/6,s*d/2,w*(1-(i+.5)/6),rise/6+.02,.2);
 m(g,'b',wall,0,W-.04,0,w-.1,.08,d-.1);for(let i=-2;i<=2;i++)m(g,'b',beamM,0,W-.16,i*d/5,w-.3,.16,.18);
 m(g,'b',stoneM,w/4,W+rise,-d/4,.7,1.6,.7);m(g,'b','#8a8780',w/4,W+rise+.86,-d/4,.9,.14,.9);
 // teras
 m(g,'b',woodM,0,.06,d/2+.9,w,.12,1.6);m(g,'b',stoneM,0,.03,d/2+1.95,2.4,.08,.5);for(const s of[-1,1]){m(g,'c','#f4f0e4',s*1.8,1.35,d/2+1.55,.16,2.7,.16);m(g,'s',lit,s*1.25,2.2,d/2+.25,.18,.26,.18)}
 m(g,'b',roof,0,2.82,d/2+.95,4.4,.12,1.8,.22);
 const door=grp(g,-.95,0,d/2);m(door,'b',woodM,.95,1.3,0,1.86,2.5,.1);for(const h of[.7,1.9])m(door,'b','#6a4528',.95,h,.06,1.4,.8,.03);m(door,'s','#e8c23a',1.65,1.25,.12,.12,.12,.12);
 for(const a of[-w/4,w/4]){m(g,'s',lit,a,2.6,0,.45,.28,.45);m(g,'c','#8a8780',a,2.9,0,.03,.4,.03)}
 const light=new THREE.PointLight(0xffdca0,.9,14);light.position.set(0,2.4,0);g.add(light);
 return{g,x,z,w,d,y,tick(){const a=pl.x-x,c=pl.z-z;door.rotation.y+=((Math.hypot(a,c-d/2)<2.6?-1.7:0)-door.rotation.y)*.12}}}
// toko
const SX=520,SZ=-128,shopB=building(SX,SZ,14,10,'#efe6c8','#3f6a4a','#c9a06a');
{const g=shopB.g;P3.sign(G,'🌾 TOKO TANI & IKAN 🐟',5.6,.8,SX,shopB.y+3.5,SZ+6.75,0,{bg:'#2f6b47',fg:'#fff4d0'});
 const shelf=(x,z)=>{for(const s of[-1,1])m(g,'b',woodM,x+s*1.05,1.2,z,.1,2.4,.6);for(let h=0;h<4;h++)m(g,'b',woodM,x,.35+h*.65,z,2.1,.07,.6)};
 ['#6a9a3a','#c9a94a','#d9774a','#4a8ab0','#b05a8a'].forEach((c,i)=>{const x=-5+i*2.5;shelf(x,-4.55);for(let h=0;h<3;h++)for(let j=0;j<5;j++){const a=x-.8+j*.4,b=.39+h*.65;
   if((i+h)%2){m(g,'c',c,a,b+.17,-4.5,.24,.34,.24);m(g,'c','#f4f0e4',a,b+.15,-4.5,.25,.14,.25);m(g,'c','#3a5a40',a,b+.38,-4.5,.12,.08,.12)}else{m(g,'b',c,a,b+.2,-4.5,.3,.4,.2);m(g,'b','#f4f0e4',a,b+.22,-4.39,.22,.18,.01)}}});
 for(let i=0;i<4;i++){const z=-2+i*1.15;m(g,'c','#d8c59a',-6.2,.42,z,.75,.72,.65);m(g,'k','#d8c59a',-6.2,.95,z,.7,.36,.6);m(g,'t','#8a5a35',-6.2,1.02,z,.2,.2,.2,1.5708);
  m(g,'c',woodM,6.2,.55,z,.8,1,.8);for(const h of[.25,.85])m(g,'t','#8a8780',6.2,h,z,.82,.82,.6,1.5708)}
 for(let i=0;i<4;i++){const z=-2.2+i*.55;m(g,'c',woodM,-6.75,1.9,z,.06,1.5,.06);i%2?m(g,'b','#8a8780',-6.72,1.1,z,.06,.34,.3):m(g,'b','#8a8780',-6.72,1.18,z,.06,.12,.45)}
 m(g,'b',woodM,3,.55,-1,3,1,.8);m(g,'b','#e3d3ad',3,1.09,-1,3.2,.08,1);m(g,'b','#2f6b47',3.8,1.3,-1,.6,.35,.4);m(g,'b','#8fd0e0',3.8,1.55,-1.05,.45,.25,.05,-.4);
 for(let i=0;i<5;i++){m(g,'k','#a9683a',-5+i*.8,.28,6,.45,.42,.45,3.1416);m(g,'s','#4a8a3c',-5+i*.8,.65,6,.55,.45,.55)}
 person(g,'#2f7a55').position.set(3,0,-2)}
// pagar keliling (bisa di-upgrade)
const FX0=509,FX1=586,FZ0=-186,FZ1=-118,fg=grp(G);
const SIDES=[[FX0,FZ0,FX1,FZ0],[FX1,FZ0,FX1,FZ1],[FX0,FZ1,537,FZ1],[545,FZ1,FX1,FZ1],[FX0,FZ0,FX0,-151],[FX0,-145,FX0,FZ1]];
for(const s of SIDES)addLineCollider(...s,.3,Y(s[0],s[1])+2,Y(s[0],s[1])-2);
const FENCE=[['Pagar bambu',0],['Pagar kayu putih',1500000],['Pagar batu & besi hijau',5000000]];
function drawFence(){fg.clear();const L=F.fence||0;for(const[a,b,c,d]of SIDES){const len=Math.hypot(c-a,d-b),n=Math.ceil(len/2.5),ry=Math.atan2(c-a,d-b);
 for(let i=0;i<=n;i++){const x=a+(c-a)*i/n,z=b+(d-b)*i/n,y=Y(x,z);L<2?m(fg,'c',L?'#f2eee0':'#b59a58',x,y+.65,z,.18,1.3,.18):(m(fg,'b','#a8a294',x,y+.75,z,.45,1.5,.45),m(fg,'s','#d8d2c0',x,y+1.6,z,.35,.35,.35))}
 for(let i=0;i<n;i++){const t=(i+.5)/n,x=a+(c-a)*t,z=b+(d-b)*t,y=Y(x,z);for(const h of[.5,1.05])m(fg,'b',['#b59a58','#f2eee0','#3f6a4a'][L],x,y+h,z,.08,.09,len/n,0,ry);if(L===2)for(let k=-2;k<=2;k++)m(fg,'c','#3f6a4a',x+Math.sin(ry)*k*.45,y+.75,z+Math.cos(ry)*k*.45,.06,1.1,.06)}}}
for(let x=514;x<=582;x+=2)box(G,2,.05,3,'#9a7a52',x,Y(x,CZ+2)+.02,CZ+2);
// ---------- saluran irigasi berbatu + sumur ----------
const anim=[];
{const rnd=(i)=>{const v=Math.sin(i*127.1)*43758.5453;return v-Math.floor(v)},GREY=['#9b9d9c','#85888a','#aeb0ac','#737679','#949086','#a5a7a6'];
 const stoneList=[],addS=(x,y,z,w,h,d,ry)=>stoneList.push([x,y,z,w,h,d,ry||0]);
 const wc=document.createElement('canvas');wc.width=128;wc.height=64;{const x=wc.getContext('2d');x.fillStyle='#4f9db5';x.fillRect(0,0,128,64);for(let i=0;i<70;i++){x.strokeStyle=i%3?'rgba(200,240,250,.45)':'rgba(30,90,120,.45)';x.lineWidth=1+rnd(i)*1.5;const a=rnd(i+9)*128,b=rnd(i+31)*64;x.beginPath();x.moveTo(a,b);x.quadraticCurveTo(a+9,b-3,a+18,b);x.stroke()}}
 const wt=new THREE.CanvasTexture(wc);wt.wrapS=wt.wrapT=THREE.RepeatWrapping;
 const flow=new THREE.MeshLambertMaterial({map:wt,transparent:true,opacity:.85,emissive:new THREE.Color('#0c2a38')});
 anim.push(dt=>{wt.offset.x+=dt*.35});
 const Z=CZ-4,X0=514,X1=580;
 for(let x=X0;x<X1;x+=1){const y=Y(x+.5,Z);m(G,'b','#5d5f5c',x+.5,y+.02,Z,1.02,.04,.9);m(G,'b',flow,x+.5,y+.1,Z,1.02,.02,.66)}
 for(const side of[-1,1])for(let x=X0,i=0;x<X1;x+=.55,i++){addS(x+.27,Y(x,Z)+.1,Z+side*.46,.5,.2,.24);if(i%2===0)addS(x+.55,Y(x,Z)+.025,Z+side*.72,.9,.05,.24)}
 // bak penampung di ujung barat
 {const y=Y(X0-.7,Z);m(G,'b',flow,X0-.7,y+.14,Z,1,.02,1);for(let k=-2;k<=2;k++){addS(X0-1.35,y+.17,Z+k*.3,.3,.34,.28);addS(X0-.7+k*.3,y+.17,Z-.66,.28,.34,.3);addS(X0-.7+k*.3,y+.17,Z+.66,.28,.34,.3)}}
 // sumur batu di ujung timur (dekat kolam)
 const WX=581.3,wy=Y(WX,Z),R=1.05,N_=18;
 for(let r=0;r<5;r++)for(let i=0;i<N_;i++){const a=(i+(r%2)*.5)/N_*Math.PI*2;addS(WX+Math.cos(a)*R,wy+.1+r*.2,Z+Math.sin(a)*R,.34,.185,.3,-a-Math.PI/2)}
 for(let i=0;i<14;i++){const a=i/14*Math.PI*2;addS(WX+Math.cos(a)*(R+.01),wy+1.07,Z+Math.sin(a)*(R+.01),.46,.14,.44,-a-Math.PI/2)}
 for(let i=0;i<20;i++){const a=i/20*Math.PI*2;addS(WX+Math.cos(a)*1.55,wy+.035,Z+Math.sin(a)*1.55,.46,.07,.5,-a-Math.PI/2)}
 const disc=new THREE.Mesh(new THREE.CircleGeometry(R-.08,24),flow);disc.rotation.x=-Math.PI/2;disc.position.set(WX,wy+.72,Z);G.add(disc);
 for(const s of[-1,1]){m(G,'b','#6a4528',WX,wy+1.55,Z+s*1.02,.16,2.1,.16);for(const e of[-1,1])m(G,'b','#8c3f2e',WX+e*.48,wy+2.72,Z,1.12,.09,2.7,0,0,-e*.5)}
 m(G,'b','#6a4528',WX,wy+2.98,Z,.14,.12,2.8);m(G,'c','#8a5a35',WX,wy+2.1,Z,.16,2.1,.16,Math.PI/2);
 m(G,'b','#55585a',WX,wy+1.98,Z+1.2,.05,.3,.05);m(G,'b','#55585a',WX+.12,wy+1.83,Z+1.2,.26,.05,.05);
 m(G,'c','#c8b080',WX,wy+1.8,Z,.03,.55,.03);m(G,'c','#7a5030',WX,wy+1.4,Z,.36,.34,.36);for(const h of[1.3,1.5])m(G,'t','#55585a',WX,wy+h,Z,.38,.38,.5,Math.PI/2);
 // pancuran sumur -> saluran
 m(G,'b','#85888a',WX-1.25,wy+.5,Z,.55,.12,.34);const spout=m(G,'b',flow,WX-1.55,wy+.3,Z,.07,.42,.18);anim.push(()=>{spout.scale.z=.16+Math.sin(performance.now()/90)*.03});
 addWallCollider(WX,Z,2.4,2.4,wy+1.2,wy);
 const im=new THREE.InstancedMesh(U.b,new THREE.MeshLambertMaterial(),stoneList.length),o=new THREE.Object3D(),c=new THREE.Color();
 stoneList.forEach((q,i)=>{o.position.set(q[0],q[1],q[2]);o.scale.set(q[3],q[4],q[5]);o.rotation.set(0,q[6],0);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,c.set(GREY[Math.floor(rnd(i+3)*GREY.length)]))});
 im.frustumCulled=false;im.userData.__noChunk=true;im.castShadow=im.receiveShadow=true;G.add(im)}
// petak 1x1 m
const PX=CX-18,PZ=CZ-28,pos=i=>[PX+(i%COLS)*1.25,PZ+Math.floor(i/COLS)*1.25];
const soil=new THREE.InstancedMesh(U.b,new THREE.MeshLambertMaterial({polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),N);soil.frustumCulled=false;soil.userData.__noChunk=true;G.add(soil);
const dm=new THREE.Object3D(),col=new THREE.Color();
const cells=F.plots.map((p,i)=>{const[x,z]=pos(i),y=Y(x,z);dm.position.set(x,y-.2,z);dm.scale.set(1.255,.5,1.255);dm.updateMatrix();soil.setMatrixAt(i,dm.matrix);return{x,y,z,g:null,k:''}});
const PG={},PMAT=new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide});
function cropGeo(c,ripe,stage){const extra=PL&&PL.has(c);if(extra&&stage===undefined)stage=ripe?3:2;const key=c+(extra?':'+stage:ripe?'+':'');if(PG[key])return PG[key];if(extra)return PG[key]=PL.geo(c,stage);
 const P=[],Nn=[],C=[],o=new THREE.Object3D(),v=new THREE.Vector3(),nm=new THREE.Matrix3(),cl=new THREE.Color();
 let seed=c.length*97+c.charCodeAt(0)*13+c.charCodeAt(1);const R=()=>(seed=(seed*16807)%2147483647)/2147483647,TAU=Math.PI*2;
 const put=(geo,col,x,y,z,sx,sy,sz,rx,ry,rz)=>{o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx||0,ry||0,rz||0,'YXZ');o.updateMatrix();nm.getNormalMatrix(o.matrix);cl.set(col);const k=.9+R()*.2,p=geo.attributes.position,n=geo.attributes.normal;
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(o.matrix);P.push(v.x,v.y,v.z);v.fromBufferAttribute(n,i).applyMatrix3(nm).normalize();Nn.push(v.x,v.y,v.z);C.push(cl.r*k,cl.g*k,cl.b*k)}};
 const lf=new THREE.BufferGeometry();{const B=[0,0,0],L=[-.5,.09,.42],M=[0,0,.5],Rr=[.5,.09,.42],T=[0,-.06,1];lf.setAttribute('position',new THREE.Float32BufferAttribute([B,L,M,B,M,Rr,L,T,M,M,T,Rr].flat(),3));lf.computeVertexNormals()}
 const ni=g=>g.index?g.toNonIndexed():g,cy=ni(new THREE.CylinderGeometry(.35,.5,1,6)),sp=ni(new THREE.SphereGeometry(.5,8,6)),cn=ni(new THREE.ConeGeometry(.5,1,6)),ic=ni(new THREE.IcosahedronGeometry(.5,1));
 // daun: pangkal (x,y,z), arah yaw, sudut naik, panjang, lebar
 const leaf=(col,x,y,z,yaw,up,len,w)=>put(lf,col,x,y,z,w,len,len,-up,yaw);
 const rod=(col,x0,y0,z0,x1,y1,z1,t)=>{const d=new THREE.Vector3(x1-x0,y1-y0,z1-z0),L=d.length();o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());const e=new THREE.Euler().setFromQuaternion(o.quaternion,'YXZ');put(cy,col,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,t,L,t,e.x,e.y,e.z)};
 const ball=(col,x,y,z,w,h,d)=>put(sp,col,x,y,z,w,h||w,d||w);
 const bush=(n,h,rad,col,len,w)=>{for(let i=0;i<n;i++){const a=i*2.4+R(),t=i/n,y=h*(.18+.82*t),r=rad*(1-t*.55);rod('#4f7a2c',0,y-.1,0,Math.sin(a)*r*.6,y,Math.cos(a)*r*.6,.025);for(const k of[-.7,0,.7])leaf(col[(i+(k>0?1:0))%col.length],Math.sin(a)*r*.55,y,Math.cos(a)*r*.55,a+k,.25-R()*.4,len,w)}};
 const G1='#3f8a2e',G2='#57a338',G3='#2f7228';
 if(c==='padi'){for(let k=0;k<7;k++){const x=(R()-.5)*.8,z=(R()-.5)*.8;for(let i=0;i<7;i++){const a=R()*TAU,h=.45+R()*.3,ex=x+Math.sin(a)*.14,ez=z+Math.cos(a)*.14;const col=ripe?'#b9a83c':'#69ad3c';rod(col,x,0,z,ex,h,ez,.022);leaf(col,ex,h,ez,a,.5-R(),.32,.04);
    if(ripe&&i<4){const tx=ex+Math.sin(a)*.14,tz=ez+Math.cos(a)*.14;rod('#d8b446',ex,h+.14,ez,tx,h+.06,tz,.015);for(let j=0;j<4;j++)ball('#e5bf48',ex+(tx-ex)*j/3,h+.14-j*.025,ez+(tz-ez)*j/3,.035,.07,.035)}}}}
 else if(c==='jagung'){rod('#6f9a3a',0,0,0,0,2.1,0,.1);for(let i=1;i<9;i++){const y=i*.22,a=i*2.6;put(cy,'#8aac48',0,y,0,.11,.035,.11);const x=Math.sin(a)*.34,z=Math.cos(a)*.34;leaf(G2,0,y,0,a,.75,.52,.15);leaf(G1,x*.98,y+.35,z*.98,a,-.55,.5,.13)}
   for(let i=0;i<9;i++){const a=i*.7;rod('#d8c06a',0,2.05,0,Math.sin(a)*.2*(i%3?1:.3),2.35+R()*.15,Math.cos(a)*.2*(i%3?1:.3),.018)}
   if(ripe)for(const[a,y]of[[.8,1],[3.9,1.25]]){const x=Math.sin(a)*.13,z=Math.cos(a)*.13;put(cy,'#f0c838',x,y,z,.13,.34,.13,.35,a);put(cn,'#a9c25a',x*1.25,y-.08,z*1.25,.15,.34,.15,.35,a);ball('#a05a30',x*1.55,y+.22,z*1.55,.07,.1,.07);leaf('#b5cc62',x,y-.16,z,a+.5,1.2,.34,.12)}}
 else if(c==='wortel'){for(let i=0;i<11;i++){const a=i*2.4,h=.3+R()*.2,x=Math.sin(a)*.22,z=Math.cos(a)*.22;rod('#5c9a34',0,.05,0,x,h,z,.02);for(let j=1;j<5;j++){const t=j/4.5;for(const s of[-1,1])leaf(j%2?G2:G1,x*t,.05+(h-.05)*t,z*t,a+s*1.1,.35,.12,.05)}leaf(G2,x,h,z,a,.5,.13,.05)}
   put(cn,'#e8781e',0,.03,0,.2,.24,.2,Math.PI)}
 else if(c==='selada'){for(let r=0;r<4;r++)for(let i=0;i<8;i++){const a=i*TAU/8+r*.45;leaf(['#7fbf42','#98d152','#b2de6c','#cbe98a'][r],Math.sin(a)*.03,.05+r*.035,Math.cos(a)*.03,a,.2+r*.35,.42-r*.08,.3-r*.045)}ball('#c4e684',0,.17,0,.2,.16,.2)}
 else if(c==='kangkung'){for(let i=0;i<14;i++){const x=(R()-.5)*.7,z=(R()-.5)*.7,h=.35+R()*.3,a=R()*TAU;rod('#86b84a',x,0,z,x+Math.sin(a)*.08,h,z+Math.cos(a)*.08,.028);for(let j=0;j<3;j++)leaf(j%2?G2:'#4d9a30',x+Math.sin(a)*.04*j,h*(.45+j*.27),z+Math.cos(a)*.04*j,a+j*2.3,.45,.24,.08)}}
 else if(c==='bayam'){for(let i=0;i<7;i++){const x=(R()-.5)*.6,z=(R()-.5)*.6,h=.28+R()*.25;rod('#9a5a5a',x,0,z,x,h,z,.03);for(let j=0;j<6;j++){const a=j*2.4+i;leaf(j%2?'#2f7a28':'#469236',x,h*(.3+j*.13),z,a,.3,.24,.17)}}}
 else if(c==='bawang'){for(let k=0;k<4;k++){const x=(k%2-.5)*.4,z=((k>>1)-.5)*.4;ball('#a8467a',x,.07,z,.18,.16,.18);ball('#d9a8c4',x,.14,z,.09,.08,.09);for(let i=0;i<6;i++){const a=R()*TAU;rod(i%2?'#5fa04a':'#77b45a',x,.1,z,x+Math.sin(a)*.14,.4+R()*.22,z+Math.cos(a)*.14,.03)}}}
 else if(c==='kentang'){bush(16,.6,.36,[G1,G3,G2],.17,.12);if(ripe){for(let i=0;i<6;i++){const a=i*1.1;ball('#f4f0e4',Math.sin(a)*.22,.56+R()*.1,Math.cos(a)*.22,.06,.03,.06);ball('#e8c23a',Math.sin(a)*.22,.58+R()*.1,Math.cos(a)*.22,.025)}for(let i=0;i<5;i++){const a=i*1.3;ball('#c99f62',Math.sin(a)*.36,.05,Math.cos(a)*.36,.2,.12,.15)}}}
 else if(c==='tomat'){rod('#a07a4a',.07,0,0,.07,1.55,0,.04);rod('#4f7a2c',0,0,0,0,1.4,0,.045);bush(15,1.45,.42,[G1,G2,G3],.2,.11);
   if(ripe)for(let k=0;k<6;k++){const a=k*2.1,y=.35+k*.17,x=Math.sin(a)*.3,z=Math.cos(a)*.3;rod('#4f7a2c',0,y+.1,0,x,y+.07,z,.015);for(let j=0;j<3;j++){const fx=x+(j-1)*.075,fy=y-(j%2)*.06;ball(j===2?'#f08a2a':'#dc2f24',fx,fy,z,.11,.1,.11);ball('#3f7a2a',fx,fy+.055,z,.04,.015,.04)}}}
 else if(c==='cabai'){rod('#5a6a30',0,0,0,0,.6,0,.05);bush(14,.95,.36,[G1,G3,'#3f8630'],.16,.09);
   if(ripe)for(let k=0;k<14;k++){const a=k*2.4,r=.22+R()*.14,y=.3+R()*.45,x=Math.sin(a)*r,z=Math.cos(a)*r;put(cn,k%5?'#d8201c':'#4a9a2a',x,y,z,.055,.2,.055,Math.PI+.25,a);ball('#3f7a2a',x,y+.11,z,.045,.035,.045)}}
 else if(c==='terong'){rod('#5a4a60',0,0,0,0,.75,0,.06);bush(12,1.15,.42,['#4a7a48',G1,'#5c8a50'],.27,.19);
   if(ripe){for(let k=0;k<6;k++){const a=k*2.2,x=Math.sin(a)*.34,z=Math.cos(a)*.34,y=.34+R()*.45;ball('#4a1a62',x,y,z,.12,.28,.12);ball('#5a2078',x,y-.06,z,.14,.15,.14);ball('#4f7a30',x,y+.14,z,.09,.06,.09)}for(let k=0;k<3;k++)ball('#b890e0',Math.sin(k*2)*.25,.98,Math.cos(k*2)*.25,.08,.03,.08)}}
 else{const jati=c==='jati',H=jati?4.6:2.3;rod(jati?'#8c7458':'#6a4a2c',0,0,0,0,H,0,jati?.26:.3);
   const cr=jati?[[0,4.9,0,1.1],[.6,4.2,.2,.9],[-.55,4.3,-.3,.9],[.1,3.6,-.6,.7],[-.2,3.3,.55,.65]]:[[0,3.1,0,1.5],[.7,2.6,.3,1.05],[-.7,2.65,-.25,1.1],[.15,2.5,-.75,1],[-.25,2.45,.75,1]];
   for(const[x,y,z,d]of cr){rod(jati?'#8c7458':'#6a4a2c',0,Math.max(1.2,y-d),0,x,y,z,.09);put(ic,jati?'#4a7f30':'#2c6a26',x,y,z,d*.82,d*.62,d*.82);
    for(let i=0;i<(jati?16:20);i++){const a=i*2.4+R(),e=R()*2.4-1,r=d*.44*Math.sqrt(1-Math.min(.9,e*e*.5));leaf(jati?['#5f9a36','#76ac40','#4d852c'][i%3]:['#357a2a','#4a9034','#286020'][i%3],x+Math.sin(a)*r,y+e*d*.25,z+Math.cos(a)*r,a,-.2-R()*.4,jati?.42:.34,jati?.32:.13)}}
   if(!jati&&ripe)for(let k=0;k<12;k++){const a=k*2.4,r=.6+R()*.5,y=1.95+R()*.5,x=Math.sin(a)*r,z=Math.cos(a)*r;rod('#5a7a30',x,y+.1,z,x,y+.36,z,.015);put(sp,k%3?'#f2b426':'#c4bc3a',x,y,z,.16,.25,.14,0,a,.3)}
   if(jati&&ripe)for(let k=0;k<18;k++){const a=k*2.4;ball('#d8d2a0',Math.sin(a)*(.2+R()*.6),5.15+R()*.45,Math.cos(a)*(.2+R()*.6),.11)}}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(P,3));geo.setAttribute('normal',new THREE.Float32BufferAttribute(Nn,3));geo.setAttribute('color',new THREE.Float32BufferAttribute(C,3));geo.computeBoundingSphere();
 return PG[key]=geo}
function plant(g,c,s,i,stage){const extra=PL&&PL.has(c),o=new THREE.Mesh(cropGeo(c,s>=.85,stage),PMAT);o.scale.setScalar(extra?[.8,.85,.8,.85][stage]+Math.min(.15,s*.15):s);o.position.y=.05;o.rotation.y=(i*2.39)%6.28;o.castShadow=c==='mangga'||c==='jati'||!!(extra&&stage>1&&o.geometry.boundingBox.max.y>1.5);g.add(o)}
// kolam
const KX=CX+22,KZ=CZ-11,ky=Y(KX,KZ),pg=grp(G),fishes=[];
for(const[w,d,x,z]of[[10.4,.4,0,-4],[10.4,.4,0,4],[.4,8,-5,0],[.4,8,5,0]])box(G,w,.7,d,'#8a8780',KX+x,ky,KZ+z,1);
for(let i=0;i<22;i++)m(G,'s',i%2?'#9a968a':'#b4aea0',KX-5+(i%11),ky+.72,KZ+(i<11?-4:4),.7,.4,.55);
const water=m(G,'b',see('#3aa4c4',.42),KX,ky+.58,KZ,9.6,.04,7.6),bed=m(G,'b','#4a4a34',KX,ky+.04,KZ,9.6,.08,7.6);
function fish(kind){const g=grp(pg),c={lele:'#4a4438',nila:'#8a9a9a',mas:'#f08a2a',gurame:'#b07a6a'}[kind];
 m(g,'s',c,0,0,0,.2,.2,.62);m(g,'s','#e8dcc0',0,-.04,.04,.17,.13,.46);m(g,'k',c,0,0,-.4,.04,.24,.3,1.57);m(g,'k',c,0,.13,-.02,.03,.14,.26,-.3);
 for(const s of[-1,1]){m(g,'s','#111111',s*.08,.04,.22,.04,.04,.04);m(g,'k',c,s*.13,-.04,.08,.16,.02,.12,0,s*.6);if(kind==='lele')m(g,'c','#2a261e',s*.12,-.02,.34,.012,.25,.012,1.2,s*.9)}return g}
// rumah kedua
const HX=CX+6,HZ=CZ+11,wallM=tex('#ffffff',plaster,3,2),roofM=tex('#ffffff',tiles,5,4),floorM=tex('#ffffff',planks,3,4),homeB=building(HX,HZ,10,8,wallM,roofM,floorM);
const LV=[0,1,2,3,4].map(()=>grp(homeB.g));
{const[a,b,c,d,e]=LV,legs=(p,x,z,w,dp,h)=>{for(const i of[-1,1])for(const j of[-1,1])m(p,'c','#4a2f1a',x+i*w/2,h/2,z+j*dp/2,.09,h,.09)};
 m(a,'b','#b59a58',-3.5,.16,-2.3,1.6,.12,2.4);m(a,'b',woodM,0,.6,0,1,.1,.8);legs(a,0,0,.8,.6,.6);
 legs(b,-3.5,-2.3,1.7,2.5,.3);m(b,'b',woodM,-3.5,.38,-2.3,1.9,.22,2.7);m(b,'b','#f4f0e4',-3.5,.58,-2.3,1.7,.2,2.5);m(b,'b','#4a8ab0',-3.5,.71,-1.9,1.74,.1,1.7);for(const s of[-.4,.4])m(b,'s','#ffffff',-3.5+s,.75,-3.2,.7,.2,.45);m(b,'b',woodM,-3.5,.8,-3.66,1.9,1.1,.1);
 m(b,'c',woodM,0,.82,0,1.6,.08,1.6);m(b,'c','#4a2f1a',0,.42,0,.16,.8,.16);for(const s of[-1.2,1.2]){legs(b,s,0,.45,.45,.45);m(b,'b',woodM,s,.48,0,.6,.08,.6);m(b,'b',woodM,s*1.23,.85,0,.07,.75,.6)}
 m(c,'b','#e3d3ad',3.6,.55,-3.3,2.4,1,.8);m(c,'b','#8a8780',3.6,1.08,-3.3,2.5,.07,.9);for(const s of[3.1,3.9]){m(c,'t','#3b3632',s,1.14,-3.3,.4,.4,.4,1.5708);m(c,'c','#b0b0a8',s,1.27,-3.3,.34,.24,.34)}for(let i=0;i<3;i++)m(c,'s','#d8d8d0',2.8+i*.8,.55,-2.86,.07,.07,.07);
 m(c,'b',woodM,-.8,1,-3.6,1.6,1.9,.5);for(let i=0;i<9;i++)m(c,'b',['#b0453a','#3f6a4a','#4a8ab0'][i%3],-1.4+i*.15,1.45,-3.36,.11,.42,.06);m(c,'c','#b0453a',0,.11,0,3.4,.02,3.4);
 m(d,'b','#3f6a4a',-3.9,.45,1.8,1,.35,2.4);m(d,'b','#3f6a4a',-4.35,.9,1.8,.28,.7,2.4);for(const s of[.55,3.05])m(d,'b','#35594a',-3.9,.68,s,1,.4,.2);for(const s of[1.25,2.35])m(d,'b','#5a8a6a',-3.85,.68,s,.85,.16,1.05);
 m(d,'b','#f4f4f0',3.7,.2,2,1.4,.2,2.2);for(const s of[-.65,.65])m(d,'b','#f4f4f0',3.7+s,.55,2,.12,.6,2.2);for(const s of[-1.05,1.05])m(d,'b','#f4f4f0',3.7,.55,2+s,1.4,.6,.12);m(d,'b',see('#5aa6c4',.6),3.7,.62,2,1.18,.04,1.98);m(d,'c','#b0b0a8',3.7,1,.9,.08,.4,.08);
 m(e,'c',stoneM,-7.8,.3,0,3,.6,3);m(e,'c','#5aa6c4',-7.8,.62,0,2.6,.05,2.6);m(e,'c','#a8a294',-7.8,1.1,0,.4,1.1,.4);m(e,'s',see('#bfe8ff',.6),-7.8,1.9,0,.9,.6,.9);for(const s of[-2.4,2.4]){m(e,'b',woodM,-7.8,.45,s,1.8,.12,.5);legs(e,-7.8,s,1.5,.3,.4);m(e,'k','#a9683a',s*1.6,.25,5.6,.5,.5,.5,3.1416);m(e,'s','#d9486a',s*1.6,.65,5.6,.5,.4,.5)}}

// ---------- air mancur (level 5) ----------
const fnt={drops:[],rings:[],jet:null};
{const e=LV[4],dm=new THREE.MeshLambertMaterial({color:'#d6f2ff',transparent:true,opacity:.8,emissive:new THREE.Color('#3b6f88')}),rm=new THREE.MeshLambertMaterial({color:'#e6f8ff',transparent:true,opacity:.55,depthWrite:false});
 for(let i=0;i<36;i++){const o=new THREE.Mesh(U.s,dm);o.scale.setScalar(.085);o.visible=false;e.add(o);fnt.drops.push(o)}
 fnt.jet=new THREE.Mesh(U.c,rm);fnt.jet.scale.set(.08,.6,.08);fnt.jet.position.set(-7.8,2.45,0);e.add(fnt.jet);
 for(let i=0;i<2;i++){const r=new THREE.Mesh(U.t,rm);r.rotation.x=Math.PI/2;r.position.set(-7.8,.67,0);e.add(r);fnt.rings.push(r)}}
P3.post.push(()=>{const e=LV[4];if(!e.visible)return;if(Math.hypot(pl.x-(HX-7.8),pl.z-HZ)>70)return;
 const T=performance.now()/1000;
 fnt.drops.forEach((o,i)=>{const lane=i%9,ph=Math.floor(i/9)/4,u=(T*.9+ph+lane*.037)%1,a=lane*.698+Math.floor(i/9)*.35,R=.55+((i*7)%5)*.14,r=.2+R*u;
  o.visible=true;o.position.set(-7.8+Math.cos(a)*r,2.2+2.4*u-3.9*u*u,Math.sin(a)*r)});
 fnt.jet.scale.y=.5+.18*Math.sin(T*7);fnt.jet.position.y=2.15+fnt.jet.scale.y/2;
 fnt.rings.forEach((r,i)=>{const k=(T*.7+i*.5)%1,sc=.4+k*2;r.scale.set(sc,sc,.5);r.material.opacity=.55*(1-k)})});

// ---------- furnitur bisa dipakai: kursi, sofa, bangku, kasur, bak mandi, rak buku ----------
{const by=homeB.y,hereSeat=(lx,lz,top,a,lv,gy,label)=>{
  if(typeof registerFreeSeat!=='function')return;
  const st=registerFreeSeat(HX+lx,HZ+lz,by+top+.12,a,'chair',gy);st.hide=()=>!LV[lv].visible;
  P3.spot({x:HX+lx,z:HZ+lz,r:.9,label:label||'Duduk',when:()=>LV[lv].visible&&!pl.chairSeat&&typeof freeSeatOccupied==='function'&&!freeSeatOccupied(st.id),fn:()=>{if(typeof enterFreeSeat==='function')enterFreeSeat(st)}})};
 for(const sg of[-1,1])hereSeat(sg*1.2,0,.52,-sg*Math.PI/2,1,by+.1,'Duduk di kursi');
 for(const z of[1.25,2.35])hereSeat(-3.85,z,.76,Math.PI/2,3,by+.1,'Duduk di sofa');
 for(const z of[-2.4,2.4])for(const x of[-.5,.5])hereSeat(-7.8+x,z,.51,z<0?0:Math.PI,4,by,'Duduk di bangku taman')}
P3.spot({x:HX+3.7,z:HZ+2,r:1.7,label:'Berendam (pulihkan HP)',when:()=>F.house>=3,fn:()=>{healHP(30);toast('🛁 Berendam air hangat, badan segar kembali')}});
const BOOK=['Kolam: HP ikan hanya naik bila pH 6,5–8, oksigen ≥ 4, kolam tidak kotor dan ikan kenyang.','Tanaman tumbuh 2,5× lebih lambat bila pH di luar rentang idealnya.','Kapur Dolomit menaikkan pH 0,5; belerang menurunkannya 0,5.','Pupuk di bawah 30% membuat tanaman tumbuh lebih lambat.','Rumah kaca membuat tumbuh lebih cepat 30% dan bebas hama.','Pohon jati lambat tapi paling mahal per panen.','Gurame lama dipelihara, tetapi harga jualnya jauh lebih tinggi per ekor.','Irigasi otomatis menghemat banyak waktu bila petakmu banyak.'];
P3.spot({x:HX-.8,z:HZ-2.8,r:1.5,label:'Baca buku pertanian',when:()=>F.house>=2,fn:()=>toast('📖 '+BOOK[Math.floor(Math.random()*BOOK.length)])});
let sleepF=false,sleepOv=null;
function sleepBed(){if(sleepF)return;sleepF=true;
 const top=homeB.y+(F.house>0?.82:.24);
 try{BF.lock=Math.max(BF.lock,3.9)}catch(e){}
 if(!sleepOv){sleepOv=document.createElement('div');sleepOv.style.cssText='position:fixed;inset:0;background:#000;z-index:75;pointer-events:none;opacity:0;transition:opacity 1.2s ease';document.body.appendChild(sleepOv)}
 pl.running=false;pl.vy=0;pl.x=HX-3.5;pl.z=HZ-1.95;pl.ang=0;pl.lying=true;pl.lieY=top+.18;pl.y=pl.lieY;pl.g.position.set(pl.x,pl.y,pl.z);try{liePose(pl.g)}catch(e){}
 sleepOv.style.opacity='1';try{beep(220,.5,'sine',.03)}catch(e){}
 setTimeout(()=>{try{if(worldMin>=360)worldDay++;worldMin=360;lastClk='';healHP(100);try{localStorage.setItem(WT_KEY,String(worldMin))}catch(e){}}catch(e){}},1500);
 setTimeout(()=>{sleepOv.style.opacity='0';try{toast('☀️ Selamat pagi! HP pulih, sekarang pukul 06.00')}catch(e){}},2500);
 setTimeout(()=>{try{pl.lying=false;const u=pl.g.userData;u.body.rotation.x=0;u.body.position.y=0;resetHumanPose(pl.g);pl.x=HX-2.1;pl.z=HZ-1.2;pl.y=homeB.y+.1;pl.g.position.set(pl.x,pl.y,pl.z)}catch(e){}
  sleepF=false;try{if(!BF.on&&!GCAM.busy&&!OCT.active&&BF.lock<900)BF.lock=0}catch(e){}},3700)}
// kamera tetap di dalam ruangan (atap & pintu tidak dihilangkan)
{const prev=window.__CAMFIX;window.__CAMFIX=(hx,hz,py,cx,cy,cz)=>{
 for(const b of[shopB,homeB]){
  const hw=b.w/2,hd=b.d/2,run=hw+.6,rise=run*.42,Wh=3.2,gx=Math.abs(hx-b.x),gz=Math.abs(hz-b.z);
  if(gx>hw+14||gz>hd+14)continue;
  if(gx<hw-.05&&gz<hd-.05&&py<b.y+3.4){ // pemain di dalam: kamera dikurung di dalam dinding & di bawah plafon
   const c=(v,o,h)=>Math.max(o-h,Math.min(o+h,v));
   return{x:c(cx,b.x,hw-.45),y:Math.max(b.y+.45,Math.min(cy,b.y+2.6)),z:c(cz,b.z,hd-.45)}}
  const inV=(x,y,z)=>{const dx=Math.abs(x-b.x),dz=Math.abs(z-b.z),h=y-b.y;
   if(dx<hw+.25&&dz<hd+.25&&h>-.3&&h<Wh)return true; // dinding
   if(dx<run+.15&&dz<hd+.85&&h>=Wh-.35&&h<Wh+rise*(1-dx/run)+.3)return true; // atap pelana + overhang
   if(dx<2.5&&z-b.z>hd&&z-b.z<hd+2&&h>2.3&&h<3.2)return true; // atap teras
   return false};
  if(inV(hx,py,hz))continue;
  let prevIn=false,hit=-1;const N=40;
  for(let k=1;k<=N;k++){const t=k/N,x=hx+(cx-hx)*t,y=py+(cy-py)*t,z=hz+(cz-hz)*t,v=inV(x,y,z);if(v&&!prevIn){hit=t;break}prevIn=v}
  if(hit>0){const t=Math.max(.12,hit-1/N);return{x:hx+(cx-hx)*t,y:py+(cy-py)*t,z:hz+(cz-hz)*t}}
 }
 return prev?prev(hx,hz,py,cx,cy,cz):null}}
let hk='',pk='',fk=-1;
function paint(){F.plots.forEach((p,i)=>{const s=p.c?.25+Math.min(5,Math.floor(p.g*5))*.15:0,st=p.g<.2?0:p.g<.55?1:p.g<1?2:3,k=[p.o,p.till,p.c,s,st,p.pest,p.w<25].join(),c=cells[i];if(k===c.k)return;c.k=k;
  soil.setColorAt(i,col.set(!p.o?'#a89878':p.pest?'#b0a030':!p.till?'#b08a5a':p.w<25?'#8a6238':'#4a2f1a'));soil.instanceColor.needsUpdate=true;
  if(c.g)c.g.clear();if(p.c){if(!c.g)c.g=grp(G,c.x,c.y,c.z);plant(c.g,p.c,s,i,st)}});
 const q=F.pond,key=q.kind+q.n;if(key!==pk){pk=key;pg.clear();fishes.length=0;if(q.n&&q.kind)for(let i=0;i<Math.min(q.n,20);i++)fishes.push(fish(q.kind))}
 water.visible=q.lv>1;water.material.color.set(q.dirt>40?'#5a7a4a':'#3aa4c4');bed.visible=true;
 if(fk!==(F.fence||0)){fk=F.fence||0;drawFence()}
 if(hk!==''+F.house){hk=''+F.house;const L=F.house,[,,wall,roof]=HOUSE[L];wallM.color.set(wall);roofM.color.set(roof);floorM.color.set(L>1?'#c9905a':'#8a6a48');LV.forEach((g,i)=>g.visible=i<=L&&!(i===0&&L>0))}}
P3.spot({x:HX-3.5,z:HZ-1.5,r:1.8,label:'Tidur di kasur (pulihkan HP, maju ke pagi)',fn:()=>sleepBed()});
P3.spot({x:HX+3.5,z:HZ-2.4,r:1.6,label:'Masak hasil panen',when:()=>F.house>1,fn:()=>{const k=Object.keys(CROP).find(k=>k!=='jati'&&have('farm_'+k));if(k&&use('farm_'+k)){healHP(40);toast('🍲 Masakan '+CROP[k][0]+' siap disantap')}else toast('Belum ada hasil panen')}});

// ---------- menu ----------
const buy=(t,id,price,q)=>[t+' — '+rp(price)+' (punya '+have(id)+')',()=>{if(pay(price))giveInventoryItem(id,q||1)}];

// ---------- konsultasi & tips (isi tips mengikuti kondisi kolam/lahan saat dibeli) ----------
const clock=()=>{try{const m=((Math.floor(worldMin)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}catch(e){return'--:--'}};
const kapurN=(a,b)=>Math.max(0,Math.ceil((b-a)/.5-1e-6));
const durasi=s=>!isFinite(s)?'-':s>=90?'±'+Math.round(s/60)+' menit':'±'+Math.max(1,Math.round(s))+' detik';
const cropNet=k=>{const c=CROP[k],y=k==='jati'?1:3,net=c[3]*y-c[2],t=c[4]/1.2;return{k,c,net,pm:net/(t/60),t}};
const fishNet=k=>{const f=FISH[k],feed=Math.ceil(f[3]/90)*SUP.pakan[2],net=(f[2]-f[1])*20-feed;return{k,f,net,pm:net/(f[3]/60),t:f[3]}};
const rankCrops=()=>Object.keys(CROP).map(cropNet).sort((a,b)=>b.pm-a.pm);
const rankFish=()=>Object.keys(FISH).map(fishNet).sort((a,b)=>b.pm-a.pm);
const bestFish=()=>{const b=rankFish()[0];return'Ikan paling untung per menit: '+b.f[0]+' (±'+rp(b.pm)+'/menit, modal bibit 20 ekor '+rp(b.f[1]*20)+').'};
const bestCrops=()=>{const r=rankCrops().slice(0,3);return'Tanaman paling untung per menit: '+r.map(x=>x.c[0]+' (±'+rp(x.pm)+')').join(', ')+'.'};
function pondIssues(q){const n=Math.max(q.n,1),o=[],cnt=(a,k)=>Math.max(0,a-have(k));
 if(q.ph<6.5){const k=kapurN(q.ph,7);o.push('⚠ pH '+q.ph.toFixed(1)+' terlalu ASAM (aman 6,5–8). Inilah penyebab kesehatan ikan sulit mencapai 100%: selama satu syarat gagal, HP malah turun 0,3/detik.\n   → Pakai "pH naik (kapur)" '+k+'× (target ±7,0). Punya '+have('kapur')+', kurang '+cnt(k,'kapur')+' (±'+rp(cnt(k,'kapur')*SUP.kapur[2])+').')}
 else if(q.ph>8){const k=kapurN(7,q.ph);o.push('⚠ pH '+q.ph.toFixed(1)+' terlalu BASA (aman 6,5–8).\n   → Pakai "pH turun (belerang)" '+k+'× (target ±7,0). Punya '+have('sulfur')+', kurang '+cnt(k,'sulfur')+' (±'+rp(cnt(k,'sulfur')*SUP.sulfur[2])+').')}
 if(q.o2<4)o.push('⚠ Oksigen '+q.o2.toFixed(1)+' mg/L di bawah 4.\n   → "Aerasi manual" (naik ke 7). Agar tidak repot, pasang Aerator otomatis (Rp 900.000) di menu Teknologi IoT.');
 else if(q.n){const t=(q.o2-4)/(q.n*.001);if(t<900)o.push('ℹ Oksigen '+q.o2.toFixed(1)+' akan turun di bawah 4 dalam '+durasi(t)+' ('+q.n+' ikan memakai oksigen). Lakukan aerasi sebelum itu.')}
 if(q.dirt>=60)o.push('⚠ Kolam terlalu kotor ('+Math.round(q.dirt)+'%, batas 60%).\n   → "Bersihkan kolam" sekarang.');
 else if(q.n){const t=(60-q.dirt)/(q.n*.006);o.push('ℹ Kotor '+Math.round(q.dirt)+'%. Mencapai batas 60% dalam '+durasi(t)+'.\n   → Bersihkan sebelum itu, atau rekrut Pekerja kolam (Rp 250.000, gaji Rp 12.000/menit) agar otomatis.')}
 if(q.n&&!q.food)o.push('⚠ Ikan LAPAR. Ikan hanya tumbuh dan sehat bila kenyang.\n   → Beri pakan (punya '+have('pakan')+'). 1 pakan bertahan 90 detik; Pemberi pakan otomatis (Rp 1.200.000) menjaganya terus.');
 else if(q.n&&q.food<25)o.push('ℹ Pakan hampir habis ('+durasi(q.food)+'). Siapkan pakan berikutnya.');
 return o}
function tipPond(){const q=F.pond,f=FISH[q.kind];
 if(!q.lv)return'• Kamu belum punya kolam.\n1) Beli kolam (Rp 300.000) di menu Kelola kolam.\n2) Perbaiki & isi air (Rp 200.000).\n3) Tebar bibit 20 ekor.\n'+bestFish();
 if(q.lv<2)return'• Kolam belum berair. Pilih "Perbaiki & isi air" (Rp 200.000) di menu Kelola kolam, lalu tebar bibit.\n'+bestFish();
 const iss=pondIssues(q),bad=iss.filter(x=>x[0]==='⚠').length;
 if(!q.n)return'• Kolam kosong dan siap ditebar.\n'+bestFish()+'\nCek kondisi air sebelum menebar:\n'+(iss.length?iss.join('\n'):'Semua kondisi sudah baik ✔')+'\nSetelah menebar, jaga 4 syarat: pH 6,5–8 · oksigen ≥ 4 · kotor < 60% · ikan kenyang.';
 let t='Kolam: '+q.n+' '+f[0]+' · tumbuh '+Math.floor(q.g*100)+'% · sehat '+Math.round(q.hp)+'%.\n';
 if(q.hp<30)t+='🚨 KRITIS: bila sehat 0%, seekor ikan mati.\n';
 if(q.hp<100)t+='Aturan: HP naik +1%/detik HANYA bila 4 syarat terpenuhi bersamaan (pH 6,5–8, oksigen ≥ 4, kotor < 60%, ikan kenyang). Bila salah satu gagal, HP turun 0,3%/detik.\n';
 t+=iss.length?'\nMasalah & solusi:\n'+iss.join('\n'):'\nSemua syarat terpenuhi ✔'+(q.hp<100?' — HP naik, 100% dalam '+durasi(100-q.hp)+'.':' — kondisi sempurna.');
 if(q.g<1){const rate=(bad?.4:1)/f[3];t+='\n\nPanen: '+(q.food?durasi((1-q.g)/rate)+' lagi'+(bad?' (lambat karena ada masalah di atas; bila beres, '+durasi((1-q.g)*f[3])+')':''):'ikan lapar, tidak tumbuh — beri pakan dulu')+'.'}
 else t+='\n\n🎣 Ikan sudah siap PANEN. Perkiraan hasil: '+q.n+' × '+rp(f[2])+' = '+rp(q.n*f[2])+'.';
 const alt=rankFish()[0];if(alt.k!==q.kind)t+='\n💡 Untuk siklus berikutnya, '+alt.f[0]+' lebih untung per menit (±'+rp(alt.pm)+') dibanding '+f[0]+' (±'+rp(fishNet(q.kind).pm)+').';
 return t}
function tipField(){const ps=F.plots.map((p,i)=>[p,i+1]).filter(([p])=>p.o);
 if(!ps.length)return'• Belum punya petak. Beli petak (Rp 25.000/petak) di area lahan, gemburkan, tanam, lalu siram.\n'+bestCrops();
 const rows=ps.filter(([p])=>p.c),empty=ps.filter(([p])=>!p.c),L=[],nums=a=>a.slice(0,8).map(x=>'#'+x[1]).join(', ')+(a.length>8?' …(+'+(a.length-8)+')':'');
 const dry=rows.filter(([p])=>p.w<30),phb=rows.filter(([p])=>{const c=CROP[p.c];return p.ph<c[5]||p.ph>c[6]}),low=rows.filter(([p])=>p.f<30),pest=ps.filter(([p])=>p.pest),ready=rows.filter(([p])=>p.g>=1);
 let kap=0,bel=0;for(const[p]of phb){const c=CROP[p.c],mid=(c[5]+c[6])/2;if(p.ph<c[5])kap+=kapurN(p.ph,mid);else bel+=kapurN(mid,p.ph)}
 const need=(n,k,price)=>Math.max(0,n-have(k))*price;
 let t=ps.length+' petak · '+rows.length+' ditanami · '+empty.length+' kosong.\n';
 const ok=rows.filter(([p])=>{const c=CROP[p.c];return p.ph>=c[5]&&p.ph<=c[6]&&p.f>=30&&p.w>15&&!p.pest}).length;
 if(rows.length)t+='Efisiensi lahan: '+Math.round(ok/rows.length*100)+'% petak berada di kondisi tumbuh terbaik.\n';
 if(ready.length)L.push('🧺 '+ready.length+' petak siap PANEN ('+nums(ready)+'). Panen sekarang agar petak bisa ditanam lagi.');
 if(pest.length)L.push('⚠ Hama di '+nums(pest)+' — tanaman berhenti tumbuh.\n   → Semprot hama ('+pest.length+' pestisida, punya '+have('pestisida')+'). Rumah kaca (Rp 6.000.000) mencegah hama; Drone hama (Rp 2.000.000) mengurusnya otomatis.');
 if(phb.length)L.push('⚠ pH di luar ideal pada '+nums(phb)+' — tumbuh hanya 40% normal.\n   → Butuh ±'+kap+'× kapur dan ±'+bel+'× belerang (kurang beli ±'+rp(need(kap,'kapur',SUP.kapur[2])+need(bel,'sulfur',SUP.sulfur[2]))+'). Lihat tips "pH & tanah".');
 if(dry.length)L.push('⚠ Tanah kering di '+nums(dry)+' — tanaman berhenti tumbuh bila kelembapan ≤ 15%.\n   → Siram. Bila petakmu >6, Irigasi otomatis (Rp 1.500.000) menghemat waktu.');
 if(low.length)L.push('⚠ Kesuburan rendah (<30%) di '+nums(low)+' — tumbuh lebih lambat.\n   → Beri pupuk '+low.length+'× (punya '+have('pupuk')+', kurang ±'+rp(need(low.length,'pupuk',SUP.pupuk[2]))+').');
 const un=empty.filter(([p])=>!p.till);if(un.length)L.push('ℹ '+un.length+' petak kosong belum digemburkan ('+nums(un)+').');
 const tl=empty.filter(([p])=>p.till);if(tl.length){const seeds=Object.keys(CROP).filter(k=>have('seed_'+k)).map(k=>CROP[k][0]+' ×'+have('seed_'+k));L.push('ℹ '+tl.length+' petak siap tanam ('+nums(tl)+'). '+(seeds.length?'Bibit di tas: '+seeds.join(', ')+'.':'Belum punya bibit — beli di bagian Bibit tanaman. '+bestCrops()))}
 t+=L.length?'\nMasalah & solusi:\n'+L.join('\n'):'\nTidak ada masalah ✔ — lahanmu dalam kondisi baik.';
 t+='\n\nRumus kecepatan tumbuh: pH ideal (×1, di luar ×0,4) · subur >30% (×1,2, selain itu ×0,8) · rumah kaca ×1,3. Terbaik = ×1,56.';
 if(!F.gh&&rows.length>=6)t+='\n💡 Dengan '+rows.length+' petak, Rumah kaca (Rp 6.000.000) bermanfaat: +30% tumbuh dan tanpa hama.';
 return t}
function tipPh(){const ps=F.plots.map((p,i)=>[p,i+1]).filter(([p])=>p.o),q=F.pond;
 let t='Dasar pH:\n• Tiap tanaman punya rentang pH sendiri; di luar rentang tumbuh hanya 40% normal.\n• Kapur Dolomit +0,5 pH · Belerang −0,5 pH (masing-masing Rp 4.000).\n• Kolam ikan aman di pH 6,5–8 (tengah 7,0).\n';
 const pl_=ps.filter(([p])=>p.c);
 if(pl_.length){t+='\nPetak yang ditanami:\n';for(const[p,n]of pl_.slice(0,12)){const c=CROP[p.c],mid=(c[5]+c[6])/2;t+='#'+n+' '+c[0]+' · pH '+p.ph.toFixed(1)+' (ideal '+c[5]+'–'+c[6]+') → '+(p.ph<c[5]?kapurN(p.ph,mid)+'× kapur':p.ph>c[6]?kapurN(mid,p.ph)+'× belerang':'sudah ideal ✔')+'\n'}if(pl_.length>12)t+='…dan '+(pl_.length-12)+' petak lain.\n'}
 if(ps.length){const avg=ps.reduce((a,[p])=>a+p.ph,0)/ps.length,fit=Object.keys(CROP).filter(k=>avg>=CROP[k][5]&&avg<=CROP[k][6]).map(k=>CROP[k][0]);t+='\npH rata-rata lahanmu '+avg.toFixed(1)+'. Tanaman yang langsung cocok tanpa kapur/belerang: '+(fit.length?fit.join(', '):'tidak ada — sesuaikan pH dulu')+'.\n'}
 if(q.lv===2)t+='\nKolam: pH '+q.ph.toFixed(1)+' → '+(q.ph<6.5?kapurN(q.ph,7)+'× kapur':q.ph>8?kapurN(7,q.ph)+'× belerang':'sudah aman ✔')+'.\n';
 t+='\nStok: kapur '+have('kapur')+' · belerang '+have('sulfur')+'.';return t}
function tipProfit(){const rc=rankCrops(),rf=rankFish(),top=rc.slice(0,4);
 let t='Tanaman (per petak, kondisi ideal & subur):\n'+top.map((x,i)=>(i+1)+'. '+x.c[1]+' '+x.c[0]+' — untung ±'+rp(x.net)+'/panen · ±'+rp(x.pm)+'/menit · matang '+durasi(x.t)).join('\n');
 t+='\n\nIkan (20 ekor, termasuk biaya pakan):\n'+rf.map((x,i)=>(i+1)+'. '+x.f[0]+' — untung ±'+rp(x.net)+'/panen · ±'+rp(x.pm)+'/menit · matang '+durasi(x.t)+' · modal bibit '+rp(x.f[1]*20)).join('\n');
 const ow=F.plots.filter(p=>p.o).length;
 t+='\n\nSaran:\n• Cepat balik modal: '+rc.slice().sort((a,b)=>a.t-b.t)[0].c[0]+' (panen tercepat), lalu putar hasilnya ke tanaman/ikan yang lebih mahal.\n• Untung terbesar per menit: '+rc[0].c[0]+' untuk lahan dan '+rf[0].f[0]+' untuk kolam.\n• Menjaga pH, air, dan pupuk dalam kondisi ideal membuat tumbuh 2,5–4× lebih cepat dari kondisi buruk — itu keuntungan terbesar.';
 if(ow)t+='\n• Kamu punya '+ow+' petak: dengan '+rc[0].c[0]+' di semua petak ≈ '+rp(rc[0].pm*ow)+'/menit.';
 else t+='\n• Mulai dengan membeli beberapa petak (Rp 25.000/petak).';
 if(!F.gh)t+='\n• Rumah kaca (+30% tumbuh, anti hama) cepat balik modal bila petak banyak.';
 return t}
const TIPS={kolam:['🐟 Diagnosa kolam ikan',15000,tipPond],lahan:['🌱 Analisis lahan tanaman',15000,tipField],ph:['🧪 Panduan pH & tanah',8000,tipPh],untung:['💰 Strategi untung',20000,tipProfit]};
const tipView=k=>()=>{const T=TIPS[k],n=F.tips[k];return[T[0],'Catatan konsultan · dibuat jam '+n.d+' (sesuai kondisi saat itu)\n\n'+n.x,[['🔄 Beli update sesuai kondisi sekarang — '+rp(T[1]),()=>{if(pay(T[1]))F.tips[k]={d:clock(),x:T[2]()}}],['← Daftar tips',()=>view=shop('t')]]]};
const tipMenu=()=>{F.tips=F.tips||{};const a=[];
 for(const k in TIPS){const T=TIPS[k];a.push([T[0]+' — '+rp(T[1]),()=>{if(pay(T[1])){F.tips[k]={d:clock(),x:T[2]()};view=tipView(k)}}])}
 for(const k in TIPS)if(F.tips[k])a.push(['📒 Catatan: '+TIPS[k][0]+' ('+F.tips[k].d+')',()=>view=tipView(k)]);
 return a};
const catalog=()=>{view=null;ui.style.display='none';PL.open({crop:CROP,mat:PMAT,geo:(id,ripe)=>cropGeo(id,ripe),have,money:()=>money,buy:id=>{if(!CROP[id]||!pay(CROP[id][2]))return false;giveInventoryItem('seed_'+id,1);save();return true}})};
const shop=cat=>()=>['Toko Tani & Ikan',cat?'':'Pilih bagian:',!cat?[['Bibit tanaman','s'],['Pupuk, obat & pakan','p'],['Teknologi IoT','i'],['Jual hasil','j'],['Traktor, rumah kaca, lampu & pekerja','k'],['💡 Konsultasi & tips (sesuai kondisi)','t']].map(([t,c])=>[t,()=>{if(c==='s'&&PL)catalog();else view=shop(c)}]).concat([['🎣 Joran & akuarium',()=>{view=null;ui.style.display='none';if(window.MT_IKAN)MT_IKAN.toko()}]]):
 (cat==='t'?tipMenu():cat==='s'?Object.entries(CROP).map(([k,c])=>buy(c[1]+' '+c[0],'seed_'+k,c[2])):cat==='p'?Object.entries(SUP).map(([k,s])=>buy(s[1]+' '+s[0],k,s[2])):
 cat==='k'?more():cat==='i'?Object.entries(IOT).map(([k,v])=>[v[0]+(F.iot[k]?' ✔ terpasang':' — '+rp(v[1])),()=>{if(!F.iot[k]&&pay(v[1]))F.iot[k]=1}]):
 Object.keys(Object.assign({},CROP,FISH)).filter(k=>have('farm_'+k)).map(k=>{const d=inventoryCatalog['farm_'+k],n=have('farm_'+k);return['Jual '+n+'× '+d.name+' — '+rp(n*d.price),()=>{if(takeInventoryItem('farm_'+k,n))money+=n*d.price}]})).concat([['← Kembali',()=>view=shop()]])];
function harvest(p){giveInventoryItem('farm_'+p.c,p.c==='jati'?1:3);p.c='';p.g=0;p.till=0;p.f=Math.max(0,p.f-20)}
const fixPh=p=>{const c=CROP[p.c]||[0,0,0,0,0,6,7];if(p.ph<c[5]&&use('kapur'))p.ph+=.5;else if(p.ph>c[6]&&use('sulfur'))p.ph-=.5};
const act=(type,fn,water)=>()=>{fn();const t=water?[KX,KZ]:pos(cur);playAct(type,t[0],t[1]);view=null;ui.style.display='none'};
const plot=i=>()=>{const p=F.plots[i],a=[],c=CROP[p.c];
 if(!p.o)a.push(['Beli petak — Rp 25.000',()=>{if(pay(25000))p.o=1}]);else{
 if(!p.c&&!p.till)a.push(['Gemburkan tanah',act('till',()=>p.till=1)]);
 if(!p.c&&p.till)for(const k in CROP)if(have('seed_'+k))a.push(['Tanam '+CROP[k][0],act('plant',()=>{if(use('seed_'+k)){p.c=k;p.g=0}})]);
 a.push(['Siram',act('water',()=>p.w=100)],['Beri pupuk ('+have('pupuk')+')',act('plant',()=>{if(use('pupuk'))p.f=Math.min(100,p.f+40)})],['Kapur ('+have('kapur')+')',()=>{if(use('kapur'))p.ph+=.5}],['Belerang ('+have('sulfur')+')',()=>{if(use('sulfur'))p.ph-=.5}]);
 if(p.pest)a.push(['Semprot hama',()=>{if(use('pestisida'))p.pest=0}]);if(c&&p.g>=1)a.unshift(['🧺 Panen',act('harvest',()=>harvest(p))])}
 return['Petak '+(i+1),(c?c[0]+' '+Math.floor(p.g*100)+'% (ideal pH '+c[5]+'–'+c[6]+')\n':'')+'pH '+p.ph.toFixed(1)+' · Lembap '+Math.round(p.w)+'% · Subur '+Math.round(p.f)+'%'+(p.pest?'\n🐛 Terserang hama!':''),a]};
const pond=()=>{const q=F.pond,a=[],f=FISH[q.kind];
 if(!q.lv)a.push(['Beli kolam — Rp 300.000',()=>{if(pay(300000))q.lv=1}]);else if(q.lv<2)a.push(['Perbaiki & isi air — Rp 200.000',()=>{if(pay(200000)){q.lv=2;q.dirt=0}}]);else{
 if(!q.n)for(const k in FISH)a.push(['Tebar 20 '+FISH[k][0]+' — '+rp(FISH[k][1]*20),()=>{if(pay(FISH[k][1]*20))Object.assign(q,{kind:k,n:20,g:0,hp:100})}]);
 a.push(['Beri pakan ('+have('pakan')+')',act('feed',()=>{if(use('pakan'))q.food=90},1)],['Bersihkan kolam',act('clean',()=>q.dirt=0,1)],['Aerasi manual',()=>q.o2=7],['pH naik (kapur)',()=>{if(use('kapur'))q.ph+=.5}],['pH turun (belerang)',()=>{if(use('sulfur'))q.ph-=.5}]);
 if(q.n&&q.g>=1)a.unshift(['🎣 Panen ikan',()=>{giveInventoryItem('farm_'+q.kind,q.n);q.n=0;q.g=0}])}
 return['Kolam ikan',(q.n?q.n+' '+f[0]+' · '+Math.floor(q.g*100)+'% · '+Math.round(q.g*f[4]*1000)+' g/ekor · sehat '+Math.round(q.hp)+'%\n':'')+'pH '+q.ph.toFixed(1)+' · O₂ '+q.o2.toFixed(1)+' mg/L · kotor '+Math.round(q.dirt)+'% · '+(q.food>0?'kenyang':'LAPAR'),a]};
const home=()=>{const n=HOUSE[F.house+1];return['Rumah Pertanian',HOUSE[F.house][0],n?[['Upgrade: '+n[0]+' — '+rp(n[1]),()=>{if(pay(n[1]))F.house++}]]:[]]};
P3.spot({x:SX+3,z:SZ,r:4,label:'Belanja di Toko Tani',fn:()=>open(shop())});
P3.spot({x:KX,z:KZ+5,r:3.5,label:'Kelola kolam',fn:()=>open(pond)});
P3.spot({x:HX,z:HZ+4.6,r:1.8,label:'Rumah pertanian',fn:()=>open(home)});
let cur=0;const ps=P3.spot({x:1e6,z:0,r:1.2,label:()=>'Petak '+(cur+1),fn:()=>open(plot(cur))});
P3.defPOI({id:'farm',n:'Pertanian & Perikanan',e:'🌾',x:CX,z:CZ,r:0,secret:false});
// ---------- simulasi (1 detik) ----------
let t=0;P3.post.push(dt=>{const i=Math.floor((pl.x-PX+.625)/1.25),j=Math.floor((pl.z-PZ+.625)/1.25);
 if(i>=0&&i<COLS&&j>=0&&j<N/COLS){cur=j*COLS+i;[ps.x,ps.z]=pos(cur)}else ps.x=1e6;
 t+=dt;if(t<1)return;t=0;const io=F.iot,power=()=>money>=100?(money-=100,true):false;
 for(const p of F.plots){if(!p.o)continue;p.w=Math.max(0,p.w-.35);if(io.irigasi&&p.c&&p.w<30&&power())p.w=100;const c=CROP[p.c];if(!c)continue;
  if(io.hub&&power()){if(p.pest&&use('pestisida'))p.pest=0;if(p.f<30&&use('pupuk'))p.f+=40;fixPh(p);if(p.g>=1){const k=p.c;harvest(p);if(use('seed_'+k)){p.c=k;p.till=1}continue}}
  if(p.g<1&&!p.pest&&p.w>15)p.g=Math.min(1,p.g+(1/c[4])*(p.ph>=c[5]&&p.ph<=c[6]?1:.4)*(p.f>30?1.2:.8)*(gh(p)?1.3:1));if(p.g<1&&!gh(p)&&Math.random()<.0015){p.pest=1;toast('🐛 Ada hama di petak tanaman')}}
 const q=F.pond;if(q.lv===2){q.dirt=Math.min(100,q.dirt+q.n*.006);q.o2=Math.max(1,q.o2-q.n*.001);q.food=Math.max(0,q.food-1);
  if(io.aerator&&q.o2<5&&power())q.o2=7;if(io.feeder&&q.n&&!q.food&&use('pakan'))q.food=90;
  if(q.n){const good=q.o2>=4&&q.ph>=6.5&&q.ph<=8&&q.dirt<60;q.hp=Math.max(0,Math.min(100,q.hp+(good&&q.food?1:-.3)));if(q.food)q.g=Math.min(1,q.g+(good?1:.4)/FISH[q.kind][3]);if(!q.hp){q.n--;q.hp=15;toast('🐟 Seekor ikan mati')}}}
 if(io.sensor&&F.plots.some(p=>p.c&&p.w<20)&&Math.random()<.05)toast('📡 Sensor: ada tanaman kekurangan air');
 work();paint();[G,man,bot].forEach(keep);save();if(view&&!ui.contains(document.activeElement))draw()});
// ---------- traktor, rumah kaca, pekerja, drone ----------
F.staff=F.staff||{};
const gh=p=>!!F.gh;
const STAFF={tani:['Petani (siram, gemburkan, panen, tanam)',300000,15000],kolam:['Pekerja kolam (pakan & bersih)',250000,12000],drone:['Drone hama (pakai pestisida)',2000000,3000],robot:['Robot tani (olah, tanam, siram, panen)',5000000,8000]};
function more(){const one=(k,name,price)=>[name+(F[k]?' ✔':' — '+rp(price)),()=>{if(!F[k]&&pay(price))F[k]=1}];
 const nf=FENCE[(F.fence||0)+1];return(nf?[['Upgrade: '+nf[0]+' — '+rp(nf[1]),()=>{if(pay(nf[1]))F.fence=(F.fence||0)+1}]]:[]).concat([['💡 Lampu rumah kaca (terpasang otomatis)'+(F.ghLamp?' ✔':' — '+rp(750000)),()=>{if(!F.ghLamp&&pay(750000)){F.ghLamp=1;F.lampMode=0;toast(F.gh?'💡 Lampu terpasang di rumah kaca':'💡 Lampu dibeli, terpasang otomatis saat rumah kaca dibangun')}}]].concat(F.tractor?[['🚜 Kembalikan traktor ke parkiran',()=>{F.trPos=null;toast('🚜 Traktor sudah di parkiran')}]]:[],[one('tractor','Traktor + mesin tanam & panen',4000000),one('gh','Rumah kaca seluruh lahan (anti hama, tumbuh +30%)',6000000)].concat(Object.entries(STAFF).map(([k,v])=>[F.staff[k]?'Berhentikan: '+v[0]:'Rekrut '+v[0]+' — '+rp(v[1])+', gaji '+rp(v[2])+'/menit',()=>{if(F.staff[k])delete F.staff[k];else if(pay(v[1]))F.staff[k]=1}]))))}
const part=(g,w,h,d,c,x,y,z)=>box(g,w,h,d,c,x,y,z);
const man=person(S,'#d9774a');m(man,'k','#c9a94a',0,2.05,0,.8,.25,.8);
const fisher=person(S,'#4a8ab0');fisher.position.set(KX-6,Y(KX-6,KZ),KZ);fisher.rotation.y=1.57;
const drone=new THREE.Group();S.add(drone);const rotors=[];m(drone,'s','#e6e2d2',0,0,0,.6,.24,.75);m(drone,'s','#3aa4c4',0,-.14,.28,.2,.2,.2);
for(const x of[-.55,.55])for(const z of[-.55,.55]){m(drone,'c','#8a8780',x/2,0,z/2,.07,.8,.07,1.57,Math.atan2(x,z));m(drone,'c','#3f6a4a',x,.05,z,.14,.16,.14);const r=grp(drone,x,.16,z);m(r,'b','#d8d8d0',0,0,0,.66,.012,.06);rotors.push(r);m(drone,'c',see('#ffffff',.18),x,.16,z,.68,.01,.68)}
for(const x of[-.22,.22]){m(drone,'c','#8a8780',x,-.22,0,.04,.24,.04);m(drone,'c','#8a8780',x,-.34,0,.04,.6,.04,1.57)}
const tr=new THREE.Group();S.add(tr);const wheels=[],steer=[],green='#2f8a47';
function wheel(p,x,r,w,z){const h=grp(p,x,r,z),g=grp(h);m(g,'c','#3b3632',0,0,0,r*2,w,r*2,0,0,1.57);m(g,'c','#e8c23a',0,0,0,r*1.15,w+.04,r*1.15,0,0,1.57);m(g,'c','#b0b0a8',0,0,0,r*.4,w+.1,r*.4,0,0,1.57);
 for(let i=0;i<12;i++){const a=i*.524;m(g,'b','#2c2825',0,Math.cos(a)*r,Math.sin(a)*r,w,.1,.14,a)}for(let i=0;i<3;i++)m(g,'b','#e8c23a',0,0,0,w+.06,r*1.5,.09,i*1.05);wheels.push([g,r]);return h}
for(const s of[-1,1]){wheel(tr,s*.95,.75,.45,-.6);steer.push(wheel(tr,s*.75,.42,.3,1.35));m(tr,'b',green,s*.95,1.56,-.6,.55,.1,1.3);for(const e of[-1,1])m(tr,'b',green,s*.95,1.35,-.6+e*.76,.55,.1,.5,e*.8);
 m(tr,'s',lit,s*.25,1.15,1.87,.18,.18,.1);for(const z of[-.95,.25])m(tr,'c','#e6e2d2',s*.6,2.1,z,.07,1.7,.07);if(s<0)m(tr,'b',glass,s*.6,2.3,-.35,.03,1.2,1.15)}
m(tr,'b','#5a5650',0,.65,.35,.7,.4,2.8);m(tr,'b',green,0,1.05,1.15,.72,.5,1.3);m(tr,'c',green,0,1.28,1.15,.72,1.3,.45,1.57);for(let i=0;i<4;i++)m(tr,'b','#d8d8d0',0,.9+i*.1,1.82,.55,.04,.03);
m(tr,'b',green,0,1,-.35,1.3,.2,1.4);m(tr,'b','#eeeade',0,2.98,-.35,1.45,.14,1.5);m(tr,'b',glass,0,2.3,.27,1.18,1.2,.03);m(tr,'b','#8a5a35',0,1.3,-.65,.55,.12,.5);m(tr,'b','#8a5a35',0,1.65,-.9,.55,.7,.1);
const swh=grp(tr,0,1.72,-.1);swh.rotation.x=-.6;const swSpin=grp(swh);m(swSpin,'t','#4a443c',0,0,0,.5,.5,.5);m(swSpin,'b','#4a443c',0,0,0,.44,.05,.05);m(swSpin,'b','#4a443c',0,-.11,0,.05,.22,.05);m(swSpin,'b','#d9a030',.22,0,0,.08,.08,.08);m(tr,'c','#8a8780',0,1.45,.1,.07,.6,.07,.6);m(tr,'c','#8a8780',.3,1.95,.75,.12,1.1,.12);
m(tr,'b','#d9a030',0,.55,-1.75,2,.18,.25);for(let i=-3;i<=3;i++)m(tr,'k','#b0b0a8',i*.3,.25,-1.85,.14,.5,.14,3.14);
// pintu kabin (kiri) + tangga pijakan
const door=grp(tr,.66,0,.24);m(door,'b',glass,0,2.3,-.59,.03,1.1,1.08);for(const y of[1.2,1.72,2.86])m(door,'b',green,0,y,-.59,.06,.08,1.16);for(const z of[-.03,-1.15])m(door,'b',green,0,2.03,z,.06,1.7,.07);m(door,'b',green,0,1.46,-.59,.05,.46,1.1);m(door,'b','#22262a',.06,1.75,-1,.05,.06,.2);
for(const[y,x]of[[.45,1.0],[.8,.82]])m(tr,'b','#3b3632',x,y,-.02,.3,.07,.34);
const driver=person(tr,'#d9774a',true);driver.position.set(0,.85,-.65);driver.visible=false; // cadangan bila model karakter belum tersedia
let drv=null,drvKey='';
function syncDriver(){
 const FA=window.MT_FASHION;if(typeof human!=='function'||typeof playerLook!=='function'||!FA||typeof wardrobeState==='undefined')return;
 const key=myGender+'|'+myShirt+'|'+JSON.stringify(wardrobeState.worn)+JSON.stringify(wardrobeState.colors)+(wardrobeState.glassesOff?1:0);
 if(drv&&key===drvKey)return;drvKey=key;
 if(drv){try{FA.release(drv)}catch(e){}tr.remove(drv);drv=null}
 try{drv=human(playerLook(myGender,myShirt));FA.dress(drv,wardrobeState.worn,{colors:wardrobeState.colors,glassesOff:!!wardrobeState.glassesOff,shadow:false})}catch(e){console.warn('[traktor] pengemudi',e);drv=null;return}
 drv.position.set(0,.6,-.72);
 if(typeof resetHumanPose==='function')resetHumanPose(drv);
 const u=drv.userData; // duduk: paha ke depan, betis ke bawah, tangan memegang setir
 u.hL.rotation.x=u.hR.rotation.x=-1.45;u.kL.rotation.x=u.kR.rotation.x=1.3;
 u.sL.rotation.x=u.sR.rotation.x=-1.1;u.eL.rotation.x=u.eR.rotation.x=-.15;
 tr.add(drv)}
let swA=0,drvT=0;
const isNight=()=>{try{const h=(worldMin/60)%24;return h<5.8||h>17.8}catch(e){return false}};
const glowTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),r=x.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.5,'rgba(255,255,255,.4)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const poolGeo=new THREE.PlaneGeometry(1,1);
const glowMat=(col,o)=>new THREE.MeshBasicMaterial({map:glowTex,color:col,transparent:true,opacity:o,depthWrite:false,blending:THREE.AdditiveBlending});
const pool=(p,mat,x,y,z,d)=>{const q=new THREE.Mesh(poolGeo,mat);q.rotation.x=-Math.PI/2;q.position.set(x,y,z);q.scale.set(d,d,1);p.add(q);return q};
const ptl=(p,col,dist,x,y,z)=>{const l=new THREE.PointLight(col,0,dist);l.position.set(x,y,z);p.add(l);return l};
// lampu taman tani (tenaga surya), menyala otomatis malam hari
const farmBulb=new THREE.MeshBasicMaterial({color:'#8a8778'}),farmPool=glowMat('#ffd27a',.34),farmGlows=grp(G),farmLights=[];
for(const[x,z,dx,dz]of[[520,-151.6,0,-1],[532,-151.6,0,-1],[545,-151.6,0,-1],[557,-151.6,0,-1],[568,-151.6,0,-1],[578,-151.6,0,-1],[527,-163,1,0],[527,-175,1,0],[562.5,-163,-1,0],[562.5,-175,-1,0],[536,-181.5,0,1],[553,-181.5,0,1],[566,-168,1,0],[579,-166,-1,0]]){
 const y=Y(x,z),g=grp(G,x,y,z);g.rotation.y=Math.atan2(dx,dz);
 m(g,'c','#8a8d8a',0,.12,0,.42,.24,.42);m(g,'c','#2f4a3a',0,1.75,0,.13,3.3,.13);m(g,'b','#2f4a3a',0,3.35,.34,.08,.08,.8);m(g,'b','#2f4a3a',0,3.1,.18,.05,.05,.55,.8);
 m(g,'k','#2f6b47',0,3.25,.72,.62,.26,.62);m(g,'s',farmBulb,0,3.1,.72,.3,.18,.3);m(g,'b','#1c2c4a',0,3.66,-.06,.72,.05,.48,-.45);m(g,'b','#c8ccd0',0,3.63,-.06,.76,.02,.52,-.45);
 pool(farmGlows,farmPool,x+dx*.72,y+.09,z+dz*.72,7);addWallCollider(x,z,.3,.3,y+3,y)}
for(const[x,z]of[[532,-152],[557,-152],[571,-166]])farmLights.push(ptl(G,0xffd58a,17,x,Y(x,z)+3,z));
// ---------- rumah kaca ----------
const gx0=PX-.9,gx1=PX+COLS*1.25-.35,gz0=PZ-.9,gz1=CZ-5,gw=gx1-gx0,gd=gz1-gz0,gxm=(gx0+gx1)/2,gzm=(gz0+gz1)/2,GY=Y(gxm,gzm),EH=6.2,RISE=1.7;
const gg=grp(G),ghL=grp(G),fans=[],leds=[];
const pane=see('#cdeef5',.13),frame='#eef0ea',B_=(x,y,z,w,h,d,c,rx,ry,rz)=>m(gg,'b',c||frame,x,y,z,w,h,d,rx,ry,rz);
const beam=(x0,y0,z0,x1,y1,z1,t,c)=>{const o=m(gg,'b',c||frame,(x0+x1)/2,(y0+y1)/2,(z0+z1)/2,t,t,Math.hypot(x1-x0,y1-y0,z1-z0));o.lookAt(x1,y1,z1);return o};
{const nx=6,y=GY,E=y+EH,door=[542,547];
 for(let i=0;i<=nx;i++){const x=gx0+gw*i/nx;for(const z of[gz0,gz1]){if(z===gz1&&x>door[0]-.3&&x<door[1]+.3)continue;B_(x,y+EH/2,z,.16,EH,.16);B_(x,y+.25,z,.4,.5,.4,'#8a8d8a')}
  // rangka atap dua pelana
  for(let k=0;k<2;k++){const a=gz0+gd*k/2,b=gz0+gd*(k+1)/2,mid=(a+b)/2;beam(x,E,a,x,E+RISE,mid,.1);beam(x,E+RISE,mid,x,E,b,.1);beam(x,E,a,x,E,b,.1);beam(x,E,mid,x,E+RISE,mid,.07)}}
 for(const x of[gx0,gx1])for(let i=1;i<4;i++){const z=gz0+gd*i/4;B_(x,y+EH/2,z,.14,EH,.14)}
 for(let k=0;k<=2;k++)B_(gxm,E,gz0+gd*k/2,gw,.14,.14);
 for(let k=0;k<2;k++){const a=gz0+gd*k/2,mid=a+gd/4,half=gd/4,ang=Math.atan2(RISE,half),len=Math.hypot(half,RISE);B_(gxm,E+RISE,mid,gw,.14,.14);
  for(const s of[-1,1]){const o=m(gg,'b',pane,gxm,E+RISE/2,mid+s*half/2,gw,.025,len,s*ang);o.castShadow=false;B_(gxm,E+RISE/2+.03,mid+s*half/2,gw,.05,.05)}}
 // dinding kaca + kisi
 const wallX=(x0,x1,z,h0)=>{const w=x1-x0;m(gg,'b',pane,(x0+x1)/2,y+(h0+EH)/2,z,w,EH-h0,.025);for(const h of[2.2,4.2])if(h>h0)B_((x0+x1)/2,y+h,z,w,.06,.06);for(let x=x0+2.5;x<x1-.5;x+=2.5)B_(x,y+(h0+EH)/2,z,.05,EH-h0,.05);if(h0<1)B_((x0+x1)/2,y+.3,z,w,.6,.14,'#8a8d8a')};
 wallX(gx0,gx1,gz0,0);wallX(gx0,door[0],gz1,0);wallX(door[1],gx1,gz1,0);wallX(door[0],door[1],gz1,3.4);
 for(const x of door)B_(x,y+1.7,gz1,.2,3.4,.2,'#2f6b47');B_((door[0]+door[1])/2,y+3.4,gz1,door[1]-door[0]+.2,.2,.2,'#2f6b47');
 for(const x of[gx0,gx1]){m(gg,'b',pane,x,y+EH/2,gzm,.025,EH,gd);for(const h of[2.2,4.2])B_(x,y+h,gzm,.06,.06,gd);B_(x,y+.3,gzm,.14,.6,gd,'#8a8d8a')}
 P3.sign(gg,'🌿 SMART GREENHOUSE 🌿',5,.7,(door[0]+door[1])/2,y+3.95,gz1+.14,0,{bg:'#1f4a36',fg:'#e8ffd8'});
 // pipa irigasi & sprinkler
 for(let k=0;k<4;k++){const z=gz0+2.4+k*5;B_(gxm,y+5.95,z,gw-.4,.07,.07,'#3a7ab0');for(let x=gx0+2;x<gx1-1;x+=3.5){B_(x,y+5.82,z,.04,.22,.04,'#3a7ab0');m(gg,'s','#c8a040',x,y+5.68,z,.13,.09,.13)}}
 // kipas exhaust
 for(const[x,s]of[[gx0+.18,1],[gx1-.18,-1]])for(const z of[gz0+5,gz0+13]){const f=grp(gg,x,y+4.9,z);m(f,'t','#55585a',0,0,0,1.5,1.5,1.6,0,Math.PI/2);const r=grp(f);for(let i=0;i<4;i++){const b=grp(r);b.rotation.x=i*Math.PI/2;m(b,'b','#aab0b4',0,.36,0,.04,.62,.24,0,.4)}m(f,'s','#55585a',s*.06,0,0,.22,.22,.22);fans.push(r)}
 // ---- ruang kontrol ----
 const bz=gz1-1.8;B_(gxm,y+.045,bz,gw-.2,.05,3.5,'#b9bbb4');for(let x=gx0+1;x<gx1;x+=1.2)B_(x,y+.074,bz,.03,.008,3.5,'#8f928c');B_(gxm,y+.074,bz-1.7,gw-.2,.01,.12,'#e8c23a')}
// layar dashboard
const dcv=document.createElement('canvas');dcv.width=1024;dcv.height=576;
const dtx=new THREE.CanvasTexture(dcv);dtx.minFilter=THREE.LinearFilter;dtx.generateMipmaps=false;const scr=new THREE.MeshBasicMaterial({map:dtx});
function drawDash(){const x=dcv.getContext('2d'),ps=F.plots.filter(p=>p.o),rows=ps.filter(p=>p.c),avg=(a,k)=>a.length?a.reduce((s,p)=>s+p[k],0)/a.length:0,h=((typeof worldMin==='number'?worldMin:600)/60)%24,temp=25+5*Math.sin((h-8)/24*6.283),hum=Math.round(72-10*Math.sin((h-8)/24*6.283)),ready=rows.filter(p=>p.g>=1).length,pest=ps.filter(p=>p.pest).length;
 const box2=(a,b,w,h2,c)=>{x.fillStyle=c;x.fillRect(a,b,w,h2)},txt=(t,a,b,s,c,al)=>{x.fillStyle=c||'#e8f4ff';x.font='bold '+s+'px Segoe UI,Arial';x.textAlign=al||'left';x.fillText(t,a,b)};
 box2(0,0,1024,576,'#08131f');box2(0,0,1024,62,'#103047');txt('🌿 SMART GREENHOUSE — DASHBOARD',20,42,30,'#8ff0b0');txt('● LIVE  '+clock(),1004,42,28,'#ffd86a','right');
 [['SUHU',temp.toFixed(1)+'°C','#ff9a62',(temp-15)/25],['UDARA LEMBAP',hum+'%','#62c8ff',hum/100],['LEMBAP TANAH',Math.round(avg(ps,'w'))+'%','#4aa8ff',avg(ps,'w')/100],['pH TANAH',ps.length?avg(ps,'ph').toFixed(1):'-','#c89aff',avg(ps,'ph')/14],['KESUBURAN',Math.round(avg(ps,'f'))+'%','#8fe060',avg(ps,'f')/100]].forEach((c,i)=>{const a=16+i*200;box2(a,78,192,120,'#12263a');txt(c[0],a+12,104,18,'#8aa8c0');txt(c[1],a+12,156,42,c[2]);box2(a+12,174,168,10,'#24405a');box2(a+12,174,168*Math.max(0,Math.min(1,c[3])),10,c[2])});
 box2(16,214,620,346,'#12263a');txt('PERTUMBUHAN TANAMAN',30,242,20,'#8aa8c0');
 const by={};for(const p of rows){const o=by[p.c]=by[p.c]||[0,0];o[0]++;o[1]+=p.g}
 const list=Object.entries(by).sort((a,b)=>b[1][0]-a[1][0]).slice(0,8);
 if(!list.length)txt('Belum ada tanaman',326,390,26,'#6a8aa0','center');
 list.forEach(([k,[n,g]],i)=>{const b=270+i*35,pc=g/n;txt(CROP[k][0]+' ×'+n,30,b+12,20);box2(230,b-4,320,20,'#24405a');box2(230,b-4,320*pc,20,pc>=1?'#ffd040':'#48d080');txt(Math.floor(pc*100)+'%',620,b+12,20,'#e8f4ff','right')});
 box2(652,214,356,346,'#12263a');txt('STATUS',668,242,20,'#8aa8c0');
 [['Petak ditanami',rows.length+' / '+ps.length,'#e8f4ff'],['Siap panen',ready,ready?'#ffd040':'#e8f4ff'],['Hama',pest?pest+' petak':'Aman',pest?'#ff6060':'#8fe060'],['Lampu',F.ghLamp?(lampOn()?'MENYALA':'MATI')+' ('+['Otomatis','Nyala','Mati'][F.lampMode||0]+')':'Belum dibeli',F.ghLamp&&lampOn()?'#ffd86a':'#8aa8c0'],['Irigasi',F.iot.irigasi?'Otomatis':'Manual',F.iot.irigasi?'#8fe060':'#ffb060'],['Smart Hub',F.iot.hub?'Aktif':'Tidak ada',F.iot.hub?'#8fe060':'#8aa8c0'],['Pupuk / Pestisida',have('pupuk')+' / '+have('pestisida'),'#e8f4ff'],['Saldo',rp(money),'#8fe060']].forEach(([a,b,c],i)=>{const t=282+i*37;txt(a,668,t,19,'#b8d0e0');txt(String(b),992,t,19,c,'right');box2(668,t+10,324,1,'#24405a')});
 dtx.needsUpdate=true}
const lampOn=()=>F.ghLamp&&((F.lampMode||0)===1||(!F.lampMode&&isNight()));
{const y=GY,z=gz1-3.1,cx=544.5;
 // layar besar
 for(const s of[-1.9,1.9]){B_(cx+s,y+1.5,z,.12,3,.12,'#3a4046');B_(cx+s,y+.1,z,.3,.1,.8,'#3a4046')}
 B_(cx,y+2.35,z,4.1,2.38,.1,'#15181c');m(gg,'b',scr,cx,y+2.35,z+.065,3.9,2.19,.02);
 // meja kontrol + 2 monitor + keyboard + kursi
 const dz=z+.9;B_(cx,y+.82,dz,2.9,.08,.8,'#d8d2c0');for(const s of[-1.35,1.35])B_(cx+s,y+.41,dz,.08,.8,.7,'#3a4046');
 for(const s of[-1,1]){const g=grp(gg,cx+s*.85,y+.86,dz-.1);g.rotation.y=-s*.3;m(g,'b','#22262a',0,.03,0,.3,.04,.22);m(g,'b','#22262a',0,.16,0,.06,.24,.05);m(g,'b','#15181c',0,.44,0,.86,.52,.05);m(g,'b',scr,0,.44,.03,.8,.46,.01)}
 B_(cx,y+.875,dz+.18,.7,.03,.24,'#2a2e32');B_(cx+.52,y+.88,dz+.2,.1,.04,.15,'#2a2e32');B_(cx-.55,y+.93,dz+.2,.11,.14,.11,'#e8e2d0');
 B_(cx-1.9,y+.55,dz+.2,.6,.1,.55,'#2f6b47');B_(cx-1.9,y+.95,dz+.45,.6,.7,.09,'#2f6b47');B_(cx-1.9,y+.3,dz+.2,.1,.5,.1,'#55585a');B_(cx-1.9,y+.09,dz+.2,.6,.06,.1,'#55585a');
 // lemari server IoT
 const sx=548.3,sz=z+.1;B_(sx,y+1.05,sz,.9,2.1,.6,'#23272c');for(let i=0;i<7;i++){B_(sx,y+.4+i*.24,sz+.31,.76,.18,.02,'#3a4148');for(let j=0;j<3;j++){const mt2=new THREE.MeshBasicMaterial({color:'#40ff70'});leds.push(mt2);B_(sx-.28+j*.09,y+.4+i*.24,sz+.33,.04,.04,.02,mt2)}}
 // tangki air & nutrisi + pipa
 [['#3a8ac0','AIR'],['#4a9a50','NUTRISI A'],['#c89030','NUTRISI B']].forEach(([c,n],i)=>{const tx=553+i*1.5;m(gg,'c',c,tx,y+1.15,z+.2,1.1,1.9,1.1);m(gg,'s',c,tx,y+2.1,z+.2,1.1,.4,1.1);for(const h of[.5,1.8])m(gg,'t','#55585a',tx,y+h,z+.2,1.14,1.14,.7,Math.PI/2);for(const s of[-.35,.35])B_(tx+s,y+.1,z+.2,.14,.2,.9,'#55585a');B_(tx,y+2.6,z+.2,.09,.7,.09,'#aab0b4');P3.sign(gg,n,.85,.26,tx,y+1.35,z+.77,0,{bg:'#f0f0e8',fg:'#223'})});
 B_(554.5,y+2.95,z+.2,3.6,.09,.09,'#aab0b4');
 // rak semai
 for(const rx of[534.4,537.2]){for(const s of[-1.2,1.2])B_(rx+s,y+1.1,z+.1,.08,2.2,.6,'#8a8d8a');for(let k=0;k<3;k++){B_(rx,y+.45+k*.75,z+.1,2.5,.06,.65,'#8a8d8a');for(let i=0;i<5;i++){const a=rx-.96+i*.48;B_(a,y+.54+k*.75,z+.1,.4,.12,.45,'#3a2a1a');for(const q of[-.1,.1])m(gg,'k',i%2?'#5aa838':'#7ac048',a+q,y+.7+k*.75,z+.1+q,.14,.2,.14)}}}
 // rak alat
 B_(531,y+1.5,z,1.8,1.4,.08,'#8a5a35');for(const s of[-.8,.8])B_(531+s,y+1.1,z,.08,2.2,.08,'#6a4528');
 for(let i=0;i<4;i++){const a=530.4+i*.4;B_(a,y+1.35,z+.1,.05,1.1,.05,'#c8a060');B_(a,y+.78,z+.1,i%2?.24:.14,i%2?.08:.24,.05,'#8a8d8a')}
 // peti panen & APAR
 [['#d8302a',550.6],['#e8881e',551.5]].forEach(([c,a])=>{B_(a,y+.25,z+.2,.75,.4,.6,'#9a6a3a');for(let i=0;i<6;i++)m(gg,'s',c,a-.22+(i%3)*.22,y+.48,z+.08+Math.floor(i/3)*.24,.22,.2,.22)});
 m(gg,'c','#c82820',541,y+.55,gz1-.3,.26,.7,.26);B_(541,y+.95,gz1-.3,.1,.12,.1,'#22262a');
 // tiang sensor
 for(const a of[532.5,540,550,558]){B_(a,y+.9,gz1-.5,.07,1.8,.07,'#aab0b4');B_(a,y+1.85,gz1-.5,.3,.36,.2,'#f4f4f0');const mt2=new THREE.MeshBasicMaterial({color:'#40ff70'});leds.push(mt2);B_(a,y+1.92,gz1-.39,.07,.07,.02,mt2)}}
// lampu rumah kaca (dibeli di toko, terpasang otomatis)
const ghBulb=new THREE.MeshBasicMaterial({color:'#8a8778'}),ghPool=glowMat('#ffe6b0',.2),ghHalo=glowMat('#fff2cc',.55),ghGlows=grp(ghL),ghLights=[];
for(const z of[gz0+3.5,gz0+9,gz0+14.5,gz1-1.8])for(let i=0;i<6;i++){const x=gx0+gw*(i+.5)/6,y=GY;
 m(ghL,'c','#3a4046',x,y+5.85,z,.025,.7,.025);m(ghL,'b','#3a4046',x,y+5.48,z,1.5,.1,.34);m(ghL,'b',ghBulb,x,y+5.41,z,1.38,.05,.24);
 const h=pool(ghGlows,ghHalo,x,y+5.36,z,1);h.scale.set(2.4,1,1);pool(ghGlows,ghPool,x,y+.13,z,5.5)}
for(const[x,z]of[[537,-168],[552,-168],[544.5,-156.5]])ghLights.push(ptl(ghL,0xfff0cc,19,x,GY+4.6,z));
// overlay dashboard
const dov=document.createElement('div');dov.style.cssText='position:fixed;inset:0;display:none;z-index:45;background:rgba(0,0,0,.72);align-items:center;justify-content:center;flex-direction:column;gap:10px';
const dview=document.createElement('canvas');dview.width=1024;dview.height=576;dview.style.cssText='width:min(94vw,1024px,130vh);border:8px solid #15181c;border-radius:12px';
const dbar=document.createElement('div');dbar.style.cssText='display:flex;gap:10px';dov.append(dview,dbar);document.body.appendChild(dov);
const dbtn=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.cssText='padding:10px 18px;border:0;border-radius:9px;background:#2f8a47;color:#fff;font:bold 14px Segoe UI,Arial;cursor:pointer';b.onclick=()=>{fn();b.blur()};dbar.appendChild(b);return b};
const showDash=()=>{drawDash();dview.getContext('2d').drawImage(dcv,0,0)};
dbtn('💡 Mode lampu',()=>{if(!F.ghLamp){toast('Beli lampu rumah kaca dulu di Toko Tani');return}F.lampMode=((F.lampMode||0)+1)%3;save();showDash();toast('Lampu: '+['Otomatis (malam)','Selalu nyala','Mati'][F.lampMode])});
dbtn('✖ Tutup',()=>{dov.style.display='none'});
addEventListener('keydown',e=>{if(e.code==='Escape')dov.style.display='none'});
P3.spot({x:544.5,z:gz1-1.2,r:1.6,label:'Lihat monitor dashboard',when:()=>!!F.gh,fn:()=>{dov.style.display='flex';showDash()}});
let ghCol=false,dashT=0;
P3.post.push(dt=>{for(const f of anim)f(dt);
 gg.visible=!!F.gh;ghL.visible=!!(F.gh&&F.ghLamp);
 const night=isNight(),on=lampOn();
 farmBulb.color.set(night?'#fff0b0':'#8a8778');farmGlows.visible=night;for(const l of farmLights)l.intensity=night?.9:0;
 ghBulb.color.set(on?'#fffbe6':'#8a8778');ghGlows.visible=!!on;for(const l of ghLights)l.intensity=on&&F.gh?.85:0;
 if(!F.gh){dov.style.display='none';return}
 if(!ghCol){ghCol=true;for(const[x,z,w,d]of[[544.5,gz1-3.1,4.2,.3],[544.5,gz1-2.2,2.9,.8],[548.3,gz1-3,.9,.6],[554.5,gz1-2.9,4.2,1.1],[534.4,gz1-3,2.6,.6],[537.2,gz1-3,2.6,.6],[531,gz1-3.1,1.8,.3],[551,gz1-2.9,1.7,.6]])addWallCollider(x,z,w,d,GY+2,GY)}
 for(const f of fans)f.rotation.x+=dt*9;
 const T=performance.now()/1000;leds.forEach((l,i)=>l.color.set(Math.sin(T*3+i*1.7)>-.3?'#40ff70':'#0c5a24'));
 if((dashT-=dt)<=0&&Math.hypot(pl.x-gxm,pl.z-gzm)<50){dashT=1;if(dov.style.display==='flex')showDash();else drawDash()}});
const PARK=[CX-22,CZ+7];let riding=false;
const off=document.createElement('button');off.textContent='🚜 Turun (E)';off.style.cssText='position:fixed;left:12px;top:45%;z-index:30;display:none;padding:10px 14px;border:0;border-radius:10px;background:#2f8a47;color:#fff;cursor:pointer';document.body.appendChild(off);
// posisi parkir terakhir disimpan, traktor tetap di tempat ditinggalkan
const trAt=()=>{const p=F.trPos;return p&&isFinite(p.x)&&isFinite(p.z)?p:{x:PARK[0],z:PARK[1],r:0}};
const toW=(lx_,lz_)=>{const p=trAt(),c=Math.cos(p.r),s=Math.sin(p.r);return[p.x+lx_*c+lz_*s,p.z-lx_*s+lz_*c]};
let ta=null; // animasi naik/turun
const lockP=on=>{try{if(on)BF.lock=Math.max(BF.lock,3);else if(!BF.on&&BF.lock<900)BF.lock=0}catch(e){}};
const engine=f=>{try{beep(f,.35,'sawtooth',.04)}catch(e){}};
function mount(){if(ta||riding||!P3.onFoot())return;const p=trAt(),c=Math.cos(p.r),s=Math.sin(p.r),dx=pl.x-p.x,dz=pl.z-p.z;
 ta={out:false,t:0,sx:dx*c-dz*s,sz:dx*s+dz*c};if(ta.sx<1.2){ta.sx=1.9;ta.sz=-.35}syncDriver();lockP(true);pl.running=false;pl.mvx=pl.mvz=0;
 [pl.x,pl.z]=toW(1.9,-.35);pl.ang=p.r-Math.PI/2}
function dismount(){if(ta||!riding)return;F.trPos={x:pl.x,z:pl.z,r:pl.ang};riding=false;ta={out:true,t:0};syncDriver();lockP(true);[pl.x,pl.z]=toW(1.9,-.35);engine(70)}
off.onclick=()=>{dismount();off.blur()};
window.MT_TRACTOR={active:()=>riding||!!ta,driving:()=>riding&&!ta};
const trSpot=P3.spot({x:PARK[0],z:PARK[1],r:3,label:'Naik traktor',when:()=>F.tractor&&!riding&&!ta,fn:()=>mount()});
addEventListener('keydown',e=>{if((riding||ta)&&e.code==='KeyE'){e.stopImmediatePropagation();e.preventDefault();if(!e.repeat&&riding)dismount()}},true);
const sm01=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
const PATH=[[1.9,0,-.35],[1.05,.45,-.1],[.55,1.05,-.3],[0,.6,-.72]]; // tanah -> pijakan -> kabin -> kursi
function climbPose(u_,sit,step,reach){const d=drv;if(!d)return;const u=d.userData,mix=(a,b)=>a+(b-a)*sit,w=Math.sin(step);
 resetHumanPose(d);
 u.hL.rotation.x=mix(-Math.max(0,w)*.9,-1.45);u.kL.rotation.x=mix(Math.max(0,w)*1.2,1.3);
 u.hR.rotation.x=mix(-Math.max(0,-w)*.9,-1.45);u.kR.rotation.x=mix(Math.max(0,-w)*1.2,1.3);
 u.sL.rotation.x=mix(-reach*1.3-w*.25,-1.1);u.sR.rotation.x=mix(-reach*.7+w*.25,-1.1);u.eL.rotation.x=u.eR.rotation.x=mix(-.4*reach-.2,-.15);
 u.body.rotation.x=Math.sin(sit*Math.PI)*.35}
function animTr(dt){const A=ta;A.t+=dt;const t=A.t,d=drv||driver,END=A.out?2.5:2.8;
 lockP(true);
 let k,open,walk=0,x,y,z,face,sit=0,step=0,reach=0;
 if(!A.out){open=sm01(.55,1,t)-sm01(2.25,2.7,t);k=sm01(1,2.2,t);walk=sm01(0,.75,t);reach=sm01(.45,.7,t)-sm01(1,1.3,t)}
 else{open=sm01(0,.45,t)-sm01(1.9,2.35,t);k=1-sm01(.45,1.65,t);walk=1;reach=sm01(0,.25,t)-sm01(.45,.7,t)+sm01(1.75,1.95,t)-sm01(2.3,2.5,t)}
 const seg=Math.min(2,Math.floor(k*3)),f=k*3-seg,a=PATH[seg],b=PATH[seg+1];x=a[0]+(b[0]-a[0])*f;y=a[1]+(b[1]-a[1])*f+Math.sin(f*Math.PI)*.08;z=a[2]+(b[2]-a[2])*f;
 sit=sm01(.72,1,k);if(k>0&&k<1)step=k*Math.PI*4;
 face=-Math.PI/2*(1-sm01(.55,1,k));
 if(!A.out&&walk<1){x=A.sx+(1.9-A.sx)*walk;z=A.sz+(-.35-A.sz)*walk;y=0;step=t*11;face=Math.atan2(1.9-A.sx,-.35-A.sz)*(1-walk)-Math.PI/2*walk}
 if(A.out&&t>1.65){const q=sm01(1.65,2.2,t);step=q<1?t*11:0;face=Math.PI/2-Math.PI*sm01(2.2,2.45,t)}
 door.rotation.y=-1.75*open;
 d.visible=true;d.position.set(x,y,z);d.rotation.y=face;climbPose(d,sit,step,reach);
 if(t>=END){ta=null;door.rotation.y=0;d.rotation.y=0;lockP(false);
  if(!A.out){riding=true;const p=trAt();pl.x=p.x;pl.z=p.z;pl.ang=p.r;drvKey='';syncDriver();engine(95)}
  else{d.visible=false;pl.g.visible=true;pl.ang=trAt().r+Math.PI/2;drvKey=''}}}
let hid=false,lx=0,lz=0,la=0;
function tend(p,seedOk){if(!p.o)return false;if(p.c&&p.g>=1){harvest(p);return true}
 if(!p.c){if(!p.till){p.till=1;return true}const k=seedOk&&Object.keys(CROP).find(k=>have('seed_'+k));if(k&&use('seed_'+k)){p.c=k;p.g=0;return true}return false}
 if(p.w<60){p.w=100;return true}return false}
let last=-1,wt=0,pay_t=0,target=0;
P3.post.push(dt=>{if(riding&&!P3.onFoot()){riding=false;drvKey=''}
 tr.visible=!!F.tractor;off.style.display=riding&&!ta?'block':'none';
 shopB.tick();homeB.tick();
 const hide=riding||!!ta;if(hide!==hid){hid=hide;pl.g.visible=!hide;if(hide)syncDriver()}if(hide)pl.g.visible=false;
 if(riding&&(drvT-=dt)<=0){drvT=1;syncDriver()}
 const moved=Math.hypot(pl.x-lx,pl.z-lz);lx=pl.x;lz=pl.z;
 if(riding){let turn=Math.atan2(Math.sin(pl.ang-la),Math.cos(pl.ang-la));la=pl.ang;for(const w of steer)w.rotation.y+=(Math.max(-.5,Math.min(.5,turn*8))-w.rotation.y)*.15;for(const[w,r]of wheels)w.rotation.x+=Math.min(moved,1)/r;swA+=(-steer[0].rotation.y*4.5-swA)*.25;swSpin.rotation.z=swA}
 else{swA*=.8;swSpin.rotation.z=swA}
 for(const r of rotors)r.rotation.y+=dt*40;
 const now=performance.now()/1000;fishes.forEach((f,i)=>{const v=now*(.25+i%3*.08)*(i%2?1:-1)+i*2.4,rx=1.2+i*7%10*.3,rz=.8+i*3%10*.27,sg=i%2?1:-1;f.position.set(KX+Math.cos(v)*rx,ky+.36+Math.sin(now*2+i)*.07,KZ+Math.sin(v)*rz);f.rotation.y=Math.atan2(-Math.sin(v)*rx*sg,Math.cos(v)*rz*sg)+Math.sin(now*8+i)*.12});
 if(riding){F.trPos={x:pl.x,z:pl.z,r:pl.ang};tr.position.set(pl.x,Y(pl.x,pl.z),pl.z);tr.rotation.y=pl.ang;if(ps.x<1e5&&cur!==last){last=cur;if(money>=200&&tend(F.plots[cur],true)){money-=200;paint()}}}
 else{const p=trAt();tr.position.set(p.x,Y(p.x,p.z),p.z);tr.rotation.y=p.r;last=-1}
 {const p=trAt();trSpot.x=p.x;trSpot.z=p.z}
 fisher.visible=!!F.staff.kolam;driver.visible=(riding||!!ta)&&!drv;if(drv)drv.visible=riding||!!ta;if(ta)animTr(dt);drone.visible=!!F.staff.drone;
 playerAnim(dt);actors(dt,performance.now()/1000);
 const a=performance.now()/4000;drone.position.set(PX+7+Math.cos(a)*8,Y(PX,PZ)+5,PZ+5+Math.sin(a)*6)});
function work(){const q=F.pond;
 if(F.staff.kolam&&q.lv===2){if(q.n&&!q.food&&use('pakan'))q.food=90;if(q.dirt>30)q.dirt=0}
 if(F.staff.drone){const p=F.plots.find(p=>p.pest);if(p&&use('pestisida'))p.pest=0}
 if(++pay_t>=60){pay_t=0;for(const k in F.staff){if(money>=STAFF[k][2])money-=STAFF[k][2];else{delete F.staff[k];toast('Gaji tidak cukup, pekerja berhenti: '+STAFF[k][0])}}}}
// ---------- animasi kerja ----------
function rig(pivot,body){const T={till:grp(pivot),plant:grp(pivot),water:grp(pivot),harvest:grp(pivot),feed:grp(pivot),clean:grp(pivot)},dots=grp(body);
 m(T.till,'c','#8a5a35',0,-.65,.5,.06,1.2,.06,1.5708);m(T.till,'b','#8a8780',0,-.8,1.08,.3,.3,.06);
 m(T.plant,'s','#c8a060',0,-.72,.05,.22,.26,.22);m(T.water,'c','#4a8ab0',0,-.82,.08,.3,.3,.3);m(T.water,'c','#4a8ab0',0,-.76,.35,.06,.4,.06,1.2);
 m(T.harvest,'c','#b59a58',0,-.8,.12,.45,.25,.45);m(T.feed,'c','#8a8780',0,-.8,.08,.3,.3,.3);
 m(T.clean,'c','#8a5a35',0,-.62,.55,.05,1.3,.05,1.5708);m(T.clean,'t','#6f7a80',0,-.7,1.22,.6,.6,.6,1.5708);m(T.clean,'c',see('#9bd0b0',.55),0,-.7,1.22,.55,.03,.55);
 for(let i=0;i<8;i++)m(dots,'s','#ffffff',0,0,0,.07,.07,.07);return{T,dots}}
const DOT={clean:'#6f8a4a',till:'#6a4528',plant:'#e8c23a',water:'#6ac8f0',harvest:'#8fd05a',feed:'#c89050'};
function pose(r,pivot,type,t){for(const k in r.T)r.T[k].visible=k===type;r.dots.visible=!!type;if(!type){pivot.rotation.x=0;return 0}
 const s=Math.sin(t*6),a={clean:-.95+s*.35,till:-1.2+s*.8,plant:-.6+s*.2,water:-.9+s*.08,harvest:-.7+s*.4,feed:-.8+s*.8}[type];pivot.rotation.x=a;
 r.dots.children.forEach((o,i)=>{const k=(t*1.4+i/8)%1;o.material=mt(DOT[type]);o.position.set(Math.sin(i*2.4)*.25*k,type==='till'?Math.sin(k*3.14)*.5:1-k,.6+k*(type==='feed'?2.2:.6))});
 return{clean:.3+s*.06,till:.25+s*.12,plant:.65,water:.18,harvest:.7,feed:.1}[type]}
let pa=null,prig=null,ppiv=null,pg0=null;
function playAct(type,tx,tz){if(tx!=null)pl.ang=Math.atan2(tx-pl.x,tz-pl.z);pa={type,t:0,x:pl.x,z:pl.z}}
function playerAnim(dt){if(!pa)return;if(pg0!==pl.g){pg0=pl.g;ppiv=grp(pl.g,0,1.45,0);prig=rig(ppiv,pl.g);keep(pl.g)}
 pa.t+=dt;const end=pa.t>2.4||Math.hypot(pl.x-pa.x,pl.z-pa.z)>.4||!P3.onFoot(),lean=pose(prig,ppiv,end?null:pa.type,pa.t),u=pl.g.userData;
 if(end){pl.g.rotation.order='XYZ';pl.g.rotation.set(0,pl.ang,0);pa=null;return}
 pl.g.rotation.order='YXZ';pl.g.rotation.set(lean,pl.ang,0);u.sL.rotation.x=u.sR.rotation.x=ppiv.rotation.x}
const keep=o=>o.traverse(c=>c.userData.keep=true);
// petani & robot: berjalan ke petak, lalu bekerja
const bot=new THREE.Group();S.add(bot);bot.arms=grp(bot,0,1.3,0);m(bot,'b','#e6e2d2',0,1,0,.6,.7,.45);m(bot,'b','#3aa4c4',0,1.1,.23,.36,.2,.02);m(bot,'s','#d8d8d0',0,1.6,0,.45,.4,.4);m(bot,'b','#2f6b47',0,1.62,.19,.32,.1,.04);m(bot,'c','#8a8780',0,1.9,0,.03,.25,.03);m(bot,'s','#e8c23a',0,2.04,0,.1,.1,.1);
for(const s of[-.36,.36]){m(bot.arms,'c','#b0b0a8',s,-.3,0,.12,.65,.12);m(bot.arms,'s','#3f6a4a',s,-.65,0,.16,.16,.16);m(bot,'b','#5a5650',s*.7,.3,0,.24,.6,.5)}
const need=p=>!p.o?null:p.c&&p.g>=1?'harvest':!p.c&&!p.till?'till':!p.c?(Object.keys(CROP).some(k=>have('seed_'+k))?'plant':null):p.w<60?'water':null;
const workers=[['tani',man],['robot',bot]].map(([key,g],n)=>({key,g,n,i:n,t:0,type:null,r:rig(g.arms,g)}));
function actors(dt,now){for(const w of workers){const g=w.g;g.visible=!!F.staff[w.key];if(!g.visible)continue;
  if(!need(F.plots[w.i])){w.type=null;for(let k=w.n;k<N;k+=workers.length)if(need(F.plots[k])){w.i=k;break}}
  const[tx,tz0]=pos(w.i),tz=tz0-.7,dx=tx-g.position.x,dz=tz-g.position.z,d=Math.hypot(dx,dz);let type=null;
  if(d>40)g.position.set(tx,Y(tx,tz),tz);else if(d>.1){const s=Math.min(d,dt*2.5);g.position.x+=dx/d*s;g.position.z+=dz/d*s;g.position.y=Y(g.position.x,g.position.z)+Math.abs(Math.sin(now*8))*.06;g.rotation.y=Math.atan2(dx,dz);w.t=0}
  else{type=need(F.plots[w.i]);g.rotation.y=0;if(type){w.t+=dt;if(w.t>2.4){w.t=0;tend(F.plots[w.i],true);paint()}}}
  g.rotation.order='YXZ';g.rotation.x=pose(w.r,g.arms,type,now)}
 if(fisher.visible){const t=F.pond.n?'feed':null;fisher.rotation.order='YXZ';fisher.rotation.x=pose(fr,fisher.arms,t,now)}}
const fr=rig(fisher.arms,fisher);
[G,tr,man,fisher,drone,bot].forEach(keep);
paint();[G,tr,man,fisher,drone,bot].forEach(keep);
})();
