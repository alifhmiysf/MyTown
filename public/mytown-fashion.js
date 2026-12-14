/* MyTown — sistem fashion (Three.js r128): 70 model pakaian, 12 model kacamata, 14 model sepatu.
   Dimuat SEBELUM script game. Semua pakaian dibangun dari geometri prosedural yang menempel pada rig human()
   (body, head, sL/sR, eL/eR, hL/hR, kL/kR) sehingga ikut semua animasi. Geometri di-cache per model+gender;
   material dimiliki per karakter dan hanya diganti warnanya (tidak ada kebocoran saat ganti baju berulang). */
(function(){'use strict';
const F=window.MT_FASHION={};
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,PI=Math.PI;

/* ================================================================ KATALOG ================================================================ */
const ITEMS=[],BY=new Map();
function add(id,slot,cat,model,name,color,price,g,extra){const it=Object.assign({id,slot,cat,model,name,color,price,g:g||'u'},extra||{});ITEMS.push(it);BY.set(id,it);return it}
const S=(id,m,n,c,p,g,x)=>add(id,'shirt','top',m,n,c,p,g,x),O=(id,m,n,c,p,g,x)=>add(id,'outer','outer',m,n,c,p,g,x),B=(id,m,n,c,p,g,x)=>add(id,'pants','bottom',m,n,c,p,g,x),D=(id,m,n,c,p,g,x)=>add(id,'full','dress',m,n,c,p,g,x);
/* atasan (24) */
S('top-tee','t_regular','Kaos Regular','#e7675b',38000);
S('top-tee-over','t_oversize','Kaos Oversized','#e9e4d6',52000);
S('top-vneck','t_vneck','Kaos V-Neck','#2f4858',40000);
S('top-raglan','t_raglan','Kaos Raglan','#f1efe9',48000);
S('top-tee-long','t_long','Kaos Lengan Panjang','#7a2e3c',48000);
S('top-polo','polo','Polo Shirt','#2e7d5b',65000);
S('top-polo-long','polo_long','Polo Lengan Panjang','#27466e',72000);
S('top-kemeja-formal','sh_formal','Kemeja Formal','#f4f6f8',95000,'u',{formal:1});
S('top-kemeja-kasual','sh_casual','Kemeja Kasual Lengan Gulung','#7fa6c9',85000);
S('top-flanel','sh_flannel','Kemeja Flanel Kotak','#a8323a',90000);
S('top-camp','sh_camp','Kemeja Pantai Camp Collar','#e8a75c',78000);
S('top-shanghai','sh_mandarin','Kemeja Kerah Shanghai','#e6dccb',88000);
S('top-hoodie','hoodie','Hoodie Klasik','#80858f',85000);
S('top-hoodie-over','hoodie_over','Hoodie Oversized','#c9b8a0',115000);
S('top-hoodie-up','hoodie_up','Hoodie Tudung Terpasang','#3f7a55',125000);
S('top-sweatshirt','sweatshirt','Sweatshirt Crewneck','#8a9bb8',80000);
S('top-sweater','sweater_knit','Sweater Rajut Kepang','#d9c7a3',120000);
S('top-turtle','sweater_turtle','Sweater Turtleneck','#2a2c31',110000);
S('top-tank','tank','Tank Top','#f0c53a',28000);
S('top-basket','tank_sport','Jersey Basket','#5b3f9a',70000);
S('top-crop','crop_tee','Crop Top Kaos','#e58fb0',45000,'f');
S('top-offsh','crop_off','Crop Off-Shoulder','#f3efe8',60000,'f');
S('top-blouse','blouse','Blus Lengan Balon','#f0d7d2',92000,'f');
S('top-jersey','jersey','Jersey Bola','#c0392b',75000);
/* outerwear (16) */
O('out-denim','jk_denim','Jaket Denim','#3f6996',145000);
O('out-bomber','jk_bomber','Jaket Bomber','#4d5a3a',175000);
O('out-leather','jk_leather','Jaket Kulit Biker','#24201f',320000);
O('out-varsity','jk_varsity','Jaket Varsity','#8f2432',210000);
O('out-puffer','jk_puffer','Jaket Puffer','#e0a526',230000);
O('out-wind','jk_wind','Windbreaker Bertudung','#1f8a8a',160000);
O('out-track','jk_track','Jaket Training','#1d2b52',135000);
O('out-blazer','blazer','Blazer','#35405c',260000,'u',{formal:1});
O('out-blazer2','blazer_double','Blazer Double-Breasted','#6b4a3a',295000,'u',{formal:1});
O('out-jas','jas','Jas Formal','#1c1f27',380000,'u',{formal:1});
O('out-cardigan','cardigan','Cardigan Rajut','#b0705a',130000);
O('out-cardigan-long','cardigan_long','Cardigan Panjang','#8e8a86',165000);
O('out-vest','vest_formal','Rompi Formal','#4a4f5c',140000,'u',{formal:1});
O('out-vest-puffer','vest_puffer','Rompi Puffer','#2b4a68',150000);
O('out-trench','coat_trench','Trench Coat','#c2a577',340000);
O('out-wool','coat_wool','Coat Wol Panjang','#4b4f57',360000);
/* bawahan (21) */
B('bot-straight','jeans_straight','Jeans Straight','#34507f',85000);
B('bot-skinny','jeans_skinny','Jeans Skinny','#22304a',85000);
B('bot-flare','jeans_flare','Jeans Cutbray','#4a6fa5',95000);
B('bot-wide','jeans_wide','Jeans Wide-Leg','#6f8fb8',98000);
B('bot-cargo','cargo','Celana Cargo','#4d5a3a',90000);
B('bot-formal','trousers','Celana Bahan Formal','#23262e',110000,'u',{formal:1});
B('bot-chino','chino','Celana Chino','#b69b6b',75000);
B('bot-jogger','jogger','Jogger Pants','#565b66',70000);
B('bot-track','trackpants','Celana Training Strip','#15181f',68000);
B('bot-short','shorts','Celana Pendek','#b9a374',40000);
B('bot-bermuda','bermuda','Celana Bermuda','#6a7d8c',55000);
B('bot-sport','sportshorts','Celana Pendek Olahraga','#1f6fb2',42000);
B('bot-cargo-short','cargoshorts','Cargo Pendek','#8a7a55',62000);
B('bot-culotte','culottes','Kulot','#a4553f',72000,'f');
B('bot-legging','leggings','Legging','#1a1b20',45000);
B('bot-skirt-mini','skirt_mini','Rok Mini','#7b415b',55000,'f');
B('bot-skirt-pencil','skirt_pencil','Rok Span Pensil','#2b2f3a',78000,'f',{formal:1});
B('bot-skirt-pleat','skirt_pleated','Rok Lipit','#35507a',82000,'f');
B('bot-skirt-midi','skirt_aline','Rok A-Line Midi','#c58a3d',80000,'f');
B('bot-skirt-maxi','skirt_maxi','Rok Maxi Susun','#7d5a9b',105000,'f');
B('bot-skirt-wrap','skirt_wrap','Rok Lilit Asimetris','#2e7d70',88000,'f');
/* dress & setelan (9) */
D('dr-casual','dress_casual','Dress Kasual Tali','#f08a6e',140000,'f');
D('dr-tee','dress_tee','T-Shirt Dress','#5b9fbb',120000,'f');
D('dr-shirt','dress_shirt','Shirt Dress Sabuk','#8aa37b',165000,'f');
D('dr-gown','dress_gown','Gaun Malam Panjang','#7a1f3d',480000,'f',{formal:1});
D('dr-cocktail','dress_cocktail','Dress Koktail','#1f3b73',320000,'f',{formal:1});
D('dr-cheongsam','dress_cheongsam','Dress Cheongsam','#b3232f',300000,'f',{formal:1});
D('dr-suit','suit_full','Jas Lengkap (Jas, Dasi, Celana)','#232a3d',620000,'u',{formal:1});
D('dr-tux','tuxedo','Tuksedo Dasi Kupu-Kupu','#15161b',700000,'u',{formal:1});
D('dr-overall','overall','Overall Jumpsuit','#3d6a94',190000);
F.CLOTHING_COUNT=ITEMS.length;
/* id lama tetap dikenali (penyimpanan pemain tidak rusak); tidak dijual lagi */
const L=(id,slot,model,name,color,price)=>add(id,slot,slot==='shirt'?'top':'bottom',model,name,color,price,'u',{legacy:1});
L('shirt-denim','shirt','sh_casual','Kemeja Denim','#3978a8',45000);L('shirt-coral','shirt','t_regular','Kaos Coral','#e7675b',38000);
L('shirt-tee-white','shirt','t_regular','Kaos Putih','#eef0f2',30000);L('shirt-tee-black','shirt','t_regular','Kaos Hitam','#1f2227',30000);
L('shirt-long-maroon','shirt','t_long','Lengan Panjang Maroon','#7a2e3c',48000);L('shirt-hoodie-grey','shirt','hoodie','Hoodie Abu','#80858f',85000);
L('shirt-hoodie-green','shirt','hoodie','Hoodie Hijau','#3f7a55',85000);L('shirt-tank-yellow','shirt','tank','Tank Top Kuning','#f0c53a',28000);
L('pants-olive','pants','chino','Celana Olive','#596b42',52000);L('pants-sand','pants','chino','Celana Sand','#b69b6b',49000);
L('pants-jeans-blue','pants','jeans_straight','Jeans Biru','#34507f',60000);L('pants-black','pants','trousers','Celana Hitam','#1d2026',55000);
L('pants-cargo-green','pants','cargo','Celana Cargo Hijau','#4d5a3a',70000);L('pants-short-khaki','pants','shorts','Celana Pendek Khaki','#b9a374',35000);
L('pants-short-red','pants','shorts','Celana Pendek Merah','#b8403d',35000);
/* kacamata (12 model) */
const G=(id,model,name,color,lens,price,extra)=>add(id,'glasses','glasses',model,name,color,price,'u',Object.assign({lens},extra));
G('gl-round','round','Bulat (Round)','#2a2320','#bfe3f2',60000);G('gl-square','square','Kotak (Square)','#1f2126','#bfe3f2',60000);
G('gl-rect','rectangle','Persegi Panjang','#3a4252','#cfe8f5',55000);G('gl-aviator','aviator','Aviator','#c9a04a','#4a5a3a',95000);
G('gl-wayfarer','wayfarer','Wayfarer','#111216','#2b3038',90000);G('gl-cateye','cateye','Cat-Eye','#8a1f3d','#d9c2e8',85000);
G('gl-oval','oval','Oval','#6b4a2f','#cfe8f5',58000);G('gl-rimless','rimless','Tanpa Bingkai (Rimless)','#b9c0c9','#bfe3f2',110000);
G('gl-halfrim','halfrim','Half-Rim','#23262e','#cfe8f5',75000);G('gl-sport','sport','Sport Wraparound','#d4373a','#1d6fae',120000);
G('gl-sun','sunglasses','Sunglasses Klasik','#1b1c22','#15171d',80000);G('gl-oversized','oversized','Oversized','#4a2b22','#7a5340',105000);
G('glasses-amber','sunglasses','Kacamata Amber','#a46f29','#5a3a14',27000,{legacy:1});G('glasses-night','sunglasses','Kacamata Night','#14161f','#14161f',32000,{legacy:1});
G('glasses-round-gold','round','Kacamata Bulat Emas','#d6ad45','#bfe3f2',40000,{legacy:1});G('glasses-round-black','round','Kacamata Bulat Hitam','#22252c','#bfe3f2',38000,{legacy:1});
/* jam tangan (sistem lama) */
for(const[id,name,color,face,price]of[['watch-sport','Jam Tangan Sport','#23262e','#7fd0ff',65000],['watch-gold','Jam Tangan Emas','#d4a63a','#fff3c9',140000],['watch-silver','Jam Tangan Perak','#b9c0c9','#f4f7fa',95000]])add(id,'watch','acc','watch',name,color,price,'u',{face});
/* sepatu (14 model) */
const H=(id,model,name,color,price,g,extra)=>add(id,'feet','shoes',model,name,color,price,g,extra);
H('sh-sneaker','sneaker','Sneakers','#eceef0',95000);H('sh-running','running','Running Shoes','#2f7fd4',140000);
H('sh-hightop','hightop','High-Top Sneakers','#c4373a',150000);H('sh-lowtop','lowtop','Low-Top Sneakers','#22252c',90000);
H('sh-boots','boots','Boots','#6b4a2f',180000);H('sh-chelsea','chelsea','Chelsea Boots','#3a2a22',210000);
H('sh-leather','derby','Sepatu Kulit Formal','#1d1715',230000);H('sh-loafer','loafer','Loafers','#7a4a2a',170000);
H('sh-oxford','oxford','Oxford Shoes','#4a2418',250000);H('sh-sandal','sandal','Sandal Gunung','#4a4d55',55000);
H('sh-slide','slide','Sandal Slide','#1f2227',45000);H('sh-heels','heels','High Heels','#b3232f',220000,'f');
H('sh-flats','flats','Flat Shoes','#d99aa5',110000,'f');H('sh-sport','sportshoe','Sepatu Olahraga (Stud)','#d9f23a',160000);
for(const[id,model,name,color,price]of[['shoe-sneaker-white','sneaker','Sneaker Putih','#eceef0',75000],['shoe-sneaker-red','sneaker','Sneaker Merah','#c4373a',75000],['shoe-boots-brown','boots','Boot Cokelat','#6b4a2f',110000],['sandal-black','sandal','Sandal Hitam','#2a2c31',30000],['sandal-brown','sandal','Sandal Cokelat','#8a6238',32000]])H(id,model,name,color,price,'u',{legacy:1});
F.ITEMS=ITEMS;F.get=id=>BY.get(id);F._geom=(it,f)=>geomFor(it,f);
F.SLOTS=['shirt','pants','outer','full','glasses','watch','feet'];
F.PALETTE=['#f4f6f8','#1d1f25','#6b7280','#8a5a3c','#c2a577','#c0392b','#e7675b','#e58fb0','#8a1f3d','#e0a526','#f0c53a','#2e7d5b','#4d5a3a','#1f8a8a','#3978a8','#27466e','#5b3f9a','#b878c7'];
F.colorsFor=it=>{const out=[it.color];let h=0;for(const ch of it.id)h=(h*31+ch.charCodeAt(0))>>>0;
 for(let i=0;out.length<9&&i<40;i++){const c=F.PALETTE[(h+i*5)%F.PALETTE.length];if(!out.includes(c))out.push(c)}return out};
F.hex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c.toLowerCase():null;
/* aturan pakai: dress/setelan menggantikan atasan+bawahan; atasan/bawahan melepas dress; outer boleh di atas atasan atau dress (bukan di atas setelan jas) */
F.equip=(worn,id)=>{const it=BY.get(id);if(!it)return worn;const s=it.slot;worn[s]=id;
 if(s==='full'){worn.shirt=worn.pants=null;if(worn.outer&&/suit_full|tuxedo/.test(it.model))worn.outer=null}
 else if(s==='shirt'||s==='pants')worn.full=null;
 else if(s==='outer'){const f=BY.get(worn.full);if(f&&/suit_full|tuxedo/.test(f.model))worn.full=null}
 return worn};

/* ================================================================ GEOMETRI ================================================================ */
let T=null;
function fromGrid(nu,nv,fn,closed,flip){ // fn(u,v) -> [x,y,z]
 const pos=[],idx=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const p=fn(i/nu,j/nv);pos.push(p[0],p[1],p[2])}
 const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i,b=a+1,c=a+w,d=c+1;if(flip)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
 if(closed){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*w,b=a+nu,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}
 return g}
function table(t,y){if(y<=t[0][0])return t[0];for(let i=1;i<t.length;i++)if(y<=t[i][0]){const a=t[i-1],b=t[i],k=(y-a[0])/(b[0]-a[0]||1);return a.map((v,j)=>lerp(v,b[j],k))}return t[t.length-1]}
/* tube lewat titik-titik */
function tube(pts,r,closed,seg,rad,sharp){const V=pts.map(p=>new T.Vector3(p[0],p[1],p[2]));let c;
 if(sharp){c=new T.CurvePath();for(let i=0;i<V.length-1;i++)c.add(new T.LineCurve3(V[i],V[i+1]));if(closed)c.add(new T.LineCurve3(V[V.length-1],V[0]))}else c=new T.CatmullRomCurve3(V,!!closed);
 return new T.TubeGeometry(c,seg||Math.max(8,pts.length*3),r,rad||6,!!closed)}
function xf(geo,x,y,z,rx,ry,rz,sx,sy,sz){geo.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx||0,ry||0,rz||0)),new T.Vector3(sx||1,sy===undefined?1:sy,sz===undefined?1:sz)));return geo}
const box=(w,h,d,x,y,z,rx,ry,rz)=>xf(new T.BoxGeometry(w,h,d),x,y,z,rx,ry,rz);
const ball=(r,x,y,z,sx,sy,sz)=>xf(new T.SphereGeometry(r,10,7),x,y,z,0,0,0,sx,sy,sz);
function merge(list){const pos=[],nor=[];for(const g of list){const n=g.index?g.toNonIndexed():g,p=n.attributes.position.array,q=n.attributes.normal.array;for(let i=0;i<p.length;i++){pos.push(p[i]);nor.push(q[i])}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.computeBoundingSphere();return g}

/* profil badan dasar [y, rx, rz] (sama dengan mesh human()) */
const PRO={m:[[.985,.15,.15],[1.03,.162,.162],[1.1,.158,.158],[1.2,.162,.162],[1.3,.172,.172],[1.4,.19,.19],[1.48,.215,.215],[1.53,.205,.205],[1.575,.13,.13],[1.595,.06,.06],[1.63,.055,.055]].map(r=>[r[0],r[1]*1.12,r[2]*.7]),
 f:[[.985,.14,.14],[1.03,.15,.15],[1.1,.132,.132],[1.18,.118,.118],[1.23,.114,.114],[1.3,.128,.128],[1.37,.146,.146],[1.44,.158,.158],[1.5,.182,.182],[1.535,.17,.17],[1.568,.13,.13],[1.585,.09,.09],[1.595,.05,.05],[1.63,.05,.05]].map(r=>[r[0],r[1]*1.04,r[2]*.7])};

/* ---------------------------------------------------------------- pembangun pakaian ---------------------------------------------------------------- */
function Builder(female){this.F=female;this.P=[];this.dyn=[];this.cov={torso:false,arm:0,leg:0,pelvis:false,neck:false,hair:false};this.roles={}}
const BP=Builder.prototype;
BP.add=function(par,role,geo){this.P.push({par,role,geo});return this};
BP.both=function(par,role,fn){for(const[sd,s]of[[-1,'L'],[1,'R']])this.add(par+s,role,fn(sd));return this};
BP.both1=function(par,role,fn){for(const[sd,s]of[[-1,'L'],[1,'R']])for(const g of[].concat(fn(sd)))this.add(par+s,role,g);return this};
/* titik permukaan badan pada sudut a (0 = depan) dan tinggi y */
BP.surf=function(o,y,a,off){
 const base=table(PRO[this.F?'f':'m'],y),chest=table(PRO[this.F?'f':'m'],1.44);let rx=base[1],rz=base[2];
 if(o.box&&y<1.44){rx=lerp(rx,Math.max(rx,chest[1]),o.box);rz=lerp(rz,Math.max(rz,chest[2]),o.box)}
 if(y<1.01){const k=clamp((1.01-y)/.05,0,1);rx=Math.max(rx,lerp(rx,this.F?.183:.185,k));rz=Math.max(rz,lerp(rz,this.F?.142:.12,k))}
 let e=o.ease===undefined?.012:o.ease;
 if(y>1.54)e*=clamp((1.6-y)/.06,.25,1);
 if(o.flare&&y<1.2)e+=o.flare*(1.2-y)/.25;
 if(o.ribs&&o.ribs(y,a))e+=o.ribs(y,a);
 rx+=e+(off||0);rz+=e+(off||0);
 if(y>1.575){rx=Math.max(rx,.064+(off||0));rz=Math.max(rz,.06+(off||0))}
 const x=rx*Math.sin(a);let z=rz*Math.cos(a);
 if(this.F&&z>0){const yl=y-1.3,bx=Math.min(1,Math.abs(x)/.075);z*=1+.2*Math.exp(-Math.pow((yl-.075)/.06,2))*(o.box?.6+.4*bx:bx)}
 return[x,y,z]};
/* kulit pakaian badan. o: hem, top(a), gap(y)=setengah sudut bukaan depan, ease, box, flare, ribs(y,a) */
BP.torso=function(role,o){
 const top=o.top||(a=>1.597-.022*Math.max(0,Math.cos(a))),hem=o.hem===undefined?.975:o.hem,bot=typeof hem==='function'?hem:()=>hem;
 this.add('body',role,fromGrid(40,22,(u,v)=>{let a,y,g=0;
  if(o.gap){let q=-PI+u*2*PI;y=lerp(bot(q),top(q),v);g=o.gap(y);a=g+u*(2*PI-2*g);y=lerp(bot(a),top(a),v)}
  else{a=-PI+u*2*PI;y=lerp(bot(a),top(a),v)}
  return this.surf(o,y,a)},!o.gap));
 this.cov.torso=true;this.last=o;return this};
/* tempelan di permukaan badan: sudut a0..a1 (bisa fungsi y), tinggi y0..y1 */
BP.patch=function(role,a0,a1,y0,y1,off,o,nu,nv){o=o||this.last||{};const A0=typeof a0==='function'?a0:()=>a0,A1=typeof a1==='function'?a1:()=>a1,Y0=typeof y0==='function'?y0:()=>y0,Y1=typeof y1==='function'?y1:()=>y1;
 return this.add('body',role,fromGrid(nu||6,nv||8,(u,v)=>{let y=lerp(Y0(u),Y1(u),v);const a=lerp(A0(y),A1(y),u);return this.surf(o,y,a,off===undefined?.004:off)}))};
BP.band=function(role,y0,y1,off,o){o=o||this.last||{};const g=o.gap;return this.patch(role,g?(y=>g(y)):-PI,g?(y=>2*PI-g(y)):PI,y0,y1,off,o,36,2)};
BP.strip=function(role,a,w,y0,y1,off,o){const r=.13;return this.patch(role,a-w/2/r,a+w/2/r,y0,y1,off,o,2,12)};
BP.dot=function(role,a,y,r,off,o){const p=this.surf(o||this.last||{},y,a,off===undefined?.006:off);return this.add('body',role,ball(r||.009,p[0],p[1],p[2],1,1,.55))};
BP.buttons=function(role,ys,a,o){for(const y of ys)this.dot(role,a||0,y,.0095,.007,o);return this};
BP.seam=function(role,pts,r){return this.add('body',role,tube(pts,r||.004,false,16,5))};
/* lengan. o: len = 'cap'|'short'|'elbow'|'34'|'long', ease, end (tambah radius ujung), puff, cuff (role), stripe (role), roll */
BP.sleeves=function(role,o){o=o||{};const as=this.F?.9:1.16,len=o.len||'short',e=o.ease===undefined?.009:o.ease;
 const UP=[[-.3,.04],[-.18,.046],[-.08,.055],[0,.058]],FO=[[-.27,.026],[-.2,.032],[-.07,.042],[0,.04]];
 const ul={cap:.085,short:.17,elbow:.3}[len]||.3,fl=len==='long'?.255:len==='34'?.13:0;
 const total=ul+fl,rad=(base,d)=>base*as+e+(o.end||0)*Math.pow(clamp(d/total,0,1),2)+(o.puff||0)*Math.exp(-Math.pow((d/total-(o.puffAt===undefined?.45:o.puffAt))/.3,2));
 const tubeAt=(y0,y1,tb,d0,cap,extra)=>fromGrid(14,cap?14:10,(u,v)=>{const a=u*2*PI;let y,r;
  if(cap){if(v<.68){y=lerp(y1,y0,v/.68);r=rad(table(tb,y)[1],d0-y)}else{const t=(v-.68)/.32*PI/2,rr=rad(table(tb,0)[1],d0)+(o.shoulder||.006);y=Math.sin(t)*rr*.85;r=Math.cos(t)*rr}}
  else{y=lerp(y1,y0,v);r=rad(table(tb,y)[1],d0-y)}
  return[Math.sin(a)*(r+(extra||0)),y,Math.cos(a)*(r+(extra||0))]},true);
 this.both('s',role,()=>tubeAt(0,-ul,UP,0,true));
 if(fl){this.both('e',role,()=>tubeAt(0,-fl,FO,ul,false));this.both('e',role,()=>ball(rad(.0405,ul),0,0,0))}
 const endPar=fl?'e':'s',endY=fl?-fl:-ul,endR=rad(table(fl?FO:UP,endY)[1],total);
 if(o.cuff)this.both(endPar,o.cuff,()=>xf(new T.CylinderGeometry(endR+.004,endR+.004,o.cuffH||.032,14,1,true),0,endY+(o.cuffH||.032)/2,0));
 if(o.roll)this.both(endPar,o.roll,()=>xf(new T.TorusGeometry(endR+.004,.012,7,16),0,endY+.008,0,PI/2));
 if(o.stripe)this.both1('s',o.stripe,sd=>[-.06,-.092].filter(y=>y>-ul).map(y=>{const r=rad(table(UP,y)[1],-y)+.003;return xf(new T.CylinderGeometry(r,r,.018,14,1,true),0,y,0)}));
 this.cov.arm=Math.max(this.cov.arm,len==='long'?3:len==='34'||len==='elbow'?2:1);return this};
/* celana. o: len (dari pinggul; .91 = mata kaki), ease, knee, hem (tambahan radius ujung), cuff, waist(role), fly */
const TH=[[-.46,.0594],[-.23,.0742],[-.1,.088],[0,.0933],[.06,.09]],SH=[[-.44,.036],[-.3,.048],[-.12,.0615],[0,.0594]];
BP.legR=function(o,d){const lg=this.F?1.01:1,base=d<=.46?table(TH,-d)[1]:table(SH,-(d-.46))[1],e=o.ease===undefined?.008:o.ease;
 let r=base*lg+e;const len=o.len||.88;
 if(o.wide)r=Math.max(r,lerp(this.F?.096:.098,o.wide,clamp(d/len,0,1)));
 if(o.flare&&d>.46)r+=o.flare*Math.pow(clamp((d-.46)/(len-.46||1),0,1),2);
 if(o.baggy)r+=o.baggy*Math.sin(PI*clamp(d/len,0,1));return r};
BP.legs=function(role,o){o=o||{};const len=o.len||.88;
 const t=(d0,d1)=>fromGrid(14,10,(u,v)=>{const d=lerp(d1,d0,v),a=u*2*PI,r=this.legR(o,d),y=d<=.46?-d:-(d-.46);return[Math.sin(a)*r,d0>=.46?-(d-.46):y,Math.cos(a)*r]},true);
 this.both('h',role,()=>t(-.03,Math.min(len,.46)));
 if(len>.46){this.both('k',role,()=>t(.46,len));this.both('k',role,()=>ball(this.legR(o,.46),0,0,0))}
 const par=len>.46?'k':'h',ey=len>.46?-(len-.46):-len,er=this.legR(o,len);
 if(o.cuff)this.both(par,o.cuff,()=>xf(new T.CylinderGeometry(er+.004,er+.004,o.cuffH||.045,14,1,true),0,ey+(o.cuffH||.045)/2,0));
 if(!o.noHip)this.hips(role,o);
 this.cov.leg=Math.max(this.cov.leg,len>=.8?3:len>=.46?2:1);return this};
BP.hips=function(role,o){o=o||{};const F=this.F,e=o.hipEase===undefined?.008:o.hipEase;
 const tb=F?[[.9,.13,.105],[.93,.165,.138],[.975,.178,.146],[1.02,.162,.128],[1.055,.145,.11]]:[[.9,.13,.095],[.93,.162,.118],[.98,.166,.122],[1.02,.168,.118],[1.055,.17,.115]];
 this.add('body',role,fromGrid(28,8,(u,v)=>{const y=lerp(.9,1.055,v),r=table(tb,y),a=u*2*PI;return[Math.sin(a)*(r[1]+e),y,Math.cos(a)*(r[2]+e)]},true));
 this.cov.pelvis=true;return this};
BP.waist=function(role,y,h,o){const F=this.F,rx=(F?.158:.176)+(o||0),rz=(F?.125:.127)+(o||0);return this.add('body',role,fromGrid(28,1,(u,v)=>{const a=u*2*PI;return[Math.sin(a)*rx,y+(v-.5)*h,Math.cos(a)*rz]},true))};
BP.legPatch=function(role,d0,d1,aC,aW,o,off){ /* tempelan di kaki: aC=sudut (PI/2 = +x), d dari pinggul */
 for(const[sd,s]of[[-1,'L'],[1,'R']]){const par=(d0>=.46?'k':'h')+s;
  this.add(par,role,fromGrid(4,6,(u,v)=>{const d=lerp(d1,d0,v),a=(typeof aC==='number'?aC*sd:aC(sd))+(u-.5)*aW,r=this.legR(o,d)+(off||.004);return[Math.sin(a)*r,d0>=.46?-(d-.46):-d,Math.cos(a)*r]}))}
 return this};
/* rok / ekor jubah: dibentuk dari cincin, mengikuti kaki (deformasi per-frame).
   o: top, bot (angka atau fn(a)), r0, r1 (radius x pinggang/bawah), zk, pleat, gap(t) */
BP.skirt=function(role,o){const F=this.F,top=o.top||1.03,bot=o.bot||.6,r0=o.r0||(F?.162:.172),r1=o.r1||.24,zk=o.zk||.76,B=typeof bot==='function'?bot:()=>bot;
 const geo=fromGrid(o.seg||48,o.rows||14,(u,v)=>{const t=1-v,g=o.gap?o.gap(t):0,a=o.gap?g+u*(2*PI-2*g):-PI+u*2*PI,y=lerp(top,B(a),t);
  let r=lerp(r0,r1,Math.pow(t,o.pow||1));
  if(t<.2&&!F)r=Math.max(r,lerp(r0,.19,t/.2)); else if(t<.2&&F)r=Math.max(r,lerp(r0,.188,t/.2));
  if(y<.9)r=Math.max(r,(o.min||.168));
  if(o.pleat)r*=1+o.pleat*t*(Math.abs(((a/(2*PI)*(o.n||18))%1+1)%1-.5)*4-1);
  if(o.wave)r*=1+o.wave*t*t*Math.sin(a*(o.n||9));
  if(o.off)r+=o.off;
  return[Math.sin(a)*r,y,Math.cos(a)*r*lerp(zk,Math.max(zk,.82),t)]},!o.gap);
 this.dyn.push({role,geo});return this};
BP.collarStand=function(role,h,r){r=r||(this.F?.057:.064);return this.add('body',role,fromGrid(28,2,(u,v)=>{const a=u*2*PI,k=r+(1-v)*.012;return[Math.sin(a)*k,1.58+v*h-(Math.cos(a)>0?.008:0),Math.cos(a)*k*.95]},true))};
BP.collar=function(role,len,spread,o){ /* kerah lipat dua daun */
 const rz=this.F?.058:.065;for(const sd of[-1,1])this.add('body',role,fromGrid(8,4,(u,v)=>{const a=sd*lerp(.06,2.5,u),r=rz+v*(.02+len*.35*(1-u)),y=1.602-v*(.022+len*(1-u)*(u<.6?1:0.5));
   const s=this.surf(o||this.last||{},Math.min(y,1.588),a*lerp(1,spread||1,v),.012);return[lerp(Math.sin(a)*r,s[0],v*v),lerp(1.604,y,v),lerp(Math.cos(a)*r,s[2],v*v)]}));
 return this.collarStand(role,.026)};
BP.lapels=function(role,gap,yb,w,style,o){ /* kerah jas: pita mengikuti tepi bukaan */
 for(const sd of[-1,1]){this.add('body',role,fromGrid(4,16,(u,v)=>{const y=lerp(yb,1.585,v);let wd=w*Math.sin(Math.min(1,v*1.15)*PI/2);
   if(style==='notch'&&v>.72&&v<.82)wd*=.45; if(style==='peak'&&v>.7&&v<.84)wd*=1.3; if(style==='shawl')wd=w*Math.sin(v*PI*.85+.05); if(v>.93)wd*=.6;
   const a=sd*(gap(y)+u*wd/.14);return this.surf(o||this.last||{},y,a,.009+.004*Math.sin(u*PI))}))}
 return this};
BP.zip=function(role,y0,y1,a,o){return this.strip(role,a||0,.011,y0,y1,.008,o)};
BP.pocket=function(role,a,y0,w,h,flap,o){this.patch(role,a-w/2,a+w/2,y0,y0+h,.008,o,5,4);if(flap)this.patch(flap,a-w/2-.02,a+w/2+.02,y0+h-.018,y0+h+.008,.013,o,5,2);return this};
BP.hoodDown=function(role,inner,big){const s=big?1.18:1,z=this.F?-.112:-.128;
 const sh=(k,dy)=>fromGrid(20,10,(u,v)=>{const a=PI*.5+u*PI,th=lerp(.12,1,v)*PI*.78;const x=Math.sin(a)*Math.cos((1-v)*1.2)*.145*s*k,back=Math.cos(a);
   const y=1.585-v*.19*s+dy,zz=z+back*.085*s*Math.sin(th)*k+.02*(1-v);return[x,y,zz]});
 this.add('body',role,sh(1,0));this.add('body',inner||role,sh(.86,.006));
 this.add('body',role,tube([[-.075,1.59,.045],[-.098,1.6,-.02],[-.075,1.605,z+.035],[0,1.6,z+.005],[.075,1.605,z+.035],[.098,1.6,-.02],[.075,1.59,.045]],.022,false,24,7));return this};
BP.hoodUp=function(role,inner){const open=1.05,mk=r=>xf(new T.SphereGeometry(r,26,18,PI/2+open,2*PI-2*open,0,PI*.8),0,.018,-.018,0,0,0,1,1.14,1.08);
 this.add('head',role,mk(.152));this.add('head',inner||role,mk(.146));
 const rim=[];for(let i=0;i<=24;i++){const th=lerp(-.8*PI,.8*PI,i/24),t=Math.abs(th),x=-.152*Math.cos(PI/2+open)*Math.sin(t)*(th<0?-1:1),y=.018+.152*1.14*Math.cos(t),z=-.018+.152*1.08*Math.sin(PI/2+open)*Math.sin(t);rim.push([x,y,z])}
 this.add('head',role,tube(rim,.012,false,48,7));
 this.add('body',role,tube([[-.07,1.62,.06],[-.11,1.6,-.02],[-.06,1.6,-.11],[0,1.6,-.125],[.06,1.6,-.11],[.11,1.6,-.02],[.07,1.62,.06]],.03,false,20,8));this.cov.hair=true;return this};
BP.drawstring=function(role){for(const sd of[-1,1]){const pts=[];for(let i=0;i<=4;i++){const y=1.555-i*.045,p=this.surf(this.last,y,sd*(.2-.02*i),.018);pts.push(p)}this.add('body',role,tube(pts,.0045,false,12,5));const e=pts[4];this.add('body',role,ball(.008,e[0],e[1]-.008,e[2],1,1.8,1))}return this};
BP.rib=function(role,y0,y1){return this.band(role,y0,y1,.006)};
BP.tie=function(role,bow){const o=this.last||{};
 if(bow){const p=this.surf({ease:.014},1.555,0,.014);this.add('body',role,box(.016,.022,.016,0,1.563,p[2]));for(const sd of[-1,1])this.add('body',role,xf(new T.ConeGeometry(.022,.05,4),sd*.03,1.563,p[2],0,0,sd*PI/2,1,1,.45));return this}
 this.patch(role,y=>-(.04+.11*clamp((1.54-y)/.4,0,1)),y=>.04+.11*clamp((1.54-y)/.4,0,1),u=>1.14-.035*(1-Math.abs(u-.5)*2),1.545,.014,o,4,14);return this.dot(role,0,1.55,.017,.014,o)};

/* ---------------------------------------------------------------- 70 model ---------------------------------------------------------------- */
const M={};
const gapV=(yb,w)=>y=>y<=yb?0:w*(y-yb)/(1.6-yb);          // bukaan V (kancing mulai di yb)
const gapO=(g0,g1)=>y=>lerp(g1,g0,clamp((y-.95)/.6,0,1));   // terbuka penuh
const vneck=(depth,wid)=>a=>{const k=Math.max(0,1-Math.abs(a)/(wid||.75));return 1.597-depth*k};
const tee=(b,o,sl)=>{b.torso('a',o);b.sleeves('a',sl||{len:'short',cuff:'b',cuffH:.016});return b};
M.t_regular=b=>{tee(b,{hem:.97});b.collarStand('b',.014)};
M.t_oversize=b=>{tee(b,{hem:.9,ease:.032,box:.9,top:a=>1.595-.035*Math.max(0,Math.cos(a))},{len:'elbow',ease:.025,end:.012,cuff:'b',cuffH:.014,shoulder:.014});b.pocket('b',-.75,1.34,.45,.085)};
M.t_vneck=b=>{tee(b,{hem:.975,top:vneck(.15,.7)},{len:'short',ease:.007});const o=b.last;for(const sd of[-1,1]){const pts=[];for(let i=0;i<=8;i++){const a=sd*.7*i/8,y=vneck(.15,.7)(a)-.004;pts.push(b.surf(o,y,a,.005))}b.seam('b',pts,.008)}};
M.t_raglan=b=>{b.torso('c',{hem:.97});b.sleeves('a',{len:'34',ease:.008,cuff:'a',cuffH:.02});b.collarStand('a',.018);for(const sd of[-1,1]){b.patch('a',y=>sd*lerp(1.55,.35,clamp((y-1.38)/.21,0,1)),y=>sd*lerp(1.6,2.85,clamp((y-1.38)/.21,0,1)),1.38,1.592,.006,b.last,8,8)}};
M.t_long=b=>{tee(b,{hem:.96},{len:'long',ease:.006,cuff:'b',cuffH:.03});b.collarStand('b',.02);b.rib('b',.96,.985)};
M.polo=b=>{tee(b,{hem:.965,top:vneck(.07,.45)},{len:'short',cuff:'b',cuffH:.03});b.collar('b',.055,1.2);b.strip('b',0,.03,1.4,1.525,.007);b.buttons('c',[1.49,1.44],0);b.pocket('a',-.75,1.33,.4,.08,'b')};
M.polo_long=b=>{tee(b,{hem:.95,top:vneck(.08,.45),ease:.014},{len:'long',ease:.008,cuff:'b',cuffH:.045});b.collar('b',.065,1.3);b.strip('b',0,.034,1.36,1.52,.007);b.buttons('c',[1.495,1.445,1.395],0);b.band('c',1.36,1.385,.005);b.band('b',1.32,1.345,.005)};
const shirtBase=(b,o,sl,ys)=>{b.torso('a',Object.assign({hem:a=>.965-.04*Math.abs(Math.cos(a)),top:vneck(.07,.4)},o));b.sleeves('a',sl);b.strip('b',0,.032,.96,1.525,.005);b.buttons('d',ys||[1.49,1.41,1.33,1.25,1.17,1.09,1.02],0)};
M.sh_formal=b=>{shirtBase(b,{ease:.011},{len:'long',ease:.007,cuff:'b',cuffH:.055});b.collar('b',.07,.85);b.pocket('a',.78,1.35,.38,.085);b.both('e','d',sd=>ball(.009,sd*.045*(b.F?.9:1.1),-.228,.012))};
M.sh_casual=b=>{shirtBase(b,{ease:.018,hem:a=>.95-.05*Math.abs(Math.cos(a)),top:vneck(.12,.45)},{len:'elbow',ease:.015,roll:'b'},[1.43,1.34,1.25,1.16,1.07]);b.collar('a',.055,1.35);b.pocket('a',-.75,1.33,.45,.095,'b');b.pocket('a',.75,1.33,.45,.095,'b')};
M.sh_flannel=b=>{shirtBase(b,{ease:.02,box:.4},{len:'long',ease:.015,cuff:'b',cuffH:.05});b.collar('b',.06,1.2);
 for(const y of[1.06,1.19,1.32,1.45]){b.band('b',y,y+.028,.0035);b.band('c',y+.05,y+.057,.004)}
 for(const a of[-2.45,-1.55,-.65,.65,1.55,2.45]){b.strip('b',a,.028,.98,1.52,.0045);b.strip('c',a+.3,.007,.98,1.5,.005)}
 b.both('s','b',()=>merge([-.08,-.19].map(y=>xf(new T.CylinderGeometry((b.F?.067:.08)+(y<-.1?-.008:0),(b.F?.065:.078)+(y<-.1?-.01:0),.022,14,1,true),0,y,0))))};
M.sh_camp=b=>{shirtBase(b,{ease:.022,box:.8,hem:.96,top:vneck(.14,.55)},{len:'short',ease:.02,end:.008},[1.4,1.3,1.2,1.1,1.02]);b.lapels('a',y=>.55*clamp((y-1.43)/.17,0,1),1.43,.07,'notch');
 let k=0;for(const y of[1.05,1.17,1.29,1.42])for(let i=0;i<7;i++){const a=-2.8+i*.93+(k%2)*.4;b.dot(k%3?'c':'e',a,y+((i*7)%3)*.02,.022,.002);k++}};
M.sh_mandarin=b=>{shirtBase(b,{ease:.014,hem:.94,top:a=>1.598},{len:'long',ease:.01,cuff:'b',cuffH:.03},[1.515,1.45,1.38,1.31]);b.collarStand('b',.042);b.pocket('b',-.8,1.02,.42,.012);b.pocket('b',.8,1.02,.42,.012)};
const hoodie=(b,big,up)=>{const o={hem:big?.86:.935,ease:big?.04:.024,box:big?.95:.45,top:a=>1.598-.02*Math.max(0,Math.cos(a))};b.torso('a',o);
 b.sleeves('a',{len:'long',ease:big?.03:.016,puff:big?.014:.005,puffAt:.7,cuff:'b',cuffH:.05,shoulder:big?.018:.008});b.rib('b',o.hem,o.hem+.05);
 const y0=o.hem+.06;b.patch('b',y=>-lerp(.82,.5,clamp((y-y0)/.16,0,1)),y=>lerp(.82,.5,clamp((y-y0)/.16,0,1)),y0,y0+.15,.011,o,10,6);
 if(up)b.hoodUp('a','b');else b.hoodDown('a','b',big);b.drawstring('c')};
M.hoodie=b=>hoodie(b);M.hoodie_over=b=>hoodie(b,true);M.hoodie_up=b=>hoodie(b,false,true);
M.sweatshirt=b=>{b.torso('a',{hem:.94,ease:.026,box:.55});b.sleeves('a',{len:'long',ease:.016,puff:.006,puffAt:.75,cuff:'b',cuffH:.055});b.rib('b',.94,.995);b.collarStand('b',.024);b.patch('b',-.16,.16,1.51,u=>1.51+.001,.006);b.patch('b',y=>-.2*(1-(y-1.475)/.085),y=>.2*(1-(y-1.475)/.085),1.475,1.548,.007);b.patch('c',-.6,.6,1.385,1.415,.006)};
const knit=(y,a)=>{const k=Math.abs(((a*4.2)%1+1)%1-.5);return y>.99&&y<1.54?(k<.16?.007+.0035*Math.sin(y*150+(a>0?0:PI)):0):0};
M.sweater_knit=b=>{b.torso('a',{hem:.945,ease:.022,box:.4,ribs:knit});b.sleeves('a',{len:'long',ease:.016,cuff:'b',cuffH:.06});b.rib('b',.945,1.0);b.collarStand('b',.03);
 for(const a of[-.42,.42]){for(const sg of[-1,1]){const pts=[];for(let i=0;i<=20;i++){const y=1.02+i*.025;pts.push(b.surf(b.last,y,a+sg*.1*Math.sin(i*1.25),.012))}b.seam('a',pts,.0065)}}};
M.sweater_turtle=b=>{b.torso('a',{hem:.955,ease:.009});b.sleeves('a',{len:'long',ease:.005,cuff:'b',cuffH:.07});b.rib('b',.955,1.02);b.add('body','a',fromGrid(30,5,(u,v)=>{const a=u*2*PI,r=(b.F?.056:.063)+(v>.55?.008:0);return[Math.sin(a)*r,1.575+v*.066-(Math.cos(a)>0?.012*v:0),Math.cos(a)*r*.96]},true))};
M.tank=b=>{const top=a=>{const s=Math.abs(Math.sin(a));return Math.cos(a)>0?(s<.45?1.49:(s<.8?1.588:1.45)):(s<.45?1.525:(s<.8?1.588:1.45))};b.torso('a',{hem:.97,ease:.009,top})};
M.tank_sport=b=>{const top=a=>{const s=Math.abs(Math.sin(a));return s<.35?vneck(.1,.5)(a):(s<.82?1.59:1.4)};b.torso('a',{hem:.9,ease:.03,box:.85,top});b.band('c',.93,.95,.004);b.band('c',.965,.975,.004);
 for(const a of[PI/2,-PI/2])b.strip('c',a,.03,.93,1.39,.006);for(const[a,y,w,h]of[[-.13,1.28,.07,.14],[.14,1.28,.07,.14],[.14,1.4,.3,.022],[.14,1.34,.3,.022],[.14,1.27,.3,.022]])b.patch('c',a-w/2,a+w/2,y,y+h,.007)};
M.crop_tee=b=>{b.torso('a',{hem:1.22,ease:.012,top:a=>1.597-.035*Math.max(0,Math.cos(a))});b.sleeves('a',{len:'cap',ease:.01,cuff:'b',cuffH:.014});b.rib('b',1.22,1.25)};
M.crop_off=b=>{const top=a=>1.47+.006*Math.cos(a*2);b.torso('a',{hem:1.2,ease:.013,top});for(let i=0;i<2;i++)b.add('body',i?'a':'b',fromGrid(40,2,(u,v)=>{const a=u*2*PI-PI,y=1.475-i*.032-v*.03;return b.surf(b.last,y,a,.012+.006*Math.abs(Math.sin(a*14))+i*.006)},true));
 b.both('s','a',()=>fromGrid(16,4,(u,v)=>{const a=u*2*PI,r=(b.F?.062:.076)+v*.004+.004*Math.abs(Math.sin(a*5));return[Math.sin(a)*r,-.04-v*.1,Math.cos(a)*r]},true))};
M.blouse=b=>{b.torso('a',{hem:.965,ease:.014,top:vneck(.13,.55),ribs:(y,a)=>y<1.08?.004*Math.abs(Math.sin(a*16)):0});b.sleeves('a',{len:'long',ease:.008,puff:.038,puffAt:.72,cuff:'b',cuffH:.05});b.band('b',1.085,1.115,.007);
 for(const sd of[-1,1]){const pts=[];for(let i=0;i<=6;i++){const a=sd*.55*i/6;pts.push(b.surf(b.last,vneck(.13,.55)(a)-.006,a,.008))}b.seam('b',pts,.012);b.seam('b',[b.surf(b.last,1.46,sd*.03,.012),b.surf(b.last,1.4,sd*.14,.016),b.surf(b.last,1.32,sd*.1,.018)],.007)}b.dot('b',0,1.465,.018,.012)};
M.jersey=b=>{b.torso('a',{hem:.95,ease:.022,box:.6,top:vneck(.09,.55)});b.sleeves('a',{len:'short',ease:.016,cuff:'c',cuffH:.028,stripe:'c'});b.collarStand('c',.016);
 for(const a of[-.62,.62])b.strip('c',a,.016,.96,1.5,.005);b.dot('e',-.55,1.42,.03,.004);b.patch('c',-.45,.45,1.33,1.35,.006);b.patch('c',-.06,.06,1.17,1.29,.006);b.patch('c',-.3,-.06,1.26,1.29,.006)};
/* ---- outerwear ---- */
const jacket=(b,o,sl)=>{const q=Object.assign({ease:.032,hem:.95},o);b.torso(q.role||'a',q);b.sleeves(q.role||'a',Object.assign({len:'long',ease:.022,shoulder:.014},sl));return b};
M.jk_denim=b=>{const gp=gapV(1.3,.55);jacket(b,{gap:y=>y<1.0?.04:Math.max(.04,gp(y)),hem:.99,box:.3},{cuff:'b',cuffH:.045});b.band('b',.99,1.035,.006);b.collar('b',.065,1.35);
 for(const sd of[-1,1]){b.pocket('a',sd*.7,1.33,.42,.075,'b');b.strip('b',sd*.62,.008,1.04,1.33,.006);b.strip('b',sd*1.05,.008,1.04,1.33,.006);b.dot('m',sd*.7,1.405,.008,.018)}b.buttons('m',[1.27,1.2,1.13,1.06],.1)};
M.jk_bomber=b=>{jacket(b,{hem:.99,ease:.038,box:.7,gap:y=>y>1.52?(y-1.52)*4:0},{puff:.012,puffAt:.75,cuff:'d',cuffH:.06});b.band('d',.99,1.055,.004);b.collarStand('d',.035,.072);b.zip('m',1.05,1.52,.0);b.pocket('b',-.95,1.1,.3,.1);b.pocket('b',.95,1.1,.3,.1);
 b.both('s','b',sd=>box(.012,.09,.05,sd*((b.F?.075:.09)),-.14,0))};
M.jk_leather=b=>{const gp=y=>y>1.3?(y-1.3)*2.2:0;jacket(b,{hem:1.0,ease:.02,gap:gp},{ease:.012,cuff:'a',cuffH:.04});b.lapels('a',gp,1.28,.085,'notch');b.collarStand('a',.03);
 const pts=[];for(let i=0;i<=8;i++){pts.push(b.surf(b.last,1.0+i*.042,.42-i*.055,.009))}b.seam('m',pts,.006);b.band('a',1.0,1.045,.008);b.patch('d',-.3,.3,1.008,1.038,.012);b.dot('m',.02,1.023,.02,.018);
 for(const sd of[-1,1]){b.seam('m',[b.surf(b.last,1.1,sd*.75,.008),b.surf(b.last,1.19,sd*1.0,.008)],.005);b.patch('b',sd*.9,sd*1.5,1.52,1.55,.012);b.dot('m',sd*.95,1.535,.009,.018)}};
M.jk_varsity=b=>{b.torso('a',{hem:.955,ease:.034,box:.5,gap:y=>y>1.5?(y-1.5)*4:0});b.sleeves('c',{len:'long',ease:.024,cuff:'a',cuffH:.06,shoulder:.014});b.band('d',.955,1.02,.004);b.band('c',.975,.99,.006);b.collarStand('d',.035,.072);b.collarStand('c',.012,.076);
 b.buttons('c',[1.45,1.35,1.25,1.15,1.05],0);for(const[a,y,w,h]of[[-.72,1.3,.075,.14],[-.6,1.41,.34,.03],[-.6,1.35,.26,.028],[-.6,1.29,.34,.03]])b.patch('c',a-w/2,a+w/2,y,y+h,.008);b.pocket('d',-.95,1.08,.08,.11);b.pocket('d',.95,1.08,.08,.11)};
const puff=(y)=>{const k=((y-1.0)/.105)%1;return y>1.0&&y<1.53?.022*Math.sin(PI*((k+1)%1)):0};
M.jk_puffer=b=>{jacket(b,{hem:.95,ease:.028,box:.6,ribs:puff},{ease:.026,cuff:'d',cuffH:.04});for(let i=1;i<=5;i++)b.band('b',.996+i*.105,1.006+i*.105,.004);b.collarStand('a',.06,.078);b.zip('d',.96,1.59,0);
 b.both('s','a',()=>merge([-.07,-.17,-.27].map(y=>xf(new T.TorusGeometry((b.F?.066:.082)-(-y)*.07,.016,6,16),0,y,0,PI/2))));b.both('e','a',()=>merge([-.05,-.15].map(y=>xf(new T.TorusGeometry((b.F?.055:.068)-(-y)*.04,.014,6,16),0,y,0,PI/2))))};
M.jk_wind=b=>{jacket(b,{hem:.91,ease:.034,box:.6,flare:.008},{puff:.01,puffAt:.8,cuff:'b',cuffH:.03});b.hoodDown('a','b');b.zip('c',.93,1.56,0);b.collarStand('a',.05,.075);
 b.patch('b',-PI,PI,1.37,1.392,.005,b.last,36,2);b.patch('c',-PI,PI,1.393,1.45,.0055,b.last,36,3);b.band('b',.91,.935,.006);b.pocket('b',-.8,1.04,.09,.14);b.pocket('b',.8,1.04,.09,.14)};
M.jk_track=b=>{jacket(b,{hem:.95,ease:.022},{ease:.012,cuff:'d',cuffH:.05});b.collarStand('a',.055,.07);b.collarStand('c',.012,.074);b.zip('c',.96,1.57,0);b.rib('d',.95,.995);
 for(const sd of[-1,1]){b.both('s','c',()=>new T.BufferGeometry().copy(xf(new T.BoxGeometry(.01,.3,.012),0,-.14,0)));break}
 b.both1('s','c',sd=>[-.022,0,.022].map(z=>box(.012,.26,.009,sd*((b.F?.064:.08)-.004),-.14,z)));b.both1('e','c',sd=>[-.022,0,.022].map(z=>box(.01,.2,.009,sd*((b.F?.052:.064)-.006),-.1,z)));
 for(const sd of[-1,1])b.patch('c',sd*.3,sd*2.6,1.5,1.515,.005)};
const suit=(b,dbl,lst,role,shawl)=>{const gp=gapV(dbl?1.3:1.21,dbl?.5:.55),r=role||'a';b.torso(r,{hem:a=>.905+(Math.abs(a)<.5?.02*(1-Math.abs(a)*2):0),ease:.02,gap:y=>y<1.0?.02+(1.0-y)*.9*(dbl?0:1):Math.max(.02,gp(y))});
 b.sleeves(r,{len:'long',ease:.013,cuff:r,cuffH:.02,shoulder:.016});b.lapels(shawl?'d':'b',gp,dbl?1.3:1.21,lst==='peak'?.092:.078,lst);b.collarStand(r,.024,b.F?.064:.072);
 for(const sd of[-1,1])b.patch('b',sd*.55,sd*1.15,1.085,1.105,.009);b.patch('b',-.95,-.55,1.385,1.4,.009);
 b.both1('e','d',sd=>[0,1,2].map(i=>ball(.0075,sd*((b.F?.047:.056)),-.215+i*.022,-.008)))};
M.blazer=b=>{suit(b,false,'notch');b.buttons('m',[1.2,1.12],.09);b.patch('c',-.88,-.66,1.398,1.425,.012)};
M.blazer_double=b=>{suit(b,true,'peak');for(const sd of[-1,1])b.buttons('m',[1.26,1.17,1.08],sd*.33)};
M.jas=b=>{suit(b,false,'peak');b.buttons('d',[1.19],.08);b.patch('c',-.9,-.64,1.398,1.432,.013)};
const cardi=(b,long)=>{const gp=gapV(long?1.0:1.2,long?.5:.6),g=y=>long?Math.max(.22,gp(y)):Math.max(.03,gp(y));b.torso('a',{hem:long?.96:.9,ease:.028,box:.35,gap:g,ribs:(y,a)=>.0035*Math.abs(Math.sin(a*22))});
 b.sleeves('a',{len:'long',ease:.017,cuff:'b',cuffH:.06});for(const sd of[-1,1])b.patch('b',y=>sd*g(y),y=>sd*(g(y)+.22),long?.97:.91,1.585,.009,b.last,3,18);
 if(long){b.skirt('a',{top:1.0,bot:.52,r0:b.F?.19:.2,r1:.232,gap:t=>.22+t*.16,off:.004,min:.19});b.band('b',1.085,1.12,.008)}else{b.rib('b',.9,.95);b.buttons('d',[1.17,1.09,1.01],.07);for(const sd of[-1,1])b.pocket('b',sd*.75,.975,.45,.02)}};
M.cardigan=b=>cardi(b,false);M.cardigan_long=b=>cardi(b,true);
M.vest_formal=b=>{const gp=gapV(1.3,.55);b.torso('a',{hem:a=>.99-.07*Math.max(0,1-Math.abs(a)/.7)+(Math.abs(a)<.08?.04:0),ease:.019,gap:gp,top:a=>{const s=Math.abs(Math.sin(a));return s>.72?1.42:1.592}});
 b.buttons('m',[1.28,1.21,1.14,1.07,1.0],.06);for(const sd of[-1,1])b.patch('b',sd*.4,sd*1.0,1.08,1.096,.008);for(const sd of[-1,1]){const pts=[];for(let i=0;i<=8;i++){const y=1.3+i*.036;pts.push(b.surf(b.last,y,sd*gp(y),.006))}b.seam('b',pts,.006)}};
M.vest_puffer=b=>{b.torso('a',{hem:.97,ease:.03,box:.6,ribs:puff,top:a=>Math.abs(Math.sin(a))>.8?1.44:1.597});for(let i=1;i<=4;i++)b.band('b',.996+i*.105,1.008+i*.105,.004);b.collarStand('a',.07,.082);b.zip('m',.98,1.6,0);b.band('d',.97,.995,.012)};
const coat=(b,trench)=>{const gp=y=>y>1.3?(y-1.3)*1.9:0;b.torso('a',{hem:.98,ease:.033,box:.3,gap:gp});b.sleeves('a',{len:'long',ease:.022,shoulder:.016,end:trench?0:.006});b.lapels('a',gp,1.3,trench?.095:.08,'notch');b.collar('a',trench?.075:.05,1.3);
 b.skirt('a',{top:1.03,bot:trench?.46:.34,r0:b.F?.194:.208,r1:trench?.265:.232,gap:t=>trench?.02+t*.07:.015+t*.04,min:.195});
 if(trench){b.waist('b',1.07,.055,.034);b.dot('m',0,1.07,.022,.02);for(const sd of[-1,1]){b.buttons('d',[1.27,1.18,1.11],sd*.33);b.patch('b',sd*.85,sd*1.45,1.53,1.56,.014);b.patch('a',sd*.25,sd*1.2,1.36,1.44,.012)}b.both('e','b',()=>xf(new T.CylinderGeometry((b.F?.052:.064),(b.F?.052:.064),.03,14,1,true),0,-.19,0))}
 else{b.buttons('d',[1.25,1.14,1.03],.1);for(const sd of[-1,1]){b.patch('b',sd*.55,sd*1.2,1.04,1.06,.012)}b.patch('b',-.95,-.6,1.39,1.41,.01)}};
M.coat_trench=b=>coat(b,true);M.coat_wool=b=>coat(b,false);
/* ---- bawahan ---- */
const jeans=(b,o)=>{b.legs('a',o);b.waist('b',1.035,.035,.004);b.dot('m',0,1.035,.013,0);const hipO=Object.assign({},o);b.add('body','b',tube([[0,1.01,(b.F?.135:.133)],[0,.95,(b.F?.152:.133)],[.028,.925,(b.F?.14:.125)]],.0045,false,10,5));
 for(const sd of[-1,1])b.add('body','b',box(.055,.065,.006,sd*.065,.975,-(b.F?.168:.135),0,0,0));b.legPatch('b',.0,(o.len||.88)-.03,PI/2,.09,hipO,.003)};
M.jeans_straight=b=>jeans(b,{len:.885,ease:.011,wide:.076});
M.jeans_skinny=b=>jeans(b,{len:.875,ease:.0045,hipEase:.004});
M.jeans_flare=b=>jeans(b,{len:.915,ease:.006,flare:.062});
M.jeans_wide=b=>jeans(b,{len:.915,ease:.018,wide:.115});
const cargoPk=(b,d,o)=>{for(const[sd,s]of[[-1,'L'],[1,'R']]){const r=b.legR(o,d);b.add('h'+s,'a',box(.034,.13,.1,sd*(r+.008),-d,0));b.add('h'+s,'b',box(.04,.028,.108,sd*(r+.009),-d+.07,0));b.add('h'+s,'m',ball(.007,sd*(r+.03),-d+.062,0))}};
M.cargo=b=>{const o={len:.875,ease:.022,cuff:'b',cuffH:.035};b.legs('a',o);b.waist('d',1.035,.04,.012);cargoPk(b,.27,o);b.legPatch('b',.42,.46,0,1.7,o,.004);b.add('body','m',box(.045,.03,.012,0,1.035,(b.F?.14:.142)))};
M.trousers=b=>{const o={len:.89,ease:.012,wide:.074};b.legs('a',o);b.waist('d',1.035,.032,.006);b.add('body','m',box(.035,.026,.01,0,1.035,(b.F?.135:.138)));b.legPatch('b',.04,.455,()=>0,.11,o,.0035);b.legPatch('b',.465,.88,()=>0,.11,o,.0035)};
M.chino=b=>{const o={len:.82,ease:.01,cuff:'b',cuffH:.03};b.legs('a',o);b.waist('b',1.038,.03,.004);for(const sd of[-1,1])b.add('body','b',box(.008,.085,.008,sd*.11,.985,(b.F?.108:.093),0,0,sd*.5));b.add('body','d',ball(.009,0,1.038,(b.F?.134:.134)))};
M.jogger=b=>{const o={len:.85,ease:.022,baggy:.012,cuff:'b',cuffH:.075};b.legs('a',o);b.waist('b',1.035,.055,.006);for(const sd of[-1,1]){b.add('body','c',tube([[sd*.015,1.03,(b.F?.138:.14)],[sd*.028,.98,(b.F?.158:.138)],[sd*.035,.935,(b.F?.154:.132)]],.0045,false,10,5))}b.legPatch('b',.08,.2,PI/2,.5,o,.004)};
M.trackpants=b=>{const o={len:.89,ease:.017,wide:.072};b.legs('a',o);b.waist('b',1.035,.045,.006);for(const k of[-.17,0,.17]){const c=PI/2;b.legPatch('c',0,.455,sd=>sd*c+k,.075,o,.004);b.legPatch('c',.465,.87,sd=>sd*c+k,.075,o,.004)}b.zip&&0};
M.shorts=b=>{const o={len:.27,ease:.017,cuff:'b',cuffH:.028};b.legs('a',o);b.waist('b',1.035,.035,.004);b.dot('m',0,1.03,.012,0)};
M.bermuda=b=>{const o={len:.42,ease:.014,wide:.083};b.legs('a',o);b.waist('d',1.035,.036,.01);b.legPatch('b',.37,.385,0,6.28,o,.004);for(const sd of[-1,1])b.add('body','b',box(.07,.012,.008,sd*.075,.975,(b.F?.14:.128),0,0,sd*-.45))};
M.sportshorts=b=>{const o={len:.3,ease:.024,flare:0,wide:.102};b.legs('a',o);b.waist('c',1.035,.05,.004);b.legPatch('c',0,.3,PI/2,.34,o,.004);b.legPatch('c',.275,.3,0,6.28,o,.005)};
M.cargoshorts=b=>{const o={len:.41,ease:.024,cuff:'b',cuffH:.03};b.legs('a',o);b.waist('d',1.035,.042,.012);cargoPk(b,.27,o);b.add('body','m',box(.04,.028,.012,0,1.035,(b.F?.14:.142)))};
M.culottes=b=>{const o={len:.66,ease:.016,wide:.13};b.legs('a',o);b.waist('b',1.05,.07,.008);for(const a of[-.45,.45]){b.legPatch('b',.03,.455,()=>a,.06,o,.003);b.legPatch('b',.465,.65,()=>a,.06,o,.003)}b.add('body','b',tube([[0,1.05,.14],[.03,1.0,.165],[.02,.94,.17]],.008,false,8,6))};
M.leggings=b=>{const o={len:.86,ease:.0025,hipEase:.003};b.legs('a',o);b.waist('a',1.05,.07,.002);b.band;b.legPatch('b',0,.455,PI/2,.45,o,.0015);b.legPatch('b',.465,.855,PI/2,.45,o,.0015)};
const skirtW=(b,role)=>{b.hips(role,{hipEase:.004});b.cov.leg=Math.max(b.cov.leg,0);b.waist(role,1.04,.04,.008)};
M.skirt_mini=b=>{skirtW(b,'a');b.skirt('a',{bot:.72,r1:.215});b.waist('d',1.045,.035,.016);b.dot('m',0,1.045,.018,.03);b.add('body','m',box(.04,.03,.012,0,1.045,(b.F?.147:.15)));b.skirt('b',{top:.745,bot:.72,r0:.212,r1:.2165,off:.004,rows:2})};
M.skirt_pencil=b=>{skirtW(b,'a');b.skirt('a',{bot:.53,r0:b.F?.17:.178,r1:.17,min:.168,gap:t=>0,zk:.8});b.waist('b',1.055,.06,.014);b.skirt('b',{top:.7,bot:.53,r0:.1725,r1:.173,off:.003,rows:8,seg:4,gap:t=>PI-.045,min:.17})};
M.skirt_pleated=b=>{skirtW(b,'a');b.skirt('a',{bot:.66,r1:.262,pleat:.1,n:20,seg:100});b.waist('b',1.045,.045,.018)};
M.skirt_aline=b=>{skirtW(b,'a');b.skirt('a',{bot:.42,r1:.305,pow:1.15});b.waist('b',1.045,.04,.018);for(const[y,r]of[[.45,.3]])b.skirt('c',{top:.45,bot:.43,r0:r-.003,r1:r+.003,off:.003,rows:2})};
M.skirt_maxi=b=>{skirtW(b,'a');b.skirt('a',{top:1.03,bot:.72,r1:.225,wave:.015});b.skirt('b',{top:.73,bot:.42,r0:.232,r1:.268,wave:.04,n:13,seg:72});b.skirt('a',{top:.43,bot:.11,r0:.275,r1:.33,wave:.07,n:13,seg:72});b.waist('b',1.045,.05,.018)};
M.skirt_wrap=b=>{skirtW(b,'a');b.skirt('a',{bot:a=>.53+.22*Math.sin(a),r1:.245});b.skirt('b',{top:1.028,bot:a=>.58+.22*Math.sin(a),r0:(b.F?.165:.175),r1:.243,off:.006,gap:t=>1.3+t*.8});b.waist('b',1.045,.035,.02);for(const k of[0,1])b.add('body','b',tube([[.13,1.04,.12],[.17+k*.02,.96,.15],[.16+k*.04,.86-k*.05,.165]],.011,false,8,6))};
/* ---- dress & setelan ---- */
const strapTop=a=>{const s=Math.abs(Math.sin(a));return Math.cos(a)>0?1.47+.012*s:1.455};
const straps=(b,role,r)=>{for(const sd of[-1,1]){const x=sd*(b.F?.092:.11);b.add('body',role,tube([b.surf(b.last,1.475,sd*(b.F?.55:.55),.006),[x,1.57,.07],[x,1.598,0],[x,1.57,-.07],b.surf(b.last,1.455,sd*2.55,.006)],r||.007,false,24,6))}};
const under=(b,role)=>b.hips(role,{hipEase:.002});
M.dress_casual=b=>{b.torso('a',{hem:1.06,ease:.01,top:strapTop});straps(b,'a');under(b,'a');b.skirt('a',{top:1.1,bot:.55,r0:b.F?.14:.17,r1:.285,wave:.035,n:10,seg:80});b.waist('b',1.1,.03,b.F?-.008:.012);b.skirt('b',{top:.585,bot:.548,r0:.276,r1:.289,wave:.035,n:10,seg:80,off:.004,rows:2})};
M.dress_tee=b=>{b.torso('a',{hem:.99,ease:.022,box:.55});b.sleeves('a',{len:'short',ease:.018,end:.008,cuff:'b',cuffH:.02});b.collarStand('b',.02);under(b,'a');b.skirt('a',{top:1.04,bot:.66,r0:b.F?.182:.2,r1:.215,min:.185});b.pocket('b',.7,1.32,.4,.08);b.skirt('c',{top:.72,bot:.695,r0:.2145,r1:.216,off:.003,rows:2})};
M.dress_shirt=b=>{b.torso('a',{hem:1.02,ease:.016,top:vneck(.12,.45)});b.sleeves('a',{len:'elbow',ease:.013,roll:'b'});b.collar('b',.065,1.25);under(b,'a');b.strip('b',0,.032,1.09,1.47,.006);b.buttons('d',[1.44,1.37,1.3,1.23,1.16],0);
 b.skirt('a',{top:1.07,bot:.5,r0:b.F?.165:.19,r1:.25});b.waist('d',1.09,.055,b.F?.004:.022);b.add('body','m',box(.05,.045,.012,0,1.09,(b.F?.14:.16)));b.skirt('b',{top:1.04,bot:.5,r0:(b.F?.168:.192),r1:.252,off:.003,seg:2,gap:t=>PI-.07});b.pocket('b',-.75,1.33,.42,.085,'b')};
M.dress_gown=b=>{b.torso('a',{hem:1.05,ease:.009,top:a=>1.46+.022*Math.cos(a*2)});under(b,'a');b.skirt('a',{top:1.09,bot:.075,r0:b.F?.14:.17,r1:.4,pow:1.9,wave:.05,n:11,seg:88,rows:22,min:.17});b.waist('m',1.09,.028,b.F?-.006:.014);
 for(const sd of[-1,1])b.both;b.add('body','a',tube([[-.21,1.49,.02],[-.16,1.485,.12],[0,1.495,.135],[.16,1.485,.12],[.21,1.49,.02]].map(p=>[p[0]*(b.F?.93:1.1),p[1],p[2]*(b.F?1:1.05)]),.014,false,24,7));b.both('s','a',()=>xf(new T.TorusGeometry(b.F?.058:.072,.016,7,18),0,-.055,0,PI/2));
 for(let i=0;i<14;i++)b.dot('m',-.9+i*.14,1.12+((i*5)%4)*.006,.007,.008)};
M.dress_cocktail=b=>{const top=a=>{const s=Math.sin(a);return Math.cos(a)>0?1.46+.035*Math.max(0,1-Math.pow((Math.abs(s)-.45)/.3,2))-(Math.abs(s)<.12?.02:0):1.455};b.torso('a',{hem:1.05,ease:.008,top});straps(b,'b',.011);under(b,'a');
 b.skirt('a',{top:1.09,bot:.64,r0:b.F?.14:.17,r1:.28,pleat:.07,n:14,seg:84,pow:.7});b.skirt('b',{top:1.09,bot:.6,r0:b.F?.135:.165,r1:.245,seg:56,pow:.7});b.waist('d',1.095,.06,b.F?-.004:.016);for(const sd of[-1,1])b.add('body','d',ball(.026,sd*.03+.07,1.095,(b.F?.132:.148),1.3,.8,.5))};
M.dress_cheongsam=b=>{b.torso('a',{hem:1.0,ease:.009,top:a=>1.598});b.sleeves('a',{len:'cap',ease:.006,cuff:'e',cuffH:.014});b.collarStand('a',.046);b.collarStand('e',.008,(b.F?.06:.067));under(b,'a');
 b.skirt('a',{top:1.045,bot:.4,r0:b.F?.176:.186,r1:.178,min:.17,gap:t=>0});b.skirt('e',{top:.8,bot:.4,r0:.179,r1:.181,off:.003,seg:2,gap:t=>PI-.03,min:.17});
 const pts=[[0,1.59,.06]];for(let i=1;i<=7;i++)pts.push(b.surf(b.last,1.57-i*.033,i*.14,.008));b.seam('e',pts,.007);for(const i of[1,3,5])b.dot('e',i*.14,1.57-i*.033,.015,.012);b.skirt('e',{top:.42,bot:.4,r0:.178,r1:.182,off:.004,rows:2})};
const fullSuit=(b,tux)=>{ // kemeja putih + dasi + jas + celana
 b.torso('c',{hem:1.0,ease:.008,top:a=>1.598-.012*Math.max(0,Math.cos(a))});b.collar('c',.045,.8);b.tie(tux?'d':'e',tux);if(tux)b.buttons('d',[1.45,1.39,1.33],0);
 suit(b,false,tux?'shawl':'notch','a',tux);b.buttons(tux?'d':'m',[1.19],.08);
 const o={len:.89,ease:.012,wide:.074};b.legs('a',o);b.waist('d',1.035,.032,.006);b.legPatch('b',.04,.455,()=>0,.1,o,.0035);b.legPatch('b',.465,.88,()=>0,.1,o,.0035);
 if(tux){b.waist('d',1.06,.065,.026);b.legPatch('d',0,.455,PI/2,.14,o,.004);b.legPatch('d',.465,.88,PI/2,.14,o,.004)}b.patch('c',-.9,-.66,1.398,1.43,.022,{ease:.02})};
M.suit_full=b=>fullSuit(b,false);M.tuxedo=b=>fullSuit(b,true);
M.overall=b=>{const o={len:.86,ease:.022,wide:.084,cuff:'b',cuffH:.04};b.legs('a',o);b.torso('c',{hem:1.0,ease:.009});b.sleeves('c',{len:'short',ease:.008,cuff:'b',cuffH:.018});b.collarStand('b',.015);
 const q={ease:.022};b.patch('a',-PI,PI,.99,1.12,0,q,36,4);b.patch('a',-.75,.75,1.11,1.39,0,q,10,8);b.patch('b',-.38,.38,1.22,1.31,.008,q);b.patch('a',PI-.55,PI+.55,1.11,1.3,0,q,8,6);
 for(const sd of[-1,1]){const x=sd*(b.F?.09:.112);b.add('body','a',tube([b.surf(q,1.385,sd*.68,.004),b.surf(q,1.51,sd*.55,.012),[x,1.6,0],b.surf(q,1.51,sd*2.6,.012),b.surf(q,1.29,PI-sd*.45,.006)],.016,false,28,6));b.dot('m',sd*.68,1.372,.018,.01,q)}
 cargoPk(b,.3,o)};
/* ================= VARIAN PARAMETRIK =================
   Setiap varian memakai pembangun yang sama dengan model dasar, tetapi dengan parameter siluet yang BERBEDA
   (panjang lengan, bentuk kerah, panjang & kelonggaran badan, panjang & potongan kaki, bentuk rok, bingkai kacamata),
   jadi geometrinya memang berbeda — bukan sekadar ganti warna. */
{
const PAL=['#e7675b','#2f4858','#e9e4d6','#7a2e3c','#2e7d5b','#27466e','#e8a75c','#8a9bb8','#d9c7a3','#2a2c31','#f0c53a','#5b3f9a','#c0392b','#1f8a8a','#b0705a','#4d5a3a'];
const pc=i=>PAL[(i*7+3)%PAL.length],price=(base,i)=>Math.round((base+(i%9)*3000)/1000)*1000;
const addI=(id,slot,cat,model,name,color,p,g,x)=>add(id,slot,cat,model,name,color,p,g,x);
/* ---- ATASAN: leher x lengan x kelonggaran x panjang ---- */
const NECK={crew:['Crew Neck','u'],v:['V-Neck','u'],deepv:['Deep V','u'],scoop:['Scoop Neck','f'],boat:['Boat Neck','f'],henley:['Henley','u']};
const SLV={none:['Tanpa Lengan'],cap:['Lengan Cap'],short:['Lengan Pendek'],elbow:['Lengan Siku'],'34':['Lengan 3/4'],long:['Lengan Panjang']};
const FIT=[['Slim',.006,0,.97],['Regular',.014,.3,.96],['Loose',.03,.6,.92],['Oversize',.046,.95,.88],['Cropped',.012,.2,1.2],['Tunik',.02,.4,.84]];
const mkTop=P=>b=>{const top=P.neck==='v'?vneck(.15,.7):P.neck==='deepv'?vneck(.27,.85):P.neck==='scoop'?(a=>1.597-.055*Math.max(0,Math.cos(a))*(1-Math.min(1,Math.abs(Math.sin(a))*2.3))):P.neck==='boat'?(a=>1.6-.01*Math.max(0,Math.cos(a))):P.neck==='henley'?vneck(.05,.4):null;
 const o={hem:P.hem,ease:P.ease,box:P.box};if(top)o.top=top;
 if(P.sl==='none'){const t=a=>{const s=Math.abs(Math.sin(a));return Math.cos(a)>0?(s<.45?1.49:(s<.8?1.588:1.45)):(s<.45?1.525:(s<.8?1.588:1.45))};o.top=P.neck==='crew'?t:o.top||t;b.torso('a',o)}
 else{b.torso('a',o);b.sleeves('a',{len:P.sl,ease:Math.max(.006,P.ease*.7),cuff:'b',cuffH:P.sl==='long'?.03:.016,end:P.box>.5?.01:0,shoulder:P.box>.5?.012:.006})}
 if(P.neck==='crew')b.collarStand('b',.016);if(P.neck==='henley'){b.collarStand('b',.02);b.strip('b',0,.03,1.4,1.54,.007);b.buttons('c',[1.5,1.45,1.4],0)}
 if(P.neck==='boat'&&P.sl!=='none')b.band('b',1.57,1.6,.004);
 if(P.hem<1)b.rib('b',P.hem,P.hem+.022)};
let n=0;for(const nk in NECK)for(const sl in SLV){const fi=(n*5+Object.keys(NECK).indexOf(nk))%FIT.length,F_=FIT[fi],id='tx'+n,P={neck:nk,sl,ease:F_[1],box:F_[2],hem:F_[3]};
 if(nk==='crew'&&sl==='short'&&fi===1){n++;continue}
 if((nk==='scoop'||nk==='boat')&&sl==='none'&&F_[3]<1)P.hem=.99;
 M[id]=mkTop(P);addI('top-'+id,'shirt','top',id,'Kaos '+NECK[nk][0]+' '+SLV[sl][0]+' '+F_[0],pc(n),price(34000+fi*6000,n),(nk==='scoop'||nk==='boat'||F_[0]==='Cropped')&&nk!=='crew'?'f':NECK[nk][1]);n++}
/* hoodie & sweater tambahan */
M.hoodie_zip=b=>{hoodie(b,false,false);b.zip('m',.96,1.56,0)};M.hoodie_zip_over=b=>{hoodie(b,true,false);b.zip('m',.9,1.56,0)};M.hoodie_up_zip=b=>{hoodie(b,false,true);b.zip('m',.96,1.56,0)};
M.hoodie_crop=b=>{const o={hem:1.2,ease:.03,box:.7,top:a=>1.598};b.torso('a',o);b.sleeves('a',{len:'long',ease:.02,cuff:'b',cuffH:.05});b.rib('b',1.2,1.25);b.hoodDown('a','b',false);b.drawstring('c')};
M.sweater_v=b=>{b.torso('a',{hem:.95,ease:.022,box:.3,top:vneck(.2,.7)});b.sleeves('a',{len:'long',ease:.014,cuff:'b',cuffH:.06});b.rib('b',.95,1.0);b.band('c',1.0,1.012,.006)};
M.sweater_crop=b=>{b.torso('a',{hem:1.18,ease:.02,box:.4,ribs:knit});b.sleeves('a',{len:'long',ease:.014,cuff:'b',cuffH:.05});b.rib('b',1.18,1.23);b.collarStand('b',.03)};
M.sweater_over=b=>{b.torso('a',{hem:.86,ease:.05,box:.95,ribs:knit});b.sleeves('a',{len:'long',ease:.034,end:.01,cuff:'b',cuffH:.07,shoulder:.018});b.rib('b',.86,.93);b.collarStand('b',.034)};
M.sweater_zipneck=b=>{b.torso('a',{hem:.95,ease:.018,top:a=>1.598});b.sleeves('a',{len:'long',ease:.01,cuff:'b',cuffH:.05});b.collarStand('b',.04);b.zip('m',1.48,1.62,0);b.rib('b',.95,1.0)};
M.tank_long=b=>{M.tank(b);};M.tank_crop=b=>{const top=a=>{const s=Math.abs(Math.sin(a));return s<.8?1.588:1.45};b.torso('a',{hem:1.2,ease:.008,top})};
M.shirt_oxford=b=>{shirtBase(b,{ease:.014},{len:'long',ease:.008,cuff:'b',cuffH:.05});b.collar('b',.06,.9);b.band('c',1.3,1.31,.006)};
M.shirt_linen=b=>{shirtBase(b,{ease:.026,box:.5,hem:.92},{len:'elbow',ease:.02,roll:'b'},[1.45,1.35,1.25,1.15,1.05]);b.collar('a',.05,1.3)};
M.shirt_denim=b=>{shirtBase(b,{ease:.02,box:.3},{len:'long',ease:.014,cuff:'b',cuffH:.045},[1.45,1.36,1.27,1.18,1.09]);b.collar('b',.06,1.25);b.pocket('b',-.75,1.33,.4,.09,'a');b.pocket('b',.75,1.33,.4,.09,'a')};
M.shirt_crop=b=>{shirtBase(b,{ease:.016,hem:1.18},{len:'short',ease:.012},[1.5,1.43,1.36,1.29]);b.collar('b',.05,1.1)};
M.shirt_over=b=>{shirtBase(b,{ease:.045,box:.95,hem:.85},{len:'long',ease:.03,end:.01,cuff:'b',cuffH:.05},[1.49,1.4,1.3,1.2,1.1]);b.collar('b',.065,1.3);b.pocket('a',-.75,1.3,.45,.1)};
M.polo_stripe=b=>{M.polo(b);for(const y of[1.2,1.26,1.32])b.band('c',y,y+.02,.006)};M.polo_crop=b=>{b.torso('a',{hem:1.2,ease:.012,top:vneck(.06,.4)});b.sleeves('a',{len:'cap',cuff:'b',cuffH:.025});b.collar('b',.05,1.2);b.strip('b',0,.03,1.3,1.52,.007)};
M.jersey_long=b=>{M.jersey(b)};M.jersey_nba=b=>{M.tank_sport(b)};
const extraTops=[['hoodie_zip','Hoodie Zip','#5b6270',95000],['hoodie_zip_over','Hoodie Zip Oversized','#2a2c31',125000],['hoodie_up_zip','Hoodie Zip Tudung Terpasang','#6b4a3a',130000],['hoodie_crop','Hoodie Crop','#d8a7b6',99000,'f'],
 ['sweater_v','Sweater V-Neck Rajut','#4a5d7a',115000],['sweater_crop','Sweater Rajut Crop','#e6d8c3',105000,'f'],['sweater_over','Sweater Rajut Oversize','#9a7f6a',135000],['sweater_zipneck','Sweater Half-Zip','#2f4858',118000],
 ['tank_crop','Tank Crop','#f0c53a',32000,'f'],['shirt_oxford','Kemeja Oxford','#9fc2e0',98000],['shirt_linen','Kemeja Linen','#e9dfc9',92000],['shirt_denim','Kemeja Denim','#3f6996',99000],['shirt_crop','Kemeja Crop','#f3efe8',72000,'f'],['shirt_over','Kemeja Oversize','#7fa6a0',96000],
 ['polo_stripe','Polo Garis','#27466e',72000],['polo_crop','Polo Crop','#e58fb0',60000,'f']];
extraTops.forEach(([m,nm,c,p,g],i)=>addI('top-x-'+m,'shirt','top',m,nm,c,p,g||'u'));
/* ---- BAWAHAN: panjang kaki x potongan ---- */
const LENS=[['Panjang',.9],['Ankle',.82],['Cropped',.7],['Capri',.58],['Bermuda',.42],['Pendek',.3]];
const CUTS=[['Slim Taper',{ease:.006}],['Regular',{ease:.011,wide:.076}],['Relaxed',{ease:.02,wide:.095}],['Wide-Leg',{ease:.018,wide:.12}],['Baggy',{ease:.03,baggy:.02,wide:.11}],['Flare',{ease:.006,flare:.058}]];
let q=0;for(const[ln,len]of LENS)for(const[cn,co]of CUTS){if(len<.5&&co.flare)continue;const o=Object.assign({len},co,{len:len*(co.flare||co.wide>.1?1:.985)}),id='jx'+q;
 const style=q%3;M[id]=style===0?(b=>jeans(b,o)):style===1?(b=>{const oo=Object.assign({cuff:'b',cuffH:.035},o);b.legs('a',oo);b.waist('b',1.038,.03,.004);for(const sd of[-1,1])b.add('body','b',box(.008,.085,.008,sd*.11,.985,(b.F?.108:.093),0,0,sd*.5))}):(b=>{const oo=Object.assign({cuff:'b',cuffH:.03},o);b.legs('a',oo);b.waist('d',1.035,.04,.012);cargoPk(b,Math.min(.27,len*.5),oo)});
 addI('bot-x'+q,'pants','bottom',id,[ 'Jeans','Chino','Cargo'][style]+' '+ln+' '+cn,[ '#34507f','#b69b6b','#4d5a3a','#22304a','#6f8fb8','#565b66'][(q+style)%6],price(60000+style*8000-(len<.5?20000:0),q),'u');q++}
const mkSk=(bot,r1,o)=>b=>{skirtW(b,'a');b.skirt('a',Object.assign({bot,r1},o||{}));b.waist('b',1.045,.04,.018)};
[['Rok Mini Lurus',.72,.19,{pow:1.4},'#2b2f3a'],['Rok Mini Payung',.7,.26,{pow:.9},'#c0392b'],['Rok Mini Lipit Tenis',.72,.235,{pleat:.12,n:24,seg:100},'#f3efe8'],['Rok Midi Lipit Halus',.5,.28,{pleat:.09,n:30,seg:120},'#7d5a9b'],['Rok Midi Lurus',.5,.185,{pow:1.5},'#4a4f5c'],['Rok Midi Bergelombang',.47,.3,{wave:.05,n:11,seg:80},'#2e7d70'],
 ['Rok Panjang Lurus',.2,.2,{pow:1.5,rows:20},'#1a1b20'],['Rok Panjang Payung',.18,.34,{pow:1.1,rows:20},'#b0705a'],['Rok Maxi Lipit',.14,.33,{pleat:.1,n:26,seg:120,rows:22},'#35507a'],['Rok Balon Pendek',.7,.22,{wave:.05,n:8,seg:64},'#e58fb0'],['Rok Setengah Lingkaran',.55,.34,{pow:.8},'#c58a3d'],['Rok Tutu',.74,.3,{pleat:.06,n:40,seg:120,pow:.6},'#f0d7d2']].forEach(([nm,bot,r1,o,c],i)=>{const id='sk'+i;M[id]=mkSk(bot,r1,o);addI('bot-s'+i,'pants','bottom',id,nm,c,price(58000,i),'f')});
/* training / formal tambahan */
M.trousers_pleat=b=>{const o={len:.9,ease:.02,wide:.095};b.legs('a',o);b.waist('d',1.035,.032,.006);for(const sd of[-1,1])b.add('body','b',box(.01,.1,.01,sd*.055,.98,(b.F?.14:.14)));b.legPatch('b',.04,.455,()=>0,.11,o,.0035);b.legPatch('b',.465,.89,()=>0,.11,o,.0035)};
M.trousers_slim=b=>{const o={len:.89,ease:.005};b.legs('a',o);b.waist('d',1.035,.03,.005);b.legPatch('b',.04,.455,()=>0,.1,o,.003);b.legPatch('b',.465,.88,()=>0,.1,o,.003)};
M.trousers_wide=b=>{const o={len:.9,ease:.02,wide:.125};b.legs('a',o);b.waist('d',1.04,.045,.008);b.legPatch('b',.04,.455,()=>0,.11,o,.0035);b.legPatch('b',.465,.89,()=>0,.11,o,.0035)};
[['trousers_pleat','Celana Bahan Pleat','#2f3547'],['trousers_slim','Celana Bahan Slim','#1c1f27'],['trousers_wide','Celana Bahan Wide Leg','#8a8f96']].forEach(([m,nm,c],i)=>addI('bot-fx'+i,'pants','bottom',m,nm,c,120000+i*10000,'u',{formal:1}));
/* ---- OUTERWEAR: panjang x penutup x kerah ---- */
const JH=[['Crop',1.05],['Pendek',.96],['Panjang Sedang',.88]],JC=[['Zip',0],['Kancing',1],['Terbuka',2]],JK=[['Kerah Berdiri',0],['Kerah Lipat',1],['Berhoodie',2]];
let jj=0;for(const[hn,hem]of JH)for(const[cn,cl]of JC)for(const[kn,kl]of JK){const id='jxx'+jj,P={hem,cl,kl,ease:.026+(jj%3)*.01,box:.3+(jj%4)*.15};
 M[id]=b=>{const gp=cl===2?(y=>y>1.2?(y-1.2)*1.4:.03):(y=>y>1.52?(y-1.52)*4:0);jacket(b,{hem:P.hem,ease:P.ease,box:P.box,gap:gp},{cuff:'b',cuffH:.04,puff:kl===2?.008:0});
  if(kl===0)b.collarStand('b',.04,.072);if(kl===1)b.collar('b',.06,1.3);if(kl===2)b.hoodDown('a','b',false);
  if(cl===0)b.zip('m',P.hem+.02,1.55,0);if(cl===1)b.buttons('m',[1.45,1.33,1.21,1.09].filter(y=>y>P.hem+.04),.05);
  b.rib('b',P.hem,P.hem+.04);if(jj%2)for(const sd of[-1,1])b.pocket('b',sd*.85,P.hem+.07,.3,.09)};
 addI('out-x'+jj,'outer','outer',id,'Jaket '+hn+' '+cn+' '+kn,['#3f6996','#4d5a3a','#24201f','#8f2432','#e0a526','#1f8a8a','#1d2b52','#b0705a'][jj%8],price(120000+hn.length*1000,jj),'u');jj++}
M.coat_short=b=>{coat(b,false);};M.coat_belt=b=>{coat(b,true);};
M.bolero=b=>{b.torso('a',{hem:1.3,ease:.014,gap:y=>.25+(1.6-y)*.4,top:a=>1.595});b.sleeves('a',{len:'34',ease:.01,cuff:'b',cuffH:.03})};
M.blazer_crop=b=>{suit(b,false,'notch');};
M.cape=b=>{b.torso('a',{hem:1.05,ease:.03,top:a=>1.598,gap:y=>.3});b.collarStand('b',.03);b.skirt('a',{top:1.45,bot:.9,r0:.2,r1:.3,gap:t=>.25,min:.2})};
[['bolero','Bolero Pendek','#b0705a','f',95000],['cape','Cape Pendek','#4b4f57','f',160000],['coat_short','Coat Wol Pendek','#6b4a3a','u',280000],['coat_belt','Trench Sabuk Tebal','#8a7a55','u',330000]].forEach(([m,nm,c,g,p],i)=>addI('out-xe'+i,'outer','outer',m,nm,c,p,g));
/* ---- DRESS: atasan x rok ---- */
const BOD=[['Tali',a=>strapTop(a),0],['Lengan Cap',null,'cap'],['Lengan Pendek',null,'short'],['Lengan Panjang',null,'long']],SKT=[['Mini',.72,.22,{}],['Midi Lurus',.52,.2,{pow:1.5}],['Midi Payung',.5,.29,{wave:.03,n:10,seg:80}],['Maxi A-Line',.15,.33,{pow:1.2,rows:20}]];
let dd=0;for(const[bn,topf,sl]of BOD)for(const[sn,bot,r1,so]of SKT){const id='dx'+dd,F_=dd;
 M[id]=b=>{if(topf)b.torso('a',{hem:1.06,ease:.01,top:topf});else{b.torso('a',{hem:1.04,ease:.012,top:vneck(.08,.5)});b.sleeves('a',{len:sl,ease:.01,cuff:'b',cuffH:.016});b.collarStand('b',.015)}
  if(topf)straps(b,'a');under(b,'a');b.skirt('a',Object.assign({top:1.08,bot,r0:b.F?.14:.17,r1,min:.18},so));b.waist('b',1.08,.03,b.F?-.008:.012)};
 addI('dr-x'+dd,'full','dress',id,'Dress '+bn+' '+sn,['#f08a6e','#5b9fbb','#8aa37b','#7a1f3d','#1f3b73','#b0705a','#2e7d70','#7d5a9b'][dd%8],price(110000+dd*4000,dd),'f');dd++}
M.jumpsuit_wide=b=>{M.overall(b)};M.suit2=b=>{fullSuit(b,false)};
}

F.CLOTHING_COUNT=ITEMS.length;
F.MODELS=M;

/* ---------------------------------------------------------------- sepatu (ruang lutut: lantai = -0.498) ---------------------------------------------------------------- */
const FLOOR=-.498;
function loft(sec,yb,n,flat){ // sec=[z,halfW,height] ; dasar rata di yb(z)
 const Y=typeof yb==='function'?yb:()=>yb,s=[[sec[0][0]-.004,0,0]].concat(sec,[[sec[sec.length-1][0]+.004,0,0]]),p=flat||.55;
 return fromGrid(16,s.length-1,(u,v)=>{const k=v*(s.length-1),i=Math.min(s.length-2,Math.floor(k)),t=k-i,z=lerp(s[i][0],s[i+1][0],t),w=lerp(s[i][1],s[i+1][1],t),h=lerp(s[i][2],s[i+1][2],t),a=u*2*PI,c=Math.cos(a),sn=Math.sin(a);
  return[w*Math.sign(c)*Math.pow(Math.abs(c),p),Y(z)+(sn>0?h*Math.pow(sn,p):0),z]},true,true)}
const SOLE=(sh,th,y,grow)=>loft(sh.map(r=>[r[0],r[1]+(grow||.004),th]),y===undefined?FLOOR:y,0,.35);
const OUT=[[-.078,.036,0],[-.05,.05,0],[0,.052,0],[.06,.058,0],[.11,.057,0],[.145,.045,0],[.165,.022,0]];
const PTD=[[-.078,.034,0],[-.05,.048,0],[0,.046,0],[.06,.053,0],[.11,.047,0],[.15,.03,0],[.18,.008,0]];
const up=(o,hs,base,flat)=>loft(o.map((r,i)=>[r[0],r[1],hs[i]]),base,0,flat);
const collarRing=(y,r,th)=>xf(new T.TorusGeometry(r,th||.008,6,18),0,y,-.008,PI/2);
const shaftCyl=(y0,y1,r0,r1)=>xf(new T.CylinderGeometry(r1,r0,y1-y0,16,1,true),0,(y0+y1)/2,-.004);
const laces=(role,y0,n,P)=>{for(let i=0;i<n;i++)P.push([role,box(.052-i*.003,.006,.009,0,y0-i*.0085,.034+i*.022,.36,0,0)])};
const footSkin=(P,yb,h)=>{const Y=typeof yb==='function'?yb:()=>yb;P.push(['s',up([[-.062,.03,0],[-.035,.041,0],[.0,.041,0],[.05,.048,0],[.09,.047,0],[.12,.038,0],[.138,.018,0]],h||[.05,.066,.062,.04,.028,.022,.015],Y,.7)]);for(let i=0;i<5;i++)P.push(['s',ball(.0095-i*.0008,-.028+i*.014,Y(.135)+.012,.137-Math.abs(i-1)*.006,1,.9,1.3)])};
const SHOE={
 sneaker(P){P.push(['w',SOLE(OUT,.028,FLOOR,.006)]);P.push(['a',up(OUT,[.05,.07,.072,.05,.038,.03,.015],FLOOR+.026)]);P.push(['w',up([[.11,.05,0],[.14,.047,0],[.17,.022,0]],[.034,.028,.012],FLOOR+.024)]);laces('w',FLOOR+.104,4,P);P.push(['b',collarRing(FLOOR+.092,.042)]);P.push(['b',box(.03,.04,.012,0,FLOOR+.07,-.082)])},
 running(P){const y=z=>FLOOR+(z>.06?Math.pow((z-.06)/.11,2)*.022:0);P.push(['d',loft(OUT.map(r=>[r[0],r[1]+.008,.012]),y,0,.35)]);P.push(['w',loft(OUT.map((r,i)=>[r[0]-(i?0:.012),r[1]+.006,[.042,.04,.03,.024,.022,.02,.016][i]]),z=>y(z)+.01,0,.45)]);
  P.push(['a',up(OUT,[.04,.066,.066,.044,.032,.024,.012],z=>y(z)+.03)]);for(const sd of[-1,1]){P.push(['c',tube([[sd*.052,FLOOR+.05,-.05],[sd*.062,FLOOR+.045,.02],[sd*.058,FLOOR+.068,.09]],.0065,false,10,5)])}laces('d',FLOOR+.102,4,P);P.push(['c',box(.04,.024,.016,0,FLOOR+.096,-.07,-.4)]);P.push(['b',collarRing(FLOOR+.094,.041)])},
 hightop(P){P.push(['w',SOLE(OUT,.03,FLOOR,.006)]);P.push(['a',up(OUT,[.07,.085,.078,.052,.038,.03,.015],FLOOR+.028)]);P.push(['a',shaftCyl(FLOOR+.07,FLOOR+.17,.05,.048)]);P.push(['w',collarRing(FLOOR+.17,.048,.009)]);P.push(['w',up([[.11,.05,0],[.14,.047,0],[.17,.022,0]],[.036,.03,.014],FLOOR+.026)]);
  laces('w',FLOOR+.108,4,P);for(let i=0;i<3;i++)P.push(['w',box(.05,.006,.008,0,FLOOR+.122+i*.018,.047-i*.001)]);for(const sd of[-1,1])P.push(['w',xf(new T.CylinderGeometry(.018,.018,.004,14),sd*.05,FLOOR+.12,-.008,0,0,PI/2)])},
 lowtop(P){P.push(['w',SOLE(OUT,.018,FLOOR,.005)]);P.push(['d',SOLE(OUT,.005,FLOOR+.009,.0062)]);P.push(['a',up(OUT,[.05,.064,.058,.04,.03,.022,.012],FLOOR+.018,.6)]);P.push(['w',up([[.12,.052,0],[.145,.044,0],[.168,.022,0]],[.028,.024,.012],FLOOR+.017)]);laces('w',FLOOR+.082,3,P);P.push(['b',collarRing(FLOOR+.074,.04,.006)])},
 boots(P){P.push(['d',SOLE(OUT,.026,FLOOR,.009)]);for(let i=0;i<6;i++)P.push(['d',box(.12,.012,.014,0,FLOOR+.006,-.06+i*.042)]);P.push(['a',up(OUT,[.085,.095,.085,.064,.052,.042,.02],FLOOR+.025)]);P.push(['a',shaftCyl(FLOOR+.08,FLOOR+.22,.054,.058)]);P.push(['b',collarRing(FLOOR+.22,.058,.012)]);
  for(let i=0;i<5;i++){P.push(['e',box(.056,.007,.008,0,FLOOR+.118+i*.022,.054-i*.0018)])}for(let i=0;i<3;i++)P.push(['e',box(.05,.006,.009,0,FLOOR+.112-i*.009,.066+i*.022,.36)]);P.push(['b',up([[.1,.056,0],[.14,.05,0],[.172,.026,0]],[.052,.044,.022],FLOOR+.025)])},
 chelsea(P){P.push(['d',SOLE(PTD,.014,FLOOR,.004)]);P.push(['d',box(.092,.026,.058,0,FLOOR+.013,-.048)]);P.push(['a',up(PTD,[.082,.09,.08,.054,.038,.028,.012],FLOOR+.014,.65)]);P.push(['a',shaftCyl(FLOOR+.07,FLOOR+.17,.048,.047)]);P.push(['b',collarRing(FLOOR+.17,.047,.006)]);
  for(const sd of[-1,1])P.push(['d',box(.006,.085,.04,sd*.049,FLOOR+.124,-.004,0,0,0)]);P.push(['b',box(.018,.04,.006,0,FLOOR+.183,-.054)])},
 derby(P){P.push(['d',SOLE(PTD,.013,FLOOR,.005)]);P.push(['d',box(.09,.024,.054,0,FLOOR+.012,-.05)]);P.push(['a',up(PTD,[.055,.07,.066,.044,.03,.022,.01],FLOOR+.012,.65)]);for(const sd of[-1,1])P.push(['b',box(.024,.006,.07,sd*.024,FLOOR+.08,.033,.34,0,sd*-.25)]);laces('d',FLOOR+.092,3,P);P.push(['d',collarRing(FLOOR+.072,.039,.005)])},
 loafer(P){P.push(['d',SOLE(OUT,.014,FLOOR,.004)]);P.push(['a',up(OUT,[.042,.056,.046,.036,.03,.022,.012],FLOOR+.012,.6)]);P.push(['b',box(.082,.008,.026,0,FLOOR+.056,.052,.32)]);P.push(['e',box(.022,.01,.012,0,FLOOR+.061,.052,.32)]);
  P.push(['b',tube([[-.036,FLOOR+.048,.04],[-.038,FLOOR+.042,.105],[0,FLOOR+.038,.138],[.038,FLOOR+.042,.105],[.036,FLOOR+.048,.04]],.0042,false,18,5)]);P.push(['d',xf(new T.TorusGeometry(.036,.005,6,16),0,FLOOR+.062,-.006,PI/2,0,0,1,1.25,1)])},
 oxford(P){P.push(['d',SOLE(PTD,.012,FLOOR,.007)]);P.push(['d',box(.092,.028,.056,0,FLOOR+.014,-.05)]);P.push(['a',up(PTD,[.06,.074,.07,.048,.032,.022,.01],FLOOR+.012,.62)]);P.push(['b',tube([[-.05,FLOOR+.02,.112],[-.032,FLOOR+.045,.114],[0,FLOOR+.053,.115],[.032,FLOOR+.045,.114],[.05,FLOOR+.02,.112]],.004,false,16,5)]);
  P.push(['b',up([[.116,.048,0],[.15,.033,0],[.183,.011,0]],[.032,.024,.011],FLOOR+.013,.62)]);laces('e',FLOOR+.094,4,P);P.push(['d',collarRing(FLOOR+.076,.039,.005)])},
 sandal(P){footSkin(P,FLOOR+.026);P.push(['d',SOLE(OUT,.014,FLOOR,.006)]);P.push(['a',SOLE(OUT,.014,FLOOR+.013,.003)]);for(const[z,w,h]of[[.095,.052,.035],[.045,.052,.05]])P.push(['a',xf(new T.TorusGeometry(w,.0085,5,16,PI),0,FLOOR+.027,z,0,0,0,1,h/w,1)]);
  P.push(['a',collarRing(FLOOR+.085,.043,.0085)]);for(const sd of[-1,1])P.push(['a',box(.012,.064,.022,sd*.044,FLOOR+.057,-.022)]);P.push(['e',box(.022,.018,.008,.047,FLOOR+.085,0,0,PI/2)])},
 slide(P){footSkin(P,FLOOR+.033);P.push(['a',SOLE(OUT,.034,FLOOR,.008)]);P.push(['b',xf(new T.CylinderGeometry(.057,.057,.064,18,1,true,-PI/2,PI),0,FLOOR+.032,.062,PI/2,0,0,1,1,.9)]);for(const x of[-.012,.012])P.push(['w',box(.009,.004,.05,x,FLOOR+.085,.062)])},
 heels(P){const y=z=>FLOOR+clamp((.1-z)/.16,0,1)*.052;footSkin(P,z=>y(z)+.012,[.05,.062,.054,.036,.025,.02,.013]);P.push(['a',loft(PTD.map(r=>[r[0],r[1]+.003,.012]),y,0,.4)]);P.push(['a',up([[.075,.052,0],[.11,.049,0],[.15,.031,0],[.183,.009,0]],[.036,.038,.027,.012],z=>y(z)+.01,.65)]);
  P.push(['a',xf(new T.CylinderGeometry(.014,.006,.062,10),0,FLOOR+.031,-.058)]);P.push(['a',loft([[-.078,.035,.04],[-.06,.045,.045],[-.035,.044,.02]],z=>y(z)+.008,0,.6)]);P.push(['a',collarRing(FLOOR+.104,.04,.0048)])},
 flats(P){footSkin(P,FLOOR+.012,[.045,.062,.052,.03,.022,.018,.012]);P.push(['d',SOLE(OUT,.009,FLOOR,.002)]);P.push(['a',up([[.065,.053,0],[.09,.055,0],[.12,.051,0],[.148,.04,0],[.163,.02,0]],[.036,.04,.035,.025,.012],FLOOR+.008,.65)]);
  for(const sd of[-1,1]){P.push(['a',tube([[sd*.051,FLOOR+.028,.065],[sd*.048,FLOOR+.032,0],[sd*.039,FLOOR+.04,-.055],[0,FLOOR+.045,-.075]],.011,false,14,6)]);P.push(['b',xf(new T.ConeGeometry(.012,.026,4),sd*.014,FLOOR+.046,.069,0,0,sd*PI/2,1,1,.55)])}P.push(['b',ball(.006,0,FLOOR+.046,.069)])},
 sportshoe(P){for(const[x,z]of[[-.035,-.055],[.035,-.055],[-.04,.01],[.04,.01],[-.04,.075],[.04,.075],[-.025,.13],[.025,.13]])P.push(['d',xf(new T.CylinderGeometry(.008,.005,.018,8),x,FLOOR+.009,z)]);
  P.push(['w',loft(OUT.map(r=>[r[0],r[1]+.005,.022]),FLOOR+.016,0,.4)]);P.push(['a',up(OUT,[.078,.092,.078,.05,.036,.028,.014],FLOOR+.034,.6)]);P.push(['b',xf(new T.TorusGeometry(.058,.012,5,18,PI),0,FLOOR+.066,.028,-.25,0,0,1,.95,1)]);laces('w',FLOOR+.114,3,P);P.push(['d',collarRing(FLOOR+.11,.045,.011)]);
  for(const sd of[-1,1])for(let i=0;i<3;i++)P.push(['d',box(.006,.044,.012,sd*.058,FLOOR+.06,-.02+i*.028,-.6)])}};
F.SHOES=SHOE;

/* ---------------------------------------------------------------- kacamata (ruang kepala) ---------------------------------------------------------------- */
const CX=.045,CY=.02,EZ=.134,bend=x=>EZ-Math.max(0,Math.abs(x)-.03)*.22-Math.pow(Math.max(0,Math.abs(x)-.06),1)*.3;
const sup=(a,b,n,N)=>{const o=[];for(let i=0;i<(N||28);i++){const t=i/(N||28)*2*PI,c=Math.cos(t),s=Math.sin(t);o.push([a*Math.sign(c)*Math.pow(Math.abs(c),2/n),b*Math.sign(s)*Math.pow(Math.abs(s),2/n)])}return o};
const GL={ // outline lensa kanan relatif pusat (x+ = sisi luar)
 round:{o:sup(.03,.03,2),r:.0032},square:{o:sup(.033,.029,6,36),r:.0046},rectangle:{o:sup(.035,.018,5,36),r:.0036},oval:{o:sup(.035,.022,2),r:.003},
 aviator:{o:[[-.03,.02],[-.012,.026],[.018,.027],[.035,.018],[.036,0],[.029,-.022],[.012,-.034],[-.008,-.031],[-.025,-.017],[-.032,.002]],r:.0024,double:1},
 wayfarer:{o:[[-.03,.023],[.008,.027],[.041,.029],[.038,.012],[.028,-.022],[.012,-.025],[-.016,-.024],[-.025,-.014],[-.031,.008]],r:.0052,brow:.0075},
 cateye:{o:[[-.03,.012],[-.012,.021],[.014,.024],[.032,.03],[.05,.04],[.04,.012],[.03,-.012],[.01,-.022],[-.012,-.022],[-.027,-.01]],r:.0045},
 rimless:{o:sup(.033,.022,3.4),r:0},halfrim:{o:sup(.034,.022,3.6,36),r:.0042,half:1},
 sunglasses:{o:sup(.035,.027,2.8),r:.0042,dark:1},oversized:{o:sup(.044,.04,3,36),r:.0055,dark:1,dy:-.004},sport:{sport:1,dark:1}};
function glassesParts(model){const d=GL[model],P=[];const temple=(sd,hx,hy)=>P.push(['a',tube([[sd*hx,hy,bend(hx)],[sd*.108,hy+.002,.096],[sd*.127,hy,.052],[sd*.129,.026,.004],[sd*.126,.008,-.022],[sd*.12,-.022,-.038]],.0032,false,28,6)]);
 if(d.sport){const W=.093,top=x=>CY+.026-Math.pow(x/W,4)*.01,low=x=>CY-.026+Math.max(0,1-Math.abs(x)/.016)*.02+Math.pow(Math.abs(x)/W,3)*.014,z=x=>EZ+.002-Math.pow(x/W,2)*.04;
  P.push(['l',fromGrid(32,6,(u,v)=>{const x=(u*2-1)*W;return[x,lerp(low(x),top(x),v),z(x)]})]);const pts=[];for(let i=0;i<=16;i++){const x=(i/8-1)*W;pts.push([x,top(x),z(x)])}P.push(['a',tube(pts,.0058,false,40,7)]);
  for(const sd of[-1,1]){temple(sd,W,CY+.016);P.push(['e',box(.006,.012,.03,sd*.116,CY+.014,.076,0,sd*-.45,0)])}P.push(['d',ball(.006,0,CY+.002,EZ+.002,1,1.6,.8)]);return P}
 for(const sd of[-1,1]){const cy=CY+(d.dy||0),pts=d.o.map(p=>{const x=CX*sd+p[0]*sd+(d.o===GL.oversized.o?sd*.006:0),y=cy+p[1];return[x,y,bend(x)]});
  const sh=new T.Shape();d.o.forEach((p,i)=>{const x=CX*sd+p[0]*sd,y=cy+p[1];if(i)sh.lineTo(x,y);else sh.moveTo(x,y)});const lg=new T.ShapeGeometry(sh);{const q=lg.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,bend(q.getX(i))-.0012);lg.computeVertexNormals()}P.push(['l',lg]);
  const sharp=d.o.length<14;
  if(d.r){if(d.half){const hp=pts.filter(p=>p[1]>=cy-.004);hp.sort((a,b)=>a[0]-b[0]);P.push(['a',tube(hp,d.r,false,30,7)]);P.push(['e',tube(pts.filter(p=>p[1]<cy-.002).sort((a,b)=>a[0]-b[0]),.0008,false,20,4)])}else P.push(['a',tube(pts,d.r,true,sharp?48:56,7,sharp&&model!=='cateye')])}
  if(d.brow){P.push(['a',tube(pts.filter(p=>p[1]>cy+.01).sort((a,b)=>a[0]-b[0]),d.brow,false,16,7)])}
  const out=d.o.reduce((m,p)=>Math.max(m,p[0]),0),hi=model==='cateye'?.036:(model==='aviator'?.018:.012);temple(sd,CX+out+(model==='oversized'?0:0),cy+hi);
  if(!d.r){P.push(['m',ball(.0035,sd*(CX+out),cy+hi,bend(CX+out))]);P.push(['m',ball(.0035,sd*(CX-.032),cy+.008,bend(.012))])}
  P.push(['c',ball(.0033,sd*.017,CY-.008,EZ-.008,1,2,1)])}
 const bx=CX-Math.max(...d.o.map(p=>-p[0]))+.001;P.push(['a',tube([[-bx,CY+.008,EZ],[0,CY+.018,EZ+.003],[bx,CY+.008,EZ]],d.r?Math.min(.0036,d.r):.0022,false,14,6)]);
 if(d.double)P.push(['a',tube([[-bx-.008,CY+.025,EZ],[0,CY+.028,EZ+.002],[bx+.008,CY+.025,EZ]],.0022,false,10,6)]);return P}
