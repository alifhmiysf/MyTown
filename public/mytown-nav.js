/* MyTown — navigasi antar-pulau lewat server (bukan nama file).
   MT_NAV.go('hell'|'sky'|'arena'|'main', '#hash-opsional', onFail)
   Server menerbitkan izin (cookie bertanda tangan) lewat POST /api/travel, lalu klien membuka URL yang dikembalikan server. */
(function(){'use strict';
if(window.MT_NAV)return;
window.MT_NAV={
 go:function(dest,hash,onFail){
  var fail=function(msg){try{console.warn('[MyTown] perpindahan gagal:',msg)}catch(e){}
   if(typeof onFail==='function'){onFail(msg);return}
   try{var t=document.getElementById('toast')||document.querySelector('.toast');if(t){t.textContent='⚠️ Perpindahan gagal ('+msg+'). Muat ulang halaman.';t.style.opacity=1}}catch(e){}
   setTimeout(function(){location.href='/'},1800)};
  try{
   fetch('/api/travel',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({to:dest})})
   .then(function(r){return r.json().catch(function(){return {ok:false,err:'http-'+r.status}})})
   .then(function(j){if(j&&j.ok&&typeof j.url==='string'&&j.url.charAt(0)==='/'){location.href=j.url+(hash||'')}else fail(j&&j.err||'ditolak')})
   .catch(function(e){fail('jaringan')})
  }catch(e){fail('error')}
 }};
})();
