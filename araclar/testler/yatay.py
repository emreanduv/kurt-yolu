#!/usr/bin/env python3
"""Yan tutulan telefon: (1) oyun açıkken telefon çevrilir: ana menü ve harita yeni ölçüyle, aynı yerde kurulur; dövüş yarıda kesilmez, kayıt değişmez.
(2) Konuşma kutusunda bütün replikler (Türkçe ve İngilizce) çerçevenin içinde kalır. (3) Dik ekranın ölçüsü ve yazı boyları eskisi gibidir.
Kullanım: npx vite build && python3 araclar/testler/yatay.py [dist klasörü]. Sorun varsa çıkış 1."""
import os, sys, threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kontrast as K

hata = []
def bak(ad, kosul, ek=""):
    print(("  ✓ " if kosul else "  ✗ ") + ad, "" if kosul else ek, flush=True)
    if not kosul: hata.append(ad)

def cevir(pg, en, boy):
    pg.set_viewport_size(dict(width=en, height=boy)); pg.wait_for_timeout(700); pg.evaluate("__kare(30)")

DURUM = "() => { const g = __oyun, s = g.scene.getScenes(true)[0], c = g.canvas.getBoundingClientRect(); return { sahne: s.scene.key, w: g.config.width, h: g.config.height, px: Math.round(c.width / c.height * 1000), olcek: g.scale.width, x: s.temur && Math.round(s.temur.x), y: s.temur && Math.round(s.temur.y), punto: Math.min(...__yazilar().map((t) => parseFloat(t.o.style.fontSize))) } }"
KAYIT = "() => localStorage.getItem('kurt-yolu-kayit-v1')"

def donus(b):
    o = K.Olcum("tr", (390, 844)); ctx, pg, ev = K.sayfa(o, b, yerel=K.kayit("Orman", 1), tam=True); d = lambda: ev(DURUM)
    ilk = d(); bak("dik ana menü 360 genişlikte", ilk["w"] == 360 and ilk["h"] > 640, str(ilk))
    cevir(pg, 844, 390); s = d(); bak("çevrilince ana menü 480 genişlikte kurulur", (s["sahne"], s["w"], s["olcek"], s["px"]) == ("Menu", 480, 480, 750) and s["punto"] >= 18, str(s))
    cevir(pg, 390, 844); s = d(); bak("geri çevrilince ilk hâline döner", s == ilk, f"{s} ≠ {ilk}")
    K.yukle(ev, K.kayit("Orman", 1)); ev("__sahne('Orman').temur.setPosition(300, 900); __kare(3)"); k0 = ev(KAYIT); once = d()
    cevir(pg, 844, 390); s = d(); bak("harita aynı yerde yeni ölçüyle kurulur", (s["sahne"], s["w"]) == ("Orman", 480) and abs(s["x"] - once["x"]) < 3 and abs(s["y"] - once["y"]) < 3, f"{once} → {s}"); bak("çevirmek kaydı değiştirmez", ev(KAYIT) == k0)
    ev("__git('Savas', { yaratik: 'karakus', haritaId: 'x', donus: 'Orman' }); __kare(16); const s = __sahne('Savas'); s.dCan = 7; s.sira(); __kare(2)")
    cevir(pg, 390, 844); s = d(); bak("dövüş yarıda kesilmez", s["sahne"] == "Savas" and ev("__sahne('Savas').dCan") == 7 and s["w"] == 480, str(s))
    ev("__sahne('Savas').cik('Orman'); __kare(40)"); s = d(); bak("dövüşten sonraki sahne dik ölçüde", (s["sahne"], s["w"], s["h"]) == ("Orman", 360, ilk["h"]), str(s)); bak("sayfa hatası yok", not o.bulgu, str(o.bulgu)); ctx.close()

def sigar(b, boy):
    for dil in ("tr", "en"):
        o = K.Olcum(dil, boy); ctx, pg, ev = K.sayfa(o, b, yerel=K.kayit("Orman", 1), tam=True); K.yukle(ev, K.kayit("Orman", 1)); ev("__kare(20)")
        n, tasan = ev("""(l) => { const d = __sahne('Orman').diyalog, t = []; for (const s of l) { d.metin.setText(s); if (d.metin.y + d.metin.height > d.kutuH - 2) t.push(d.metin.text); } d.metin.setText(''); return [l.length, t]; }""", REPLIK)
        bak(f"{dil} {boy[0]}x{boy[1]}: {n} replik kutuya sığar", n > 150 and not tasan, "\n     ".join([""] + tasan)); ctx.close()

def replikler():   # veri dosyalarındaki ve sahnelerdeki { kim, metin } satırları
    import re
    kok = os.path.join(K.KOK, "src"); l = []
    for y, _, fs in os.walk(kok):
        for f in fs:
            if f.endswith(".js"): l += [a or c for a, c in re.findall(r"""metin: ?(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")""", open(os.path.join(y, f), encoding="utf-8").read())]
    return sorted({s.replace("\\'", "'").replace("\\n", "\n") for s in l})

if __name__ == "__main__":
    class Sessiz(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Sessiz, directory=K.WWW)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    K.ADRES = f"http://127.0.0.1:{srv.server_port}"; REPLIK = replikler()
    with sync_playwright() as p:
        yol = os.environ.get("CHROMIUM", "/opt/pw-browsers/chromium")
        b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], **({"executable_path": yol} if os.path.isfile(yol) else {}))
        donus(b); [sigar(b, boy) for boy in ((844, 390), (667, 375))]; b.close()
    print("yatay:", f"{len(hata)} sorun" if hata else "sorun yok"); sys.exit(1 if hata else 0)
