#!/usr/bin/env python3
"""İngilizce denetimi: oyun İngilizcedeyken ekrana çıkan hiçbir yazı Türkçe kalmaz.
1. kol (ingilizce-kaynak.mjs): koddaki her yazı sözlükten geçirilir. 2. kol (bu dosya): oyun İngilizce gezilir; tuvale YAZILAN her satır,
sayfadaki her yazı, ekran okuyucu etiketi (aria-label, title, alt), paylaşılan metin ve "Bize yaz" mektubu toplanır, Türkçe sözcük aranır.
Gezinti: kontrast.py'nin ekranları + bütün yaratıklarla bütün dövüş yolları + haritadaki her kişi ve olay + paylaşımlar.
Ayrıca: kayıtta çevrilmiş ad durmaz (yalnız kod kimlikleri); sabit yazı ekrandan taşmaz.
Kullanım: npx vite build && python3 araclar/testler/ingilizce.py [dist klasörü]   BOY=390x844, YALNIZ="menu dovus", KARE=klasör (kontrast.py gibi).
Türkçe kalan varsa çıkış 1."""
import json, os, re, subprocess, sys, threading, time
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
os.environ.setdefault("BOY", "390x844 844x390")
import kontrast as K
from playwright.sync_api import sync_playwright

SOZ = json.loads(subprocess.run(["node", os.path.join(K.KOK, "araclar/testler/ingilizce-kaynak.mjs"), "--sozcuk"], check=True, capture_output=True, text=True, cwd=K.KOK).stdout)
EN, TR, VITRIN = set(SOZ["en"]), set(SOZ["tr"]), set(SOZ["vitrin"])
SERBEST = re.compile(r"🌐 Language · Dil: English|DİL · LANGUAGE|Türkçe")   # dil seçimi iki dilde yazılır


def turkce(s, serbest=()):
    l = [w.replace("İ", "i").lower() for w in re.findall(r"[^\W\d_]+", SERBEST.sub("", s)) if len(w) > 1]
    return [w for w in l if w not in EN and w not in serbest and (w in TR or re.search("[çğıöşü]", w))]


# Sayfa betiklerinden önce: dil.js'in çevirip tuvale verdiği son yazı yakalanır. Daktilo gibi akan konuşmanın yarım sözcükleri değil, bütünü sayılır.
TOPLA = r"""(() => {
  const G = window.__gorulen = new Map(); window.__yer = '';
  const kaydet = window.__kaydet = (s, tur) => { s = String(s).trim(); if (s && localStorage.getItem('mranduv.dil') === 'en' && !G.has(s)) G.set(s, [tur, __yer]); };
  const P = CanvasRenderingContext2D.prototype;
  for (const ad of ['fillText', 'strokeText']) { const asil = P[ad]; P[ad] = function (y) { const d = (window.__oyun?.scene?.scenes || []).map((s) => s.diyalog).find((d) => d?.yaziyor && d.tam.includes(String(y).trim())); kaydet(d ? d.tam : y, 'tuval'); return asil.apply(this, arguments); }; }
  const pay = async (o) => { for (const k of ['title', 'text']) if (o[k]) kaydet(o[k], 'paylaşım'); return {}; };
  Object.defineProperty(navigator, 'share', { value: pay, configurable: true });   // paylaşım eklentisi de buna düşer
  window.__sayfaTopla = () => { if (document.documentElement.lang !== 'en') return; kaydet(document.title, 'başlık');
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); for (let n; (n = w.nextNode());) if (!/^(SCRIPT|STYLE)$/.test(n.parentElement.tagName) && !n.parentElement.closest('#dilSoru')) kaydet(n.nodeValue, n.parentElement.closest('.vtPerde') ? 'vitrin' : 'sayfa');
    for (const e of document.body.querySelectorAll('*')) for (const a of ['title', 'aria-label', 'placeholder', 'alt']) if (e.getAttribute(a)) kaydet(e.getAttribute(a), e.closest('.vtPerde') ? 'vitrin' : a); };
})();"""
K.TUVAL = TOPLA + K.TUVAL
ASIL_SAYFA = K.sayfa


