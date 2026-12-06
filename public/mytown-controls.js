/* MyTown — daftar kontrol bersama + pause saat tab/jendela kehilangan fokus (Three.js r128, tanpa library).
   Dipasang di Index.html, index2.html, index3.html, Index4.html:  <script src="mytown-controls.js" data-page="main|hell|sky|arena"></script>
   Isi daftar kontrol disusun dari audit handler keyboard/mouse tiap halaman (lihat HANDOFF_MYTOWN.md). Ubah di satu tempat: objek DATA di bawah. */
(function(){'use strict';
if(window.MT_CONTROLS)return;
var cs=document.currentScript,PAGE=(cs&&cs.getAttribute('data-page'))||'main';

var DATA={
 main:{name:'Pulau Utama',cats:[
  ['Gerak',[['W A S D / ↑ ← ↓ →','Berjalan'],['Shift (tahan)','Lari'],['Q','Lari otomatis (aktif/mati)'],['Spasi','Lompat · klakson saat mengemudi · naik (balon udara)'],['Mouse','Melihat sekitar (klik layar untuk mengunci kursor)'],['G','Berbaring / berdiri (area pantai datar)'],['H','Emote'],['Z / X','Pukul / tendang (atau klik kiri / kanan)']]],
  ['Interaksi & menu',[['E','Interaksi: masuk kendaraan, kursi, pintu, NPC, dll.'],['V','Buka inventori (di mobil: ganti kamera FPP)'],['M','Peta (+ / − atau scroll untuk zoom)'],['B','Billiard'],['U','Bayar / transfer uang'],['O','Menu sosial (dekat NPC atau pemain)'],['J','Daftar easter egg'],['C','Sembunyikan / tampilkan chat'],['Enter','Buka kolom chat'],['P','Pause (menu AWAY)'],['Esc','Tutup panel yang terbuka'],['F','Layar penuh']]],
  ['Kendaraan',[['W / S','Gas / rem & mundur'],['A / D','Belok'],['Spasi','Klakson'],['N (tahan)','NOS (nitro)'],['1 / 2 / 3','Lampu dekat / jauh / mati'],['4','Panel radio (← → pilih, Enter konfirmasi)'],['V','Kamera FPP pengemudi'],['PgUp / PgDn','Lihat atas / bawah (kamera FPP mobil)'],['R','Lepas gandengan']]],
  ['Senjata & aksi khusus',[['R','Isi ulang senjata / lepas-pegang benda'],['Y','Ganti senjata'],['T','Serangan pedang (bila pedang dipegang)'],['Klik kiri','Tembak'],['Klik kanan','Bidik / scope (scroll = zoom sniper)']]],
  ['Arena tembak (FPS)',[['1 – 6','Pilih senjata'],['R','Isi ulang'],['Klik kiri / kanan','Tembak / bidik'],['Esc','Keluar arena']]],
  ['Balon udara',[['W A S D','Arah'],['Spasi','Naik'],['Shift / C','Turun']]]]},
 hell:{name:'Hell Island',cats:[
  ['Gerak',[['W A S D / ↑ ← ↓ →','Berjalan'],['Shift (tahan)','Lari'],['Spasi','Lompat'],['Mouse','Melihat sekitar'],['Scroll mouse','Zoom kamera (jarak 3–14)']]],
  ['Interaksi',[['E','Interaksi (kristal, gua, portal, dll.)'],['H','Panggil kuda (setelah ≥ 3 kristal api)'],['F','Layar penuh'],['P','Pause']]]]},
 sky:{name:'Pulau Awan',cats:[
  ['Gerak',[['W A S D / ↑ ← ↓ →','Berjalan'],['Shift (tahan)','Lari'],['Q','Lari otomatis'],['Spasi','Lompat'],['Mouse','Melihat sekitar']]],
  ['Sihir (tongkat)',[['1 – 8','Pilih & lepaskan skill 1–8'],['C / X','Lepaskan skill terpilih'],['N','Musik RPG nyala / mati']]],
  ['Menu & aksi',[['E','Interaksi / gunakan item'],['V','Inventori (← → pilih, ↑ ↓ halaman, Enter / E pakai)'],['M','Peta'],['T','Ubah waktu (siang / malam)'],['Esc','Tutup panel'],['F','Layar penuh'],['P','Pause']]]]},
 arena:{name:'GOR Arena Taktis',cats:[
  ['Gerak',[['W A S D','Berjalan'],['Shift','Lari'],['Spasi','Lompat'],['Mouse','Membidik']]],
  ['Senjata',[['Klik kiri','Tembak'],['Klik kanan','Bidik / scope'],['Scroll mouse','Zoom sniper (saat membidik)'],['R','Isi ulang'],['1 / 2 / 3','Pistol / Sniper / AK-47']]],
  ['Lainnya',[['V','Ganti kamera FPS / orang ketiga'],['L','Senter'],['F','Layar penuh'],['Esc / P','Pause']]]]}
};
var ORDER=['main','hell','sky','arena'];

/* ---------- modal CONTROLS ---------- */
var ov=null,tabs=null,body=null,openFlag=false,cur=PAGE,onClose=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function css(){if(document.getElementById('mtcCss'))return;var s=document.createElement('style');s.id='mtcCss';
 s.textContent='#mtcOv{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,.72);padding:14px;font-family:system-ui,sans-serif;color:#eaf2fb}'
 +'#mtcBox{width:min(640px,96vw);max-height:84vh;display:flex;flex-direction:column;border:1px solid #ffffff2e;border-radius:14px;background:#0b1118f2;box-shadow:0 18px 50px #000a}'
 +'#mtcHead{display:flex;align-items:center;gap:8px;padding:12px 14px;border-bottom:1px solid #ffffff1a}#mtcHead b{letter-spacing:.2em;font-size:13px;color:#f3c75b;flex:1}'
 +'#mtcTabs{display:flex;flex-wrap:wrap;gap:6px;padding:10px 14px 0}#mtcTabs button{font:600 12px system-ui;padding:5px 10px;border-radius:8px;border:1px solid #ffffff33;background:#ffffff0d;color:#cfe0ee;cursor:pointer}#mtcTabs button.on{background:#f3c75b;color:#1a1405;border-color:#f3c75b}'
 +'#mtcBody{overflow-y:auto;padding:8px 14px 14px;font-size:13px;line-height:1.45}#mtcBody h4{margin:14px 0 5px;font-size:12px;letter-spacing:.14em;color:#f3c75b;text-transform:uppercase}'
 +'#mtcBody .r{display:flex;gap:10px;padding:4px 0;border-top:1px solid #ffffff12}#mtcBody kbd{flex:0 0 190px;font:600 12px ui-monospace,monospace;color:#fff;background:#ffffff14;border-radius:6px;padding:2px 7px;align-self:flex-start}#mtcBody span{color:#c3d2e0}'
 +'#mtcClose,.mtcBtn{font:800 13px system-ui;letter-spacing:.08em;padding:9px 16px;border-radius:9px;border:1px solid #ffffff40;background:#ffffff0b;color:#f4f7fa;cursor:pointer}#mtcClose{padding:5px 12px}'
 +'@media(max-width:520px){#mtcBody .r{flex-direction:column;gap:2px}#mtcBody kbd{flex-basis:auto}}';
 document.head.appendChild(s)}
function render(){
 var d=DATA[cur],h='';
 for(var i=0;i<d.cats.length;i++){h+='<h4>'+esc(d.cats[i][0])+'</h4>';var rows=d.cats[i][1];for(var j=0;j<rows.length;j++)h+='<div class="r"><kbd>'+esc(rows[j][0])+'</kbd><span>'+esc(rows[j][1])+'</span></div>'}
 body.innerHTML=h;body.scrollTop=0;
 var b=tabs.children;for(var k=0;k<b.length;k++)b[k].className=b[k].getAttribute('data-p')===cur?'on':''}
function build(){
 if(ov)return;css();
 ov=document.createElement('div');ov.id='mtcOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-label','Daftar kontrol');
 ov.innerHTML='<div id="mtcBox"><div id="mtcHead"><b>CONTROLS</b><button id="mtcClose" type="button">Tutup ✕</button></div><div id="mtcTabs"></div><div id="mtcBody"></div></div>';
 tabs=ov.querySelector('#mtcTabs');body=ov.querySelector('#mtcBody');
 ORDER.forEach(function(p){var b=document.createElement('button');b.type='button';b.setAttribute('data-p',p);b.textContent=DATA[p].name;b.onclick=function(){cur=p;render()};tabs.appendChild(b)});
 ov.querySelector('#mtcClose').onclick=function(){api.close()};
 ov.addEventListener('mousedown',function(e){e.stopPropagation();if(e.target===ov)api.close()});
 ov.addEventListener('pointerdown',function(e){e.stopPropagation()});
 ov.addEventListener('wheel',function(e){e.stopPropagation()},{passive:true});
 ov.addEventListener('contextmenu',function(e){e.preventDefault()});
 (document.body||document.documentElement).appendChild(ov)}

/* Saat modal terbuka: Esc menutup, dan tombol lain TIDAK diteruskan ke game (fase capture, hanya selama terbuka). */
function guard(e){if(!openFlag)return;
 if(e.type==='keydown'&&(e.code==='Escape')){e.preventDefault();e.stopImmediatePropagation();api.close();return}
 e.stopImmediatePropagation()}
['keydown','keyup','keypress'].forEach(function(t){addEventListener(t,guard,true)});

var api=window.MT_CONTROLS={
 page:PAGE,data:DATA,
 open:function(p,cb){build();cur=DATA[p]?p:PAGE;onClose=typeof cb==='function'?cb:null;render();ov.style.display='flex';openFlag=true;
  try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}
  var c=ov.querySelector('#mtcClose');try{c.focus()}catch(e){}},
 close:function(){if(!openFlag)return;openFlag=false;ov.style.display='none';var f=onClose;onClose=null;if(f)try{f()}catch(e){}},
 isOpen:function(){return openFlag},
 /* tambahkan tombol CONTROLS ke elemen kontainer (idempoten) */
 addButton:function(container,afterEl){if(!container||container.querySelector('[data-mtc]'))return null;
  var b=document.createElement('button');b.type='button';b.setAttribute('data-mtc','1');b.textContent='CONTROLS';
  b.className=(container.querySelector('.menuOption')?'menuOption':'mtcBtn');css();
  if(b.className==='mtcBtn')b.style.cssText='display:block;width:100%;margin-top:9px';
  b.addEventListener('click',function(e){e.stopPropagation();api.open(PAGE)});
  if(afterEl&&afterEl.parentNode===container)container.insertBefore(b,afterEl.nextSibling);else container.appendChild(b);return b}
};

