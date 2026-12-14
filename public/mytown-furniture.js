// ===== TOKO FURNITUR, INVENTARIS, GUDANG & DEKORASI RUMAH =====
(()=>{
const KEY='myTownFurniture',H=HOME,FLOORS=[H.G+.03,H.F1+.03,H.F2+.03];
// part: [lebar,tinggi,dalam,x,y(bawah),z,warna,menyala]
const legs=(w,d,h,c)=>[-1,1].flatMap(a=>[-1,1].map(b=>[.08,h,.08,a*(w/2-.08),0,b*(d/2-.08),c]));
const CAT={
sofa:['Sofa','🛋️',850000,'Perabot',[[2.2,.45,.9,0,0,0,0x4b6a8a],[2.2,.55,.22,0,.45,-.34,0x3f5a77],[.22,.25,.9,-.99,.45,0,0x3f5a77],[.22,.25,.9,.99,.45,0,0x3f5a77]]],
chair:['Kursi','🪑',150000,'Perabot',[...legs(.55,.55,.45,0x6b4a2f),[.55,.08,.55,0,.45,0,0x9b6b43],[.55,.55,.07,0,.53,-.24,0x9b6b43]]],
table:['Meja','🍽️',350000,'Perabot',[...legs(1.5,.85,.72,0x4a3426),[1.5,.08,.85,0,.72,0,0x9b6b43]],'surf'],
bed:['Kasur','🛏️',1200000,'Perabot',[[1.6,.3,2.1,0,0,0,0x6b4a2f],[1.5,.22,2,0,.3,0,0xf4f1ea],[1.52,.06,1.3,0,.51,.34,0x5b78b8],[1.1,.14,.4,0,.52,-.7,0xffffff],[1.6,.9,.1,0,0,-1.05,0x4a3426]]],
wardrobe:['Lemari','🚪',700000,'Perabot',[[1.3,2,.6,0,0,0,0x9b6b43],[.02,1.9,.02,0,.05,.31,0x4a3426],[.05,.3,.05,-.1,1,.32,0xc9ced3],[.05,.3,.05,.1,1,.32,0xc9ced3]]],
shelf:['Rak buku','📚',400000,'Perabot',[[1.2,1.8,.35,0,0,0,0x6b4a2f],...[.25,.7,1.15,1.6].flatMap((y,i)=>[[1.05,.04,.04,0,y-.05,.18,0x9b6b43],[.7,.25,.05,(i%2?-.12:.12),y,.17,[0xc25b5b,0x3f8f4a,0x4b6a8a,0xe8a33d][i]]])]],
rug:['Karpet','🟥',200000,'Perabot',[[2.4,.02,1.7,0,0,0,0x8e3b3f],[2,.005,1.3,0,.02,0,0xd8c29a]],'flat'],
flamp:['Lampu lantai','💡',250000,'Lampu',[[.4,.05,.4,0,0,0,0x333333],[.05,1.5,.05,0,.05,0,0x999999],[.45,.35,.45,0,1.5,0,0xffdf9e,1]]],
tlamp:['Lampu meja','🔆',120000,'Lampu',[[.22,.03,.22,0,0,0,0x333333],[.04,.3,.04,0,.03,0,0x999999],[.3,.2,.3,0,.3,0,0xffdf9e,1]],'small'],
hlamp:['Lampu gantung','🏮',300000,'Lampu',[[.03,.6,.03,0,3.05,0,0x222222],[.7,.22,.7,0,2.85,0,0x8a4b32],[.45,.08,.45,0,2.78,0,0xffe7b0,1]],'ceil'],
tv:['TV + meja','📺',1500000,'Elektronik',[[1.8,.45,.45,0,0,0,0x4a3426],[.3,.1,.2,0,.45,0,0x222222],[1.5,.85,.07,0,.55,0,0x101418],[1.4,.75,.01,0,.6,.041,0x2f6fb0,1]]],
ps:['PlayStation','🎮',6500000,'Elektronik',[[.09,.4,.28,-.12,0,0,0xf4f4f4],[.05,.38,.26,-.12,.01,0,0x15151a],[.22,.05,.13,.14,0,.08,0xf4f4f4],[.04,.02,.01,.14,.05,.14,0x2f8cff,1]],'small'],
laptop:['Laptop','💻',7000000,'Elektronik',[[.45,.03,.32,0,0,0,0x9aa0a6],[.38,.005,.18,0,.03,.02,0x222222],[.45,.3,.02,0,.03,-.16,0x9aa0a6],[.41,.25,.005,0,.055,-.147,0x6fc3ff,1]],'small'],
pc:['Komputer PC','🖥️',9000000,'Elektronik',[[.22,.48,.45,.45,0,-.05,0x15151a],[.02,.3,.02,.45,.1,.18,0x35e0c0,1],[.2,.02,.16,-.1,0,-.1,0x333333],[.05,.18,.04,-.1,.02,-.12,0x333333],[.65,.4,.04,-.1,.18,-.1,0x101418],[.6,.35,.005,-.1,.205,-.077,0x6fc3ff,1],[.45,.025,.16,-.1,0,.16,0x222222]],'small'],
fridge:['Kulkas','🧊',3000000,'Elektronik',[[.85,1.85,.75,0,0,0,0xdfe4e8],[.83,.02,.02,0,1.2,.38,0x777777],[.04,.4,.05,.3,1.3,.39,0x777777]]],
counter:['Meja dapur','🍳',900000,'Dapur & Mandi',[[2.4,.85,.7,0,0,0,0xe9e2d3],[2.45,.07,.75,0,.85,0,0x6b4a2f],[.6,.02,.45,-.6,.92,0,0x2b2b2b],[.05,.25,.05,.6,.92,-.2,0xc9ced3]]],
bath:['Bak mandi','🛁',1100000,'Dapur & Mandi',[[2.4,.2,1.1,0,0,0,0xffffff],[2.4,.4,.12,0,.2,-.49,0xffffff],[2.4,.4,.12,0,.2,.49,0xffffff],[.12,.4,.9,-1.14,.2,0,0xffffff],[.12,.4,.9,1.14,.2,0,0xffffff],[2.1,.04,.85,0,.42,0,0x7fd0ee]]],
toilet:['Toilet','🚽',450000,'Dapur & Mandi',[[.45,.4,.55,0,0,.05,0xffffff],[.55,.5,.2,0,.4,-.3,0xf4f4f4]]],
lounger:['Kursi santai','🏖️',500000,'Perabot',[...legs(.8,1.8,.25,0x6b4a2f),[.8,.1,1.8,0,.25,0,0xe9e2d3],[.8,.6,.1,0,.3,-.85,0xe9e2d3]]],
plant:['Tanaman','🪴',90000,'Perabot',[[.45,.4,.45,0,0,0,0xb86b3c],[.6,.5,.6,0,.4,0,0x3f8f4a],[.35,.35,.35,0,.85,0,0x52a85c]],'small']};
const KIND={}; // id -> perilaku dasar (sofa/chair/bed/...) agar duduk, tidur, makan, dll. tetap bekerja
{
/* ===== KATALOG TAMBAHAN (85+ model; tiap model punya geometri berbeda) ===== */
const W=(n,c)=>[n,c];
const add=(id,name,icon,price,cat,parts,flag,kind)=>{CAT[id]=[name,icon,price,cat,parts].concat(flag?[flag]:[undefined]);if(kind)KIND[id]=kind};
const arm=(w,d,h,x,c)=>[.2,h,d,x,0,0,c];
/* --- SOFA --- */
const sofaP=(w,d,seat,back,c,c2,armH,opt={})=>{const p=[[w,seat,d,0,0,0,c],[w,back,.2,0,seat,-d/2+.1,c2]];if(armH){p.push([.2,armH,d,-w/2+.1,0,0,c2],[.2,armH,d,w/2-.1,0,0,c2])}
 if(opt.cushions)for(let i=0;i<opt.cushions;i++)p.push([(w-.5)/opt.cushions-.04,.12,d-.3,-(w-.5)/2+((w-.5)/opt.cushions)*(i+.5),seat,.08,c]);if(opt.legs)p.push(...[-1,1].flatMap(a=>[-1,1].map(b=>[.06,.12,.06,a*(w/2-.1),0,b*(d/2-.1),0x2a2a2a])));return p};
add('sofa_min','Sofa Minimalis 2 Dudukan','🛋️',1250000,'Sofa',sofaP(1.7,.8,.42,.45,0xcfd2d6,0xb8bcc2,.58),null,'sofa');
add('sofa_3','Sofa 3 Dudukan','🛋️',1750000,'Sofa',sofaP(2.4,.9,.45,.55,0x5a6e7f,0x4a5c6c,.62,{cushions:3}),null,'sofa');
add('sofa_1','Sofa Single Armchair','🛋️',650000,'Sofa',sofaP(.9,.85,.42,.55,0x8a5a44,0x724a38,.6),null,'sofa');
add('sofa_L','Sofa L-Shape','🛋️',2900000,'Sofa',[[2.8,.45,.9,0,0,0,0x4d6b5a],[.9,.45,1.4,-.95,0,1.15,0x4d6b5a],[2.8,.55,.2,0,.45,-.35,0x3e594a],[.2,.55,1.4,-1.35,.45,1.15,0x3e594a],[.2,.3,.9,1.3,.45,0,0x3e594a]],null,'sofa');
add('sofa_U','Sofa U-Shape','🛋️',3600000,'Sofa',[[3,.45,.9,0,0,0,0x8a7b6a],[.9,.45,1.4,-1.05,0,1.15,0x8a7b6a],[.9,.45,1.4,1.05,0,1.15,0x8a7b6a],[3,.55,.2,0,.45,-.35,0x6d6153],[.2,.5,1.4,-1.45,.45,1.15,0x6d6153],[.2,.5,1.4,1.45,.45,1.15,0x6d6153]],null,'sofa');
add('sofa_bed','Sofa Bed','🛋️',2200000,'Sofa',[[2,.42,1.5,0,0,.3,0xd8cfc0],[2,.55,.2,0,.42,-.4,0xb9ae9c],[.2,.28,1,-.9,.42,-.1,0xb9ae9c],[.2,.28,1,.9,.42,-.1,0xb9ae9c],[1.9,.1,.5,0,.42,.7,0xe9e2d3]],null,'sofa');
add('sofa_recl','Recliner','🛋️',1900000,'Sofa',[[.95,.4,.9,0,0,0,0x5b3a2a],[.95,.8,.2,0,.4,-.38,0x4a2f21],[.2,.55,.9,-.5,.4,0,0x4a2f21],[.2,.55,.9,.5,.4,0,0x4a2f21],[.7,.12,.45,0,.12,.65,0x4a2f21]],null,'sofa');
add('sofa_cls','Sofa Klasik Chesterfield','🛋️',3100000,'Sofa',[[2.2,.5,.9,0,0,0,0x6e2c2c],[2.2,.75,.22,0,.5,-.34,0x5a2323],[.28,.55,.9,-1.06,.5,0,0x5a2323],[.28,.55,.9,1.06,.5,0,0x5a2323],...[-1,1].flatMap(a=>[-1,1].map(b=>[.1,.14,.1,a*1,0,b*.4,0x3a2a1a]))],null,'sofa');
add('sofa_love','Loveseat Dua Kursi','🛋️',1450000,'Sofa',sofaP(1.5,.8,.42,.5,0xc7a27a,0xab8861,.55,{legs:1}),null,'sofa');
add('sofa_cir','Sofa Melingkar Bulat','🛋️',2600000,'Sofa',[[1.6,.4,1.6,0,0,0,0xb06a7a],[1.6,.5,.35,0,.4,-.62,0x93566a],[.5,.4,.5,-.55,.4,-.35,0x93566a],[.5,.4,.5,.55,.4,-.35,0x93566a]],null,'sofa');
add('pouf','Puff / Bean Bag','🛋️',280000,'Sofa',[[.7,.35,.7,0,0,0,0xe0a526],[.5,.15,.5,0,.35,0,0xe0a526]],'small','chair');
add('bench_sofa','Bangku Sofa Ujung Kasur','🛋️',520000,'Sofa',[[1.4,.4,.4,0,0,0,0x6b5b4a],[1.4,.08,.4,0,.4,0,0x8a7b6a],...legs(1.4,.4,.4,0x2a2a2a).slice(0,0)],null,'chair');
/* --- KURSI --- */
const chP=(w,d,h,c,back,c2,opt={})=>{const p=[...legs(w,d,h,c),[w,.07,d,0,h,0,c2],[w,back,.06,0,h+.07,-d/2+.03,c2]];if(opt.arm)p.push([.05,.2,d,-w/2,h+.07,0,c],[.05,.2,d,w/2,h+.07,0,c]);return p};
add('chair_dine','Kursi Makan Kayu','🪑',180000,'Kursi',chP(.46,.46,.45,0x5b3f2a,.5,0xa77a4f),null,'chair');
add('chair_dine2','Kursi Makan Berlengan','🪑',320000,'Kursi',chP(.55,.52,.46,0x2f2f33,.55,0x8a8f96,{arm:1}),null,'chair');
add('chair_off','Kursi Kantor Roda','🪑',650000,'Kursi',[[.08,.35,.08,0,.05,0,0x333333],[.55,.04,.55,0,.02,0,0x333333],[.5,.08,.5,0,.4,0,0x2b2f36],[.5,.55,.08,0,.48,-.22,0x2b2f36],[.05,.2,.4,-.28,.5,0,0x333333],[.05,.2,.4,.28,.5,0,0x333333]],null,'chair');
add('chair_game','Kursi Gaming','🪑',1800000,'Kursi',[[.7,.05,.6,0,.03,0,0x222222],[.1,.35,.1,0,.08,0,0x222222],[.55,.12,.55,0,.43,0,0x1a1a1f],[.55,.85,.1,0,.55,-.25,0x1a1a1f],[.5,.2,.08,0,1.3,-.25,0xd4373a],[.08,.2,.45,-.32,.55,0,0xd4373a],[.08,.2,.45,.32,.55,0,0xd4373a]],null,'chair');
add('chair_lazy','Kursi Santai Rotan','🪑',480000,'Kursi',[[.7,.08,.7,0,.35,0,0xc8a165],[.7,.6,.1,0,.4,-.3,0xc8a165],[.08,.35,.7,-.34,.4,0,0xb28b52],[.08,.35,.7,.34,.4,0,0xb28b52],...legs(.7,.7,.35,0x7a5a30)],null,'chair');
add('stool_bar','Kursi Bar Tinggi','🪑',260000,'Kursi',[[.05,.7,.05,0,0,0,0x888a90],[.45,.03,.45,0,0,0,0x333333],[.4,.06,.4,0,.7,0,0x2f2f33],[.3,.02,.3,0,.3,0,0x888a90]],null,'chair');
add('stool_low','Bangku Kecil','🪑',90000,'Kursi',[...legs(.35,.35,.3,0x7a5a30),[.35,.05,.35,0,.3,0,0xa77a4f]],'small','chair');
add('chair_rock','Kursi Goyang','🪑',560000,'Kursi',[[.6,.04,.9,0,0,0,0x6b4a2f],[.55,.08,.5,0,.2,0,0xa77a4f],[.55,.6,.06,0,.28,-.25,0xa77a4f],[.05,.2,.5,-.27,.28,0,0x6b4a2f],[.05,.2,.5,.27,.28,0,0x6b4a2f]],null,'chair');
add('chair_acc','Kursi Aksen Velvet','🪑',720000,'Kursi',[...legs(.7,.65,.3,0xc9a04a),[.7,.15,.65,0,.3,0,0x1f6f6a],[.7,.55,.12,0,.45,-.27,0x1f6f6a],[.1,.2,.65,-.34,.45,0,0x1f6f6a],[.1,.2,.65,.34,.45,0,0x1f6f6a]],null,'chair');
add('chair_fold','Kursi Lipat','🪑',95000,'Kursi',[...legs(.42,.42,.44,0x666a70),[.42,.04,.42,0,.44,0,0x8a8f96],[.42,.4,.04,0,.48,-.2,0x8a8f96]],null,'chair');
add('bench_park','Bangku Taman Panjang','🪑',420000,'Kursi',[...legs(1.5,.45,.42,0x2f3a2f),[1.5,.06,.45,0,.42,0,0x8a5a30],[1.5,.4,.05,0,.48,-.2,0x8a5a30]],null,'chair');
add('chair_swing','Kursi Gantung Telur','🪑',1350000,'Kursi',[[.04,1.2,.04,0,1.4,0,0x333333],[.9,.9,.9,0,.5,0,0xd9c9a3],[.6,.12,.6,0,.5,0,0xf0e4c8]],null,'chair');
/* --- MEJA --- */
const tbP=(w,d,h,c,c2,t=.06)=>[...legs(w,d,h-t,c),[w,t,d,0,h-t,0,c2]];
add('table_dine6','Meja Makan 6 Kursi','🍽️',1250000,'Meja',tbP(1.8,.95,.75,0x4a3426,0xa77a4f),'surf','table');
add('table_dine_r','Meja Makan Bulat','🍽️',780000,'Meja',[[.12,.7,.12,0,0,0,0x4a3426],[.9,.05,.9,0,.7,0,0xc9a678],[.5,.03,.5,0,0,0,0x4a3426]],'surf','table');
add('table_work','Meja Kerja Kantor','💼',720000,'Meja',[...tbP(1.4,.7,.75,0x555a62,0xd8d2c4),[.4,.6,.6,-.5,.1,0,0x555a62]],'surf','table');
add('table_study','Meja Belajar Anak','📘',480000,'Meja',[...tbP(1.0,.55,.7,0x4b8bbe,0xf0e2c0),[.3,.15,.4,.3,.5,0,0x3a6f99]],'surf','table');
add('table_coffee','Meja Kopi','☕',380000,'Meja',tbP(1.0,.55,.4,0x2f2f33,0xb98a55),'surf','table');
add('table_side','Meja Samping','🪵',210000,'Meja',tbP(.45,.45,.55,0x6b4a2f,0xa77a4f),'surf','table');
add('table_console','Meja Konsol Lorong','🪵',560000,'Meja',tbP(1.3,.3,.8,0x2f2f33,0xcfd2d6),'surf','table');
add('table_desk_L','Meja Kerja Bentuk L','💼',1100000,'Meja',[...tbP(1.6,.7,.75,0x3a3f48,0xe0d6c2),[.7,.06,.8,-.45,.69,.75,0xe0d6c2],[.06,.69,.06,-.2,0,1.1,0x3a3f48]],'surf','table');
add('table_gaming','Meja Gaming RGB','🎮',1450000,'Meja',[...tbP(1.5,.75,.75,0x1a1a1f,0x23262e),[1.5,.02,.04,0,.74,.36,0x35e0c0,1]],'surf','table');
add('table_bar','Meja Bar Tinggi','🍸',890000,'Meja',[[.1,1.05,.1,0,0,0,0x333333],[.7,.04,.7,0,1.05,0,0xb98a55],[.5,.03,.5,0,0,0,0x333333]],'surf','table');
add('table_drs','Meja Rias','💄',950000,'Meja',[...tbP(1,.45,.75,0xe9e2d3,0xf6f1e6),[.7,.7,.03,0,.8,-.2,0xaee0ff],[.04,.7,.06,-.37,.8,-.2,0xe9e2d3],[.04,.7,.06,.37,.8,-.2,0xe9e2d3]],'surf','table');
add('table_pic','Meja Piknik Taman','🌳',650000,'Meja',[...tbP(1.5,.7,.72,0x6b4a2f,0x8a5a30),[1.5,.05,.25,0,.42,.5,0x8a5a30],[1.5,.05,.25,0,.42,-.5,0x8a5a30]],'surf','table');
add('table_nest','Meja Susun Dua','🪵',340000,'Meja',[[.6,.04,.5,0,.5,0,0xa77a4f],[.5,.04,.4,.1,.3,0,0x8a5a30],...legs(.6,.5,.5,0x2f2f33)],'surf','table');
add('table_fold','Meja Lipat','🪵',260000,'Meja',tbP(1.2,.6,.72,0x888a90,0xd8d2c4),'surf','table');
/* --- TEMPAT TIDUR --- */
const bedP=(w,l,c,mat,hb)=>[[w,.3,l,0,0,0,c],[w-.1,.22,l-.1,0,.3,0,mat],[w*.4,.12,.4,-w*.22,.52,-l/2+.35,0xffffff],[w*.4,.12,.4,w*.22,.52,-l/2+.35,0xffffff],[w,hb,.1,0,0,-l/2,c]];
add('bed_single','Single Bed','🛏️',900000,'Tempat Tidur',bedP(1,2,0x6b4a2f,0xf4f1ea,.8),null,'bed');
add('bed_double','Double Bed','🛏️',1600000,'Tempat Tidur',bedP(1.6,2.1,0x5a4030,0xe8eef5,1),null,'bed');
add('bed_king','King Bed','🛏️',2800000,'Tempat Tidur',[...bedP(2,2.2,0x3a2a1f,0xf2efe8,1.2),[1.95,.05,.8,0,.52,.5,0x6e2c2c]],null,'bed');
add('bed_bunk','Ranjang Tingkat','🛏️',1950000,'Tempat Tidur',[[1,.2,2,0,0,0,0x7a5a30],[.9,.18,1.9,0,.2,0,0x5b78b8],[1,.2,2,0,1.3,0,0x7a5a30],[.9,.18,1.9,0,1.5,0,0xc25b5b],...[[-.48,-.98],[.48,-.98],[-.48,.98],[.48,.98]].map(([x,z])=>[.06,1.9,.06,x,0,z,0x5a4030]),[1,.45,.05,0,1.7,.99,0x7a5a30]],null,'bed');
add('bed_plat','Kasur Platform Rendah','🛏️',1300000,'Tempat Tidur',[[1.8,.18,2.1,0,0,0,0x2f2f33],[1.7,.25,2,0,.18,0,0xe9e2d3],[.5,.1,.4,-.4,.43,-.8,0xb0705a],[.5,.1,.4,.4,.43,-.8,0xb0705a]],null,'bed');
add('bed_sofa2','Daybed Kayu','🛏️',1100000,'Tempat Tidur',[[1.1,.3,2,0,0,0,0x8a5a30],[1.0,.2,1.9,0,.3,0,0xd9c9a3],[1.1,.5,.08,0,.3,-1,0x8a5a30],[.08,.5,1.9,-.55,.3,0,0x8a5a30]],null,'bed');
add('bed_canopy','Kasur Kanopi','🛏️',3400000,'Tempat Tidur',[...bedP(1.7,2.1,0xe9e2d3,0xffffff,.6),...[[-.82,-1.02],[.82,-1.02],[-.82,1.02],[.82,1.02]].map(([x,z])=>[.06,2.1,.06,x,0,z,0xe9e2d3]),[1.7,.03,2.1,0,2.1,0,0xf6efe0]],null,'bed');
add('bed_baby','Boks Bayi','👶',680000,'Tempat Tidur',[[.7,.06,1.2,0,.3,0,0xf0e2c0],[.04,.5,1.2,-.35,.3,0,0xe9e2d3],[.04,.5,1.2,.35,.3,0,0xe9e2d3],[.7,.5,.04,0,.3,-.6,0xe9e2d3],[.7,.5,.04,0,.3,.6,0xe9e2d3],...legs(.7,1.2,.3,0xe9e2d3)],null,'bed');
add('hammock','Hammock','🛏️',350000,'Tempat Tidur',[[.06,1.6,.06,0,0,-1.1,0x6b4a2f],[.06,1.6,.06,0,0,1.1,0x6b4a2f],[.7,.08,2,0,.7,0,0xe0a526]],null,'lounger');
/* --- LEMARI --- */
add('ward_2','Lemari Pakaian 2 Pintu','🚪',1100000,'Lemari',[[1.2,2,.55,0,0,0,0xb58a5a],[.02,1.9,.02,0,.05,.28,0x4a3426],[.04,.25,.04,-.08,1,.29,0xc9ced3],[.04,.25,.04,.08,1,.29,0xc9ced3]],null,'wardrobe');
add('ward_3','Lemari Pakaian 3 Pintu','🚪',1650000,'Lemari',[[1.9,2.1,.6,0,0,0,0xe2d8c6],[.02,2,.02,-.32,.05,.31,0x888a90],[.02,2,.02,.32,.05,.31,0x888a90],...[-.55,0,.55].map(x=>[.04,.3,.04,x+.1,1,.32,0x888a90])],null,'wardrobe');
add('ward_slide','Lemari Geser Cermin','🚪',2100000,'Lemari',[[2.2,2.2,.6,0,0,0,0xe9e2d3],[1,2.1,.02,-.55,.05,.31,0xaee0ff],[1,2.1,.02,.55,.05,.33,0xaee0ff]],null,'wardrobe');
add('cab_glass','Lemari Kaca Pajangan','🗄️',1350000,'Lemari',[[1,1.8,.4,0,0,0,0x4a3426],[.9,1.6,.02,0,.1,.21,0xaee0ff],...[.5,.9,1.3].map(y=>[.9,.03,.35,0,y,0,0x6b4a2f])]);
add('cab_store','Lemari Penyimpanan Serbaguna','🗄️',780000,'Lemari',[[.9,1.4,.4,0,0,0,0xcfd2d6],[.85,.02,.02,0,.7,.21,0x777777],[.04,.2,.04,.3,.35,.22,0x555555],[.04,.2,.04,.3,1.05,.22,0x555555]]);
add('cab_shoe','Lemari Sepatu','👟',520000,'Lemari',[[.9,1,.35,0,0,0,0x8a5a30],[.85,.02,.02,0,.5,.18,0x4a3426],[.04,.2,.04,.1,.7,.19,0xc9ced3]]);
add('cab_tv','Lemari Bawah TV','🗄️',880000,'Lemari',[[1.8,.5,.45,0,0,0,0x3a3f48],[.6,.4,.02,-.5,.05,.23,0x23262e],[.6,.4,.02,.5,.05,.23,0x23262e]],'surf');
add('cab_dres','Laci Pakaian (Dresser)','🗄️',950000,'Lemari',[[1.1,.95,.5,0,0,0,0xd8c7a4],...[.15,.45,.75].map(y=>[1,.22,.02,0,y,.26,0xb08a5a])]);
add('cab_night','Nakas','🗄️',310000,'Lemari',[[.5,.5,.4,0,0,0,0x8a5a30],[.4,.15,.02,0,.28,.21,0x4a3426]],'surf');
add('cab_kitchen','Kabinet Dapur Atas','🍽️',690000,'Lemari',[[1.4,.7,.35,0,1.5,0,0xe9e2d3],[.65,.65,.02,-.35,1.52,.18,0xcfd2d6],[.65,.65,.02,.35,1.52,.18,0xcfd2d6]],'ceil');
add('cab_chest','Peti Kayu Besar','📦',420000,'Lemari',[[1.1,.55,.55,0,0,0,0x6b4a2f],[1.1,.15,.55,0,.55,0,0x8a5a30],[1.12,.06,.1,0,.3,.25,0xc9a04a]],'surf');
/* --- RAK --- */
const rk=(w,h,d,n,c,bk)=>[[w,h,d,0,0,0,c],...Array.from({length:n},(_,i)=>{const y=.25+i*(h-.4)/n;return[w-.1,.03,d-.05,0,y,.03,0x9b6b43]}),...(bk?Array.from({length:n},(_,i)=>[.5,.22,.05,0,.28+i*(h-.4)/n,.1,[0xc25b5b,0x3f8f4a,0x4b6a8a,0xe8a33d][i%4]]):[])];
add('shelf_wide','Rak Buku Lebar','📚',720000,'Rak',rk(1.8,1.6,.35,4,0x6b4a2f,1));
add('shelf_low','Rak Buku Pendek','📚',380000,'Rak',rk(1,.9,.3,2,0x8a5a30,1));
add('shelf_corner','Rak Sudut Tinggi','📚',550000,'Rak',[[.6,1.9,.6,0,0,0,0x6b4a2f],...[.3,.8,1.3,1.8].map(y=>[.55,.03,.55,0,y,0,0xa77a4f])]);
add('shelf_wall','Rak Dinding Melayang','📚',160000,'Rak',[[1,.04,.22,0,1.4,0,0xa77a4f],[1,.04,.22,0,1.1,0,0xa77a4f]],'ceil');
add('shelf_shoe','Rak Sepatu 3 Tingkat','👟',240000,'Rak',[[.8,.04,.3,0,.1,0,0x8a5a30],[.8,.04,.3,0,.4,0,0x8a5a30],[.8,.04,.3,0,.7,0,0x8a5a30],[.04,.7,.3,-.38,.1,0,0x6b4a2f],[.04,.7,.3,.38,.1,0,0x6b4a2f]]);
add('shelf_deco','Rak Dekorasi Kubus','🔳',520000,'Rak',[[1.2,1.2,.3,0,0,0,0xf0ece2],[.02,1.2,.3,-.2,0,0,0xcfc7b4],[.02,1.2,.3,.2,0,0,0xcfc7b4],[1.2,.02,.3,0,.6,0,0xcfc7b4],[.3,.3,.1,-.4,.7,.1,0xd4373a],[.2,.3,.1,.4,.1,.1,0x2f7fd4]]);
add('shelf_tier','Rak Tangga Bersandar','📚',430000,'Rak',[[.7,.04,.3,0,.3,.2,0xa77a4f],[.7,.04,.3,0,.7,.1,0xa77a4f],[.7,.04,.3,0,1.1,0,0xa77a4f],[.04,1.6,.05,-.33,0,-.05,0x6b4a2f],[.04,1.6,.05,.33,0,-.05,0x6b4a2f]]);
add('shelf_mag','Rak Majalah','📰',190000,'Rak',[[.5,.6,.2,0,0,0,0x888a90],[.45,.25,.03,0,.15,.12,0xd4373a],[.45,.25,.03,0,.32,.12,0x2f7fd4]],'small');
add('shelf_kit','Rak Dapur Bumbu','🧂',260000,'Rak',[[.9,.04,.2,0,1.3,0,0xa77a4f],[.9,.04,.2,0,1.0,0,0xa77a4f],[.08,.14,.08,-.2,1.04,0,0xc25b5b],[.08,.14,.08,0,1.04,0,0xe8a33d],[.08,.14,.08,.2,1.04,0,0x3f8f4a]],'ceil');
/* --- LAMPU --- */
add('lamp_arc','Lampu Lantai Busur','💡',680000,'Lampu',[[.4,.05,.4,0,0,0,0x333333],[.04,1.9,.04,0,.05,0,0x888a90],[.9,.04,.04,.45,1.9,0,0x888a90],[.4,.2,.4,.9,1.75,0,0xffdf9e,1]]);
add('lamp_tripod','Lampu Lantai Tripod','💡',340000,'Lampu',[[.05,1.4,.05,0,.1,0,0x6b4a2f],[.4,.3,.4,0,1.4,0,0xffe7b0,1],[.03,.4,.03,-.15,0,-.1,0x6b4a2f],[.03,.4,.03,.15,0,-.1,0x6b4a2f]]);
add('lamp_desk','Lampu Belajar Lengan','🔆',150000,'Lampu',[[.2,.03,.2,0,0,0,0x333333],[.03,.35,.03,0,.03,0,0x888a90],[.25,.04,.04,.1,.38,0,0x888a90],[.14,.08,.14,.2,.3,0,0xfff3c0,1]],'small');
add('lamp_chand','Lampu Gantung Kristal','🏮',1650000,'Lampu',[[.03,.7,.03,0,3,0,0x222222],[.9,.06,.9,0,2.9,0,0xc9a04a],[.18,.3,.18,-.35,2.6,0,0xfff0c0,1],[.18,.3,.18,.35,2.6,0,0xfff0c0,1],[.18,.3,.18,0,2.6,.35,0xfff0c0,1],[.18,.3,.18,0,2.6,-.35,0xfff0c0,1]],'ceil');
add('lamp_pend3','Lampu Gantung Tiga Bola','🏮',720000,'Lampu',[[.03,.5,.03,-.4,3.1,0,0x222222],[.03,.7,.03,0,2.9,0,0x222222],[.03,.4,.03,.4,3.2,0,0x222222],[.25,.25,.25,-.4,2.85,0,0xffe7b0,1],[.25,.25,.25,0,2.65,0,0xffe7b0,1],[.25,.25,.25,.4,2.95,0,0xffe7b0,1]],'ceil');
add('lamp_ceil','Lampu Plafon Panel','🏮',260000,'Lampu',[[.9,.05,.9,0,3.2,0,0xfff6dc,1]],'ceil');
add('lamp_wall','Lampu Dinding Sorot','💡',190000,'Lampu',[[.1,.1,.2,0,1.8,0,0x333333],[.14,.14,.14,0,1.76,.12,0xffe7b0,1]],'ceil');
add('lamp_lava','Lampu Tidur Bulat','🔆',130000,'Lampu',[[.22,.04,.22,0,0,0,0x333333],[.18,.18,.18,0,.04,0,0xb878c7,1]],'small');
add('lamp_neon','Lampu Neon LED Strip','💡',420000,'Lampu',[[1.2,.05,.05,0,1.8,0,0x35e0c0,1],[.05,.5,.05,.575,1.3,0,0x35e0c0,1]],'ceil');
add('lamp_lantern','Lentera Lantai','🏮',230000,'Lampu',[[.3,.04,.3,0,0,0,0x333333],[.26,.4,.26,0,.04,0,0xffd98a,1],[.32,.04,.32,0,.44,0,0x333333]],'small');
/* --- ELEKTRONIK --- */
add('tv_wall','TV Layar Datar Dinding','📺',4200000,'Elektronik',[[1.5,.85,.04,0,1.1,0,0x101418],[1.42,.77,.01,0,1.14,.022,0x2f6fb0,1]],'ceil');
add('tv_crt','TV Tabung Retro','📺',550000,'Elektronik',[[.7,.6,.6,0,0,0,0x6b4a2f],[.5,.4,.02,-.05,.1,.31,0x2f6fb0,1],[.1,.35,.02,.25,.12,.31,0x222222]],'small');
add('monitor','Monitor Lebar','🖥️',2400000,'Elektronik',[[.7,.4,.03,0,.18,0,0x101418],[.66,.36,.005,0,.2,.017,0x6fc3ff,1],[.05,.15,.05,0,.03,0,0x333333],[.25,.02,.15,0,0,0,0x333333]],'small');
add('ac','AC Split','❄️',3800000,'Elektronik',[[1,.3,.22,0,2.4,0,0xf4f4f4],[.9,.03,.02,0,2.45,.12,0xcfd2d6]],'ceil');
add('speaker','Speaker Bluetooth','🔊',450000,'Elektronik',[[.18,.28,.15,0,0,0,0x1a1a1f],[.12,.12,.01,0,.12,.08,0x333333],[.04,.04,.01,0,.06,.08,0x35e0c0,1]],'small');
add('speaker_tw','Speaker Tower','🔊',1250000,'Elektronik',[[.3,1.1,.3,0,0,0,0x23262e],[.22,.22,.02,0,.2,.16,0x555a62],[.22,.22,.02,0,.7,.16,0x555a62]]);
add('washer','Mesin Cuci','🧺',3200000,'Elektronik',[[.65,.9,.65,0,0,0,0xf4f4f4],[.4,.4,.02,0,.2,.33,0x6fc3ff],[.5,.05,.02,0,.8,.33,0x888a90]],null,'fridge');
add('micro','Microwave','🍲',1100000,'Elektronik',[[.5,.3,.35,0,0,0,0x333333],[.3,.2,.01,-.05,.05,.18,0x101418]],'small');
add('oven','Oven Listrik Berdiri','🍳',2600000,'Elektronik',[[.65,.9,.6,0,0,0,0xcfd2d6],[.5,.4,.02,0,.2,.31,0x101418],[.5,.04,.04,0,.7,.33,0x333333]],null,'counter');
add('fan','Kipas Berdiri','🌀',350000,'Elektronik',[[.4,.04,.4,0,0,0,0x333333],[.04,1.1,.04,0,.04,0,0x888a90],[.4,.4,.08,0,1.1,0,0xcfd2d6]]);
add('heater','Pemanas Ruangan','🔥',420000,'Elektronik',[[.5,.6,.2,0,0,0,0xd8d2c4],[.4,.3,.02,0,.2,.11,0xff6a3d,1]],'small');
add('aquar','Akuarium','🐟',1700000,'Elektronik',[[1,.7,.4,0,0,0,0x3a3f48],[.95,.6,.35,0,.7,0,0x7fd0ee],[.1,.1,.1,-.2,.75,0,0xff8a3d,1]],'surf');
add('console2','Konsol Retro + TV Kecil','🎮',2900000,'Elektronik',[[.5,.4,.45,0,0,0,0x23262e],[.4,.3,.02,0,.05,.23,0x6fc3ff,1],[.2,.05,.1,.1,.4,0,0x888a90]],'small','ps');
/* --- DEKORASI --- */
add('paint_l','Lukisan Pemandangan','🖼️',390000,'Dekorasi',[[1.1,.75,.05,0,1.2,0,0x6b4a2f],[1,.65,.01,0,1.25,.03,0x7fd0ee],[1,.25,.01,0,1.25,.035,0x3f8f4a]],'ceil');
add('paint_abs','Lukisan Abstrak','🖼️',480000,'Dekorasi',[[.8,.8,.05,0,1.2,0,0x222222],[.2,.5,.01,-.2,1.3,.03,0xd4373a],[.3,.25,.01,.15,1.25,.032,0xe8a33d],[.5,.1,.01,0,1.5,.034,0x2f7fd4]],'ceil');
add('paint_tri','Set Tiga Lukisan Dinding','🖼️',720000,'Dekorasi',[[.4,.6,.04,-.5,1.3,0,0x222222],[.4,.6,.04,0,1.3,0,0x222222],[.4,.6,.04,.5,1.3,0,0x222222],[.32,.5,.01,-.5,1.35,.025,0xe8a33d],[.32,.5,.01,0,1.35,.025,0x3f8f4a],[.32,.5,.01,.5,1.35,.025,0x2f7fd4]],'ceil');
add('plant_big','Tanaman Monstera Besar','🪴',320000,'Dekorasi',[[.5,.45,.5,0,0,0,0xb86b3c],[.9,.6,.9,0,.45,0,0x2f7a3a],[.6,.5,.6,0,1,0,0x3f8f4a],[.3,.4,.3,0,1.5,0,0x52a85c]]);
add('plant_cact','Kaktus Pot','🌵',70000,'Dekorasi',[[.25,.2,.25,0,0,0,0xb86b3c],[.12,.45,.12,0,.2,0,0x3f8f4a],[.08,.2,.08,.1,.4,0,0x3f8f4a]],'small');
add('plant_hang','Tanaman Gantung','🌿',110000,'Dekorasi',[[.02,.8,.02,0,2.2,0,0x888a90],[.3,.2,.3,0,2.0,0,0xb86b3c],[.5,.3,.5,0,1.7,0,0x3f8f4a]],'ceil');
add('plant_palm','Palem Hias','🌴',380000,'Dekorasi',[[.4,.4,.4,0,0,0,0x8a5a30],[.08,1.2,.08,0,.4,0,0x6b4a2f],[1,.15,.3,0,1.6,0,0x3f8f4a],[.3,.15,1,0,1.55,0,0x52a85c]]);
add('vase_f','Vas Bunga Tinggi','💐',150000,'Dekorasi',[[.18,.5,.18,0,0,0,0xd8e4ec],[.3,.25,.3,0,.5,0,0xe58fb0],[.12,.15,.12,0,.7,0,0xd4373a]],'small');
add('vase_b','Vas Keramik Bulat','🏺',120000,'Dekorasi',[[.3,.3,.3,0,0,0,0x2f6f9a],[.14,.12,.14,0,.3,0,0x2f6f9a]],'small');
add('clock_w','Jam Dinding Bulat','🕰️',180000,'Dekorasi',[[.5,.5,.04,0,1.8,0,0x222222],[.44,.44,.01,0,1.83,.025,0xf4f4f4],[.02,.18,.01,0,1.9,.03,0x222222]],'ceil');
add('clock_g','Jam Besar Berdiri','🕰️',1800000,'Dekorasi',[[.5,1.9,.3,0,0,0,0x4a2a1a],[.36,.36,.02,0,1.4,.16,0xf4f4f4],[.3,.8,.02,0,.3,.16,0x6b4a2f]]);
add('statue','Patung Marmer','🗿',950000,'Dekorasi',[[.4,.3,.4,0,0,0,0x888a90],[.25,.7,.2,0,.3,0,0xe9e6df],[.16,.2,.16,0,1,0,0xe9e6df]]);
add('statue_s','Patung Burung Kecil','🕊️',210000,'Dekorasi',[[.14,.2,.1,0,0,0,0xc9a04a],[.08,.12,.06,.02,.2,0,0xc9a04a]],'small');
add('globe','Globe Dunia','🌍',320000,'Dekorasi',[[.2,.03,.2,0,0,0,0x333333],[.28,.28,.28,0,.1,0,0x2f7fd4],[.12,.12,.12,.08,.2,.09,0x3f8f4a]],'small');
add('trophy','Piala Emas','🏆',260000,'Dekorasi',[[.15,.05,.15,0,0,0,0x333333],[.05,.1,.05,0,.05,0,0xe0a526],[.18,.15,.18,0,.15,0,0xe0a526]],'small');
add('frame_ph','Bingkai Foto Keluarga','🖼️',90000,'Dekorasi',[[.22,.28,.02,0,0,0,0x6b4a2f],[.18,.22,.01,0,.03,.011,0xcfe8f5]],'small');
add('candle','Lilin Aroma','🕯️',60000,'Dekorasi',[[.1,.12,.1,0,0,0,0xf0e2c0],[.02,.04,.02,0,.12,0,0xffb347,1]],'small');
/* --- PERLENGKAPAN RUMAH --- */
add('rug_round','Karpet Bulat','🟤',260000,'Perlengkapan',[[1.8,.02,1.8,0,0,0,0xb06a7a],[1.4,.005,1.4,0,.02,0,0xf0e2c0]],'flat','rug');
add('rug_runner','Karpet Lorong Panjang','🟦',210000,'Perlengkapan',[[.8,.02,2.4,0,0,0,0x2f4f6f],[.6,.005,2.2,0,.02,0,0xd8c29a]],'flat','rug');
add('rug_big','Karpet Besar Ruang Tamu','🟫',520000,'Perlengkapan',[[3,.02,2.2,0,0,0,0x6b4a2f],[2.6,.005,1.8,0,.02,0,0xc9b188]],'flat','rug');
add('curtain','Tirai Jendela','🪟',230000,'Perlengkapan',[[1.8,.04,.04,0,2.4,0,0x333333],[.5,1.8,.05,-.6,.6,0,0xc25b5b],[.5,1.8,.05,.6,.6,0,0xc25b5b]],'ceil');
add('mirror_f','Cermin Besar Berdiri','🪞',560000,'Perlengkapan',[[.7,1.7,.05,0,.05,0,0x6b4a2f],[.6,1.55,.01,0,.12,.03,0xaee0ff]]);
add('mirror_r','Cermin Bulat Dinding','🪞',260000,'Perlengkapan',[[.7,.7,.04,0,1.5,0,0xc9a04a],[.6,.6,.01,0,1.55,.025,0xaee0ff]],'ceil');
add('kit_set','Set Panci & Wajan','🍳',340000,'Perlengkapan',[[.3,.15,.3,-.15,0,0,0xc9ced3],[.35,.06,.35,.2,0,.05,0x23262e],[.3,.04,.04,.45,.02,.05,0x23262e]],'small');
add('trash','Tempat Sampah','🗑️',85000,'Perlengkapan',[[.3,.5,.3,0,0,0,0x6b7280],[.32,.04,.32,0,.5,0,0x333333]],'small');
add('hamper','Keranjang Cucian','🧺',140000,'Perlengkapan',[[.45,.6,.35,0,0,0,0xc8a165],[.47,.04,.37,0,.6,0,0xa77a4f]]);
add('coatrack','Gantungan Baju Berdiri','🧥',210000,'Perlengkapan',[[.3,.04,.3,0,0,0,0x333333],[.04,1.7,.04,0,.04,0,0x6b4a2f],[.4,.04,.04,0,1.7,0,0x6b4a2f],[.04,.04,.4,0,1.74,0,0x6b4a2f]]);
add('sink','Wastafel Berdiri','🚰',690000,'Perlengkapan',[[.5,.8,.4,0,0,0,0xffffff],[.55,.1,.45,0,.8,0,0xffffff],[.05,.2,.05,0,.9,-.15,0xc9ced3]],null,'counter');
add('shower','Shower Kabin','🚿',1900000,'Perlengkapan',[[1,.1,1,0,0,0,0xe9e6df],[.03,2.1,1,-.5,.1,0,0xaee0ff],[1,2.1,.03,0,.1,.5,0xaee0ff],[.05,.05,.4,.3,2,-.4,0xc9ced3]],null,'bath');
add('safe','Brankas','🔐',1450000,'Perlengkapan',[[.6,.7,.5,0,0,0,0x3a3f48],[.2,.2,.02,0,.25,.26,0xc9ced3]],'surf');
add('piano','Piano Dinding','🎹',6500000,'Perlengkapan',[[1.5,1.2,.55,0,0,0,0x1a1a1f],[1.4,.05,.3,0,.7,.35,0xf4f4f4],[.5,.3,.3,0,.4,.3,0x1a1a1f]]);
add('gym','Treadmill','🏃',5200000,'Perlengkapan',[[.8,.15,1.6,0,0,0,0x23262e],[.7,.04,1.4,0,.15,0,0x555a62],[.06,1.1,.06,-.35,.15,-.7,0x888a90],[.06,1.1,.06,.35,.15,-.7,0x888a90],[.8,.2,.15,0,1.1,-.72,0x23262e]]);
add('sofa_mat','Matras Lipat Yoga','🧘',120000,'Perlengkapan',[[.7,.05,1.8,0,0,0,0x7d5a9b],[.7,.05,.05,0,.05,-.9,0x5b3f7a]],'flat','rug');

for(const id in CAT)if(/^plant_/.test(id))KIND[id]='plant';delete KIND.washer;delete KIND.shower;
}
const kd=id=>KIND[id]||id;
const rp=n=>'Rp '+n.toLocaleString('id-ID'),G=new THREE.BoxGeometry(1,1,1),MC={};
const lam=(c,glow)=>MC[c+'_'+(glow||0)]||(MC[c+'_'+(glow||0)]=glow?new THREE.MeshBasicMaterial({color:c}):new THREE.MeshLambertMaterial({color:c}));
const ghostM=new THREE.MeshBasicMaterial({color:0x35ff6a,transparent:true,opacity:.45,depthWrite:false});
// ===== MODEL 3D REALISTIS =====
// Data CAT[id][4] tetap dipakai untuk ukuran/tabrakan; tampilan dibangun di sini dari bentuk
// membulat, silinder, bola, pipa, dan tekstur (kayu, kain, lukisan, layar).
const TAU=Math.PI*2,PI2=Math.PI/2;
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,rr=(a,b)=>a+(b-a)*rnd();
const canvasTex=(w,h,draw,repeat)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t};
const TX={};
const tex=k=>TX[k]||(TX[k]={
 wood:()=>canvasTex(256,256,(g,w,h)=>{g.fillStyle='#f4f4f4';g.fillRect(0,0,w,h);
  for(let i=0;i<90;i++){const y=rnd()*h,a=rr(.04,.2),amp=rr(1,5),ph=rnd()*TAU;g.strokeStyle='rgba(60,30,0,'+a+')';g.lineWidth=rr(.6,3);
   for(const o of[-h,0,h]){g.beginPath();for(let x=0;x<=w;x+=8)g.lineTo(x,y+o+Math.sin(x/w*TAU+ph)*amp);g.stroke()}}},true),
 fab:()=>canvasTex(128,128,(g,w,h)=>{g.fillStyle='#ececec';g.fillRect(0,0,w,h);for(let y=0;y<h;y+=2)for(let x=0;x<w;x+=2){const v=(rnd()*75+180)|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(x,y,2,2)}},true),
 wicker:()=>canvasTex(64,64,(g)=>{g.fillStyle='#b5b5b5';g.fillRect(0,0,64,64);for(let y=0;y<8;y++)for(let x=0;x<8;x++){g.fillStyle=(x+y)%2?'#ffffff':'#d8d8d8';(x+y)%2?g.fillRect(x*8,y*8+1,8,6):g.fillRect(x*8+1,y*8,6,8)}},true),
 marble:()=>canvasTex(256,256,(g,w,h)=>{g.fillStyle='#fbfbfb';g.fillRect(0,0,w,h);for(let i=0;i<18;i++){g.strokeStyle='rgba(90,90,100,'+rr(.08,.3)+')';g.lineWidth=rr(.5,2);let x=rnd()*w,y=rnd()*h;g.beginPath();g.moveTo(x,y);for(let j=0;j<8;j++){x+=rr(-30,40);y+=rr(-30,30);g.lineTo(x,y)}g.stroke()}},true)
}[k]());
// --- material (di-cache) ---
const MM={};
function mt(kind,color){const k=kind+'_'+color;if(MM[k])return MM[k];const L=THREE.MeshLambertMaterial,P=THREE.MeshPhongMaterial,D=THREE.DoubleSide;let m;
 if(kind==='wood')m=new L({color,map:tex('wood')});
 else if(kind==='fab')m=new L({color,map:tex('fab'),side:D});
 else if(kind==='wick')m=new L({color,map:tex('wicker'),side:D});
 else if(kind==='marble')m=new P({color,map:tex('marble'),shininess:60,specular:0x444444});
 else if(kind==='leather')m=new P({color,shininess:22,specular:0x2a2a2a});
 else if(kind==='metal')m=new P({color,shininess:90,specular:0x999999,side:D});
 else if(kind==='gloss')m=new P({color,shininess:55,specular:0x555555,side:D});
 else if(kind==='glass')m=new P({color,shininess:120,specular:0xffffff,transparent:true,opacity:.28,depthWrite:false,side:D});
 else if(kind==='water')m=new P({color,shininess:120,specular:0xffffff,transparent:true,opacity:.7,depthWrite:false});
 else if(kind==='mirror')m=new P({color,shininess:150,specular:0xffffff,emissive:0x243038});
 else if(kind==='glow')m=new THREE.MeshBasicMaterial({color,side:D});
 else m=new L({color,side:D});
 return MM[k]=m}
const wd=c=>mt('wood',c),fb=c=>mt('fab',c),lt=c=>mt('leather',c),me=c=>mt('metal',c),gl=c=>mt('gloss',c),pl_=c=>mt('plain',c),glo=c=>mt('glow',c);
const shade=(c,f)=>{const o=new THREE.Color(c);o.multiplyScalar(f);return o.getHex()};
// --- gambar untuk layar / lukisan / karpet ---
const PIC={};
function pic(name,w,h,draw,basic){return PIC[name]||(PIC[name]=new (basic?THREE.MeshBasicMaterial:THREE.MeshLambertMaterial)({map:canvasTex(w,h,draw),side:THREE.DoubleSide}))}
const screenM=(n)=>pic('scr'+n,256,144,(g,w,h)=>{const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,['#7ec8ff','#2b1a5e','#0f3b4a'][n]);a.addColorStop(1,['#dff3ff','#d9578f','#35e0c0'][n]);g.fillStyle=a;g.fillRect(0,0,w,h);
 g.fillStyle='#fff6';g.beginPath();g.arc(w*.75,h*.3,18,0,TAU);g.fill();g.fillStyle=['#3f8f4a','#1b1030','#0b2530'][n];g.beginPath();g.moveTo(0,h);g.lineTo(0,h*.72);g.lineTo(w*.3,h*.45);g.lineTo(w*.55,h*.75);g.lineTo(w*.78,h*.55);g.lineTo(w,h*.8);g.lineTo(w,h);g.fill()},true);
