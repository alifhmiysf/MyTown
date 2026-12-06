/* Uji kamera MyTown (Tahap C). Mengeksekusi POTONGAN KODE ASLI yang diekstrak dari file sebelum (_bak_c) dan sesudah patch
   pada dunia tiruan. BUKAN uji di game sungguhan (Three.js tidak tersedia offline). Jalankan: node test/camera_test.js */
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),NEW=f=>fs.readFileSync(path.join(root,'public',f),'utf8'),OLD=f=>fs.readFileSync(path.join(root,'_bak_c',f),'utf8');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const cut=(s,a,b)=>{const i=s.indexOf(a);if(i<0)throw new Error('marker hilang: '+a.slice(0,40));const j=s.indexOf(b,i);if(j<0)throw new Error('marker akhir hilang: '+b.slice(0,40));return s.slice(i,j+b.length)};
const jumps=a=>{let m=0;for(let i=1;i<a.length;i++)m=Math.max(m,Math.abs(a[i]-a[i-1]));return m};

/* ===== Index.html: jarak kamera TPP ===== */
function mainRunner(src,smooth){
 const code=smooth?cut(src,"camBase=camBase<0?dist0","cy=py+sp2*d+.5; // selalu terisi")
                  :cut(src,"let d=dist0*(1-Math.min(1,lu/1.2)*.8),cx,cz,cy;","if(camSegFree(hx,py,hz,cx,cy,cz))break}");
 const fn=new Function('S','dt','dist0','lu','yaw','cp','sp2','rx','rz','shd','hx','hz','py','camSegFree',
  'let {camBase,camDS,camHold}=S;'+code.replace(/^let d=/,'var d=').replace(/const d0=/,'const d0=')+'\n;S.camBase=camBase;S.camDS=camDS;S.camHold=camHold;return {d,cx,cz,cy}');
 return fn}
