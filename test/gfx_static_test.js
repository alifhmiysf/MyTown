/* Uji statis + simulasi kode asli (Tahap E): konsistensi grafis keempat halaman & pemetaan Index4. Jalankan: node test/gfx_static_test.js */
const fs=require('fs'),path=require('path');const P=f=>fs.readFileSync(path.join(__dirname,'..','public',f),'utf8');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const pages={'Index.html':P('Index.html'),'index2.html':P('index2.html'),'index3.html':P('index3.html'),'Index4.html':P('Index4.html')};
const cnt=(s,re)=>(s.match(re)||[]).length;
for(const[f,s]of Object.entries(pages)){
 ok(cnt(s,/<script[^>]*src="mytown-perf\.js"/g)===1,f+': tepat 1 tag mytown-perf.js (tanpa duplikasi)');
 ok(cnt(s,/<script[^>]*src="mytown-controls\.js"/g)===1&&cnt(s,/<script[^>]*src="mytown-prof\.js"/g)===1,f+': controls & prof tetap terpasang (Tahap B/D utuh)');
 const order=['mytown-controls.js','mytown-prof.js','mytown-perf.js'].map(n=>s.indexOf('src="'+n+'"'));ok(order[0]<order[1]&&order[1]<order[2],f+': urutan muat controls < prof < perf');
 const r=cnt(s,/new THREE\.WebGLRenderer\(/g);ok(f==='Index.html'?r===2:r===1,f+': jumlah WebGLRenderer = '+r+(f==='Index.html'?' (utama + pratinjau mini pvShow, sudah ada sebelumnya)':' (tidak ada renderer ganda)'));
}
ok(!/localStorage\.(setItem|getItem)\('myTownGfx'/.test(pages['index2.html']+pages['index3.html']),'index2/index3: tidak ada penyimpanan grafis sendiri (hanya mytown-perf.js)');
ok(cnt(pages['Index4.html'],/localStorage\.setItem\('myTownGfx'/g)===1,'Index4: jalur lama cycGfx masih ada sebagai cadangan jika MT_PERF tak termuat; jalur utama lewat MT_PERF');
// pemetaan Index4: Q[0]=LOW .. Q[2]=HIGH vs MT_PERF tier 0=HIGH .. 2=LOW
const s4=pages['Index4.html'];const a=s4.indexOf("if(window.MT_PERF){$('gfx').value=2-MT_PERF.tier;"),b=s4.indexOf("gp()})}",a);ok(a>0&&b>a,'Index4: blok sinkron MT_PERF ditemukan');
const code=s4.slice(a,b+7);
for(const[tier,expect]of[[0,2],[1,1],[2,0]]){
 const sel={value:'1'},calls=[];let sub=null;const MT_PERF={tier,onChange(f){sub=f}};const $=id=>sel;let state='pause';const applyGfx=()=>calls.push('apply'),gp=()=>calls.push('gp');
 new Function('window','$','MT_PERF','state','applyGfx','gp',code)({MT_PERF},$,MT_PERF,state,applyGfx,gp);
 ok((sel.value|0)===expect,'Index4: MT_PERF tier '+tier+' -> Q['+expect+'] ('+['LOW','MEDIUM','HIGH'][expect]+')');
 sub({tier:(tier+1)%3});const exp2=2-((tier+1)%3);ok((sel.value|0)===exp2&&calls.includes('apply'),'Index4: perubahan saat pause -> Q['+exp2+'] dan applyGfx() dipanggil');
}
// default MEDIUM & rekomendasi tidak memaksa
const perf=P('mytown-perf.js');ok(/tier=pref\?MAP\[pref\]:1/.test(perf),'mytown-perf.js: bawaan MEDIUM bila belum ada pilihan');ok(!/P\.tier=auto\?detect\(\)/.test(perf),'mytown-perf.js: deteksi otomatis tidak lagi memaksa tier');
// batas resolusi adaptif tetap ada
ok(/SCALE=\[1,\.9,\.8,\.7\]/.test(perf)&&/min:1,|min:\.85|min:\.75/.test(perf),'resolusi adaptif: batas bawah (min) & langkah SCALE tidak diubah');
console.log(fails?('\n'+fails+' GAGAL'):'\nSEMUA LULUS (statis + simulasi kode asli; bukan uji browser pada game sungguhan)');process.exit(fails?1:0);
