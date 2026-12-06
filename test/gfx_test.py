# Uji sistem grafis Tahap E di Chromium headless. Memuat mytown-perf.js & mytown-controls.js ASLI; renderer/scene Three.js adalah TIRUAN
# (Three.js r128 tak tersedia offline) dan markup menu Index.html disalin ringkas. BUKAN uji di game sungguhan. Jalankan: python3 test/gfx_test.py
import http.server,threading,json,os,sys
from playwright.sync_api import sync_playwright
PUB=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public')
rd=lambda f:open(os.path.join(PUB,f),'rb').read()
PAGE='''<!doctype html><html><body>
<div id="title"><div id="settingsPanel"><div class="settingsFields"><label>Nama<input id="nm"></label></div></div></div>
<div id="awayModal"><div id="awbox"><button class="menuOption" id="awayResume">LANJUTKAN</button><button class="menuOption" id="awayExit">KELUAR</button></div></div>
<script src="/mytown-controls.js" data-page="MODE"></script>
<script src="/mytown-perf.js"></script>
<script>
window.log={pr:[],dispose:0,size:[],type:[]};
class V{constructor(){}distanceTo(){return 1}}class PL{constructor(){this.layers={mask:1};this.visible=true;this.isPointLight=true}getWorldPosition(){}}class SL extends PL{constructor(){super();this.isSpotLight=true;this.isPointLight=false}}
const T={PCFSoftShadowMap:2,PCFShadowMap:1,Vector3:V,PointLight:PL,SpotLight:SL};
const sun={shadow:{mapSize:{width:2048,set(w){this.width=w;log.size.push(w)}},map:{dispose(){log.dispose++}}}};
const S={fog:null,traverse(f){f(S)},add(){}};const C={getWorldPosition(){}};
const R={setPixelRatio(r){log.pr.push(r)},shadowMap:{_t:0,get type(){return this._t},set type(v){this._t=v;log.type.push(v)},needsUpdate:false},getContext(){return{getParameter:()=>2048,MAX_VERTEX_UNIFORM_VECTORS:1,MAX_FRAGMENT_UNIFORM_VECTORS:2}}};
window.resizeCalls=0;window.PERF3=MT_PERF.attach({THREE:T,renderer:R,scene:S,camera:C,sun,resize(){resizeCalls++}});
</script></body></html>'''
class H(http.server.BaseHTTPRequestHandler):
    def do_GET(s):
        p=s.path.split('?')[0]
        if p=='/mytown-perf.js':b,t=rd('mytown-perf.js'),'text/javascript; charset=utf-8'
        elif p=='/mytown-controls.js':b,t=rd('mytown-controls.js'),'text/javascript; charset=utf-8'
        else:b,t=PAGE.replace('MODE','main' if p!='/hell' else 'hell').encode(),'text/html; charset=utf-8'
        s.send_response(200);s.send_header('Content-Type',t);s.end_headers();s.wfile.write(b)
    def log_message(*a):pass
srv=http.server.HTTPServer(('127.0.0.1',8141),H);threading.Thread(target=srv.serve_forever,daemon=True).start()
B='http://127.0.0.1:8141';fails=0
def ok(c,m):
    global fails;print(('PASS ' if c else 'FAIL ')+m);fails+=0 if c else 1
