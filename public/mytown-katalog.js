/* MyTown — KATALOG KENDARAAN & PART MODIFIKASI.
   Dipakai oleh modul kendaraan di Index.html. Muat SEBELUM modul itu:  <script src="mytown-katalog.js"></script>
   Berisi data + pembentuk geometri saja; uang, garasi, dan penyimpanan tetap diurus game. */
(function(){'use strict';
const K=window.MT_KATALOG={};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

/* ================= 1. KENDARAAN ================= */
// Bentuk dasar: p = [zHidung,yHidung, zDasarKaca,yDasar, zAtapDepan,yAtap, zAtapBelakang, zKacaBlk,yKacaBlk, zEkor,yEkor]
const SHAPE={
 kei:{p:[1.6,.85,1.05,1.08,.6,1.85,-1.2,-1.45,1.1,-1.6,1.05],belt:.85,W:1.7,r:.37,wb:[1.1,-1.1]},
 hatch:{p:[2,.8,.85,1.02,.15,1.55,-1.15,-1.75,1.08,-1.95,1],belt:.82,W:1.88,r:.43,wb:[1.35,-1.3]},
 sedan:{p:[2.3,.8,.85,1,.1,1.5,-1,-1.55,1,-2.3,.92],belt:.8,W:1.95,r:.44,wb:[1.5,-1.5]},
 wagon:{p:[2.3,.8,.85,1,.1,1.55,-1.85,-2.15,1.05,-2.3,1],belt:.8,W:1.95,r:.44,wb:[1.5,-1.5]},
 suv:{p:[2.3,1.02,1,1.13,.5,1.82,-1.85,-2.1,1.15,-2.3,1.1],belt:1,W:2.08,r:.55,wb:[1.55,-1.5]},
 jeep:{p:[2.05,1.12,.8,1.22,.62,1.95,-1.6,-1.68,1.22,-1.95,1.15],belt:1.08,W:1.98,r:.57,wb:[1.45,-1.35]},
 mpv:{p:[2.3,.9,1.25,1.12,.35,1.88,-1.95,-2.2,1.15,-2.3,1.05],belt:.92,W:2.02,r:.46,wb:[1.55,-1.5]},
 van:{p:[2.35,1,1.9,1.3,1.35,2.3,-2.2,-2.3,1.3,-2.38,1.2],belt:1.1,W:2.1,r:.47,wb:[1.6,-1.6]},
 pickup:{p:[2.4,1.05,1.05,1.18,.55,1.85,-.25,-.4,1.2,-2.55,1.1],belt:1,W:2.08,r:.54,wb:[1.6,-1.6]},
 dcab:{p:[2.4,1.05,1.15,1.18,.65,1.85,-.95,-1.1,1.2,-2.65,1.1],belt:1,W:2.1,r:.54,wb:[1.65,-1.7]},
 coupe:{p:[2.25,.72,.6,.9,-.1,1.34,-.75,-1.5,.96,-2.2,.9],belt:.64,W:1.98,r:.43,wb:[1.45,-1.4]},
 fastback:{p:[2.4,.8,.6,.96,-.05,1.36,-.7,-1.9,.98,-2.3,.95],belt:.7,W:2.04,r:.45,wb:[1.55,-1.45]},
 muscle:{p:[2.6,.92,.55,1.04,.05,1.46,-.85,-1.45,1.06,-2.45,1],belt:.78,W:2.12,r:.47,wb:[1.7,-1.55]},
 classic:{p:[2.45,.95,.75,1.12,.45,1.72,-.9,-1.35,1.12,-2.35,.9],belt:.82,W:1.96,r:.45,wb:[1.6,-1.45]},
 bubble:{p:[1.95,.68,.95,1.02,.45,1.66,-.55,-1.55,1,-1.95,.7],belt:.66,W:1.8,r:.42,wb:[1.3,-1.25]},
 limo:{p:[3.2,.82,1.75,1.02,1,1.52,-2.1,-2.55,1.02,-3.2,.94],belt:.8,W:2,r:.45,wb:[2.35,-2.35]},
 super:{p:[2.3,.55,.4,.76,-.35,1.13,-.9,-1.65,.85,-2.25,.8],belt:.55,W:2.12,r:.42,wb:[1.4,-1.4]},
 hyper:{p:[2.45,.52,.75,.74,-.1,1.1,-.7,-1.85,.82,-2.35,.78],belt:.52,W:2.2,r:.43,wb:[1.55,-1.45]},
 gt:{p:[2.5,.68,.45,.9,-.3,1.3,-.95,-1.75,.94,-2.2,.88],belt:.64,W:2.06,r:.45,wb:[1.6,-1.4]},
 buggy:{p:[1.9,.75,.75,.95,.4,1.7,-.7,-.95,.95,-1.75,.9],belt:.7,W:1.85,r:.55,wb:[1.35,-1.25]},
 formula:{p:[2.6,.45,.55,.68,.2,1.05,-.4,-.75,.72,-2,.7],belt:.45,W:1.15,r:.45,wb:[1.75,-1.45]},
 hotrod:{p:[2.3,.85,.1,1.08,-.05,1.5,-.95,-1.1,1.08,-1.85,1],belt:.82,W:1.55,r:.5,wb:[1.85,-1.2]},
 truck:{p:[2.75,1.35,2.55,1.6,2.3,2.55,1.15,1.05,1.6,-2.85,1.1],belt:1.1,W:2.3,r:.55,wb:[1.9,-1.8]},
 bus:{p:[3.1,1.25,2.95,1.45,2.7,2.85,-2.95,-3.05,1.45,-3.1,1.35],belt:1.2,W:2.3,r:.55,wb:[2.15,-2.05]}
};
/* id, nama, kelas, bentuk, harga(juta), km/j, akselerasi, handling, rem, warna, fitur, {penyesuaian} */
const CARS=[
 // City car & hatchback
 ['pika','Pika 660','City Car','kei',18,115,11,2.15,30,'#ff8fb1','',{}],
 ['mochi','Mochi Mini','City Car','kei',22,120,11.5,2.2,30,'#8fd9c4','roundhl',{ky:.92}],
 ['kubik','Kubik Box','City Car','kei',26,118,10.5,2,30,'#ffe08a','rack',{ky:1.12}],
 ['citra','Citra Hatch','City Car','hatch',34,145,13.5,2.1,33,'#3fa7ff','',{}],
 ['lumba','Lumba Sport','City Car','hatch',62,172,17,2.25,37,'#e0312b','wing stripe',{ky:.94}],
 ['kumbang','Kumbang 67','Klasik','bubble',55,125,10,1.85,28,'#7cc36a','roundhl chromebump',{}],
 // Sedan & wagon
 ['bima','Bima LX','Sedan','sedan',38,148,13.5,1.85,32,'#c9c9d4','',{kz:.96}],
 ['arjuna','Arjuna Royal','Sedan','sedan',120,175,16,1.85,37,'#15171c','chromebump',{kz:1.08}],
 ['sigma','Sigma RS4','Sedan','sedan',190,208,20,2.15,42,'#2f6fd1','wing stripe',{ky:.93}],
 ['jelajah','Jelajah Estate','Sedan','wagon',68,158,13,1.8,33,'#8a6a45','rack',{}],
 ['woodie','Woodie 58','Klasik','wagon',95,135,11,1.6,29,'#e8dcb8','wood chromebump rack',{ky:1.1}],
 // SUV & off-road
 ['rimba','Rimba 4x4','SUV & Off-road','jeep',75,130,13,1.75,31,'#4a6b3a','spare bull',{}],
 ['komodo','Komodo Rubicon','SUV & Off-road','jeep',130,142,15,1.8,34,'#ffb020','spare bull rack open cage',{}],
 ['gunung','Gunung Xtreme','SUV & Off-road','jeep',210,150,17,1.7,35,'#d4182f','spare bull rack lightbar',{r:.66,ky:1.05}],
 ['nusa','Nusa Crossover','SUV & Off-road','suv',52,152,13.5,1.95,33,'#2ca868','',{ky:.9,kz:.93,r:.48}],
 ['raja','Raja Grand','SUV & Off-road','suv',175,168,15.5,1.65,35,'#101216','rack chromebump',{ky:1.07,kz:1.08}],
 ['pasir','Pasir Buggy','SUV & Off-road','buggy',48,138,17,2.2,31,'#ff7a1a','open cage lightbar spare exposed',{}],
 // Pickup
 ['tani','Tani Pick','Pickup','pickup',32,125,11,1.7,29,'#e8e8ea','bed',{ky:.94,r:.47}],
 ['banteng','Banteng V8','Pickup','pickup',145,180,18,1.7,35,'#1d3a6b','bed bull stripe',{kz:1.04}],
 ['kuli','Kuli Double Cab','Pickup','dcab',88,155,14,1.7,32,'#6b7078','bed rack',{}],
 ['monster','Monster Crusher','Pickup','dcab',320,150,19,1.55,33,'#7a3fc9','bed bull lightbar exposed',{r:.82,ky:1.05,lift:.45}],
 // MPV & van
 ['keluarga','Keluarga 7','MPV & Van','mpv',46,142,12,1.85,32,'#b9bec8','',{}],
 ['alpha','Alpha Lounge','MPV & Van','mpv',230,170,14.5,1.8,35,'#f4f1ea','chromebump',{ky:1.08,kz:1.05}],
 ['paket','Paket Cargo','MPV & Van','van',42,120,9.5,1.6,29,'#ffd23f','cargo',{}],
 ['camper','Camper Pantai','MPV & Van','van',98,125,10,1.55,29,'#5fd0d0','rack roundhl stripe chromebump',{ky:.95}],
 ['angkot','Angkot Ceria','MPV & Van','van',28,115,10,1.75,28,'#2f9bff','taxi stripe',{ky:.82,kz:.9,r:.42}],
 // Sport & GT
 ['kilat','Kilat 86','Sport Car','coupe',85,188,18,2.35,39,'#f2f2f2','stripe',{}],
 ['drift','Drift Kaze','Sport Car','coupe',135,205,20,2.45,40,'#9b59ff','wing',{ky:.96}],
 ['elang','Elang GT','Sport Car','fastback',160,215,20,2.1,41,'#0f7a5a','',{}],
 ['samurai','Samurai Z','Sport Car','fastback',195,222,21,2.25,43,'#ffb000','wing',{ky:.95,kz:.96}],
 ['venesia','Venesia GT','Sport Car','gt',340,232,21.5,2.15,45,'#8a1020','chromebump',{}],
 ['angin','Angin Roadster','Sport Car','gt',280,218,20.5,2.3,43,'#d4182f','open',{kz:.94}],
 // Muscle & klasik
 ['badak','Badak 427','Muscle','muscle',150,205,22,1.7,35,'#141414','stripe scoop427',{}],
 ['guntur','Guntur SS','Muscle','muscle',210,218,23.5,1.75,37,'#ff5a00','stripe wing',{ky:.95}],
 ['nostalgia','Nostalgia 59','Klasik','classic',125,150,12,1.55,29,'#ff9ec4','fins chromebump roundhl',{kz:1.08}],
 ['juragan','Juragan 40','Klasik','classic',175,128,10.5,1.5,27,'#2a1a14','chromebump roundhl spare',{ky:1.14}],
 ['cabrio','Cabrio 65','Klasik','classic',165,168,14,1.8,31,'#4fc3d9','open chromebump roundhl',{ky:.9}],
 ['bara','Bara Hot Rod','Klasik','hotrod',190,210,25,1.65,33,'#c4161c','exposed engine roundhl',{}],
 // Supercar, hypercar, formula
 ['taring','Taring V10','Supercar','super',420,235,26,2.3,50,'#2ecc71','wing',{}],
 ['merak','Merak Spyder','Supercar','super',480,232,25,2.3,49,'#00a3c4','open',{}],
 ['naga','Naga Veneno','Supercar','hyper',750,248,28,2.35,54,'#6a0f8a','wing stripe',{}],
 ['garuda','Garuda Hyper','Supercar','hyper',950,255,30,2.45,56,'#c9a227','',{ky:.95,kz:1.03}],
 ['formula','Formula MT-1','Supercar','formula',650,252,31,2.75,58,'#e0312b','open exposed f1',{}],
 // Dinas & layanan
 ['polisi','Patroli Polisi','Dinas','sedan',130,200,19,2.1,42,'#f4f4f4','police bull',{}],
 ['ambulans','Ambulans Siaga','Dinas','van',110,155,13,1.7,34,'#f7f7f7','ambulance',{}],
 ['taksiku','Taksi Biru','Dinas','mpv',40,148,12.5,1.9,32,'#1fb6e0','taxi',{ky:.93}],
 // Komersial & spesial
 ['damkar','Damkar Merah','Truk & Bus','truck',240,135,11,1.35,30,'#d4182f','fire',{}],
 ['boks','Truk Boks Jaya','Truk & Bus','truck',115,112,8.5,1.3,27,'#ff8a3d','box',{}],
 ['pariwisata','Bus Pariwisata','Truk & Bus','bus',300,130,8,1.2,26,'#2c9a6a','bus stripe',{}],
 ['limusin','Limusin Sultan','Spesial','limo',520,185,14,1.35,34,'#0b0c10','chromebump',{}]
];
const SEATS={sedan:'#3b342d',dark:'#17171b'};
function makeModel(c){
 const[id,name,cls,shape,price,top,acc,steer,brake,color,feats,o]=c,S=SHAPE[shape],kz=o.kz||1,ky=o.ky||1,lift=o.lift||0,F={};
 feats.split(' ').filter(Boolean).forEach(f=>F[f]=1);
 const prof=S.p.map((v,i)=>[1,3,5,8,10].includes(i)?+(.3+(v-.3)*ky+lift).toFixed(3):+(v*kz).toFixed(3));
 const[zf,yf,zw,yw,zr1,yr,zr2,zb,yb,zt,yt]=prof,W=S.W,belt=+(.3+(S.belt-.3)*ky+lift).toFixed(3),r=o.r||S.r;
 const lowTop=Math.min(belt,yf,yt),halfW=Math.max(.56,W/2-.08),eyeX=-Math.max(.08,Math.min(.5,halfW-.42)),eyeY=Math.min(yr-.19,yw+.36),hipY=eyeY-.36,floor=clamp(hipY-.5,.26+lift,hipY-.3);
 const front=zw-.03,back=Math.max(zb+.1,zw-2.4),eyeZ=zw-1.49;
 const fpp={cabin:{front,back:Math.min(back,eyeZ-.3),halfW,roof:yr-.02,floor,wsTop:zr1+.08,bPillar:(front+back)/2},eye:[eyeX,eyeY,eyeZ],hip:[eyeX,hipY,eyeZ-.02],wheel:[eyeX,yw+.02,zw-.97],
  dashY:yw,dashFace:zw-.57,dashBack:zw-.07,lookLimit:2.1,fovAdd:5,wheelR:.175,dashW:Math.min(2.05,halfW*2),tilt:yw<1?.42:undefined};
 if(fpp.tilt===undefined)delete fpp.tilt;else{fpp.knee=[.15,yw-.08,zw-.93];fpp.foot=[floor-.02,zw-.51]}
 const big=cls==='Truk & Bus'||shape==='limo';
 return{name,cls,price:price*1e6,pm:+clamp(1+price/220,1,4).toFixed(2),rep:Math.round(35000+price*400),top,acc,steer,brake,nosTop:top>220?.15:.18,nosDur:big?4.5:5.5,
  W,belt,r,wb:S.wb.map(v=>+(v*kz).toFixed(3)),prof,shape,feat:F,color,tw:F.exposed?(shape==='formula'?2.15:shape==='hotrod'?2.05:W+.28):0,
  int:{seat:price>180?SEATS.dark:SEATS.sedan,acc:color,dash:'#22252b'},fpp,desc:desc(cls,shape,top,F)}}
function desc(cls,shape,top,F){
 const a={kei:'Mobil mungil yang gesit di gang sempit.',hatch:'Hatchback ringkas dan lincah.',sedan:'Sedan tiga kotak yang nyaman.',wagon:'Wagon panjang dengan bagasi lega.',suv:'SUV tinggi dan lapang.',jeep:'Jip kotak untuk segala medan.',mpv:'MPV untuk keluarga besar.',van:'Van berkabin tinggi.',pickup:'Pick-up bak terbuka.',dcab:'Pick-up kabin ganda.',coupe:'Coupe dua pintu yang enak dibelokkan.',fastback:'Fastback bergaya grand tourer.',muscle:'Muscle car berkap panjang dan bertenaga besar.',classic:'Mobil klasik dengan lekuk zaman dulu.',bubble:'Bodi membulat yang ikonik.',limo:'Limusin super panjang.',super:'Supercar ceper.',hyper:'Hypercar lebar dan sangat cepat.',gt:'Grand tourer berkap panjang.',buggy:'Buggy rangka terbuka.',formula:'Mobil balap roda terbuka.',hotrod:'Hot rod dengan mesin terbuka.',truck:'Truk besar, lambat berbelok.',bus:'Bus panjang untuk rombongan.'}[shape];
 return a+(F.open?' Atap terbuka.':'')+(F.police?' Lengkap dengan rotator polisi.':'')+(F.ambulance?' Lengkap dengan rotator ambulans.':'')+' Kecepatan puncak '+top+' km/j.'}

K.models=(MODELS,ORDER)=>{for(const c of CARS)if(!MODELS[c[0]]){MODELS[c[0]]=makeModel(c);ORDER.push(c[0])}};
K.newCount=CARS.length;

/* ---------- detail bodi khusus tiap jenis ---------- */
const MATS={};const lam=(c,o)=>MATS[c+(o?JSON.stringify(o):'')]||(MATS[c+(o?JSON.stringify(o):'')]=new THREE.MeshLambertMaterial(Object.assign({color:c},o||{})));
const basic=c=>MATS['b'+c]||(MATS['b'+c]=new THREE.MeshBasicMaterial({color:c}));
let TYRE=null,RING=null;
K.body=(M,a)=>{const F=M.feat;if(!F)return;const{P,Gm,cm,hide,g,darkM,chromeM,glass}=a,[zf,yf,zw,yw,zr1,yr,zr2,zb,yb,zt,yt]=M.prof,W=M.W,hs=W/2,lowTop=Math.min(M.belt,yf,yt),ys=Math.min(yw,yb),zm=(zr1+zr2)/2,RL=Math.max(.3,zr1-zr2);
 const white=lam('#f4f4f4'),black=lam('#14161a'),red=lam('#d4182f'),tyre=lam('#17181a'),wood=lam('#8a5a2e'),yellow=lam('#ffd23f');
 const roofTop=F.open?yw:yr;
 const spare=(x,y,z)=>{TYRE=TYRE||new THREE.CylinderGeometry(.4,.4,.24,18).rotateX(Math.PI/2);Gm(TYRE,tyre,x,y,z);P(.16,.16,.05,x,y,z-.14,chromeM)};
 const lightbar=(z,c1,c2)=>{hide.push(P(W*.62,.07,.26,0,roofTop+.07,z,black));for(let i=0;i<3;i++){hide.push(P(.17,.12,.2,-.52+i*.17,roofTop+.14,z,basic(c1)));hide.push(P(.17,.12,.2,.18+i*.17,roofTop+.14,z,basic(c2)))}};
 if(F.open){ // bingkai kaca depan + jok yang terlihat dari luar
  hide.push(P(W-.16,.07,.08,0,yr-.02,zr1,darkM));
  for(const sd of[-1,1]){const x=sd*Math.min(.46,hs-.32),y=Math.max(M.fpp.cabin.floor+.42,lowTop+.02);hide.push(P(.42,.62,.14,x,y,zw-1.75,black));hide.push(P(.24,.18,.12,x,y+.4,zw-1.76,black))}
  P(W-.1,.1,.2,0,ys-.02,zb+.08,cm)}
 if(F.cage){const h=Math.max(yr,yw+.6);for(const sd of[-1,1]){const x=sd*(hs-.14);for(const z of[zr1,zr2])P(.08,h-ys+.1,.08,x,(h+ys)/2,z,darkM);P(.08,.08,RL,x,h,zm,darkM)}for(const z of[zr1,zm,zr2])P(W-.28,.08,.08,0,h,z,darkM)}
 if(F.bed){const L=zb-zt,z=(zb+zt)/2,h=Math.max(.12,yt-lowTop);for(const sd of[-1,1]){P(.14,h,L,sd*(hs-.07),lowTop+h/2,z,cm);P(.16,.05,L,sd*(hs-.07),yt,z,darkM)}P(W,h,.14,0,lowTop+h/2,zt+.07,cm);P(W-.28,.04,L-.1,0,lowTop+.02,z,darkM);for(let i=-3;i<=3;i++)P(.05,.03,L-.2,i*.24,lowTop+.05,z,black)}
 if(F.box){const L=zb-zt-.15,z=zt+L/2+.02,h=1.75;P(W+.06,h,L,0,lowTop+h/2+.02,z,white);for(const sd of[-1,1]){P(.03,.3,L-.2,sd*(hs+.05),lowTop+.6,z,cm);P(.03,.1,L-.2,sd*(hs+.05),lowTop+.95,z,cm);P(.03,h-.1,.05,sd*.02,lowTop+h/2,zt,darkM)}}
 if(F.fire){const z=(zb+zt)/2,L=zb-zt-.1;P(W,.85,L,0,lowTop+.43,z,cm);for(const sd of[-1,1]){for(let i=0;i<3;i++)P(.03,.6,L/3-.12,sd*(hs+.01),lowTop+.43,zt+L/6+i*L/3+.05,chromeM);P(.09,.09,L+.5,sd*.45,lowTop+1.2,z+.15,chromeM);P(.06,.34,.06,sd*.45,lowTop+1,z-L/2+.3,darkM);P(.06,.34,.06,sd*.45,lowTop+1,z+L/2-.3,darkM)}
  for(let i=0;i<11;i++)P(.9,.05,.07,0,lowTop+1.2,z-L/2+i*(L+.4)/10,chromeM);lightbar(zm,'#ff2a2a','#ff2a2a')}
 if(F.bus){const n=7;for(const sd of[-1,1]){for(let i=1;i<n;i++)hide.push(P(.07,yr-ys,.1,sd*(hs-.03),(yr+ys)/2,zb+(zw-zb)*i/n,cm));P(.04,1.5,.8,sd*(hs+.005),1.15,zw-.75,darkM)}hide.push(P(W-.4,.22,RL*.5,0,yr+.11,zm,white));P(W*.6,.24,.06,0,yr-.18,zr1+.06,black)}
 if(F.cargo){const za=zw-1.75;for(const sd of[-1,1])hide.push(P(.07,yr-ys-.04,za-zb-.1,sd*(hs-.03),(yr+ys)/2,(za+zb)/2,cm))}
 if(F.police){for(const sd of[-1,1]){P(.03,lowTop-.36,zw-zb-.5,sd*(hs+.012),(lowTop+.3)/2,(zw+zb)/2,lam('#14233f'));P(.035,.14,1.1,sd*(hs+.02),(lowTop+.3)/2+.02,(zw+zb)/2,yellow)}lightbar(zm,'#2a6cff','#ff2a2a')}
 if(F.ambulance){for(const sd of[-1,1]){const x=sd*(hs+.015),y=(yr+ys)/2-.05,z=zb+.9;hide.push(P(.05,.72,.95,x*.985,y,z,white));hide.push(P(.03,.52,.16,x*1.02,y,z,red));hide.push(P(.03,.16,.52,x*1.02,y,z,red));P(.03,.13,zf-zt-1.3,x,lowTop-.12,0,red)}lightbar(zr1-.35,'#ff2a2a','#2a6cff')}
 if(F.taxi){hide.push(P(.6,.18,.28,0,roofTop+.12,zm,yellow));hide.push(P(.42,.07,.29,0,roofTop+.12,zm,black));for(const sd of[-1,1])for(let i=0;i<8;i++)P(.03,.09,.14,sd*(hs+.014),lowTop-.06+(i%2)*.09,-.55+i*.14,black)}
 if(F.wing){hide.push(P(W-.2,.06,.42,0,yt+.36,zt+.16,darkM));for(const sd of[-1,1]){P(.08,.34,.14,sd*(hs-.45),yt+.18,zt+.18,darkM);P(.05,.2,.46,sd*(hs-.1),yt+.38,zt+.16,cm)}}
 if(F.stripe){for(const sd of[-1,1]){P(.025,.08,(zf-zt)*.62,sd*(hs+.014),lowTop-.14,-.05,M.color==='#f2f2f2'||M.color==='#f4f4f4'?red:white)}}
 if(F.spare&&M.shape!=='buggy')spare(M.shape==='classic'?hs-.35:0,Math.max(lowTop-.02,yt-.3),zt-.14);else if(F.spare)spare(0,yb+.25,zt+.1);
 if(F.bull){for(const x of[-.55,.55])P(.09,.62,.09,x,.62,zf+.2,chromeM);for(const y of[.5,.88])P(1.55,.08,.08,0,y,zf+.22,chromeM)}
 if(F.rack&&!F.open){for(const sd of[-1,1]){hide.push(P(.06,.07,RL,sd*(hs-.2),yr+.1,zm,darkM))}for(let i=0;i<4;i++)hide.push(P(W-.34,.04,.07,0,yr+.12,zr2+.12+i*(RL-.24)/3,darkM))}
 if(F.lightbar&&!F.police){const z=F.open?zr1:zr1-.1,y=F.cage?Math.max(yr,yw+.6)+.1:yr+.13;hide.push(P(W*.7,.11,.1,0,y,z,black));for(let i=0;i<6;i++)hide.push(P(.13,.08,.03,-W*.28+i*W*.112,y,z+.06,basic('#fff6c8')))}
 if(F.wood){for(const sd of[-1,1]){P(.03,lowTop-.46,zf-zt-1.3,sd*(hs+.012),(lowTop+.3)/2,-.05,wood);P(.035,.05,zf-zt-1.3,sd*(hs+.018),lowTop-.1,-.05,lam('#e8c98a'))}}
 if(F.fins){for(const sd of[-1,1]){P(.08,.26,.95,sd*(hs-.08),yt+.12,zt+.55,cm,-.14);P(.1,.14,.1,sd*(hs-.08),yt+.16,zt+.04,basic('#ff2236'))}}
 if(F.chromebump){P(W+.04,.14,.18,0,.4,zf+.07,chromeM);P(W+.04,.14,.18,0,.4,zt-.07,chromeM)}
 if(F.roundhl){RING=RING||new THREE.TorusGeometry(.14,.028,8,22);for(const sd of[-1,1])Gm(RING,chromeM,sd*(hs-.33),yf-.1,zf+.08)}
 if(F.scoop427){P(.72,.17,.9,0,yf+(yw-yf)*.45+.13,zf-(zf-zw)*.45,cm);P(.6,.1,.04,0,yf+(yw-yf)*.45+.14,zf-(zf-zw)*.45+.46,black)}
 if(F.engine){const z=(zf+zw)/2,y=(yf+yw)/2;P(.66,.34,1,0,y+.18,z,chromeM);for(const sd of[-1,1])for(let i=0;i<4;i++){P(.34,.09,.09,sd*.48,y+.22,z-.36+i*.24,chromeM);P(.12,.12,.12,sd*.2,y+.42,z-.36+i*.24,black)}P(.4,.16,.4,0,y+.48,z,red)}
 if(F.f1){P(2,.05,.5,0,.24,zf+.15,cm);P(1.9,.05,.22,0,.36,zf+.02,black);for(const sd of[-1,1]){P(.05,.28,.6,sd*1,.34,zf+.1,black);P(.05,.6,.7,sd*.82,1.02,zt-.02,black);P(.5,.34,1.5,sd*.72,.45,-.5,cm)}
  P(1.65,.06,.55,0,1.24,zt,cm,-.1);P(1.65,.05,.26,0,1.08,zt+.14,black,-.2);P(.14,.6,.2,0,.95,zt+.15,black);P(.3,.42,.9,0,1,-1.05,cm);P(.1,.09,.8,0,1.12,-.1,black)}
 if(F.exposed&&!F.f1){for(const sd of[-1,1])for(const z of M.wb)P((M.tw-W)/2+.1,.07,.09,sd*(hs+(M.tw-W)/4-.1),M.r,z,darkM)}
 else if(F.f1){for(const sd of[-1,1])for(const z of M.wb){P(.6,.05,.07,sd*.66,M.r+.06,z,darkM);P(.6,.05,.07,sd*.66,M.r-.12,z-.1,darkM)}}
};

/* ================= 2. PART MODIFIKASI ================= */
const slot=(SLOTS,k)=>SLOTS.find(s=>s.k===k);
function addOpts(SLOTS,k,t,ic,list,none){let s=slot(SLOTS,k);if(!s){s={k,t,ic,o:[[none||'none','Tanpa',0]]};SLOTS.push(s)}for(const o of list)s.o.push(o);return s}
const price=(base,i,step)=>Math.round((base+i*step)/1e5)*1e5;
const combos=(...arr)=>arr.reduce((a,l)=>a.flatMap(x=>l.map(v=>x.concat([v]))),[[]]);
// generator: id = awalan|indeks|indeks..., nama dari gabungan label
const gen=(pre,dims,name,base,step)=>combos(...dims.map(d=>d.map((v,i)=>i))).map((ix,n)=>[pre+'.'+ix.join('.'),name(...ix.map((i,d)=>dims[d][i])),price(base,ix.reduce((a,b)=>a+b,0),step)]);
const dec=(id,pre)=>id&&id.startsWith(pre+'.')?id.slice(pre.length+1).split('.').map(Number):null;

const RIM_N=[3,4,5,6,7,8,9,10,12,15,18,20],RIM_S=['Lurus','Twin','Y-Split','Twist','Anyam','Bilah','Kerucut'];
const EX_L=['Tunggal Kanan','Tunggal Kiri','Ganda','Triple Tengah','Quad','Tengah','Ganda Tengah','Samping','Mendongak','Cerobong'];
const EX_T=['Bulat','Jumbo','Oval','Kotak','Heksagon','Potong Miring','Terompet'];
const SP_D=['','Double Deck'],SP_H=['Rendah','Sedang','Tinggi'],SP_E=['Polos','Endplate','Endplate Besar','Endplate Miring'],SP_M=['Tiang','Swan Neck'],SP_LIP=['Lip Tipis','Lip Lebar','Lip Tegak','Lip Ganda','Lip Karbon','Lip Lancip'];
const FB_B=['Slim','Sport','Deep'],FB_I=['Intake Tengah','Intake Samping','Mulut Lebar','Tri-Intake'],FB_S=['Tanpa Splitter','Splitter','Splitter + Canard'];
const RB_B=['Street','Sport','GT'],RB_V=['Polos','Ventilasi Samping','Ventilasi Sirip'],RB_D=['Bersih','Reflektor','Tow Hook'];
const DF_N=[2,3,4,5,6,7,8,9],DF_D=['Pendek','Panjang'];
const SK_B=['Tipis','Sedang','Tebal'],SK_D=['Polos','Sirip','Ventilasi','Lis Chrome','Lis Merah'];
const FD_W=['Slim','Medium','Extra Wide'],FD_S=['Lengkung','Kotak','Baut Ekspos','Bertingkat'];
const HD_T=['Scoop Kecil','Scoop Lebar','Twin Scoop','Scoop Tinggi','Louver 3','Louver 5','Power Bulge','Blower'],HD_F=['Cat Bodi','Karbon','Hitam Doff'];
const GR_P=['Bilah Datar','Bilah Tegak','Jaring','Berlian','Sarang Tawon','Taring','Kidney Kembar'],GR_F=['Tanpa Bingkai','Bingkai Chrome','Bingkai Warna Bodi','Bingkai Merah'];
const HL_S=['Bulat','Bulat Ganda','Kotak','Slim','Proyektor','Heksagon'],HL_D=['Polos','Alis','DRL Bawah','Cincin DRL','Kerangkeng'];
const TL_S=['Bar','Bulat','Bulat Ganda','Vertikal','Sudut','Heksagon'],TL_D=['Polos','Bingkai Smoke','Bingkai Chrome','Bersusun'];
const MR_S=['Oval','Kotak','Sayap','Peluru'],MR_F=['Warna Bodi','Karbon','Chrome','Hitam'];
const RS_S=['Kecil','Sedang','Besar'],RS_T=['Wedge','Ganda','Sirip Hiu','Snorkel Atap'];
const NEON=[['Biru','#2a7bff'],['Merah','#ff2a3a'],['Hijau','#2aff6a'],['Ungu','#a63cff'],['Pink','#ff4fb0'],['Kuning','#ffe23a'],['Cyan','#2affee'],['Oranye','#ff8a1a'],['Putih','#f4f8ff'],['Emas','#d4af37']];
const EXC=[['Hitam','#15171b'],['Titanium Biru','#5a6fd8'],['Emas','#d4af37'],['Tembaga','#b8733a'],['Merah','#c4202a'],['Ungu Bakar','#7a4fc9']];
const TINT=[['Bening','#9fc4e0',.3],['Gelap 40%','#1a2430',.72],['Gelap 80%','#070a0f',.92],['Biru','#1d5fbf',.6],['Hijau','#1f7a55',.6],['Bronze','#8a5a2a',.62],['Ungu','#5a2a8a',.62],['Cermin Perak','#c9d4e0',.9],['Cermin Emas','#d4af37',.88]];

K.slots=SLOTS=>{
 addOpts(SLOTS,'wheel','Velg','🛞',gen('rm',[RIM_S,RIM_N],(s,n)=>s+' '+n+' Palang',3e6,4e5));
 addOpts(SLOTS,'exh','Knalpot','🔧',gen('ex',[EX_L,EX_T],(l,t)=>l+' · '+t,1.8e6,3e5));
 addOpts(SLOTS,'exc','Warna Knalpot','🎨',EXC.map((c,i)=>['c.'+i,c[0],price(8e5,i,2e5)]),'none');slot(SLOTS,'exc').o[0][1]='Chrome (standar)';
 addOpts(SLOTS,'spoiler','Sayap Belakang','🪽',SP_LIP.map((n,i)=>['lp.'+i,n,price(1.5e6,i,3e5)]).concat(gen('sp',[SP_D,SP_H,SP_E,SP_M],(d,h,e,m)=>'GT '+h+(d?' '+d:'')+' · '+e+' · '+m,4e6,7e5)));
 addOpts(SLOTS,'fbump','Bumper Depan','🚘',gen('fb',[FB_B,FB_I,FB_S],(b,i,s)=>b+' · '+i+' · '+s,2.5e6,6e5));
 addOpts(SLOTS,'rbump','Bumper Belakang','🚗',gen('rb',[RB_B,RB_V,RB_D],(b,v,d)=>b+' · '+v+' · '+d,2.5e6,5e5));
 addOpts(SLOTS,'diff','Diffuser','🪟',gen('df',[DF_N,DF_D],(n,d)=>n+' Sirip '+d,2e6,3e5));
 addOpts(SLOTS,'skirt','Side Skirt','▬',gen('sk',[SK_B,SK_D],(b,d)=>b+' · '+d,1.8e6,4e5));
 addOpts(SLOTS,'fender','Fender / Wide Body','⬭',gen('fd',[FD_W,FD_S],(w,s)=>w+' · '+s,3e6,9e5));
 addOpts(SLOTS,'hood','Kap Mesin','🔲',gen('hd',[HD_T,HD_F],(t,f)=>t+' · '+f,2e6,5e5));
 addOpts(SLOTS,'grill','Grill Depan','▦',gen('gr',[GR_P,GR_F],(p,f)=>p+' · '+f,1.2e6,3e5));
 addOpts(SLOTS,'hl','Lampu Depan','💡',gen('hl',[HL_S,HL_D],(s,d)=>s+' · '+d,1.8e6,4e5));
 addOpts(SLOTS,'tl','Lampu Belakang','🔴',gen('tl',[TL_S,TL_D],(s,d)=>s+' · '+d,1.6e6,4e5));
 addOpts(SLOTS,'mirror','Spion','🪞',gen('mr',[MR_S,MR_F],(s,f)=>s+' · '+f,1.2e6,3e5));
 addOpts(SLOTS,'scoop','Roof Scoop','⛰️',gen('rs',[RS_T,RS_S],(t,s)=>t+' '+s,1.8e6,4e5));
 addOpts(SLOTS,'roofx','Aksesori Atap','🧳',['Roof Rack','Rack + Boks Kargo','Rack + Ban Serep','Rack + Koper','Rack + Jeriken','Papan Selancar','Kayak','Sepeda','Papan Ski','Tenda Atap','Light Bar 4 Lampu','Light Bar 6 Lampu','Light Bar 8 Lampu','Boks Aero','Keranjang Bunga','Parabola Mini','Tabung Pancing','Panel Surya'].map((n,i)=>['ra.'+i,n,price(1.5e6,i,3e5)]));
 addOpts(SLOTS,'bull','Pelindung Depan','🐂',['Nudge Bar','Bull Bar Hitam','Bull Bar Chrome','Bull Bar + Sorot','Grill Guard','Pipa Ganda','Bumper Winch','Penabrak Salju','Rangka Rally','Bar Segitiga'].map((n,i)=>['bb.'+i,n,price(2e6,i,4e5)]));
 addOpts(SLOTS,'ant','Antena','📡',['Pendek','Panjang','Ganda','Sirip Hiu','Bendera Merah','Bendera Balap','Bola Kuning','Antena CB'].map((n,i)=>['an.'+i,n,price(3e5,i,1e5)]));
 addOpts(SLOTS,'canard','Canard Aero','🔺',gen('cn',[['1 Pasang','2 Pasang','3 Pasang'],['Landai','Sedang','Tajam']],(n,a)=>n+' '+a,1.2e6,5e5));
 addOpts(SLOTS,'mud','Mud Flap','🟥',gen('md',[['Pendek','Panjang'],['Hitam','Merah','Kuning','Biru']],(l,c)=>l+' '+c,4e5,1e5));
 addOpts(SLOTS,'plate','Pelat Nomor','🔢',['MT 1','BOS','NGEBUT','JUARA','SULTAN','DRIFT','GAS 77','SANTUY','BALAP','MANTAP','RAJA 1','NAGA 88'].map((n,i)=>['pl.'+i,'Pelat "'+n+'"',price(1e6,i,1e5)]));
 addOpts(SLOTS,'tow','Tow Hook & Belakang','🪝',['Tow Hook Merah','Tow Hook Biru','Tow Hook Kuning','Tow Strap Merah','Trailer Hitch','Lampu F1 Tengah','Tangga Belakang','Ban Serep Belakang','Jeriken Belakang','Sekop & Kapak'].map((n,i)=>['tw.'+i,n,price(5e5,i,2e5)]));
 addOpts(SLOTS,'orn','Hiasan Kap','🏅',['Bintang','Bola Krom','Sayap','Tanduk','Mahkota','Sirip','Bendera Mini','Bebek Karet','Cincin','Kristal'].map((n,i)=>['or.'+i,n,price(6e5,i,2e5)]));
 addOpts(SLOTS,'fuel','Tutup Tangki','⛽',['Krom Bulat','Hitam Bulat','Merah Balap','Kotak Karbon','Aero Emas','Heksagon'].map((n,i)=>['fu.'+i,n,price(3e5,i,1e5)]));
 addOpts(SLOTS,'handle','Gagang Pintu','🚪',['Krom Panjang','Karbon','Hitam','Warna Emas','Merah Sport','Bulat Klasik'].map((n,i)=>['gp.'+i,n,price(3e5,i,1e5)]));
 addOpts(SLOTS,'visor','Talang & Visor','🌂',['Talang Air Hitam','Talang Air Krom','Visor Kaca Depan','Visor Karbon','Louver Kaca Belakang','Louver Krom'].map((n,i)=>['vs.'+i,n,price(5e5,i,2e5)]));
 addOpts(SLOTS,'glow','Lampu Kolong Neon','🌈',NEON.map((c,i)=>['ng.'+i,'Neon '+c[0],price(2e6,i,1e5)]));
 addOpts(SLOTS,'tint','Kaca Film','🕶️',TINT.map((c,i)=>['tn.'+i,c[0],price(8e5,i,2e5)]));
 addOpts(SLOTS,'disc','Warna Cakram Rem','⭕',NEON.map((c,i)=>['ds.'+i,'Cakram '+c[0],price(1e6,i,1e5)]));
 addOpts(SLOTS,'nosc','Warna Api NOS','🔥',[['Biru + Putih'],['Merah + Oranye'],['Hijau + Lime'],['Ungu + Pink'],['Cyan + Putih'],['Pink + Putih'],['Kuning + Putih'],['Emas + Merah'],['Putih + Biru Muda'],['Biru + Ungu']].map((c,i)=>['nf.'+i,c[0],price(1.2e6,i,1e5)]));slot(SLOTS,'nosc').o[0][1]='Standar (oranye + biru)';
 addOpts(SLOTS,'cap','Dop Tengah Velg','🔘',['Krom Kubah','Hitam Kubah','Merah','Emas','Spinner 2 Bilah','Spinner 3 Bilah','Heksagon','Paku Panjang','Cincin Biru','Bintang'].map((n,i)=>['cp.'+i,n,price(4e5,i,1e5)]));
};
K.total=SLOTS=>SLOTS.reduce((a,s)=>a+s.o.length-1,0);

/* ---------- velg parametrik ---------- */
K.rim=(st,R,h)=>{const d=dec(st,'rm');if(!d)return null;const s=d[0],n=RIM_N[d[1]],{BXg,CYg,TOg,tmx}=h,L=[],X=.185;
 const ring=(r,x,k)=>L.push([TOg,tmx(x,0,0,0,Math.PI/2,0,2*r,2*r,2*r*(k||1))]),ax=(r,t,x)=>L.push([CYg,tmx(x,0,0,0,0,Math.PI/2,2*r,t,2*r)]);
 const bar=(a0,r0,r1,t0,t1,w,x)=>{const y0=Math.cos(a0+t0)*r0,z0=Math.sin(a0+t0)*r0,y1=Math.cos(a0+t1)*r1,z1=Math.sin(a0+t1)*r1;L.push([BXg,tmx(x==null?X:x,(y0+y1)/2,(z0+z1)/2,Math.atan2(z1-z0,y1-y0),0,0,.04,Math.hypot(y1-y0,z1-z0),w)])};
 ring(R,X,1);ax(.075,.06,X+.02);
 const w=clamp(.42/n,.018,.085),r0=.05,r1=R*.95;
 for(let i=0;i<n;i++){const a=i/n*Math.PI*2;
  if(s===0)bar(a,r0,r1,0,0,w);
  else if(s===1){const o=clamp(1.1/n,.06,.2);bar(a,r0,r1,-o*.6,-o*.6,w*.55);bar(a,r0,r1,o*.6,o*.6,w*.55)}
  else if(s===2){const o=Math.min(.45,2.2/n);bar(a,r0,R*.55,0,0,w*.9);bar(a,R*.55,r1,0,-o,w*.6);bar(a,R*.55,r1,0,o,w*.6)}
  else if(s===3){bar(a,r0,R*.55,0,.22,w);bar(a,R*.55,r1,.22,.55,w*.85)}
  else if(s===4){bar(a,r0,r1,0,.75,w*.45);bar(a,r0,r1,0,-.75,w*.45,X+.004)}
  else if(s===5){bar(a,r0,r1,0,.35,w*1.9,X-.012)}
  else{bar(a,r0,R*.5,0,0,w*1.5);bar(a,R*.5,R*.75,0,0,w);bar(a,R*.75,r1,0,0,w*.55)}}
 if(s===4)ring(R*.55,X,.8);if(s===6)ring(R*.3,X+.02,.9);
 return L};

/* ---------- geometri part bodi ---------- */
let HEX=null,CON=null,OCT=null;
K.parts=(M,m,h)=>{const{A,B,CY,sym,BXg,CYg,SPg,TOg,CNg}=h,[zf,yf,zw,yw,zr1,yr,zr2,zb,yb,zt,yt]=M.prof,W=M.W,hs=W/2,wb=M.wb,open=M.feat&&M.feat.open,hasBox=M.feat&&(M.feat.box||M.feat.fire);
 HEX=HEX||new THREE.CylinderGeometry(.5,.5,1,6);CON=CON||new THREE.CylinderGeometry(.62,.36,1,16);OCT=OCT||new THREE.ConeGeometry(.5,1,4);
 const G=(k,geo,x,y,z,sx,sy,sz,rx,ry,rz)=>A(k,geo,x,y,z,rx,ry,rz,sx,sy,sz);
 let d;
 // ---- knalpot ----
 if(d=dec(m.exh,'ex')){const[l,t]=d,ey=.27,ez=zt-.16,EK=m.exc&&m.exc!=='none'?'exc':'chrome';
  const tip=(x,y,z,rx,ry)=>{const q=Math.PI/2+(rx||0);
   const one=(k,s,len,zz)=>{const yy=y+(zz-z)*-Math.sin(rx||0);
    if(t===0)G(k,CYg,x,yy,zz,.13*s,len,.13*s,q,ry||0);else if(t===1)G(k,CYg,x,yy,zz,.21*s,len,.21*s,q,ry||0);
    else if(t===2)G(k,CYg,x,yy,zz,.23*s,len,.11*s,q,ry||0);else if(t===3)G(k,BXg,x,yy,zz,.19*s,len,.11*s,q,ry||0);
    else if(t===4)G(k,HEX,x,yy,zz,.18*s,len,.18*s,q,ry||0);else if(t===5){G(k,CYg,x,yy,zz,.16*s,len,.16*s,q,ry||0);if(s===1)G(k,BXg,x,yy+.06,zz-.15,.14,.03,.14,rx||0,ry||0)}
    else G(k,CON,x,yy,zz,.16*s,len,.16*s,q+Math.PI,ry||0)};
   one(EK,1,.28,z);one('dark',.72,.03,z-.15)};
  if(l===0)tip(.55,ey,ez);else if(l===1)tip(-.55,ey,ez);else if(l===2)sym(s=>tip(s*.55,ey,ez));else if(l===3)for(const x of[-.26,0,.26])tip(x,ey,ez);
  else if(l===4)sym(s=>{tip(s*.42,ey,ez);tip(s*.68,ey,ez)});else if(l===5)tip(0,ey,ez);else if(l===6)sym(s=>tip(s*.15,ey,ez));
  else if(l===7)sym(s=>{G(EK,CYg,s*(hs+.05),.25,wb[1]+1.1,.13,1,.13,Math.PI/2);G(EK,t===3?BXg:t===4?HEX:CYg,s*(hs+.05),.25,wb[1]+.55,.1+t*.015,.2,.1+t*.012,Math.PI/2);G('dark',CYg,s*(hs+.05),.25,wb[1]+.44,.09,.03,.09,Math.PI/2)})
  else if(l===8)sym(s=>tip(s*.5,ey+.14,ez,-.5));
  else{const z=hasBox?zb-.05:zb+.12,top=hasBox?yr+.35:Math.max(yb+.5,yt+.6);sym(s=>{const x=s*(hs-.12);G(EK,t===3?BXg:t===4?HEX:CYg,x,(top+.5)/2,z,.1+t*.012,top-.5,.1+(t===2?0:t*.012));G(EK,t===6?CON:CYg,x,top+.08,z-(t===5?.05:0),.16+t*.01,.18,.16+t*.01,t===5?-.5:0);G('dark',CYg,x,top+.18,z,.11,.02,.11)})}}
 // ---- sayap ----
 const y0=hasBox?yr+.05:yt,z0=zt+.12;
 if(d=dec(m.spoiler,'lp')){const i=d[0];if(i===0)B('paint',0,y0+.05,z0+.02,W-.3,.04,.2,.3);else if(i===1)B('paint',0,y0+.06,z0+.08,W-.08,.05,.46,.25);else if(i===2){B('paint',0,y0+.12,z0,W-.3,.2,.05,.25)}
  else if(i===3){B('paint',0,y0+.05,z0+.02,W-.2,.04,.2,.3);B('carb',0,y0+.14,z0-.04,W-.4,.03,.14,.35)}else if(i===4){B('carb',0,y0+.07,z0+.06,W-.14,.05,.36,.32);sym(s=>B('carb',s*(hs-.09),y0+.08,z0+.08,.05,.12,.36))}else sym(s=>B('paint',s*.42,y0+.07,z0+.06,.85,.05,.34,.3,s*.25,s*.09))}
 else if(d=dec(m.spoiler,'sp')){const[dd,hh,e,mt]=d,hy=[.24,.48,.82][hh],z=z0+.14;
  B('carb',0,y0+hy,z,W-.08,.05,.46,-.1);if(dd)B('paint',0,y0+hy+.17,z-.16,W-.12,.04,.24,-.3);
  const top=hy+(dd?.17:0);
  if(e===1)sym(s=>B('carb',s*(hs-.04),y0+hy+(dd?.06:0),z,.04,.2+(dd?.16:0),.52));
  else if(e===2)sym(s=>B('paint',s*(hs-.04),y0+top-.12,z,.05,.44+(dd?.14:0),.66));
  else if(e===3)sym(s=>B('paint',s*(hs-.04),y0+hy+.04,z,.04,.3+(dd?.14:0),.5,.45,0,s*.22));
  sym(s=>{const x=s*(hs-.52);if(mt===0)B('dark',x,y0+hy/2,z-.02,.07,hy,.12);else{B('chrome',x,y0+(hy+.1)/2,z+.24,.05,hy+.1,.08,-.2);B('chrome',x,y0+hy+.1,z+.1,.05,.05,.3)}})}
 // ---- bumper depan ----
 if(d=dec(m.fbump,'fb')){const[b,i,s]=d,hh=[.2,.28,.36][b],dp=[.14,.22,.3][b],y=.22+hh/2,fz=zf+dp/2;
  B('paint',0,y,fz,W+.02+b*.02,hh,dp);const face=zf+dp+.005;
  if(i===0)B('dark',0,y,face,W*.46,hh*.55,.03);else if(i===1)sym(q=>{B('dark',q*(hs-.32),y,face,.36,hh*.6,.03);B('light',q*(hs-.32),y,face+.02,.14,.04,.02)});
  else if(i===2){B('dark',0,y-.02,face,W*.82,hh*.62,.03);for(let k=-2;k<=2;k++)B('carb',k*.3,y-.02,face+.02,.03,hh*.56,.02)}else{B('dark',0,y,face,W*.3,hh*.7,.03);sym(q=>B('dark',q*(hs-.3),y,face,.3,hh*.55,.03,0,0,q*.2))}
  if(s>0){B('carb',0,.19,zf+dp+.04,W+.02,.04,.3+b*.05);sym(q=>B('chrome',q*.6,.28,zf+dp+.12,.02,.18,.02,-.3))}
  if(s===2)sym(q=>{B('carb',q*(hs+.02),y+.04,zf+dp-.04,.2,.03,.3,-.2,q*.4,q*.25);B('carb',q*(hs+.01),y-.06,zf+dp-.02,.16,.03,.26,-.2,q*.4,q*.25)})}
 // ---- bumper belakang ----
 if(d=dec(m.rbump,'rb')){const[b,v,dd]=d,hh=[.3,.38,.44][b],dp=[.14,.18,.24][b],y=.26+hh/2,bz=zt-dp/2;
  B('paint',0,y,bz,W+.02+b*.02,hh,dp);const face=zt-dp-.005;B('dark',0,.3,face,W*(.4+b*.12),.12+b*.03,.04);
  if(v===1)sym(q=>B('dark',q*(hs-.24),y+.02,face,.22,hh*.55,.03));else if(v===2)sym(q=>{for(let k=0;k<3;k++)B('dark',q*(hs-.16-k*.09),y,face,.035,hh*.7,.04,0,0,q*-.25)});
  if(dd===1)sym(q=>B('red',q*(hs-.3),y-hh/2+.07,face-.01,.34,.045,.02));else if(dd===2)A('red',TOg,.5,.36,face-.05,0,0,0,.2,.2,.5)}
 // ---- diffuser ----
 if(d=dec(m.diff,'df')){const n=DF_N[d[0]],len=d[1]?.56:.34;B('carb',0,.19,zt-.1-len/2,W*.8,.04,len,.14);for(let k=0;k<n;k++)B('carb',(k/(n-1)-.5)*W*.72,.25,zt-.12-len/2,.035,.16,len*.85)}
 // ---- side skirt ----
 if(d=dec(m.skirt,'sk')){const[b,t]=d,zc=(wb[0]+wb[1])/2,L=Math.abs(wb[0]-wb[1])-.4-(M.r>.6?.5:0),hh=[.09,.15,.22][b],ww=[.07,.11,.16][b];
  sym(q=>{const x=q*(hs+ww/2-.01),xo=q*(hs+ww);B('carb',x,.3,zc,ww,hh,L);
   if(t===1)for(let k=0;k<3;k++)B('carb',xo,.3,zc-L/2+.18+k*.16,.1,hh+.08,.04,0,q*.35);else if(t===2)for(let k=0;k<4;k++)B('dark',xo,.3,zc-L/2+.2+k*.13,.03,hh*.75,.06,.3);
   else if(t===3)B('chrome',xo,.3+hh/2-.02,zc,.03,.035,L);else if(t===4)B('red',xo,.3-hh/2+.02,zc,.03,.035,L)})}
 // ---- fender ----
 if(d=dec(m.fender,'fd')){const[w,s]=d,e=[.07,.13,.21][w],R=M.r+.09,bx=(M.tw?M.tw/2:hs);
  for(const z of wb)sym(q=>{const x=q*(bx+e/2-.02);
   if(s===0||s===2){for(let k=0;k<=8;k++){const a=k/8*Math.PI;B('paint',x,M.r+Math.sin(a)*R,z+Math.cos(a)*R,e+.05,.09,R*.45,a-Math.PI/2)}if(s===2)for(let k=1;k<8;k++){const a=k/8*Math.PI;CY('chrome',q*(bx+e+.01),M.r+Math.sin(a)*R,z+Math.cos(a)*R,.028,.04,0,0,Math.PI/2)}}
   else if(s===1){B('paint',x,M.r+R,z,e+.06,.11,R*1.5);B('paint',x,M.r+R*.6,z+R*.92,e+.06,.11,R*.95,1.1);B('paint',x,M.r+R*.6,z-R*.92,e+.06,.11,R*.95,-1.1)}
   else{B('paint',x,M.r+R,z,e+.05,.07,R*1.9);B('carb',q*(bx+e*.75),M.r+R+.07,z,e*.6+.03,.05,R*1.4);B('paint',x,M.r+R*.55,z+R,e+.05,.55*R,.08,.4);B('paint',x,M.r+R*.55,z-R,e+.05,.55*R,.08,-.4)}})}
 // ---- kap mesin ----
 const dz=zw-zf,dy=yw-yf,HL=Math.hypot(dz,dy),th=Math.atan2(dz,dy),slope=Math.atan2(dy,-dz);
 const onHood=(k,u,v,off,w,len,t)=>{const f=.5+v,z=zf+dz*f,y=yf+dy*f;B(k,u,y+off,z,w,t,len,slope)};
 if(d=dec(m.hood,'hd')){const[t,f]=d,k=['paint','carb','dark'][f],hl=Math.min(HL,1.6);
  if(t===0){onHood(k,0,0,.11,.46,hl*.4,.09);onHood('dark',0,-hl*.14,.12,.36,.04,.07)}else if(t===1){onHood(k,0,0,.11,W*.55,hl*.45,.1);onHood('dark',0,-hl*.16,.12,W*.45,.05,.07)}
  else if(t===2)sym(q=>{onHood(k,q*.45,0,.11,.3,hl*.42,.09);onHood('dark',q*.45,-hl*.15,.12,.22,.04,.07)});else if(t===3){onHood(k,0,.05,.17,.55,hl*.36,.22);onHood('dark',0,-.14,.2,.44,.05,.13)}
  else if(t===4||t===5){onHood(k,0,0,.065,W*.6,HL*.7,.02);const n=t===4?3:5;sym(q=>{for(let i=0;i<n;i++)onHood('dark',q*W*.18,-.25+i*.5/(n-1),.085,.36,.05,.02)})}
  else if(t===6){onHood(k,0,0,.09,W*.34,HL*.82,.07);onHood(k,0,0,.13,W*.18,HL*.68,.05)}else{onHood(k,0,0,.09,.6,hl*.5,.06);const bz=zf+dz*.5,by=yf+dy*.5+.1;G('chrome',BXg,0,by+.1,bz,.4,.16,.5);G(k,BXg,0,by+.26,bz,.52,.16,.36);for(const x of[-.14,0,.14])G('dark',CYg,x,by+.26,bz+.2,.11,.03,.11,Math.PI/2)}}
 // ---- grill ----
 if(d=dec(m.grill,'gr')){const[p,f]=d,gy=(yf+.3)/2+.04,gz=zf+.055,gw=W*.55,gh=Math.min(.3,Math.max(.2,yf-.5));
  if(p===6)sym(q=>{B('dark',q*.24,gy,gz,.4,gh,.03);for(let i=-2;i<=2;i++)B('chrome',q*.24+i*.07,gy,gz+.02,.018,gh-.05,.02)});
  else{B('dark',0,gy,gz,gw,gh,.03);
   if(p===0)for(let i=0;i<4;i++)B('chrome',0,gy-gh*.33+i*gh*.22,gz+.02,gw-.08,.022,.02);else if(p===1)for(let i=-6;i<=6;i++)B('chrome',i*gw/14,gy,gz+.02,.022,gh-.05,.02);
   else if(p===2){for(let i=-6;i<=6;i++)B('chrome',i*gw/14,gy,gz+.02,.008,gh-.03,.01);for(let j=-2;j<=2;j++)B('chrome',0,gy+j*gh/6,gz+.02,gw-.05,.008,.01)}
   else if(p===3)for(let i=-4;i<=4;i++)for(const a of[-.75,.75])B('chrome',i*gw/11,gy,gz+.02,.012,gh*1.05,.012,0,0,a);
   else if(p===4)for(let i=-5;i<=5;i++)for(let j=-1;j<=1;j++)G('chrome',HEX,i*gw/12+(j&1?gw/24:0),gy+j*gh*.3,gz+.015,.08,.02,.08,Math.PI/2);
   else for(let i=-4;i<=4;i++){G('chrome',OCT,i*gw/10,gy+gh*.22,gz+.03,.09,gh*.5,.04,0,0,Math.PI);G('chrome',OCT,i*gw/10+gw/20,gy-gh*.22,gz+.03,.09,gh*.5,.04)}}
  if(f){const k=['','chrome','paint','red'][f],ww=p===6?.92:gw+.05;sym(q=>{B(k,0,gy+q*(gh/2+.015),gz+.02,ww,.035,.04);B(k,q*ww/2,gy,gz+.02,.035,gh+.06,.04)})}}
 // ---- lampu depan ----
 if(d=dec(m.hl,'hl')){const[s,dd]=d,x0=hs-.38,y=yf-.14,z=zf+.06;sym(q=>{const x=q*x0;B('dark',x,y,z-.015,.5,.21,.03);
   const disc=(k,xx,r,zz)=>G(k,CYg,xx,y,zz,r*2,.04,r*2,Math.PI/2);
   if(s===0){disc('chrome',x,.11,z);disc('light',x,.085,z+.012)}else if(s===1)for(const o of[-.11,.11]){disc('chrome',x+o,.085,z);disc('light',x+o,.062,z+.012)}
   else if(s===2){B('chrome',x,y,z,.4,.17,.03);B('light',x,y,z+.02,.34,.12,.02)}else if(s===3){B('light',x,y+.02,z+.01,.44,.05,.02,0,0,q*.12)}
   else if(s===4){disc('chrome',x,.1,z);disc('dark',x,.075,z+.012);G('light',SPg,x,y,z+.025,.11,.11,.07)}else{G('chrome',HEX,x,y,z,.27,.04,.21,Math.PI/2);G('light',HEX,x,y,z+.02,.19,.03,.15,Math.PI/2)}
   if(dd===1)B('paint',x,y+.09,z+.04,.5,.07,.05,0,0,q*.16);else if(dd===2)B('light',x,y-.13,z+.02,.42,.022,.02);else if(dd===3)A('light',TOg,x,y,z+.035,0,0,0,.28,.19,.3);
   else if(dd===4){for(let i=-1;i<=1;i++)B('chrome',x+i*.13,y,z+.075,.015,.24,.015);B('chrome',x,y,z+.075,.46,.015,.015)}})}
 // ---- lampu belakang ----
 if(d=dec(m.tl,'tl')){const[s,dd]=d,y=Math.max(.5,yt*.68),z=zt-(M.feat&&M.feat.box?.02:.06);sym(q=>{const x=q*(hs-.36);
   const disc=(xx,yy,r)=>G('red',CYg,xx,yy,z-.02,r*2,.04,r*2,Math.PI/2);
   const k=dd===1?'dark':dd===2?'chrome':null;if(k)B(k,x,y,z+.012,.54,s===3?.42:.24,.03);
   if(s===0)B('red',x,y,z-.01,.48,.08,.03);else if(s===1)disc(x,y,.1);else if(s===2){disc(x-.12,y,.08);disc(x+.12,y,.08)}else if(s===3)B('red',q*(hs-.16),y,z-.01,.14,.38,.03);
   else if(s===4){B('red',x,y+.03,z-.01,.44,.07,.03,0,0,q*.3);B('red',x+q*.14,y-.06,z-.01,.18,.07,.03,0,0,q*-.5)}else G('red',HEX,x,y,z-.015,.24,.04,.2,Math.PI/2);
   if(dd===3){B('red',x,y-.14,z-.01,.44,.04,.03);B('red',x,y-.2,z-.01,.3,.025,.03)}})}
 // ---- spion ----
 if(d=dec(m.mirror,'mr')){const[s,f]=d,k=['paint','carb','chrome','dark'][f],mx=hs+.13,my=yw+.14,mz=zw-.12;sym(q=>{const x=q*mx;B('dark',q*(mx-.1),my-.07,mz,.18,.03,.05);
   if(s===0)G(k,SPg,x,my,mz,.22,.19,.18);else if(s===1)B(k,x,my,mz,.24,.19,.11);else if(s===2){B(k,x+q*.02,my+.01,mz-.02,.32,.09,.13,0,q*-.25);B(k,x+q*.16,my+.07,mz-.05,.03,.1,.12)}else{G(k,CYg,x,my,mz,.18,.2,.18,Math.PI/2);G(k,SPg,x,my,mz+.1,.18,.18,.16)}
   B('chrome',x,my,mz-(s===0?.09:.105),.15,.11,.012)})}
 // ---- aksesori atap & roof scoop ----
 const zm=(zr1+zr2)/2,RL=Math.max(.4,zr1-zr2),ry=open?Math.max(yr,yw+.6):yr;
 if(d=dec(m.scoop,'rs')){const[t,s]=d,k=[.7,1,1.4][s],z=zr1-.42;
  if(t===0){B('carb',0,ry+.06*k,z,.5*k,.12*k,.55*k,.18);B('dark',0,ry+.08*k,z+.28*k,.4*k,.08*k,.04)}else if(t===1)sym(q=>{B('paint',q*.34,ry+.06*k,z,.26*k,.12*k,.46*k);B('dark',q*.34,ry+.07*k,z+.23*k,.2*k,.07*k,.04)});
  else if(t===2){G('paint',BXg,0,ry+.09*k,zr2+.35,.07,.18*k,.55*k,-.35)}else{B('dark',0,ry+.1*k,z-.2,.2*k,.2*k,.4);B('carb',0,ry+.22*k,z,.34*k,.16*k,.3*k);B('dark',0,ry+.22*k,z+.16*k,.26*k,.1*k,.03)}}
 if(d=dec(m.roofx,'ra')){const i=d[0],y=ry+.08,L=Math.min(RL,2),rack=()=>{sym(q=>B('dark',q*(hs-.26),y,zm,.06,.08,L));for(let k=0;k<4;k++)B('dark',0,y+.05,zm-L/2+.1+k*(L-.2)/3,W-.44,.04,.07)},t=y+.1;
  if(i<5)rack();
  if(i===1){B('carb',0,t+.14,zm,W*.56,.28,L*.7);B('chrome',0,t+.14,zm+L*.35+.01,W*.4,.05,.02)}else if(i===2){G('dark',TOg,0,t+.08,zm,.8,.8,3,Math.PI/2);G('chrome',CYg,0,t+.06,zm,.28,.1,.28)}
  else if(i===3){B('red',-.3,t+.13,zm,.5,.26,.7);B('tank',.3,t+.1,zm+.15,.5,.2,.5);B('cap',.25,t+.26,zm-.1,.4,.12,.35)}else if(i===4){for(const x of[-.42,0,.42]){B('red',x,t+.2,zm,.3,.4,.18);B('dark',x,t+.43,zm,.12,.06,.06)}}
  else if(i===5){rack();G('amber',SPg,0,t+.08,zm,.62,.09,L*1.25);B('red',0,t+.13,zm,.07,.02,L)}else if(i===6){rack();G('red',SPg,0,t+.14,zm,.55,.3,L*1.3);G('dark',SPg,0,t+.29,zm,.3,.06,.5)}
  else if(i===7){rack();for(const z of[-.42,.42])G('dark',TOg,0,t+.3,zm+z,.56,.56,.7,0,Math.PI/2);B('red',0,t+.4,zm,.05,.05,.8);B('red',0,t+.3,zm+.14,.04,.45,.04,.7);B('red',0,t+.3,zm-.14,.04,.45,.04,-.7)}
  else if(i===8){rack();for(const x of[-.3,-.1,.1,.3])B(x<0?'tank':'red',x,t+.03,zm,.11,.04,L*1.15)}else if(i===9){rack();B('tank',0,t+.12,zm,W*.66,.18,L*.8);G('cap',OCT,0,t+.42,zm,W*.66,.42,L*.8,0,Math.PI/4)}
  else if(i>=10&&i<=12){const n=[4,6,8][i-10],ww=W*.82,z=zr1-.12;B('dark',0,y+.02,z,ww,.07,.09);for(let k=0;k<n;k++)G('light',CYg,-ww/2+(k+.5)*ww/n,y+.12,z+.03,ww/n*.8,.08,ww/n*.8,Math.PI/2)}
  else if(i===13){G('carb',SPg,0,y+.17,zm,W*.58,.34,L*1.05);B('dark',0,y+.02,zm,W*.4,.06,L*.7)}else if(i===14){rack();B('dark',0,t+.05,zm,.9,.12,.9);for(let k=0;k<12;k++)G(['red','amber','light','cap'][k%4],SPg,-.3+(k%4)*.2,t+.17,zm-.25+Math.floor(k/4)*.25,.17,.17,.17)}
  else if(i===15){G('chrome',CYg,0,y+.2,zm,.07,.4,.07);G('light',CNg,0,y+.45,zm,.75,.14,.75,-.9)}else if(i===16){rack();for(const x of[-.35,0,.35]){G('carb',CYg,x,t+.08,zm,.14,L*1.1,.14,Math.PI/2);G('red',CYg,x,t+.08,zm+L*.56,.15,.06,.15,Math.PI/2)}}
  else if(i===17){B('dark',0,y+.06,zm,W*.66,.05,L*.85);for(let a=-1;a<=1;a++)for(let b=-2;b<=2;b++)B('tank',a*W*.21,y+.095,zm+b*L*.16,W*.19,.012,L*.14)}}
 // ---- pelindung depan ----
 if(d=dec(m.bull,'bb')){const i=d[0],z=zf+.3,tube=(k,x,y,w,h2,dp,rz)=>B(k,x,y,z,w,h2,dp||.08,0,0,rz);
  if(i===0){tube('chrome',0,.55,1.1,.08);sym(q=>tube('chrome',q*.45,.42,.07,.3))}else if(i===1||i===2||i===3){const k=i===2?'chrome':'dark';sym(q=>tube(k,q*.55,.62,.1,.66));tube(k,0,.92,1.55,.09);tube(k,0,.5,1.7,.09);if(i===3)for(const x of[-.3,.3]){G('dark',CYg,x,1.06,z,.24,.12,.24,Math.PI/2);G('light',CYg,x,1.06,z+.065,.19,.02,.19,Math.PI/2)}}
  else if(i===4){for(let k=-4;k<=4;k++)tube('dark',k*.19,.68,.045,.62);for(const y of[.38,.98])tube('dark',0,y,1.62,.07)}else if(i===5){tube('chrome',0,.44,W+.1,.1,.1);tube('chrome',0,.62,W*.8,.1,.1)}
  else if(i===6){B('dark',0,.42,zf+.2,W+.04,.3,.3);G('chrome',CYg,0,.45,zf+.38,.18,.6,.18,0,0,Math.PI/2);G('red',TOg,.45,.45,zf+.38,.14,.14,.5)}else if(i===7){sym(q=>{B('amber',q*.6,.42,zf+.34,1.3,.5,.08,0,q*.3);B('dark',q*.6,.18,zf+.36,1.3,.06,.1,0,q*.3)})}
  else if(i===8){sym(q=>{tube('red',q*.62,.6,.09,.7,0,q*.25);tube('red',q*.25,.62,.07,.6,0,q*-.5)});tube('red',0,.94,1.2,.09)}else{sym(q=>tube('dark',q*.38,.62,.09,.82,0,q*.62));tube('dark',0,.36,1.3,.09)}}
 // ---- antena ----
 if(d=dec(m.ant,'an')){const i=d[0],z=zt+.3,x=-(hs-.12),y=hasBox?yr:yt,rod=(xx,len,r)=>{G('dark',CYg,xx,y+len/2,z,r||.02,len,r||.02);G('chrome',SPg,xx,y+len,z,.05,.05,.05)};
  if(i===0)rod(x,.45);else if(i===1)rod(x,1.3);else if(i===2){rod(x,1);rod(-x,1)}else if(i===3)G('paint',OCT,0,ry+.1,zr2+.14,.09,.2,.42,-.2);
  else if(i===4){rod(x,1.3);B('red',x,y+1.18,z-.19,.012,.22,.36)}else if(i===5){rod(x,1.3);for(let a=0;a<4;a++)for(let b=0;b<2;b++)B((a+b)%2?'dark':'light',x,y+1.1+b*.11,z-.07-a*.1,.012,.11,.1)}
  else if(i===6){rod(x,1.1);G('amber',SPg,x,y+1.15,z,.17,.17,.17)}else{rod(x,1.6,.03);G('dark',CYg,x,y+.3,z,.07,.5,.07)}}
 // ---- canard ----
 if(d=dec(m.canard,'cn')){const n=d[0]+1,a=[.12,.28,.46][d[1]];sym(q=>{for(let k=0;k<n;k++)B('carb',q*(hs+.08),.34+k*.14,zf-.14-k*.06,.24,.025,.3-k*.03,-a,q*.3,q*a*.5)})}
 // ---- mud flap ----
 if(d=dec(m.mud,'md')){const hh=d[0]?.46:.28,k=['dark','red','amber','tank'][d[1]],x=(M.tw?M.tw/2:hs)-.12;for(const z of wb)sym(q=>B(k,q*x,M.r*.2+hh/2+.06,z-M.r-.1,.34,hh,.035))}
 // ---- tow hook & aksesori belakang ----
 if(d=dec(m.tow,'tw')){const i=d[0],z=zt-.22;
  if(i<3){const k=['red','tank','amber'][i];A(k,TOg,.6,.34,z-.06,0,0,0,.2,.2,.6);B(k,.6,.34,z+.04,.07,.07,.14)}else if(i===3){B('red',-.55,.4,z,.09,.3,.03);A('red',TOg,-.55,.22,z,0,0,0,.14,.14,.4)}
  else if(i===4){B('dark',0,.3,z-.05,.16,.12,.3);G('chrome',SPg,0,.42,z-.18,.14,.14,.14)}else if(i===5){B('dark',0,.34,z,.3,.16,.05);B('red',0,.34,z-.04,.2,.09,.03)}
  else if(i===6){const top=hasBox?yr:Math.max(yb+.6,yt+.4);sym(q=>B('chrome',.35+q*.18,(top+.45)/2,z,.045,top-.45,.045));for(let y=.55;y<top;y+=.24)B('chrome',.35,y,z,.34,.035,.035)}
  else if(i===7){G('dark',TOg,0,Math.max(.7,yt-.12),z,.72,.72,3.4);G('chrome',CYg,0,Math.max(.7,yt-.12),z,.3,.12,.3,Math.PI/2)}else if(i===8){sym(q=>{B('red',q*.5,.72,z,.3,.42,.16);B('dark',q*.5,.97,z,.12,.07,.07)})}
  else{B('cap',0,.66,z,.05,1.1,.05,0,0,1.2);B('dark',.54,.86,z,.2,.26,.04,0,0,1.2);B('amber',0,.62,z-.05,.05,1.1,.05,0,0,-1.2);B('dark',-.5,.8,z-.05,.3,.16,.05,0,0,-1.2)}}
 // ---- hiasan kap ----
 if(d=dec(m.orn,'or')){const i=d[0],z=zf-.28,y=yf+dy*(.28/(zf-zw||1))+.1;G('chrome',CYg,0,y,z,.07,.07,.07);const t=y+.1;
  if(i===0){for(let k=0;k<5;k++)B('amber',Math.sin(k*1.2566)*.055,t+Math.cos(k*1.2566)*.055,z,.035,.11,.025,0,0,-k*1.2566)}else if(i===1)G('chrome',SPg,0,t,z,.14,.14,.14);
  else if(i===2)sym(q=>{for(let k=0;k<3;k++)B('chrome',q*(.06+k*.05),t+k*.02,z-k*.03,.1,.018,.09-k*.02,0,0,q*.35)});else if(i===3)sym(q=>G('light',OCT,q*.1,t+.04,z,.07,.2,.07,0,0,-q*.7));
  else if(i===4){G('amber',CYg,0,t-.03,z,.17,.05,.17);for(let k=0;k<5;k++)G('amber',OCT,Math.sin(k*1.2566)*.07,t+.04,z+Math.cos(k*1.2566)*.07,.05,.1,.05)}else if(i===5)G('paint',OCT,0,t+.02,z-.05,.05,.17,.28,-.35);
  else if(i===6){B('chrome',0,t+.04,z,.015,.2,.015);B('red',.07,t+.1,z,.13,.08,.012)}else if(i===7){G('amber',SPg,0,t,z,.18,.13,.22);G('amber',SPg,0,t+.1,z+.07,.11,.11,.11);B('red',0,t+.09,z+.14,.05,.03,.06)}
  else if(i===8)A('chrome',TOg,0,t+.05,z,0,0,0,.18,.18,.4);else{G('tank',OCT,0,t+.07,z,.13,.12,.13);G('tank',OCT,0,t-.04,z,.13,.1,.13,Math.PI)}}
 // ---- tutup tangki, gagang, talang/visor ----
 if(d=dec(m.fuel,'fu')){const i=d[0],x=hs+.012,y=Math.min(M.belt,yf,yt)-.12,z=wb[1]-.1,k=['chrome','dark','red','carb','amber','chrome'][i];
  if(i===3)B(k,x,y,z,.035,.2,.22);else G(k,i===5?HEX:CYg,x,y,z,i===4?.26:.2,.035,i===4?.26:.2,0,0,Math.PI/2);G(i===2?'light':'dark',CYg,x+.02,y,z,.07,.02,.07,0,0,Math.PI/2)}
 if(d=dec(m.handle,'gp')){const i=d[0],k=['chrome','carb','dark','amber','red','chrome'][i],y=Math.min(M.belt,yf,yt)+.1;sym(q=>{for(const z of[.18,-.88]){const x=q*(hs+.035);if(i===5)G(k,SPg,x,y,z,.08,.09,.09);else B(k,x,y,z,.04,i===1?.06:.045,i===0?.34:.26)}})}
 if(d=dec(m.visor,'vs')){const i=d[0];if(i<2&&!open)sym(q=>B(i?'chrome':'dark',q*(hs-.03),yr-.04,zm,.09,.035,RL));else if(i<4&&!open)B(i===2?'paint':'carb',0,yr+.01,zr1+.1,W-.22,.04,.3,.28);
  else if(i>3&&!open){const n=6;for(let k=0;k<n;k++){const f=(k+.6)/(n+.4);B(i===4?'dark':'chrome',0,yr+(yb-yr)*f+.06,zr2+(zb-zr2)*f,W-.34,.025,.09,-.1)}}}
 // ---- neon kolong ----
 if(d=dec(m.glow,'ng')){const L=zf-zt-.3,zc=(zf+zt)/2;sym(q=>B('glow',q*(hs-.14),.2,zc,.1,.05,L-.4));sym(q=>B('glow',0,.2,zc+q*(L/2-.1),W-.4,.05,.1));B('halo',0,.07,zc,W+.7,.012,L+.8)}
};
/* material tambahan yang dipakai K.parts */
K.materials=m=>{const d=dec(m.exc,'c'),g=dec(m.glow,'ng'),c=g?NEON[g[0]][1]:'#2a7bff';
 return{exc:d?new_(EXC[d[0]][1]):null,amber:lam('#ffb31a'),glow:basic(c),halo:MATS['h'+c]||(MATS['h'+c]=new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.28,depthWrite:false,blending:THREE.AdditiveBlending}))}};