F.GLASSES=GL;
/* ---- KACAMATA: bingkai superellipse berbeda-beda (lebar, tinggi, kekotakan, ketebalan, lensa gelap) ---- */
{const sh=[['Bulat Kecil',.026,.026,2,.0028],['Bulat Besar',.037,.037,2,.0034],['Persegi Kecil',.028,.024,5,.004],['Persegi Besar',.038,.034,6,.005],['Persegi Panjang Tipis',.037,.015,6,.003],['Oval Lebar',.04,.024,2,.0032],
 ['Oval Tinggi',.028,.032,2,.0032],['Hexagon',.032,.03,3,.0035],['Squircle',.034,.03,3.4,.0042],['Pilot Besar',.04,.034,2.6,.0028],['Bingkai Tebal Kotak',.035,.03,5,.0075],['Bingkai Tebal Bulat',.032,.032,2,.0072],
 ['Tipis Kutu Buku',.03,.027,3,.0022],['Browline Retro',.034,.026,4,.004],['Kotak Gaya Kantor',.036,.025,5,.0034],['Mata Kucing Lembut',.034,.026,2.5,.0036]];
let k=0;for(const dark of[0,1])for(const[nm,a,b,n,r]of sh){if(dark&&k>=24)break;const id='gx'+k;GL[id]={o:sup(a,b,n,36),r,dark:dark?1:undefined,brow:nm==='Browline Retro'?.006:undefined};
 const C=['#2a2320','#1f2126','#c9a04a','#8a1f3d','#6b4a2f','#b9c0c9','#d4373a','#23262e'][k%8];
 add('gl-x'+k,'glasses','glasses',id,(dark?'Sunglasses ':'Kacamata ')+nm,C,60000+(k%7)*8000,'u',{lens:dark?(['#15171d','#4a5a3a','#7a5340','#1d6fae'][k%4]):(['#bfe3f2','#cfe8f5','#d9c2e8'][k%3])});k++}
}