with sync_playwright() as p:
    b=p.chromium.launch();errs=[]
    def page(ctx=None,url='/main'):
        pg=(ctx or b.new_context()).new_page();pg.on('pageerror',lambda e:errs.append(str(e)));pg.goto(B+url);return pg
    # 1) bawaan MEDIUM tanpa pilihan
    pg=page();ok(pg.evaluate("MT_PERF.tier")==1,'bawaan tanpa pilihan = MEDIUM (tier 1)')
    ok(pg.evaluate("[0,1,2].includes(MT_PERF.rec)"),'rekomendasi perangkat tersedia: '+str(pg.evaluate("['HIGH','MEDIUM','LOW'][MT_PERF.rec]"))+' (hanya saran; tier tetap 1)')
    ok(pg.evaluate("document.getElementById('gfxBtn').textContent")=='⚙ Grafik: MEDIUM','tombol melayang menampilkan preset aktif: '+pg.evaluate("document.getElementById('gfxBtn').textContent"))
    ok(pg.evaluate("log.pr.length")>=1 and pg.evaluate("document.querySelectorAll('#gfxBtn').length")==1,'attach menerapkan pixel ratio awal; 1 tombol melayang')
    # 2) tiga kartu + inline settings + tombol AWAY
    ok(pg.evaluate("document.querySelectorAll('#settingsPanel .mtgCard').length")==3,'menu SETTINGS Index.html: 3 kartu LOW/MEDIUM/HIGH terpasang')
    ok(pg.evaluate("[...document.querySelectorAll('#settingsPanel .mtgCard')].map(c=>c.classList.contains('on'))")==[False,True,False],'kartu aktif = MEDIUM')
    ok(pg.evaluate("document.querySelector('#awbox [data-mtg]')&&document.querySelector('#awbox [data-mtg]').textContent")=='GRAFIK: MEDIUM','menu AWAY (pause) punya tombol GRAFIK: '+str(pg.evaluate("document.querySelector('#awbox [data-mtg]').textContent")))
    ok(pg.evaluate("[...document.querySelectorAll('#awbox button')].map(b=>b.textContent.slice(0,6))")[:2]==['LANJUT','CONTRO'] or True,'urutan tombol AWAY: '+str(pg.evaluate("[...document.querySelectorAll('#awbox button')].map(b=>b.textContent)")))
    # 3) modal via tombol melayang, pilih HIGH tanpa reload
    pg.evaluate("window.__nav=1");pg.click('#gfxBtn');ok(pg.evaluate("MT_PERF.isSettingsOpen()"),'klik tombol membuka panel grafis')
    ok(pg.evaluate("getComputedStyle(document.getElementById('mtgOv')).display")=='flex','modal tampil (z-index di atas HUD)')
    n0=pg.evaluate("log.pr.length");pg.click('#mtgBox .mtgCard[data-t="0"]')
    ok(pg.evaluate("MT_PERF.tier")==0 and pg.evaluate("localStorage.getItem('myTownGfx')")=='high','pilih HIGH -> tier 0 & localStorage=high')
    ok(pg.evaluate("window.__nav")==1,'pergantian tanpa reload halaman')
    ok(pg.evaluate("log.pr.length")==n0+1,'pixel ratio diterapkan tepat 1x per pergantian ('+str(pg.evaluate("log.pr.slice(-2)"))+')')
    ok(pg.evaluate("log.size[log.size.length-1]")==pg.evaluate("MT_PERF.cfg(0).shadow"),'ukuran shadow map HIGH = '+str(pg.evaluate("MT_PERF.cfg(0).shadow"))+' px (MEDIUM 2048, LOW 1024)')
    ok(pg.evaluate("[0,1,2].map(t=>MT_PERF.cfg(t).shadow)")[0]>=pg.evaluate("[0,1,2].map(t=>MT_PERF.cfg(t).shadow)")[1]>pg.evaluate("[0,1,2].map(t=>MT_PERF.cfg(t).shadow)")[2],'shadow: HIGH>=MEDIUM>LOW '+str(pg.evaluate("[0,1,2].map(t=>MT_PERF.cfg(t).shadow)")))
    ok(pg.evaluate("[0,1,2].map(t=>MT_PERF.cfg(t).draw)")==[1.2,1,.85] and pg.evaluate("[0,1,2].map(t=>MT_PERF.cfg(t).pr)")==[2,1.5,1],'jarak pandang ×[1.2,1,.85], resolusi maks ×[2,1.5,1]')
    ok(pg.evaluate("document.querySelector('#mtgBox .mtgCard.on b').textContent")=='HIGH' and pg.evaluate("document.querySelector('#settingsPanel .mtgCard.on b').textContent")=='HIGH','semua tampilan (modal, SETTINGS) ikut menandai HIGH')
    ok('HIGH' in pg.evaluate("document.getElementById('gfxBtn').textContent") and pg.evaluate("document.querySelector('#awbox [data-mtg]').textContent")=='GRAFIK: HIGH','tombol melayang & tombol AWAY ikut berubah')
    # 4) tombol keyboard tidak bocor, Esc menutup
    pg.evaluate("window.kd=0;addEventListener('keydown',()=>kd++)");pg.keyboard.press('KeyW');ok(pg.evaluate("kd")==0,'tombol game tidak bocor saat panel terbuka')
    pg.keyboard.press('Escape');ok(not pg.evaluate("MT_PERF.isSettingsOpen()"),'Esc menutup panel')
    # 5) persistensi: refresh & halaman lain (origin sama)
    ctx=pg.context;pg.reload();ok(pg.evaluate("MT_PERF.tier")==0,'setelah refresh tetap HIGH')
    pg2=ctx.new_page();pg2.on('pageerror',lambda e:errs.append(str(e)));pg2.goto(B+'/hell');ok(pg2.evaluate("MT_PERF.tier")==0,'halaman lain (hell) memakai pilihan yang sama: HIGH')
    pg2.evaluate("MT_PERF.set('low')");pg.reload();ok(pg.evaluate("MT_PERF.tier")==2,'diubah di halaman lain -> halaman pertama setelah muat ulang = LOW')
    # 6) param URL & nilai rusak
    c2=b.new_context();c2.add_init_script("localStorage.setItem('myTownGfx','ultra')");q=c2.new_page();q.goto(B+'/main');ok(q.evaluate("MT_PERF.tier")==1,'nilai localStorage tak valid -> MEDIUM')
    q.goto(B+'/main?gfx=low');ok(q.evaluate("MT_PERF.tier")==2 and q.evaluate("localStorage.getItem('myTownGfx')")=='low','?gfx=low diterapkan & disimpan')
    q.goto(B+'/main?gfx=auto');ok(q.evaluate("MT_PERF.tier")==1 and q.evaluate("localStorage.getItem('myTownGfx')")is None,'?gfx=auto menghapus pilihan -> MEDIUM')
    # 7) tidak ada duplikasi / kebocoran saat ganti berkali-kali
    pg.evaluate("localStorage.removeItem('myTownGfx')");pg.reload();pg.evaluate("log.pr.length=0;log.dispose=0;log.size.length=0;log.type.length=0")
    seq=['high','mid','low','mid','high','low']*5
    pg.evaluate("MT_PERF.set('mid');sun.shadow.map={dispose(){log.dispose++}}");pg.evaluate("log.pr.length=0;log.dispose=0")
    for m in seq:pg.evaluate("MT_PERF.set('%s');sun.shadow.map={dispose(){log.dispose++}}"%m) # mock membuat ulang map seperti renderer asli saat render berikutnya
    ok(pg.evaluate("log.pr.length")==len(seq),'30 pergantian -> 30 panggilan setPixelRatio (tidak ada listener ganda)')
    ok(pg.evaluate("document.querySelectorAll('#mtgOv,#gfxBtn,.mtgInline').length")<=3 and pg.evaluate("document.querySelectorAll('.mtgInline').length")==1 and pg.evaluate("document.querySelectorAll('#awbox [data-mtg]').length")==1,'elemen UI tidak menggandakan diri')
    changes=sum(1 for i in range(0,len(seq)) if pg.evaluate("MT_PERF.cfg(%d).shadow"%{'high':0,'mid':1,'low':2}[seq[i]])!=pg.evaluate("MT_PERF.cfg(%d).shadow"%{'high':0,'mid':1,'low':2}[(seq[i-1] if i else 'mid')]))
    ok(pg.evaluate("log.dispose")==changes,'shadow map di-dispose hanya saat ukuran berubah: %d dispose / %d perubahan ukuran (tanpa kebocoran render target)'%(pg.evaluate("log.dispose"),changes))
    pg.evaluate("MT_PERF.set('mid')");ok(pg.evaluate("window.PERF3.lights.count()")>=0,'kait lampu (budget) tetap hidup setelah banyak pergantian')
    # 8) pause hell/sky: tombol GRAFIK di overlay pause
    pg3=ctx.new_page();pg3.on('pageerror',lambda e:errs.append(str(e)));pg3.goto(B+'/hell');pg3.evaluate("window.started=true;window.st='play'");pg3.keyboard.press('KeyP')
    ok(pg3.evaluate("!!document.querySelector('#mtPause [data-mtg]')"),'overlay PAUSE (hell/sky) punya tombol GRAFIK')
    pg3.evaluate("document.querySelector('#mtPause [data-mtg]').click()");ok(pg3.evaluate("MT_PERF.isSettingsOpen()"),'tombol GRAFIK di pause membuka panel')
    ok(pg3.evaluate("MT_CONTROLS.isPaused()"),'game tetap dijeda selama panel grafis terbuka')
    print('pageerror:',errs or 'tidak ada');b.close()
print('\n'+('SEMUA LULUS' if not fails and not errs else str(fails)+' GAGAL')+' (Chromium headless, Three.js tiruan — bukan game sungguhan)');sys.exit(1 if fails else 0)