const new_=c=>MATS['e'+c]||(MATS['e'+c]=new THREE.MeshPhongMaterial({color:c,specular:0xffffff,shininess:100}));

/* ---------- kaca film, pelat, cakram, dop velg (dipasang setelah bodi) ---------- */
const PLATES=['MT 1','BOS','NGEBUT','JUARA','SULTAN','DRIFT','GAS 77','SANTUY','BALAP','MANTAP','RAJA 1','NAGA 88'],PTEX={};
K.after=(body,wheels,M,m,G3,h)=>{const[zf,yf,,,,,,,,zt,yt]=M.prof;
 // kaca film: tukar material kaca bodi (bisa dikembalikan)
 const d=dec(m.tint,'tn'),cur=body.userData.curGlass||h.glass;let want=h.glass;
 if(d){const t=TINT[d[0]];want=MATS['t'+d[0]]||(MATS['t'+d[0]]=new THREE.MeshPhongMaterial({color:t[1],transparent:true,opacity:t[2],specular:0xffffff,shininess:150,depthWrite:false}))}
 if(cur!==want){body.traverse(o=>{if(o.isMesh&&o.material===cur)o.material=want});body.userData.curGlass=want}
 const p=dec(m.plate,'pl');
 if(p){const t=PLATES[p[0]];if(!PTEX[t]){const c=document.createElement('canvas');c.width=256;c.height=72;const x=c.getContext('2d');x.fillStyle=p[0]%3===0?'#f4f4f4':p[0]%3===1?'#14161a':'#ffd23f';x.fillRect(0,0,256,72);x.strokeStyle=x.fillStyle=p[0]%3===1?'#f4f4f4':'#14161a';x.lineWidth=5;x.strokeRect(4,4,248,64);x.font='bold 42px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(t,128,38);const tx=new THREE.CanvasTexture(c);PTEX[t]=new THREE.MeshBasicMaterial({map:tx})}
  const geo=K._pg||(K._pg=new THREE.PlaneGeometry(.66,.19));for(const[z,ry,y]of[[zf+.34,0,.4],[zt-.3,Math.PI,Math.max(.5,(yt+.3)/2)]]){const o=new THREE.Mesh(geo,PTEX[t]);o.position.set(0,y,z);o.rotation.y=ry;G3.add(o)}}
 // cakram rem & dop: simetris terhadap poros sehingga aman ikut berputar
 const ds=dec(m.disc,'ds'),cp=dec(m.cap,'cp');
 wheels.forEach((w,i)=>{if(w.userData.kx){w.remove(w.userData.kx);w.userData.kx=null}if(!ds&&!cp)return;const sd=i<2?-1:1,g=new THREE.Group(),rr=.27+.035*m.sz;
  const add=(geo,mt,x,y,z,sx,sy,sz,rx,ry,rz)=>{const o=new THREE.Mesh(geo,mt);o.position.set(x*sd,y,z);o.scale.set(sx,sy,sz);o.rotation.set(rx||0,ry||0,rz||0);g.add(o)};
  if(ds){const c=NEON[ds[0]][1];add(h.TOg,basic(c),.212,0,0,rr*1.25,rr*1.25,rr*1.6,0,Math.PI/2);add(h.TOg,basic(c),.212,0,0,rr*.8,rr*.8,rr*1.4,0,Math.PI/2)}
  if(cp){const k=cp[0],mt=[h.chrome,lam('#14161a'),lam('#d4182f'),lam('#d4af37'),h.chrome,h.chrome,lam('#8b929c'),h.chrome,basic('#2a7bff'),lam('#ffd23f')][k];
   if(k<4)add(h.SPg,mt,.215,0,0,.09,.17,.17);else if(k===4||k===5){const n=k===4?2:3;for(let j=0;j<n;j++){const a=j/n*Math.PI*(n===2?1:2);add(h.BXg,mt,.25,n===2?0:Math.cos(a)*.1,n===2?0:Math.sin(a)*.1,.03,n===2?.5:.24,.06,a)}}
   else if(k===6)add(HEX||(HEX=new THREE.CylinderGeometry(.5,.5,1,6)),mt,.23,0,0,.19,.07,.19,0,0,Math.PI/2);else if(k===7)add(h.CNg,mt,.3,0,0,.11,.2,.11,0,0,-Math.PI/2*sd);else if(k===8)add(h.TOg,mt,.23,0,0,.22,.22,.5,0,Math.PI/2);else for(let j=0;j<5;j++){const a=j/5*Math.PI*2;add(h.BXg,mt,.235,Math.cos(a)*.06,Math.sin(a)*.06,.025,.13,.035,a)}}
  w.add(g);w.userData.kx=g})};
})();
