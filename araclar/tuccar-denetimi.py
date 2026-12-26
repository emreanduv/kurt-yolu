"""Seyyar tüccar penceresi her bölgede GERÇEK dokunuşla kapanıyor mu? (Emre, 26 Aralık 2026: "Kaldı bu böyle ya")
Ayrıca: A / Enter / oyun koluyla alışveriş ve görünür seçim, hızlı ikinci dokunuş, tek pencere, Android geri tuşu.
Kullanım: npx vite build && python3 araclar/tuccar-denetimi.py dist [Otag,Orman,...] [ekran-öneki]
Harita kaydıkça düğmelerin dokunma alanı göründüğü yerden ayrılıyordu; bu yüzden haritanın kaydığı bölgeler önemlidir."""
import os, sys, functools, threading, http.server
from playwright.sync_api import sync_playwright
KOK = sys.argv[1] if len(sys.argv) > 1 else 'dist'
BOLGE = (sys.argv[2] if len(sys.argv) > 2 else 'Otag,Orman,Idil,Ural,Kizilkum,Ergenekon,Altay').split(',')
ON = sys.argv[3] if len(sys.argv) > 3 else ''
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(S, directory=KOK))
threading.Thread(target=sv.serve_forever, daemon=True).start()
HAZIR = """()=>{localStorage.setItem('%s','tr');localStorage.setItem('kurt-yolu-rehber',JSON.stringify({kapali:true,gor:{}}))}""" % 'mranduv.dil'
SAHNE = "()=>__oyun.scene.getScenes(true)[0]"
BITIR = "()=>{const s=__oyun.scene.getScenes(true)[0];for(let i=0;i<600&&s.diyalog.acik;i++)s.diyalog.ilerle()}"
AC = """()=>{const s=__oyun.scene.getScenes(true)[0];s.hedef=null;
 const k=s.kisiler.find(k=>k.img.texture.key==='k_tuccar');s.temur.setPosition(k.img.x,k.img.y+18);s.cameras.main.centerOn(k.img.x,k.img.y);k.sonra()}"""
YER = """ad=>{const s=__oyun.scene.getScenes(true)[0],c=__oyun.canvas.getBoundingClientRect(),f=c.width/__oyun.scale.width;
 const b=(s.__butonlar||[]).filter(b=>b.active).find(b=>b.etiket.text.includes(ad));return b?[c.x+b.x*f,c.y+b.y*f]:null}"""
DURUM = """()=>{const s=__oyun.scene.getScenes(true)[0];return{kilit:!!s.kilit,dugme:(s.__butonlar||[]).filter(b=>b.active).length,kay:Math.round(s.cameras.main.scrollY),
 yazi:s.children.list.filter(o=>o.depth===9500).flatMap(o=>o.list.map(x=>x.text).filter(Boolean))}}"""
# A tuşu, klavye ve oyun koluyla alışveriş; hızlı ikinci dokunuş; tek pencere; Android geri tuşu (window.mrGeri)
KOL = "()=>{window.__kol={buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0]};navigator.getGamepads=()=>[window.__kol]}"
TAKIP = """()=>{const s=__oyun.scene.getScenes(true)[0],g=s&&s.__odakG;
 return s?{sahne:s.scene.key,kilit:!!s.kilit,odak:s.__odak&&s.__odak.active?s.__odak.etiket.text:'',cizili:!!(g&&g.commandBuffer.length),
  para:(s.canYazi?.text||''),hedef:!!s.hedef,konusma:!!s.diyalog?.acik,pencere:s.children.list.filter(o=>o.depth===9500).length}:{sahne:null}}"""