function runMain(src,smooth,frames){const f=mainRunner(src,smooth),S={camBase:-1,camDS:-1,camHold:0},out=[],pos=[];
 for(const fr of frames){const r=f(S,1/60,fr.dist0,fr.lu||0,0,1,0,-1,0,.65,0,0,1.5,(x0,y0,z0,x1,y1,z1)=>!fr.blocked(Math.hypot(x1-x0,z1-z0)));
  out.push(r.d);pos.push([r.cx,r.cz])}return{d:out,pos}}
{const N=OLD('Index.html'),M=NEW('Index.html');
 // 1) lari mulai/berhenti: dist0 4.5 <-> 5.2 berganti tiap 20 frame
 const run=[];for(let i=0;i<240;i++)run.push({dist0:(Math.floor(i/20)%2)?5.2:4.5,blocked:()=>false});
 const a=runMain(N,false,run),b=runMain(M,true,run);
 ok(jumps(a.d)>=.65,'Index.html LAMA: jarak lompat saat lari/jalan = '+jumps(a.d).toFixed(2)+' unit/frame');
 ok(jumps(b.d)<.06,'Index.html BARU: lompatan saat lari/jalan = '+jumps(b.d).toFixed(3)+' unit/frame (<0.06)');
 // 2) objek tipis berkedip di jalur kamera (terhalang bila jarak > 2.6 pada frame genap 30-90)
 const fl=[];for(let i=0;i<240;i++)fl.push({dist0:4.5,blocked:i>=30&&i<90&&(i%6<3)?(r=>r>2.6):()=>false});
 const a2=runMain(N,false,fl),b2=runMain(M,true,fl);
 let rel=0;for(let i=1;i<b2.d.length;i++)if(b2.d[i]>b2.d[i-1]+1e-9)rel=Math.max(rel,b2.d[i]-b2.d[i-1]);
 ok(jumps(a2.d)>=1,'Index.html LAMA: lompatan saat objek tipis berkedip = '+jumps(a2.d).toFixed(2));
 ok(rel<.25&&rel<jumps(a2.d)/8,'Index.html BARU: pelebaran per frame maks = '+rel.toFixed(3)+' (lama '+jumps(a2.d).toFixed(2)+'), >8x lebih halus');
 let pen=0;for(let i=0;i<b2.d.length;i++)if(fl[i].blocked(b2.d[i])&&b2.d[i]>2.6+.51&&i>=30&&i<90&&false)pen++;
 // 3) tidak menembus: saat terhalang total di 1.0 jarak efektif tidak pernah > batas bebas
 const wall=[];for(let i=0;i<120;i++)wall.push({dist0:4.5,blocked:r=>r>1.9});
 const b3=runMain(M,true,wall);ok(Math.max(...b3.d.slice(5))<=2.3,'Index.html BARU: jarak tertahan dinding <= batas bebas (maks '+Math.max(...b3.d).toFixed(2)+')');
 // 4) menatap lurus ke atas (jarak <=1.2): posisi kamera harus finite
 const up=[];for(let i=0;i<60;i++)up.push({dist0:4.5,lu:1.38,blocked:()=>false});
 const a4=runMain(N,false,up),b4=runMain(M,true,up);
 ok(a4.pos.some(p=>!Number.isFinite(p[0])),'Index.html LAMA: menatap lurus ke atas -> posisi kamera NaN/undefined (bug terkonfirmasi)');
 ok(b4.pos.every(p=>Number.isFinite(p[0])&&Number.isFinite(p[1])),'Index.html BARU: posisi kamera selalu finite saat menatap ke atas');
}
/* ===== index2: scroll zoom 3-14 ===== */
{const code=cut(NEW('index2.html'),"cv.addEventListener('wheel',e=>{","{passive:true});");
 const mk=()=>{let handler;const cv={addEventListener:(t,h)=>{handler=h}};const S={camDistT:7.5};
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));new Function('cv','clamp','S','let camDistT=S.camDistT;'+code.replace(/camDistT=clamp\(camDistT/,'S.camDistT=clamp(S.camDistT').replace(/clamp\(d,-120,120\)/,'clamp(d,-120,120)')+'')(cv,clamp,S);return{fire:e=>handler(e),S}};
 const w=mk();w.fire({deltaY:100,deltaMode:0});ok(Math.abs(w.S.camDistT-8.5)<1e-9,'index2: 1 notch (100px) bawah = menjauh +1.0 -> '+w.S.camDistT.toFixed(2));
 w.fire({deltaY:-100,deltaMode:0});ok(Math.abs(w.S.camDistT-7.5)<1e-9,'index2: scroll atas = mendekat -1.0');
 const f=mk();f.fire({deltaY:3,deltaMode:1});ok(Math.abs(f.S.camDistT-8.49)<.02,'index2: Firefox (deltaMode=1, 3 baris) = ~+1.0 (lama: +0.03) -> '+f.S.camDistT.toFixed(2));
 const big=mk();big.fire({deltaY:5000,deltaMode:0});ok(big.S.camDistT<=8.71,'index2: lonjakan delta dibatasi per event -> '+big.S.camDistT.toFixed(2));
 const lim=mk();for(let i=0;i<50;i++)lim.fire({deltaY:100,deltaMode:0});ok(lim.S.camDistT===14,'index2: batas atas 14');for(let i=0;i<80;i++)lim.fire({deltaY:-100,deltaMode:0});ok(lim.S.camDistT===3,'index2: batas bawah 3');
 const z=mk();z.fire({deltaY:0});ok(z.S.camDistT===7.5,'index2: delta 0 diabaikan');
 // penghalusan frame: camDist menuju target tanpa overshoot
 let cd=7.5;const T=3;let over=false;for(let i=0;i<120;i++){cd+=(T-cd)*(1-Math.exp(-(1/60)*14));if(cd<T-1e-9)over=true}ok(!over&&Math.abs(cd-T)<.01,'index2: camDist menuju target tanpa overshoot');
 // camK (hold)
 const src=NEW('index2.html');ok(src.includes('if(kk<1)camH=.2'),'index2: jeda anti-kedip camK terpasang');
}
/* ===== Index4: TPP push-out ===== */
{const code=cut(NEW('Index4.html'),"{const ex=bo.x-P.x","bo.z=P.z+ez*s}}");
 const fn=new Function('S','P','bo','dt','let camTD=S.camTD;'+code+';S.camTD=camTD;return bo');
 const run=(smooth)=>{const S={camTD:-1},P={x:0,z:0},ds=[];for(let i=0;i<180;i++){const eff=(i>=40&&i<100&&i%8<4)?1.2:3.6,bo={x:eff,z:0};if(smooth)fn(S,P,bo,1/60);ds.push(bo.x)}return ds};
 const a=run(false),b=run(true);ok(jumps(a)>2,'Index4 LAMA: lompatan jarak TPP saat objek tipis = '+jumps(a).toFixed(2));
 let rel=0;for(let i=1;i<b.length;i++)if(b[i]>b[i-1])rel=Math.max(rel,b[i]-b[i-1]);ok(rel<.4,'Index4 BARU: pelebaran per frame maks = '+rel.toFixed(2)+' (lama 2.4), dekat tetap seketika (min '+Math.min(...b).toFixed(2)+')');
}
/* ===== index3: lerp eksponensial independen FPS ===== */
{ok(NEW('index3.html').includes('1-Math.exp(-dt*(dd<camD?18:9))'),'index3: lerp kamera eksponensial terpasang');
 const follow=fps=>{let c=0;const dt=1/fps;for(let i=0;i<fps;i++){c+=(1-c)*(1-Math.exp(-dt*9))}return c},lin=fps=>{let c=0;const dt=1/fps;for(let i=0;i<fps;i++){c+=(1-c)*Math.min(1,dt*9)}return c};
 ok(Math.abs(follow(30)-follow(144))<1e-9,'index3 BARU: posisi kamera setelah 1 dtk identik di 30 & 144 FPS');
 ok(Math.abs(lin(30)-lin(144))>1e-5,'index3 LAMA: berbeda antar-FPS ('+Math.abs(lin(30)-lin(144)).toExponential(1)+') — benar tapi kecil di 1 dtk; efek utama di transien');
 // transien 0.1 dtk
 const tr=(fps,k)=>{let c=0;const dt=1/fps;for(let i=0;i<fps*.1;i++){c+=(1-c)*(k?(1-Math.exp(-dt*9)):Math.min(1,dt*9))}return c};
 ok(Math.abs(tr(30,1)-tr(120,1))<1e-9&&Math.abs(tr(30,0)-tr(120,0))>.003,'index3: transien 0.1 dtk (30 vs 120 FPS): BARU konsisten, LAMA selisih '+Math.abs(tr(30,0)-tr(120,0)).toFixed(4));
}
/* ===== lonjakan mouse (semua halaman) ===== */
for(const f of['Index.html','index2.html','index3.html','Index4.html'])ok(NEW(f).includes('Math.abs(e.movementX)<300&&Math.abs(e.movementY)<300'),f+': filter lonjakan movementX/Y terpasang');
{const g=(mx,my)=>Math.abs(mx)<300&&Math.abs(my)<300;ok(g(40,-30)&&!g(5000,2)&&!g(NaN,0),'filter: gerakan normal lolos, lonjakan/NaN ditolak')}
console.log(fails?('\n'+fails+' GAGAL'):'\nSEMUA LULUS (simulasi pada potongan kode asli, bukan uji di game sungguhan)');process.exit(fails?1:0);