/* ================================================================ PEMASANGAN KE KARAKTER ================================================================ */
const CACHE=new Map(),_c=[0,0,0];
function shade(hex,f){const n=parseInt(hex.slice(1),16),m=v=>clamp(Math.round(f<0?v*(1+f):v+(255-v)*f),0,255);return'#'+((1<<24)+(m(n>>16)<<16)+(m(n>>8&255)<<8)+m(n&255)).toString(16).slice(1)}
function lum(hex){const n=parseInt(hex.slice(1),16);return((n>>16)*.3+(n>>8&255)*.59+(n&255)*.11)/255}
/* peran warna: a utama, b aksen, c terang, d gelap, e kontras, m logam, w sol putih, l lensa, s kulit */
function roleColor(r,col,it,lens,skin){switch(r){case'a':return col;case'b':return lum(col)>.3?shade(col,-.26):shade(col,.26);case'c':return lum(col)>.82?'#33415c':'#f2f0ea';case'd':return lum(col)<.16?'#3a3d46':'#1c1d22';
 case'e':return it.model==='suit_full'?'#8c2f39':(it.model==='dress_cheongsam'?'#e2b64a':(it.slot==='feet'?(lum(col)<.3?'#c9b487':'#2a2422'):'#e2b64a'));case'm':return'#c9ced6';case'w':return lum(col)>.85?'#d5d9de':'#f1f1ee';case'l':return lens;case's':return skin}return col}