/* ---------- pause: hanya halaman hell/sky memakai overlay milik modul ini (main & arena sudah punya menu pause sendiri) ---------- */
var paused=false,pov=null,rafQ=[],realRAF=window.requestAnimationFrame.bind(window),media=new Set(),mediaWas=[],ctxs=new Set(),ctxWas=[];
var OWN=PAGE==='hell'||PAGE==='sky';
if(OWN){
 /* rAF dibungkus: saat pause callback ditahan (loop berhenti sendiri tanpa menyentuh kode game), lalu dilepas saat lanjut. */
 window.requestAnimationFrame=function(cb){if(paused){rafQ.push(cb);return 0}return realRAF(cb)};
 var P0=HTMLMediaElement.prototype.play;
 HTMLMediaElement.prototype.play=function(){if(!media.has(this))media.add(this);return paused?Promise.resolve():P0.apply(this,arguments)};
 ['AudioContext','webkitAudioContext'].forEach(function(n){var O=window[n];if(!O||O.__mt)return;
  var W=function(){var c=new (Function.prototype.bind.apply(O,[null].concat([].slice.call(arguments))))();ctxs.add(c);return c};
  W.prototype=O.prototype;W.__mt=1;window[n]=W})}
function pauseUi(){
 if(pov)return pov;
 pov=document.createElement('div');pov.id='mtPause';
 pov.style.cssText='position:fixed;inset:0;z-index:2147482000;display:none;flex-direction:column;align-items:center;justify-content:center;gap:10px;background:rgba(0,0,0,.72);color:#fff;font-family:system-ui,sans-serif';
 pov.innerHTML='<div style="font:800 34px Impact,system-ui;letter-spacing:.12em">PAUSE</div><div style="font:13px system-ui;color:#aebdce;margin-bottom:8px">Permainan dijeda · P atau tombol di bawah untuk lanjut</div><div style="width:min(300px,86vw)"><button type="button" class="mtcBtn" id="mtResume" style="display:block;width:100%">LANJUTKAN</button></div>';
 css();(document.body||document.documentElement).appendChild(pov);
 var box=pov.lastChild;pov.querySelector('#mtResume').onclick=function(){api.resume()};
 api.addButton(box);if(window.MT_PERF&&MT_PERF.addButton)MT_PERF.addButton(box);
 pov.addEventListener('mousedown',function(e){e.stopPropagation()});pov.addEventListener('pointerdown',function(e){e.stopPropagation()});
 return pov}