class Gezinti(K.Olcum):   # kontrast.py'nin gezintisi, ölçmeden: ekran açıldı mı bakılır, yazılar toplanır
    def __init__(self, boy): super().__init__("en", boy); self.gorulen, self.acik = {}, []

    def topla(self):
        for pg in self.acik:
            if pg.is_closed(): continue
            pg.evaluate("__sayfaTopla()")
            for s, v in pg.evaluate("(() => { const l = [...__gorulen]; __gorulen.clear(); return l })()"): self.gorulen.setdefault(s, v)

    def yer(self, pg, ekran): self.say[ekran] += 1; pg.evaluate("y => { __yer = y }", ekran)

    def pencere(self, pg, ekran, sart, en_az, kok=None):
        self.yer(pg, ekran); pg.wait_for_timeout(100); self.topla(); self.kare(pg, ekran)
        if not pg.locator(sart).first.is_visible(): self.hata(ekran, "EKRAN AÇILMADI: " + sart)

    def tuval(self, pg, ekran, *gerek, ust=-99):
        self.yer(pg, ekran); l = pg.evaluate("(__ciz(), __yazilar().map((t) => [t.o.text, t.x0, t.x1, t.sabit || !/^(Otag|Orman|Idil|Ural|Kizilkum|Ergenekon|Altay)$/.test(t.o.scene.scene.key), t.alfa, __oyun.config.width]))"); self.topla(); self.kare(pg, ekran)
        for g in gerek:
            y = pg.evaluate("s => __t(s)", g)
            if not any(y in x[0] for x in l): self.hata(ekran, f"EKRAN AÇILMADI: “{y[:40]}” yok")
        for s, x0, x1, sabit, alfa, w in l:
            if sabit and alfa > .5 and (x0 < -1 or x1 > w + 1): self.hata(ekran, "TAŞTI: " + s[:70], zemin=f"{x0:.0f}..{x1:.0f}")


def sayfa(o, *a, **k):
    r = ASIL_SAYFA(o, *a, **k); o.acik = [p for p in o.acik if not p.is_closed()] + [r[1]]
    asil = r[0].close; r[0].close = lambda: (o.topla(), kayitBak(o, r[1]), asil()); return r


K.sayfa = sayfa


def kayitBak(o, pg):   # kayıtta gösterilen (çevrilmiş) ad durmaz: bütün metinler kod kimliğidir
    k = pg.evaluate("localStorage.getItem('kurt-yolu-kayit-v1')")
    def gez(v, yol):
        if isinstance(v, dict): [gez(x, f"{yol}.{a}") or gez(a, yol + " anahtarı") for a, x in v.items()]
        elif isinstance(v, list): [gez(x, yol) for x in v]
        elif isinstance(v, str) and not re.fullmatch(r"\w+", v, re.A): o.hata("kayıt", f"kimlik değil: {yol} = {v}")
    gez(json.loads(k or "{}"), "kayıt")