function geomFor(it,female){const key=it.model+'|'+it.slot+'|'+(female?'f':'m');let e=CACHE.get(key);if(e)return e;
 let parts=[],dyn=[],cov={};
 if(it.slot==='feet'){const P=[];SHOE[it.model](P);for(const[role,geo]of P){parts.push({par:'kL',role,geo});parts.push({par:'kR',role,geo})}}
 else if(it.slot==='glasses'){for(const[role,geo]of glassesParts(it.model))parts.push({par:'head',role,geo})}
 else{let b=new Builder(female);try{M[it.model](b)}catch(err){console.warn('[fashion] model gagal',it.model,err);b=new Builder(female);M.t_regular(b)}parts=b.P;dyn=b.dyn;cov=b.cov}
 const by=new Map();for(const p of parts){const k=p.par+'|'+p.role;let a=by.get(k);if(!a)by.set(k,a=[]);a.push(p.geo)}
 const meshes=[];for(const[k,list]of by){const[par,role]=k.split('|');meshes.push({par,role,geo:merge(list)})}
 const dm=new Map();for(const d of dyn){let a=dm.get(d.role);if(!a)dm.set(d.role,a=[]);a.push(d.geo)}
 e={meshes,dyn:[...dm].map(([role,list])=>({role,geo:merge(list)})),cov};CACHE.set(key,e);return e}
