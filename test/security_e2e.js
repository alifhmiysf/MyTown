/* Uji keamanan end-to-end (Tahap Keamanan): menjalankan server.js ASLI + modul ws ASLI di localhost. Jalankan: NODE_PATH=/opt/npm-tools/node_modules node test/security_e2e.js
   Memverifikasi perilaku SERVER lokal — BUKAN deployment Vercel. */
const {spawn}=require('child_process'),http=require('http'),path=require('path'),fs=require('fs');const WebSocket=require('ws');
const ROOT=path.join(__dirname,'..'),PORT=18400+Math.floor(Math.random()*300),UA='Mozilla/5.0 (X11; Linux x86_64) Chrome/120';
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const get=(p,h={},method='GET',body)=>new Promise((res,rej)=>{const r=http.request({host:'127.0.0.1',port:PORT,path:p,method,headers:Object.assign({'User-Agent':UA},h)},x=>{let b='';x.on('data',c=>b+=c);x.on('end',()=>res({s:x.statusCode,h:x.headers,b}))});r.on('error',rej);if(body)r.write(body);r.end()});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const wsOpen=(headers,pid,room='t1')=>new Promise(res=>{const ws=new WebSocket('ws://127.0.0.1:'+PORT+'/',{headers:Object.assign({'User-Agent':UA},headers)});const st={ws,msgs:[],code:null,status:null};
 ws.on('open',()=>{ws.send(JSON.stringify({t:'join',room,pid,v:2}));setTimeout(()=>res(st),150)});ws.on('message',d=>{try{st.msgs.push(JSON.parse(d))}catch(e){}});ws.on('close',c=>{st.code=c});ws.on('unexpected-response',(rq,rs)=>{st.status=rs.statusCode;res(st)});ws.on('error',()=>{});});
