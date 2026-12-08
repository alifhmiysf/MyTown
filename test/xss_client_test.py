# Uji sink DOM-XSS klien (Index.html onRom): potongan kode ASLI dari backup (_bak_sec) vs versi baru dieksekusi di Chromium. Jalankan: python3 test/xss_client_test.py
import os,re,sys
from playwright.sync_api import sync_playwright
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')
old=open(os.path.join(R,'_bak_sec','Index.html'),encoding='utf8').read();new=open(os.path.join(R,'public','Index.html'),encoding='utf8').read()
def cut(s,a,b):
    i=s.index(a);j=s.index(b,i)+len(b);return s[i:j]
frag_old=cut(old,"inv.innerHTML='💞 <b>'+(r.from||'Pemain')+'</b> mengajakmu berinteraksi<br>';","mengajakmu berinteraksi<br>';")
frag_new=cut(new,"inv.textContent='';inv.appendChild(document.createTextNode('💞 '));","inv.appendChild(document.createElement('br'));")
fails=0
def ok(c,m):
    global fails;print(('PASS ' if c else 'FAIL ')+m);fails+=0 if c else 1
PAYLOADS=['<img src=x onerror="window.__xss=(window.__xss||0)+1">','<svg onload="window.__xss=(window.__xss||0)+1">','</b><script>window.__xss=1</script>','Tom & <i>Jo</i> <b>x</b>']
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    for label,frag,vuln in [('LAMA',frag_old,True),('BARU',frag_new,False)]:
        for pl in PAYLOADS:
            pg.set_content('<div id=inv></div>');pg.evaluate("window.__xss=0")
            pg.evaluate("(a)=>{const inv=document.getElementById('inv');const r={from:a};"+frag+"}",pl);pg.wait_for_timeout(120)
            xss=pg.evaluate("window.__xss|0");inj=pg.evaluate("document.querySelectorAll('#inv img,#inv svg,#inv script,#inv i').length")+max(0,pg.evaluate("document.querySelectorAll('#inv b').length")-1);
            if vuln:ok(inj>0 or xss>0,'%s: payload %r -> elemen disuntik=%d, skrip jalan=%d (rentan, terbukti)'%(label,pl[:30],inj,xss))
            else:ok(inj==0 and xss==0,'%s: payload %r -> elemen disuntik=%d, skrip jalan=%d (aman)'%(label,pl[:30],inj,xss))
    pg.set_content('<div id=inv></div>');pg.evaluate("(a)=>{const inv=document.getElementById('inv');const r={from:a};"+frag_new+"}",'Tom & <i>Jo')
    ok(pg.evaluate("document.getElementById('inv').textContent")=='💞 Tom & <i>Jo mengajakmu berinteraksi','BARU: teks tampil apa adanya (fitur undangan tetap berfungsi): '+pg.evaluate("document.getElementById('inv').textContent"))
    ok(pg.evaluate("document.querySelectorAll('#inv b').length")==1,'BARU: tetap 1 elemen <b> milik game (bukan dari payload)')
    b.close()
# sink lain: pastikan tidak ada innerHTML yang memakai data remote (r.from / q.n / r.name / chat) di Index.html baru
bad=[m.group(0)[:100] for m in re.finditer(r"innerHTML\s*=[^;]*(r\.from|q\.n\b|r\.name|\.chat\b|q\.chat|p\.name)[^;]*;",new)]
ok(not bad,'Index.html baru: tidak ada innerHTML yang memakai data pemain lain '+(str(bad) if bad else ''))
print('\n'+('SEMUA LULUS' if not fails else str(fails)+' GAGAL')+' (Chromium headless, potongan kode asli; bukan sesi multiplayer sungguhan)');sys.exit(1 if fails else 0)
