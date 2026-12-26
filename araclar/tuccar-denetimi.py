"""Seyyar tüccar penceresi her bölgede GERÇEK dokunuşla kapanıyor mu? (Emre, 26 Aralık 2026: "Kaldı bu böyle ya")
Ayrıca: A / Enter / oyun koluyla alışveriş ve görünür seçim, hızlı ikinci dokunuş, tek pencere, Android geri tuşu;
konuşmayı hızlı ya da yarım saniyede bir geçen basışlar mal almaz; Kapat'a üst üste basınca kapanır; A, A kaydı silmez; ♪ ve ❚❚ Temür'ü yürütmez, ardından gelen ilk dokunuş yutulmaz.
Beklemeler sabit süreye değil koşula bağlıdır (yoğun makinede de aynı sonuç).
Kullanım: npx vite build && python3 araclar/tuccar-denetimi.py dist [Otag,Orman,...] [ekran-öneki]
Harita kaydıkça düğmelerin dokunma alanı göründüğü yerden ayrılıyordu; bu yüzden haritanın kaydığı bölgeler önemlidir."""
import os, sys, time, functools, threading, http.server
from playwright.sync_api import sync_playwright
KOK = sys.argv[1] if len(sys.argv) > 1 else 'dist'
BOLGE = (sys.argv[2] if len(sys.argv) > 2 else 'Otag,Orman,Idil,Ural,Kizilkum,Ergenekon,Altay').split(',')
ON = sys.argv[3] if len(sys.argv) > 3 else ''
class S(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(S, directory=KOK))
threading.Thread(target=sv.serve_forever, daemon=True).start()
HAZIR = """()=>{localStorage.setItem('%s','tr');localStorage.setItem('kurt-yolu-rehber',JSON.stringify({kapali:true,gor:{}}))}""" % 'mranduv.dil'
AC = """()=>{const s=__oyun.scene.getScenes(true)[0];s.hedef=null;
 const k=s.kisiler.find(k=>k.img.texture.key==='k_tuccar');s.temur.setPosition(k.img.x,k.img.y+18);s.cameras.main.centerOn(k.img.x,k.img.y);k.sonra()}"""
YER = """ad=>{const s=__oyun.scene.getScenes(true)[0],c=__oyun.canvas.getBoundingClientRect(),f=c.width/__oyun.scale.width;
 const b=(s.__butonlar||[]).filter(b=>b.active).find(b=>b.etiket.text.includes(ad));return b?[c.x+b.x*f,c.y+b.y*f]:null}"""
DURUM = """()=>{const s=__oyun.scene.getScenes(true)[0];return{kilit:!!s.kilit,dugme:(s.__butonlar||[]).filter(b=>b.active).length,kay:Math.round(s.cameras.main.scrollY),
 yazi:s.children.list.filter(o=>o.depth===9500).flatMap(o=>o.list.map(x=>x.text).filter(Boolean))}}"""
KOL = "()=>{window.__kol={buttons:Array.from({length:17},()=>({pressed:false})),axes:[0,0]};navigator.getGamepads=()=>[window.__kol]}"
TAKIP = """()=>{const s=__oyun.scene.getScenes(true)[0],g=s&&s.__odakG;
 return s?{sahne:s.scene.key,kilit:!!s.kilit,odak:s.__odak&&s.__odak.active?s.__odak.etiket.text:'',cizili:!!(g&&g.commandBuffer.length),
  para:(s.canYazi?.text||''),hedef:!!s.hedef,konusma:!!s.diyalog?.acik,pencere:s.children.list.filter(o=>o.depth===9500).length}:{sahne:null}}"""
PERDE = "()=>[...document.querySelectorAll('.kr-perde h2')].map(x=>x.textContent).join()"
# --- koşula bağlı beklemeler ---
def olana(g, js, arg=None, sn=25):
    """js doğru olana dek bekler; süre dolarsa False (denetim KALDI der)."""
    son = time.time() + sn
    while True:
        try:
            if g.evaluate(js, arg): return True
        except Exception as e:
            if 'Execution context' not in str(e) and 'null' not in str(e) and 'undefined' not in str(e): raise
        if time.time() > son: return False
        time.sleep(0.04)