function clearInput(){try{dispatchEvent(new Event('blur'))}catch(e){}}  /* game hell/sky/main sudah mengosongkan tombol pada 'blur' */
api.pause=function(){
 if(!OWN||paused)return;
 if(PAGE==='sky'&&window.__SKY===undefined){/* dunia belum dibangun / belum mulai */}
 paused=true;clearInput();try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}
 mediaWas=[];media.forEach(function(m){if(!m.paused&&!m.ended){mediaWas.push(m);try{m.pause()}catch(e){}}});
 ctxWas=[];ctxs.forEach(function(c){if(c.state==='running'){ctxWas.push(c);try{c.suspend()}catch(e){}}});
 pauseUi().style.display='flex';var r=document.getElementById('mtResume');try{r&&r.focus()}catch(e){}};
api.resume=function(){
 if(!paused)return;paused=false;if(pov)pov.style.display='none';
 mediaWas.forEach(function(m){try{var p=P0.call(m);if(p&&p.catch)p.catch(function(){})}catch(e){}});mediaWas=[];
 ctxWas.forEach(function(c){try{c.resume()}catch(e){}});ctxWas=[];
 var q=rafQ;rafQ=[];for(var i=0;i<q.length;i++)realRAF(q[i]);
 clearInput();try{var cv=document.querySelector('canvas');var rl=window.relock;if(typeof rl==='function')rl();else if(cv&&cv.requestPointerLock){var p2=cv.requestPointerLock();p2&&p2.catch&&p2.catch(function(){})}}catch(e){}};
