/* MyTown — profiler frame-time (opsional). Aktif hanya dengan ?prof=1 di URL (atau localStorage myTownProf='1'); tanpa itu file ini tidak melakukan apa pun.
   Dimuat SEBELUM script game (setelah mytown-controls.js). Tidak mengubah perilaku game; overhead kecil (pembungkus rAF + beberapa penghitung).
   Mengukur: interval frame (ms), waktu JS per frame (callback rAF), waktu render() (sisi CPU), draw call/segitiga, jumlah geometry/texture,
   dugaan GC (penurunan heap), laju alokasi, raycast per frame, lalu lintas WebSocket, perubahan pixel-ratio, long task.
   Tombol: F8 = mulai segmen baru (reset), F9 = cetak laporan + salin JSON ke clipboard, F7 = tampil/sembunyi panel. Konsol: MT_PROF.report(), MT_PROF.segments */
(function(){'use strict';
var on=false;try{on=/[?&]prof=1\b/.test(location.search)||localStorage.getItem('myTownProf')==='1'}catch(e){}
if(!on||window.MT_PROF)return;
var N=7200,fi=new Float32Array(N),fc=new Float32Array(N),fr=new Float32Array(N),fd=new Float32Array(N),ft=new Float32Array(N),fray=new Uint16Array(N),fgc=new Uint8Array(N); // ring buffer ~2 mnt @60 FPS
var n=0,head=0,lastT=0,warmUntil=0,paused=0,spikes=[],segs=[],segLabel='segmen-1',segStart=0;
var cur={cpu:0,ren:0,calls:0,tris:0,rays:0,rayMs:0,gc:0},tot={rays:0,rayMs:0,gc:0,alloc:0,wsIn:0,wsOut:0,bIn:0,bOut:0,pr:0,rs:0,lt:0,ltMax:0,ltN:0};
var mem=performance.memory||null,lastHeap=0,t0=performance.now(),geo=0,tex=0,geo0=-1,tex0=-1;
var now=function(){return performance.now()};

/* ---------- pembungkus rAF: ukur interval antar-frame dan waktu JS callback ---------- */
var W=new WeakMap(),realRAF=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=function(cb){
 var w=W.get(cb);
 if(!w){w=function(ts){var a=now();hookThree();frameStart(a);var ok=false;try{cb(ts);ok=true}finally{frameEnd(a)}};W.set(cb,w)}
 return realRAF(w)};
function frameStart(a){
 var gcNow=0;if(mem){var h=mem.usedJSHeapSize;if(lastHeap){var d=h-lastHeap;if(d<-524288){gcNow=1;tot.gc++}else if(d>0)tot.alloc+=d}lastHeap=h}
 if(lastT){var dt=a-lastT;if(document.hidden||dt>500){paused++}else if(a>warmUntil){ // interval = lama frame SEBELUMNYA -> pasangkan dengan data frame sebelumnya (cur belum direset)
   push(dt,cur.cpu,cur.ren,cur.calls,cur.rays,cur.gc||gcNow,cur.tris);if(bench)benchTick(a,dt,cur.cpu);
   if(dt>25&&dt>2*median()){spikes.push({t:+((a-t0)/1000).toFixed(1),frame:+dt.toFixed(1),js:+cur.cpu.toFixed(1),render:+cur.ren.toFixed(1),draws:cur.calls,rays:cur.rays,gc:cur.gc||gcNow,why:cur.cpu>dt*.6?'JS (CPU)':(cur.gc||gcNow)?'GC':'GPU/vsync/browser'});if(spikes.length>40)spikes.shift()}}}
 cur.cpu=0;cur.ren=0;cur.calls=0;cur.tris=0;cur.rays=0;cur.rayMs=0;cur.gc=0;lastT=a}
function frameEnd(a){cur.cpu=now()-a}
function push(dt,c,r,d,ray,gc,tr){ft[head]=tr||0;fi[head]=dt;fc[head]=c;fr[head]=r;fd[head]=d;fray[head]=ray>65535?65535:ray;fgc[head]=gc;head=(head+1)%N;if(n<N)n++}
var _med=0,_medAt=0;function median(){if(n<30)return 1e9;if(_medAt===n)return _med;var a=Array.prototype.slice.call(fi,0,n<N?n:N).sort(function(x,y){return x-y});_med=a[a.length>>1];_medAt=n;return _med}

/* ---------- kait ke Three.js (setelah THREE tersedia) ---------- */
var hooked=false,mainSc=null,firstScene=0,objCache=null,objAt=-1e9;
/* jumlah objek scene utama (total & terlihat): satu traverse, di-cache 10 dtk supaya panel 500 ms tidak membebani (hitch ~ms hanya sekali per 10 dtk saat profiler aktif) */
function objects(){var t=now();if(!mainSc)return null;if(t-objAt<10000&&objCache)return objCache;objAt=t;var tot=0,vis=0,meshes=0,inst=0,lights=0;
 (function walk(o){tot++;if(o.visible===false)return;vis++;if(o.isMesh){meshes++;if(o.isInstancedMesh)inst++}else if(o.isLight)lights++;var ch=o.children;for(var i=0;i<ch.length;i++)walk(ch[i])})(mainSc);
 return objCache={total:tot,terlihat:vis,mesh:meshes,instanced:inst,lampuAktif:lights}}
/* render() three r128 = properti instance (bukan prototype): bungkus tiap renderer yang didaftarkan mytown-boost.js (window.__mtRenderers), paling luar sehingga seluruh biaya render (boost, langit, lampu, game) terukur */
var mainR=null,skipMain=false;
function hookRenderers(){var L=window.__mtRenderers;if(!L)return;for(var i=0;i<L.length;i++){var r=L[i];if(r.__mtp)continue;r.__mtp=1;(function(r){var r0=r.render;r.render=function(s,c){var a=now();
  if(!mainSc&&s&&s.children&&s.children.length>1500){mainSc=s;mainR=r;firstScene=a}
  if(skipMain&&s===mainSc)return;
  var res=r0.apply(this,arguments);cur.ren+=now()-a;var inf=r.info;if(inf&&s===mainSc){cur.calls=inf.render.calls;cur.tris=inf.render.triangles;geo=inf.memory.geometries;tex=inf.memory.textures;if(geo0<0){geo0=geo;tex0=tex}}return res}})(r)}}
function hookThree(){hookRenderers();if(hooked||!window.THREE)return;var T=window.THREE;if(!T.WebGLRenderer)return;hooked=true;
 var P=T.WebGLRenderer.prototype;
['setPixelRatio','setSize'].forEach(function(k){var f=P[k];if(!f)return;P[k]=function(){if(k==='setPixelRatio')tot.pr++;else tot.rs++;return f.apply(this,arguments)}});
 if(T.Raycaster){var R=T.Raycaster.prototype;['intersectObject','intersectObjects'].forEach(function(k){var f=R[k];if(!f)return;R[k]=function(){var a=now(),r=f.apply(this,arguments),d=now()-a;cur.rays++;cur.rayMs+=d;tot.rays++;tot.rayMs+=d;return r}})}}

/* ---------- WebSocket: pesan & byte per detik ---------- */
var WS0=window.WebSocket;
if(WS0){var WS=function(u,p){var s=p===undefined?new WS0(u):new WS0(u,p),send=s.send;s.send=function(d){tot.wsOut++;tot.bOut+=d&&d.length!==undefined?d.length:(d&&d.byteLength)||0;return send.call(s,d)};
 s.addEventListener('message',function(e){tot.wsIn++;var d=e.data;tot.bIn+=d&&d.length!==undefined?d.length:(d&&d.byteLength)||0});return s};
 WS.prototype=WS0.prototype;WS.CONNECTING=0;WS.OPEN=1;WS.CLOSING=2;WS.CLOSED=3;window.WebSocket=WS}
try{new PerformanceObserver(function(l){l.getEntries().forEach(function(e){tot.ltN++;tot.lt+=e.duration;if(e.duration>tot.ltMax)tot.ltMax=e.duration})}).observe({entryTypes:['longtask']})}catch(e){}

/* ---------- laporan ---------- */
/* dugaan penyebab dominan dari data terukur (bukan tebakan): CPU bila waktu JS > 60% interval frame, GC bila alokasi memicu >6 koleksi/menit, selain itu GPU/vsync */
function verdict(avg,js,ren,gcMin,spMin){var s=[];if(js>avg*.6)s.push('CPU/JS ('+Math.round(js/avg*100)+'% frame'+(ren>js*.5?', separuh lebih di render()/draw call':', sisanya logika game')+')');if(gcMin>6)s.push('GC ('+gcMin.toFixed(1)+'/menit: terlalu banyak alokasi sementara)');if(spMin>3)s.push('lonjakan frame '+spMin.toFixed(1)+'/menit');if(!s.length)s.push(js<avg*.35?'GPU/vsync (JS hanya '+Math.round(js/avg*100)+'% frame; turunkan resolusi/bayangan efektif)':'seimbang');return s.join(' + ')}
function pct(a,p){return a.length?a[Math.min(a.length-1,Math.floor(a.length*p))]:0}
function report(){
 var m=n<N?n:N,fa=Array.prototype.slice.call(fi,0,m),s=fa.slice().sort(function(x,y){return x-y});if(!m)return{frames:0,note:'belum ada data (tunggu 5 dtk pemanasan shader)'};
 var sum=0,cs=0,rs=0,ds=0,dm=0,rays=0,rmax=0,gcN=0,i;for(i=0;i<m;i++){sum+=fa[i];cs+=fc[i];rs+=fr[i];ds+=fd[i];if(fd[i]>dm)dm=fd[i];rays+=fray[i];if(fray[i]>rmax)rmax=fray[i];gcN+=fgc[i]}
 var ts=0,tmx=0;for(i=0;i<m;i++){ts+=ft[i];if(ft[i]>tmx)tmx=ft[i]}
 var avg=sum/m,worst=s.slice(Math.floor(m*.99)),w01=s.slice(Math.floor(m*.999)),sec=sum/1000,mean=function(a){var t=0;for(var j=0;j<a.length;j++)t+=a[j];return a.length?t/a.length:0};
 var js=Array.prototype.slice.call(fc,0,m).sort(function(x,y){return x-y}),rd=Array.prototype.slice.call(fr,0,m).sort(function(x,y){return x-y}),r2=function(v){return +v.toFixed(2)};
 var el=(now()-t0)/1000;
 return{page:location.pathname,segmen:segLabel,frames:m,detik:r2(sec),
  fps:{avg:r2(1000/avg),'1%low':r2(1000/mean(worst)),'0.1%low':r2(1000/mean(w01))},
  frameMs:{avg:r2(avg),p50:r2(pct(s,.5)),p95:r2(pct(s,.95)),p99:r2(pct(s,.99)),max:r2(s[m-1]),jitterStd:r2(Math.sqrt(mean(fa.map(function(x){return (x-avg)*(x-avg)})))) },
  jsMs:{avg:r2(cs/m),p99:r2(pct(js,.99)),max:r2(js[m-1])},
  renderCpuMs:{avg:r2(rs/m),p99:r2(pct(rd,.99))},
  draw:{avgCalls:r2(ds/m),maxCalls:dm,tris:cur.tris,trisAvg:Math.round(ts/m),trisMax:Math.round(tmx),geometries:geo,texturesGL:tex,geoSejakAwal:geo0<0?0:geo-geo0,texSejakAwal:tex0<0?0:tex-tex0},
  spikes:{jumlah:spikes.length,perMenit:r2(spikes.length/Math.max(1,sec/60)),terakhir:spikes.slice(-8)},
  gc:{dugaan:gcN,perMenit:r2(gcN/Math.max(1,sec/60)),alokasiMBperDtk:mem?r2(tot.alloc/1048576/Math.max(1,el)):'n/a (performance.memory tidak ada)',heapMB:mem?r2(mem.usedJSHeapSize/1048576):'n/a'},
  raycast:{totalPerFrameRata2:r2(rays/m),maksPerFrame:rmax,totalMs:r2(tot.rayMs)},
  ws:{kirimPerDtk:r2(tot.wsOut/Math.max(1,el)),terimaPerDtk:r2(tot.wsIn/Math.max(1,el)),KBkirimPerDtk:r2(tot.bOut/1024/Math.max(1,el)),KBterimaPerDtk:r2(tot.bIn/1024/Math.max(1,el))},
  resolusi:{setPixelRatio:tot.pr,setSize:tot.rs},longTask:{n:tot.ltN,totalMs:Math.round(tot.lt),maxMs:Math.round(tot.ltMax)},jedaTab:paused,
  objek:objects(),
  loading:{domContentLoadedMs:(function(){try{var n=performance.getEntriesByType('navigation')[0];return n?Math.round(n.domContentLoadedEventEnd):null}catch(e){return null}})(),sceneUtamaPertamaDirenderMs:firstScene?Math.round(firstScene):null} /* performance.now() = ms sejak navigasi dimulai */,
  bottleneck:verdict(avg,cs/m,rs/m,gcN/Math.max(1,sec/60),spikes.length/Math.max(1,sec/60)),
  catatan:'jsMs=waktu callback rAF (JS+perintah GL). frame>>js berarti GPU/vsync/browser; js tinggi berarti CPU. Segmen pertama mengabaikan 5 dtk pemanasan.'}}
function reset(label){if(n>60)segs.push(report());n=0;head=0;lastT=0;spikes.length=0;paused=0;_medAt=0;tot.alloc=0;tot.gc=0;tot.rays=0;tot.rayMs=0;tot.wsIn=tot.wsOut=tot.bIn=tot.bOut=0;tot.pr=tot.rs=0;tot.lt=tot.ltMax=tot.ltN=0;t0=now();segLabel=label||('segmen-'+(segs.length+1));warmUntil=now()+1500}
warmUntil=now()+5000;


/* ---------- BENCHMARK A/B otomatis (F10): ~20 dtk, layar bisa hitam/kasar sebentar; pengaturan dipulihkan otomatis ----------
   Memisahkan penyebab lag dengan mematikan satu komponen per fase: render scene, pembaruan bayangan, resolusi, mytown-boost.
   Jalankan di tempat yang terasa berat (mis. di dalam rumah), jangan bergerak selama pengujian. */
var bench=null,benchMsg='',benchRes=null;
function benchPhases(R){var sv={ar:R.getPixelRatio(),au:R.shadowMap.autoUpdate,bo:window.MT_BOOST?MT_BOOST.on:null};
 var ph=[{n:'normal',on:function(){},off:function(){}},
  {n:'tanpa render scene',on:function(){skipMain=true},off:function(){skipMain=false}},
  {n:'tanpa update bayangan',on:function(){R.shadowMap.autoUpdate=false},off:function(){R.shadowMap.autoUpdate=sv.au}},
  {n:'resolusi x0.5',on:function(){R.setPixelRatio(sv.ar*.5)},off:function(){R.setPixelRatio(sv.ar)}}];
 if(sv.bo)ph.push({n:'boost mati',on:function(){MT_BOOST.enable(false)},off:function(){MT_BOOST.enable(true)}});
 ph.push({n:'normal (ulang)',on:function(){},off:function(){}});return ph}
function benchStart(){if(bench)return;if(!mainR){benchMsg='BENCH: scene utama belum terdeteksi (tunggu game tampil)';return}
 bench={ph:benchPhases(mainR),i:0,t0:0,st:0,dt:0,n:0,js:0,out:[]};benchMsg='BENCH berjalan… jangan bergerak'}
function benchEnd(){if(!bench)return;var b=bench;try{b.ph[b.i]&&b.ph[b.i].off()}catch(e){}bench=null;skipMain=false}
function benchTick(a,dt,js){var b=bench,p=b.ph[b.i];if(!p){return}
 if(!b.st){b.st=a;p.on();b.t0=0;b.dt=b.n=b.js=0;benchMsg='BENCH '+(b.i+1)+'/'+b.ph.length+': '+p.n;return}
 var el=a-b.st;if(el<700)return;b.dt+=dt;b.n++;b.js+=js;
 if(el>=3700){var fm=b.dt/b.n;b.out.push({fase:p.n,fps:+(1000/fm).toFixed(1),frameMs:+fm.toFixed(1),jsMs:+(b.js/b.n).toFixed(1)});p.off();b.i++;b.st=0;if(b.i>=b.ph.length)benchDone()}}
function benchDone(){var o=bench.out;bench=null;skipMain=false;benchRes=o;
 var base=(o[0].frameMs+o[o.length-1].frameMs)/2,logic=o[1].jsMs,L=[];
 L.push('Logika game+browser tanpa render: '+logic.toFixed(1)+' ms dari '+base.toFixed(1)+' ms/frame ('+Math.round(logic/base*100)+'%)');
 if(logic>base*.6)L.push('=> DOMINAN CPU di logika game/NPC/DOM (bukan render). Kirim hasil ini; targetnya update(), bukan grafis.');
 else L.push('=> render scene dominan ('+(base-logic).toFixed(1)+' ms).');
 var g=function(i){return o[i]?(base-o[i].frameMs)/base:0};
 L.push('Tanpa update bayangan: '+Math.round(g(2)*100)+'% lebih cepat'+(g(2)>.15?' (bayangan mahal)':''));
 L.push('Resolusi x0.5: '+Math.round(g(3)*100)+'% lebih cepat'+(g(3)>.25?' (GPU/fill-rate terbatas)':' (bukan GPU fill)'));
 if(o.length>5)L.push('Tanpa boost: '+Math.round(g(4)*100)+'% (negatif = boost membantu)');
 benchMsg='BENCH SELESAI\n'+o.map(function(x){return x.fase+': '+x.fps+' FPS ('+x.frameMs+' ms, JS '+x.jsMs+')'}).join('\n')+'\n'+L.join('\n');
 console.log('[MT_PROF bench]',o,L.join('\n'));try{navigator.clipboard.writeText(JSON.stringify({bench:o,ringkas:L,ua:navigator.userAgent,perf:window.MT_PERF?{tier:MT_PERF.tier,ultra:!!MT_PERF.ultra}:null,draw:report().draw},null,1))}catch(x){}}

/* ---------- panel ---------- */
var box=null,vis=true;
function ui(){if(box||!document.body)return;box=document.createElement('pre');box.id='mtProf';
 box.style.cssText='position:fixed;left:6px;top:6px;z-index:2147483600;margin:0;padding:6px 8px;font:11px/1.35 ui-monospace,monospace;color:#9fffb0;background:rgba(0,0,0,.62);border-radius:6px;pointer-events:none;white-space:pre';document.body.appendChild(box)}
setInterval(function(){ui();if(!box)return;box.style.display=vis?'block':'none';if(!vis)return;if(benchMsg){box.textContent=benchMsg+'\n(Alt+2 hapus hasil)';return}var r=report();if(!r.frames){box.textContent='PROF: pemanasan…';return}
 box.textContent='PROF '+r.segmen+'  ('+r.frames+' frame)\nFPS '+r.fps.avg+'  1%low '+r.fps['1%low']+'\nframe ms avg '+r.frameMs.avg+' p99 '+r.frameMs.p99+' max '+r.frameMs.max+'\nJS ms avg '+r.jsMs.avg+' p99 '+r.jsMs.p99+' | render '+r.renderCpuMs.avg+'\ndraw '+r.draw.avgCalls+' tri '+r.draw.trisAvg+' geo '+r.draw.geometries+' tex '+r.draw.texturesGL+'\nobj '+(r.objek?r.objek.terlihat+'/'+r.objek.total:'-')+' | '+r.bottleneck+'\nspike '+r.spikes.jumlah+' gc~'+r.gc.dugaan+' ray/f '+r.raycast.totalPerFrameRata2+'\nWS out '+r.ws.kirimPerDtk+'/s in '+r.ws.terimaPerDtk+'/s\nAlt+2 reset · Alt+3 laporan · Alt+4 benchmark · Alt+1 panel'},500);
/* laptop (MSI dll.) memakai F7-F10 untuk kecerahan/media: Alt+1 = F7 panel, Alt+2 = F8 reset, Alt+3 = F9 laporan, Alt+4 = F10 benchmark */
var AL={Digit1:'F7',Digit2:'F8',Digit3:'F9',Digit4:'F10'};
addEventListener('keydown',function(e){var kc=e.code;if(e.altKey&&!e.ctrlKey&&!e.metaKey&&AL[kc])kc=AL[kc];if(kc==='F10'){e.preventDefault();benchStart()}else if(kc==='F8'){e.preventDefault();benchMsg='';reset()}else if(kc==='F7'){e.preventDefault();vis=!vis}else if(kc==='F9'){e.preventDefault();var all={sekarang:report(),segmenSebelumnya:segs,ua:navigator.userAgent,dpr:devicePixelRatio,layar:innerWidth+'x'+innerHeight,perf:window.MT_PERF?{tier:MT_PERF.tier,name:MT_PERF.name,ultra:!!MT_PERF.ultra,pixelRatio:MT_PERF.ratio?+MT_PERF.ratio().toFixed(2):null,resolusiAdaptif:MT_PERF.scale?MT_PERF.scale():null}:null},j=JSON.stringify(all,null,1);console.log('[MT_PROF]',all);try{navigator.clipboard.writeText(j)}catch(x){}}},true);
window.MT_PROF={bench:function(){benchStart()},benchResult:function(){return benchRes},report:report,reset:reset,segments:segs,spikes:spikes,raw:function(){return{frame:fi.slice(0,n<N?n:N),js:fc.slice(0,n<N?n:N)}}};
console.info('[MT_PROF] aktif. F8 reset/segmen baru, F9 laporan (disalin ke clipboard), F7 panel.');
})();