def kare(g, n=4): g.evaluate("n=>new Promise(r=>{const f=()=>n--?requestAnimationFrame(f):r();f()})", n)   # n çizim karesi geçsin
SAHNEDE = "ad=>!!(window.__oyun&&window.__kumanda&&(s=>s&&s.scene.key===ad&&(ad==='Menu'?s.__butonlar?.length:s.diyalog&&s.temur))(__oyun.scene.getScenes(true)[0]))"
# giriş konuşmasını geçer; sahne saatiyle 700 ms boyunca konuşma ve kilit yoksa durulmuştur
DURUL = """()=>new Promise(r=>{let t0=null;const son=performance.now()+25000,f=()=>{const s=__oyun.scene.getScenes(true)[0];
 if(!s||s.diyalog?.acik||s.kilit){s?.diyalog?.ilerle();t0=null}else{t0??=s.time.now;if(s.time.now-t0>700)return r(true)}
 performance.now()>son?r(false):requestAnimationFrame(f)};f()})"""
ACIK = """()=>{const s=__oyun.scene.getScenes(true)[0],k=s.__dukkan;return !!k?.active&&performance.now()>=(s.dukkanBekle||0)&&!k.list.some(o=>o.type==='Zone')}"""   # açık ve basışı kabul ediyor
KAPALI = "()=>{const s=__oyun.scene.getScenes(true)[0];return !s.kilit&&!s.__dukkan?.active}"
SERBEST = "()=>{const s=__oyun.scene.getScenes(true)[0];return !s.kilit&&!s.diyalog.acik&&performance.now()>=(s.dokunBekle||0)}"
KAPAT = "()=>{const s=__oyun.scene.getScenes(true)[0],b=(s.__butonlar||[]).filter(b=>b.active).find(b=>b.etiket.text.includes('Kapat'));if(b){b.emit('pointerdown',{},0,0);b.emit('pointerup',{},0,0)}}"
KONUS = """()=>{const s=__oyun.scene.getScenes(true)[0],k=s.kisiler.find(k=>k.img.texture.key==='k_tuccar');s.hedef=null;
 s.temur.setPosition(k.img.x,k.img.y+18);s.cameras.main.centerOn(k.img.x,k.img.y);s.konus(k)}"""
# tüccarla konuşmayı 150 ms arayla basarak (tur bir nokta ise oraya dokunarak; sayfa içinden, araya makine yükü girmesin) geçer, dükkân açıldıktan sonra 5 kez daha basar; en uzun ara da döner (makine takılırsa deneme geçersiz)
HIZLI = """([tur,ara,kac])=>new Promise(r=>{const s=__oyun.scene.getScenes(true)[0];let son=0,en=0,sonra=0,n=0;
 const parmak=v=>{const t=new Touch({identifier:7,target:__oyun.canvas,clientX:tur[0],clientY:tur[1],pageX:tur[0],pageY:tur[1]});
  __oyun.canvas.dispatchEvent(new TouchEvent(v?'touchstart':'touchend',{touches:v?[t]:[],targetTouches:v?[t]:[],changedTouches:[t],bubbles:true,cancelable:true}))};
 const bas=v=>Array.isArray(tur)?parmak(v):tur==='kol'?window.__kol.buttons[0].pressed=v:tur==='klavye'?window.dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:'Enter'})):__kumanda.bas('pad','a',v);
 const f=()=>{const t=performance.now();if(son)en=Math.max(en,t-son);son=t;if(s.__dukkan?.active)sonra++;bas(true);
  setTimeout(()=>{bas(false);if(sonra>=kac||++n>60)setTimeout(()=>r({en,sonra}),60);else setTimeout(f,ara-70)},70)};f()})"""
USTYER = """ad=>{const s=__oyun.scene.getScenes(true)[0],c=__oyun.canvas.getBoundingClientRect(),f=c.width/__oyun.scale.width;
 const o=s.children.list.flatMap(o=>o.list||[]).find(o=>ad.includes(o.text)&&o.input);return[c.x+(o.x-o.width/2)*f,c.y+(o.y+o.height/2)*f]}"""
