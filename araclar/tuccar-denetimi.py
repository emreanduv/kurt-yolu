"""Seyyar tüccar penceresi her bölgede GERÇEK dokunuşla kapanıyor mu? (Emre, 26 Aralık 2026: "Kaldı bu böyle ya")
Kullanım: npx vite build && python3 araclar/tuccar-denetimi.py dist [Otag,Orman,...] [ekran-öneki]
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
HAZIR = """()=>{localStorage.setItem('%s','tr');localStorage.setItem('kurt-yolu-rehber',JSON.stringify({kapali:true,gor:{}}))}""" % 'mranduv.dil'
SAHNE = "()=>__oyun.scene.getScenes(true)[0]"
BITIR = "()=>{const s=__oyun.scene.getScenes(true)[0];for(let i=0;i<600&&s.diyalog.acik;i++)s.diyalog.ilerle()}"
AC = """()=>{const s=__oyun.scene.getScenes(true)[0];s.hedef=null;
 const k=s.kisiler.find(k=>k.img.texture.key==='k_tuccar');s.temur.setPosition(k.img.x,k.img.y+18);s.cameras.main.centerOn(k.img.x,k.img.y);k.sonra()}"""
YER = """ad=>{const s=__oyun.scene.getScenes(true)[0],c=__oyun.canvas.getBoundingClientRect(),f=c.width/__oyun.scale.width;
 const b=(s.__butonlar||[]).filter(b=>b.active).find(b=>b.etiket.text.includes(ad));return b?[c.x+b.x*f,c.y+b.y*f]:null}"""
DURUM = """()=>{const s=__oyun.scene.getScenes(true)[0];return{kilit:!!s.kilit,dugme:(s.__butonlar||[]).filter(b=>b.active).length,kay:Math.round(s.cameras.main.scrollY),
 yazi:s.children.list.filter(o=>o.depth===9500).flatMap(o=>o.list.map(x=>x.text).filter(Boolean))}}"""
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
        kaldi = [a for a, v in r.items() if v is False] + hata[:2]
        print(ad, r, 'KALDI ' + str(kaldi) if kaldi else 'TEMİZ', flush=True)
        if kaldi: kotu.append(ad)
        g.context.close()
    b.close()
print('SONUÇ', 'KALDI ' + str(kotu) if kotu else 'GEÇTİ'); sys.exit(1 if kotu else 0)