def savaslar(o, b):   # her yaratıkla: açılış, gözle, bütün konuşmalar, bütün yoldaş ve yiğitler, erzak, vuruş, kaçış, bağış, zafer, yenilgi
    ctx, pg, ev = K.sayfa(o, b, tam=True); K.yukle(ev, K.kayit("Orman", 5))
    for i, (y, _) in enumerate(SOZ["yaratik"].items()):
        o.yer(pg, "dövüş yolları, " + y); d = K.kayit("Orman", 5, yoldaslar=K.YOLDAS, yigitler=K.YIGIT, kurut=9, bal=9, can=20, bayrak=dict(kopuz=True, akboru=bool(i % 2)))
        s, tasan = ev("""([y, d, yet]) => { const S = () => __sahne('Savas'), gir = (ek = {}) => { localStorage.setItem('kurt-yolu-kayit-v1', JSON.stringify({ ...d, ...ek })); __git('Menu'); __kare(4); __bas('Menu', 'Devam Et'); __kare(16); __git('Savas', { yaratik: y, haritaId: 'deneme', donus: 'Orman' }); __kare(3); }; let n = 0; const tasan = new Set();
          const yap = (f) => { S().durum = 'menu'; f(S()); n++; const m = S().mesajYazi; if (m.y + m.height > S().mesajAlt + 2) tasan.add(m.text); }; gir(); const s0 = S();
          for (const ofke of [100, 50, 0]) yap((s) => { s.ofke = ofke; s.gozle(); });
          for (const k of s0.y.konusma) { yap((s) => { s.ofke = 60; s.konus(k); }); if (k.etki < 0) yap((s) => { s.ofke = s.y.taban || 0; s.konus(k); }); for (const f of [k.metin, k.cevap, k.olumlu, k.olumsuz]) if (f) __kaydet(__t(f), 'konuşma'); }
          for (const [id, ye] of Object.entries(yet)) if (ye && d.yoldaslar.includes(id)) yap((s) => s.yoldas(id, ye));
          for (const id of d.yigitler) yap((s) => s.yigit(id));
          yap((s) => s.kopuz()); yap((s) => { s.gok = 100; s.gokOfkesi(); __kare(40); }); yap((s) => { s.dCan = 99; s.uyku = true; s.dusmanTuru(); });
          for (const k of [0, 50, 120, 400]) yap((s) => { s.dCan = 99; s.turaliGuc = true; s.vur(); });
          yap((s) => s.esyaMenu()); yap((s) => s.bagisla()); yap((s) => { s.ofke = 99; s.bagislaDene(); }); yap((s) => s.kacDene());
          gir({ yoldaslar: [], yigitler: [], seviye: 1, tecrube: 5 }); yap((s) => s.zafer('tore')); gir({ seviye: 1, tecrube: 5 }); yap((s) => s.zafer('kilic')); gir(); yap((s) => s.yenilgi()); return [n, [...tasan]] }""", [y, d, SOZ["yaratik"]])
        if s < 37: o.hata("dövüş yolları", f"{y}: yalnız {s} yol denendi")
        for x in tasan: o.hata("dövüş yolları", "KUTUDAN TAŞTI: " + x[:200])   # yazı kutusunun alt kenarı: Savas.js mesajAlt
    ctx.close()


def kisiler(o, b):   # haritadaki her kişi (ilk ve sonraki sözü) ve her olay: yan görev eşyaları, işaretler, boss kapıları
    ctx, pg, ev = K.sayfa(o, b, tam=True)
    for i, a in enumerate(K.BOLGE):
        for ad, ek in (("ilk", {}), ("sonra", dict(bayrak=dict(kopuz=True, beyrekKonustu=True, yay=True, sifaliOt=True, kemer=True, yumurta=True, tamga=True, final=True), yenilenler=["idil_dumrul", "kum_bugra"], yigitler=["basat"]))):
            o.yer(pg, f"{a} kişiler, {ad}"); K.yukle(ev, K.kayit(a, max(0, i - 1), **ek))
            n = ev("""(a) => { const s = __sahne(a); __kare(30); if (s.diyalog.acik) __sozKapat(a); let n = 0; const dovus = s.dovus; s.dovus = () => {}; const git = s.scene.start; s.scene.start = () => {};
              for (const k of s.kisiler.slice()) { const l = typeof k.satirlar === 'function' ? k.satirlar() : k.satirlar; for (const x of l) { __kaydet(__t(x.metin), 'konuşma'); __kaydet(__t(x.kim || ''), 'konuşma'); } n++; }
              for (const t of s.tetikler.slice()) { t.fn(); __kare(2); if (s.diyalog.acik) { __sozKapat(a); } __kare(4); s.kilit = false; n++; }
              s.dovus = dovus; s.scene.start = git; return n }""", a)
            if n < 3: o.hata(f"{a} kişiler", f"yalnız {n} söz denendi")
    ctx.close()