SES = "()=>__oyun.scene.getScenes(true)[0].children.list.flatMap(o=>o.list||[]).find(o=>['♪','✕'].includes(o.text)&&o.input).text"
def kumanda_denetimi(b):
    g = b.new_context(viewport={'width': 393, 'height': 852}, has_touch=True).new_page(); r = {}; hata = []
    g.on('pageerror', lambda e: hata.append(str(e)))
    g.add_init_script('(' + HAZIR + ')();localStorage.getItem("kurt-yolu-kayit-v1")||localStorage.setItem("kurt-yolu-kayit-v1",JSON.stringify({bolge:"Altay",akce:3000,bayrak:{giris:true}}))')
    g.goto(f'http://127.0.0.1:{sv.server_port}/'); r['menü açıldı'] = olana(g, SAHNEDE, 'Menu')
    tk = lambda: g.evaluate(TAKIP)
    perde = lambda yazi: olana(g, "y=>{const t=[...document.querySelectorAll('.kr-perde h2')].map(x=>x.textContent).join();return y?t.includes(y):!t}", yazi)
    geri = lambda: (g.evaluate("()=>window.mrGeri?window.mrGeri():'cik'"), kare(g))[0]
    ekran_tusu = lambda t: (g.evaluate("t=>{__kumanda.bas('pad',t,true);__kumanda.bas('pad',t,false)}", t), kare(g))
    def kol(i): g.evaluate("i=>{__kol.buttons[i].pressed=true}", i); kare(g); g.evaluate("i=>{__kol.buttons[i].pressed=false}", i); kare(g)
    klavye = lambda t: (g.keyboard.press(t), kare(g))
    def ac(): olana(g, SERBEST); g.evaluate(AC); ok = olana(g, ACIK); kare(g); return ok
    def kapa(): g.evaluate(KAPAT); olana(g, KAPALI); olana(g, SERBEST); kare(g)
    # ana menü: sorusuz kapanmaz, Oyunda kal kapatır, Çık çıkışı ister
    g.evaluate("()=>{window.__cik=0;window.MrAndroid={cik(){window.__cik++}}}")
    r['menüde geri sorar'] = geri() == 'tamam' and perde('çıkılsın')
    geri(); r['ikinci geri kalır'] = perde('') and g.evaluate('__cik') == 0
    geri(); perde('çıkılsın'); g.evaluate("()=>document.querySelector('.kr-perde [data-a=evet]')?.click()"); r['Çık çıkar'] = olana(g, "()=>__cik===1")
    # kayıt varken kumandanın ilk seçimi Devam Et; silme sorusunda Vazgeç: A, A hiçbir şeyi silmez
    olana(g, "()=>__oyun.scene.getScenes(true)[0]?.__butonlar?.some(b=>b.etiket.text==='Devam Et')")
    r['menüde seçim Devam Et'] = tk()['odak'] == 'Devam Et'
    g.evaluate("()=>{const b=__oyun.scene.getScenes(true)[0].__butonlar.find(b=>b.etiket.text.includes('Ayarlar'));b.emit('pointerdown',{},0,0);b.emit('pointerup',{},0,0)}"); perde('Ayarlar')
    g.evaluate("()=>document.querySelector('.kr-perde [data-a=sil]').click()"); perde('Verilerimi sil'); klavye('Enter')
    r['silmede A vazgeçer'] = perde('Ayarlar') and g.evaluate("()=>!!localStorage.getItem('kurt-yolu-kayit-v1')")
    geri(); perde('')
    klavye('ArrowDown')
    olana(g, "()=>__oyun.scene.getScenes(true)[0]?.__butonlar?.some(b=>b.etiket.text==='Devam Et')")
    g.evaluate("()=>{const s=__oyun.scene.getScenes(true)[0];s.__butonlar.find(b=>b.etiket.text==='Devam Et').emit('pointerdown',{},0,0);s.__butonlar.find(b=>b.etiket.text==='Devam Et').emit('pointerup',{},0,0)}")
    r['Altay açıldı'] = olana(g, SAHNEDE, 'Altay') and g.evaluate(DURUL)
    para = lambda: int(tk()['para'].rsplit(' ', 1)[-1])
    for ad, asagi, a in (('ekran A', lambda: ekran_tusu('asagi'), lambda: ekran_tusu('a')), ('klavye Enter', lambda: klavye('ArrowDown'), lambda: klavye('Enter')), ('oyun kolu A', lambda: kol(13), lambda: kol(0))):
        if ad == 'oyun kolu A': g.evaluate(KOL)
        ac(); d = tk(); r[ad + ' odak görünür'] = d['cizili'] and 'Kımız' in d['odak']
        asagi(); once = para(); a(); d = tk()
        r[ad + ' satın alır'] = para() == once - 18 and d['kilit'] and 'Kurut' in d['odak'] and d['cizili']   # seçim aynı satırda kalır
        for _ in range(8): asagi()
        if ad == 'ekran A':   # hızlı iki basış: ilki kapatır, ikincisi yanındaki tüccarla konuşma açmaz
            g.evaluate("()=>{for(let i=0;i<2;i++){__kumanda.bas('pad','a',true);__kumanda.bas('pad','a',false)}}"); kare(g); r['ikinci A konuşma açmaz'] = not tk()['konusma']
        else: a()
        d = tk(); r[ad + ' Kapat'] = not d['kilit'] and d['pencere'] == 0
        g.evaluate(DURUL)
    # konuşmayı hızlı geçen basışlar mal almaz: ekran A, Enter, oyun kolu ve parmak (parmak mal satırının üstünde)
    def hizli(ad, dene):
        for _ in range(15):
            olana(g, SERBEST); once = para(); g.evaluate(KONUS); en, sonra = dene(); kare(g); d = tk(); ayni = para() == once and d['pencere'] == 1; kapa()
            if en < 350: r[ad + ' hızlı geçince almaz'] = ayni and sonra >= 5; return   # daha uzun ara gerçek bir duraklamadır: yeniden dene
        r[ad + ' hızlı geçince almaz'] = False; print(ad, 'makine çok yoğun: basış arası 350 ms altına inmedi')
    def basla(tur): d = g.evaluate(HIZLI, [tur, 150, 5]); return d['en'], d['sonra']
    # yarım saniyede bir basan da almaz (dükkân açıldıktan sonraki iki basış)
    def yavas(ad, tur):
        for _ in range(8):
            olana(g, SERBEST); once = para(); g.evaluate(KONUS); d = g.evaluate(HIZLI, [tur, 470, 2]); kare(g); ayni = para() == once and tk()['pencere'] == 1; kapa()
            if d['en'] < 560: r[ad + ' 470 ms arayla almaz'] = ayni; return
        r[ad + ' 470 ms arayla almaz'] = False; print(ad, 'makine çok yoğun: basış arası 560 ms altına inmedi')
    for ad, tur in (('ekran A', 'pad'), ('klavye Enter', 'klavye'), ('oyun kolu A', 'kol')): hizli(ad, lambda: basla(tur))
    ac(); satir = g.evaluate(YER, 'Kımız'); kapa()
    hizli('parmak', lambda: basla(satir))
    for ad, tur in (('ekran A', 'pad'), ('klavye Enter', 'klavye'), ('oyun kolu A', 'kol'), ('parmak', satir)): yavas(ad, tur)
    # pencere açılır açılmaz Kapat'a ya da dışarıya üst üste basan kapatabilir
    ac(); kk = g.evaluate(YER, 'Kapat'); kapa()
    for ad, yer in (('Kapat', kk), ('dışarı', [196, 835])):
        olana(g, SERBEST); g.evaluate(AC); n = 0
        while not g.evaluate(KAPALI) and n < 16: g.touchscreen.tap(*yer); time.sleep(0.2); n += 1
        r[ad + ' üst üste basınca kapanır'] = n < 16; g.evaluate(DURUL); kapa()
    # aynı anda iki A tek mal alır; olay saati geriye giderse alış kilitlenmez
    ac(); once = para(); g.evaluate("()=>{for(let i=0;i<2;i++){__kumanda.bas('pad','a',true);__kumanda.bas('pad','a',false)}}"); kare(g); r['çift A tek mal alır'] = para() == once - 8
    g.evaluate("()=>{__oyun.scene.getScenes(true)[0].alisBekle=performance.now()+1e7}"); ekran_tusu('a'); r['bozuk saat alışı kilitlemez'] = para() == once - 16; kapa()
    # basılı tutulan A, dükkân açılıp bekleme dolsa da almaz; bırakıp basınca alır
    once = para(); g.evaluate(KONUS); g.evaluate("()=>{const s=__oyun.scene.getScenes(true)[0];s.diyalog.ilerle();__kumanda.bas('pad','a',true)}")   # son sözü geçen A basılı kalır
    acildi = olana(g, ACIK); kare(g, 10); r['basılı A almaz'] = acildi and para() == once
    g.evaluate("()=>__kumanda.bas('pad','a',false)"); ekran_tusu('a'); r['bırakıp basınca alır'] = para() == once - 8; kapa()
    ac(); g.touchscreen.tap(*satir); kare(g); r['parmak sonra alır'] = para() == once - 16; kapa()
    # üst üste açılmaz; hızlı ikinci dokunuş yürütmez, sonraki dokunuş yürütür
    ac(); g.evaluate(AC); kare(g); r['tek pencere'] = tk()['pencere'] == 1
    k = g.evaluate(YER, 'Kapat')
    # kapanıştan hemen sonraki dokunuş: iki dokunuşun arası makineye bağlı olmasın diye bekleme süresi elde tutulur
    g.touchscreen.tap(*k); olana(g, KAPALI); r['kapanışta kısa bekleme'] = g.evaluate("()=>{const s=__oyun.scene.getScenes(true)[0],v=s.dokunBekle>0;s.dokunBekle=Infinity;return v}")
    g.touchscreen.tap(*k); kare(g); d = tk()
    r['ikinci dokunuş yürütmez'] = not d['kilit'] and not d['hedef'] and not d['konusma']
    g.evaluate("()=>{__oyun.scene.getScenes(true)[0].dokunBekle=0}")
    HEDEF = "()=>!!window.__yurudu"
    # hedefe varınca silindiği için yürüyüş buyruğu kaydedilir
    g.evaluate("()=>{const s=__oyun.scene.getScenes(true)[0];let h=s.hedef;Object.defineProperty(s,'hedef',{configurable:true,get:()=>h,set:v=>{h=v;if(v)window.__yurudu=true}})}")
    dur = lambda: g.evaluate("()=>{const s=__oyun.scene.getScenes(true)[0];s.hedef=null;window.__yurudu=false}")
    dur(); g.touchscreen.tap(70, 500); kare(g); r['sonra yürür'] = g.evaluate(HEDEF)
    # ♪ yürütmez (parmak kaysa da), ❚❚ yürütmez; ikisinden sonra haritaya İLK dokunuş yürütür
    c = g.context.new_cdp_session(g); dur(); x, y = g.evaluate(USTYER, ['♪', '✕']); once = g.evaluate(SES)
    c.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [{'x': x, 'y': y}]}); kare(g)
    for i in (12, 24, 36): c.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [{'x': x - i, 'y': y + i}]}); kare(g, 2)
    c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); kare(g)
    r['♪ sesi değiştirir'] = g.evaluate(SES) != once; r['♪ yürütmez'] = not g.evaluate(HEDEF)
    dur(); g.touchscreen.tap(70, 500); kare(g); r['♪ sonrası ilk dokunuş yürütür'] = g.evaluate(HEDEF)
    dur(); g.touchscreen.tap(*g.evaluate(USTYER, ['❚❚'])); r['❚❚ mola açar'] = perde('Mola')
    dv = g.locator('.kr-perde [data-a=devam]').bounding_box(); g.touchscreen.tap(dv['x'] + dv['width'] / 2, dv['y'] + dv['height'] / 2)
    perde(''); olana(g, SAHNEDE, 'Altay'); kare(g); r['❚❚ yürütmez'] = not g.evaluate(HEDEF)
    dur(); g.touchscreen.tap(70, 500); kare(g); r['Mola sonrası ilk dokunuş yürütür'] = g.evaluate(HEDEF)
    # geri: pencere kapanır; oyunda mola; ikinci geri devam
    dur(); g.evaluate(DURUL); ac(); geri(); d = tk(); r['geri tüccarı kapatır'] = not d['kilit'] and d['pencere'] == 0 and g.evaluate(PERDE) == ''
    olana(g, SERBEST); geri(); r['geri mola açar'] = perde('Mola'); geri(); r['geri devam eder'] = perde('') and olana(g, SAHNEDE, 'Altay')
    # Esc ve Start da önce pencereyi kapatır, pencere yoksa molayı açar ve kapatır
    for ad, bas in (('Esc', lambda: klavye('Escape')), ('Start', lambda: kol(9)), ('ekran MENÜ', lambda: ekran_tusu('menu'))):
        dur(); g.evaluate(DURUL); ac(); bas(); d = tk(); r[ad + ' tüccarı kapatır'] = d.get('kilit') is False and d['pencere'] == 0 and g.evaluate(PERDE) == ''
        if not r[ad + ' tüccarı kapatır']: geri(); olana(g, SAHNEDE, 'Altay'); geri(); olana(g, KAPALI); continue   # molayı ve pencereyi kapatıp sıradakine geç
        olana(g, SERBEST); bas(); r[ad + ' mola açar'] = perde('Mola'); bas(); r[ad + ' devam eder'] = perde('') and olana(g, SAHNEDE, 'Altay')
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
        g.goto(f'http://127.0.0.1:{sv.server_port}/'); olana(g, SAHNEDE, 'Menu')
        g.evaluate("k=>{__oyun.scene.getScenes(true)[0].scene.start(k)}", ad)
        r = {'sahne': olana(g, SAHNEDE, ad) and g.evaluate(DURUL)}   # giriş konuşması bitmeden pencere açılmasın (oyunda da açılmaz)
        def dokun(x, y): g.touchscreen.tap(x, y); kare(g, 6)
        def ac(): olana(g, SERBEST); g.evaluate(AC); olana(g, ACIK); kare(g)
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