const artM=n=>pic('art'+n,256,192,(g,w,h)=>{if(n===0){const a=g.createLinearGradient(0,0,0,h);a.addColorStop(0,'#8ccaf0');a.addColorStop(1,'#ffe9c4');g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle='#ffd36a';g.beginPath();g.arc(190,55,22,0,TAU);g.fill();
  for(const[c,y,s]of[['#7d93ab',120,70],['#4e7d5a',140,45],['#3f8f4a',165,25]]){g.fillStyle=c;g.beginPath();g.moveTo(0,h);for(let x=0;x<=w;x+=32)g.lineTo(x,y-Math.abs(Math.sin(x*.031+y))*s);g.lineTo(w,h);g.fill()}}
 else{g.fillStyle=['#f3ead8','#22304a','#f6e3d0'][n%3];g.fillRect(0,0,w,h);const cs=['#d4373a','#e8a33d','#2f7fd4','#3f8f4a','#1a1a1f'];for(let i=0;i<9;i++){g.fillStyle=cs[(i+n)%5];g.globalAlpha=.85;g.beginPath();if(i%3)g.arc(rr(30,226),rr(30,160),rr(10,48),0,TAU);else g.rect(rr(10,180),rr(10,140),rr(20,90),rr(10,50));g.fill()}g.globalAlpha=1}});
const clockM=()=>pic('clock',256,256,(g)=>{g.fillStyle='#fbf8f0';g.fillRect(0,0,256,256);g.fillStyle='#222';g.font='bold 26px Georgia';g.textAlign='center';g.textBaseline='middle';for(let i=1;i<=12;i++){const a=i/12*TAU;g.fillText(i,128+Math.sin(a)*98,128-Math.cos(a)*98)}
 g.strokeStyle='#222';g.lineCap='round';for(const[a,l,wd_]of[[-1.05,60,9],[1.05,88,5]]){g.lineWidth=wd_;g.beginPath();g.moveTo(128,128);g.lineTo(128+Math.sin(a)*l,128-Math.cos(a)*l);g.stroke()}g.beginPath();g.arc(128,128,8,0,TAU);g.fill()});
const hex=c=>'#'+c.toString(16).padStart(6,'0');
const rugM=(n,a,b,round)=>pic('rug'+n,512,round?512:360,(g,w,h)=>{g.fillStyle=hex(a);g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){g.fillStyle=rnd()<.5?'#ffffff14':'#0000001c';g.fillRect(rnd()*w,rnd()*h,2,2)}g.strokeStyle=hex(b);
 if(round){for(const[r,lw]of[[232,14],[200,4],[120,10],[55,18]]){g.lineWidth=lw;g.beginPath();g.arc(256,256,r,0,TAU);g.stroke()}g.fillStyle=hex(b);for(let i=0;i<16;i++){const t=i/16*TAU;g.beginPath();g.arc(256+Math.cos(t)*165,256+Math.sin(t)*165,11,0,TAU);g.fill()}}
 else{for(const[m,lw]of[[14,12],[38,4],[52,4]]){g.lineWidth=lw;g.strokeRect(m,m,w-2*m,h-2*m)}g.lineWidth=5;for(let x=110;x<w-90;x+=72){g.beginPath();g.moveTo(x,h/2-48);g.lineTo(x+30,h/2);g.lineTo(x,h/2+48);g.lineTo(x-30,h/2);g.closePath();g.stroke()}}});
const globeM=()=>pic('globe',256,128,(g)=>{g.fillStyle='#2f7fd4';g.fillRect(0,0,256,128);g.fillStyle='#5aa04a';for(let i=0;i<9;i++){const x=rr(10,240),y=rr(25,100);for(let j=0;j<7;j++){g.beginPath();g.ellipse(x+rr(-18,18),y+rr(-14,14),rr(5,17),rr(4,11),rr(0,3),0,TAU);g.fill()}}g.fillStyle='#fff';g.fillRect(0,0,256,7);g.fillRect(0,121,256,7)});

