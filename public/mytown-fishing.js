/* MyTown — joran, 100 ikan, akuarium. Konsol: MT_IKAN.toko() · MT_IKAN.akuarium() */
(function(){'use strict';
var T=THREE,R=['Basic','Medium','Rare','Super Rare','Ultra Rare'],RC=['#cfd8dc','#66d97a','#4fb3ff','#c77dff','#ffc53d'],VAL=[9000,35000,140000,600000,2500000];
/* Nama:bentuk:warna — a biasa, t pipih tinggi, e belut, k lele, p pike, b buntal, m hias, h hiu */
var L=[
"Nila:t:8a9a8e,Mujair:t:6f7a63,Lele Lokal:k:4a4038,Mas Merah:a:d9582b,Tawes:a:b9c4c9,Nilem:a:6b6f5a,Wader:a:c2c7b4,Sepat:t:9a8f6a,Betok:a:6e7a3e,Gabus:p:4e4a32,Patin:k:8d99a6,Bawal:t:737a80,Gurame:t:9b8b7a,Belut:e:6a5126,Sidat:e:3f4a3a,Baung:k:7a6a45,Hampala:a:c9b36a,Keting:k:a8a29a,Tambakan:t:d9b7a8,Seluang:a:d8d2a0,Bandeng:a:c8d6dc,Belanak:a:93a4ab,Kembung:a:5f8f9a,Selar:a:b8c9b0,Tembang:a:9fc0c8,Teri:a:d5dde0,Layang:a:5b7fa6,Petek:t:cfd3cc,Kerong:a:b0aa92,Sumpit:a:d0d0b8,Cere:a:a9b58c,Julung:p:8fb0a0,Lundu:k:8b7b5a,Berot:e:8a7448,Tilan:e:5d5138,Bogo:p:6d5a3a,Paray:a:b7b9a0,Brek:t:b5bcc0,Lukas:a:9c9a7a,Uceng:e:b89c68",
"Koi Kohaku:a:f1e6dc,Koki Ranchu:m:ee7b30,Cupang:m:2e5bd1,Guppy:m:38b6c4,Louhan:t:e0526a,Oscar:t:5a3b2a,Discus:t:e08a2e,Manfish:t:d6d9dd,Toman:p:2f5a52,Belida:p:9aa3a8,Jambal:k:7f8b92,Kakap Merah:a:d2493f,Kerapu:a:8a5a3c,Baronang:t:7a8a3a,Tongkol:a:3e5c7e,Kuwe:t:aebfc4,Barakuda:p:8b9aa0,Buntal Air Tawar:b:9db13a,Botia:a:ee8a22,Black Ghost:e:1c1c24,Zebra Danio:a:7f97c9,Neon Tetra:a:1fb5e8,Molly:m:222228,Platy:a:f0651f,Komet:m:f28c28,Sapu-sapu:k:3b342c,Kakatua:t:ef5b3a,Kerapu Lumpur:a:6e6a4a",
"Arwana Silver:p:c9d4da,Koi Showa:a:c8382a,Aligator Gar:p:6d6a48,Tapah:k:565a63,Kerapu Macan:a:b08a55,Tuna Sirip Kuning:a:2f4f7f,Tenggiri:p:6f8fa8,Mahi-mahi:t:3fbf7a,Giant Trevally:t:5a6670,Lionfish:m:b5432f,Ikan Badut:a:f47b20,Blue Tang:t:1f5fd6,Buntal Duri:b:d8b84a,Moray:e:6b7a2a,Peacock Bass:a:c8a31e,Redtail Catfish:k:33333a,Salmon:a:e08070,Cobia:p:4a3f35",
"Arwana Super Red:p:d32f1e,Marlin:p:23508f,Napoleon:t:1f9e8f,Hiu Sirip Hitam:h:8c939a,Arapaima:p:7a4a46,Mandarin:m:1e6fd0,Sturgeon:p:5d6470,Koi Tancho:a:f7f2ee,Hiu Martil:h:6f7d88,Barramundi Emas:a:e3b23c",
"Coelacanth:t:2b3f6b,Arwana Golden:p:f2b705,Hiu Putih:h:9aa6ae,Naga Laut Purba:e:7b2ff7"];
var SH={a:.34,t:.62,e:.13,k:.25,p:.22,b:.72,m:.45,h:.27},F=[];
L.forEach(function(g,r){g.split(',').forEach(function(s,i){var p=s.split(':'),id='ik_'+r+'_'+i,min=[8,18,30,55,110][r]+i%7*3;
 var d={name:p[0],icon:'🐟',type:'fish',rarity:R[r],tier:r,shape:p[1],min:min,max:Math.round(min*1.8),value:VAL[r]+i*Math.round(VAL[r]/30),color:'#'+p[2]};inventoryCatalog[id]=d;F.push(id)})});

var RODS=[{n:'Joran Bambu',p:0,luck:0,c:'#a8894a'},{n:'Joran Fiber',p:750000,luck:.25,c:'#2b6cb0'},{n:'Joran Karbon',p:3500000,luck:.7,c:'#1b1d22'},{n:'Joran Emas Legenda',p:15000000,luck:1.6,c:'#d9a520'}];
var S0={own:[0],rod:0,tank:[]};try{Object.assign(S0,JSON.parse(localStorage.getItem('mtFishing'))||{})}catch(e){}
function save(){try{localStorage.setItem('mtFishing',JSON.stringify(S0))}catch(e){}}
function rp(n){return'Rp '+Math.round(n).toLocaleString('id-ID')}
function hud(){save();try{renderInventory();sendNow()}catch(e){}}

/* tangkapan */
window.catchFish=function(){var w=[60,27,9,3.2,.8].map(function(v,i){return v*(1+RODS[S0.rod].luck*i)}),x=Math.random()*w.reduce(function(a,b){return a+b}),r=0;while(x>w[r])x-=w[r++];
 var pool=F.filter(function(i){return inventoryCatalog[i].tier===r}),id=pool[Math.random()*pool.length|0],d=inventoryCatalog[id],size=Math.round(d.min+Math.random()*(d.max-d.min)),price=Math.round(d.value*(.75+.5*size/((d.min+d.max)/2)));
 giveInventoryItem(id,1,{size:size,price:price});showCaughtFish(d,size);stopFishing();toast('🎣 ['+d.rarity+'] '+d.name+' · '+size+' cm · '+rp(price));beep(760,.12);sendNow()};

/* pelukis ikan: satu gambar per spesies untuk model 3D & akuarium (kepala di +x, panjang 1) */
var PAT={v:'Nila,Mujair,Sepat,Betok,Louhan,Oscar,Manfish,Peacock Bass,Baronang,Zebra Danio,Botia,Lionfish,Tenggiri,Giant Trevally,Barakuda',h:'Neon Tetra,Seluang,Belanak,Selar,Julung,Tuna Sirip Kuning,Kuwe',s:'Gurame,Gabus,Toman,Belida,Buntal Air Tawar,Kerapu,Kerapu Macan,Kerapu Lumpur,Aligator Gar,Louhan,Guppy,Discus,Sturgeon,Mahi-mahi,Baung,Buntal Duri,Moray,Mandarin',m:'Sapu-sapu,Arapaima,Tapah,Tilan,Mandarin,Discus,Coelacanth,Naga Laut Purba',c:'Ikan Badut',o:'Oscar,Peacock Bass,Toman,Bogo'};
var KOI={'Koi Kohaku':['#d8341f'],'Koi Showa':['#141414','#f4eee2'],'Koi Tancho':[],'Komet':['#fff1dc'],'Koki Ranchu':['#fbe3c0']};
function prof(d,x){var H=SH[d.shape]||.34,u=(x+.38)/.88;if(u<0||u>1)return 0;
 if(d.shape==='e')return H/2*Math.min(1,u*2.5+.15)*Math.sqrt(Math.max(0,1-Math.pow(u,8)));
 var p=d.shape==='p'?.75:.62,b=Math.pow(Math.sin(Math.PI*Math.pow(u,d.shape==='b'?1:.85)),p);return H/2*Math.max(b,u<.4?.22*(1-u):0)}
var CV={};
function art(id){if(CV[id])return CV[id];var d=inventoryCatalog[id],c=document.createElement('canvas');c.width=c.height=512;var x=c.getContext('2d'),H=SH[d.shape]||.34,Y=H/2,n=id.length*97+d.name.length*31+d.name.charCodeAt(0)*7;
 function r(){n=(n*16807+11)%2147483647;return n/2147483647}
 x.translate(256,256);x.scale(426.67,426.67);
 function poly(a,col,al){x.globalAlpha=al||1;x.fillStyle=col;x.beginPath();x.moveTo(a[0],a[1]);for(var i=2;i<a.length;i+=4)x.quadraticCurveTo(a[i],a[i+1],a[i+2],a[i+3]);x.fill();x.globalAlpha=1}
 function rays(px,py,a){x.strokeStyle='rgba(0,0,0,.3)';x.lineWidth=.003;for(var i=2;i<a.length;i+=2){x.beginPath();x.moveTo(px,py);x.lineTo(a[i],a[i+1]);x.stroke()}}
 var F1=d.color,t=d.shape==='m'?.22:.14,ty=d.shape==='e'?.06:Math.min(.2,Math.max(.11,Y*.9)),tail=[-.36,0,-.42,-ty*.5,-.38-t,-ty,-.34-t*.5,0,-.38-t,ty,-.42,ty*.5,-.36,0];
 poly(tail,F1,.85);rays(-.34,0,[0,0,-.38-t,-ty,-.36-t*.8,-ty*.5,-.34-t*.6,0,-.36-t*.8,ty*.5,-.38-t,ty]);
 var dh=d.shape==='h'?.2:d.name==='Marlin'?.17:d.shape==='e'?.035:.09;
 var back=d.shape==='h'?[-.05,-Y*.85,0,-Y-dh*.6,-.02,-Y-dh,.14,-Y-dh*.3,.16,-Y*.85]:[-.22,-Y*.7,-.18,-Y-dh*1.3,-.02,-Y-dh,.14,-Y-dh*.6,.18,-Y*.8];
 poly(back,F1,.85);rays(-.04,-Y*.7,[0,0,-.18,-Y-dh,-.1,-Y-dh,-.02,-Y-dh*.9,.07,-Y-dh*.7]);
 poly([-.24,Y*.6,-.24,Y+.08,-.14,Y+.07,-.08,Y+.02,-.04,Y*.7],F1,.8);poly([.08,Y*.7,.06,Y+.09,0,Y+.11,.14,Y+.03,.17,Y*.6],F1,.8);
 if(d.name==='Lionfish')for(var i=0;i<14;i++){var a=-2.8+i*.4;x.strokeStyle=i%2?'#f3ddd0':F1;x.lineWidth=.008;x.beginPath();x.moveTo(.05,0);x.lineTo(.05+Math.cos(a)*.36,Math.sin(a)*.36);x.stroke()}
 if(d.name==='Marlin')poly([.46,-.02,.55,-.015,.6,-.005,.55,.005,.46,.012],'#1c2c40');
 /* badan */
 x.save();x.beginPath();for(i=0;i<=60;i++){var px=-.38+i/60*.88;x.lineTo(px,-prof(d,px))}for(i=60;i>=0;i--){px=-.38+i/60*.88;x.lineTo(px,prof(d,px)*1.04)}x.closePath();x.clip();
 var g=x.createLinearGradient(0,-Y,0,Y),light=/Koi|Arwana|Bandeng|Manfish|Neon|Teri/.test(d.name);g.addColorStop(0,light?F1:'#13242b');g.addColorStop(.38,F1);g.addColorStop(.66,F1);g.addColorStop(1,'#f3efe2');x.fillStyle=g;x.fillRect(-.6,-.6,1.2,1.2);
 function has(k){return (','+PAT[k]+',').indexOf(','+d.name+',')>=0}
 function blob(px,py,w,h,col){x.fillStyle=col;x.beginPath();x.ellipse(px,py,w,h,r()*3,0,7);x.fill()}
 if(has('v'))for(i=0;i<7;i++){x.fillStyle=d.name==='Lionfish'?'rgba(250,235,220,.8)':'rgba(10,12,10,.45)';x.fillRect(-.3+i*.085,-Y,.028+r()*.015,H*(.7+r()*.3))}
 if(has('h')){x.fillStyle=d.name==='Neon Tetra'?'#4ef3ff':d.name==='Tuna Sirip Kuning'?'#f5c518':'rgba(20,35,45,.55)';x.fillRect(-.38,-H*.08,.8,H*.11);if(d.name==='Neon Tetra'){x.fillStyle='#e8262f';x.fillRect(-.38,H*.05,.45,H*.22)}}
 if(has('s'))for(i=0;i<90;i++)blob(-.36+r()*.7,(r()-.5)*H,.006+r()*.012,.006+r()*.012,i%3?'rgba(15,12,8,.55)':'rgba(255,240,190,.55)');
 if(has('m'))for(i=0;i<45;i++)blob(-.36+r()*.75,(r()-.5)*H,.012+r()*.03,.005+r()*.012,'rgba(0,0,0,.3)');
 var k=KOI[d.name];if(k)for(i=0;i<k.length*5;i++)blob(-.3+r()*.65,(r()-.75)*H*.7,.03+r()*.06,.02+r()*H*.2,k[i%k.length]);
 if(d.name==='Koi Tancho')blob(.36,-Y*.55,.05,.04,'#d8241c');
 if(has('c'))[.27,.02,-.27].forEach(function(px){x.fillStyle='#111';x.fillRect(px-.045,-.3,.09,.6);x.fillStyle='#fff';x.fillRect(px-.03,-.3,.06,.6)});
 if(has('o')){blob(-.3,-Y*.15,.035,.035,'#f0b429');blob(-.3,-Y*.15,.022,.022,'#0a0a0a')}
 if(!/e|k|h|b/.test(d.shape)){var sc=/Arwana|Arapaima|Gar/.test(d.name)?.05:.026;x.lineWidth=.003;for(px=-.36;px<.24;px+=sc*.8)for(var py=-Y,j=0;py<Y;py+=sc,j++){x.strokeStyle='rgba(0,0,0,.25)';x.beginPath();x.arc(px+(j%2)*sc*.4,py,sc*.55,-1.2,1.2);x.stroke();x.strokeStyle='rgba(255,255,255,.22)';x.beginPath();x.arc(px+(j%2)*sc*.4+.004,py,sc*.55,-1,1);x.stroke()}}
 g=x.createRadialGradient(.08,-Y*.4,0,.08,-Y*.4,.4);g.addColorStop(0,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(-.6,-.6,1.2,1.2);
 x.strokeStyle='rgba(0,0,0,.4)';x.lineWidth=.007;x.beginPath();x.arc(.36,0,H*.36,2.1,4.2);x.stroke();
 x.beginPath();x.moveTo(.51,H*.02);x.quadraticCurveTo(.46,H*.1,.41,H*(d.shape==='p'||d.shape==='h'?.12:.08));x.stroke();
 x.lineWidth=.002;x.beginPath();x.moveTo(-.37,0);x.quadraticCurveTo(0,-H*.12,.26,-H*.08);x.stroke();x.restore();
 poly([.22,H*.08,.14,H*.02,.07,H*.22,.15,H*.24,.22,H*.14],F1,.9);rays(.22,H*.1,[0,0,.08,H*.2,.12,H*.23,.16,H*.22]);
 var ex=.39,ey=-prof(d,.39)*.45,er=Math.max(.014,H*.075);if(d.name==='Hiu Martil'){x.fillStyle=F1;x.fillRect(.42,-.17,.07,.34);ex=.455;ey=-.155}
 [[er,'#e9d27a'],[er*.62,'#07090b']].forEach(function(q){x.fillStyle=q[1];x.beginPath();x.arc(ex,ey,q[0],0,7);x.fill()});x.fillStyle='#fff';x.beginPath();x.arc(ex+er*.22,ey-er*.25,er*.2,0,7);x.fill();
 if(d.shape==='k'){x.strokeStyle='#2a241e';x.lineWidth=.006;[[.62,-.06],[.6,.14],[.5,.19],[.43,.17]].forEach(function(q){x.beginPath();x.moveTo(.47,.01);x.quadraticCurveTo(q[0],0,q[0]-.03,q[1]);x.stroke()})}
 if(/Buntal Duri/.test(d.name))for(i=0;i<50;i++){px=-.3+r()*.68;py=(r()-.5)*prof(d,px)*2;x.strokeStyle='#5a4a1a';x.lineWidth=.005;x.beginPath();x.moveTo(px,py);x.lineTo(px-.02,py-.035);x.stroke()}
 x.globalCompositeOperation='source-atop';
 g=x.createLinearGradient(0,-Y,0,Y);g.addColorStop(0,'rgba(0,10,20,.25)');g.addColorStop(.28,'rgba(255,255,255,.28)');g.addColorStop(.45,'rgba(120,230,255,.08)');g.addColorStop(.62,'rgba(255,160,220,.08)');g.addColorStop(1,'rgba(0,15,30,.35)');x.fillStyle=g;x.fillRect(-.6,-Y,1.2,H);
 for(i=0;i<500;i++){x.fillStyle=i%2?'rgba(255,255,255,.14)':'rgba(0,0,0,.14)';x.fillRect(-.45+r()*.95,(r()-.5)*H,.004,.003)}
 return CV[id]=c}

var TX={};
window.createFishModel=function(d,size){var id=F.filter(function(i){return inventoryCatalog[i]===d})[0]||F[0];d=inventoryCatalog[id];
 var g=new T.Group(),tex=TX[id]||(TX[id]=new T.CanvasTexture(art(id))),mat=new T.MeshPhongMaterial({map:tex,side:T.DoubleSide,alphaTest:.3,shininess:80,specular:0x667788,emissive:0x222222,emissiveMap:tex});
 var N=26,M=16,p=[],uv=[],ix=[];for(var i=0;i<=N;i++){var x=-.38+i/N*.88,h=prof(d,x);for(var j=0;j<=M;j++){var a=j/M*6.2832,y=Math.sin(a)*h,z=Math.cos(a)*h*(d.shape==='t'?.28:d.shape==='b'?.9:.48);p.push(x,y,z);uv.push(.5+x*320/384,.5+y*320/384);if(i<N&&j<M){var q=i*(M+1)+j;ix.push(q,q+M+1,q+1,q+1,q+M+1,q+M+2)}}}
 var geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);geo.computeVertexNormals();
 g.add(new T.Mesh(geo,mat),new T.Mesh(new T.PlaneGeometry(1.2,1.2,28,1),mat));g.scale.setScalar(Math.max(.4,Math.min(1.5,size/90)));return g};

/* pamer hasil tangkapan: ikan digantung pada mulutnya di tangan kanan yang terulur ke samping */
var hold=null,hp=new T.Vector3(),draw0=R.render,holdT=0;
R.render=function(sc,cm){if(ui&&sc===S&&cm===C)return;return draw0.apply(this,arguments)}; // dunia 3D dijeda saat toko/akuarium terbuka
function drop(){clearTimeout(holdT);if(!hold)return;pl.g.remove(hold.m);hold.m.traverse(function(o){if(o.geometry)o.geometry.dispose()});pl.g.userData.sR.rotation.set(0,0,0);pl.g.userData.eR.rotation.set(0,0,0);hold=null}
function side(){return Math.sign(pl.g.userData.sR.position.x)||1}
window.showCaughtFish=function(d,size){drop();pasang();var m=createFishModel(d,size);m.rotation.z=Math.PI/2;
 m.position.set(side()*.65,Math.max(.6,1.35-.5*m.scale.x),.25); // langsung di samping badan, tidak pernah di kaki
 pl.g.add(m);hold={m:m};holdT=setTimeout(drop,3500)};
var hook=null;
function pasang(){if(hook&&S.onBeforeRender===hook)return;var before=S.onBeforeRender;
S.onBeforeRender=hook=function(rn,sc,cm){if(before)before.apply(this,arguments);if(!hold||cm!==C)return;if(pl.car||pl.fishing){drop();return}
 var u=pl.g.userData;u.sR.rotation.set(-1,0,side()*.85);u.eR.rotation.set(-.9,0,0);pl.g.updateMatrixWorld(true);
 pl.g.worldToLocal(u.eR.localToWorld(hp.set(0,-.29,0)));hold.m.position.set(hp.x,Math.max(.5*hold.m.scale.x+.05,hp.y-.5*hold.m.scale.x),hp.z);hold.m.updateMatrixWorld(true)}}

/* joran & pegangan dua tangan */
var oUpd=window.updateFishing,oStop=window.stopFishing,keep=null;
function rodModel(n){var g=new T.Group(),R0=RODS[n],gold=n===3;
 function m(c,me,ro){return new T.MeshStandardMaterial({color:c,metalness:me,roughness:ro})}
 var blank=m(R0.c,[0,.2,.5,.8][n],[.6,.35,.25,.22][n]),metal=m(gold?'#ffd45a':'#c9d2dc',.85,.25),cork=m(n===2?'#2a2a2e':'#b98a55',0,.95),dark=m('#17181b',.4,.4);
 function add(geo,mt,x,y,z,rx,ry){var o=new T.Mesh(geo,mt);o.position.set(x,y,z);o.rotation.set(rx||0,ry||0,0);g.add(o);return o}
 function cyl(r1,r2,z0,z1,mt){add(new T.CylinderGeometry(r2,r1,z1-z0,12),mt,0,0,(z0+z1)/2,Math.PI/2)}
 cyl(.032,.007,.18,2.05,blank);cyl(.045,.045,-.24,.02,cork);cyl(.034,.034,.02,.14,dark);cyl(.045,.04,.14,.3,cork);cyl(.052,.052,-.28,-.24,metal);
 [-.2,0,.15,.29].forEach(function(z){cyl(.048,.048,z,z+.014,metal)});
 if(n===0)for(var z=.45;z<1.9;z+=.28)cyl(.036-z*.013,.036-z*.013,z,z+.025,m('#6b4f22',0,.8));
 [.55,.9,1.22,1.52,1.8,2.04].forEach(function(z,i){var r=.045-i*.005;add(new T.TorusGeometry(r,.005,6,16),metal,0,-.025-r*.6,z);cyl(.035-z*.012,.035-z*.012,z-.02,z+.02,dark)});
 cyl(.012,.012,.07,.09,metal);add(new T.BoxGeometry(.018,.09,.03),metal,0,-.065,.08);
 add(new T.CylinderGeometry(.075,.075,.085,20),metal,0,-.15,.08,0,0).rotation.z=Math.PI/2;
 add(new T.CylinderGeometry(.05,.05,.095,16),blank,0,-.15,.08).rotation.z=Math.PI/2;
 add(new T.BoxGeometry(.012,.11,.016),dark,.062,-.19,.08);add(new T.SphereGeometry(.022,10,8),cork,.07,-.245,.08);
 return g}
window.createFishingRod=function(){var r=rodModel(S0.rod);r.rotation.x=-.72;pl.g.add(r);return r};
window.setFishingPose=function(){var u=pl.g.userData;if(!keep)keep=u.sL.rotation.clone();u.sR.rotation.set(-.55,0,.14);u.eR.rotation.x=-1.05;u.hL.rotation.x=u.hR.rotation.x=u.kL.rotation.x=u.kR.rotation.x=0;u.body.position.y=0;u.body.rotation.x=.06};
var v=new T.Vector3(),a=new T.Vector3();
window.updateFishing=function(dt){oUpd(dt);var f=pl.fishing;if(!f)return;var u=pl.g.userData,rod=f.rod;
 rod.position.add(a.set(0,0,-.14).applyQuaternion(rod.quaternion));rod.updateMatrixWorld(true);
 var tip=rod.localToWorld(v.set(0,0,2.05));fishLinePositions[0]=tip.x;fishLinePositions[1]=tip.y;fishLinePositions[2]=tip.z;
 // tangan kiri memegang pangkal joran (IK dua ruas)
 var t=u.sL.parent.worldToLocal(rod.localToWorld(v.set(0,0,-.14))).sub(u.sL.position),l1=u.eL.position.length(),l2=.29,d=Math.max(.08,Math.min(l1+l2-.001,t.length()));
 var bend=Math.PI-Math.acos(Math.max(-1,Math.min(1,(l1*l1+l2*l2-d*d)/(2*l1*l2))));u.eL.rotation.set(-bend,0,0);
 a.set(0,-l2,0).applyEuler(u.eL.rotation).add(u.eL.position).normalize();u.sL.quaternion.setFromUnitVectors(a,t.normalize())};
window.stopFishing=function(){var was=pl.fishing;oStop();if(was&&keep)pl.g.userData.sL.rotation.copy(keep)};

/* UI */
var ui=null,raf=0;
function el(tag,css,txt,par){var e=document.createElement(tag);e.style.cssText=css||'';if(txt)e.textContent=txt;if(par)par.appendChild(e);return e}
var BTN='margin:4px;padding:9px 14px;border:0;border-radius:8px;background:#fff;color:#08324f;font-weight:700;cursor:pointer';
function btn(t,fn,par){var b=el('button',BTN,t,par);b.onclick=fn;return b}
var kill=null;
function close(){cancelAnimationFrame(raf);if(kill){kill();kill=null}if(ui){ui.remove();ui=null;shopOpen=false}}
function screen(){close();shopOpen=true;clearKeys();if(document.exitPointerLock)document.exitPointerLock();ui=el('div','position:fixed;inset:0;z-index:99999;background:#06385c;color:#fff;font-family:sans-serif;overflow:auto',0,document.body);return ui}
function toko(){var s=screen();s.style.background='linear-gradient(#2b1a10,#160d08)';
 el('h2','margin:16px;text-align:center;color:#f3d9a4','🎣 Toko pancing',s);
 var wrap=el('div','display:flex;flex-wrap:wrap;gap:14px;justify-content:center;padding:0 12px',0,s),views=[];
 var gl=new T.WebGLRenderer({antialias:true,alpha:true});gl.setSize(480,300,false);
 var sc=new T.Scene(),cam=new T.PerspectiveCamera(32,1.6,.1,20),sun=new T.DirectionalLight(0xfff0d8,1.5);sun.position.set(2,3,2);sc.add(new T.HemisphereLight(0xffffff,0x553a22,1.1),sun);cam.position.set(3.3,.3,0);cam.lookAt(0,-.05,0);
 RODS.forEach(function(r,i){var has=S0.own.indexOf(i)>=0,card=el('div','width:340px;max-width:94vw;background:linear-gradient(#6b4527,#3d2616);border:2px solid '+(S0.rod===i?'#ffd45a':'#8a623c')+';border-radius:12px;padding:10px;text-align:center;box-shadow:0 8px 18px #0008',0,wrap);
  var cv=el('canvas','width:100%;background:radial-gradient(#f3e2c0,#9a7a52);border-radius:8px',0,card);cv.width=480;cv.height=300;
  el('div','margin:8px;font-weight:700',r.n,card);el('div','font-size:13px;color:#f3d9a4','Bonus ikan langka +'+r.luck*100+'%',card);
  btn(S0.rod===i?'✔ Dipakai':has?'Pakai':'Beli '+rp(r.p),function(){if(!has){if(money<r.p)return toast('Uang tidak cukup');money-=r.p;S0.own.push(i);if(!inventoryCount('fishing_rod'))giveInventoryItem('fishing_rod')}S0.rod=i;hud();toko()},card);
  var h=new T.Group(),m=rodModel(i);m.position.z=-.9;h.add(m);views.push({c:cv.getContext('2d'),h:h})});
 var bar=el('div','text-align:center;margin:14px',0,s);btn('🐠 Lihat akuarium',tank,bar);btn('Tutup',close,bar);
 var on=true,lr=0;kill=function(){on=false;gl.dispose();gl.forceContextLoss()};
 (function spin(now){if(!on)return;if(now-lr<50){raf=requestAnimationFrame(spin);return}lr=now;views.forEach(function(v,i){v.h.rotation.set(-.42,Math.sin(now/1400+i)*.5,0);sc.add(v.h);gl.render(sc,cam);v.c.clearRect(0,0,480,300);v.c.drawImage(gl.domElement,0,0);sc.remove(v.h)});raf=requestAnimationFrame(spin)})(performance.now())}

function tank(){var s=screen(),cv=el('canvas','position:absolute;inset:0;width:100%;height:100%',0,s),x=cv.getContext('2d'),W=cv.width=innerWidth,H=cv.height=innerHeight,bar=el('div','position:relative;padding:8px',0,s),list=el('div','position:relative;padding:8px;max-height:55%;overflow:auto',0,s),food=[],sel=null;
 var sw=S0.tank.map(spawn);
 function spawn(f){return{f:f,x:Math.random()*W,y:120+Math.random()*(H-220),vx:(Math.random()<.5?-1:1)*(.5+Math.random()),vy:0}}
 btn('➕ Masukkan ikan',function(){list.textContent='';var n=0;inventory.forEach(function(it){var d=inventoryCatalog[it.id];if(!d||d.type!=='fish')return;n++;btn(d.name+' · '+it.size+' cm · '+d.rarity,function(){if(S0.tank.length>=20)return toast('Akuarium penuh (20 ekor)');var i=inventory.indexOf(it);if(i<0)return;inventory.splice(i,1);var f={id:it.id,size:it.size,price:it.price,fed:0};S0.tank.push(f);sw.push(spawn(f));this.remove();hud()},list)});if(!n)el('p','','Belum ada ikan di inventaris.',list)},bar);
 btn('🍤 Beri makan',function(){for(var i=0;i<14;i++)food.push({x:W*.2+Math.random()*W*.6,y:70+Math.random()*30})},bar);
 btn('Tutup',close,bar);
 cv.onclick=function(e){var hit=sw.filter(function(o){return Math.hypot(o.x-e.clientX,o.y-e.clientY)<90})[0];if(!hit)return;list.textContent='';var d=inventoryCatalog[hit.f.id];el('b','margin:6px',d.name+' · '+d.rarity+' · '+hit.f.size+' cm',list);
  btn('💵 Jual '+rp(hit.f.price),function(){var i=S0.tank.indexOf(hit.f);if(i<0)return;S0.tank.splice(i,1);sw.splice(sw.indexOf(hit),1);money+=hit.f.price;list.textContent='';hud()},list)};
 var gl=new T.WebGLRenderer({antialias:true,alpha:true});gl.setPixelRatio(Math.min(1.5,devicePixelRatio||1));gl.setSize(W,H);gl.domElement.style.cssText='position:absolute;inset:0;pointer-events:none';s.insertBefore(gl.domElement,bar);
 var sc3=new T.Scene(),dist=H/2/Math.tan(Math.PI/12),cam=new T.PerspectiveCamera(30,W/H,10,dist*3),sun=new T.DirectionalLight(0xfff4dc,.75),rim=new T.DirectionalLight(0x5fd0ff,.55);cam.position.z=dist;sun.position.set(.3,1,.7);rim.position.set(-.8,-.2,-.5);sc3.add(new T.HemisphereLight(0xcff2ff,0x123a52,.75),sun,rim);
 kill=function(){sc3.children.slice().forEach(free3);gl.dispose();gl.forceContextLoss()};
 function free3(m){if(!m.userData.o)return;m.traverse(function(c){if(c.geometry)c.geometry.dispose()});sc3.remove(m)}
 /* model 3D: badan bervolume, sirip dada, mata menonjol */
 function build3(o){var d=inventoryCatalog[o.f.id],g=createFishModel(d,o.f.size),H0=SH[d.shape],th=d.shape==='t'?.34:d.shape==='b'?.95:.62,body=g.children[0],pa=body.geometry.attributes.position,i;
  for(i=0;i<pa.count;i++)pa.setZ(i,pa.getZ(i)*th/(d.shape==='t'?.28:d.shape==='b'?.9:.48));body.geometry.computeVertexNormals();
  g.children.forEach(function(c){c.userData.base=Float32Array.from(c.geometry.attributes.position.array)});
  var fm=new T.MeshPhongMaterial({color:d.color,side:T.DoubleSide,transparent:true,opacity:.75,depthWrite:false}),sh=new T.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(-.06,.03,-.15,-.02);sh.quadraticCurveTo(-.12,-.09,-.02,-.04);
  var ex=d.name==='Hiu Martil'?.455:.39,ey=prof(d,.39)*.45,hz=prof(d,ex)*th*.9;g.userData.fins=[];
  [-1,1].forEach(function(z){var f=new T.Mesh(new T.ShapeGeometry(sh),fm);f.position.set(.2,-H0*.12,z*prof(d,.2)*th*.95);f.userData.side=z;g.add(f);g.userData.fins.push(f);
   var r=Math.max(.014,H0*.07),e=new T.Mesh(new T.SphereGeometry(r,12,10),new T.MeshPhongMaterial({color:0xe9d27a,shininess:120}));e.position.set(ex,ey,z*hz);g.add(e);
   var p=new T.Mesh(new T.SphereGeometry(r*.62,10,8),new T.MeshPhongMaterial({color:0x050608,shininess:160,specular:0xffffff}));p.position.set(ex+r*.1,ey,z*(hz+r*.55));g.add(p)});
  g.userData.o=o;g.userData.ry=o.vx<0?Math.PI:0;o.z=Math.random()*160-80;o.m=g;sc3.add(g)}
 function draw(o,now){var d=inventoryCatalog[o.f.id],l=Math.min(360,130+o.f.size*1.5);if(!o.m)build3(o);var g=o.m,u=g.userData,eel=d.shape==='e';
  var t=now/(eel?110:150)+o.f.size;
  g.children.forEach(function(c){var b=c.userData.base;if(!b)return;var pa=c.geometry.attributes.position;for(var i=0;i<pa.count;i++){var px=b[i*3],k=Math.max(0,.4-px);pa.setZ(i,b[i*3+2]+Math.sin(t+px*(eel?9:5))*k*k*(eel?.2:.14))}pa.needsUpdate=true});
  u.fins.forEach(function(f){f.rotation.y=f.userData.side*-(.55+Math.sin(now/170+o.f.size)*.3)});
  u.ry+=((o.vx<0?Math.PI:0)-u.ry)*.07;g.scale.setScalar(l);g.position.set(o.x-W/2,H/2-o.y,o.z);
  g.rotation.set(0,u.ry+Math.sin(now/1700+o.f.size)*.28,Math.max(-.22,Math.min(.22,-o.vy*.2)),'YXZ');
  x.fillStyle=RC[d.tier];x.font='12px sans-serif';x.textAlign='center';x.fillText(d.name,o.x,o.y+l*SH[d.shape]/2+24)}
 var bg=document.createElement('canvas');bg.width=W;bg.height=H;(function(c){var sd=7;function r(){sd=(sd*16807)%2147483647;return sd/2147483647}
  function dot(px,py,rx,ry,col){c.fillStyle=col;c.beginPath();c.ellipse(px,py,rx,ry,0,0,7);c.fill()}
  var g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#3db2d8');g.addColorStop(.5,'#146a94');g.addColorStop(1,'#04263d');c.fillStyle=g;c.fillRect(0,0,W,H);
  for(var i=0;i<14;i++)dot(r()*W,H-60,60+r()*110,40+r()*110,'rgba(4,40,58,.3)');
  g=c.createLinearGradient(0,H-90,0,H);g.addColorStop(0,'#cbb07c');g.addColorStop(1,'#6e5636');c.fillStyle=g;c.beginPath();c.moveTo(0,H);for(i=0;i<=W+80;i+=80)c.lineTo(i,H-60-r()*24);c.lineTo(W,H);c.fill();
  for(i=0;i<1800;i++)dot(r()*W,H-r()*56,1+r()*3,1+r()*2,['#e6d3a3','#8d744e','#b59a6a','#5f6a6e'][i%4]);
  function rock(px,py,s){for(var k=0;k<9;k++){var X=px+(r()-.5)*s*1.6,Y=py-r()*s*.6,R1=s*(.3+r()*.35),q=c.createRadialGradient(X-R1*.3,Y-R1*.4,2,X,Y,R1);q.addColorStop(0,'#8b959a');q.addColorStop(1,'#2e373d');dot(X,Y,R1,R1*.75,q);for(var m=0;m<12;m++)dot(X+(r()-.5)*R1,Y-r()*R1*.6,3,2,'rgba(90,150,60,.5)')}}
  function branch(px,py,len,a,w,col,dp){var X=px+Math.cos(a)*len,Y=py+Math.sin(a)*len;c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(px,py);c.lineTo(X,Y);c.stroke();if(dp){branch(X,Y,len*.76,a-.35-r()*.3,w*.68,col,dp-1);branch(X,Y,len*.76,a+.35+r()*.3,w*.68,col,dp-1)}else dot(X,Y,w,w,'#ffe3d6')}
  rock(W*.12,H-45,80);rock(W*.86,H-45,95);rock(W*.5,H-35,45);
  branch(W*.08,H-70,55,-1.6,13,'#e0484f',4);branch(W*.91,H-85,62,-1.5,14,'#ff8a3d',4);branch(W*.33,H-45,32,-1.55,8,'#e065a8',4);
  for(i=-14;i<=14;i++){branch(W*.73+i*3,H-55,48+r()*18,-1.57+i*.075,2.5,'#8e4fc0',1)}
  var bx=W*.2,by=H-55;g=c.createRadialGradient(bx-15,by-25,4,bx,by,52);g.addColorStop(0,'#d9c95e');g.addColorStop(1,'#5f6b24');dot(bx,by,52,36,g);c.strokeStyle='#4a531c';c.lineWidth=2;for(i=0;i<60;i++){var X=bx+(r()-.5)*80,Y=by+(r()-.5)*48;c.beginPath();c.moveTo(X,Y);c.quadraticCurveTo(X+8,Y-8,X+14,Y+2);c.stroke()}
  for(i=0;i<6;i++){X=W*.63+i*14;var th=30+r()*55;c.fillStyle='#e7b12f';c.fillRect(X,H-45-th,11,th);dot(X+5.5,H-45-th,7,4,'#ffe08a');dot(X+5.5,H-45-th,4,2,'#5a3d05')}
  var px=W*.42,py=H-40;c.fillStyle='#6b3f1d';c.fillRect(px-45,py-38,90,40);c.save();c.translate(px,py-42);c.rotate(-.12);c.beginPath();c.ellipse(0,-6,47,24,0,Math.PI,0);c.fill();c.restore();
  c.fillStyle='#e8bf4a';[-34,0,34].forEach(function(d){c.fillRect(px+d-4,py-38,8,40)});for(i=0;i<40;i++)dot(px+(r()-.5)*76,py-36-r()*9,5,4,i%5?'#ffd95c':'#fff2b0');
  c.fillStyle='#7d8890';[[0,90,44],[-40,60,30],[40,70,30]].forEach(function(t){var X=W*.8+t[0];c.fillRect(X-t[2]/2,H-50-t[1],t[2],t[1]);c.fillStyle='#4c5a66';c.beginPath();c.moveTo(X-t[2]/2-4,H-50-t[1]);c.lineTo(X,H-80-t[1]);c.lineTo(X+t[2]/2+4,H-50-t[1]);c.fill();dot(X,H-30-t[1],6,9,'#14222c');c.fillStyle='#7d8890'});
  for(i=0;i<7;i++){X=r()*W;Y=H-12-r()*20;c.fillStyle=i%2?'#f2c9b3':'#f48a54';c.beginPath();for(var k=0;k<10;k++){var a=k*.628,q=k%2?5:13;c.lineTo(X+Math.cos(a)*q,Y+Math.sin(a)*q*.7)}c.fill()}})(bg.getContext('2d'));
 function weed(px,len,col,ph,now){var y=H-40,X=px;x.strokeStyle=col;x.fillStyle=col;x.lineWidth=4;for(var k=1;k<=10;k++){var nx=px+Math.sin(now/900+ph+k*.45)*k*2.4,ny=H-40-len*k/10;x.beginPath();x.moveTo(X,y);x.lineTo(nx,ny);x.stroke();x.beginPath();x.ellipse(nx+(k%2?11:-11),ny,13-k*.6,4,k%2?-.6:.6,0,7);x.fill();X=nx;y=ny}}
 (function loop(now){x.drawImage(bg,0,0);
  for(var i=0;i<6;i++){var lx=W*(i+.3)/6+Math.sin(now/2600+i)*50;x.fillStyle='rgba(210,245,255,.06)';x.beginPath();x.moveTo(lx,0);x.lineTo(lx+60,0);x.lineTo(lx-60,H);x.lineTo(lx-200,H);x.fill()}
  for(i=0;i<W/90;i++)weed(i*94+((i*31)%23),60+(i*67)%150,['#2f8f4e','#4bab3c','#1f6f55','#8a9a2c'][i%4],i,now);
  for(i=0;i<22;i++){x.strokeStyle=i%2?'#ff7fa8':'#ffa3c0';x.lineWidth=5;var ax=W*.56+i*4;x.beginPath();x.moveTo(W*.56+44+(i-11)*2,H-38);x.quadraticCurveTo(ax,H-65,ax+Math.sin(now/600+i)*9,H-82-(i%3)*7);x.stroke()}
  x.strokeStyle='rgba(230,250,255,.55)';x.lineWidth=1;for(i=0;i<34;i++){var t=(now*.05+i*83)%(H-60),bx=i<14?W*.42+Math.sin(t/20+i)*10:i*131%W;x.beginPath();x.arc(bx,H-60-t,2+i%3,0,7);x.stroke()}
  x.fillStyle='#e8a04a';food.forEach(function(p){p.y+=.7;x.fillRect(p.x,p.y,4,4)});food=food.filter(function(p){return p.y<H-38});
  sw.forEach(function(o){x.fillStyle='rgba(0,0,0,.18)';x.beginPath();x.ellipse(o.x,H-32,45,7,0,0,7);x.fill()});
 sw.forEach(function(o){var t=null,best=1e9;food.forEach(function(p){var n=Math.hypot(p.x-o.x,p.y-o.y);if(n<best){best=n;t=p}});
   if(t){o.vx+=(t.x>o.x?.05:-.05);o.vy+=(t.y>o.y?.04:-.04);if(best<18){food.splice(food.indexOf(t),1);var d=inventoryCatalog[o.f.id];if(Date.now()-o.f.fed>60000&&o.f.size<d.max*1.2){o.f.fed=Date.now();o.f.size++;o.f.price=Math.round(o.f.price*1.03);save()}}}
   o.vx=Math.max(-2,Math.min(2,o.vx));o.vy=o.vy*.97+(Math.random()-.5)*.03;o.x+=o.vx;o.y+=o.vy;if(o.x<60)o.vx=Math.abs(o.vx);if(o.x>W-60)o.vx=-Math.abs(o.vx);o.y=Math.max(100,Math.min(H-80,o.y));draw(o,now)});
  sc3.children.slice().forEach(function(m){if(m.userData.o&&sw.indexOf(m.userData.o)<0)free3(m)});gl.render(sc3,cam);
  if(ui===s)raf=requestAnimationFrame(loop)})(performance.now())}

window.MT_IKAN={toko:toko,akuarium:tank,jumlah:F.length};
})();
