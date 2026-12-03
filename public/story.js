(function(){'use strict';
if(window.MyTownStory)return;
/* Voice-over storytelling MyTown. File dicari otomatis: <folder>/<nama>.<ekstensi>.
   Folder: storytelling/, sounds/storytelling/, public/storytelling/, sounds/, public/sounds/, public/, ./  — ekstensi: mp3, m4a, ogg, wav.
   Progres disimpan di localStorage 'mytown_story_v1' (dipakai bersama oleh index.html & index2.html). */
const KEY='mytown_story_v1',TITLE={prolog1:'Awal yang Baru',prolog2:'Menikmati Kehidupan',prolog3:'Misteri yang Tersembunyi',prolog4:'Misteri di Balik Lautan',prolog5:'Dunia Tanpa Batas',prolog6:'Dimensi Terlarang',end:'Rumah yang Kutemukan'};
const DIRS=['storytelling/','sounds/storytelling/','public/storytelling/','/storytelling/','/public/storytelling/','sounds/','/sounds/','public/sounds/','/public/sounds/','public/','./','../storytelling/','../sounds/'],EXT=['.mp3','.m4a','.ogg','.wav'];
let S={done:{}};try{const j=JSON.parse(localStorage.getItem(KEY)||'{}');if(j&&typeof j==='object')S=Object.assign(S,j);if(!S.done||typeof S.done!=='object')S.done={}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
let cur=null,el=null,btn=null,queue=[],okDir=null,failed={},gapT=0,retryBound=false;
function ui(){if(btn)return;btn=document.createElement('button');btn.id='storySkip';
 btn.style.cssText='position:fixed;left:50%;bottom:92px;transform:translateX(-50%);z-index:30;padding:8px 16px;background:#0b1118d9;color:#fff;border:1px solid #ffffff66;border-radius:20px;font:600 13px sans-serif;display:none;pointer-events:auto;cursor:pointer;max-width:92vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
 btn.addEventListener('click',e=>{e.stopPropagation();skip()});btn.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});(document.body||document.documentElement).appendChild(btn)}
function cands(id){const ds=okDir?[okDir,...DIRS.filter(d=>d!==okDir)]:DIRS,c=[];for(const x of EXT)for(const d of ds)c.push(d+id+x);return c}
function muted(){try{return typeof soundEnabled!=='undefined'&&!soundEnabled}catch(e){return false}}
function begin(id){const list=cands(id);let i=0;cur=id;const a=el=new Audio();a.preload='auto';a.volume=.95;a.muted=muted();
 const next=()=>{if(el!==a)return;i++;if(i<list.length){a.src=list[i];a.load()}else{console.warn('[Story] file tidak ditemukan untuk '+id+'. Dicoba:\n'+list.map(u=>new URL(u,location.href).href).join('\n'));failed[id]=Date.now();cur=null;el=null;hide()}};
 a.addEventListener('error',next);
 a.addEventListener('loadedmetadata',()=>{const m=a.src.match(/^(.*\/)[^\/]+$/);if(m&&!okDir){okDir=list[i].slice(0,list[i].length-id.length-(list[i].length-list[i].lastIndexOf('.')))}});
 a.addEventListener('playing',()=>{if(el!==a)return;if(!S.done[id]){S.done[id]=1;save()}show(id)});
 a.addEventListener('ended',()=>{if(el===a)finish()});
 a.src=list[0];tryPlay(a)}
function tryPlay(a){try{const p=a.play();if(p&&p.catch)p.catch(()=>{if(el===a)waitGesture(a)})}catch(e){waitGesture(a)}}
function waitGesture(a){if(retryBound)return;retryBound=true;const f=()=>{retryBound=false;removeEventListener('pointerdown',f,true);removeEventListener('keydown',f,true);removeEventListener('touchend',f,true);if(el===a)tryPlay(a)};
 addEventListener('pointerdown',f,true);addEventListener('keydown',f,true);addEventListener('touchend',f,true)}
function show(id){ui();btn.textContent='⏭ Lewati narasi · '+(TITLE[id]||id);btn.style.display='block'}
function hide(){if(btn)btn.style.display='none'}
function finish(){if(el){try{el.pause()}catch(e){}el.removeAttribute('src');}el=null;cur=null;hide();gapT=1.2}
function skip(){if(!cur)return;const id=cur;if(!S.done[id]){S.done[id]=1;save()}finish()}
function stop(){queue.length=0;if(cur)finish()}
function play(id){if(!TITLE[id]||S.done[id]||cur===id||queue.includes(id))return false;if(failed[id]&&Date.now()-failed[id]<60000)return false;queue.push(id);return true}
function tick(dt){if(el)el.muted=muted();if(cur)return;if(gapT>0){gapT-=dt;return}const id=queue.shift();if(id&&!S.done[id])begin(id)}
addEventListener('pagehide',()=>{if(el){try{el.pause()}catch(e){}}});
document.addEventListener('visibilitychange',()=>{if(el){if(document.hidden)try{el.pause()}catch(e){}else tryPlay(el)}});
window.MyTownStory={play,skip,stop,state:S,reset(){S.done={};save()}};
let mainMode=false;
const W3=window.P3;try{mainMode=!!(W3&&Array.isArray(W3.post))&&typeof pl!=='undefined'}catch(e){}
if(mainMode){
 let acc=0,pt=0;const near=(re,r)=>{try{for(const p of POIS)if(re.test(p.n)&&Math.hypot(p.x-pl.x,p.z-pl.z)<r)return true}catch(e){}return false};
 W3.post.push(dt=>{tick(dt);acc+=dt;if(acc<.5)return;acc=0;pt+=.5;const d=S.done;
  if(!d.prolog1){if(pt>3)play('prolog1');return}
  const A=window.ALP;
  if(!d.prolog2&&(pl.inMall||pl.movieSeat>=0||near(/Bioskop|Aquarium|Pantai|Karnaval/,24)))play('prolog2');
  if(!d.prolog3&&((typeof eggSet!=='undefined'&&eggSet.size>=1)||W3.flags.sawFog||W3.inRoom))play('prolog3');
  if(!d.prolog4&&(pl.boat||near(/Pulau Harta Karun/,80)))play('prolog4');
  if(!d.prolog5&&A&&A.ok&&Math.abs(pl.x-A.cx)<A.hx&&Math.abs(pl.z-A.cz)<A.hz&&window.__P3H&&window.__P3H(pl.x,pl.z)>.3)play('prolog5');
  if(W3.flags.enteredPortal&&!d.prolog6){S.pending6=1;save()} // prolog6 diputar di dimensi (index2.html) agar tidak terpotong perpindahan halaman
  if(!d.end&&W3.flags.dragonEvt==='done'&&typeof HOME!=='undefined'&&pl.x>HOME.x0&&pl.x<HOME.x1&&pl.z>HOME.z0&&pl.z<HOME.z1&&!pl.car)play('end')});
}else{ // halaman dimensi (index2.html)
 const go=()=>{if(!S.done.prolog6){play('prolog6');const iv=setInterval(()=>{tick(.25);if(!cur&&!queue.length&&gapT<=0)clearInterval(iv)},250)}}; // timer berhenti sendiri setelah narasi selesai/gagal
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>setTimeout(go,1500));else setTimeout(go,1500);
}
})();