// ===================== PEMBUAT BENTUK =====================
function maker(){const parts=[];
 const put=(geo,mat,x,y,z,rx=0,ry=0,rz=0,o={})=>{const m=new THREE.Matrix4().compose(new THREE.Vector3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new THREE.Vector3(o.sx||1,o.sy||1,o.sz||1));geo.applyMatrix4(m);parts.push({geo,mat,keep:o.keep,tv:o.tv});return geo};
 // kotak bersudut membulat; y = sisi bawah. puff = permukaan atas menggembung
 function rb(w,h,d,r,x,y,z,mat,o={}){if(r<=.006&&!o.puff)return put(new THREE.BoxGeometry(w,h,d),mat,x,y+h/2,z,o.rx,o.ry,o.rz);r=Math.max(.001,Math.min(r,w/2*.98,h/2*.98,d/2*.98));const half=[w/2,h/2,d/2],puff=o.puff||0;
  const axis=a=>{const I=half[a]-r,v=[-I-r,-I-r*.42,-I];if(puff&&a!==1)v.push(-I*.6,-I*.2,I*.2,I*.6);v.push(I,I+r*.42,I+r);return v};
  const ax=[axis(0),axis(1),axis(2)],pos=[],nor=[],idx=[];
  for(const[a,u,v,s]of[[0,2,1,1],[0,2,1,-1],[1,0,2,1],[1,0,2,-1],[2,0,1,1],[2,0,1,-1]]){const base=pos.length/3,U=ax[u],V=ax[v];
   for(const vv of V)for(const uu of U){const p=[0,0,0];p[a]=s*half[a];p[u]=uu;p[v]=vv;const c=p.map((t,i)=>Math.max(-(half[i]-r),Math.min(half[i]-r,t))),n=p.map((t,i)=>t-c[i]),l=Math.hypot(...n)||1;
    const q=c.map((t,i)=>t+n[i]/l*r),nn=n.map(t=>t/l);
    if(puff&&nn[1]>0){const fx=Math.max(0,1-(q[0]/half[0])**2),fz=Math.max(0,1-(q[2]/half[2])**2);q[1]+=puff*fx*fz*nn[1];nn[0]+=puff*2*q[0]/half[0]**2*fz;nn[2]+=puff*2*q[2]/half[2]**2*fx;const k=Math.hypot(...nn);nn[0]/=k;nn[1]/=k;nn[2]/=k}
    pos.push(...q);nor.push(...nn)}
   const nu=U.length;for(let j=0;j<V.length-1;j++)for(let i=0;i<nu-1;i++){const p0=base+j*nu+i,p1=p0+1,p2=p0+nu,p3=p2+1;
    // arah segitiga harus menghadap keluar
    const flip=(a===0&&s>0)||(a===1&&s>0)||(a===2&&s<0);if(flip)idx.push(p0,p2,p1,p1,p2,p3);else idx.push(p0,p1,p2,p1,p3,p2)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(idx);
  return put(g,mat,x,y+h/2,z,o.rx,o.ry,o.rz)}
 const cyl=(rt,rb_,h,x,y,z,mat,o={})=>put(new THREE.CylinderGeometry(rt,rb_,h,o.seg||18,1,!!o.open,o.a0||0,o.al===undefined?TAU:o.al),mat,x,y+h/2,z,o.rx,o.ry,o.rz,o);
 const sph=(rx,ry,rz,x,y,z,mat,o={})=>put(new THREE.SphereGeometry(1,o.seg||18,o.hs||12,o.p0||0,o.pl===undefined?TAU:o.pl,o.t0||0,o.tl===undefined?Math.PI:o.tl),mat,x,y,z,o.rx,o.ry,o.rz,{sx:rx,sy:ry,sz:rz,keep:o.keep});
 const tor=(R,r,x,y,z,mat,o={})=>put(new THREE.TorusGeometry(R,r,o.ts||8,o.seg||28,o.arc||TAU),mat,x,y,z,o.rx,o.ry,o.rz,o);
 const tube=(pts,r,mat,o={})=>put(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),!!o.closed),o.seg||Math.max(8,pts.length*8),r,o.rs||8,!!o.closed),mat,0,0,0);
 // batang dari titik a ke titik b
 const rod=(a,b,r1,r2,mat,seg=12)=>{const A=new THREE.Vector3(...a),B_=new THREE.Vector3(...b),v=B_.clone().sub(A),g=new THREE.CylinderGeometry(r2,r1,v.length(),seg);g.applyMatrix4(new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize())));const c=A.add(B_).multiplyScalar(.5);return put(g,mat,c.x,c.y,c.z)};
 const lathe=(pr,x,y,z,mat,o={})=>put(new THREE.LatheGeometry(pr.map(([r,h])=>new THREE.Vector2(r,h)),o.seg||24),mat,x,y,z,o.rx,o.ry,o.rz,o);
 const plane=(w,h,x,y,z,mat,o={})=>put(new THREE.PlaneGeometry(w,h),mat,x,y,z,o.rx,o.ry,o.rz,{keep:true,tv:o.tv});
 const disc=(r,x,y,z,mat,o={})=>put(new THREE.CircleGeometry(r,o.seg||32),mat,x,y,z,o.rx,o.ry,o.rz,{keep:true,sx:o.sx,sy:o.sy});
 // permukaan bebas: f(u,v)->[x,y,z]
 const surf=(f,nu,nv,mat)=>{const g=new THREE.PlaneGeometry(1,1,nu,nv),p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++){const q=f(uv.getX(i),uv.getY(i));p.setXYZ(i,q[0],q[1],q[2])}g.computeVertexNormals();return put(g,mat,0,0,0)};
 return{parts,put,rb,cyl,sph,tor,tube,rod,lathe,plane,disc,surf}}