F.cacheSize=()=>CACHE.size;
/* deformasi rok/ekor jubah mengikuti pinggul & lutut (sudut negatif = kaki ke depan) */
function deformSkirt(mesh,u){const aL=u.hL.rotation.x,aR=u.hR.rotation.x,kL=u.kL.rotation.x,kR=u.kR.rotation.x,key=aL.toFixed(2)+aR.toFixed(2)+kL.toFixed(2)+kR.toFixed(2);if(mesh.userData.k===key)return;mesh.userData.k=key;
 const rest=mesh.userData.rest,p=mesh.geometry.attributes.position,out=p.array,HY=.94,KY=.48;
 const mnA=Math.min(aL,aR,0),mxA=Math.max(aL,aR,0),mxK=Math.max(kL,kR),mnK=Math.min(kL,kR);
 for(let i=0;i<out.length;i+=3){const x=rest[i];let y=rest[i+1],z=rest[i+2];const w0=clamp((1.0-y)/.2,0,1);if(!w0){out[i]=x;out[i+1]=y;out[i+2]=z;continue}
  const r=Math.hypot(x,z)||1,cz=Math.abs(z)/r,s=clamp(x/(r*1.2)+.5,0,1),own=lerp(aL,aR,s),a=lerp(own,z>=0?mnA:mxA,cz)*w0;
  if(y<KY+.08){const kn=lerp(lerp(kL,kR,s),z>=0?mnK:mxK,cz)*clamp((KY+.08-y)/.16,0,1),c=Math.cos(kn),sn=Math.sin(kn),dy=y-KY;y=KY+dy*c-z*sn;z=dy*sn+z*c}
  const c=Math.cos(a),sn=Math.sin(a),dy=y-HY;out[i]=x;out[i+1]=HY+dy*c-z*sn;out[i+2]=dy*sn+z*c}
 p.needsUpdate=true}