def paylasimlar(o, b):   # paylaşılan metin sözlükten geçer; alıcı da İngilizce okur
    ctx, pg, ev = K.sayfa(o, b, tam=True); bas = lambda s: (ev("s => { __kare(2); __bas(s, '📣 Paylaş') }", s), pg.wait_for_timeout(60), o.topla()); o.yer(pg, "paylaşım")
    ev("__rehber.paylas()")
    for i in range(1, 6):
        for tore in (1, 9): K.yukle(ev, K.kayit(K.BOLGE[i], i, tore=tore, kilic=5, yoldaslar=K.YOLDAS[:2])); ev("i => { __git('BolumSonu', { bolum: i }); __kare(20) }", i); bas("BolumSonu")
    for ek in (dict(tore=1, kilic=20), dict(tore=20, kilic=1, bayrak=dict(karacorYol="tore", final=True)), dict(yoldaslar=K.YOLDAS, yigitler=K.YIGIT, bayrak=dict(karacorYol="tore", final=True))):
        K.yukle(ev, K.kayit("Altay", 5, **{**ek, "bayrak": {**ek.get("bayrak", {}), "final": True}})); ev("__git('Final'); __kare(190)")
        if pg.locator(".kr-perde").count(): K.tikla(pg, '.kr-perde [data-a="sonra"]')
        bas("Final")
    ev("localStorage.setItem('kurt-yolu-sinav', JSON.stringify({ menzil: 25, en: 30 })); __git('Sinav'); __kare(20); const s = __sahne('Sinav'); s.durum = 'kac'; s.dalgaBitti(false)"); bas("Sinav")
    ev("__git('Sinav'); __kare(10); __sahne('Sinav').akBoru(); __kare(80)"); bas("Sinav")
    for bolum, final in ((2, False), (5, True)):
        K.yukle(ev, K.kayit("Ural", bolum, bayrak=dict(final=final)))
        ev("() => { const m = __rehber.mektup(); __kaydet(m.konu, 'mektup'); __kaydet(m.govde, 'mektup') }")
    ev("() => { for (const x of Object.values(__rehber.IPUCU)) for (const y of x) __kaydet(__t(y), 'ipucu') }"); o.topla()
    n = sum(1 for v in o.gorulen.values() if v[0] == "paylaşım")
    if n < 10: o.hata("paylaşım", f"yalnız {n} metin yakalandı")
    ctx.close()


def kos(b, boy):
    o = Gezinti(boy); yalniz = os.environ.get("YALNIZ", "").split()
    for ad, f in (("menu", K.menu), ("pencere", lambda o, b: K.pencereler(o, b, "koyu")), ("harita", K.harita), ("tuccar", K.tuccarFakir), ("dovus", K.dovus), ("sonlar", K.sonlar), ("sinav", K.sinav), ("klasik", K.klasik),
                  ("savaslar", savaslar), ("kisiler", kisiler), ("paylasim", paylasimlar)):
        if yalniz and ad not in yalniz: continue
        t0 = time.time()
        try: f(o, b)
        except Exception as e: o.hata(ad, "GEZİNTİ DURDU: " + str(e).split("\nCall log")[0][:400])
        print(f"   {o.ad} {ad}: {time.time() - t0:.0f} sn", flush=True)
    return o


if __name__ == "__main__":
    class Sessiz(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    if not os.path.isfile(os.path.join(K.WWW, "index.html")): sys.exit(f"{K.WWW} yok: önce npx vite build")
    if os.environ.get("KARE"): os.makedirs(os.environ["KARE"], exist_ok=True)
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Sessiz, directory=K.WWW)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    K.ADRES = f"http://127.0.0.1:{srv.server_port}"; toplam = 0
    with sync_playwright() as p:
        yol = os.environ.get("CHROMIUM", "/opt/pw-browsers/chromium")
        for boy in K.BOYLAR:
            b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], **({"executable_path": yol} if os.path.isfile(yol) else {}))
            o = kos(b, boy); b.close(); n = 0
            for s, (tur, yer) in sorted(o.gorulen.items(), key=lambda x: x[1]):
                l = turkce(s, VITRIN if tur == "vitrin" else ())
                if l: n += 1; print(f"      {tur}, {yer}: {s[:160]!r}  [{', '.join(l[:8])}]", flush=True)
            for ekran, x in {(e, x["yazi"]): (e, x) for e, x in o.bulgu}.values(): print(f"      {ekran}: {x['yazi']} {x['zemin']}", flush=True)
            toplam += n + len(o.bulgu); print(f"== {o.ad}: {len(o.say)} ekran, {len(o.gorulen)} ayrı yazı, {n} Türkçe, {len(o.bulgu)} başka bulgu", flush=True)
            if len(o.gorulen) < (50 if os.environ.get("YALNIZ") else 900): toplam += 1; print("      EKSİK GEZİNTİ: çok az yazı toplandı")
    print("İngilizce, ekran:", "sorun yok" if not toplam else f"{toplam} bulgu"); sys.exit(1 if toplam else 0)