// gabungkan per material -> sedikit draw call walau bentuknya detail
function bake(parts){const by=new Map();for(const p of parts){const k=p.mat.uuid+(p.tv?'t':'');if(!by.has(k))by.set(k,{mat:p.mat,tv:p.tv,list:[]});by.get(k).list.push(p)}
 return[...by.values()].map(({mat,tv,list})=>{const P=[],N_=[],U=[];for(const{geo,keep}of list){const g=geo.index?geo.toNonIndexed():geo,p=g.attributes.position.array,n=g.attributes.normal.array,u=g.attributes.uv&&g.attributes.uv.array;
   for(let i=0,j=0;i<p.length;i+=3,j+=2){P.push(p[i],p[i+1],p[i+2]);N_.push(n[i],n[i+1],n[i+2]);
    if(keep&&u)U.push(u[j],u[j+1]);else{const ax=Math.abs(n[i]),ay=Math.abs(n[i+1]),az=Math.abs(n[i+2]);if(ay>=ax&&ay>=az)U.push(p[i],p[i+2]);else if(ax>=az)U.push(p[i+2],p[i+1]);else U.push(p[i],p[i+1])}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N_,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.computeBoundingSphere();
  return{geo:g,mat,tv}})}

// ===================== PERABOT =====================
const DARK=0x2a2422,STEEL=0xc9ced3,BLACK=0x17181c,WHITE=0xf6f5f2,GOLD=0xd4a83c;
function makeBuilders(){const B_={};
let K,rb,cyl,sph,tor,tube,rod,lathe,plane,disc,surf,put;
const use_=k=>{K=k;({rb,cyl,sph,tor,tube,rod,lathe,plane,disc,surf,put}=k)};
const corners=(w,d,f)=>{for(const a of[-1,1])for(const b of[-1,1])f(a*w,b*d,a,b)};
const tapered=(w,d,y,h,mat,r=.035,splay=0)=>corners(w,d,(x,z,a,b)=>rod([x+a*splay,y,z+b*splay],[x,y+h,z],r*.6,r,mat));
const knob=(x,y,z,m=me(STEEL),r=.022)=>{cyl(r*.5,r*.5,.02,x,y-.01,z,m,{rx:PI2});sph(r,r,r,x,y,z+.018,m)};
const handleV=(x,y,z,len=.26,m=me(STEEL))=>{rod([x,y,z+.035],[x,y+len,z+.035],.012,.012,m);for(const k of[.12,.88])rod([x,y+len*k,z],[x,y+len*k,z+.035],.008,.008,m)};
const handleH=(x,y,z,len=.2,m=me(STEEL))=>{rod([x-len/2,y,z+.028],[x+len/2,y,z+.028],.01,.01,m);for(const k of[-.38,.38])rod([x+len*k,y,z],[x+len*k,y,z+.028],.007,.007,m)};
const pillow=(w,h,d,x,y,z,m,o={})=>rb(w,h,d,h*.48,x,y,z,m,Object.assign({puff:h*.35},o));

// ---------- SOFA ----------
function sofa({w,d,seat=.45,back=.5,c,leg=0x3a2a1c,arm=.2,armH=.22,n=2,tuft=false,roll=false,h0=.1,bz=0}){
 const m=fb(c),m2=fb(shade(c,.85)),z0=bz,top=seat+back;
 corners(w/2-.09,d/2-.09,(x,z)=>cyl(.035,.022,h0,x,0,z+z0,wd(leg)));
 rb(w,seat-h0-.14,d,.06,0,h0,z0,m2);
 const inner=w-arm*2,cw=inner/n;
 for(let i=0;i<n;i++){const x=-inner/2+cw*(i+.5);rb(cw-.012,.15,d-.2,.065,x,seat-.14,z0+.1,m,{puff:.025});
  if(!tuft)pillow(cw-.02,back-.02,.19,x,seat,z0-d/2+.27,m,{rx:-.13,puff:.015})}
 rb(w-.04,top-h0-.08,.17,.08,0,h0,z0-d/2+.085,m2);
 if(tuft){rb(inner,back,.14,.07,0,seat,z0-d/2+.22,m);for(let r=0;r<3;r++)for(let i=0;i<9-(r%2);i++)sph(.022,.022,.015,-inner/2+inner/10*(i+1+(r%2)*.5),seat+.1+r*(back-.2)/2,z0-d/2+.293,lt(shade(c,.55)),{seg:8,hs:6});
  cyl(.1,.1,w,0,top-.1-w/2,z0-d/2+.14,m2,{rz:PI2})}
 for(const a of[-1,1]){const x=a*(w/2-arm/2);
  if(roll){rb(arm*.8,seat+armH-h0-.1,d,.06,x,h0,z0,m2);cyl(arm*.6,arm*.6,d,x,seat+armH-arm*.6-d/2,z0,m2,{rx:PI2});sph(arm*.6,arm*.6,.025,x,seat+armH,z0+d/2,m,{seg:16});sph(.025,.025,.02,x,seat+armH,z0+d/2+.025,me(GOLD))}
  else rb(arm,seat+armH-h0,d,Math.min(.095,arm*.48),x,h0,z0,m2)}}
B_.sofa=()=>{sofa({w:2.2,d:.9,c:0x4b6a8a,n:3,back:.5,armH:.22});pillow(.38,.3,.13,-.68,.48,-.02,fb(0xe8c46a),{rx:-.2,ry:.2});pillow(.38,.3,.13,.68,.48,-.02,fb(0xf1ece2),{rx:-.2,ry:-.2})};
B_.sofa_min=()=>sofa({w:1.7,d:.8,c:0xcfd2d6,n:2,back:.43,armH:.16,arm:.13,leg:0x9b6b43,h0:.16});
B_.sofa_3=()=>sofa({w:2.4,d:.9,c:0x5a6e7f,n:3,back:.55,armH:.2});
B_.sofa_1=()=>{sofa({w:.9,d:.85,c:0x8a5a44,n:1,back:.55,armH:.18,arm:.18,roll:true});pillow(.34,.26,.12,0,.48,-.08,fb(0xe9dcc0),{rx:-.2})};
B_.sofa_love=()=>{sofa({w:1.5,d:.8,c:0xc7a27a,n:2,back:.5,armH:.18,roll:true,arm:.17,h0:.13});pillow(.32,.25,.11,-.4,.48,-.05,fb(0x9a4b3a),{rx:-.2,ry:.25})};
B_.sofa_cls=()=>{const c=0x6e2c2c;sofa({w:2.2,d:.9,c,n:3,seat:.5,back:.55,armH:.3,arm:.28,roll:true,tuft:true,h0:.13});for(let i=0;i<14;i++)for(const a of[-1,1])if(i<5)sph(.012,.012,.012,a*.96,.17+i*.07,.455,me(GOLD),{seg:6,hs:4})};
B_.sofa_L=()=>{const c=0x4d6b5a,m=fb(c);sofa({w:2.8,d:.9,c,n:3,back:.55,armH:.3});
 rb(.9,.21,1.4,.07,-.95,.1,1.1,fb(shade(c,.85)));rb(.7,.15,1.35,.065,-.85,.31,1.1,m,{puff:.025});rb(.2,.68,1.4,.09,-1.3,.1,1.12,fb(shade(c,.85)));
 corners(.36,.6,(x,z)=>cyl(.035,.022,.1,x-.95,0,z+1.15,wd(0x3a2a1c)));pillow(.4,.32,.14,-.95,.48,-.02,fb(0xe8c46a),{rx:-.2,ry:.3});pillow(.4,.32,.14,1,.48,-.02,fb(0xf1ece2),{rx:-.2,ry:-.3})};
B_.sofa_U=()=>{const c=0x8a7b6a,m=fb(c),m2=fb(shade(c,.85));sofa({w:3,d:.9,c,n:3,back:.55,armH:.25});
 for(const a of[-1,1]){rb(.9,.21,1.4,.07,a*1.05,.1,1.1,m2);rb(.68,.15,1.35,.065,a*.95,.31,1.1,m,{puff:.025});rb(.2,.65,1.4,.09,a*1.4,.1,1.12,m2);corners(.36,.6,(x,z)=>cyl(.035,.022,.1,x+a*1.05,0,z+1.15,wd(0x3a2a1c)))}
 pillow(.4,.32,.14,-1,.48,-.02,fb(0xb0553e),{rx:-.2,ry:.3});pillow(.4,.32,.14,1,.48,-.02,fb(0xf1ece2),{rx:-.2,ry:-.3})};
B_.sofa_bed=()=>{const c=0xd8cfc0,m=fb(c);tapered(.9,.95,0,.14,me(0x333333),.03);
 rb(2,.14,1.5,.05,0,.14,.3,fb(0xb9ae9c));for(const a of[-.5,.5])rb(.99,.16,1.45,.07,a,.27,.3,m,{puff:.02});rb(2,.6,.2,.09,0,.3,-.4,fb(0xb9ae9c),{rx:-.12});
 for(const a of[-.9,.9])rb(.2,.34,1,.095,a,.34,-.1,fb(0xb9ae9c));for(const a of[-.45,.45])pillow(.62,.14,.34,a,.44,-.1,fb(0xfaf6ee));cyl(.13,.13,1.8,0,.56-.9,.82,fb(0x8fa7bd),{rz:PI2})};
B_.sofa_recl=()=>{const c=0x5b3a2a,m=lt(c),m2=lt(shade(c,.82));cyl(.36,.4,.06,0,0,0,me(0x222222));
 rb(.95,.28,.9,.1,0,.08,0,m2);rb(.68,.16,.66,.075,0,.32,.08,m,{puff:.035});
 for(let i=0;i<3;i++)rb(.7,.27,.22,.1,0,.4+i*.24,-.3-i*.045,m,{puff:.02,rx:-.16});
 for(const a of[-.5,.5]){rb(.2,.52,.88,.095,a,.1,0,m2);rb(.21,.09,.7,.045,a,.6,.05,m)}
 rb(.68,.13,.42,.06,0,.17,.65,m,{rx:.12,puff:.02});for(const a of[-.24,.24])rod([a,.2,.4],[a,.18,.6],.018,.018,me(0x555555));rod([.6,.3,.15],[.66,.48,.28],.015,.015,me(STEEL));sph(.04,.04,.04,.66,.49,.29,pl_(BLACK))};
B_.sofa_cir=()=>{const c=0xb06a7a,m=fb(c),m2=fb(shade(c,.82));cyl(.72,.7,.08,0,0,0,wd(0x3a2a1c),{seg:40});
 lathe([[0,.08],[.76,.08],[.8,.14],[.8,.27],[.76,.31],[0,.31]],0,0,0,m2,{seg:44});lathe([[0,.31],[.7,.31],[.75,.35],[.72,.4],[.55,.43],[0,.45]],0,0,0,m,{seg:44});
 for(let i=0;i<7;i++){const a=Math.PI+(i-3)*.36;pillow(.34,.46,.24,Math.sin(a)*.6,.42,Math.cos(a)*.6,i%2?m:m2,{ry:a+Math.PI,rx:0})}
 pillow(.34,.2,.3,-.28,.45,-.2,fb(0xf0e2c0),{ry:.5});pillow(.34,.2,.3,.28,.45,-.2,fb(0x6b8f8a),{ry:-.4})};
B_.pouf=()=>{const m=fb(0xe0a526);lathe([[0,0],[.28,.005],[.35,.08],[.35,.18],[.29,.3],[.22,.38],[.24,.45],[.17,.5],[0,.47]],0,0,0,m,{seg:32});
 for(let i=0;i<6;i++){const a=i/6*TAU,s=Math.sin(a),c=Math.cos(a);tube([[s*.23,.01,c*.23],[s*.353,.13,c*.353],[s*.27,.33,c*.27],[s*.222,.39,c*.222],[s*.235,.455,c*.235],[s*.06,.485,c*.06]],.005,fb(0xb47f14),{rs:4})}sph(.035,.018,.035,0,.475,0,fb(0xb47f14))};
B_.bench_sofa=()=>{const m=fb(0x8a7b6a);tapered(.63,.14,0,.27,wd(DARK),.03,.03);rb(1.4,.09,.4,.03,0,.26,0,wd(0x3a2a1c));rb(1.4,.14,.4,.07,0,.34,0,m,{puff:.02});
 for(let i=0;i<5;i++)for(const z of[-.08,.08])sph(.018,.008,.018,-.48+i*.24,.49,z,fb(0x4a3f34),{seg:8,hs:6})};

// ---------- KURSI ----------
function chairWood({w,d,h,c,back,c2,arm,cush}){const m=wd(c),m2=wd(c2),x=w/2-.045,z=d/2-.045;
 for(const a of[-1,1]){rod([a*(x+.015),0,z+.015],[a*x,h,z],.018,.027,m);tube([[a*(x+.01),0,-z-.03],[a*x,h*.55,-z],[a*x,h+.05,-z],[a*x,h+back*.55,-z-.025],[a*x,h+back,-z-.06]],.024,m,{rs:8});
  rod([a*x,h*.4,-z],[a*x,h*.4,z],.013,.013,m)}
 rod([-x,h*.4,0],[x,h*.4,0],.012,.012,m);
 rb(w-.02,.055,d-.02,.022,0,h-.015,0,m2);if(cush)rb(w-.08,.055,d-.09,.027,0,h+.03,.01,fb(cush),{puff:.015});
 const bend=(y,hh,t)=>{const zz=-z-.02-t*.035;surfBar(w-.09,hh,y,zz,.045,m2)};
 bend(h+back*.72,back*.22,1);bend(h+back*.42,back*.11,.5);
 if(arm)for(const a of[-1,1]){rod([a*x,h,z-.02],[a*x,h+.2,z-.04],.018,.018,m);tube([[a*x,h+.23,-z-.02],[a*x,h+.22,0],[a*x,h+.2,z-.02]],.027,m2)}}
// papan sandaran melengkung
function surfBar(w,h,y,z,curve,mat){const n=10,pts=i=>{const x=-w/2+w*i/n;return[x,z-curve*(1-(2*x/w)**2)]};for(let i=0;i<n;i++){const[a,b]=[pts(i),pts(i+1)],dx=b[0]-a[0],dz=b[1]-a[1];rb(Math.hypot(dx,dz)+.012,h,.024,.01,(a[0]+b[0])/2,y,(a[1]+b[1])/2,mat,{ry:-Math.atan2(dz,dx)})}}
B_.chair=()=>chairWood({w:.55,d:.55,h:.47,c:0x6b4a2f,c2:0x9b6b43,back:.6,cush:0xb0553e});
B_.chair_dine=()=>chairWood({w:.46,d:.46,h:.47,c:0x5b3f2a,c2:0xa77a4f,back:.55});
B_.chair_dine2=()=>chairWood({w:.55,d:.52,h:.47,c:0x2f2f33,c2:0x55565c,back:.6,arm:1,cush:0x8a8f96});
B_.chair_off=()=>{const bk=pl_(BLACK),m=fb(0x2b2f36);for(let i=0;i<5;i++){const a=i/5*TAU,x=Math.sin(a)*.3,z=Math.cos(a)*.3;rod([0,.1,0],[x,.075,z],.032,.018,me(0x9aa0a6));cyl(.035,.035,.045,x+.02,.0,z,bk,{rz:PI2});}
 cyl(.045,.055,.14,0,.08,0,bk);cyl(.025,.025,.22,0,.2,0,me(STEEL));rb(.22,.05,.22,.015,0,.38,0,bk);rb(.5,.1,.5,.048,0,.41,.02,m,{puff:.025});
 rod([0,.42,-.2],[0,.65,-.29],.025,.025,bk);rb(.46,.52,.08,.038,0,.58,-.26,m,{rx:-.08});rb(.36,.09,.05,.024,0,.68,-.215,fb(0x3a3f48));
 for(const a of[-.29,.29]){rod([a,.42,-.05],[a,.66,-.05],.018,.018,bk);rb(.07,.045,.3,.02,a,.65,0,lt(BLACK))}};
B_.chair_game=()=>{const bk=lt(0x1a1a1f),red=lt(0xd4373a),mm=me(0x222222);for(let i=0;i<5;i++){const a=i/5*TAU,x=Math.sin(a)*.34,z=Math.cos(a)*.3;rod([0,.11,0],[x,.07,z],.04,.022,mm);cyl(.038,.038,.05,x+.025,0,z,pl_(0xd4373a),{rz:PI2})}
 cyl(.04,.05,.36,0,.08,0,mm);rb(.54,.13,.56,.06,0,.43,0,bk,{puff:.02});for(const a of[-.23,.23])rb(.11,.11,.52,.05,a,.5,.02,red);
 rb(.46,.74,.11,.055,0,.54,-.26,bk,{rx:-.07});for(const a of[-.23,.23]){rb(.11,.5,.13,.055,a,.6,-.23,red,{rx:-.07,rz:a>0?.07:-.07});rb(.1,.3,.1,.048,a*.9,1.08,-.3,bk,{rz:a>0?.3:-.3,rx:-.07})}
 rb(.34,.22,.11,.055,0,1.27,-.31,bk,{rx:-.07});pillow(.24,.11,.07,0,1.27,-.245,red);pillow(.3,.14,.08,0,.66,-.195,red);
 for(const a of[-.34,.34]){rod([a,.48,-.04],[a,.7,-.04],.022,.022,mm);rb(.085,.05,.34,.024,a,.69,.02,bk)}};
B_.chair_lazy=()=>{const r=wd(0xc8a165),r2=wd(0x8a6232),w=mt('wick',0xc8a165);
 tapered(.21,.21,0,.36,r2,.035,.05);tor(.34,.03,0,.38,0,r,{rx:PI2});cyl(.34,.32,.04,0,.34,0,w,{seg:32});
 const arc=(y,rr_,h)=>Array.from({length:13},(_,i)=>{const a=Math.PI*.5+i/12*Math.PI,s=Math.sin(i/12*Math.PI);return[Math.sin(a+0)*rr_,y+h*s,Math.cos(a)*rr_]});
 tube(arc(.58,.34,.38),.028,r);tube(arc(.5,.34,.15),.018,r);const top=arc(.58,.34,.38),low=arc(.38,.33,0);for(let i=0;i<13;i++)rod(low[i],top[i],.011,.011,r);
 for(const a of[-.34,.34]){rod([a,.38,.12],[a,.6,.08],.02,.02,r);rod([a,.6,.08],[a,.58,0],.025,.025,r)}
 pillow(.54,.1,.52,0,.4,.02,fb(0xf1ece2));pillow(.38,.32,.12,0,.48,-.2,fb(0x6b8f8a),{rx:-.25})};
B_.stool_bar=()=>{const c=me(STEEL);lathe([[0,0],[.22,0],[.22,.012],[.06,.035],[.035,.06],[0,.06]],0,0,0,c);cyl(.026,.03,.66,0,.04,0,c);tor(.14,.013,0,.3,0,c,{rx:PI2});for(const a of[0,1,2]){const t=a/3*TAU;rod([0,.3,0],[Math.sin(t)*.14,.3,Math.cos(t)*.14],.008,.008,c)}
 cyl(.18,.14,.03,0,.69,0,pl_(BLACK),{seg:28});lathe([[0,.72],[.19,.72],[.205,.74],[.19,.765],[.12,.78],[0,.782]],0,0,0,lt(0x2f2f33),{seg:32});tor(.2,.008,0,.735,0,c,{rx:PI2})};
B_.stool_low=()=>{const m=wd(0x7a5a30);tapered(.11,.11,0,.31,m,.026,.04);for(const a of[-1,1]){rod([-.13,.12,a*.13],[.13,.12,a*.13],.01,.01,m);rod([a*.13,.16,-.13],[a*.13,.16,.13],.01,.01,m)}cyl(.19,.18,.05,0,.3,0,wd(0xa77a4f),{seg:28});tor(.182,.01,0,.35,0,wd(0xa77a4f),{rx:PI2})};
B_.chair_rock=()=>{const m=wd(0x6b4a2f),m2=wd(0xa77a4f);for(const a of[-.27,.27]){tube([[a,.11,-.45],[a,.035,-.2],[a,.022,0],[a,.035,.2],[a,.1,.45]],.022,m);rod([a,.04,.2],[a,.3,.2],.02,.022,m);tube([[a,.035,-.19],[a,.3,-.22],[a,.6,-.3],[a,.9,-.38]],.024,m);rod([a,.3,.2],[a,.48,.21],.018,.018,m);tube([[a,.49,-.27],[a,.49,0],[a,.47,.25]],.028,m2)}
 rb(.56,.05,.5,.02,0,.27,-.01,m2);pillow(.48,.07,.44,0,.31,.01,fb(0x9a4b3a));for(let i=0;i<5;i++){const x=-.18+i*.09;rod([x,.32,-.23],[x,.82,-.355],.012,.012,m2)}surfBar(.56,.12,.8,-.355,.04,m2)};
B_.chair_acc=()=>{const c=0x1f6f6a,m=fb(c),g=me(0xc9a04a);tapered(.27,.24,0,.3,g,.026,.06);rb(.68,.09,.63,.04,0,.28,0,fb(shade(c,.8)));pillow(.56,.1,.54,0,.36,.04,m);
 for(let i=0;i<25;i++){const a=Math.PI*(.5+i/24),s=Math.sin(i/24*Math.PI),h=.2+.34*s;rb(.07,h,.105,.034,Math.sin(a)*.29,.34,Math.cos(a)*.27+.01,m,{ry:a})}tube(Array.from({length:25},(_,i)=>{const a=Math.PI*(.5+i/24);return[Math.sin(a)*.29,.51+.34*Math.sin(i/24*Math.PI),Math.cos(a)*.27+.01]}),.045,m)};
B_.chair_fold=()=>{const c=me(0x8d929a),s=gl(0x5f7486);for(const a of[-.19,.19]){tube([[a,0,.2],[a,.22,.02],[a,.46,-.18],[a,.7,-.2],[a,.86,-.2]],.015,c);rod([a,0,-.21],[a,.45,.18],.015,.015,c)}
 rod([-.19,.06,.15],[.19,.06,.15],.01,.01,c);rod([-.19,.08,-.17],[.19,.08,-.17],.01,.01,c);rb(.42,.035,.42,.015,0,.44,0,s);rb(.42,.19,.028,.012,0,.66,-.195,s)};
B_.bench_park=()=>{const iron=me(0x2f3a2f),w=wd(0x8a5a30);for(let i=0;i<4;i++)rb(1.5,.035,.095,.012,0,.42,-.165+i*.112,w);for(let i=0;i<3;i++)rb(1.5,.095,.03,.012,0,.53+i*.125,-.21-i*.016,w);
 for(const a of[-.68,.68]){tube([[a,0,.22],[a,.2,.15],[a,.4,.19]],.024,iron);tube([[a,0,-.24],[a,.25,-.17],[a,.45,-.19],[a,.88,-.27]],.026,iron);rod([a,.405,-.18],[a,.405,.2],.022,.022,iron);tube([[a,.41,.19],[a,.57,.22],[a,.62,.1],[a,.6,-.2]],.022,iron);tor(.05,.012,a,.55,.16,iron,{ry:PI2})}};
B_.chair_swing=()=>{const r=wd(0xd9c9a3),mm=me(0x333333),cy=.95;cyl(.32,.34,.04,0,0,-.38,mm,{seg:32});tube([[0,.03,-.4],[0,.8,-.55],[0,1.9,-.45],[0,2.42,-.18],[0,2.5,0]],.028,mm);
 for(let y=1.42;y<2.5;y+=.075)tor(.022,.006,0,y,0,mm,{ry:(Math.round(y*13)%2)*PI2,seg:10,ts:5});
 sph(.45,.47,.45,0,cy,0,mt('wick',0xd9c9a3),{p0:Math.PI*.72+Math.PI,pl:Math.PI*1.56,seg:32,hs:20,ry:Math.PI});
 const at=(phi,th)=>[Math.sin(th)*Math.sin(phi)*.455,cy+Math.cos(th)*.475,Math.sin(th)*Math.cos(phi)*.455];
 for(let i=0;i<=12;i++){const phi=.95+i*(TAU-1.9)/12;tube(Array.from({length:11},(_,j)=>at(phi,.03+j*(Math.PI-.06)/10)),.008,r,{rs:5})}
 for(const phi of[.95,TAU-.95])tube(Array.from({length:13},(_,j)=>at(phi,.02+j*(Math.PI-.04)/12)),.022,r);
 lathe([[0,.53],[.25,.54],[.36,.62],[.33,.67],[0,.68]],0,0,.03,fb(0xf0e4c8));pillow(.4,.36,.16,0,.68,-.22,fb(0x6b8f8a),{rx:-.3});rod([0,1.4,0],[0,1.44,0],.05,.05,mm)};

// ---------- MEJA ----------
function table(w,d,h,legC,topC,{t=.055,round=.022,apron=true,leg=.038,splay=0,metal=false}={}){const lm=metal?me(legC):wd(legC),tm=wd(topC);
 rb(w,t,d,round,0,h-t,0,tm);tapered(w/2-.08,d/2-.08,0,h-t,lm,leg,splay);
 if(apron){const y=h-t-.075;for(const a of[-1,1]){rb(w-.2,.075,.022,.006,0,y,a*(d/2-.08),lm);rb(.022,.075,d-.2,.006,a*(w/2-.08),y,0,lm)}}}
const vase=(x,y,z,s,c)=>lathe([[0,0],[.45,0],[.75,.3],[.6,.75],[.28,1],[.38,1.2],[.3,1.2],[0,1.15]].map(([r,h])=>[r*s,h*s]),x,y,z,gl(c));
const mug=(x,y,z,c)=>{cyl(.035,.03,.08,x,y,z,gl(c));tor(.025,.006,x+.038,y+.042,z,gl(c));disc(.03,x,y+.081,z,pl_(0x4a2a12),{rx:-PI2})};
const books=(x,y,z,n,maxW=.18,d=.13)=>{let h=y;for(let i=0;i<n;i++){const t=rr(.025,.04);rb(maxW*rr(.8,1),t,d,.006,x+rr(-.01,.01),h,z,pl_([0xc25b5b,0x3f8f4a,0x4b6a8a,0xe8a33d,0x7d5a9b][i%5]),{ry:rr(-.15,.15)});h+=t}};
B_.table=()=>table(1.5,.85,.8,0x4a3426,0x9b6b43,{t:.06});
B_.table_dine6=()=>{table(1.8,.95,.75,0x4a3426,0xa77a4f,{t:.065,leg:.048});rb(.9,.006,.3,.002,0,.75,0,fb(0xe9dcc0))};
B_.table_dine_r=()=>{const d=wd(0x4a3426);cyl(.46,.46,.045,0,.705,0,wd(0xc9a678),{seg:48});tor(.46,.022,0,.727,0,wd(0xc9a678),{rx:PI2,seg:48});lathe([[0,0],[.26,0],[.26,.02],[.11,.07],[.06,.16],[.095,.32],[.05,.5],[.055,.66],[.16,.7],[0,.7]],0,0,0,d)};
B_.table_work=()=>{table(1.4,.7,.75,0x555a62,0xd8d2c4,{apron:false,metal:true,leg:.03});rb(.4,.58,.58,.015,-.45,.1,0,gl(0x6b717a));for(let i=0;i<3;i++){rb(.37,.17,.02,.006,-.45,.12+i*.19,.295,gl(0x80868f));handleH(-.45,.23+i*.19,.305,.14)}rod([-.2,.3,-.3],[.6,.3,-.3],.012,.012,me(0x555a62))};
B_.table_study=()=>{table(1,.55,.7,0x4b8bbe,0xf0e2c0,{t:.05});rb(.34,.11,.42,.012,.24,.54,.02,gl(0x3a6f99));knob(.24,.595,.23,me(WHITE));};
B_.table_coffee=()=>{table(1,.55,.4,0x2f2f33,0xb98a55,{t:.05,apron:false,leg:.03,splay:.04});rb(.78,.025,.34,.01,0,.13,0,wd(0xb98a55));};
B_.table_side=()=>{const d=wd(0x6b4a2f);cyl(.225,.22,.04,0,.51,0,wd(0xa77a4f),{seg:32});for(let i=0;i<3;i++){const a=i/3*TAU+.5;rod([Math.sin(a)*.21,0,Math.cos(a)*.21],[Math.sin(a)*.12,.51,Math.cos(a)*.12],.015,.026,d)}cyl(.14,.14,.02,0,.2,0,d,{seg:24})};
B_.table_console=()=>{table(1.3,.3,.8,0x2f2f33,0xcfd2d6,{apron:true,leg:.025,metal:true});rb(1.06,.022,.18,.008,0,.18,0,wd(0x55483c));};
B_.table_desk_L=()=>{const c=0xe0d6c2,l=me(0x3a3f48);rb(1.6,.055,.7,.018,0,.695,0,wd(c));rb(.7,.055,.82,.018,-.45,.695,.74,wd(c));
 for(const[x,z]of[[-.75,-.3],[.75,-.3],[.75,.3],[-.75,1.1],[-.15,1.1]])cyl(.028,.028,.7,x,0,z,l);rod([-.75,.66,-.3],[.75,.66,-.3],.016,.016,l);rod([-.75,.66,-.3],[-.75,.66,1.1],.016,.016,l);rb(.38,.5,.5,.012,.5,.2,-.02,gl(0x3a3f48));for(let i=0;i<3;i++)handleH(.5,.3+i*.15,.232,.13)};
B_.table_gaming=()=>{const m=me(0x1a1a1f);rb(1.5,.055,.75,.022,0,.695,0,pl_(0x23262e));for(const a of[-.62,.62]){rod([a,0,.3],[a*.9,.7,-.18],.035,.035,m);rod([a,0,-.3],[a*.9,.7,.18],.035,.035,m);rb(.09,.035,.7,.015,a,0,0,m)}
 rod([-.6,.3,0],[.6,.3,0],.022,.022,m);rb(1.46,.016,.016,.006,0,.71,.372,glo(0x35e0c0));for(const a of[-.748,.748])rb(.014,.016,.7,.005,a,.71,0,glo(0xb050ff));rb(.95,.008,.42,.003,0,.75,.08,fb(0x2a2a32))};
B_.table_bar=()=>{const c=me(STEEL);lathe([[0,0],[.26,0],[.26,.015],[.08,.045],[.05,.08],[0,.08]],0,0,0,pl_(0x333333));cyl(.04,.045,1,0,.05,0,c);tor(.16,.014,0,.3,0,c,{rx:PI2});rod([-.16,.3,0],[.16,.3,0],.01,.01,c);cyl(.355,.35,.045,0,1.045,0,wd(0xb98a55),{seg:40});tor(.355,.012,0,1.068,0,c,{rx:PI2,seg:40})};
B_.table_drs=()=>{const c=0xe9e2d3,m=gl(c),g=me(GOLD);rb(1,.05,.45,.02,0,.7,0,gl(0xf6f1e6));tapered(.44,.17,0,.6,m,.028,.035);rb(.96,.12,.4,.015,0,.59,0,m);for(const x of[-.24,.24]){rb(.42,.09,.012,.004,x,.605,.203,gl(0xf6f1e6));knob(x,.65,.212,g)}
 disc(.3,0,1.14,-.19,mt('mirror',0xaee0ff),{sy:1.2});tor(.3,.025,0,1.14,-.19,g,{sy:1.2,seg:40});for(const a of[-.34,.34]){rod([a,.75,-.2],[a,1.14,-.2],.018,.018,m);knob(a,1.14,-.19,g)}
 for(const[x,h,col]of[[-.3,.11,0xe58fb0],[-.23,.07,0x9ad0d8],[.3,.09,0xf0c06a]]){cyl(.022,.028,h,x,.75,.05,gl(col));sph(.015,.015,.015,x,.765+h,.05,g)}};
B_.table_pic=()=>{const w=wd(0x8a5a30),d=wd(0x6b4a2f);for(let i=0;i<5;i++)rb(1.5,.045,.133,.012,0,.675,-.28+i*.14,w);for(const z of[-.5,.5])for(const k of[-.065,.065])rb(1.5,.045,.12,.012,0,.42,z+k,w);
 for(const x of[-.58,.58]){for(const a of[-1,1])rod([x,0,a*.56],[x,.68,a*.2],.035,.035,d);rb(.07,.05,1.1,.012,x,.37,0,d);rb(.07,.05,.64,.012,x,.63,0,d)}};
B_.table_nest=()=>{const w=wd(0xa77a4f),m=me(0x2f2f33);rb(.62,.04,.52,.016,0,.5,0,w);tapered(.27,.22,0,.5,m,.018);for(const a of[-.27,.27])rod([a,.12,-.22],[a,.12,.22],.009,.009,m);
 rb(.46,.035,.38,.014,.1,.3,.05,wd(0x8a5a30));corners(.2,.16,(x,z)=>rod([x+.1,0,z+.05],[x+.1,.3,z+.05],.012,.012,m))};
B_.table_fold=()=>{const m=me(0x888a90);rb(1.2,.04,.6,.018,0,.68,0,gl(0xd8d2c4));tor(.001,.001,0,.68,0,m);for(const x of[-.48,.48]){rod([x,0,-.25],[x,.68,.22],.02,.02,m);rod([x,0,.25],[x,.68,-.22],.02,.02,m);for(const z of[-.25,.25])sph(.028,.018,.028,x,.012,z,pl_(BLACK))}rod([-.48,.34,0],[.48,.34,0],.012,.012,m)};

// ---------- TEMPAT TIDUR ----------
function bedding(w,l,y,cover,{pil=2,z=0,sheet=0xf6f3ec,th=.2,fold=true}={}){rb(w,th,l,.075,0,y,z,fb(sheet),{puff:.012});const top=y+th;
 const cl=l*.62;rb(w+.035,.075,cl,.036,0,top-.035,z+l/2-cl/2+.012,fb(cover),{puff:.04});if(fold)rb(w+.045,.06,.2,.03,0,top+.008,z+l/2-cl+.05,fb(0xfbf8f2),{puff:.012});
 const pw=Math.min(.62,w/pil-.1);for(let i=0;i<pil;i++)pillow(pw,.12,.36,pil===1?0:(i?1:-1)*w*.23,top-.005,z-l/2+.3,fb(0xfffdf8),{ry:rr(-.05,.05)})}
function bedStd(w,l,frame,cover,hb,{tufted=false,pil=2}={}){const m=wd(frame);tapered(w/2-.08,l/2-.08,0,.11,m,.045);rb(w,.2,l,.035,0,.1,0,m);bedding(w-.08,l-.12,.28,cover,{pil,z:.035});
 if(tufted){const hm=fb(shade(frame,1.3));rb(w+.06,hb,.11,.05,0,.08,-l/2,hm,{puff:0});const n=Math.round(w/.28);for(let r=0;r<2;r++)for(let i=1;i<n;i++)sph(.022,.022,.015,-w/2+i*w/n,hb-.28+r*.18,-l/2+.058,fb(shade(frame,.8)),{seg:8,hs:6})}
 else{for(const a of[-1,1]){rb(.09,hb+.05,.11,.025,a*(w/2-.03),0,-l/2,m);sph(.055,.055,.055,a*(w/2-.03),hb+.08,-l/2,m)}rb(w-.08,.1,.075,.035,0,hb-.1,-l/2,m);for(let i=0;i<Math.round(w/.17);i++){const n=Math.round(w/.17);rb(.09,hb-.45,.035,.012,-w/2+w*(i+.5)/n*.94+w*.03,.3,-l/2,m)}}
 rb(w,.3,.06,.025,0,.1,l/2-.02,m)}
B_.bed=()=>bedStd(1.6,2.1,0x6b4a2f,0x5b78b8,.95);
B_.bed_single=()=>bedStd(1,2,0x6b4a2f,0x5f9a8a,.85,{pil:1});
B_.bed_double=()=>bedStd(1.6,2.1,0x5a4030,0x8fa7bd,1,{tufted:true});
B_.bed_king=()=>{bedStd(2,2.2,0x3a2a1f,0xf2efe8,1.2,{tufted:true});rb(2,.035,.55,.015,0,.555,.6,fb(0x6e2c2c),{puff:.008});pillow(.4,.12,.22,-.25,.52,-.42,fb(0x6e2c2c));pillow(.4,.12,.22,.25,.52,-.42,fb(0xc9a04a))};
B_.bed_bunk=()=>{const m=wd(0x7a5a30),p=wd(0x5a4030);for(const x of[-.48,.48])for(const z of[-.98,.98]){rb(.075,1.9,.075,.02,x,0,z,p);sph(.042,.03,.042,x,1.91,z,p)}
 for(const[y,c]of[[.05,0x5b78b8],[1.3,0xc25b5b]]){rb(.95,.14,1.95,.02,0,y,0,m);bedding(.86,1.85,y+.12,c,{pil:1,th:.15})}
 for(const x of[-.48,.48])rb(.035,.09,1.9,.012,x,1.72,x>0?-.3:0,m,x>0?{}:{});for(const z of[-.99,.99])for(const y of[.55,1.72])rb(.95,.09,.035,.012,0,y,z,m);
 for(const z of[.45,.8])rod([.53,0,z],[.5,1.75,z],.022,.022,p);for(let i=1;i<6;i++)rod([.528-i*.005,i*.27,.45],[.528-i*.005,i*.27,.8],.018,.018,m)};
B_.bed_plat=()=>{rb(1.55,.07,1.85,.01,0,0,0,pl_(BLACK));rb(1.85,.12,2.15,.02,0,.06,0,wd(0x3d3a3a));bedding(1.66,1.96,.18,0xe9e2d3,{sheet:0xfaf7f0,th:.2,z:.02});rb(1.7,.03,.45,.012,0,.45,.62,fb(0xb0705a),{puff:.006});rb(1.85,.55,.07,.025,0,.06,-1.07,wd(0x3d3a3a))};
B_.bed_sofa2=()=>{const m=wd(0x8a5a30);tapered(.5,.95,0,.14,m,.04);rb(1.1,.18,2,.025,0,.12,0,m);bedding(1,1.9,.28,0xd9c9a3,{pil:1,th:.17,fold:false});
 for(const z of[-1,1]){for(const x of[-.53,.53])rb(.06,.82,.06,.02,x,0,z,m);tube([[-.53,.74,z],[0,.84,z],[.53,.74,z]],.028,m);for(let i=1;i<6;i++)rod([-.53+i*.177,.3,z],[-.53+i*.177,.79,z],.012,.012,m)}
 rb(.05,.09,1.95,.02,-.55,.68,0,m);for(let i=1;i<12;i++)rod([-.55,.3,-1+i*.167],[-.55,.69,-1+i*.167],.012,.012,m);pillow(.16,.3,.6,-.44,.45,-.1,fb(0x6b8f8a));pillow(.16,.28,.5,-.44,.45,.5,fb(0xb0705a))};
B_.bed_canopy=()=>{bedStd(1.7,2.1,0xe9e2d3,0xf4e8ea,.85);const m=wd(0xe9e2d3);for(const x of[-.83,.83]){for(const z of[-1.03,1.03]){cyl(.025,.035,2.1,x,0,z,m);sph(.045,.05,.045,x,2.12,z,m)}rod([x,2.07,-1.03],[x,2.07,1.03],.02,.02,m)}for(const z of[-1.03,1.03])rod([-.83,2.07,z],[.83,2.07,z],.02,.02,m);
 surf((u,v)=>[(u-.5)*1.66,2.09-Math.sin(u*Math.PI)*Math.sin(v*Math.PI)*.09,(v-.5)*2.06],10,10,mt('glass',0xfff6e8));
 for(const x of[-.83,.83])for(const z of[-1.03,1.03])surf((u,v)=>{const p=.35+.65*Math.abs(v-.42)/.58;return[x-Math.sign(x)*(u*.34*p)+0,.25+v*1.8,z-Math.sign(z)*u*.06+Math.sin(u*TAU*3)*.028]},18,10,fb(0xf6efe0))};
B_.bed_baby=()=>{const m=wd(0xe9e2d3),c=0xf0e2c0;for(const x of[-.34,.34])for(const z of[-.6,.6]){rb(.055,.86,.055,.022,x,0,z,m);sph(.038,.038,.038,x,.87,z,m)}
 rb(.68,.08,1.18,.02,0,.28,0,wd(c));bedding(.6,1.1,.34,0x9fc6e0,{pil:1,th:.1,fold:false});
 for(const x of[-.34,.34]){tube([[x,.8,-.6],[x,.8,0],[x,.8,.6]],.022,m);for(let i=1;i<11;i++)rod([x,.34,-.6+i*.109],[x,.8,-.6+i*.109],.01,.01,m)}for(const z of[-.6,.6]){rod([-.34,.8,z],[.34,.8,z],.022,.022,m);for(let i=1;i<6;i++)rod([-.34+i*.113,.34,z],[-.34+i*.113,.8,z],.01,.01,m)}
 sph(.06,.06,.055,.14,.52,.3,fb(0xc89a6a));sph(.04,.04,.04,.14,.605,.3,fb(0xc89a6a));for(const a of[-.03,.03])sph(.017,.017,.012,.14+a,.645,.3,fb(0xc89a6a))};
B_.hammock=()=>{const w=wd(0x6b4a2f),rope=pl_(0xd9cba8);for(const z of[-1.2,1.2]){rod([0,0,z],[0,1.6,z*.97],.055,.04,w);for(const x of[-.35,.35])rod([x,0,z],[0,.4,z],.03,.03,w);sph(.055,.055,.055,0,1.61,z*.97,w)}rod([0,.06,-1.2],[0,.06,1.2],.035,.035,w);
 const f=(u,v)=>{const t=v*2-1,s=u*2-1,wd_=.14+.24*(1-t*t);return[s*wd_,.68+.34*t*t+.12*s*s*(1-t*t),t*.82]};surf(f,12,24,fb(0xe0a526));
 for(const a of[-1,1]){for(let i=0;i<=6;i++)rod(f(i/6,a<0?0:1),[0,1.45,a*1.16],.005,.005,rope,5);tube(Array.from({length:13},(_,i)=>f(a<0?0:1,i/12)),.012,rope)}
 pillow(.34,.1,.24,0,.76,-.6,fb(0xfaf6ee),{rx:.3})};

// ---------- LEMARI ----------
function carcass(w,h,d,c,{feet=.09,top=true,y=0,kind=wd}={}){const m=kind(c);if(feet)corners(w/2-.07,d/2-.07,(x,z)=>cyl(.035,.022,feet,x,y,z,wd(DARK)));rb(w,h-feet-(top?.05:0),d,.015,0,y+feet,0,m);if(top)rb(w+.05,.05,d+.04,.018,0,y+h-.05,0,kind(shade(c,.9)));return m}
const door=(x,y,w,h,z,c,kind=wd)=>{rb(w,h,.022,.008,x,y,z,kind(c));const e=kind(shade(c,.84));rb(w-.14,h-.14,.008,.003,x,y+.07,z+.013,e);rb(w-.19,h-.19,.012,.004,x,y+.095,z+.014,kind(c))};
function wardrobe(w,h,d,c,n){carcass(w,h,d,c);const dw=(w-.06)/n;for(let i=0;i<n;i++){const x=-w/2+.03+dw*(i+.5);door(x,.13,dw-.014,h-.24,d/2+.006,c);handleV(x+(i<n/2?1:-1)*(dw/2-.06),h*.47,d/2+.022,.26)}}
B_.wardrobe=()=>wardrobe(1.3,2,.6,0x9b6b43,2);
B_.ward_2=()=>wardrobe(1.2,2,.55,0xb58a5a,2);
B_.ward_3=()=>wardrobe(1.9,2.1,.6,0xe2d8c6,3);
B_.ward_slide=()=>{carcass(2.2,2.2,.6,0xe9e2d3,{feet:.06});const f=me(0x8d929a);for(const[x,z]of[[-.53,.31],[.53,.325]]){rb(1.08,2.03,.012,.004,x,.1,z,mt('mirror',0x9fc0d4));for(const a of[-.53,.53])rb(.035,2.05,.025,.008,x+a,.09,z+.006,f);for(const y of[.09,2.11])rb(1.09,.035,.025,.008,x,y,z+.006,f);rb(.018,1.6,.005,.002,x-.28,.35,z+.009,glo(0xd8eef8),{rz:-.04})}};
B_.cab_glass=()=>{const c=0x4a3426,m=wd(c);corners(.45,.16,(x,z)=>cyl(.03,.02,.09,x,0,z,m));rb(1,.14,.4,.012,0,.09,0,m);rb(1.05,.06,.44,.02,0,1.74,0,m);rb(1,1.55,.025,.006,0,.2,-.185,wd(0x6b4a2f));for(const x of[-.485,.485])rb(.035,1.55,.39,.008,x,.2,0,m);
 for(const y of[.55,.95,1.35])rb(.94,.022,.34,.006,0,y,0,mt('glass',0xcfefff));for(const x of[-.235,.235]){rb(.45,1.5,.008,.002,x,.23,.19,mt('glass',0xbfe4ff));for(const a of[-.225,.225])rb(.028,1.52,.026,.008,x+a,.22,.195,m);for(const y of[.22,1.71])rb(.47,.032,.026,.008,x,y,.195,m);knob(x+(x<0?.18:-.18),.95,.215,me(GOLD))}
 vase(-.25,.57,0,.14,0x2f6f9a);vase(.22,.97,0,.11,0xe9e2d3);for(let i=0;i<3;i++)lathe([[0,0],[.07,.01],[.09,.025],[.08,.025],[0,.012]],.15+0,.23+i*.025,0,gl(WHITE));lathe([[0,0],[.04,0],[.01,.02],[.01,.07],[.05,.1],[.06,.17],[0,.11]],-.2,1.37,0,me(GOLD));books(.2,1.37,0,3)};
B_.cab_store=()=>{carcass(.9,1.4,.4,0xcfd2d6,{kind:gl});for(const y of[.13,.73]){for(const x of[-.215,.215]){rb(.42,.57,.022,.008,x,y,.208,gl(0xdfe2e6));handleV(x+(x<0?.15:-.15),y+.2,.219,.18,me(0x555555))}}};
B_.cab_shoe=()=>{carcass(.9,1,.35,0x8a5a30);for(const y of[.13,.54]){rb(.84,.38,.022,.008,0,y,.183,wd(0xa0703f));handleH(0,y+.31,.195,.22);for(let i=0;i<5;i++)rb(.5,.01,.006,.003,0,y+.06+i*.035,.196,pl_(0x5a3a1c))}};
B_.cab_tv=()=>{const c=0x3a3f48;tapered(.82,.16,0,.12,wd(0x9b6b43),.028,.02);rb(1.8,.37,.45,.02,0,.11,0,wd(c));rb(1.84,.035,.47,.014,0,.465,0,wd(0x9b6b43));for(const x of[-.6,.6]){rb(.56,.31,.018,.006,x,.14,.228,wd(0x4a505a));handleH(x,.3,.238,.18)}
 rb(.56,.28,.01,.003,0,.155,.222,pl_(BLACK));rb(.54,.018,.02,.005,0,.29,.228,wd(c));rb(.3,.05,.012,.004,0,.175,.228,pl_(0x555a62));sph(.008,.008,.008,.11,.2,.236,glo(0x35e0c0));books(0,.308,.228,2,.3,.02)};
function drawers(w,h,d,c,rows,cols,fc){carcass(w,h,d,c);const rh=(h-.2)/rows,cw=(w-.06)/cols;for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const x=-w/2+.03+cw*(i+.5),y=.115+rh*j;rb(cw-.022,rh-.022,.022,.008,x,y,d/2+.008,wd(fc));handleH(x,y+rh*.5,d/2+.02,Math.min(.2,cw*.4),me(GOLD))}}
B_.cab_dres=()=>{drawers(1.1,.95,.5,0xd8c7a4,3,2,0xc4a06c);vase(-.33,.95,0,.12,0xe58fb0);rb(.18,.22,.02,.006,.3,.95,-.05,wd(0x4a3426),{rx:-.15});rb(.14,.18,.008,.002,.3,.97,-.036,pl_(0xcfe8f5),{rx:-.15})};
B_.cab_night=()=>{drawers(.5,.5,.4,0x8a5a30,1,1,0xa0703f)};
B_.cab_kitchen=()=>{const c=0xe9e2d3;rb(1.4,.7,.35,.012,0,1.5,0,gl(c));for(const x of[-.35,.35]){door(x,1.52,.67,.66,.182,0xdfe2e6,gl);handleV(x+(x<0?.26:-.26),1.57,.198,.2)}rb(1.45,.045,.38,.014,0,2.19,0,wd(0x8a5a30))};
B_.cab_chest=()=>{const w=wd(0x6b4a2f),g=me(0xc9a04a);rb(1.1,.52,.55,.02,0,.03,0,w);corners(.5,.23,(x,z)=>sph(.045,.035,.045,x,.03,z,g));
 cyl(.275,.275,1.1,0,.55-.55,0,wd(0x8a5a30),{rz:PI2,seg:24,a0:0,al:Math.PI,sx:.55});for(const x of[-.55,.55])disc(.275,x,.55,0,wd(0x6b4a2f),{ry:PI2,sy:.55,seg:32});
 for(const x of[-.4,0,.4]){rb(.07,.52,.012,.004,x,.03,.279,g);tor(.277,.014,x,.55,0,g,{ry:PI2,arc:Math.PI,sy:.55})}rb(1.11,.035,.565,.008,0,.53,0,g);rb(.12,.14,.02,.012,0,.42,.292,g);disc(.016,0,.475,.304,pl_(BLACK))};

// ---------- RAK ----------
const BC=[0xc25b5b,0x3f8f4a,0x4b6a8a,0xe8a33d,0x7d5a9b,0x2f6f73,0xe9e2d3,0x8a4b32];
function bookRow(x0,x1,y,z,maxH,d=.2){let x=x0;while(x<x1-.05){const t=rr(.03,.065),h=maxH*rr(.68,1);if(rnd()<.07){x+=rr(.07,.14);continue}if(x+t>x1)break;const c=BC[(rnd()*8)|0],lean=rnd()<.07?-.2:0;rb(t-.004,h,d*rr(.82,1),.005,x+t/2+(lean?.02:0),y,z,pl_(c),{rz:lean});rb(t-.008,.012,d*.82+.004,.002,x+t/2,y+h*.78,z+.003,pl_(GOLD),{rz:lean});x+=t+(lean?.05:0)}}
function bookcase(w,h,d,c,n){const m=wd(c),gap=(h-.16)/n;for(const x of[-w/2+.022,w/2-.022])rb(.044,h,d,.012,x,0,0,m);rb(w-.06,h-.08,.018,.004,0,.04,-d/2+.012,wd(shade(c,.72)));rb(w+.04,.045,d+.02,.015,0,h-.045,0,m);rb(w-.06,.08,d-.04,.008,0,0,0,m);
 for(let i=0;i<n;i++){const y=.08+gap*i;rb(w-.06,.03,d-.03,.008,0,y,0,wd(0x9b6b43));const gapH=gap-.05,split=rr(-.25,.3)*w;
  if(i%3===1){bookRow(-w/2+.06,split,y+.03,.02,gapH*.92,d*.72);vase(split+.14,y+.03,0,Math.min(.14,gapH*.6),BC[(i*3)%8]);bookRow(split+.28,w/2-.05,y+.03,.02,gapH*.85,d*.72)}
  else if(i%3===2){bookRow(-w/2+.06,split,y+.03,.02,gapH*.9,d*.72);books(Math.min(w/2-.18,split+.17),y+.03,.02,3,.2,d*.7)}
  else bookRow(-w/2+.06,w/2-.06,y+.03,.02,gapH*.9,d*.72)}}
B_.shelf=()=>bookcase(1.2,1.8,.35,0x6b4a2f,4);
B_.shelf_wide=()=>bookcase(1.8,1.6,.35,0x6b4a2f,4);
B_.shelf_low=()=>{bookcase(1,.9,.3,0x8a5a30,2);vase(-.25,.9,0,.12,0x2f6f9a);books(.2,.9,0,2)};
B_.shelf_corner=()=>{const m=wd(0x6b4a2f),s=wd(0xa77a4f);for(const[x,z]of[[-.28,-.28],[.28,-.28],[-.28,.28]])rb(.045,1.9,.045,.014,x,0,z,m);
 for(const y of[.05,.3,.8,1.3,1.8]){cyl(.56,.56,.03,-.27,y,-.27,s,{a0:0,al:PI2,seg:20});rb(.56,.03,.03,.008,.01,y,-.27,m);rb(.03,.03,.56,.008,-.27,y,.01,m)}
 vase(-.08,.33,-.08,.2,0x2f6f9a);books(-.06,.83,-.1,4);vase(-.1,1.33,-.1,.13,0xe9e2d3);sph(.11,.1,.11,-.07,1.93,-.07,fb(0x3f8f4a));cyl(.07,.055,.09,-.07,1.83,-.07,gl(0xb86b3c))};
B_.shelf_wall=()=>{const w=wd(0xa77a4f),m=me(0x333333);for(const y of[1.1,1.4]){rb(1,.035,.22,.012,0,y,0,w);for(const x of[-.36,.36]){rb(.018,.12,.012,.004,x,y-.12,-.1,m);rod([x,y-.11,-.095],[x,y,.06],.007,.007,m)}}bookRow(-.45,-.05,1.435,0,.19,.15);vase(.25,1.435,0,.1,0x2f6f9a);sph(.07,.075,.07,-.3,1.245,0,fb(0x3f8f4a));cyl(.045,.035,.06,-.3,1.135,0,gl(WHITE));rb(.17,.13,.015,.005,.2,1.135,-.03,wd(DARK),{rx:-.12})};
const shoe=(x,y,z,c)=>{for(const a of[-.055,.055]){rb(.085,.025,.23,.012,x+a,y,z,pl_(WHITE));rb(.082,.055,.2,.027,x+a,y+.02,z-.005,lt(c),{puff:.012});rb(.075,.035,.07,.015,x+a,y+.055,z-.06,lt(c))}};
B_.shelf_shoe=()=>{const m=wd(0x6b4a2f),s=me(STEEL);for(const x of[-.39,.39]){rb(.035,.78,.3,.012,x,0,0,m)}for(const y of[.1,.4,.7])for(const z of[-.09,0,.09])rod([-.38,y+.02,z],[.38,y+.02,z],.014,.014,s);
 let i=0;for(const y of[.135,.435,.735])for(const x of[-.22,.18]){shoe(x+rr(-.03,.03),y,0,[0x2a2a2e,0xd4373a,0x2f7fd4,0x8a5a30,0xf0f0f0,0x3f8f4a][i++])}};
B_.shelf_deco=()=>{const w=gl(0xf0ece2);rb(1.2,1.2,.02,.004,0,0,-.14,gl(0xcfc7b4));for(const y of[0,.58,1.165])rb(1.2,.035,.3,.01,0,y,0,w);for(const x of[-.583,-.2,.2,.583])rb(.035,1.2,.3,.01,x,0,0,w);
 vase(-.4,.615,0,.19,0xd4373a);bookRow(-.18,.18,.615,0,.3,.18);sph(.11,.11,.11,.4,.74,0,fb(0x3f8f4a));cyl(.07,.055,.09,.4,.615,0,gl(0xb86b3c));rb(.28,.22,.24,.02,-.39,.035,0,mt('wick',0xc8a165));vase(0,.035,0,.24,0x2f7fd4);books(.39,.035,0,5,.24,.18);disc(.1,.4,.36,-.12,me(GOLD))};
B_.shelf_tier=()=>{const w=wd(0x6b4a2f),s=wd(0xa77a4f);for(const x of[-.33,.33])rod([x,0,.3],[x,1.6,-.13],.028,.028,w);for(const x of[-.33,.33])rod([x,0,-.14],[x,1.55,-.13],.022,.022,w);
 for(const[y,z]of[[.3,.2],[.7,.1],[1.1,0]]){rb(.7,.035,.3,.012,0,y,z-.02,s);rb(.64,.05,.018,.006,0,y+.035,z-.16,w)}vase(-.15,.335,.18,.17,0x2f6f9a);books(.15,.335,.18,3);bookRow(-.25,.05,.735,.08,.22,.16);sph(.09,.09,.09,.17,.86,.08,fb(0x3f8f4a));cyl(.06,.045,.07,.17,.735,.08,gl(WHITE));rb(.18,.15,.015,.005,0,1.135,-.05,wd(DARK),{rx:-.15})};
B_.shelf_mag=()=>{const m=me(0x888a90);for(const x of[-.24,.24]){tube([[x,0,.12],[x,.55,-.05],[x,.6,-.09],[x,0,-.11]],.012,m)}for(const[y,z,c]of[[.12,.07,0xd4373a],[.3,.015,0x2f7fd4]]){rod([-.24,y,z+.03],[.24,y,z+.03],.009,.009,m);rod([-.24,y+.11,z+.02],[.24,y+.11,z+.02],.009,.009,m);rb(.38,.25,.012,.003,0,y,z-.012,pl_(WHITE),{rx:-.25});rb(.36,.23,.008,.002,.015,y+.01,z,pl_(c),{rx:-.25});rb(.24,.035,.004,.001,.015,y+.18,z-.035,pl_(WHITE),{rx:-.25})}};
B_.shelf_kit=()=>{const w=wd(0xa77a4f),m=me(0x333333);for(const y of[1,1.3]){rb(.9,.035,.2,.012,0,y,0,w);for(const x of[-.34,.34])rod([x,y-.11,-.09],[x,y,.04],.007,.007,m);rod([-.45,y+.085,.09],[.45,y+.085,.09],.007,.007,m)}
 [0xc25b5b,0xe8a33d,0x3f8f4a,0x8a5a30,0xd9c9a3].forEach((c,i)=>{const x=-.32+i*.16;for(const y of[1.035,1.335]){if(y>1.1&&i%2)continue;cyl(.038,.038,.1,x,y,0,pl_(c));cyl(.043,.043,.115,x,y,0,mt('glass',0xdff6ff));cyl(.045,.045,.025,x,y+.115,0,wd(0x6b4a2f))}})};

// ---------- LAMPU ----------
const shadeC=(rt,rb_,h,x,y,z,c=0xffdf9e)=>{cyl(rt,rb_,h,x,y,z,glo(c),{open:true,seg:32});for(const[r,yy]of[[rt,y+h],[rb_,y]])tor(r,.008,x,yy,z,me(0xc9a04a),{rx:PI2,seg:32});sph(.045,.055,.045,x,y+h*.45,z,glo(0xfffbe8))};
const foot=(r,x=0,z=0,c=0x333333)=>lathe([[0,0],[r,0],[r,.018],[r*.75,.035],[r*.2,.05],[0,.05]],x,0,z,me(c));
B_.flamp=()=>{foot(.2);cyl(.018,.022,1.55,0,.03,0,me(STEEL));sph(.035,.035,.035,0,.8,0,me(STEEL));shadeC(.16,.235,.34,0,1.5,0);knob(0,1.86,0,me(GOLD))};
B_.tlamp=()=>{lathe([[0,0],[.085,0],[.085,.015],[.04,.035],[.075,.11],[.065,.18],[.022,.23],[.016,.3],[0,.3]],0,0,0,gl(0x5f9a8a));shadeC(.095,.15,.2,0,.3,0)};
B_.hlamp=()=>{cyl(.07,.07,.03,0,3.6,0,me(0x222222));cyl(.007,.007,.6,0,3.05,0,pl_(BLACK));lathe([[.03,3.07],[.09,3.04],[.22,2.98],[.33,2.86],[.355,2.83],[.33,2.83],[.3,2.86],[.2,2.95],[.04,3.02]],0,0,0,me(0x8a4b32),{seg:36});sph(.11,.085,.11,0,2.86,0,glo(0xffe7b0))};
B_.lamp_arc=()=>{foot(.22,0,0,0x222222);const c=me(STEEL);tube([[0,.04,0],[0,1.1,0],[.05,1.65,0],[.3,2.02,0],[.62,2.07,0],[.9,1.95,0]],.022,c);sph(.22,.19,.22,.9,1.78,0,me(0x3a3f48),{tl:PI2,seg:28});tor(.22,.01,.9,1.78,0,c,{rx:PI2});sph(.09,.07,.09,.9,1.79,0,glo(0xffdf9e));disc(.205,.9,1.79,0,glo(0xfff0c8),{rx:PI2})};
B_.lamp_tripod=()=>{const w=wd(0x6b4a2f);for(let i=0;i<3;i++){const a=i/3*TAU;rod([Math.sin(a)*.3,0,Math.cos(a)*.3],[Math.sin(a)*.02,1.42,Math.cos(a)*.02],.014,.026,w)}cyl(.04,.04,.08,0,1.36,0,me(GOLD));shadeC(.17,.21,.32,0,1.42,0,0xffe7b0)};
B_.lamp_desk=()=>{const m=me(0x2f6f9a);foot(.11,0,0,0x2f6f9a);rod([0,.04,0],[-.07,.24,0],.012,.012,m);rod([-.07,.24,0],[.15,.42,0],.012,.012,m);for(const p of[[0,.04],[-.07,.24],[.15,.42]])sph(.022,.022,.022,p[0],p[1],0,me(STEEL));
 lathe([[.02,.43],[.045,.42],[.085,.33],[.09,.3],[.078,.305],[.038,.405],[0,.415]],.19,0,0,m);sph(.045,.035,.045,.19,.335,0,glo(0xfff3c0))};
const crystal=(x,y,z,s)=>put(new THREE.OctahedronGeometry(1),mt('water',0xdff4ff),x,y,z,0,0,0,{sx:s,sy:s*1.9,sz:s});
B_.lamp_chand=()=>{const g=me(0xc9a04a);cyl(.09,.11,.04,0,3.66,0,g);rod([0,2.85,0],[0,3.66,0],.01,.01,g);lathe([[0,2.62],[.04,2.66],[.09,2.74],[.04,2.82],[.07,2.9],[.02,2.98],[0,2.98]],0,0,0,g);tor(.2,.012,0,3.02,0,g,{rx:PI2});
 for(let i=0;i<6;i++){const a=i/6*TAU,x=Math.sin(a)*.4,z=Math.cos(a)*.4;tube([[0,2.74,0],[x*.45,2.62,z*.45],[x*.85,2.66,z*.85],[x,2.76,z]],.014,g);cyl(.05,.035,.025,x,2.76,z,g);cyl(.016,.016,.09,x,2.785,z,gl(WHITE));sph(.022,.04,.022,x,2.905,z,glo(0xfff0c0));crystal(x,2.66,z,.027);for(let j=1;j<5;j++){const t=j/5;crystal(Math.sin(a)*(.2+.2*t),3.02-t*.26-Math.sin(t*Math.PI)*.1,Math.cos(a)*(.2+.2*t),.016)}}crystal(0,2.55,0,.05)};
B_.lamp_pend3=()=>{const m=me(0x222222),g=me(0xc9a04a);rb(1,.04,.14,.015,0,3.6,0,m);for(const[x,y]of[[-.4,2.975],[0,2.775],[.4,3.075]]){rod([x,y+.1,0],[x,3.62,0],.006,.006,m,6);cyl(.035,.05,.07,x,y+.09,0,g);sph(.125,.125,.125,x,y,0,glo(0xffe7b0),{seg:24,hs:16});tor(.127,.005,x,y,0,g,{rx:PI2+.25})}};
B_.lamp_ceil=()=>{cyl(.45,.45,.045,0,3.2,0,me(STEEL),{seg:48});sph(.41,.06,.41,0,3.2,0,glo(0xfff6dc),{t0:PI2,tl:PI2,seg:40});tor(.43,.018,0,3.2,0,me(0xc9a04a),{rx:PI2,seg:48})};
B_.lamp_wall=()=>{const m=me(0x333333);rb(.12,.18,.025,.01,0,1.76,-.09,m);rod([0,1.85,-.08],[0,1.85,.06],.016,.016,m);lathe([[0,.09],[.045,.075],[.075,-.04],[.062,-.04],[.035,.055],[0,.065]],0,1.85,.09,me(0xc9a04a),{rx:-.5});sph(.04,.04,.04,0,1.81,.11,glo(0xffe7b0))};
B_.lamp_lava=()=>{lathe([[0,0],[.11,0],[.105,.02],[.07,.045],[0,.045]],0,0,0,wd(0x8a5a30));sph(.095,.095,.095,0,.13,0,glo(0xb878c7),{seg:28,hs:18})};
B_.lamp_neon=()=>{rb(1.2,.045,.045,.022,0,1.8,0,glo(0x35e0c0));rb(.045,.5,.045,.022,.575,1.3,0,glo(0x35e0c0));tube([[-.45,1.55,0],[-.3,1.7,0],[-.15,1.45,0],[.0,1.68,0],[.15,1.45,0],[.3,1.62,0],[.45,1.5,0]],.018,glo(0xff5fb0));for(const x of[-.55,0,.55])rb(.06,.07,.02,.005,x,1.79,-.03,pl_(WHITE))};
B_.lamp_lantern=()=>{const m=me(0x222222);rb(.3,.04,.3,.012,0,0,0,m);corners(.12,.12,(x,z)=>rod([x,.04,z],[x,.44,z],.011,.011,m));rb(.22,.38,.22,.012,0,.05,0,mt('glass',0xffe9b0));cyl(.05,.05,.17,0,.04,0,gl(0xf0e2c0));sph(.028,.055,.028,0,.27,0,glo(0xffb347));sph(.05,.08,.05,0,.27,0,mt('glass',0xffd98a));
 rb(.32,.03,.32,.01,0,.44,0,m);cyl(.02,.2,.09,0,.47,0,m,{seg:4,ry:Math.PI/4});tor(.05,.008,0,.6,0,m)};

// ---------- ELEKTRONIK ----------
const panelTV=(w,h,y,z,n,tv)=>{rb(w,h,.038,.012,0,y,z,gl(0x101418));plane(w-.035,h-.04,0,y+h/2+.004,z+.021,screenM(n),{tv});sph(.005,.005,.003,0,y+.01,z+.02,glo(0xff4040))};
const controller=(x,y,z,c,ry=0)=>{rb(.12,.035,.065,.017,x,y,z,gl(c),{ry});for(const a of[-1,1]){rb(.038,.034,.08,.017,x+a*.055*Math.cos(ry),y,z+.025-a*.055*Math.sin(ry),gl(c),{ry:ry+a*.25});cyl(.011,.011,.014,x+a*.026,y+.033,z+.008,pl_(BLACK))}sph(.007,.004,.007,x+.042,y+.037,z-.012,glo(0x2f8cff))};
B_.tv=()=>{const c=0x4a3426;tapered(.82,.17,0,.1,me(0x222222),.022,.03);rb(1.8,.35,.45,.02,0,.1,0,wd(c));for(const x of[-.6,0,.6]){rb(.57,.29,.014,.005,x,.13,.228,wd(0x6b4a2f));handleH(x,.31,.236,.16)}
 rb(.5,.022,.22,.008,0,.45,-.02,me(0x222222));rod([0,.46,-.06],[0,.62,-.05],.035,.03,me(0x222222));panelTV(1.5,.85,.56,0,0,true);rb(.8,.07,.09,.033,0,.472,.11,pl_(0x23262e));vase(-.76,.45,0,.11,0x2f6f9a);books(.75,.45,0,3)};
B_.ps=()=>{const b=gl(0x2b2e36);rb(.17,.025,.24,.01,-.12,0,0,pl_(BLACK));rb(.11,.37,.27,.035,-.12,.025,0,b);rb(.114,.012,.274,.005,-.12,.31,0,me(STEEL));rb(.012,.16,.004,.002,-.12,.09,.137,pl_(0x0b0b0d));sph(.009,.009,.005,-.12,.35,.137,glo(0x2f8cff));for(let i=0;i<5;i++)rb(.07,.004,.16,.001,-.12,.394,-.04+i*.0001,pl_(0x0b0b0d));controller(.14,0,.07,0x3a3f4a,.15)};
B_.laptop=()=>{const a=me(0xaab0b6);rb(.45,.022,.32,.008,0,0,0,a);for(let r=0;r<5;r++)for(let i=0;i<12;i++)rb(.025,.006,.022,.002,-.165+i*.03,.021,-.09+r*.03,pl_(0x23262e));rb(.12,.003,.07,.001,0,.022,.1,me(0x8d949b));
 rb(.45,.3,.014,.006,0,.014,-.19,a,{rx:-.2});plane(.42,.268,0,.168,-.1815,screenM(1),{rx:-.2});rod([-.17,.018,-.158],[.17,.018,-.158],.008,.008,a)};
function monitorAt(x,y,z,w,h,n){rb(.22,.015,.15,.006,x,y,z+.02,me(0x333333));rod([x,y+.01,z],[x,y+.16,z-.01],.022,.018,me(0x333333));rb(w,h,.028,.01,x,y+.11,z,gl(0x101418));plane(w-.025,h-.03,x,y+.11+h/2+.003,z+.016,screenM(n))}
const keyboard=(x,y,z,w=.45)=>{rb(w,.018,.16,.007,x,y,z,pl_(0x222228));for(let r=0;r<5;r++)for(let i=0;i<14;i++)rb(w/17,.008,.022,.002,x-w*.43+i*w*.066,y+.016,z-.055+r*.028,pl_(0x55565f))};
const mouse=(x,y,z)=>{sph(.032,.022,.05,x,y+.012,z,gl(0x222228));rb(.004,.006,.025,.002,x,y+.03,z-.02,glo(0x35e0c0))};
B_.pc=()=>{rb(.22,.48,.45,.018,.45,0,-.05,gl(BLACK));rb(.19,.42,.006,.002,.45,.035,.178,pl_(0x2a2c33));for(let i=0;i<3;i++){tor(.052,.008,.45,.11+i*.125,.183,glo(0x35e0c0));for(let j=0;j<5;j++)rb(.045,.014,.003,.001,.45+Math.sin(j/5*TAU)*.022,.103+i*.125+Math.cos(j/5*TAU)*.022,.182,pl_(0x555a62),{rz:-j/5*TAU})}
 monitorAt(-.1,0,-.1,.65,.4,2);keyboard(-.13,0,.16);mouse(.2,0,.16)};
B_.fridge=()=>{const m=gl(0xdfe4e8),h=me(0x8d949b);rb(.85,1.81,.7,.04,0,.04,-.025,m);corners(.37,.29,(x,z)=>cyl(.025,.025,.04,x,0,z,pl_(BLACK)));rb(.84,.62,.05,.024,0,1.22,.345,m);rb(.84,1.13,.05,.024,0,.06,.345,m);handleV(.3,1.3,.37,.42,h);handleV(.3,.64,.37,.48,h);
 rb(.2,.3,.008,.003,-.14,1.38,.369,pl_(0x2a2e34));rb(.15,.07,.004,.001,-.14,1.58,.374,glo(0x6fc3ff));rod([-.14,1.52,.375],[-.14,1.47,.385],.012,.012,h);for(const[x,y,c]of[[.0,.85,0xd4373a],[-.2,.95,0xe8a33d],[-.08,.7,0x3f8f4a]])rb(.07,.07,.012,.004,x,y,.374,pl_(c),{rz:rr(-.2,.2)})};
B_.washer=()=>{const m=gl(WHITE),s=me(STEEL);rb(.65,.87,.65,.035,0,.03,0,m);corners(.27,.27,(x,z)=>cyl(.025,.03,.03,x,0,z,pl_(BLACK)));disc(.21,0,.4,.327,pl_(0x2a3038));for(let i=0;i<9;i++)sph(.06,.045,.012,rr(-.09,.09),rr(.3,.4),.329,fb([0x2f7fd4,0xe58fb0,0xf4f4f4][i%3]),{seg:8,hs:6});
 sph(.18,.18,.045,0,.4,.325,mt('glass',0x8fd0ff));tor(.215,.035,0,.4,.33,s);rb(.025,.11,.035,.01,.2,.35,.355,s);rb(.64,.14,.012,.004,0,.73,.325,gl(0xdfe4e8));cyl(.043,.043,.035,.16,.8-.0,.325,s,{rx:PI2});rb(.13,.055,.006,.002,-.02,.775,.333,glo(0x6fc3ff));rb(.17,.075,.008,.003,-.22,.763,.332,gl(WHITE))};
B_.micro=()=>{rb(.5,.29,.35,.02,0,.01,0,gl(0x333338));corners(.21,.13,(x,z)=>cyl(.018,.018,.012,x,0,z,pl_(BLACK)));rb(.34,.23,.012,.005,-.065,.04,.175,gl(0x101418));rb(.27,.17,.004,.002,-.075,.07,.182,mt('glass',0x88aabb));handleV(.085,.06,.178,.19);rb(.075,.04,.006,.002,.18,.23,.177,glo(0x35e0c0));for(let r=0;r<3;r++)for(let i=0;i<3;i++)rb(.02,.02,.008,.003,.155+i*.026,.09+r*.032,.177,pl_(0x8d949b))};
B_.oven=()=>{const s=me(0xbfc5cb);rb(.65,.84,.6,.02,0,.05,0,s);corners(.27,.25,(x,z)=>cyl(.02,.025,.05,x,0,z,pl_(BLACK)));rb(.55,.45,.015,.008,0,.17,.3,gl(0x101418));rb(.42,.29,.004,.002,0,.23,.31,mt('glass',0x6688aa));handleH(0,.66,.31,.48);for(let i=0;i<4;i++){cyl(.028,.028,.03,-.21+i*.14,.77,.3,gl(BLACK),{rx:PI2});rb(.004,.025,.003,.001,-.21+i*.14,.782,.332,pl_(WHITE))}
 rb(.63,.012,.58,.004,0,.887,0,gl(BLACK));for(const x of[-.16,.16])for(const z of[-.13,.14]){tor(.085,.012,x,.905,z,me(0x333333),{rx:PI2});cyl(.035,.035,.012,x,.897,z,pl_(0x55565f))}};
B_.fan=()=>{const w=gl(0xcfd2d6);foot(.2,0,0,0x55565f);cyl(.018,.022,1.2,0,.03,0,me(0x888a90));cyl(.028,.028,.14,0,.55,0,w);for(let i=0;i<3;i++)knob(-.03+i*.03,.08,.14,pl_(0x55565f),.014);
 sph(.08,.08,.09,0,1.32,-.03,w);for(const z of[.02,.1])tor(.22,.007,0,1.32,z,me(STEEL));tor(.22,.012,0,1.32,.06,w);for(let i=0;i<20;i++){const a=i/20*TAU;rod([0,1.32,.115],[Math.sin(a)*.22,1.32+Math.cos(a)*.22,.1],.003,.003,me(STEEL),4);rod([Math.sin(a)*.22,1.32+Math.cos(a)*.22,.1],[Math.sin(a)*.22,1.32+Math.cos(a)*.22,.02],.003,.003,me(STEEL),4)}
 for(let i=0;i<3;i++){const a=i/3*TAU;sph(.075,.11,.012,Math.sin(a)*.1,1.32+Math.cos(a)*.1,.055,mt('water',0x6fb8e8),{rz:-a-.35,ry:.25})}sph(.045,.045,.03,0,1.32,.11,w)};
B_.heater=()=>{rb(.5,.55,.2,.06,0,.05,0,gl(0xd8d2c4));for(const a of[-.18,.18])rb(.07,.05,.24,.02,a,0,0,pl_(BLACK));rb(.4,.32,.012,.005,0,.18,.098,pl_(0x2a2220));for(let i=0;i<4;i++)rod([-.18,.23+i*.07,.108],[.18,.23+i*.07,.108],.009,.009,glo(0xff6a3d));for(let i=0;i<13;i++)rod([-.18+i*.03,.19,.122],[-.18+i*.03,.49,.122],.0035,.0035,me(STEEL),5);knob(.14,.55,.1,pl_(BLACK))};
B_.ac=()=>{rb(1,.3,.22,.075,0,2.4,0,gl(WHITE));rb(.88,.035,.02,.008,0,2.43,.108,pl_(0x3a3f48));rb(.9,.02,.05,.008,0,2.462,.115,gl(0xdfe4e8),{rx:.5});rb(.96,.008,.006,.002,0,2.58,.11,me(STEEL));rb(.08,.035,.004,.001,.34,2.53,.111,glo(0x6fc3ff))};
B_.speaker=()=>{rb(.18,.28,.15,.055,0,0,0,fb(0x2a2c33));for(const[y,r]of[[.09,.058],[.2,.032]]){disc(r,0,y,.076,pl_(0x121316));tor(r,.007,0,y,.077,me(0x555a62));sph(r*.4,r*.4,.012,0,y,.077,me(0x777d85))}sph(.006,.006,.004,.05,.25,.077,glo(0x35e0c0));rb(.1,.012,.05,.005,0,.275,0,pl_(BLACK))};
B_.speaker_tw=()=>{rb(.3,1.06,.3,.035,0,.04,0,wd(0x3a3230));rb(.33,.035,.33,.012,0,0,0,pl_(BLACK));for(const[y,r]of[[.28,.105],[.55,.105],[.79,.075],[.97,.035]]){disc(r,0,y,.153,pl_(0x121316));tor(r,.012,0,y,.154,me(0x8d949b));lathe([[0,.002],[r*.3,.022],[r*.8,.004]],0,y,.153,gl(0x2a2c33),{rx:PI2});sph(r*.25,r*.25,r*.2,0,y,.168,me(0x777d85))}};
B_.tv_wall=()=>{panelTV(1.5,.85,1.1,0,0);rb(.4,.3,.03,.008,0,1.4,-.03,pl_(BLACK))};
B_.monitor=()=>monitorAt(0,0,0,.7,.4,1);
B_.tv_crt=()=>{const w=wd(0x6b4a2f);tapered(.27,.24,0,.07,pl_(BLACK),.03);rb(.7,.52,.55,.09,0,.06,.02,w);rb(.52,.42,.02,.05,-.07,.11,.29,pl_(0x2a2420));plane(.44,.34,-.07,.32,.302,screenM(0));sph(.25,.2,.035,-.07,.32,.285,mt('glass',0xbfe4ff));
 rb(.12,.42,.012,.006,.26,.11,.293,me(0xbfc5cb));for(const y of[.45,.36]){cyl(.033,.033,.035,.26,y,.295,gl(BLACK),{rx:PI2});rb(.005,.03,.003,.001,.26,y+.01,.333,pl_(WHITE))}for(let i=0;i<6;i++)rb(.08,.008,.004,.002,.26,.14+i*.022,.301,pl_(BLACK));for(const a of[-1,1]){rod([0,.58,-.05],[a*.25,.84,-.1],.006,.006,me(STEEL));sph(.015,.015,.015,a*.25,.845,-.1,me(STEEL))}sph(.05,.03,.05,0,.585,-.05,pl_(BLACK))};
B_.console2=()=>{rb(.5,.38,.4,.05,0,.02,-.03,gl(0x3a3d47));plane(.38,.27,-.02,.22,.173,screenM(1));rb(.44,.33,.012,.02,0,.05,.162,pl_(0x121316));tapered(.2,.16,0,.03,pl_(BLACK),.022);rb(.22,.055,.13,.012,.1,.4,0,gl(0x9aa0a6));rb(.09,.04,.035,.006,.1,.45,-.01,pl_(0x55565f));for(const a of[0,.035])cyl(.009,.009,.012,.15+a,.455,.035,pl_(0xd4373a));controller(-.18,0,.2,0x9aa0a6,.3)};
B_.aquar=()=>{const c=0x3a3f48;rb(1,.66,.4,.02,0,.02,0,wd(c));for(const x of[-.245,.245]){rb(.46,.56,.015,.005,x,.08,.203,wd(0x4a505a));handleV(x+(x<0?.17:-.17),.34,.21,.14)}rb(1,.03,.4,.008,0,.68,0,pl_(BLACK));rb(.95,.55,.35,.012,0,.71,0,mt('glass',0xbfeaff));rb(.93,.45,.33,.004,0,.73,0,mt('glass',0x3aa8e0));
 rb(.93,.05,.33,.02,0,.71,0,mt('wick',0xd8c29a));for(let i=0;i<18;i++)sph(rr(.012,.028),rr(.01,.02),rr(.012,.028),rr(-.43,.43),.76,rr(-.13,.13),pl_([0x8d949b,0xc8a165,0x6b4a2f][i%3]),{seg:8,hs:6});
 for(const x of[-.36,-.28,.3,.38])tube([[x,.74,-.08],[x+rr(-.04,.04),.9,-.08],[x+rr(-.05,.05),1.05+rr(-.06,.06),-.06]],.009,pl_(0x3f8f4a),{rs:5});
 for(const[x,y,z,c_,d]of[[-.15,.96,.03,0xff8a3d,1],[.14,1.06,-.02,0xffd23d,-1],[.05,.87,.07,0xe0453a,1]]){sph(.052,.033,.018,x,y,z,gl(c_));cyl(0,.032,.04,x-d*.055,y-.02,z,gl(c_),{rz:-d*PI2,sz:.3});sph(.006,.006,.006,x+d*.032,y+.008,z+.016,pl_(BLACK))}rb(.98,.04,.38,.012,0,1.26,0,pl_(BLACK))};

// ---------- DAPUR & KAMAR MANDI ----------
const faucet=(x,y,z,h=.22)=>{const c=me(STEEL);cyl(.032,.036,.035,x,y,z,c);tube([[x,y,z],[x,y+h*.85,z],[x,y+h,z+.045],[x,y+h*.92,z+.12],[x,y+h*.75,z+.13]],.017,c);rod([x+.02,y+.06,z],[x+.09,y+.09,z],.01,.01,c)};
B_.counter=()=>{const c=0xe9e2d3;rb(2.36,.08,.6,.006,0,0,-.04,pl_(0x3a3430));rb(2.4,.77,.68,.012,0,.08,-.01,gl(c));for(let i=0;i<4;i++){const x=-.9+i*.6;rb(.57,.17,.02,.008,x,.66,.338,gl(0xf4efe2));handleH(x,.745,.35,.17);door(x,.11,.57,.53,.338,0xf4efe2,gl);handleV(x+(i%2?-.2:.2),.43,.352,.16)}
 rb(2.45,.07,.75,.022,0,.85,0,mt('marble',0x8a7a6c));rb(2.4,.38,.02,.005,0,.92,-.36,mt('marble',0xdcd6ca));
 rb(.62,.012,.46,.004,-.6,.92,0,gl(BLACK));for(const[x,z,r]of[[-.75,-.09,.075],[-.45,-.09,.06],[-.75,.12,.06],[-.45,.12,.075]])tor(r,.006,x,.934,z,me(0x8d949b),{rx:PI2});
 rb(.5,.014,.36,.01,.6,.918,.03,me(STEEL));rb(.42,.004,.28,.002,.6,.931,.03,me(0x6b727a));faucet(.6,.92,-.22,.25);
 lathe([[0,0],[.1,0],[.12,.11],[.13,.11],[.1,.125],[0,.135]],-.45,.935,-.09,me(0xc25b5b));sph(.022,.022,.022,-.45,1.085,-.09,pl_(BLACK));rod([-.34,1.02,-.09],[-.21,1.03,-.09],.014,.014,pl_(BLACK));
 rb(.24,.025,.34,.008,1.05,.92,0,wd(0xa77a4f));sph(.04,.038,.04,1.02,.98,.06,gl(0xd4373a));sph(.038,.036,.038,1.08,.978,-.03,gl(0xe8a33d))};
B_.bath=()=>{const m=gl(WHITE),s={seg:48,sx:1.2,sz:.55};lathe([[0,.08],[.82,.09],[.9,.16],[.96,.42],[.99,.58],[1,.6],[.97,.625],[.92,.6],[.87,.42],[.8,.24],[.7,.19],[0,.18]],0,0,0,m,s);
 disc(.9,0,.48,0,mt('water',0x7fd0ee),{rx:-PI2,sx:1.2,sy:.55,seg:48});for(const[x,z]of[[-.75,-.28],[.75,-.28],[-.75,.28],[.75,.28]]){sph(.075,.06,.075,x,.09,z,me(GOLD));cyl(.05,.035,.08,x,0,z,me(GOLD))}
 for(let i=0;i<26;i++){const r=rr(.025,.065);sph(r,r*.75,r,rr(-.9,-.35),.49,rr(-.22,.22),pl_(0xffffff),{seg:10,hs:6})}const g=me(GOLD);cyl(.025,.03,.16,1.02,.6,-.12,g);tube([[1.02,.74,-.12],[.98,.82,-.1],[.86,.82,-.06],[.82,.76,-.04]],.02,g);for(const z of[-.2,.0]){cyl(.018,.018,.08,1.04,.6,z,g);sph(.03,.02,.03,1.04,.69,z,g)}};
B_.toilet=()=>{const m=gl(WHITE);lathe([[0,0],[.14,0],[.13,.06],[.11,.15],[.14,.24],[.2,.32],[.21,.38],[.17,.39],[.13,.3],[0,.27]],0,0,.07,m,{sz:1.3,seg:32});
 tor(.17,.035,0,.4,.07,gl(0xf0efea),{rx:PI2,sy:1.3});disc(.12,0,.305,.07,mt('water',0x9ad8ee),{rx:-PI2,sy:1.3});rb(.34,.3,.16,.05,0,.08,-.21,m);rb(.53,.4,.18,.05,0,.43,-.29,m);rb(.56,.055,.21,.025,0,.82,-.29,m);cyl(.035,.035,.015,0,.875,-.29,me(STEEL));
 rb(.36,.38,.03,.015,0,.42,-.18,gl(0xf0efea),{rx:-.08})};
B_.sink=()=>{const m=gl(WHITE);lathe([[0,0],[.15,0],[.13,.05],[.08,.2],[.075,.55],[.13,.74],[0,.74]],0,0,-.03,m);lathe([[0,.72],[.6,.73],[.88,.8],[1,.89],[.98,.915],[.9,.9],[.75,.83],[.5,.79],[0,.775]],0,0,0,m,{sx:.28,sz:.23,seg:36});
 disc(.03,0,.779,0,me(STEEL),{rx:-PI2});faucet(0,.89,-.18,.17);};
B_.shower=()=>{const c=me(0xaab0b6),g=mt('glass',0xbfe4ff);rb(1,.11,1,.035,0,0,0,gl(0xe9e6df));disc(.045,0,.112,0,me(0x8d949b),{rx:-PI2});for(let i=1;i<10;i++)rb(.86,.002,.008,.001,0,.11,-.45+i*.09,pl_(0xc9c5bc));
 rb(.012,1.98,.98,.002,-.492,.11,0,g);rb(.98,1.98,.012,.002,0,.11,.492,g);for(const[x,z]of[[-.49,-.49],[-.49,.49],[.49,.49]])cyl(.016,.016,2,x,.1,z,c);rod([-.49,2.1,-.49],[-.49,2.1,.49],.016,.016,c);rod([-.49,2.1,.49],[.49,2.1,.49],.016,.016,c);handleV(.12,.9,.5,.4,c);
 rod([.3,.9,-.46],[.3,2,-.46],.016,.016,c);tube([[.3,2,-.46],[.3,2.06,-.38],[.3,2.04,-.24]],.016,c);cyl(.11,.04,.045,.3,1.99,-.22,c,{seg:28});for(const x of[.22,.38])knob(x,1.1,-.46,c,.035);rb(.24,.02,.1,.008,.3,1.35,-.42,gl(WHITE));cyl(.03,.03,.16,.25,1.37,-.42,gl(0x2f9a9a));cyl(.028,.028,.13,.34,1.37,-.42,gl(0xe58fb0))};

// ---------- SANTAI & TANAMAN ----------
B_.lounger=()=>{const w=wd(0x6b4a2f),c=fb(0xe9e2d3);for(const x of[-.37,.37]){rb(.06,.08,1.8,.025,x,.19,0,w);rod([x,0,.75],[x,.22,.72],.03,.035,w);rod([x,0,-.55],[x,.22,-.52],.03,.035,w);cyl(.075,.075,.035,x+(x<0?-.02:.02),.0575,-.72,pl_(BLACK),{rz:PI2});tube([[x*1.06,.25,-.3],[x*1.1,.46,-.28],[x*1.1,.47,.1],[x*1.06,.25,.14]],.022,w)}
 for(let i=0;i<13;i++)rb(.74,.025,.07,.008,0,.23,-.78+i*.13,w);rb(.7,.1,1.22,.048,0,.255,.28,c,{puff:.015});rb(.7,.1,.66,.048,0,.45,-.58,c,{rx:.62,puff:.015});rod([-.3,.24,-.5],[-.3,.52,-.68],.018,.018,w);rod([.3,.24,-.5],[.3,.52,-.68],.018,.018,w);
 cyl(.085,.085,.6,0,.72-.3,-.83,fb(0x3f8f9a),{rz:PI2});for(const x of[-.18,.18])rb(.05,.175,.175,.04,x,.633,-.83,fb(0xf4f1ea))};
const pot=(r,h,c=0xb86b3c,y=0,x=0,z=0)=>{lathe([[0,0],[r*.68,0],[r*.95,h*.86],[r*1.07,h*.88],[r*1.07,h],[r*.9,h],[r*.86,h*.9],[0,h*.9]],x,y,z,gl(c));disc(r*.88,x,y+h*.91,z,pl_(0x3a2a1a),{rx:-PI2})};
// daun: bentuk lancip melengkung
const leaf=(x,y,z,len,wid,yaw_,pitch,c,droop=.35)=>surf((u,v)=>{const s=(u-.5)*2,w=Math.sin(Math.min(1,v*.93+.02)*Math.PI)**.7*wid/2*s,l=v*len,up=Math.sin(pitch)*l-droop*v*v*len+Math.abs(s)*wid*.14,fw=Math.cos(pitch)*l;return[x+Math.sin(yaw_)*fw+Math.cos(yaw_)*w,y+up,z+Math.cos(yaw_)*fw-Math.sin(yaw_)*w]},4,8,pl_(c));
const GR=[0x2f7a3a,0x3f8f4a,0x52a85c,0x358242];
function bush(y0,n,r,len,wid){for(let i=0;i<n;i++){const a=i*2.4,t=i/n,px=Math.sin(a)*r*rr(.3,1)*(1-t*.6),pz=Math.cos(a)*r*rr(.3,1)*(1-t*.6),y=y0+t*len*1.3+rr(0,.1);tube([[0,y0,0],[px*.5,(y0+y)/2+.04,pz*.5],[px,y,pz]],.008,pl_(0x4a6a30),{rs:5});leaf(px,y,pz,len*rr(.75,1.1),wid*rr(.75,1.1),a+rr(-.3,.3),.2+t*.9,GR[i%4])}}
B_.plant=()=>{pot(.22,.4);bush(.36,30,.17,.3,.16)};
B_.plant_big=()=>{pot(.26,.45);bush(.4,34,.27,.48,.33)};
B_.plant_cact=()=>{pot(.12,.2);const c=pl_(0x3f8f4a),th=pl_(0xe9f0c8);cyl(.058,.052,.36,0,.17,0,c,{seg:20});sph(.058,.07,.058,0,.53,0,c);for(const[sx_,y]of[[1,.36],[-1,.28]]){tube([[0,y,0],[sx_*.09,y+.01,0],[sx_*.105,y+.05,0],[sx_*.105,y+.14,0]],.031,c);sph(.031,.035,.031,sx_*.105,y+.14,0,c)}
 for(let i=0;i<8;i++){const a=i/8*TAU;tube([[Math.sin(a)*.056,.19,Math.cos(a)*.056],[Math.sin(a)*.06,.52,Math.cos(a)*.06],[0,.6,0]],.004,pl_(0x2f6a38),{rs:4});for(let j=0;j<5;j++)sph(.005,.005,.005,Math.sin(a+.39)*.058,.22+j*.07,Math.cos(a+.39)*.058,th,{seg:6,hs:4})}sph(.025,.018,.025,0,.6,0,pl_(0xe5638f))};
B_.plant_hang=()=>{const rope=pl_(0xd9cba8);cyl(.03,.03,.015,0,3,0,me(0x888a90));for(let i=0;i<3;i++){const a=i/3*TAU;rod([0,3,0],[Math.sin(a)*.15,2.19,Math.cos(a)*.15],.004,.004,rope,5)}pot(.15,.2,0xb86b3c,2);bush(2.17,14,.14,.18,.1);
 for(let i=0;i<9;i++){const a=i/9*TAU+.3,s=Math.sin(a),c=Math.cos(a),end=1.55+rr(0,.3);const pts=[[s*.1,2.2,c*.1],[s*.19,2.22,c*.19],[s*.23,2.02,c*.23],[s*.22+rr(-.03,.03),end,c*.22]];tube(pts,.005,pl_(0x4a6a30),{rs:4});for(let y=2.08;y>end;y-=.07)leaf(s*.225,y,c*.225,.085,.055,a+rr(-1.3,1.3),-.2,GR[(i+Math.round(y*14))%4],.3)}};
B_.plant_palm=()=>{pot(.21,.4,0x8a5a30);const t=wd(0x8a6a48);for(let i=0;i<13;i++)cyl(.052-i*.0014,.038-i*.001,.105,Math.sin(i*.22)*.02,.36+i*.095,0,t,{seg:12});const top=1.62;for(let i=0;i<11;i++){const a=i/11*TAU,pitch=i%2?.75:.35;const pt=v=>{const l=v*.62;return[Math.sin(a)*Math.cos(pitch)*l,top+Math.sin(pitch)*l-.48*v*v,Math.cos(a)*Math.cos(pitch)*l]};
  tube([0,.33,.66,1].map(pt),.007,pl_(0x4a7a30),{rs:4});for(let j=1;j<9;j++){const p=pt(j/9);for(const s of[-1,1])leaf(p[0],p[1],p[2],.2*(1-j/14),.045,a+s*1.05,-.1,GR[i%4],.3)}}sph(.06,.08,.06,0,top,0,pl_(0x6b8a30))};

// ---------- DEKORASI ----------
function frame(x,y,w,h,z,c,mat,b=.055){rb(w,h,.025,.006,x,y,z-.012,wd(c));for(const a of[-1,1]){rb(b,h,.05,.016,x+a*(w/2-b/2),y,z,wd(c));rb(w-b*2+.01,b,.05,.016,x,y+(a<0?0:h-b),z,wd(c))}plane(w-b*2,h-b*2,x,y+h/2,z+.008,mat)}
B_.paint_l=()=>frame(0,1.2,1.1,.75,0,0x6b4a2f,artM(0),.07);
B_.paint_abs=()=>frame(0,1.2,.8,.8,0,0x222222,artM(1),.04);
B_.paint_tri=()=>{for(const[x,n]of[[-.5,2],[0,3],[.5,4]])frame(x,1.3,.4,.6,0,0x222222,artM(n),.035)};
B_.vase_f=()=>{lathe([[0,0],[.06,0],[.09,.08],[.085,.2],[.045,.36],[.04,.45],[.065,.5],[.052,.5],[.03,.44],[0,.44]],0,0,0,gl(0xd8e4ec),{seg:32});for(const[x,z,h,c]of[[0,0,.8,0xd4373a],[.09,.03,.7,0xe58fb0],[-.08,.04,.68,0xe58fb0],[-.03,-.08,.75,0xf0c06a],[.06,-.07,.64,0xf4f1ea]]){tube([[0,.3,0],[x*.3,.52,z*.3],[x,h,z]],.006,pl_(0x3f7a3a),{rs:5});for(let i=0;i<6;i++){const a=i/6*TAU;sph(.028,.012,.02,x+Math.cos(a)*.025,h+.006,z+Math.sin(a)*.025,pl_(c),{ry:-a,rz:.35,seg:8,hs:6})}sph(.016,.016,.016,x,h+.018,z,pl_(0xe8a33d))}leaf(0,.45,0,.18,.07,1.2,.7,0x3f8f4a);leaf(0,.44,0,.17,.07,-1.8,.6,0x358242)};
B_.vase_b=()=>{lathe([[0,0],[.07,0],[.13,.05],[.155,.14],[.135,.23],[.08,.29],[.055,.34],[.055,.38],[.078,.42],[.062,.42],[.04,.37],[0,.36]],0,0,0,gl(0x2f6f9a),{seg:36});for(const[r,y]of[[.149,.11],[.153,.17],[.075,.3]])tor(r,.006,0,y,0,gl(0xe9e2d3),{rx:PI2,seg:36})};
B_.clock_w=()=>{cyl(.25,.25,.035,0,2.0325,-.018,wd(DARK),{rx:PI2,seg:48});disc(.23,0,2.05,.022,clockM(),{seg:48});tor(.238,.018,0,2.05,.02,me(GOLD),{seg:48})};
B_.clock_g=()=>{const w=wd(0x4a2a1a),g=me(GOLD);rb(.5,.2,.32,.02,0,0,0,w);rb(.4,1.05,.26,.015,0,.2,0,w);rb(.5,.48,.3,.02,0,1.25,0,w);rb(.54,.05,.33,.02,0,1.72,0,w);cyl(.21,.21,.3,0,1.61,0,w,{rx:PI2,a0:PI2,al:Math.PI,sy:1,sz:.55,seg:24});disc(.21,0,1.76,.15,w,{sy:.55});sph(.035,.05,.035,0,1.9,0,g);
 disc(.17,0,1.49,.153,clockM(),{seg:40});tor(.176,.015,0,1.49,.153,g);rb(.28,.78,.008,.003,0,.32,.132,pl_(0x1a100a));rod([0,1.06,.142],[0,.56,.142],.007,.007,g);disc(.075,0,.53,.152,g);for(const x of[-.07,.07]){rod([x,1.06,.14],[x,.78+x,.14],.003,.003,g);cyl(.024,.024,.11,x,.68+x,.14,g)}rb(.3,.8,.004,.002,0,.31,.168,mt('glass',0xdff0ff))};
B_.statue=()=>{rb(.42,.05,.42,.012,0,0,0,mt('marble',0x777a80));rb(.32,.22,.32,.012,0,.05,0,mt('marble',0x8d9096));rb(.38,.035,.38,.01,0,.27,0,mt('marble',0x777a80));const m=mt('marble',0xf2efe8);
 lathe([[0,0],[.09,0],[.075,.14],[.085,.24],[.15,.36],[.16,.45],[.1,.52],[.048,.56],[.042,.66],[0,.66]],0,.3,0,m,{sz:.72,seg:32});sph(.088,.108,.094,0,1.04,0,m,{seg:24,hs:18});sph(.096,.085,.1,0,1.085,-.018,m);sph(.045,.045,.045,0,1.1,-.11,m);cyl(.008,.016,.04,0,1.02,.09,m,{rx:.3});tor(.093,.009,0,1.1,0,m,{rx:PI2-.25})};
B_.statue_s=()=>{const g=me(0xc9a04a);cyl(.075,.085,.035,0,0,0,wd(DARK));rod([0,.035,0],[0,.08,0],.008,.008,g);for(const x of[-.018,.018])rod([x,.075,0],[x*.6,.12,0],.005,.005,g);sph(.052,.052,.072,0,.155,0,g,{rx:-.35});sph(.035,.035,.035,0,.218,.052,g);cyl(0,.013,.04,0,.215-.02,.1,g,{rx:PI2});for(const x of[-.05,.05])sph(.012,.035,.065,x,.16,-.012,g,{rx:-.5});sph(.028,.008,.065,0,.165,-.1,g,{rx:.45});for(const x of[-.028,.028])sph(.006,.006,.006,x,.228,.07,pl_(BLACK))};
B_.globe=()=>{const g=me(GOLD);foot(.1,0,0,0x6b4a2f);rod([0,.04,0],[0,.08,0],.014,.014,g);sph(.14,.14,.14,0,.245,0,globeM(),{seg:32,hs:24,rz:-.4,keep:true});tor(.156,.007,0,.245,0,g,{arc:Math.PI*1.1,rz:Math.PI*.97});rod([-.064,.39,0],[.064,.1,0],.004,.004,g)};
B_.trophy=()=>{const g=me(0xe8b92c);rb(.16,.055,.16,.012,0,0,0,wd(DARK));rb(.09,.025,.004,.001,0,.016,.082,g);lathe([[0,.055],[.06,.055],[.045,.07],[.015,.09],[.014,.14],[.028,.155],[.06,.175],[.082,.23],[.09,.305],[.08,.305],[.07,.24],[.045,.19],[0,.18]],0,0,0,g,{seg:32});for(const a of[-1,1])tor(.038,.008,a*.09,.245,0,g,{arc:Math.PI*1.2,rz:a>0?-Math.PI*.6:Math.PI*.4})};
B_.frame_ph=()=>{frame(0,0,.22,.28,0,0x6b4a2f,pic('family',128,160,(g)=>{g.fillStyle='#cfe8f5';g.fillRect(0,0,128,160);g.fillStyle='#7fae6a';g.fillRect(0,115,128,45);for(const[x,y,r,c]of[[40,70,17,'#2f6f9a'],[88,62,19,'#c25b5b'],[64,100,13,'#e8a33d']]){g.fillStyle=c;g.beginPath();g.ellipse(x,y+r*2.3,r*1.2,r*1.7,0,0,TAU);g.fill();g.fillStyle='#e8bd94';g.beginPath();g.arc(x,y,r,0,TAU);g.fill();g.fillStyle='#3a2a1a';g.beginPath();g.arc(x,y-4,r,Math.PI,TAU);g.fill()}}),.022);rod([0,.18,-.02],[0,0,-.09],.007,.007,wd(0x6b4a2f))};
B_.candle=()=>{lathe([[0,0],[.058,0],[.062,.012],[0,.012]],0,0,0,me(GOLD));cyl(.048,.048,.11,0,.012,0,gl(0xf0e2c0),{seg:28});rod([0,.12,0],[0,.138,0],.003,.003,pl_(BLACK),5);sph(.012,.028,.012,0,.158,0,glo(0xffb347));sph(.006,.012,.006,0,.15,0,glo(0xfff2b0));tor(.049,.004,0,.075,0,fb(0xc25b5b),{rx:PI2})};

// ---------- PERLENGKAPAN ----------
const rugFlat=(w,d,n,a,b)=>{rb(w,.018,d,.008,0,0,0,fb(a));plane(w-.02,d-.02,0,.0245,0,rugM(n,a,b),{rx:-PI2});for(let i=0;i<=w/.07;i++)for(const s of[-1,1])rb(.012,.005,.07,.002,-w/2+i*w/Math.floor(w/.07+1)+.02,.003,s*(d/2+.03),pl_(0xe9dcc0))};
B_.rug=()=>rugFlat(2.4,1.7,'a',0x8e3b3f,0xd8c29a);
B_.rug_big=()=>rugFlat(3,2.2,'b',0x6b4a2f,0xc9b188);
B_.rug_runner=()=>{rb(.8,.018,2.4,.008,0,0,0,fb(0x2f4f6f));plane(2.38,.78,0,.0245,0,rugM('c',0x2f4f6f,0xd8c29a),{rx:-PI2,rz:PI2});for(let i=0;i<11;i++)for(const s of[-1,1])rb(.012,.005,.07,.002,-.37+i*.074,.003,s*1.23,pl_(0xe9dcc0))};
B_.rug_round=()=>{cyl(.9,.9,.018,0,0,0,fb(0xb06a7a),{seg:64});disc(.89,0,.0235,0,rugM('r',0xb06a7a,0xf0e2c0,true),{rx:-PI2,seg:64})};
B_.curtain=()=>{const m=me(0x333333),c=fb(0xc25b5b);rod([-.92,2.42,0],[.92,2.42,0],.018,.018,m);for(const x of[-.94,.94])sph(.04,.04,.04,x,2.42,0,me(GOLD));
 for(const a of[-1,1]){const f=(u,v)=>{const tie=.55+.45*Math.min(1,Math.abs(v-.4)/.45),edge=a*.87,x=edge-a*u*.56*tie;return[x,.55+v*1.85,Math.sin(u*TAU*5)*.04]};surf(f,40,16,c);for(let i=0;i<6;i++)tor(.025,.005,a*(.34+i*.1),2.42,0,me(GOLD),{ry:PI2,seg:12});tor(.09,.014,a*.75,1.29,0,fb(0xe8c46a),{rx:PI2,sx:1.7,sy:.55})}};
B_.mirror_f=()=>{const w=wd(0x6b4a2f);rb(.58,1.54,.012,.002,0,.13,.005,mt('mirror',0xaee0ff));for(const x of[-.32,.32])rb(.065,1.66,.055,.02,x,.08,0,w);for(const y of[.09,1.66])rb(.66,.075,.055,.022,0,y,0,w);rb(.56,1.52,.015,.003,0,.14,-.015,w);rb(.012,.9,.002,.001,-.15,.5,.013,glo(0xe4f4ff),{rz:-.18});for(const x of[-.3,.3]){rod([x,.08,0],[x*1.1,0,.14],.022,.022,w);rod([x,.3,0],[x*1.1,0,-.16],.022,.022,w)}};
B_.mirror_r=()=>{const g=me(0xc9a04a);disc(.31,0,1.85,.022,mt('mirror',0xaee0ff),{seg:48});cyl(.33,.33,.025,0,1.8375,-.012,g,{rx:PI2,seg:48});tor(.32,.028,0,1.85,.018,g,{seg:48});for(let i=0;i<24;i++){const a=i/24*TAU;rod([Math.sin(a)*.34,1.85+Math.cos(a)*.34,0],[Math.sin(a)*(i%2?.4:.44),1.85+Math.cos(a)*(i%2?.4:.44),0],.008,.003,g,6)}};
B_.kit_set=()=>{const s=me(0xc9ced3),b=pl_(BLACK);lathe([[0,0],[.12,0],[.14,.015],[.145,.13],[.155,.135],[.135,.135],[.13,.02],[0,.015]],-.15,0,0,s);lathe([[0,.175],[.04,.168],[.12,.15],[.148,.137],[0,.14]],-.15,0,0,s);sph(.025,.018,.025,-.15,.185,0,b);for(const a of[-1,1])tor(.035,.008,-.15+a*.15,.11,0,b,{rx:PI2});
 lathe([[0,0],[.13,0],[.17,.055],[.158,.058],[.122,.012],[0,.01]],.2,0,.05,me(0x3a3d44));rb(.2,.022,.035,.01,.44,.035,.05,b);rod([.3,.04,.05],[.37,.045,.05],.012,.012,s)};
B_.trash=()=>{lathe([[0,0],[.13,0],[.14,.015],[.16,.49],[.15,.49],[0,.46]],0,0,0,me(0x8a929e),{seg:28});tor(.138,.008,0,.04,0,pl_(BLACK),{rx:PI2});sph(.165,.06,.165,0,.495,0,me(0x55606c),{tl:PI2,seg:28});rb(.06,.018,.02,.008,0,.55,0,pl_(BLACK));rb(.1,.018,.06,.008,0,.01,.165,pl_(BLACK))};
B_.hamper=()=>{const w=mt('wick',0xc8a165),r=wd(0xa77a4f);rb(.45,.58,.35,.07,0,.02,0,w);for(const y of[.04,.32,.6])rb(.47,.04,.37,.018,0,y,0,r);rb(.44,.05,.34,.024,0,.63,0,w,{puff:.02});for(const x of[-.245,.245])tor(.055,.012,x,.52,0,r,{ry:PI2,arc:Math.PI});pillow(.2,.06,.12,.06,.66,.08,fb(0x2f7fd4),{ry:.4})};
B_.coatrack=()=>{const w=wd(0x6b4a2f);for(let i=0;i<4;i++){const a=i*PI2;tube([[0,.2,0],[Math.sin(a)*.09,.08,Math.cos(a)*.09],[Math.sin(a)*.18,.015,Math.cos(a)*.18]],.022,w)}cyl(.022,.028,1.68,0,.08,0,w);sph(.042,.042,.042,0,1.8,0,w);for(let i=0;i<4;i++){const a=i*PI2+.4,s=Math.sin(a),c=Math.cos(a);tube([[0,1.62,0],[s*.13,1.64,c*.13],[s*.2,1.73,c*.2]],.013,w);sph(.022,.022,.022,s*.2,1.73,c*.2,w)}
 const j=fb(0x2f4f6f);rb(.3,.65,.11,.05,.17,.95,.09,j,{ry:1.1});for(const a of[-.14,.14])rb(.085,.55,.09,.04,.17+a*.45,1,.09-a*.9,j,{ry:1.1,rz:a*.7});sph(.13,.04,.13,-.18,1.72,-.08,fb(0x9a4b3a));sph(.075,.065,.075,-.18,1.75,-.08,fb(0x9a4b3a))};
B_.safe=()=>{const m=me(0x3a3f48),s=me(STEEL);rb(.6,.67,.5,.035,0,.03,0,m);corners(.23,.18,(x,z)=>cyl(.035,.035,.03,x,0,z,pl_(BLACK)));rb(.5,.56,.02,.012,0,.09,.25,me(0x4a515c));for(const y of[.18,.52])cyl(.016,.016,.09,-.262,y,.262,s);
 cyl(.085,.085,.03,-.05,.435,.262,s,{rx:PI2,seg:32});cyl(.045,.045,.045,-.05,.4275,.278,me(BLACK),{rx:PI2,seg:24});for(let i=0;i<16;i++){const a=i/16*TAU;rb(.005,.014,.004,.001,-.05+Math.sin(a)*.065,.443+Math.cos(a)*.065,.279,pl_(BLACK),{rz:-a})}
 for(let i=0;i<3;i++){const a=i/3*TAU;rod([.14,.32,.29],[.14+Math.sin(a)*.08,.32+Math.cos(a)*.08,.29],.011,.011,s);sph(.018,.018,.018,.14+Math.sin(a)*.08,.32+Math.cos(a)*.08,.29,s)}cyl(.028,.028,.04,.14,.3,.27,s,{rx:PI2})};
B_.piano=()=>{const b=gl(0x17171c),w=gl(0xfbfaf6),g=me(GOLD);rb(1.5,1.16,.34,.02,0,.04,-.1,b);rb(1.54,.045,.4,.015,0,1.2,-.09,b);rb(1.48,.09,.32,.02,0,.62,.22,b);for(let i=0;i<29;i++)rb(.044,.024,.22,.005,-.648+i*.0463,.71,.33,w);for(let i=0;i<28;i++)if([0,1,3,4,5].includes(i%7))rb(.026,.028,.13,.006,-.625+i*.0463,.728,.285,pl_(0x0b0b0d));
 for(const x of[-.72,.72]){rb(.07,.14,.34,.025,x,.64,.24,b);rb(.08,.6,.1,.03,x*.97,.04,.34,b);rb(.1,.05,.45,.02,x*.97,0,.18,b)}rb(.8,.02,.04,.006,0,.93,.09,b);rb(.3,.22,.006,.002,0,.95,.095,pl_(0xf3ead8),{rx:-.2});for(let i=0;i<5;i++)rb(.24,.004,.002,.001,0,.99+i*.035,.1045-i*.007,pl_(0x55565f));for(const x of[-.07,0,.07])rb(.028,.012,.11,.005,x,.08,.1,g);
 rb(.5,.07,.26,.03,0,.36,.33,lt(0x3a1f1f),{puff:.01});corners(.2,.09,(x,z)=>rod([x,0,z+.33],[x*.92,.37,z+.33],.017,.022,b))};
B_.gym=()=>{const d=gl(0x2a2d35),s=me(0xaab0b6),r=pl_(0x17181c);for(const x of[-.36,.36])rb(.1,.13,1.6,.035,x,.02,0,d);rb(.62,.07,1.45,.02,0,.08,.03,r);for(let i=0;i<14;i++)rb(.56,.002,.012,.001,0,.151,-.58+i*.095,pl_(0x55565f));rb(.82,.19,.3,.08,0,.02,-.67,d);cyl(.045,.045,.62,0,.108-.31,.73,s,{rz:PI2});
 for(const x of[-.36,.36]){rod([x,.14,-.62],[x,1.2,-.74],.03,.03,s);tube([[x,1.0,-.71],[x,1.08,-.5],[x,1.05,-.28]],.024,d)}rod([-.36,1.0,-.71],[.36,1.0,-.71],.018,.018,s);rb(.8,.2,.13,.05,0,1.1,-.73,d,{rx:-.35});plane(.3,.12,0,1.21,-.655,screenM(2),{rx:-.35});for(const x of[-.27,.27])cyl(.022,.022,.015,x,1.2,-.66,pl_(0xd4373a),{rx:PI2-.35})};
B_.sofa_mat=()=>{const m=fb(0x7d5a9b);rb(.7,.035,1.66,.014,0,0,.06,m);cyl(.065,.065,.7,0,.065-.35,-.82,m,{rz:PI2,seg:24});for(const x of[-.354,.354])for(const r of[.045,.022])tor(r,.006,x,.065,-.82,fb(0x5b3f7a),{ry:PI2});for(let i=0;i<3;i++)rb(.66,.002,.015,.001,0,.035,.55+i*.09,fb(0xa98bc4))};

return id=>{const k=maker();use_(k);seed=[...id].reduce((a,c)=>(a*31+c.charCodeAt(0))%999983,7)+1;
 if(B_[id])B_[id]();else for(const[w,h,d,x,y,z,c,g]of CAT[id][4])rb(w,h,d,.03,x,y,z,g?glo(c):pl_(c));return bake(k.parts)}}
const BUILD=makeBuilders(),BAKED={};
const offGlow=()=>mt('plain',0xb4a892),offTv=()=>mt('gloss',0x14171c);
function model(id,m){const g=new THREE.Group();for(const p of BAKED[id]||(BAKED[id]=BUILD(id))){const o=new THREE.Mesh(p.geo,m||p.mat);
  if(!m){if(p.tv){o.userData.on=p.mat;o.userData.off=offTv();o.userData.tv=1}else if(p.mat.isMeshBasicMaterial){o.userData.on=p.mat;o.userData.off=p.mat.map?offTv():offGlow()}}
  o.castShadow=!m&&!p.mat.transparent;o.receiveShadow=!m&&!p.mat.transparent;g.add(o)}return g}
const size=(id,r)=>{let w=0,d=0,h=0;for(const p of CAT[id][4]){w=Math.max(w,Math.abs(p[3])*2+p[0]);d=Math.max(d,Math.abs(p[5])*2+p[2]);h=Math.max(h,p[4]+p[1])}const a=r*Math.PI/2,c=Math.abs(Math.cos(a)),n=Math.abs(Math.sin(a));return{w:w*c+d*n,d:w*n+d*c,h}};
let placed=[],wh={},cur=null,panel='';
const cols=new Map();
function collide(it){const f=CAT[it.id][5];if(f)return;const s=size(it.id,it.r),k=[it.id,it.x,it.y,it.z,it.r].join();let b=cols.get(k);
 if(b)b.h=b.on;else{const n=B.length;addWallCollider(it.x,it.z,s.w,s.d,it.y+s.h,it.y-.05);if(B.length>n){b=B[B.length-1];b.on=b.h;cols.set(k,b)}}it.b=b}
function spawn(it){it.g=model(it.id);it.g.position.set(it.x,it.y,it.z);it.g.rotation.y=it.r*Math.PI/2;S.add(it.g);collide(it);placed.push(it)}
function despawn(it){S.remove(it.g);if(it.b)it.b.h=-1;placed.splice(placed.indexOf(it),1)}
function save(){const inv={};for(const id in CAT){const n=inventoryCount('f_'+id);if(n)inv[id]=n}
 const list=placed.map(p=>[p.id,p.x,p.y,p.z,p.r]);if(cur&&cur.old)list.push([cur.old.id,cur.old.x,cur.old.y,cur.old.z,cur.old.r]);
 try{localStorage.setItem(KEY,JSON.stringify({inv,wh,list,v2:1,v3:1}))}catch(e){toast('⚠️ Dekorasi gagal disimpan')}}

// --- ruang gudang di lantai dasar (pojok x36–40, z269–273) ---
const solid=(w,h,d,c,x,y,z,col)=>{const o=new THREE.Mesh(G,lam(c));o.scale.set(w,h,d);o.position.set(x,y,z);S.add(o);if(col)addWallCollider(x,z,w,d,y+h/2,0);return o};
solid(.2,3.9,4,0xb59a7c,36,2.07,271,1);solid(.6,3.9,.2,0xb59a7c,36.3,2.07,269,1);solid(1.4,3.9,.2,0xb59a7c,39.3,2.07,269,1);solid(2,1.1,.2,0xb59a7c,37.6,3.47,269);
for(const y of[.55,1.35,2.15])solid(.6,.07,3.4,0x6b4a2f,39.55,y,271);
const boxes=[];for(let i=0;i<12;i++)boxes.push(solid(.45,.45,.55,0xb98a55,39.52,.82+(i/4|0)*.8,269.8+(i%4)*.8));
function syncBoxes(){const n=Object.values(wh).reduce((a,b)=>a+b,0);boxes.forEach((b,i)=>b.visible=i<n)}

// --- toko: di petak taman kosong, jauh dari rumah ---
function findSpot(){const list=[];for(let i=0;i<N;i++)for(let j=0;j<N;j++){if(!park[i][j]||districtAt(i,j))continue;
 for(const ox of[30,20,40])for(const oz of[30,20,40]){const x=i*P+8+ox,z=j*P+8+oz,d=Math.hypot(x-38,z-266),
  n=B.filter(b=>b.h>.2&&b.x0<x+8.5&&b.x1>x-8.5&&b.z0<z+9&&b.z1>z-7).length;list.push({x,z,s:n*1000+(d<90?500:0)+d/10})}}
 list.sort((a,b)=>a.s-b.s);return list[0]||{x:55,z:286}}
const{x:sx,z:sz}=findSpot(),Y=.12;
// bersihkan semak/bunga instanced di bawah bangunan
{const m=new THREE.Matrix4(),v=new THREE.Vector3(),zero=new THREE.Matrix4().makeScale(0,0,0);S.traverse(o=>{if(!o.isInstancedMesh)return;for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);if(Math.abs(v.x-sx)<9.5&&Math.abs(v.z-sz)<9&&v.y<6){o.setMatrixAt(i,zero);o.instanceMatrix.needsUpdate=true}}})}
const walls={n:[],s:[],w:[],e:[],roof:[]};
const bx=(w,h,d,c,x,y,z,group,glow)=>{const o=new THREE.Mesh(G,typeof c==='object'?c:lam(c,glow));o.scale.set(w,h,d);o.position.set(sx+x,Y+y,sz+z);S.add(o);if(group)walls[group].push(o);return o};
const col=(w,d,x,z)=>addWallCollider(sx+x,sz+z,w,d,Y+4,0);
const glass=new THREE.MeshLambertMaterial({color:0xaee0ff,transparent:true,opacity:.3,depthWrite:false});
const text=(t,w,h,bg,fg,x,y,z,group)=>{const c=document.createElement('canvas');c.width=512;c.height=Math.round(512*h/w);const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.strokeStyle=fg;g.lineWidth=6;g.strokeRect(6,6,c.width-12,c.height-12);g.fillStyle=fg;g.font='bold 44px Georgia,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,256,c.height/2,480);
 const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));o.position.set(sx+x,Y+y,sz+z);S.add(o);if(group)walls[group].push(o)};
