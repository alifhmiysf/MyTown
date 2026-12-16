/* MyTown — toko fashion + Rak Baju: kategori, pratinjau 3D, coba, beli, pakai/lepas, warna.
   Memakai uang, wardrobeState, penyimpanan, dan sinkronisasi milik game (tidak membuat inventori baru). */
(function(){'use strict';
const UI=window.MT_SHOP={};
const TABS=[['top','👕 Atasan'],['bottom','👖 Bawahan'],['formal','🤵 Formal'],['outer','🧥 Outerwear'],['dress','👗 Dress & Setelan'],['glasses','🕶️ Kacamata'],['shoes','👟 Sepatu'],['acc','⌚ Aksesori']];
const F=()=>window.MT_FASHION;
const inTab=(it,t)=>!it.legacy&&(t==='formal'?!!it.formal:(!it.formal&&it.cat===t));
let root=null,el={},tab='top',wardrobe=false,isOpen=false,sel=null,preview={},mine=true,qry='',sortBy='def',page=0;const PER=24;
let R=null,scene=null,cam=null,fig=null,figKey='',raf=0,yaw=0,view='body',drag=null,zoom=1;
const rp=n=>'Rp '+n.toLocaleString('id-ID');
const listFor=t=>{const st=wardrobeState;return F().ITEMS.filter(it=>{
 if(wardrobe)return st.owned.includes(it.id)&&(it.legacy?((t==='formal')===false&&it.cat===t):inTab(it,t));
 return inTab(it,t)&&(!mine||it.g==='u'||it.g===myGender)})};
const colorOf=it=>wardrobeState.colors[it.id]||it.color;

function build(){
 if(root)return;
 const css=document.createElement('style');css.textContent=`
#mtShop{position:fixed;inset:0;z-index:1500;display:none;background:#0b1016e8;font-family:system-ui,sans-serif;color:#eef4fb;pointer-events:auto}
#mtShop .wrap{display:flex;width:100%;height:100%}
#mtShop .pv{position:relative;flex:1 1 38%;min-width:240px;background:radial-gradient(circle at 50% 40%,#f3ecdd,#b9ab90)}
#mtShop .pv canvas{width:100%;height:100%;display:block;cursor:grab;touch-action:none}
#mtShop .views{position:absolute;left:0;right:0;bottom:10px;display:flex;justify-content:center;gap:6px}
#mtShop .side{flex:1 1 62%;max-width:760px;display:flex;flex-direction:column;min-width:0;padding:12px 14px;gap:8px}
#mtShop .head{display:flex;align-items:center;gap:10px;flex-wrap:wrap}#mtShop h2{margin:0;font-size:19px;color:#ffd36a;flex:1}
#mtShop .money{color:#7ee08a;font-weight:700}
#mtShop button{font:600 12px system-ui;color:#fff;background:#1d2b44;border:1px solid #ffffff33;border-radius:8px;padding:7px 11px;cursor:pointer}
#mtShop button:hover{border-color:#ffd36a}#mtShop button.on{background:#ffd36a;color:#1a1405}#mtShop button.buy{background:#2e7d46}#mtShop button:disabled{opacity:.45;cursor:default}
#mtShop .tabs{display:flex;gap:5px;flex-wrap:wrap}
#mtShop .tools{display:flex;gap:6px;align-items:center;flex-wrap:wrap}#mtShop .tools input[type=search]{flex:1;min-width:140px;padding:7px 9px;border-radius:8px;border:1px solid #ffffff44;background:#0e1824;color:#fff;font:12px system-ui}#mtShop .tools select{padding:6px;border-radius:8px;background:#1d2b44;color:#fff;border:1px solid #ffffff33;font:12px system-ui}#mtShop .pager{display:flex;gap:8px;align-items:center;justify-content:center;font-size:12px}
#mtShop .grid{flex:1;overflow-y:auto;overflow-x:hidden;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));grid-auto-rows:min-content;gap:7px;padding-right:4px}
#mtShop .mtcard{display:flex;flex-direction:row;gap:8px;align-items:center;justify-content:flex-start;text-align:left;min-height:54px;width:auto;max-width:none;min-width:0;box-sizing:border-box;margin:0;padding:8px 10px;overflow:hidden;position:relative}#mtShop .mtcard>div{min-width:0;flex:1}
#mtShop .mtcard i{width:24px;height:24px;border-radius:50%;border:1px solid #ffffff99;flex:none}#mtShop .mtcard span{display:block;font-size:12px}#mtShop .mtcard small{display:block;font-size:11px;color:#ffd56f}
#mtShop .mtcard.sel{border-color:#ffd36a;box-shadow:0 0 0 2px #ffd36a inset}
#mtShop .detail{border-top:1px solid #ffffff22;padding-top:8px;display:flex;flex-direction:column;gap:7px;min-height:118px}
#mtShop .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;font-size:12px}
#mtShop .mtsw{width:26px;height:26px;min-width:0;border-radius:50%;padding:0;flex:none}#mtShop .mtsw.on{box-shadow:0 0 0 3px #ffd36a}
#mtShop input[type=color]{width:40px;height:28px;border:0;background:none;padding:0;cursor:pointer}
@media(max-width:720px){#mtShop .wrap{flex-direction:column}#mtShop .pv{flex:0 0 38%}}`;
 document.head.appendChild(css);
 root=document.createElement('div');root.id='mtShop';root.setAttribute('role','dialog');
 root.innerHTML='<div class="wrap"><div class="pv"><canvas></canvas><div class="views"></div></div><div class="side"><div class="head"><h2></h2><span class="money"></span><button data-a="g"></button><button data-a="x">Tutup (Esc)</button></div><div class="tabs"></div><div class="tools"><input type="search" placeholder="Cari nama / model…"><select><option value="def">Urutan toko</option><option value="name">Nama A–Z</option><option value="lo">Termurah</option><option value="hi">Termahal</option></select></div><div class="grid"></div><div class="pager"></div><div class="detail"></div></div></div>';
 document.body.appendChild(root);
 el={cv:root.querySelector('canvas'),title:root.querySelector('h2'),money:root.querySelector('.money'),tabs:root.querySelector('.tabs'),grid:root.querySelector('.grid'),q:root.querySelector('.tools input'),so:root.querySelector('.tools select'),pager:root.querySelector('.pager'),detail:root.querySelector('.detail'),views:root.querySelector('.views'),gbtn:root.querySelector('[data-a=g]')};
 root.querySelector('[data-a=x]').onclick=()=>closeMenu();
 el.gbtn.onclick=()=>{mine=!mine;page=0;render()};
 el.q.addEventListener('input',()=>{qry=el.q.value.trim().toLowerCase();page=0;render()});el.q.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')el.q.blur()});
 el.so.addEventListener('change',()=>{sortBy=el.so.value;page=0;render()});
 for(const[k,n]of[['body','Seluruh badan'],['face','Wajah'],['feet','Kaki']]){const b=document.createElement('button');b.textContent=n;b.dataset.v=k;b.onclick=()=>{view=k;zoom=1;views()};el.views.appendChild(b)}
 for(const[k,n]of TABS){const b=document.createElement('button');b.textContent=n;b.dataset.t=k;b.onclick=()=>{tab=k;sel=null;page=0;autoView();render()};el.tabs.appendChild(b)}
 el.cv.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:yaw};el.cv.setPointerCapture(e.pointerId)});
 el.cv.addEventListener('pointermove',e=>{if(drag)yaw=drag.y+(e.clientX-drag.x)*.012});
 el.cv.addEventListener('pointerup',()=>drag=null);el.cv.addEventListener('pointercancel',()=>drag=null);
 el.cv.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.max(.6,Math.min(1.5,zoom*(e.deltaY>0?1.08:.93)))},{passive:false});
 /* klik di dalam toko tidak boleh diteruskan ke game (kunci kursor, serang, dll.) */
 for(const t of['mousedown','mouseup','click','touchstart','wheel','contextmenu'])root.addEventListener(t,e=>e.stopPropagation(),{passive:true})}