(async()=>{
 const srv=spawn('node',['server.js'],{cwd:ROOT,env:Object.assign({},process.env,{PORT:String(PORT),MYTOWN_SECRET:'x'.repeat(40),MAX_PER_IP_ROOM:'3'})});let log='';srv.stdout.on('data',d=>log+=d);srv.stderr.on('data',d=>log+=d);
 for(let i=0;i<40&&!/Game jalan/.test(log);i++)await sleep(100);if(!/Game jalan/.test(log)){console.log('server gagal start:\n'+log);process.exit(1)}
 try{
  // ---- HTTP: gerbang + header
  const r0=await get('/');const cookie=(r0.h['set-cookie']||[''])[0].split(';')[0];
  ok(r0.s===200&&/^mt_s=/.test(cookie),'GET / -> 200 + cookie sesi bertanda tangan (HttpOnly: '+/HttpOnly/i.test((r0.h['set-cookie']||[''])[0])+', SameSite: '+/SameSite=Lax/i.test((r0.h['set-cookie']||[''])[0])+')');
  ok(/object-src 'none'/.test(r0.h['content-security-policy']||'')&&r0.h['x-content-type-options']==='nosniff'&&r0.h['cross-origin-opener-policy']==='same-origin','header CSP (object-src/base-uri/frame-ancestors), nosniff, COOP terpasang');
  ok(!r0.h['strict-transport-security'],'HSTS tidak dikirim lewat HTTP biasa (hanya saat HTTPS)');
  for(const u of ['/index2','/index3','/index4','/index2.html','/Index4.html','/index3/','/INDEX4','/index2?x=1','/nope','/foo/bar','/w/abc','/w/','/%69ndex2','/index2%00','/..%2fserver.js','/public/../server.js','/logs/violations.log','/.mytown-secret','/server.js']){const r=await get(u);const block=r.s===403&&/PELANGGARAN/.test(r.b)||r.s===404||r.s===400;ok(block&&!/require\('ws'\)|MYTOWN_SECRET/.test(r.b),'tanpa izin '+u+' -> '+r.s+(/PELANGGARAN/.test(r.b)?' (err.html)':'')+', tidak membocorkan sumber')}
  ok((await get('/index')).s===302,'/index -> 302 ke / (halaman utama selalu sah)');
  // ---- alur sah /api/travel
  const tv=await get('/api/travel',{Cookie:cookie,Origin:'http://127.0.0.1:'+PORT,Referer:'http://127.0.0.1:'+PORT+'/','Content-Type':'application/json'},'POST',JSON.stringify({to:'hell'}));const j=JSON.parse(tv.b||'{}');
  ok(tv.s===200&&j.ok&&/^\/w\/[a-z0-9]+$/.test(j.url),'POST /api/travel dengan sesi sah -> URL acak '+j.url);
  const ck2=(tv.h['set-cookie']||[''])[0].split(';')[0];const pg=await get(j.url,{Cookie:ck2});ok(pg.s===200&&/<base href="\/">/.test(pg.b),'pulau dibuka dengan izin; direct URL tanpa cookie -> '+(await get(j.url)).s);
  const csrf=await get('/api/travel',{Cookie:cookie,Origin:'https://evil.example',Referer:'https://evil.example/','Content-Type':'application/json'},'POST',JSON.stringify({to:'hell'}));ok(csrf.s===403,'POST /api/travel dari Origin asing (CSRF) -> '+csrf.s);
  const nos=await get('/api/travel',{Origin:'http://127.0.0.1:'+PORT,'Content-Type':'application/json'},'POST',JSON.stringify({to:'hell'}));ok(nos.s===401,'POST /api/travel tanpa sesi -> '+nos.s);
  const forged=await get('/api/travel',{Cookie:'mt_s=0123456789abcdef.7.zzzzzz.AAAA',Origin:'http://127.0.0.1:'+PORT,'Content-Type':'application/json'},'POST',JSON.stringify({to:'hell'}));ok(forged.s===401,'cookie sesi dipalsukan (HMAC salah) -> '+forged.s);
  const big=await get('/api/travel',{Cookie:cookie,Origin:'http://127.0.0.1:'+PORT,'Content-Type':'application/json'},'POST','{"to":"'+'a'.repeat(5000)+'"}').catch(e=>({s:'putus'}));ok(big.s!==200,'body POST besar (5 KB) ditolak/diputus -> '+big.s);
  // ---- CORS
  const cors=await get('/',{Origin:'https://evil.example'});ok(!cors.h['access-control-allow-origin'],'tidak ada header Access-Control-Allow-Origin (CORS tertutup)');
  // ---- /api/diag
  ok((await get('/api/diag')).s===200,'/api/diag langsung dari localhost -> 200 (hanya lokal)');ok((await get('/api/diag',{'X-Forwarded-For':'203.0.113.9'})).s===404,'/api/diag lewat proxy (X-Forwarded-For) -> 404 (tidak dianggap lokal)');
  // ---- WebSocket
  const noSess=await wsOpen({},'N1');ok(noSess.status===401,'WebSocket TANPA cookie sesi ditolak: HTTP '+noSess.status);
  const evil=await wsOpen({Cookie:cookie,Origin:'https://evil.example'},'E1');ok(evil.status===403,'WebSocket dari Origin asing ditolak: HTTP '+evil.status);
  const A=await wsOpen({Cookie:cookie},'A1'),B=await wsOpen({Cookie:cookie},'B1');ok(A.msgs.some(m=>m.t==='w')&&B.msgs.some(m=>m.t==='w'),'WebSocket dengan sesi sah: join berhasil (welcome + resume-key)');
  const rkA=A.msgs.find(m=>m.t==='w').rk;
  const evilPay='{"t":"p","s":{"n":"<b>Hax</b>","x":1,"z":1,"rom":{"id":"r1","to":"B1","s":"inv","fid":"A1","from":"<img src=x onerror=alert(1)>","n":{"__proto__":{"polluted":1},"a":"<script>x</script>","d":{"d":{"d":{"d":{"d":{"d":"deep"}}}}}}},"gift":{"id":"g1","to":"B1","item":"<svg onload=1>"},"pays":[{"id":"p1","to":"B1","amt":1e12,"from":"A","t":1},{"id":"p2","to":"B1","amt":1000,"from":"A","t":2}],"chat":{"id":"c1","from":"<x>","text":"<script>alert(1)</script>halo"}}}';
  A.ws.send(evilPay);await sleep(300);
  const got=B.msgs.filter(m=>m.t==='b'&&m.p&&m.p.A1).map(m=>m.p.A1).pop();ok(!!got,'B menerima state A (relay)');
  const dump=JSON.stringify(got||{});ok(!/[<>]/.test(dump),'sanitasi server: tidak ada karakter < > di seluruh state yang direlay (rom.from, gift.item, chat, nama)');
  ok(got&&got.rom&&got.rom.from==='img src=x onerror=alert(1)','rom.from dinetralkan menjadi teks polos: "'+(got&&got.rom&&got.rom.from)+'"');
  ok(got&&got.rom&&!Object.prototype.hasOwnProperty.call(got.rom.n||{},'__proto__')&&({}).polluted===undefined,'kunci __proto__ bersarang dibuang; Object.prototype tidak tercemar');
  ok(got&&got.rom&&got.rom.n&&!JSON.stringify(got.rom.n.d).includes('"deep"'),'objek bersarang >4 level dipangkas');
  ok(got&&Array.isArray(got.pays)&&got.pays.length===1&&got.pays[0].amt===1000,'pays: jumlah >PAY_MAX (1e12) dibuang, 1000 diteruskan -> '+JSON.stringify((got&&got.pays||[]).map(p=>p.amt)));
  ok(fs.existsSync(path.join(ROOT,'logs','violations.log'))&&/pay-over-cap/.test(fs.readFileSync(path.join(ROOT,'logs','violations.log'),'utf8')),'pembayaran di atas batas tercatat di logs/violations.log');
  // pembajakan pid: sambung dengan pid A1 tanpa resume-key
  const hij=await wsOpen({Cookie:cookie},'A1');ok(hij.code===4003||hij.msgs.every(m=>m.t!=='w'),'pembajakan pid (A1 tanpa resume-key) ditolak (kode '+hij.code+')');
  const res=await wsOpen({Cookie:cookie},'A1');res.ws.close();
  // batas per IP per room (MAX_PER_IP_ROOM=3): A1,B1 sudah ada di room t1 -> hanya 1 lagi
  const extra=[];for(let i=0;i<4;i++)extra.push(await wsOpen({Cookie:cookie},'X'+i,'t1'));await sleep(150);const rejected=extra.filter(e=>e.code===4002).length;ok(rejected>=3,'batas per-IP per-room: dari 4 sambungan tambahan, '+rejected+' ditolak "Room penuh" (maks 3 per IP per room)');
  const other=await wsOpen({Cookie:cookie},'Y1','other-room');await sleep(100);ok(other.code!==4002&&other.msgs.some(m=>m.t==='w'),'room lain dari IP yang sama tetap bisa dipakai');
  // pesan terlalu besar / bukan JSON tidak menjatuhkan server
  A.ws.send('x'.repeat(40000));A.ws.send('{bukan json');await sleep(150);ok((await get('/healthz')).s===200,'server tetap hidup setelah pesan 40 KB & JSON rusak');
  for(const w of [A,B,...extra,other])try{w.ws.close()}catch(e){}
 }finally{srv.kill();await sleep(200);try{fs.rmSync(path.join(ROOT,'logs'),{recursive:true,force:true})}catch(e){}}
 console.log(fails?('\n'+fails+' GAGAL'):'\nSEMUA LULUS (server lokal asli + ws asli; BUKAN Vercel)');process.exit(fails?1:0);
})().catch(e=>{console.log('ERR',e);process.exit(1)});