// lantai parket, teras, jalan setapak
for(let i=0;i<14;i++)bx(1,.04,12,i%2?0xb98a5e:0xa97b50,-6.5+i,.02,0);
bx(14.6,.06,2.4,0xb8b2a4,0,.02,7.2);bx(3.4,.04,2,0x9d968a,0,.02,9.2);
// dinding belakang & samping
bx(14,4,.25,0xeadfca,0,2,-6,'n');col(14,.3,0,-6);bx(14.3,.7,.35,0x8a4b32,0,.35,-6,'n');
for(const[x,g]of[[-7,'w'],[7,'e']]){bx(.25,.9,12,0x8a4b32,x,.45,0,g);bx(.25,1,12,0xeadfca,x,3.5,0,g);bx(.12,2.1,12,glass,x,1.95,0,g);
 for(let z=-6;z<=6;z+=3)bx(.3,2.2,.25,0x2f4f4f,x,1.95,z,g);col(.3,12,x,0)}
// depan: etalase kaca, kusen, pintu geser
for(const a of[-1,1]){bx(5.4,.6,.3,0x8a4b32,a*4.3,.3,6,'s');bx(5.2,2.5,.08,glass,a*4.3,1.85,6,'s');for(const x of[1.65,4.3,7])bx(.18,3.1,.32,0x2f4f4f,a*x,1.55,6,'s');col(5.4,.3,a*4.3,6)}
bx(14.3,.9,.32,0x2f6f73,0,3.55,6,'s');
const doors=[-1,1].map(a=>{const d=bx(1.5,2.9,.07,glass,a*.75,1.45,6.05,'s'),h=bx(.06,.7,.12,0xd4a24a,a*.15,1.35,6.1,'s');return{d,h,a}});
// kanopi bergaris, papan nama, lentera, pot
for(let i=0;i<20;i++){const o=bx(.72,.1,1.5,i%2?0xf4f1ea:0xc8513f,-6.84+i*.72,3.05,6.8,'s');o.rotation.x=.22}
text('TOKO FURNITUR NUSANTARA',9,1.2,'#2f4f4f','#ffe9b0',0,4.75,6.2,'s');
for(const x of[-2,2,-7,7]){bx(.18,.4,.18,0x222222,x,2.55,6.3,'s');bx(.24,.24,.24,0xffd98a,x,2.3,6.3,'s',1)}
for(const x of[-2.3,2.3,-6.4,6.4]){bx(.7,.6,.7,0xa0522d,x,.3,7.3);const b=new THREE.Mesh(new THREE.SphereGeometry(.5,8,6),lam(0x3f8f4a));b.position.set(sx+x,Y+1,sz+7.3);S.add(b)}
text('BUKA • MASUK SAJA',2.6,.45,'#ffffff','#c8513f',-4.3,2.75,6.2,'s');
// tiang reklame agar terlihat dari jauh
bx(.3,8,.3,0x444444,8,4,7);text('FURNITUR',3.4,1.2,'#c8513f','#ffffff',8,8.3,7.1);
// atap, lis, lampu plafon
bx(14.6,.25,12.6,0x6d3b2e,0,4.12,0,'roof');for(const z of[-6.2,6.2])bx(14.8,.45,.35,0xe0c9a0,0,4.3,z,'roof');
for(const x of[-4,0,4])for(const z of[-3,2]){bx(1.3,.06,.5,0xfff3cf,x,3.96,z,'roof',1);bx(.03,.5,.03,0x222222,x,3.7,z+1,'roof');bx(.45,.22,.45,0xffd98a,x,3.4,z+1,'roof',1)}
for(const x of[-3.5,3.5]){const l=new THREE.PointLight(0xffe2b0,.7,13,2);l.position.set(sx+x,Y+3.2,sz);S.add(l)}
// pajangan berzona
const show=(id,x,z,r=0,y=.04)=>{const g=model(id);g.position.set(sx+x,Y+y,sz+z);g.rotation.y=r*Math.PI/2;S.add(g);if(!CAT[id][5]){const q=size(id,r);col(q.w,q.d,x,z)}};
show('rug',-4,-3.4);show('sofa',-4,-4.8);show('table',-4,-3);show('flamp',-6.2,-5);show('tv',-.6,-5.4);show('wardrobe',2,-5.4);show('shelf',3.8,-5.6);show('fridge',5.9,-5.3);
show('bed',-5,1.2,1);show('tlamp',-4,-3,0,.84);show('table',-4.6,4);show('laptop',-5,4,0,.84);show('pc',-4.2,4,0,.84);show('chair',-4.6,4.9,2);show('table',0,-1);show('ps',0,-1,0,.84);
for(const z of[-2.8,-4.6])show('hlamp',-4,z,0,.04);
// kasir + penjual
bx(2.8,1,.8,0x8a4b32,4.8,.5,.4);bx(3,.1,.95,0xe0c9a0,4.8,1.05,.4);col(3,1,4.8,.4);
bx(.5,.3,.3,0x222222,5.5,1.25,.4);bx(.4,.22,.02,0x6fc3ff,5.5,1.52,.25,null,1);
text('KASIR',1.6,.45,'#2f4f4f','#ffffff',4.8,2.6,-.9);
const seller=human({shirt:'#2f8f7a',pants:'#22304a',gender:'f'});seller.position.set(sx+4.6,Y+.04,sz-.5);S.add(seller);
const inShop=()=>Math.abs(pl.x-sx)<7&&Math.abs(pl.z-sz)<6;
let greeted=false;
function shopTick(t){const d=Math.hypot(pl.x-sx,pl.z-sz);
 const open=Math.hypot(pl.x-sx,pl.z-(sz+6))<3.2;for(const o of doors){const x=sx+o.a*(open?2.2:.75);o.d.position.x+=(x-o.d.position.x)*.12;o.h.position.x=o.d.position.x-o.a*.6}
 const ins=inShop();
 // atap & dinding tetap utuh: kamera yang ditahan di dalam ruangan
 if(ins&&!pl.car){const c=C.position,cl=(v,m,r)=>Math.max(m-r,Math.min(m+r,v)),x=cl(c.x,sx,6.5),z=cl(c.z,sz,5.5);let y=Math.min(c.y,Y+3.1);
  if(x!==c.x||y!==c.y||z!==c.z){if(Math.hypot(x-pl.x,z-pl.z)<1.8)y=Y+3.1;c.set(x,y,z);C.lookAt(pl.x+Math.sin(yaw)*.8,pl.y+1.35,pl.z+Math.cos(yaw)*.8);C.updateMatrixWorld()}}
 if(d<30){walk(seller,0,0,false);seller.rotation.y=Math.atan2(pl.x-seller.position.x,pl.z-seller.position.z);
  if(ins&&!greeted){greeted=true;toast('👩 Penjual: "Selamat datang! Silakan lihat-lihat."')}
  if(ins){const u=seller.userData;u.sR.rotation.z=2.3;u.eR.rotation.z=Math.sin(t/180)*.4;if(Math.sin(t/1700)<.7){u.sR.rotation.z=.06;u.eR.rotation.z=0}}}
 if(d>12)greeted=false}