const autoView=()=>{view=tab==='glasses'?'face':tab==='shoes'?'feet':'body';zoom=1;views()};
const views=()=>{for(const b of el.views.children)b.classList.toggle('on',b.dataset.v===view)};

/* ---------- pratinjau 3D: renderer kecil terpisah, hanya berjalan saat toko terbuka ---------- */
function initPreview(){
 if(R!==null)return;
 try{R=new THREE.WebGLRenderer({canvas:el.cv,antialias:true,alpha:true});R.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5))}catch(e){R=false;console.warn('[toko] pratinjau 3D tidak tersedia',e);return}
 scene=new THREE.Scene();cam=new THREE.PerspectiveCamera(32,1,.05,30);
 scene.add(new THREE.HemisphereLight(0xffffff,0x8a7c66,.85));const d=new THREE.DirectionalLight(0xfff4e0,.55);d.position.set(2,4,3);scene.add(d);
 const disc=new THREE.Mesh(new THREE.CylinderGeometry(.65,.7,.05,36),new THREE.MeshLambertMaterial({color:0xc9a557}));disc.position.y=-.03;scene.add(disc)}
function refreshFigure(){
 if(!R)return;const key=myGender+myShirt;
 if(!fig||figKey!==key){if(fig){F().release(fig);scene.remove(fig)}fig=human(playerLook(myGender,myShirt));figKey=key;scene.add(fig)}
 F().dress(fig,preview,{colors:wardrobeState.colors,glassesOff:!!wardrobeState.glassesOff,shadow:false})}