PERDE = "()=>[...document.querySelectorAll('.kr-perde h2')].map(x=>x.textContent).join()"
def kumanda_denetimi(b):
    g = b.new_context(viewport={'width': 393, 'height': 852}, has_touch=True).new_page(); r = {}; hata = []
    g.on('pageerror', lambda e: hata.append(str(e)))
    g.add_init_script('(' + HAZIR + ')();localStorage.getItem("kurt-yolu-kayit-v1")||localStorage.setItem("kurt-yolu-kayit-v1",JSON.stringify({bolge:"Altay",akce:300,bayrak:{giris:true}}))')
    g.goto(f'http://127.0.0.1:{sv.server_port}/'); g.wait_for_timeout(2000)
    bek = lambda ms=250: g.wait_for_timeout(ms)
    tk = lambda: g.evaluate(TAKIP)
    geri = lambda: (g.evaluate("()=>window.mrGeri?window.mrGeri():'cik'"), bek(400))[0]
    ekran_tusu = lambda t: (g.evaluate("t=>{__kumanda.bas('pad',t,true);__kumanda.bas('pad',t,false)}", t), bek())
    def kol(i): g.evaluate("i=>{__kol.buttons[i].pressed=true}", i); bek(); g.evaluate("i=>{__kol.buttons[i].pressed=false}", i); bek()
    klavye = lambda t: (g.keyboard.press(t), bek())
    def ac(): g.evaluate(AC); bek(400)
    # ana menü: sorusuz kapanmaz, Oyunda kal kapatır, Çık çıkışı ister
    g.evaluate("()=>{window.__cik=0;window.MrAndroid={cik(){window.__cik++}}}")
    r['menüde geri sorar'] = geri() == 'tamam' and 'çıkılsın' in g.evaluate(PERDE)
    geri(); r['ikinci geri kalır'] = g.evaluate(PERDE) == '' and g.evaluate('__cik') == 0
    geri(); g.evaluate("()=>document.querySelector('.kr-perde [data-a=evet]')?.click()"); r['Çık çıkar'] = g.evaluate('__cik') == 1
    klavye('ArrowDown')
    g.evaluate("()=>{const s=__oyun.scene.getScenes(true)[0];s.__butonlar.find(b=>b.etiket.text==='Devam Et').emit('pointerdown',{},0,0);s.__butonlar.find(b=>b.etiket.text==='Devam Et').emit('pointerup',{},0,0)}")
    bek(2200)
    for _ in range(3): g.evaluate(BITIR); bek()
    para = lambda: int(tk()['para'].rsplit(' ', 1)[-1])
    for ad, asagi, a in (('ekran A', lambda: ekran_tusu('asagi'), lambda: ekran_tusu('a')), ('klavye Enter', lambda: klavye('ArrowDown'), lambda: klavye('Enter')), ('oyun kolu A', lambda: kol(13), lambda: kol(0))):
        if ad == 'oyun kolu A': g.evaluate(KOL)
        ac(); d = tk(); r[ad + ' odak görünür'] = d['cizili'] and 'Kımız' in d['odak']
        asagi(); once = para(); a(); d = tk()
        r[ad + ' satın alır'] = para() == once - 18 and d['kilit'] and 'Kurut' in d['odak'] and d['cizili']   # seçim aynı satırda kalır
        for _ in range(8): asagi()
        if ad == 'ekran A':   # hızlı iki basış: ilki kapatır, ikincisi yanındaki tüccarla konuşma açmaz
            g.evaluate("()=>{for(let i=0;i<2;i++){__kumanda.bas('pad','a',true);__kumanda.bas('pad','a',false)}}"); bek(); r['ikinci A konuşma açmaz'] = not tk()['konusma']
        else: a()
        d = tk(); r[ad + ' Kapat'] = not d['kilit'] and d['pencere'] == 0
        bek(400); g.evaluate(BITIR); bek(); g.evaluate(BITIR); bek()
        if tk()['kilit']: g.evaluate("()=>__kumanda.bas('pad','b',true)"); g.evaluate("()=>__kumanda.bas('pad','b',false)"); bek(500)
    # üst üste açılmaz; hızlı ikinci dokunuş yürütmez, sonraki dokunuş yürütür
    ac(); g.evaluate(AC); bek(400); r['tek pencere'] = tk()['pencere'] == 1
    k = g.evaluate(YER, 'Kapat'); g.touchscreen.tap(*k); g.touchscreen.tap(*k); bek(60); d = tk()
    r['ikinci dokunuş yürütmez'] = not d['kilit'] and not d['hedef'] and not d['konusma']
    bek(500); g.touchscreen.tap(70, 500); bek(40); r['sonra yürür'] = tk()['hedef']
    # geri: pencere kapanır; oyunda mola; ikinci geri devam
    g.evaluate("()=>{__oyun.scene.getScenes(true)[0].hedef=null}"); ac(); geri(); d = tk(); r['geri tüccarı kapatır'] = not d['kilit'] and d['pencere'] == 0 and g.evaluate(PERDE) == ''
    bek(400); geri(); r['geri mola açar'] = 'Mola' in g.evaluate(PERDE); geri(); r['geri devam eder'] = g.evaluate(PERDE) == '' and tk()['sahne'] == 'Altay'
    # Tam Sürüm ekranında B ve geri "Sonra"dır, satın alımı geri yüklemez
    g.evaluate("""()=>{const p=document.createElement('div');p.className='kr-perde';window.__bas='';for(const a of ['al','geri','sonra']){const d=document.createElement('button');d.dataset.a=a;d.textContent=a;d.onclick=()=>{window.__bas=a;p.remove()};p.append(d)}document.body.append(p)}""")
    geri(); r['Tam Sürümde geri = Sonra'] = g.evaluate('__bas') == 'sonra'
    g.context.close()
    kaldi = [a for a, v in r.items() if not v] + hata[:2]
    print('Kumanda ve geri tuşu', r, 'KALDI ' + str(kaldi) if kaldi else 'TEMİZ', flush=True)
    return kaldi
