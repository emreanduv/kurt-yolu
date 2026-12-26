"""Seyyar tüccar penceresi her bölgede GERÇEK dokunuşla kapanıyor mu? (Emre, 26 Aralık 2026: "Kaldı bu böyle ya")
Kullanım: npx vite build && python3 araclar/tuccar-denetimi.py dist [Otag,Orman,...] [ekran-öneki]
Aynı pencere oyun koluyla ve klavyeyle de denenir (gezin, satın al, kapat); Kapat'a hızlı iki dokunuş kahramanı yürütmemeli,
pencere üst üste iki kez açılmamalı, Android geri tuşu (window.mrGeri) pencereyi kapatmalı, haritada molayı açmalı.
Harita kaydıkça düğmelerin dokunma alanı göründüğü yerden ayrılıyordu; bu yüzden haritanın kaydığı bölgeler önemlidir."""
import sys, functools, threading, http.server
from playwright.sync_api import sync_playwright
KOK = sys.argv[1] if len(sys.argv) > 1 else 'dist'
BOLGE = (sys.argv[2] if len(sys.argv) > 2 else 'Otag,Orman,Idil,Ural,Kizilkum,Ergenekon,Altay').split(',')
ON = sys.argv[3] if len(sys.argv) > 3 else ''
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(S, directory=KOK))
threading.Thread(target=sv.serve_forever, daemon=True).start()
HAZIR = """()=>{localStorage.setItem('%s','tr');localStorage.setItem('kurt-yolu-rehber',JSON.stringify({kapali:true,gor:{}}));
 window.__kol=null;navigator.getGamepads=()=>window.__kol?[window.__kol]:[]}""" % 'mranduv.dil'
SAHNE = "()=>__oyun.scene.getScenes(true)[0]"
BITIR = "()=>{const s=__oyun.scene.getScenes(true)[0];for(let i=0;i<600&&s.diyalog.acik;i++)s.diyalog.ilerle()}"
AC = """()=>{const s=__oyun.scene.getScenes(true)[0];s.hedef=null;
 const k=s.kisiler.find(k=>k.img.texture.key==='k_tuccar');s.temur.setPosition(k.img.x,k.img.y+18);s.cameras.main.centerOn(k.img.x,k.img.y);k.sonra()}"""
YER = """ad=>{const s=__oyun.scene.getScenes(true)[0],c=__oyun.canvas.getBoundingClientRect(),f=c.width/__oyun.scale.width;
 const b=(s.__butonlar||[]).filter(b=>b.active).find(b=>b.etiket.text.includes(ad));return b?[c.x+b.x*f,c.y+b.y*f]:null}"""
DURUM = """()=>{const s=__oyun.scene.getScenes(true)[0];return{kilit:!!s.kilit,dugme:(s.__butonlar||[]).filter(b=>b.active).length,kay:Math.round(s.cameras.main.scrollY),
 yazi:s.children.list.filter(o=>o.depth===9500).flatMap(o=>o.list.map(x=>x.text).filter(Boolean))}}"""
# kahraman tüccarın yanına konur; konuşma ve pencere gerçekten tuşla açılır
YANINA = """()=>{const s=__oyun.scene.getScenes(true)[0];s.hedef=null;
 const k=s.kisiler.find(k=>k.img.texture.key==='k_tuccar');s.temur.setPosition(k.img.x,k.img.y+18);s.cameras.main.centerOn(k.img.x,k.img.y)}"""