function loop(){
 if(!isOpen)return;raf=requestAnimationFrame(loop);if(!R||!fig)return;
 const w=el.cv.clientWidth,h=el.cv.clientHeight;if(!w||!h)return;
 if(el.cv.width!==Math.round(w*R.getPixelRatio())||el.cv.height!==Math.round(h*R.getPixelRatio())){R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
 const V={body:[.9,.93,3.8],face:[1.66,1.68,1.05],feet:[.28,.62,1.55]}[view];
 cam.position.set(0,V[1],V[2]*zoom*Math.max(1,.62/cam.aspect));cam.lookAt(0,V[0],0);
 if(!drag&&view==='body')yaw+=.004;fig.rotation.y=yaw;R.render(scene,cam)}

/* ---------- daftar & aksi ---------- */
function apply(){preview&&applyWardrobe(preview);refreshFigure()} // karakter di dunia ikut berubah langsung
function select(it){
 sel=it;if(it.slot==='watch')preview.watch=it.id;else F().equip(preview,it.id);apply();render()}
function setColor(key,c){const h=F().hex(c);if(!h)return;wardrobeState.colors[key]=h;saveWardrobe();apply();
 if(sel&&wardrobeState.worn[sel.slot]===sel.id)sendNow();
 const card=el.grid.querySelector('[data-id="'+sel.id+'"] i');if(card)card.style.background=colorOf(sel);
 for(const b of el.detail.querySelectorAll('.mtsw'))b.classList.toggle('on',b.dataset.c===wardrobeState.colors[b.dataset.k])}
function commit(){saveWardrobe();preview=Object.assign({},wardrobeState.worn);apply();sendNow();render()}
function buy(it){
 if(wardrobeState.owned.includes(it.id))return;
 if(money<it.price){toast('💸 Uangmu tidak cukup untuk membeli '+it.name);beep(200,.2,'square');return}
 money-=it.price;wardrobeState.owned.push(it.id);syncWardrobeInventory();wear(it,true);toast('✅ '+it.name+' dibeli & langsung dipakai');beep(880,.1)}
function wear(it,quiet){
 F().equip(wardrobeState.worn,it.id);if(it.slot==='glasses')wardrobeState.glassesOff=false;commit();if(!quiet)toast('✅ '+it.name+' dikenakan')}
function takeOff(it){wardrobeState.worn[it.slot]=null;if(it.slot==='glasses')wardrobeState.glassesOff=true;commit();toast('👋 '+it.name+' dilepas')}
function swatches(label,key,colors,current){
 const row=document.createElement('div');row.className='row';row.append(label+' ');
 for(const c of colors){const b=document.createElement('button');b.className='mtsw'+(c===current?' on':'');b.style.background=c;b.title=c;b.dataset.c=c;b.dataset.k=key;b.onclick=()=>setColor(key,c);row.appendChild(b)}
 const i=document.createElement('input');i.type='color';i.value=current;i.title='Warna bebas';i.oninput=()=>setColor(key,i.value);row.appendChild(i);return row}
function render(){
 el.money.textContent='Uangmu: '+rp(money);el.gbtn.style.display=wardrobe?'none':'';el.gbtn.textContent=mine?'Untuk karaktermu':'Semua model';
 for(const b of el.tabs.children)b.classList.toggle('on',b.dataset.t===tab);
 let all=listFor(tab);if(qry)all=all.filter(it=>(it.name+' '+it.model).toLowerCase().includes(qry));
 if(sortBy==='name')all=all.slice().sort((a,b)=>a.name.localeCompare(b.name));else if(sortBy==='lo')all=all.slice().sort((a,b)=>a.price-b.price);else if(sortBy==='hi')all=all.slice().sort((a,b)=>b.price-a.price);
 const pages=Math.max(1,Math.ceil(all.length/PER));if(page>=pages)page=pages-1;const items=all.slice(page*PER,page*PER+PER);el.grid.replaceChildren();
 el.pager.replaceChildren();if(pages>1){const mk=(t,d)=>{const b=document.createElement('button');b.textContent=t;b.disabled=d<0?page===0:page>=pages-1;b.onclick=()=>{page+=d;render();el.grid.scrollTop=0};return b};el.pager.append(mk('◀',-1),document.createTextNode('Halaman '+(page+1)+' / '+pages+' · '+all.length+' item'),mk('▶',1))}
 for(const it of items){const own=wardrobeState.owned.includes(it.id),on=wardrobeState.worn[it.slot]===it.id;
  const b=document.createElement('button');b.className='mtcard'+(sel&&sel.id===it.id?' sel':'');b.dataset.id=it.id;
  const dot=document.createElement('i');dot.style.background=colorOf(it);const t=document.createElement('div'),n=document.createElement('span'),s=document.createElement('small');
  n.textContent=it.name;s.textContent=on?'● Sedang dipakai':own?'✔ Dimiliki':rp(it.price);t.append(n,s);b.append(dot,t);b.onclick=()=>select(it);el.grid.appendChild(b)}
 if(!items.length){const d=document.createElement('div');d.style.cssText='grid-column:1/-1;padding:14px;color:#c3d2e0';d.textContent=wardrobe?'Belum punya item di kategori ini. Beli di MyTown Mall.':'Tidak ada item untuk karakter ini di kategori ini. Tekan "Semua model".';el.grid.appendChild(d)}
 el.detail.replaceChildren();
 if(!sel){const d=document.createElement('div');d.className='row';d.textContent=all.length+' item · klik item untuk mencobanya. Geser gambar untuk memutar, roda mouse untuk zoom.';el.detail.appendChild(d);return}
 const it=sel,own=wardrobeState.owned.includes(it.id),on=wardrobeState.worn[it.slot]===it.id;
 const h=document.createElement('div');h.className='row';const nm=document.createElement('b');nm.textContent=it.name;h.appendChild(nm);h.append(own?' · dimiliki':' · '+rp(it.price)+' (sedang dicoba)');el.detail.appendChild(h);
 el.detail.appendChild(swatches(it.slot==='glasses'?'Bingkai':'Warna',it.id,F().colorsFor(it),colorOf(it)));
 if(it.slot==='glasses')el.detail.appendChild(swatches('Lensa',it.id+':lens',[it.lens,'#bfe3f2','#15171d','#4a5a3a','#7a5340','#1d6fae','#d9c2e8','#e0a526'].filter((c,i,a)=>a.indexOf(c)===i),wardrobeState.colors[it.id+':lens']||it.lens));
 const act=document.createElement('div');act.className='row';
 const btn=(t,f,cls,dis)=>{const b=document.createElement('button');b.textContent=t;if(cls)b.className=cls;b.disabled=!!dis;b.onclick=f;act.appendChild(b);return b};
 if(!own)btn('Beli · '+rp(it.price),()=>buy(it),'buy',money<it.price);else if(on)btn('Lepas',()=>takeOff(it));else btn('Pakai',()=>wear(it),'buy');
 btn('Batalkan percobaan',()=>{sel=null;preview=Object.assign({},wardrobeState.worn);apply();render()});
 el.detail.appendChild(act)}

UI.open=function(o){
 o=o||{};build();wardrobe=!!o.wardrobe;const s=o.store;
 tab=(s&&s.tab)||(wardrobe?tab:'top');sel=null;qry='';page=0;el.q.value='';preview=Object.assign({},wardrobeState.worn);
 el.title.textContent=wardrobe?'👔 Rak Baju':'🛍️ '+((s&&s.label)||'Toko MyTown');
 isOpen=true;shopOpen=true;{const t=document.getElementById('toast');if(t)t.style.zIndex=1600}wardrobeSession=true;clearKeys();try{document.exitPointerLock&&document.exitPointerLock()}catch(e){}
 root.style.display='block';initPreview();autoView();yaw=.35;refreshFigure();render();cancelAnimationFrame(raf);loop()};
UI.hide=function(){if(!isOpen)return;isOpen=false;cancelAnimationFrame(raf);root.style.display='none';
 /* lepas figur pratinjau (material, geometri, tekstur baju) agar tidak menetap di RAM/VRAM selama bermain; dibuat ulang saat toko dibuka lagi */
 try{if(fig&&scene){F().release(fig);scene.remove(fig);fig.traverse(function(o){if(o.geometry)o.geometry.dispose()});fig=null;figKey=''}}catch(e){console.warn('[toko] bersihkan pratinjau',e)}
 if(R&&R.renderLists)try{R.renderLists.dispose()}catch(e){}};
UI.isOpen=()=>isOpen;
})();
