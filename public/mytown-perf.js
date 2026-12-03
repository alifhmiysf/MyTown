/* MyTown — profil performa otomatis.
   Dimuat SEBELUM script game. Menentukan tier grafis: 0 = Tinggi, 1 = Sedang, 2 = Rendah.
   Urutan prioritas: ?gfx=low|mid|high  >  pilihan tombol "Grafik" (localStorage 'myTownGfx')  >  deteksi otomatis.
   Deteksi otomatis hanya untuk perangkat non-sentuh (laptop/PC); HP tetap memakai optimasi mobile bawaan. */
(function(){'use strict';
if(window.MT_PERF)return;
var MAP={high:0,mid:1,low:2},NAME=['Tinggi','Sedang','Rendah'],pref=null;
try{var q=new URLSearchParams(location.search).get('gfx');if(q==='auto'){localStorage.removeItem('myTownGfx')}else if(q&&q in MAP){localStorage.setItem('myTownGfx',q)}}catch(e){}
try{pref=localStorage.getItem('myTownGfx')}catch(e){}
var coarse=false;try{coarse=matchMedia('(pointer:coarse)').matches}catch(e){}
var info={mem:navigator.deviceMemory||8,cores:navigator.hardwareConcurrency||4,gpu:''};
function detect(){
 if(coarse)return 0;
 try{var c=document.createElement('canvas'),g=c.getContext('webgl')||c.getContext('experimental-webgl'),e=g&&g.getExtension('WEBGL_debug_renderer_info');
  if(e)info.gpu=String(g.getParameter(e.UNMASKED_RENDERER_WEBGL)||'');
  var l=g&&g.getExtension('WEBGL_lose_context');if(l)l.loseContext()}catch(e){}
 var gpu=info.gpu,soft=/SwiftShader|llvmpipe|Software|Basic Render/i.test(gpu),
  igpu=/Intel|UHD|Iris|HD Graphics|Radeon\(TM\) Graphics|Radeon Graphics|Vega \d+ Graphics|Apple/i.test(gpu)&&!/Arc|Iris Xe MAX|RTX|GTX|RX \d/i.test(gpu);
 if(soft||info.mem<=4||info.cores<=2||(igpu&&info.cores<=4))return 2;
 if(igpu||info.cores<=4||(!gpu&&info.mem<=8))return 1;
 return 0}
var tier=pref&&pref in MAP?MAP[pref]:detect();
var A={t:0,acc:0,n:0,hold:0,good:0,base:0,warm:0};
var P=window.MT_PERF={tier:tier,name:NAME[tier],auto:!(pref&&pref in MAP),info:info,
 /* resolusi adaptif untuk halaman yang belum punya (index2/index3) */
 adapt:function(R,dt,rs){var now=performance.now();if(!A.warm){A.warm=now+4000;A.base=R.getPixelRatio()}
  if(now<A.warm)return;A.acc+=dt;A.n++;if(A.acc<(tier>=2?1.2:2))return;
  var f=A.n/A.acc;A.acc=A.n=0;var t=A.t;
  if(f<(tier>=2?46:38)&&t<3){t+=(f<24&&t<2)?2:1;A.hold=now+60000;A.good=0}
  else if(f>57&&t>0&&now>A.hold){if(++A.good>=3){t--;A.good=0}}else A.good=0;
  if(t!==A.t){A.t=t;R.setPixelRatio(Math.max(.6,A.base*[1,.8,.65,.5][t]));if(rs)rs()}}};
/* tombol kecil pilihan grafis (hanya laptop/PC) */
function ui(){if(coarse||document.getElementById('gfxBtn'))return;
 var b=document.createElement('button');b.id='gfxBtn';b.type='button';
 var label=function(){return '⚙ Grafik: '+(P.auto?'Auto · ':'')+P.name};b.textContent=label();
 b.title='Ganti kualitas grafis (halaman dimuat ulang)';
 b.style.cssText='position:fixed;left:50%;top:6px;transform:translateX(-50%);z-index:25;padding:4px 9px;font:600 11px sans-serif;color:#fff;background:#0b1118b3;border:1px solid #ffffff44;border-radius:12px;opacity:.55;cursor:pointer;pointer-events:auto';
 b.onmouseenter=function(){b.style.opacity=1};b.onmouseleave=function(){b.style.opacity=.55};
 b.addEventListener('click',function(e){e.stopPropagation();var order=['auto','low','mid','high'],cur=P.auto?'auto':['high','mid','low'][P.tier],nx=order[(order.indexOf(cur)+1)%4];
  try{if(nx==='auto')localStorage.removeItem('myTownGfx');else localStorage.setItem('myTownGfx',nx)}catch(_){}
  b.textContent='⏳ Memuat ulang…';setTimeout(function(){location.reload()},150)});
 b.addEventListener('touchstart',function(e){e.stopPropagation()},{passive:true});
 (document.body||document.documentElement).appendChild(b)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',ui);else ui();
try{console.info('[MyTown] Grafik: '+P.name+(P.auto?' (otomatis)':'')+' · RAM≈'+info.mem+'GB · core '+info.cores+(info.gpu?' · GPU '+info.gpu:''))}catch(e){}
})();