function goto(x,z,a,m){close();pl.x=x;pl.z=z;pl.y=floorY(x,z)+.05;pl.vy=0;pl.ang=a;yaw=a;pl.g.position.set(x,pl.y,z);pl.g.rotation.y=a;toast(m);if(typeof sendNow==='function')sendNow()}

// --- UI ---
const el=(tag,css,txt)=>{const e=document.createElement(tag);if(css)e.style.cssText=css;if(txt)e.textContent=txt;return e};
const bar=el('div','position:fixed;left:50%;bottom:14px;transform:translateX(-50%);display:flex;gap:5px;flex-wrap:wrap;justify-content:center;width:min(560px,94vw);z-index:60;pointer-events:none;transition:opacity .25s');
const touch=matchMedia('(pointer:coarse)').matches;
const modal=el('div','display:none;position:fixed;inset:0;background:#071018aa;z-index:200;align-items:center;justify-content:center');
const box=el('div','background:#162433;color:#fff;border:2px solid #70bafa88;border-radius:14px;padding:14px;width:min(430px,94vw);max-height:80vh;overflow:auto;font:14px sans-serif');
modal.appendChild(box);document.body.append(bar,modal);
const btn=(t,fn,mini)=>{const b=el('button',mini&&!touch?'min-height:26px;padding:3px 10px;font:600 11px sans-serif;border-radius:14px;background:rgba(18,26,42,.5);border:1px solid #ffffff26;color:#fff;pointer-events:auto':(mini?'min-height:40px;pointer-events:auto;background:rgba(18,26,42,.7)':'min-height:40px'),t);b.className='bBtn';b.onclick=e=>{e.stopPropagation();b.blur();fn()};return b};
const close=()=>{panel='';modal.style.display='none';hideShop()};
function open(p){panel=p;clearKeys();if(document.exitPointerLock)document.exitPointerLock();if(p==='shop'){modal.style.display='none';showShop();return}modal.style.display='flex';render()}
function render(){box.textContent='';if(panel==='food'||panel==='game'){box.append(btn('✕ Tutup',close));return extra()}box.append(btn('✕ Tutup',close),el('div','font-weight:bold;margin:8px 0',(panel==='shop'?'Toko Furnitur':'Inventaris & Gudang')+' — '+rp(money)));
 if(!pl.car&&!pl.boat&&!pl.ride&&!pl.funRide&&!pl.chairSeat&&!pl.lying)box.append(btn('🚕 Ke toko',()=>goto(sx,sz+9,Math.PI,'Sampai di Toko Furnitur')),btn('🏠 Ke rumah',()=>goto(41.8,268,-Math.PI/2,'Sampai di rumah')));
 const row=(t,...bs)=>{const r=el('div','display:flex;gap:6px;align-items:center;margin:5px 0');r.append(el('span','flex:1',t),...bs);box.appendChild(r)};
 if(panel==='stock')box.append(btn('📦 Kosongkan rumah (semua ke gudang)',()=>{for(const p of[...placed]){despawn(p);wh[p.id]=(wh[p.id]||0)+1}syncBoxes();save();render()}));
 if(panel==='shop')return shopView(row);
 let last='';for(const id in CAT){const[name,icon,price,cat]=CAT[id];
  if(panel==='shop'){if(cat!==last){last=cat;box.appendChild(el('div','margin-top:10px;color:#8fd0ff',cat))}
   row(icon+' '+name+' · '+rp(price),btn('Beli',()=>{if(money<price)return toast('Uang tidak cukup');money-=price;giveInventoryItem('f_'+id);save();toast(icon+' '+name+' masuk inventaris');render()}))}
  else{const n=inventoryCount('f_'+id),g=wh[id]||0;
   if(n)row(icon+' '+name+' ×'+n+' (inventaris)',btn('Pasang',()=>start(id,'inv')),btn('Ke gudang',()=>{takeInventoryItem('f_'+id);wh[id]=g+1;syncBoxes();save();render()}));
   if(g)row(icon+' '+name+' ×'+g+' (gudang)',btn('Pasang',()=>start(id,'wh')),btn('Ambil',()=>{wh[id]--;giveInventoryItem('f_'+id);syncBoxes();save();render()}))}}
 if(panel!=='shop'&&!Object.keys(CAT).some(k=>inventoryCount('f_'+k)||wh[k]))box.appendChild(el('div','','Masih kosong. Beli perabot di Toko Furnitur.'))}