PARA = "()=>JSON.parse(localStorage.getItem('kurt-yolu-kayit-v1')||'{}')"
ODAK = "()=>{const s=__oyun.scene.getScenes(true)[0];return s.__odak?.active?s.__odak.etiket.text:''}"
YERI = "()=>{const s=__oyun.scene.getScenes(true)[0];return{x:s.temur.x,y:s.temur.y,hedef:!!s.hedef,konusma:!!s.diyalog.acik}}"
PENCERE = "()=>__oyun.scene.getScenes(true)[0].children.list.filter(o=>o.depth===9500).length"
KAYIT = "()=>{localStorage.setItem('kurt-yolu-kayit-v1',JSON.stringify({bolge:'%s',akce:500,kimiz:3}))}"
KOLDUGME = {'a': 0, 'b': 1, 'yukari': 12, 'asagi': 13}
KLAVYE = {'a': 'Enter', 'b': 'KeyX', 'yukari': 'ArrowUp', 'asagi': 'ArrowDown'}
kotu = []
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
        # hızlı iki dokunuş: ikincisi haritaya geçip kahramanı yürütmesin, pencereyi yeniden açmasın; az sonraki dokunuş yine yürütsün
        for aralik in (90, 250):
            g.evaluate(AC); g.wait_for_timeout(350); k = g.evaluate(YER, 'Kapat'); once = g.evaluate(YERI)
            g.touchscreen.tap(*k); g.wait_for_timeout(aralik); g.touchscreen.tap(*k); g.wait_for_timeout(500); son = g.evaluate(YERI)
            r[f'çift dokunuş {aralik}'] = abs(son['x'] - once['x']) + abs(son['y'] - once['y']) < 1 and not son['hedef'] and not son['konusma'] and not g.evaluate(DURUM)['kilit']
        g.wait_for_timeout(300); g.touchscreen.tap(120, 640); g.wait_for_timeout(60); r['sonra yürür'] = g.evaluate(YERI)['hedef']
        # üst üste iki açma: tek pencere, tek Kapat yeter
        g.evaluate(AC); g.evaluate(AC); g.wait_for_timeout(350); r['tek pencere'] = g.evaluate(PENCERE) == 1
        dokun(*g.evaluate(YER, 'Kapat')); d = g.evaluate(DURUM); r['tek kapat yeter'] = g.evaluate(PENCERE) == 0 and not d['kilit'] and d['dugme'] == 0
        while g.evaluate(PENCERE): dokun(*g.evaluate(YER, 'Kapat'))
        # klavye ve oyun kolu: yanına git, konuş, gez, al, kapat
        def bas(ad_):   # sahnedeki düğmeye doğrudan bas
            g.evaluate("""ad=>{const s=__oyun.scene.getScenes(true)[0],b=(s.__butonlar||[]).filter(b=>b.active).find(b=>b.etiket.text.includes(ad)),o={stopPropagation(){}};
 if(b){b.emit('pointerdown',{},0,0,o);b.emit('pointerup',{},0,0,o)}}""", ad_); g.wait_for_timeout(100)
        def bastan():   # kesesi dolu, teçhizatsız kayıtla bölgeye gir
            g.evaluate(KAYIT % ad); g.reload(); g.wait_for_timeout(1500); bas('Devam'); g.wait_for_timeout(2000)
            for _ in range(3): g.evaluate(BITIR); g.wait_for_timeout(250)
        def tus(kol, t):
            if kol:
                g.evaluate("i=>{const b=[...Array(17)].map(()=>({pressed:false}));b[i].pressed=true;window.__kol={buttons:b,axes:[0,0]}}", KOLDUGME[t]); g.wait_for_timeout(120)
                g.evaluate("()=>{window.__kol={buttons:[...Array(17)].map(()=>({pressed:false})),axes:[0,0]}}"); g.wait_for_timeout(120)
            else: g.keyboard.press(KLAVYE[t], delay=60); g.wait_for_timeout(180)
        for kol, isim in ((False, 'klavye'), (True, 'kol')):
            bastan(); g.evaluate(YANINA); g.wait_for_timeout(200)
            for _ in range(8):
                tus(kol, 'a')
                if g.evaluate(DURUM)['kilit']: break
            r[isim + ' açar'] = g.evaluate(DURUM)['kilit']
            if not r[isim + ' açar']: continue
            g.wait_for_timeout(200); p0 = g.evaluate(PARA); tus(kol, 'a'); p1 = g.evaluate(PARA)
            r[isim + ' alır'] = p1.get('akce', 0) < p0.get('akce', 0) and p1.get('kimiz', 0) == p0.get('kimiz', 0) + 1
            tus(kol, 'asagi'); o1 = g.evaluate(ODAK); q0 = g.evaluate(PARA); tus(kol, 'a'); q1 = g.evaluate(PARA); o2 = g.evaluate(ODAK)
            r[isim + ' gezer'] = bool(o1) and 'Kımız' not in o1 and q1.get('akce', 0) < q0.get('akce', 0)
            # alınca odak ilk mala sıçramasın: bir sonraki A yanlış malı aldırırdı
            r[isim + ' odak kalır'] = bool(o2) and 'Kımız' not in o2
            tus(kol, 'b'); d = g.evaluate(DURUM); r[isim + ' kapatır'] = not d['kilit'] and d['dugme'] == 0
            while g.evaluate(PENCERE): bas('Kapat')
            # Kapat'ın üstünde A'ya hızlı iki basış tüccarla yeniden konuşturmasın
            g.evaluate(AC); g.wait_for_timeout(300)
            for _ in range(8): tus(kol, 'asagi')
            r[isim + ' Kapat\'a iner'] = 'Kapat' in g.evaluate(ODAK)
            if r[isim + ' Kapat\'a iner']:
                if kol: tus(kol, 'a'); tus(kol, 'a')
                else: g.keyboard.press('Enter'); g.wait_for_timeout(120); g.keyboard.press('Enter')
                g.wait_for_timeout(200); r[isim + ' çift basış'] = not g.evaluate(YERI)['konusma'] and not g.evaluate(DURUM)['kilit']
            for _ in range(2): g.evaluate(BITIR); g.wait_for_timeout(200)
            while g.evaluate(PENCERE): dokun(*g.evaluate(YER, 'Kapat'))
            g.wait_for_timeout(500)
        # Android geri tuşu
        GERI = "()=>window.mrGeri?window.mrGeri():'cik'"
        PERDE = "()=>[...document.querySelectorAll('.kr-perde h2')].map(x=>x.textContent).join('|')"
        ac(); y = g.evaluate(GERI); g.wait_for_timeout(250); d = g.evaluate(DURUM); r['geri pencereyi kapatır'] = y != 'cik' and not d['kilit'] and d['dugme'] == 0 and not g.evaluate(PERDE)
        while g.evaluate(PENCERE): dokun(*g.evaluate(YER, 'Kapat'))
        y = g.evaluate(GERI); g.wait_for_timeout(250); r['geri mola açar'] = y != 'cik' and 'Mola' in g.evaluate(PERDE)
        y = g.evaluate(GERI); g.wait_for_timeout(250); r['geri molayı kapatır'] = y != 'cik' and not g.evaluate(PERDE)
        g.evaluate("()=>__oyun.scene.getScenes(true)[0].scene.start('Menu')"); g.wait_for_timeout(900)
        y = g.evaluate(GERI); g.wait_for_timeout(150); r['menüde sorar'] = y != 'cik' and 'çıkılsın' in g.evaluate("()=>document.body.innerText")
        kaldi = [a for a, v in r.items() if v is False] + hata[:2]
        print(ad, r, 'KALDI ' + str(kaldi) if kaldi else 'TEMİZ', flush=True)
        if kaldi: kotu.append(ad)
        g.context.close()
    b.close()
print('SONUÇ', 'KALDI ' + str(kotu) if kotu else 'GEÇTİ'); sys.exit(1 if kotu else 0)