kotu = []
# Android kabuğu geri tuşunu oyuna sormalı
java = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'android/app/src/main/java/com/anduv/kurtyolu/MainActivity.java'), encoding='utf8').read()
if not all(x in java for x in ('geriTusuKur();', 'window.mrGeri()', 'OnBackPressedCallback(true)', '"MrAndroid"')): print('MainActivity geri tuşunu oyuna sormuyor'); kotu.append('MainActivity')
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist'])
    for ad in BOLGE:
        g = b.new_context(viewport={'width': 393, 'height': 852}, has_touch=True).new_page(); hata = []
        g.on('pageerror', lambda e: hata.append(str(e)))
        g.add_init_script('(' + HAZIR + ')()')
        g.goto(f'http://127.0.0.1:{sv.server_port}/'); g.wait_for_timeout(1500)
        g.evaluate("k=>{__oyun.scene.getScenes(true)[0].scene.start(k)}", ad); g.wait_for_timeout(1500)
        for _ in range(3):   # giriş konuşması bitmeden pencere açılmasın (oyunda da açılmaz)
            g.evaluate(BITIR); g.wait_for_timeout(250)
        def dokun(x, y): g.touchscreen.tap(x, y); g.wait_for_timeout(350)
        def ac(): g.evaluate(AC); g.wait_for_timeout(350)
        r = {}
        ac(); d = g.evaluate(DURUM); r['kay'] = d['kay']; r['açık'] = d['kilit'] and d['dugme'] > 0
        if ON: g.screenshot(path=f'{ON}_{ad}.png')
        dokun(*g.evaluate(YER, 'Kımız')); r['satın alma yanıtı'] = 'Akçen yetmiyor.' in g.evaluate(DURUM)['yazi']
        k = g.evaluate(YER, 'Kapat'); dokun(*k); d = g.evaluate(DURUM); r['kapat'] = not d['kilit'] and d['dugme'] == 0
        ac()   # pencerenin içindeki boşluk kapatmaz, dışı kapatır
        dokun(196, 128); r['iç kapatmaz'] = g.evaluate(DURUM)['kilit']
        dokun(196, 835); d = g.evaluate(DURUM); r['dış kapatır'] = not d['kilit'] and d['dugme'] == 0
        kaldi = [a for a, v in r.items() if v is False] + hata[:2]
        print(ad, r, 'KALDI ' + str(kaldi) if kaldi else 'TEMİZ', flush=True)
        if kaldi: kotu.append(ad)
        g.context.close()
    if kumanda_denetimi(b): kotu.append('Kumanda')
    b.close()
print('SONUÇ', 'KALDI ' + str(kotu) if kotu else 'GEÇTİ'); sys.exit(1 if kotu else 0)