// --- tampilan toko: kategori, pencarian, halaman (hanya 12 baris dibuat per halaman) ---
let sCat='Semua',sQ='',sPage=0;const PER=12;
function shopView(row){
 const all=Object.entries(CAT),cats=['Semua',...new Set(all.map(([,v])=>v[3]))];
 const tabs=el('div','display:flex;flex-wrap:wrap;gap:4px;margin:8px 0');
 for(const c of cats){const n=c==='Semua'?all.length:all.filter(([,v])=>v[3]===c).length,b=btn(c+' ('+n+')',()=>{sCat=c;sPage=0;render()},true);if(c===sCat)b.style.outline='2px solid #ffd36a';tabs.appendChild(b)}
 const inp=el('input','width:100%;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid #70bafa88;background:#0e1824;color:#fff;margin:4px 0 6px');
 inp.placeholder='Cari furnitur… (mis. sofa, lampu, kulkas)';inp.value=sQ;
 inp.oninput=()=>{sQ=inp.value;sPage=0;const p=inp.selectionStart;render();const i2=box.querySelector('input');if(i2){i2.focus();i2.setSelectionRange(p,p)}};
 box.append(inp,tabs);
 const q=sQ.trim().toLowerCase(),list=all.filter(([id,v])=>(sCat==='Semua'||v[3]===sCat)&&(!q||(v[0]+' '+v[3]).toLowerCase().includes(q)));
 const pages=Math.max(1,Math.ceil(list.length/PER));if(sPage>=pages)sPage=pages-1;
 if(!list.length)box.appendChild(el('div','margin:10px 0;color:#c3d2e0','Tidak ada furnitur yang cocok.'));
 for(const[id,v]of list.slice(sPage*PER,sPage*PER+PER)){const[name,icon,price]=v,own=inventoryCount('f_'+id)+(wh[id]||0)+placed.filter(p=>p.id===id).length;
  row(icon+' '+name+' · '+rp(price)+(own?'  (punya '+own+')':''),btn('Beli',()=>{if(money<price)return toast('Uang tidak cukup');money-=price;giveInventoryItem('f_'+id);save();toast(icon+' '+name+' masuk inventaris');render()}))}
 const nav=el('div','display:flex;gap:8px;align-items:center;justify-content:center;margin-top:10px');
 const pv=btn('◀',()=>{sPage=Math.max(0,sPage-1);render()},true),nx=btn('▶',()=>{sPage=Math.min(pages-1,sPage+1);render()},true);pv.disabled=sPage===0;nx.disabled=sPage>=pages-1;
 nav.append(pv,el('span','','Halaman '+(sPage+1)+' / '+pages+' · '+list.length+' barang'),nx);box.appendChild(nav)}

// --- TOKO FURNITUR 3D: pratinjau putar seperti Mall (kiri) + katalog kartu (kanan) ---
const SH={root:null,e:{},R:null,scene:null,cam:null,pivot:null,rad:1,hgt:1,raf:0,yaw:.6,zoom:1,drag:null,sel:null,on:false};
function shBuild(){if(SH.root)return;
 const st=document.createElement('style');st.textContent=`
#mtFurn{position:fixed;inset:0;z-index:210;display:none;background:#0b1016f0;font-family:system-ui,sans-serif;color:#eef4fb}
#mtFurn .wrap{display:flex;width:100%;height:100%}
#mtFurn .pv{position:relative;flex:1 1 42%;min-width:240px;background:radial-gradient(circle at 50% 42%,#f3ecdd,#b9ab90)}
#mtFurn canvas{width:100%;height:100%;display:block;cursor:grab;touch-action:none}
#mtFurn .hint{position:absolute;left:0;right:0;bottom:10px;text-align:center;font-size:12px;color:#3b3220;text-shadow:0 1px #fff8}
#mtFurn .info{position:absolute;left:12px;top:12px;background:#0b1016cc;border-radius:10px;padding:8px 12px;max-width:80%}
#mtFurn .info b{font-size:16px;color:#ffd36a;display:block}#mtFurn .info span{font-size:12px;color:#c9d6e4}
#mtFurn .side{flex:1 1 58%;max-width:780px;display:flex;flex-direction:column;min-width:0;padding:12px 14px;gap:8px}
#mtFurn .head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}#mtFurn h2{margin:0;font-size:19px;color:#ffd36a;flex:1}
#mtFurn .money{color:#7ee08a;font-weight:700}
#mtFurn button{font:600 12px system-ui;color:#fff;background:#1d2b44;border:1px solid #ffffff33;border-radius:8px;padding:7px 11px;cursor:pointer}
#mtFurn button:hover{border-color:#ffd36a}#mtFurn button.on{background:#ffd36a;color:#1a1405}#mtFurn button.buy{background:#2e7d46}#mtFurn button:disabled{opacity:.45;cursor:default}
#mtFurn input[type=search]{padding:8px 10px;border-radius:8px;border:1px solid #ffffff44;background:#0e1824;color:#fff;font:13px system-ui}
#mtFurn .tabs{display:flex;gap:5px;flex-wrap:wrap}
#mtFurn *{box-sizing:border-box}
#mtFurn .grid{flex:1;min-height:0;overflow-y:auto;overflow-x:hidden;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(170px,100%),1fr));grid-auto-rows:max-content;align-content:start;gap:8px;padding:2px 4px 2px 2px}
#mtFurn .mf-card{display:flex;flex-direction:row;gap:9px;align-items:center;text-align:left;width:100%;min-width:0;max-width:100%;min-height:58px;margin:0;padding:8px 10px;box-shadow:none;position:relative;overflow:hidden;line-height:1.3}
#mtFurn .mf-card.sel{border-color:#ffd36a;box-shadow:0 0 0 2px #ffd36a inset}
#mtFurn .mf-card i{font-style:normal;font-size:22px;flex:none}#mtFurn .mf-card div{min-width:0;flex:1}
#mtFurn .mf-card span{display:block;font-size:12px;overflow-wrap:anywhere}#mtFurn .mf-card small{display:block;font-size:11px;color:#ffd56f;margin-top:2px}
#mtFurn .pager{display:flex;gap:8px;align-items:center;justify-content:center;font-size:12px}
#mtFurn .detail{border-top:1px solid #ffffff22;padding-top:8px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;min-height:54px;font-size:13px}
@media(max-width:720px){#mtFurn .wrap{flex-direction:column}#mtFurn .pv{flex:0 0 38%}}`;
 document.head.appendChild(st);
 const r=SH.root=document.createElement('div');r.id='mtFurn';
 r.innerHTML='<div class="wrap"><div class="pv"><canvas></canvas><div class="info"><b></b><span></span></div><div class="hint">Geser untuk memutar · roda mouse untuk zoom</div></div><div class="side"><div class="head"><h2>🛋️ Toko Furnitur</h2><span class="money"></span><button data-a="t">🚕 Ke toko</button><button data-a="h">🏠 Ke rumah</button><button data-a="x">✕ Tutup (Esc)</button></div><input type="search" placeholder="Cari furnitur… (mis. sofa, lampu, kulkas)"><div class="tabs"></div><div class="grid"></div><div class="pager"></div><div class="detail"></div></div></div>';
 document.body.appendChild(r);
 const q=s=>r.querySelector(s);SH.e={cv:q('canvas'),title:q('.info b'),sub:q('.info span'),money:q('.money'),inp:q('input'),tabs:q('.tabs'),grid:q('.grid'),pager:q('.pager'),detail:q('.detail')};
 q('[data-a=x]').onclick=close;
 q('[data-a=t]').onclick=()=>{if(!pl.car&&!pl.boat&&!pl.ride&&!pl.funRide&&!pl.chairSeat&&!pl.lying)goto(sx,sz+9,Math.PI,'Sampai di Toko Furnitur');else toast('Turun dari kendaraan dulu')};
 q('[data-a=h]').onclick=()=>{if(!pl.car&&!pl.boat&&!pl.ride&&!pl.funRide&&!pl.chairSeat&&!pl.lying)goto(41.8,268,-Math.PI/2,'Sampai di rumah');else toast('Turun dari kendaraan dulu')};
 SH.e.inp.addEventListener('input',()=>{sQ=SH.e.inp.value;sPage=0;shRender()});SH.e.inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')SH.e.inp.blur()});
 const cv=SH.e.cv;
 cv.addEventListener('pointerdown',e=>{SH.drag={x:e.clientX,y:SH.yaw};cv.setPointerCapture(e.pointerId)});
 cv.addEventListener('pointermove',e=>{if(SH.drag)SH.yaw=SH.drag.y+(e.clientX-SH.drag.x)*.012});
 cv.addEventListener('pointerup',()=>SH.drag=null);cv.addEventListener('pointercancel',()=>SH.drag=null);
 cv.addEventListener('wheel',e=>{e.preventDefault();SH.zoom=Math.max(.55,Math.min(1.8,SH.zoom*(e.deltaY>0?1.08:.93)))},{passive:false});
 for(const t of['mousedown','mouseup','click','touchstart','wheel','contextmenu'])r.addEventListener(t,e=>e.stopPropagation(),{passive:true})}