api.isPaused=function(){return paused};

/* ---------- pemicu: pindah tab / jendela kehilangan fokus / tombol P ---------- */
var focusT=0;
function playing(){
 if(PAGE==='main'){try{return typeof st!=='undefined'&&st==='play'}catch(e){return false}}
 if(PAGE==='arena'){try{return typeof state!=='undefined'&&state==='play'}catch(e){return false}}
 if(PAGE==='sky'){try{return typeof st!=='undefined'&&st==='play'}catch(e){return false}}
 try{return typeof started!=='undefined'?!!started:true}catch(e){return true}}
function autoPause(){
 if(api.isOpen()&&PAGE!=='hell'&&PAGE!=='sky')return;
 if(!playing())return;
 if(PAGE==='main'){try{openAwayMenu()}catch(e){}}                 /* menu AWAY milik Index.html */
 else if(PAGE==='arena'){try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}}  /* Index4: kehilangan pointer-lock => menu PAUSE bawaan */
 else api.pause()}
api.autoPause=autoPause; // dipakai MT_PERF.openSettings(): jeda game sebelum panel grafis dibuka
document.addEventListener('visibilitychange',function(){if(document.hidden)autoPause()});
addEventListener('blur',function(){clearTimeout(focusT);focusT=setTimeout(function(){if(!document.hasFocus())autoPause()},180)});  /* jeda 180 ms: abaikan blur sesaat (klik iframe, dialog sistem) */
addEventListener('focus',function(){clearTimeout(focusT)});
if(OWN)addEventListener('keydown',function(e){if(e.code!=='KeyP'||e.repeat||api.isOpen())return;var t=e.target&&e.target.tagName;if(t==='INPUT'||t==='TEXTAREA')return;
 if(paused)api.resume();else if(playing())api.pause()},true);

/* ---------- pemasangan tombol CONTROLS pada menu yang sudah ada ---------- */
function mount(){
 if(PAGE==='main'){
  var am=document.getElementById('awayModal');if(am){var res=document.getElementById('awayResume');if(res)api.addButton(res.parentNode,res)}
  var ct=document.getElementById('controlsPanel');if(ct&&!ct.querySelector('[data-mtc]')){var b=document.createElement('button');b.type='button';b.setAttribute('data-mtc','1');b.className='menuOption';b.style.marginTop='8px';b.textContent='LIHAT SEMUA KONTROL (4 PULAU)';b.onclick=function(e){e.stopPropagation();api.open('main')};ct.appendChild(b)}}
 else if(PAGE==='arena'){var p=document.getElementById('pause');if(p){var btn=p.querySelector('button');if(btn){var c=api.addButton(p,btn);if(c){c.style.cssText='margin-top:8px'}}}
  var m=document.getElementById('menu')||document.querySelector('.ov');if(m&&m.id!=='pause'&&!m.querySelector('[data-mtc]')){var c2=api.addButton(m);if(c2)c2.style.cssText='margin-top:8px'}}}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();