function state(g){const u=g.userData;if(u._mt)return u._mt;
 const hd=u.head,parts={body:u.body,head:hd,sL:u.sL,sR:u.sR,eL:u.eL,eR:u.eR,hL:u.hL,hR:u.hR,kL:u.kL,kR:u.kR};
 const base={sp:u.shirtParts.slice(),pp:u.pantsParts.slice(),arm:[u.eL.children[0],u.eL.children[1],u.eR.children[0],u.eR.children[1]],shoe:[u.kL.children[2],u.kR.children[2]]};
 const orig=new Map();for(const m of[...base.sp,...base.pp,...base.arm,...base.shoe])orig.set(m,m.material);
 const hair=hd.children.filter(c=>c.geometry&&typeof HG!=='undefined'&&(c.geometry===HG.hairLong||c.geometry===HG.hairShort||c.geometry===HG.hairBob||c.geometry===HG.cap));
 return u._mt={parts,base,orig,hair,added:[],mats:new Map(),watch:null,skin:base.arm[1].material}}
function material(st,key,color,opts){let m=st.mats.get(key);if(!m){m=new T.MeshLambertMaterial(Object.assign({color,side:T.DoubleSide},opts||{}));st.mats.set(key,m)}else m.color.set(color);return m}
function clear(st){for(const m of st.added){if(m.parent)m.parent.remove(m);if(m.userData.own)m.geometry.dispose()}st.added.length=0;
 for(const[m,mat]of st.orig){m.material=mat;m.visible=true}for(const h of st.hair)h.visible=true}