function shInit3D(){if(SH.R!==null)return;
 try{SH.R=new THREE.WebGLRenderer({canvas:SH.e.cv,antialias:true,alpha:true});SH.R.setPixelRatio(Math.min(devicePixelRatio||1,2));SH.R.shadowMap.enabled=true;SH.R.shadowMap.type=THREE.PCFSoftShadowMap}catch(e){SH.R=false;console.warn('[furnitur] pratinjau 3D tidak tersedia',e);return}
 SH.scene=new THREE.Scene();SH.cam=new THREE.PerspectiveCamera(32,1,.05,60);
 SH.scene.add(new THREE.HemisphereLight(0xffffff,0x8a7c66,.72));const d=SH.sun=new THREE.DirectionalLight(0xfff1da,.55);d.position.set(2,4,3);d.castShadow=true;d.shadow.mapSize.set(1024,1024);d.shadow.bias=-.0004;d.shadow.normalBias=.02;d.shadow.radius=4;SH.scene.add(d);const f=new THREE.DirectionalLight(0xdbe7ff,.22);f.position.set(-3,1.5,1);SH.scene.add(f);
 SH.disc=new THREE.Mesh(new THREE.CylinderGeometry(1,1,.04,40),new THREE.MeshLambertMaterial({color:0xcdbd98}));SH.disc.position.y=-.03;SH.disc.receiveShadow=true;SH.scene.add(SH.disc)}
function shShow(id){if(!SH.R)return;if(SH.pivot)SH.scene.remove(SH.pivot);
 const g=model(id),bb=new THREE.Box3().setFromObject(g),c=bb.getCenter(new THREE.Vector3()),z=bb.getSize(new THREE.Vector3());
 g.position.set(-c.x,-bb.min.y,-c.z);const pv=new THREE.Group();pv.add(g);SH.scene.add(pv);SH.pivot=pv;
 SH.rad=Math.max(z.x,z.y,z.z,.3);SH.hgt=z.y;SH.fit=Math.max(.14,z.length()/2);const dr=Math.max(.5,Math.hypot(z.x,z.z)/2+.25);SH.disc.scale.set(dr,1,dr);{const e=Math.max(SH.rad,dr)*1.3,c=SH.sun.shadow.camera;c.left=c.bottom=-e;c.right=c.top=e;c.near=.1;c.far=20;c.updateProjectionMatrix();SH.sun.position.set(2,4,3).normalize().multiplyScalar(Math.max(4,SH.hgt+3))}}
function shLoop(){if(!SH.on)return;SH.raf=requestAnimationFrame(shLoop);const R=SH.R;if(!R)return;
 const w=SH.e.cv.clientWidth,h=SH.e.cv.clientHeight;if(!w||!h)return;const pr=R.getPixelRatio();
 if(SH.e.cv.width!==Math.round(w*pr)||SH.e.cv.height!==Math.round(h*pr)){R.setSize(w,h,false);SH.cam.aspect=w/h;SH.cam.updateProjectionMatrix()}
 const half=Math.atan(Math.tan(SH.cam.fov*Math.PI/360)*Math.min(1,SH.cam.aspect)),dist=SH.fit/Math.sin(half)*1.04*SH.zoom;SH.cam.position.set(0,SH.hgt*.5+dist*.34,dist*.94);SH.cam.lookAt(0,SH.hgt*.47,0);
 if(!SH.drag)SH.yaw+=.006;if(SH.pivot)SH.pivot.rotation.y=SH.yaw;R.render(SH.scene,SH.cam)}
const shDims=id=>{const s=size(id,0);return s.w.toFixed(1)+' × '+s.d.toFixed(1)+' × '+s.h.toFixed(1)+' m'};
function shRender(){const e=SH.e;e.money.textContent='Uangmu: '+rp(money);
 const all=Object.entries(CAT),cats=['Semua',...new Set(all.map(([,v])=>v[3]))];e.tabs.replaceChildren();
 for(const c of cats){const n=c==='Semua'?all.length:all.filter(([,v])=>v[3]===c).length,b=document.createElement('button');b.textContent=c+' ('+n+')';if(c===sCat)b.className='on';b.onclick=()=>{sCat=c;sPage=0;shRender()};e.tabs.appendChild(b)}
 const q=sQ.trim().toLowerCase(),list=all.filter(([id,v])=>(sCat==='Semua'||v[3]===sCat)&&(!q||(v[0]+' '+v[3]).toLowerCase().includes(q)));
 const PG=18,pages=Math.max(1,Math.ceil(list.length/PG));if(sPage>=pages)sPage=pages-1;e.grid.replaceChildren();
 for(const[id,v]of list.slice(sPage*PG,sPage*PG+PG)){const own=inventoryCount('f_'+id)+(wh[id]||0)+placed.filter(p=>p.id===id).length,b=document.createElement('button');b.className='mf-card'+(SH.sel===id?' sel':'');
  const i=document.createElement('i');i.textContent=v[1];const d=document.createElement('div'),n=document.createElement('span'),s=document.createElement('small');n.textContent=v[0];s.textContent=rp(v[2])+(own?'  ·  punya '+own:'');d.append(n,s);b.append(i,d);b.onclick=()=>shPick(id);e.grid.appendChild(b)}
 if(!list.length){const d=document.createElement('div');d.style.cssText='grid-column:1/-1;padding:14px;color:#c3d2e0';d.textContent='Tidak ada furnitur yang cocok.';e.grid.appendChild(d)}
 e.pager.replaceChildren();const mk=(t,dl)=>{const b=document.createElement('button');b.textContent=t;b.disabled=dl<0?sPage===0:sPage>=pages-1;b.onclick=()=>{sPage+=dl;shRender();e.grid.scrollTop=0};return b};
 e.pager.append(mk('◀',-1),document.createTextNode('Halaman '+(sPage+1)+' / '+pages+' · '+list.length+' barang'),mk('▶',1));
 e.detail.replaceChildren();const id=SH.sel;if(!id||!CAT[id])return;const[name,icon,price,cat]=CAT[id],own=inventoryCount('f_'+id)+(wh[id]||0)+placed.filter(p=>p.id===id).length;
 e.title.textContent=icon+' '+name;e.sub.textContent=cat+' · '+shDims(id)+' · '+rp(price)+(own?' · punya '+own:'');
 const t=document.createElement('span');t.textContent=(VERB[kd(id)]?'Bisa: '+VERB[kd(id)]+'. ':'')+'Setelah dibeli masuk Inventaris, lalu pasang di rumah.';t.style.flex='1';
 const buy=document.createElement('button');buy.className='buy';buy.textContent='Beli · '+rp(price);buy.disabled=money<price;
 buy.onclick=()=>{if(money<price)return toast('Uang tidak cukup');money-=price;giveInventoryItem('f_'+id);save();toast(icon+' '+name+' masuk inventaris');beep(880,.1);shRender()};
 e.detail.append(t,buy)}
function shPick(id){SH.sel=id;SH.zoom=1;shShow(id);shRender()}
function showShop(){shBuild();SH.on=true;SH.e.inp.value=sQ;SH.root.style.display='block';{const t=document.getElementById('toast');if(t){t.style.zIndex=1600;t.style.top='auto';t.style.bottom='78px'}}
 shInit3D();if(!SH.sel||!CAT[SH.sel])SH.sel=Object.keys(CAT)[0];shShow(SH.sel);shRender();cancelAnimationFrame(SH.raf);shLoop()}
function hideShop(){if(!SH.on)return;SH.on=false;cancelAnimationFrame(SH.raf);SH.root.style.display='none';const t=document.getElementById('toast');if(t)t.style.top=t.style.bottom=''}

// --- mode penempatan ---
const inHouse=()=>pl.x>H.x0&&pl.x<H.x1&&pl.z>H.z0&&pl.z<H.z1;
function start(id,from,old){close();if(typeof closeInventory==='function'&&inventoryOpen)closeInventory();
 if(!inHouse())return toast('Masuk ke dalam rumah untuk memasang barang');
 if(anim)return;const q=size(id,old?old.r:0),k=Math.max(q.w,q.d)/2+.7;
 cur={id,from,old,r:old?old.r:0,g:model(id,ghostM),ok:false,x:old?old.x:pl.x+Math.sin(pl.ang)*k,z:old?old.z:pl.z+Math.cos(pl.ang)*k,follow:true};S.add(cur.g);
 if(document.exitPointerLock)document.exitPointerLock();toast('Arahkan kursor / ketuk lantai, klik untuk mengunci, panah untuk menggeser halus');keys()}
// perabot bawaan rumah: bisa dipindah/disimpan seperti barang belian
const BAWAAN=[['sofa',35.5,0,264.6,0],['table',35.5,0,262.4,0],['tv',35.5,0,259.8,0],['counter',43,0,259.8,0],['fridge',46.3,0,260.1,0],['table',43.5,0,263.4,0],['chair',42.6,0,264.6,2],['chair',44.4,0,264.6,2],['bath',44.8,0,271.9,0],['toilet',41,0,272,2],['table',36.5,0,270.2,1],['chair',36.5,0,268.6,0],['shelf',29.8,0,261.2,1],['flamp',33.2,0,264.2,0],['plant',39.3,0,272.2,0],
['bed',45,1,268,3],['wardrobe',42.2,1,263.2,0],['chair',32,1,270.8,0],['chair',34.2,1,271.6,0],['shelf',29.7,1,269,1],['table',34.8,1,272.2,0],['pc',34.8,1,272.2,2],['flamp',46.4,1,264,0],
['lounger',32,2,268.4,0],['lounger',32,2,270.6,0],['table',44.5,2,270.4,0],['plant',45.6,2,260.5,0],['plant',45.6,2,271.8,0]];
function end(){S.remove(cur.g);cur=null;syncBoxes();save();keys()}
function confirmPlace(){if(!cur.ok)return toast('Posisi terhalang, geser sedikit');
 if(cur.from==='inv'&&!takeInventoryItem('f_'+cur.id))return end();
 if(cur.from==='wh'){if(!wh[cur.id])return end();wh[cur.id]--}
 const it={id:cur.id,x:cur.g.position.x,y:cur.g.position.y,z:cur.g.position.z,r:cur.r};spawn(it);animate(it);cur.old=null;end()}
function toStore(){wh[cur.id]=(wh[cur.id]||0)+1;if(cur.from==='inv')takeInventoryItem('f_'+cur.id);if(cur.from==='wh')wh[cur.id]--;cur.old=null;toast('📦 Disimpan di gudang');end()}
function cancel(){if(cur.old)spawn(cur.old);cur.old=null;end()}
const rotate=(step=.5)=>{cur.r=(cur.r+step+4)%4};
addEventListener('wheel',e=>{if(!cur||e.target.tagName!=='CANVAS')return;e.preventDefault();e.stopImmediatePropagation();rotate(e.deltaY>0?.5:-.5)},{capture:true,passive:false});
// putar barang yang sudah terpasang, tanpa masuk mode geser
function turn(it){const r=(it.r+.5)%4,q=size(it.id,r),f=CAT[it.id][5];
 if(it.b)it.b.h=-1;
 const bad=it.x-q.w/2<H.x0||it.x+q.w/2>H.x1||it.z-q.d/2<H.z0||it.z+q.d/2>H.z1||(!['flat','ceil','small'].includes(f)&&B.some(b=>b.h>it.y+.05&&(b.y0||0)<it.y+q.h&&b.x0<it.x+q.w/2-.15&&b.x1>it.x-q.w/2+.15&&b.z0<it.z+q.d/2-.15&&b.z1>it.z-q.d/2+.15));
 if(bad){if(it.b)it.b.h=it.b.on;return toast('Tidak cukup ruang untuk memutar, geser dulu')}
 it.r=r;it.g.rotation.y=r*Math.PI/2;collide(it);save();beep(600,.05)}
function preview(t){const s=size(cur.id,cur.r),f=CAT[cur.id][5],q=v=>Math.round(v*10)/10;
 const snap=(v,h,a,b)=>v-h<a+.45?a+h+.12:v+h>b-.45?b-h-.12:q(v);
 const x=snap(cur.x,s.w/2,H.x0,H.x1),z=snap(cur.z,s.d/2,H.z0,H.z1);
 let y=FLOORS.reduce((a,v)=>pl.y>=v-.4?v:a,FLOORS[0]);
 if(f==='small')for(const p of placed){const a=size(p.id,p.r);if(CAT[p.id][5]==='surf'&&Math.abs(p.y-y)<.1&&Math.abs(x-p.x)<a.w/2&&Math.abs(z-p.z)<a.d/2)y=p.y+.8}
 const inside=x-s.w/2>H.x0+.1&&x+s.w/2<H.x1-.1&&z-s.d/2>H.z0+.1&&z+s.d/2<H.z1-.1;
 const stair=[[29.4,31.6,263.5,271.5],[33,41,259.4,261.6]].some(([a,b,c,d])=>x+s.w/2>a&&x-s.w/2<b&&z+s.d/2>c&&z-s.d/2<d);
 const hit=f!=='flat'&&f!=='ceil'&&B.some(b=>b.h>y+.05&&(b.y0||0)<y+s.h&&b.x0<x+s.w/2-.03&&b.x1>x-s.w/2+.03&&b.z0<z+s.d/2-.03&&b.z1>z-s.d/2+.03);
 cur.ok=inside&&!hit&&!stair;ghostM.color.setHex(cur.ok?0x35ff6a:0xff4d4d);ghostM.opacity=.38+Math.sin(t/160)*.14;
 cur.g.position.set(x,y,z);cur.g.rotation.y=cur.r*Math.PI/2}
// arahkan dengan kursor/sentuhan, geser halus dengan panah
const ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitP=new THREE.Vector3();
function aim(e){plane.constant=-FLOORS.reduce((a,v)=>pl.y>=v-.4?v:a,FLOORS[0]);ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},C);
 if(ray.ray.intersectPlane(plane,hitP)&&Math.hypot(hitP.x-pl.x,hitP.z-pl.z)<9){cur.x=hitP.x;cur.z=hitP.z}}
let down=null;
addEventListener('pointermove',e=>{if(cur&&cur.follow&&e.pointerType==='mouse'&&e.target.tagName==='CANVAS')aim(e)},true);
addEventListener('pointerdown',e=>{if(cur&&e.target.tagName==='CANVAS')down=[e.clientX,e.clientY]},true);
addEventListener('pointerup',e=>{if(!cur||!down||e.target.tagName!=='CANVAS')return;if(Math.hypot(e.clientX-down[0],e.clientY-down[1])<8){if(e.pointerType==='mouse')cur.follow=!cur.follow;else cur.follow=false;aim(e)}down=null},true);
addEventListener('click',e=>{if(cur&&e.target.tagName==='CANVAS')e.stopImmediatePropagation()},true);
function nudge(a,b){const d=C.getWorldDirection(new THREE.Vector3()),ax=Math.abs(d.x)>Math.abs(d.z),fx=ax?Math.sign(d.x):0,fz=ax?0:Math.sign(d.z);
 cur.follow=false;cur.x=cur.g.position.x+(fx*a-fz*b)*.1;cur.z=cur.g.position.z+(fz*a+fx*b)*.1}
// animasi menaruh: karakter berjongkok, barang turun lalu memantul
let anim=null;
function animate(it){anim={it,t:performance.now()};it.g.position.y+=.9;pl.ang=Math.atan2(it.x-pl.x,it.z-pl.z);pl.g.rotation.y=pl.ang;
 const ring=new THREE.Mesh(new THREE.RingGeometry(.8,1,32),new THREE.MeshBasicMaterial({color:0x35ff6a,transparent:true,side:THREE.DoubleSide,depthWrite:false}));ring.rotation.x=-Math.PI/2;ring.position.set(it.x,it.y+.04,it.z);S.add(ring);anim.ring=ring;beep(520,.08)}
function animTick(){if(!anim)return;const{it,ring}=anim,k=Math.min(1,(performance.now()-anim.t)/1100),drop=Math.min(1,k/.6),land=Math.max(0,(k-.6)/.4),bounce=Math.sin(land*Math.PI)*.12;
 it.g.position.y=it.y+.9*(1-drop*drop);it.g.scale.set(1+bounce,1-bounce,1+bounce);
 const q=size(it.id,it.r),r=Math.max(q.w,q.d)/2+.2;ring.scale.setScalar(r*(.6+land));ring.material.opacity=1-land;
 const u=pl.g.userData,c=Math.sin(k*Math.PI),body=pl.g.children[0];
 u.hL.rotation.x=u.hR.rotation.x=-.9*c;u.kL.rotation.x=u.kR.rotation.x=1.6*c;u.sL.rotation.x=u.sR.rotation.x=-1.4*c;body.position.y=-.32*c;body.rotation.x=.25*c;
 if(k===1){it.g.scale.set(1,1,1);it.g.position.y=it.y;S.remove(ring);body.position.y=0;body.rotation.x=0;resetHumanPose(pl.g);anim=null;beep(880,.1)}}
P3.post.push(()=>{animTick();useTick();shopTick(performance.now())});
// --- memakai barang ---
let use=null;
const near=id=>placed.find(p=>kd(p.id)===id&&Math.abs(p.y-pl.y)<1.6&&Math.hypot(p.x-pl.x,p.z-pl.z)<2.6);
const awake=()=>st==='play'&&!HOME.sleeping&&!pl.car&&!shopOpen;
homeNearBed=()=>{const b=awake()&&near('bed');if(b){HOME.bed.x=b.x;HOME.bed.z=b.z}return!!b};
homeNearWard=()=>!!(awake()&&near('wardrobe'));
const lampL=new THREE.PointLight(0xffd9a0,0,7,2);S.add(lampL);let lit=null;
const VERB={sofa:'Duduk',chair:'Duduk',lounger:'Berjemur',toilet:'Pakai',rug:'Duduk lesehan',bath:'Mandi',bed:'Tidur',wardrobe:'Ganti baju',fridge:'Makan',table:'Makan',counter:'Masak & makan',shelf:'Baca',flamp:'Nyala/mati',tlamp:'Nyala/mati',hlamp:'Nyala/mati',tv:'Nyala/mati',ps:'Main',pc:'Main',laptop:'Main',plant:'Siram'};
function stand(){if(!use)return;pl.x=use.px;pl.z=use.pz;pl.g.position.y=pl.y;pl.g.children[0].position.y=0;resetHumanPose(pl.g);use=null;sig=''}
function act(it){const id=kd(it.id);
 if(['sofa','chair','lounger','toilet','rug','bath'].includes(id)){use={it,px:pl.x,pz:pl.z};if(id==='bath'){healHP(10);toast('🛁 Segar! HP bertambah')}beep(440,.1)}
 else if(id==='bed')homeSleep();else if(id==='wardrobe')openWardrobe();
 else if(['fridge','table','counter'].includes(id))open('food');
 else if(['ps','pc','laptop'].includes(id))open('game');
 else if(id==='shelf')toast(['📖 Konon kunci harta disimpan di tempat tinggi...','📖 Atlantis hanya terbuka menjelang fajar...','📖 Resep hari ini: nasi goreng kampung'][Math.random()*3|0]);
 else if(id==='plant'){it.g.scale.multiplyScalar(it.g.scale.x<1.25?1.06:1);beep(700,.15);toast('💧 Tanaman disiram')}
 else{it.off=!it.off;it.g.traverse(o=>{if(o.userData.on)o.material=it.off?o.userData.off:o.userData.on});if(id.includes('lamp'))lit=it.off?null:it;beep(it.off?250:600,.05)}}
function extra(){
 if(panel==='food'){const f=inventory.filter(i=>inventoryCatalog[i.id].type==='food');for(const i of f)box.append(btn('🍽️ '+inventoryCatalog[i.id].name+' ×'+i.qty,()=>{consumeFood(i.id);render()}));
  box.append(btn('Camilan dari dapur (Rp 10.000)',()=>{if(money<10000)return toast('Uang tidak cukup');money-=10000;healHP(15);beep(660,.1);toast('😋 HP +15');render()}))}
 else{let n=0;const end_=Date.now()+20000,info=el('div','margin:8px 0','Tekan bola secepatnya! (20 detik)'),area=el('div','position:relative;height:220px;background:#0b1622;border-radius:10px'),ball=el('button','position:absolute;left:45%;top:40%;font-size:28px;background:none;border:0;cursor:pointer','⚽');
  ball.onclick=()=>{if(Date.now()>end_){info.textContent='Waktu habis! Skor akhir: '+n;return}info.textContent='Skor: '+ ++n;beep(500+n*20,.05);ball.style.left=Math.random()*85+'%';ball.style.top=Math.random()*80+'%'};area.append(ball);box.append(info,area)}}
function useTick(){if(lit&&placed.includes(lit)){lampL.position.set(lit.x,lit.y+(CAT[lit.id][5]==='ceil'?2.7:1.4),lit.z);lampL.intensity=1.1}else lampL.intensity=0;
 for(const p of placed)if(p.id==='tv'&&!p.off){const c=p.g.children.find(o=>o.userData.tv);if(c&&!c.userData.own){c.material=c.material.clone();c.userData.own=1;c.userData.on=c.material}if(c)c.material.color.setHSL((performance.now()/6000)%1,.55,.82)}
}
function poseTick(){if(!use)return;if(!placed.includes(use.it))return stand();
 const it=use.it,a=it.r*Math.PI/2,u=pl.g.userData,off={sofa:.12,chair:.04,toilet:.08}[kd(it.id)]||0,x=it.x+Math.sin(a)*off,z=it.z+Math.cos(a)*off;
 pl.x=x;pl.z=z;pl.vy=0;pl.mvx=pl.mvz=0;pl.amp=0;pl.ang=a;pl.g.visible=true;pl.g.position.set(x,it.y,z);pl.g.rotation.set(0,a,0);
 const kid=kd(it.id),lie=kid==='bath'||kid==='lounger';
 sit(pl.g,it.y+{sofa:.48,chair:.55,toilet:.42,lounger:.38,rug:.12,bath:.25}[kid],lie?.15:kid==='rug'?2.5:1.6);
 if(lie)u.hL.rotation.x=u.hR.rotation.x=-1.5}
{const draw=PERF3.render;PERF3.render=(...args)=>{poseTick();return draw.apply(PERF3,args)}}
const nearPlaced=()=>{let best=null,m=2.1;for(const p of placed){const d=Math.hypot(p.x-pl.x,p.z-pl.z)+(kd(p.id)==='rug'?.8:0)-(CAT[p.id][5]==='small'?.2:0);if(Math.abs(p.y-pl.y)<1.6&&d<m){m=d;best=p}}return best};
const nearShop=()=>inShop();
let sig='';
function keys(){const busy=awayOpen||mapOpen||inventoryOpen||shopOpen||!!panel,on=st==='play'&&!busy&&!pl.car&&!cur&&!anim&&!use;let list=[],near=null;
 if(st==='play'&&!busy&&use)list=[['Berdiri (E)',stand]];
 else if(st==='play'&&!busy&&cur)list=[['✔ Pasang (Enter)',confirmPlace],['⬆',()=>nudge(1,0)],['⬇',()=>nudge(-1,0)],['⬅',()=>nudge(0,-1)],['➡',()=>nudge(0,1)],['↻ Putar (R)',()=>rotate()],['📦 Gudang (G)',toStore],['✕ Batal (Esc)',cancel]];
 else if(on){if(nearShop())list.push(['🛋️ Belanja perabot (K)',()=>open('shop')]);
  if(inHouse()){near=nearPlaced();list.push(['📦 Inventaris & Gudang (I)',()=>open('stock')]);
   if(near)list.push([(VERB[kd(near.id)]||'Gunakan')+' · '+CAT[near.id][0]+' (E)',()=>act(near)],['↻ Putar (R)',()=>turn(near)],['✥ Geser '+CAT[near.id][0]+' (L)',()=>{despawn(near);start(near.id,'move',near)}])}}
 const s=list.map(a=>a[0]).join()+(near?near.x+','+near.z:'');if(s===sig)return;sig=s;bar.textContent='';for(const[t,fn]of list)bar.appendChild(btn(t,fn,true));bar.style.opacity=(near||cur||use)?'1':'.4'}
addEventListener('keydown',e=>{if(st!=='play'||/INPUT|TEXTAREA/.test(e.target.tagName))return;
 const eat=()=>{e.preventDefault();e.stopImmediatePropagation()};
 if(panel){if(e.code==='Escape'){eat();close()}return}
 if(cur){const f={ArrowUp:()=>nudge(1,0),ArrowDown:()=>nudge(-1,0),ArrowLeft:()=>nudge(0,-1),ArrowRight:()=>nudge(0,1),Enter:confirmPlace,KeyR:()=>rotate(),KeyG:toStore,Escape:cancel}[e.code];if(f){eat();if(!e.repeat||e.code.startsWith('Arrow'))f()}return}
 const i={KeyK:'Belanja',KeyI:'Inventaris',KeyL:'Geser',KeyE:'(E)',KeyU:'(E)',KeyR:'Putar'}[e.code],b=i&&[...bar.children].find(c=>c.textContent.includes(i));if(b){eat();if(!e.repeat)b.click()}},true);

// --- inventaris bawaan game + muat simpanan ---
for(const id in CAT)inventoryCatalog['f_'+id]={name:CAT[id][0],icon:CAT[id][1],type:'furni',price:CAT[id][2]};
const oldActions=wheelActions;wheelActions=(item,def)=>def&&def.type==='furni'?[['Pasang',()=>start(item.id.slice(2),'inv')],['Ke gudang',()=>{const id=item.id.slice(2);if(takeInventoryItem(item.id)){wh[id]=(wh[id]||0)+1;syncBoxes();save();renderWheel()}}]]:oldActions(item,def);
// bersihkan sisa perabot bawaan (mis. Index.html versi lama masih terpakai) sebelum barang dimuat
let lama=false;
{const F=H.F1,pas=(v,w)=>Math.abs(v-w)<.02,
 pos=[[35.5,.6,264.6],[35.5,.35,262.4],[35.5,.45,259.6],[35.5,1.5,259.45],[43,.57,259.8],[42,1.05,259.8],[46.3,1.12,260.1],[43.5,.57,263.4],[42.6,.37,264.6],[44.4,.37,264.6],[45.2,.42,271.9],[41,.42,272],[43.2,.57,272.5],[29.6,F+1.1,269],[33,F+.25,270],[45.1,F+.3,268],[46.75,F+.7,268],[44.5,F+.6,268],[46.1,F+.64,268],[42.2,F+1.1,263.2],[41.6,F+1.1,263.57],[42.8,F+1.1,263.57],[42.08,F+1.1,263.63],[42.32,F+1.1,263.63],[42.2,F+2.24,263.2],[46.4,F+.3,266.2]];
 for(const o of H.all||[]){const q=o.position;if(pos.some(c=>pas(q.x,c[0])&&pas(q.y,c[1])&&pas(q.z,c[2]))){o.visible=false;if(pas(q.x,35.5)&&pas(q.z,264.6))lama=true}}
 if(lama)for(const b of B){const x=(b.x0+b.x1)/2,z=(b.z0+b.z1)/2;if([[35.5,264.6],[43,259.8],[46.3,260.1],[43.5,263.4],[45.2,271.9],[41,272],[29.6,269],[45.1,268],[42.2,263.2]].some(c=>pas(x,c[0])&&pas(z,c[1])))b.h=-1}}
try{const d=JSON.parse(localStorage.getItem(KEY)||'{}');wh=d.wh||{};for(const id in d.inv||{})if(CAT[id])giveInventoryItem('f_'+id,d.inv[id]);for(const[id,x,y,z,r]of d.list||[])if(CAT[id])spawn({id,x,y,z,r});if(!d.v2){for(const[id,x,f,z,r]of BAWAAN)spawn({id,x,y:FLOORS[f]+(id==='pc'?.8:0),z,r});save()}
 else if(!d.v3){/* migrasi: sofa lama (mbox melayang) sudah dihapus; pastikan sofa ruang tamu ada sebagai perabot nyata */
  if(!placed.some(p=>p.id==='sofa')&&!(wh.sofa>0)&&!inventoryCount('f_sofa')){const[id,x,f,z,r]=BAWAAN[0];spawn({id,x,y:FLOORS[f],z,r})}
  save()}}catch(e){console.warn('[FURNITUR] simpanan rusak',e)}
syncBoxes();
let tick=0;(function loop(t){requestAnimationFrame(loop);if(cur){if(st!=='play'||!inHouse())cancel();else preview(t)}if(++tick%8===0){keys();if(lama&&st==='play'){lama=false;toast('⚠️ Index.html lama masih terpakai — ganti dengan yang terbaru')}}})(0);
P3.showPOI({id:'furnitur',n:'Toko Furnitur',e:'🛋️',x:sx,z:sz+9});
window.FURNI={toko:[sx,sz]};
console.log('[FURNITUR] toko di',sx,sz);
})();