F.release=g=>{const u=g&&g.userData;if(!u||!u._mt)return;clear(u._mt);for(const m of u._mt.mats.values())m.dispose();u._mt.mats.clear();u._mt=null};
function lodReset(g){const c=g.userData._mtLod;if(!c)return;for(const o of c.tiny)o.layers.mask=1;for(const o of c.cast)o.castShadow=true;g.userData._mtLod=null}
/* o: {colors:{id:'#rrggbb', 'id:lens':...}, glassesOff, shadow:false} */
F.dress=function(g,worn,o){
 T=window.THREE;o=o||{};const u=g.userData,st=state(g),colors=o.colors||{},female=u.gender==='f';
 lodReset(g);clear(st);
 const get=s=>{const it=worn&&BY.get(worn[s]);return it&&it.slot===s?it:null};
 const full=get('full'),shirt=full?null:get('shirt'),pants=full?null:get('pants'),outer=get('outer'),feet=get('feet'),gl=get('glasses'),wa=get('watch');
 const skin=st.skin,skinHex='#'+skin.color.getHexString(),{sp,pp,arm,shoe}=st.base;
 const colorOf=it=>F.hex(colors[it.id])||it.color;
 /* mantel bawaan karakter pria disembunyikan bila memakai atasan/outer/dress sendiri */
 const coatOff=!!(full||shirt||outer),coat=u.coatMeshes||[];
 for(const m of coat)m.visible=!coatOff&&!(pants&&(m.parent===u.hL||m.parent===u.hR));
 const setCov=(cov,mat)=>{ // warnai mesh dasar sesuai cakupan
  if(cov.arm===3){sp[3]&&(sp[3].material=mat,sp[4].material=mat);for(const a of arm)a.material=mat}else if(cov.arm===2){sp[3].material=mat;sp[4].material=mat}};
 const wear=(it,layer)=>{const e=geomFor(it,female),col=colorOf(it),lens=it.slot==='glasses'?(F.hex(colors[it.id+':lens'])||it.lens):'#000000';
  const matOf=role=>{if(role==='s')return skin;const c=roleColor(role,col,it,lens,skinHex);
   if(role==='l'){const d=GL[it.model].dark;const m=material(st,layer+'l',c,{transparent:true,opacity:d?.9:.32,depthWrite:false});m.opacity=d?.9:.32;return m}
   return material(st,layer+role,c)};
  for(const p of e.meshes){const m=new T.Mesh(p.geo,matOf(p.role));m.castShadow=o.shadow!==false&&p.par!=='head';st.parts[p.par].add(m);st.added.push(m)}
  for(const d of e.dyn){const geo=d.geo.clone(),m=new T.Mesh(geo,matOf(d.role));m.userData.own=true;m.userData.skirt=true;m.userData.rest=d.geo.attributes.position.array;geo.boundingSphere=new T.Sphere(new T.Vector3(0,.7,0),1.1);
   m.castShadow=o.shadow!==false;m.onBeforeRender=()=>deformSkirt(m,u);u.body.add(m);st.added.push(m)}
  return{e,mat:()=>matOf('a'),matOf}};
 /* atasan / dress */
 const top=full||shirt;
 if(top){const w=wear(top,'t'),cov=w.e.cov,mat=w.mat();
  for(const i of[0,1,2,3,4])sp[i].material=skin;for(const a of arm)a.material=skin;
  if(sp[5])sp[5].visible=false;
  const smat=(top.model==='t_raglan')?w.matOf('a'):(top.model==='jk_varsity'?w.matOf('c'):(/suit_full|tuxedo/.test(top.model)?w.matOf('a'):(top.model==='overall'?w.matOf('c'):mat)));
  if(cov.arm){sp[1].material=smat;sp[2].material=smat}setCov(cov,smat);
  if(cov.hair)for(const h of st.hair)h.visible=false;
  if(full){for(const m of pp)m.material=skin;
   if(cov.leg===3)for(const m of pp)m.material=mat;else if(cov.pelvis)pp[6].material=mat}}
 /* bawahan */
 if(pants){const w=wear(pants,'p'),cov=w.e.cov,mat=w.mat();
  for(const m of pp)m.material=skin;
  if(cov.leg===3)for(const m of pp)m.material=mat;else{if(cov.leg>=2){pp[0].material=mat;pp[3].material=mat}pp[6].material=mat}}
 /* outerwear di atas lapisan dalam */
 if(outer){const w=wear(outer,'o'),cov=w.e.cov,m=outer.model==='jk_varsity'?w.matOf('c'):w.mat();
  if(!top&&sp[5])sp[5].visible=false;
  if(cov.arm){ // lengan lapisan dalam disembunyikan agar tidak menembus jaket
   sp[1].material=m;sp[2].material=m;setCov(cov,m);
   const inner=st.added.filter(x=>x.material&&top&&[...st.mats].some(([k,v])=>v===x.material&&k[0]==='t')&&(x.parent===u.sL||x.parent===u.sR||x.parent===u.eL||x.parent===u.eR));for(const x of inner)x.visible=false}
  else if(!top){for(const i of[3,4])sp[i].material=sp[0].material}
  /* rok dress di bawah coat tetap terlihat; badan lapisan dalam tidak perlu disentuh */}
 /* sepatu */
 if(feet){wear(feet,'f');for(const s of shoe)s.visible=false}
 if(u.coatBoots)for(const b of u.coatBoots)b.visible=!feet&&!(pants||full);
 /* kacamata */
 if(gl){wear(gl,'g');u.glasses.visible=false;if(u.coatGlasses)u.coatGlasses.visible=false}
 else{u.glasses.visible=!u.coatLook&&!!u.defGlasses&&!o.glassesOff;if(u.coatGlasses)u.coatGlasses.visible=!o.glassesOff}
 /* jam tangan */
 if(wa){const col=colorOf(wa),band=new T.Mesh(F._band||(F._band=new T.CylinderGeometry(.049,.049,.028,12)),material(st,'wa',col)),face=new T.Mesh(F._face||(F._face=new T.BoxGeometry(.012,.036,.036)),material(st,'wf',wa.face||'#ffffff'));
  if(female)band.scale.set(.86,1,.86);face.position.set(female?-.044:-.051,-.2,0);band.position.y=-.2;u.eL.add(band,face);st.added.push(band,face)}
};
/* patung etalase: satukan semua mesh yang terlihat menjadi beberapa mesh statis (hemat draw call) */
F.bake=function(g){T=window.THREE;g.updateMatrixWorld(true);const inv=new T.Matrix4().copy(g.matrixWorld).invert(),by=new Map();
 (function walk(o){if(!o.visible)return;if(o.isMesh&&o.geometry&&o.material&&o.material.color){const k=o.material.color.getHexString()+(o.material.transparent?'|t':'');let e=by.get(k);if(!e)by.set(k,e={m:o.material,l:[]});
   const geo=o.geometry.clone();geo.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));e.l.push(geo)}for(const c of o.children)walk(c)})(g);
 return[...by.values()].map(e=>({geo:merge(e.l),material:e.m}))};
})();
