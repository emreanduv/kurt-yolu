#!/usr/bin/env python3
"""Okunurluk denetimi (G154): görünen her yazı, gerçekte üstünde durduğu zemine göre ölçülür. Normal yazı en az 4,5:1, büyük/kalın en az 3:1.
İki ölçüm vardır:
- TUVAL: oyunun (Phaser, WebGL) çizdiği her yazı. Kare iki kez çizilir: olduğu gibi ve yalnız yazının rengi değişmiş. Aradaki fark harflerin tam
  hangi noktalara bastığını verir; yazı rengi, harflerin hemen çevresindeki (en çok 3 CSS noktası) gerçek noktalarla karşılaştırılır.
  Kontur, gölge, zemin kutusu ve üstüne sonradan çizilenler kendiliğinden hesaba girer. Renkli emoji yazı rengini kullanmaz, sayılmaz.
- OLC: sayfa (DOM) yazıları: pencereler, dil sorusu, klasik kumanda. Yarı saydam katmanlar ve opacity üst üste bindirilir; altta sahne varsa
  hem beyaz hem siyah zemin denenir, en kötüsü sayılır.
Yan tutulan telefonda (844x390, 667x375) yazının ekrandaki boyu da ölçülür: her yazı en az 11, satıra bölünen cümle en az 12 nokta.
Türkçe ve İngilizce; 390x844, 844x390, 1280x800. Tema yalnız pencereleri değiştirir (ikisi de ölçülür); tuval iki temada aynıdır.
Her ekran KENDİ yazısıyla ya da KENDİ görünür penceresiyle doğrulanır: açılmayan ekran, hiç tam görünmeyen yazı ve sayfa hatası da bulgudur.
Oyunun kapalı düğmeleri de (soluk çizilen: "Çelik Kılıç · ileride") ölçülür; pencerelerde yalnız o an basılamayan (disabled) düğme sayılmaz.
Kullanım: npx vite build && python3 araclar/testler/kontrast.py [dist klasörü]
  KARE=klasör ekran görüntüsü bırakır; BOY=390x844 ve DIL=tr tek düzen ölçer. Sorun varsa çıkış 1."""
import collections, json, os, sys, threading, time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright
KOK = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
WWW = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(KOK, "dist")
BOYLAR = [tuple(map(int, b.split("x"))) for b in os.environ.get("BOY", "390x844 844x390 667x375 1280x800").split()]
DILLER = os.environ.get("DIL", "tr en").split()
BOLGE = ["Otag", "Orman", "Idil", "Ural", "Kizilkum", "Ergenekon", "Altay"]
AD = ["", "İdil Kıyısı", "Ural Dağları", "Kızılkum", "Ergenekon", "Altay Dağları"]   # bölüm sonunda gidilen yer
ADRES = ""

OLC = r"""(kok) => {
  const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126*f(c[0]) + .7152*f(c[1]) + .0722*f(c[2]); };
  const oranla = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const renkler = (s) => [...s.matchAll(/rgba?\(([^)]+)\)/g)].map((m) => { const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p.length > 3 ? p[3] : 1]; });
  const kar = (u, a) => [0, 1, 2].map((i) => u[i]*u[3] + a[i]*(1-u[3]));
  const karis = (u, a, o) => [0, 1, 2].map((i) => u[i]*o + a[i]*(1-o));
  const tekil = (l) => l.filter((v, i) => l.findIndex((o) => o.join() === v.join()) === i).slice(0, 48);
  const bol = (s) => { const r = []; let d = 0, b = 0; for (let i = 0; i < s.length; i++) { if (s[i] === "(") d++; else if (s[i] === ")") d--; else if (s[i] === "," && !d) { r.push(s.slice(b, i)); b = i + 1; } } r.push(s.slice(b)); return r.map((x) => x.trim()); };
  function bilgi(e) {   // öğenin kendi zemin katmanları (alttan üste) ve saydamlığı
    const cs = getComputedStyle(e), kat = [], c = renkler(cs.backgroundColor)[0]; if (c && c[3] > 0) kat.push([c]);
    for (const x of bol(cs.backgroundImage).reverse()) if (/gradient/.test(x)) kat.push(renkler(x));
    return { kat, op: +cs.opacity, sabit: cs.position === "fixed" };
  }
  const gorunur = (e) => { for (let x = e; x; x = x.parentElement) { const s = getComputedStyle(x); if (s.display === "none" || +s.opacity === 0) return false; } return getComputedStyle(e).visibility !== "hidden"; };
  function ciftler(zincir, y) {   // [yazı, zemin] renk çiftleri: her katmanın her rengi üst üste; en altta oyun sahnesi (her renk olabilir)
    const n = zincir.length, git = (i, p) => {
      let z = [p]; for (const k of zincir[i].kat) z = tekil(z.flatMap((a) => k.map((u) => kar(u, a))));
      let c = i === n - 1 ? z.map((b) => [kar(y, b), b]) : z.flatMap((b) => git(i + 1, b));
      if (zincir[i].op < 1) c = c.map(([t, b]) => [karis(t, p, zincir[i].op), karis(b, p, zincir[i].op)]);
      return c;
    };
    return [[255, 255, 255], [0, 0, 0]].flatMap((p) => git(0, p));
  }
  const sorun = [], gorulen = new Set(), yan = innerWidth > innerHeight && innerHeight < 560; let olculen = 0;
  function olc(el, t, cs, ek = "") {
    if (!t.replace(/\p{Emoji_Presentation}|\p{Emoji}\uFE0F|[\s\u200d]/gu, "")) return;
    const r = el.getBoundingClientRect(); if (r.width < 1 || r.height < 1 || !gorunur(el)) return;
    const y = renkler(cs.color)[0], px = parseFloat(cs.fontSize), esik = px >= 24 || (+cs.fontWeight >= 700 && px >= 18.66) ? 3 : 4.5; olculen++;
    if (yan && px < 11) sorun.push({ yazi: ek + t.slice(0, 60), esik: 11, oran: px, renk: "", zemin: "BOY", sinif: el.tagName.toLowerCase() });
    const zincir = []; for (let e = el; e && e !== document.body; e = e.parentElement) zincir.unshift(bilgi(e));
    let kotu = null; for (const [a, b] of ciftler(zincir, y)) { const o = oranla(a, b); if (!kotu || o < kotu[0]) kotu = [o, b]; }
    if (kotu[0] < esik) sorun.push({ yazi: ek + t.slice(0, 60), esik, oran: +kotu[0].toFixed(2), renk: cs.color, zemin: `rgb(${kotu[1].map(Math.round)})`, sinif: el.tagName.toLowerCase() + "." + (el.getAttribute("class") || "") });
  }
  for (const k of document.querySelectorAll(kok)) {
    const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) { const t = n.textContent.trim(), el = n.parentElement; if (!t || !el || gorulen.has(el) || /^(SCRIPT|STYLE)$/.test(el.tagName) || el.closest(":disabled")) continue; gorulen.add(el); olc(el, t, getComputedStyle(el)); }
    for (const el of k.querySelectorAll("*")) for (const p of ["::before", "::after"]) { const cs = getComputedStyle(el, p), m = /^"(.*[\p{L}\p{N}].*)"$/u.exec(cs.content); if (m) olc(el, m[1], cs, `[${p}] `); }
  }
  return { olculen, sorun };
}"""

# Sayfa betiklerinden önce çalışır: sabit tohum, elle ilerleyen saat (her koşu aynı kareyi ölçer) ve tuval yazı ölçümü.
TUVAL = r"""(() => {
  let tohum = 1923; Math.random = () => { tohum = (tohum + 0x6D2B79F5) >>> 0; let t = tohum; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  let T = 0, no = 0; const q = new Map(); window.requestAnimationFrame = (f) => { q.set(++no, f); return no; }; window.cancelAnimationFrame = (i) => q.delete(i); performance.now = () => T; const T0 = Date.now(); Date.now = () => T0 + T;   // Phaser'ın geçişleri Date.now ile ilerler
 
  const bos = () => {};
  // Oyun ilerler ama çizilmez (yalnız hız için); çizim ölçüm sırasında yapılır
  window.__kare = (n = 1) => { for (let i = 0; i < n; i++) { const s = window.__oyun && __oyun.scene; if (s) s.render = bos; T += 33.333; const l = [...q.values()]; q.clear(); for (const f of l) f(T); if (s) delete s.render; } };
  window.__ciz = () => { const g = __oyun; g.renderer.preRender(); g.scene.render(g.renderer); g.renderer.postRender(); };
  const lin = []; for (let v = 0; v < 256; v++) { const x = v / 255; lin[v] = x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }
  const oran = (a, b) => (Math.max(a, b) + .05) / (Math.min(a, b) + .05), yuzde = (l, p) => l[Math.min(l.length - 1, Math.floor(l.length * p))];
  // Bir harf eninde ve bir satır boyunda parçalara bölünür; en kötü parça sayılır: yazının en açık/koyu %10'u × çevrenin en kötü %10'u.
  function enKotu(d, m, w, h, r, dx, dy) {
    const yakin = new Uint8Array(w * h), L = (k) => .2126 * lin[d[k * 4]] + .7152 * lin[d[k * 4 + 1]] + .0722 * lin[d[k * 4 + 2]];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x] > .16 && (x < 1 || y < 1 || x >= w - 1 || y >= h - 1 || m[y * w + x - 1] <= .16 || m[y * w + x + 1] <= .16 || m[(y - 1) * w + x] <= .16 || m[(y + 1) * w + x] <= .16))
      for (let j = Math.max(0, y - r); j <= Math.min(h - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(w - 1, x + r); i++) if ((i - x) ** 2 + (j - y) ** 2 <= r * r) yakin[j * w + i] = 1;
    // harfe bitişik nokta harfin yumuşak kenarıdır, zemin sayılmaz
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (m[y * w + x] > .01) for (let j = Math.max(0, y - 1); j <= Math.min(h - 1, y + 1); j++) for (let i = Math.max(0, x - 1); i <= Math.min(w - 1, x + 1); i++) yakin[j * w + i] = 2;
    let enb = 0; for (const v of m) if (v > enb) enb = v;
    const dolu = Math.min(.8, enb * .85); let kotu = 99, zemin = null;
    for (let y0 = 0; y0 < h; y0 += dy) for (let x0 = 0; x0 < w; x0 += dx) {
      const y = [], z = []; for (let j = y0; j < Math.min(h, y0 + dy); j++) for (let i = x0; i < Math.min(w, x0 + dx); i++) { const k = j * w + i; if (m[k] >= dolu) y.push(L(k)); else if (yakin[k] === 1) z.push([L(k), k]); }
      if (y.length < 4 || z.length < 6) continue; y.sort((a, b) => a - b);
      for (const t of [yuzde(y, .1), yuzde(y, .9)]) { const o = yuzde(z.map(([v, k]) => [oran(t, v), k]).sort((a, b) => a[0] - b[0]), .1); if (o[0] < kotu) { kotu = o[0]; zemin = [...d.slice(o[1] * 4, o[1] * 4 + 3)]; } }
    }
    return { oran: kotu, zemin, enb };
  }
  // Açık sahnelerdeki bütün yazı nesneleri: ekrandaki kutusu, zincirdeki saydamlık, kapalı düğmede mi
  window.__yazilar = () => {
    const l = [];
    const gez = (s, o, alfa, sx, sy, pasif, kok = o) => {
      if (!o.visible || o.alpha === 0) return; alfa *= o.alpha ?? 1; sx *= o.scrollFactorX ?? 1; sy *= o.scrollFactorY ?? 1; pasif ||= !!(o.input && !o.input.enabled && o.alpha < 1);
      if (o.type === 'Text' && o.text.replace(/\p{Emoji_Presentation}|\p{Emoji}\uFE0F|[\s\u200d]/gu, '')) {
        const m = o.getWorldTransformMatrix(), cam = s.cameras.main, k = []; for (const [x, y] of [[0, 0], [o.width, 0], [0, o.height], [o.width, o.height]]) k.push(m.transformPoint(x - o.displayOriginX, y - o.displayOriginY));
        const X = k.map((p) => p.x - cam.scrollX * sx), Y = k.map((p) => p.y - cam.scrollY * sy);
        l.push({ o, alfa, derinlik: kok.depth, pasif, sabit: sx === 0, x0: Math.min(...X), x1: Math.max(...X), y0: Math.min(...Y), y1: Math.max(...Y), olcek: m.scaleY, kap: o.parentContainer });
      }
      if (o.type === 'Container') for (const c of o.list) gez(s, c, alfa, sx, sy, pasif, kok);
    };
    for (const s of __oyun.scene.scenes) if (s.sys.settings.visible && s.sys.settings.status >= 4 && s.sys.settings.status <= 6) for (const o of s.children.list) gez(s, o, 1, 1, 1, false);
    return l;
  };
  const sayi = (r) => { const m = /^#(..)(..)(..)/.exec(r); return m && [1, 2, 3].map((i) => parseInt(m[i], 16)); };
  window.__olcTuval = (ust) => {
    const g = __oyun, r = g.renderer, gl = r.gl, c = g.canvas, W = g.config.width, H = g.config.height, k = c.width / W, css = c.getBoundingClientRect().height / H, dpr = k / css;
    if (!gl) throw new Error('WebGL yok: tuval ölçülemez');
    __ciz();   // kamera izlediği yere gelsin
    const kam = g.scene.scenes.flatMap((s) => s.cameras?.cameras || []).map((x) => [x, x._follow]); kam.forEach(([x]) => { x._follow = null; });
    const ciz = () => { __ciz(); gl.bindFramebuffer(gl.FRAMEBUFFER, null); const p = new Uint8Array(c.width * c.height * 4); gl.readPixels(0, 0, c.width, c.height, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
    const A = ciz(), liste = [], gruplar = [];
    for (const t of __yazilar()) {
      if (t.derinlik < ust) continue;
      const px = parseFloat(t.o.style.fontSize) * t.olcek * css, ra = Math.max(2, Math.round(Math.min(px * dpr * .15, 3 * dpr)));
      const X = Math.max(0, Math.floor(t.x0 * k) - ra - 1), Y = Math.max(0, Math.floor(t.y0 * k) - ra - 1), w = Math.min(c.width, Math.ceil(t.x1 * k) + ra + 1) - X, h = Math.min(c.height, Math.ceil(t.y1 * k) + ra + 1) - Y;
      if (w < 6 || h < 6) continue;   // ekran dışında
      const b = { ...t, px, ra, X, Y, w, h, kesik: t.x0 < -1 || t.y0 < -1 || t.x1 > W + 1 || t.y1 > H + 1, esik: px >= 24 || (/bold/.test(t.o.style.fontStyle) && px >= 18.66) ? 3 : 4.5 };
      liste.push(b); const gr = gruplar.find((l) => l.every((d) => d.X >= X + w || X >= d.X + d.w || d.Y >= Y + h || Y >= d.Y + d.h)); if (gr) gr.push(b); else gruplar.push([b]);
    }
    for (const gr of gruplar) {   // kutuları çakışmayan yazılar birlikte ölçülür
      for (const b of gr) { b.renk = b.o.style.color; const y = sayi(b.renk); if (!y) throw new Error('renk çözülemedi: ' + b.renk); b.fark = y.reduce((t, v) => t + Math.max(v, 255 - v), 0) * b.alfa; b.o.setColor('#' + y.map((v) => (v < 128 ? 'ff' : '00')).join('')); }
      const B = ciz(); for (const b of gr) b.o.setColor(b.renk);
      for (const b of gr) {
        const d = new Uint8Array(b.w * b.h * 4), m = new Float32Array(b.w * b.h); b.dolu = 0;
        for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) { const n = j * b.w + i, a = ((c.height - 1 - b.Y - j) * c.width + b.X + i) * 4; for (let e = 0; e < 3; e++) { d[n * 4 + e] = A[a + e]; m[n] += Math.abs(A[a + e] - B[a + e]); } m[n] /= b.fark; if (m[n] > .3) b.dolu++; }
        Object.assign(b, enKotu(d, m, b.w, b.h, b.ra, Math.max(8, Math.round(b.px * dpr)), Math.max(8, Math.round(b.px * dpr * 1.3))));
      }
    }
    ciz(); kam.forEach(([x, f]) => { x._follow = f; });
    return liste.map((b) => ({ yazi: b.o.text, renk: b.renk, px: +b.px.toFixed(1), cumle: !!b.o.style.wordWrapWidth, esik: b.esik, alfa: b.alfa, pasif: b.pasif, sabit: b.sabit, kesik: b.kesik, dolu: b.dolu, oran: b.oran === 99 ? null : +b.oran.toFixed(2), enb: b.enb, zemin: b.zemin }));
  };
  // ---- gezinti yardımcıları: oyunun kendi düğmelerine basar ----
  const tr = (s) => (window.DIL ? DIL.t(s) : s); window.__t = tr;
  window.__sahne = (a) => __oyun.scene.getScene(a);
  window.__bas = (a, yazi) => { const y = tr(yazi), b = (__sahne(a).__butonlar || []).find((x) => x.active && x.visible && x.etiket.text.includes(y)); if (!b) throw new Error('düğme yok: ' + a + ' / ' + y); const o = { stopPropagation() {} }; b.emit('pointerdown', {}, 0, 0, o); b.emit('pointerup', {}, 0, 0, o); };
  window.__git = (a, veri) => { const g = __oyun; g.scene.scenes.forEach((s) => { if (s.sys.settings.status >= 4 && s.sys.settings.status <= 7) g.scene.stop(s.scene.key); }); g.scene.start(a, veri); };
  // konuşma kutusu: yazı tamamlanır, yanıp sönen ▼ işareti yandığı karede durulur
  window.__soz = (a, sonraki) => { const d = __sahne(a).diyalog; if (sonraki && d.acik && !d.yaziyor) { d.ilerle(); __kare(2); } if (d.yaziyor) d.ilerle(); for (let i = 0; i < 90; i++) { __kare(1); if (d.ok.alpha > .9) break; } return d.acik; };
  window.__sozKapat = (a) => { const d = __sahne(a).diyalog; for (let i = 0; i < 90; i++) { if (d.acik) d.ilerle(); __kare(3); if (!d.acik) { __kare(30); if (!d.acik) return; } } throw new Error('konuşma bitmedi: ' + a); };
})();"""

YOLDAS = ["alkarisi", "karakus", "iye", "tepegoz", "suiyesi", "akturna", "tulpar", "sahmeran", "kumejderi", "bozdogan", "odiyesi", "yelbegen"]
YIGIT = ["basat", "dumrul", "beyrek", "turali", "kazan"]


def kayit(bolge="Otag", bolum=0, **ek):
    giris = {k: True for k in ("giris", "ata", "ormanGiris", "idilGiris", "uralGiris", "kumGiris", "ergGiris", "altayGiris")}
    d = dict(bolge=bolge, konum=None, can=30, maxCan=36, kimiz=3, tore=4, kilic=3, yoldaslar=[], yigitler=[], yenilenler=[], bayrak={**giris, **{f"bolum{i}": True for i in range(1, bolum + 1)}},
             borubuyudu=bolum > 0, guc=1.3, akce=900, kurut=0, bal=0, silah=0, zirh=0, tilsim=False, seviye=2, tecrube=12)
    d["bayrak"].update(ek.pop("bayrak", {})); d.update(ek); return d


class Olcum:
    def __init__(self, dil, boy):
        self.dil, self.boy, self.bulgu, self.say, self.soluk, self.tam, self.ekran = dil, boy, [], collections.Counter(), {}, set(), ""
        self.ad = f"{dil} {boy[0]}x{boy[1]}"; self.yan = boy[0] > boy[1] and boy[1] < 560   # yan tutulan telefon: yazı boyu da ölçülür

    def hata(self, ekran, ne, **ek):
        self.bulgu.append((ekran, {**dict(yazi=ne, oran=0, esik=1, renk="", zemin="", sinif=""), **ek}))

    def kare(self, pg, ekran):
        if os.environ.get("KARE"): pg.screenshot(path=os.path.join(os.environ["KARE"], "".join(c if c.isalnum() else "-" for c in f"{self.ad} {ekran}") + ".png"))

    def pencere(self, pg, ekran, sart, en_az, kok=None):
        """sart: pencerenin görünür olması gereken kendi öğesi. kok: yalnız bunun içindeki yazılar sayılır. en_az: en az kaç yazı."""
        ekran += " [aydınlık]" if pg.evaluate("document.documentElement.classList.contains('kr-acik')") else ""
        if not pg.locator(sart).first.is_visible(): return self.hata(ekran, "EKRAN AÇILMADI", zemin=sart)
        pg.evaluate("__ciz()"); pg.wait_for_timeout(200); self.kare(pg, ekran); s = pg.evaluate(OLC, kok or ".kr-perde:last-of-type"); self.say[ekran] += s["olculen"]
        if s["olculen"] < en_az: self.hata(ekran, f"EKSİK: {s['olculen']} yazı var, en az {en_az} olmalı")
        self.bulgu += [(ekran, x) for x in s["sorun"]]

    def kapandi(self, pg, ne, kosul):   # gerçek dokunuştan sonra pencere gerçekten kapandı mı
        if not pg.evaluate(kosul): self.hata(ne, "PENCERE KAPANMADI (gerçek dokunuş)")

    def tuval(self, pg, ekran, *gerek, ust=-99):
        """ust: tüccar penceresi ya da konuşma açıkken arkada kalan harita yazıları sayılmaz (kendi karesinde ölçülür).
        gerek: bu ekranın kendi yazıları (Türkçe; İngilizce'de oyunun sözlüğünden çevrilir). Biri tam görünür ölçülmezse ekran açılmamış sayılır."""
        l = pg.evaluate("u => __olcTuval(u)", ust); self.kare(pg, ekran); gorulen = []
        for x in l:
            ad = x["yazi"].replace("\n", " ")
            if x["dolu"] < 4 or x["oran"] is None:   # başka bir şeyin altında kalan ya da çok solgun yazı: başka karede tam görünmüş olmalı
                if x["alfa"] < .9 or not x["kesik"]: self.soluk.setdefault(ad, ekran)
                continue
            if x["alfa"] < .9 and not x["pasif"]: self.soluk.setdefault(ad, ekran); continue
            gorulen.append(x["yazi"]); self.tam.add(ad); self.say[ekran] += 1
            en_az = 12 if x["cumle"] else 11
            if self.yan and x["px"] < en_az: self.bulgu.append((ekran, dict(yazi=ad[:60], oran=x["px"], esik=en_az, renk="", zemin="ekranda px", sinif="BOY")))
            if x["oran"] < x["esik"]: self.bulgu.append((ekran, dict(yazi=ad[:60], oran=x["oran"], esik=x["esik"], renk=x["renk"], zemin=f"rgb{tuple(x['zemin'])}", sinif=f"tuval {x['px']}px")))
        for g in gerek:
            y = pg.evaluate("s => __t(s)", g)
            if not any(y in t for t in gorulen): self.hata(ekran, f"EKRAN AÇILMADI: “{y[:40]}” tam görünür ölçülmedi")


def sayfa(o, b, tema="koyu", yerel=None, kabuk=True, grafik="yuksek", dil=True, tam=False, gb=False):
    en, boy = o.boy
    ctx = b.new_context(viewport=dict(width=en, height=boy), device_scale_factor=2 if min(en, boy) < 500 else 1, locale="tr-TR", has_touch=boy < 900 and en < 900)
    ctx.route("**/*", lambda r: r.continue_() if r.request.url.startswith((ADRES, "data:", "blob:")) else r.abort())
    ls = {"kurt-yolu-tema": tema, "mranduv_grafik": grafik, "kurt-yolu-rehber": json.dumps(dict(gor={}, kapali=True)), "kurt-yolu-ses": "0"}
    if dil: ls["mranduv.dil"] = o.dil
    if yerel: ls["kurt-yolu-kayit-v1"] = json.dumps(yerel)
    if tam: ls["kurt-yolu-tam"] = json.dumps(dict(tam=True, goc=1))   # kilitli bölgeler de gezilsin
    if gb: ls["kurt-yolu-kumanda"] = json.dumps(dict(gb=True))
    ctx.add_init_script("if (!sessionStorage.__k) { sessionStorage.__k = 1; for (const [k, v] of Object.entries(" + json.dumps(ls) + ")) localStorage.setItem(k, v); }")
    # mağaza uygulaması gibi: Tam Sürüm, puan sorusu ve bildirim satırı görünür. kabuk=False: web sürümü
    if kabuk: ctx.add_init_script("window.CapacitorCustomPlatform = { name: 'ios', plugins: {} };")
    ctx.add_init_script(TUVAL); pg = ctx.new_page(); pg.set_default_timeout(20000)
    pg.on("pageerror", lambda e: o.hata("sayfa hatası", str(e)[:200]))
    pg.goto(ADRES + "/index.html"); pg.wait_for_function("!!window.__oyun"); ev = pg.evaluate
    for _ in range(60):   # açılış: dokular hazırlanınca ana menü gelir
        ev("__kare(2)"); pg.wait_for_timeout(50)
        if ev("(__oyun.scene.getScene('Menu')?.children?.list.length || 0) > 5"): break
    ev("__kare(20)"); return ctx, pg, ev


def tikla(pg, sec):   # gerçek dokunuş: düğme göründüğü yerde basılır
    e = pg.locator(sec).last; e.evaluate("e => e.scrollIntoView({ block: 'center' })"); k = e.bounding_box(); pg.mouse.click(k["x"] + k["width"] / 2, k["y"] + k["height"] / 2); pg.wait_for_timeout(80)


def dokun(pg, yazi):   # tuvaldeki yazıya, ekranda çizildiği yerde gerçek dokunuş (kamera kaymış olsa da)
    y = pg.evaluate("y => { __ciz(); const g = __oyun, c = g.canvas.getBoundingClientRect(), f = c.width / g.config.width, l = __yazilar().filter((t) => t.o.text.includes(__t(y))), t = l[l.length - 1]; return t && [c.x + (t.x0 + t.x1) / 2 * f, c.y + (t.y0 + t.y1) / 2 * f]; }", yazi)
    if not y: raise Exception("dokunulacak yazı ekranda yok: " + yazi)
    pg.evaluate("__kare(2)"); pg.mouse.move(*y); pg.mouse.down(); pg.evaluate("__kare(2)"); pg.mouse.up(); pg.evaluate("__kare(3)")


def yukle(ev, d):   # kaydı koyar, ana menüden "Devam Et" ile girer
    ev("d => { localStorage.setItem('kurt-yolu-kayit-v1', JSON.stringify(d)); __git('Menu'); __kare(6); __bas('Menu', 'Devam Et'); __kare(32); const s = __sahne(d.bolge); if (s?.temur && s.cameras?.main) s.cameras.main.setLerp?.(1, 1) }", d)


def menu(o, b):
    ctx, pg, ev = sayfa(o, b, dil=False); o.pencere(pg, "dil sorusu", "#dilSoru button", 4, "#dilSoru"); ctx.close()
    ctx, pg, ev = sayfa(o, b); M = ("KURT YOLU", "Temür ile Bozbörü", "Yeni Destan", "⚙ Ayarlar", "📣 Arkadaşına öner", "★ Tam Sürüm", "Bir Mr. Anduv! yapımıdır.")
    o.tuval(pg, "ana menü, ilk açılış", *M, "🐺 Bozkır Sınavı")
    ev("d => { localStorage.setItem('kurt-yolu-kayit-v1', JSON.stringify(d)); localStorage.setItem('kurt-yolu-sinav', JSON.stringify({ en: 30, menzil: 25 })); __git('Menu'); __kare(30) }", kayit())
    o.tuval(pg, "ana menü, kayıtlı", *M, "Devam Et"); ev("__bas('Menu', 'Yeni Destan'); __kare()"); o.tuval(pg, "ana menü, silme onayı", "Emin misin? Kayıt silinir")
    ctx.close()


def pencereler(o, b, tema):
    ctx, pg, ev = sayfa(o, b, tema, kayit()); p = lambda ad, sart, n, kok=None: o.pencere(pg, ad, sart, n, kok); d = lambda a, acik=0: (tikla(pg, f'.kr-perde [data-a="{a}"]'), o.kapandi(pg, f"pencere, {a}", f"document.querySelectorAll('.kr-perde').length === {acik}"))
    ev("__bas('Menu', '⚙ Ayarlar')"); p("Ayarlar", '.kr-perde [data-a="sil"]', 18)
    pg.keyboard.press("ArrowDown"); p("Ayarlar, klavye odağı", ".kr-perde .km-odak", 18)
    d("sil", 1); p("Verilerimi sil", '.kr-perde [data-a="evet"]', 5); d("hayir", 1)
    d("nasil", 1); p("Nasıl Oynanır", '.kr-perde [data-a="bastan"]', 26); d("bastan", 1); p("kısa bildirim", "#kr-tost", 1, "#kr-tost"); p("Nasıl Oynanır, hepsi yeni", ".kr-sat.yeni", 26); d("geri", 1)
    d("tam", 1); p("Tam Sürüm", '.kr-perde [data-a="al"]', 6); d("geri", 1); pg.wait_for_timeout(300); p("Tam Sürüm, bulunamadı", ".kr-msj:not(:empty)", 7); d("sonra", 1); d("geri")
    ev("void Vitrin.ac()"); pg.wait_for_timeout(300); p("Diğer oyunlarımız", ".vtPerde .vtKart", 10, ".vtPerde"); tikla(pg, ".vtPerde .vtKapat"); pg.wait_for_timeout(300); o.kapandi(pg, "Diğer oyunlarımız", "!document.querySelector('.vtPerde')")
    # ipucu kartları: oyunun ilk karşılaşma anlarıyla
    ev("__rehber.bastan(); __bas('Menu', 'Devam Et'); __kare(70)"); p("ipucu kartı, harita", '.kr-perde.ust [data-a="kapat"]', 4); d("tamam")
    ev("__git('Savas', { yaratik: 'karakus', haritaId: 'x', donus: 'Orman' }); __kare(12); __sahne('Savas').sira()"); p("ipucu kartı, dövüş", '.kr-perde.ust [data-a="kapat"]', 4); d("kapat")
    dokun(pg, "❚❚"); p("mola", '.kr-perde [data-a="devam"]', 6); d("devam")
    ev("__rehber.puanSor('deneme', null)"); p("puan sorusu", '.kr-perde [data-a="oner"]', 5); d("sonra")
    ev("d => { localStorage.setItem('kurt-yolu-kayit-v1', JSON.stringify(d)); __git('Menu'); __kare(6); __bas('Menu', 'Devam Et'); __kare(32) }", kayit(bolum=1, bolge="BolumSonu"))
    ctx.close()
    # Tam Sürüm, 1. bölüm sonunda ve sınavda
    ctx, pg, ev = sayfa(o, b, tema, kayit(bolum=1)); p = lambda ad, sart, n, kok=None: o.pencere(pg, ad, sart, n, kok)
    ev("localStorage.setItem('kurt-yolu-tam', JSON.stringify({ goc: 1, sinir38: 38 }))"); yukle(ev, kayit("Orman", 1)); ev("__git('BolumSonu', { bolum: 1 }); __kare(30)"); dokun(pg, "Devam: İdil Kıyısı"); p("Tam Sürüm, bölüm sonu", '.kr-perde [data-a="al"]', 6); tikla(pg, '.kr-perde [data-a="sonra"]')
    ev("localStorage.setItem('kurt-yolu-sinav', JSON.stringify({ en: 38, menzil: 25 })); __git('Sinav'); __kare(5); const s = __sahne('Sinav'); s.dalga = 39; s.dalgaHazir()"); p("Tam Sürüm, sınav", '.kr-perde [data-a="al"]', 6); ctx.close()
    if tema == "koyu":
        ctx, pg, ev = sayfa(o, b, tema, kayit(), kabuk=False)
        ev("localStorage.setItem('kurt-yolu-tam', JSON.stringify({ goc: 1, sinir38: 38 }))")
        ev("localStorage.setItem('kurt-yolu-sinav', JSON.stringify({ en: 38, menzil: 25 })); __git('Sinav'); __kare(5); const s = __sahne('Sinav'); s.dalga = 39; s.dalgaHazir()"); o.pencere(pg, "Tam Sürüm, web", ".wkPerde .wkSonra", 5, ".wkPerde"); tikla(pg, ".wkPerde .wkSonra"); o.kapandi(pg, "Tam Sürüm, web", "!document.querySelector('.wkPerde')"); ctx.close()
    # bildirim izni sorusu (yerel bildirim eklentisi varmış gibi)
    ctx, pg, ev = sayfa(o, b, tema, kayit()); ev("(window.Capacitor ||= {}).Plugins = { ...(Capacitor.Plugins || {}), LocalNotifications: { checkPermissions: async () => ({ display: 'prompt' }) } }; BildirimOrtak.basari(); BildirimOrtak.basari()"); pg.wait_for_timeout(2900)
    o.pencere(pg, "bildirim sorusu", "#bilOrtak button", 4, "#bilOrtak"); tikla(pg, "#bilOrtakH"); o.kapandi(pg, "bildirim sorusu", "!document.querySelector('#bilOrtak')"); ctx.close()


def harita(o, b, grafik="yuksek", bolgeler=BOLGE):
    ctx, pg, ev = sayfa(o, b, grafik=grafik, tam=True); g = "" if grafik == "yuksek" else " [düşük]"; t = lambda ad, *k, **u: o.tuval(pg, ad + g, *k, **u)
    UST = ("Kımız 3", "❚❚")
    for i, a in enumerate(bolgeler):
        n = BOLGE.index(a); bolum = max(0, n - 1)
        # ilk giriş konuşması
        ilk = kayit(a, bolum); ilk["bayrak"] = {k: v for k, v in ilk["bayrak"].items() if k.startswith("bolum") or (n and k == "giris")}; yukle(ev, ilk)
        ev("a => { __kare(20); __soz(a) }", a); t(f"{a} giriş konuşması", "Kımız 3", "▼", ust=9000)
        if ev("a => __soz(a, 1)", a): t(f"{a} giriş konuşması 2", "▼", ust=9000)
        # haritadaki her yazının yanına git (Ergenekon karanlıktır: ışık Bozbörü'nün çevresindedir, daha yakına gidilir)
        yukle(ev, kayit(a, bolum)); ev("a => { const s = __sahne(a); if (s.diyalog.acik) __sozKapat(a); __kare(30); (s.kar || []).forEach((k) => k.setVisible(false)) }", a); t(f"{a} harita", *UST, ust=9000 if a == "Ergenekon" else -99)   # uçuşan kar tanesi yazının önünden bir an geçer, zemin sayılmaz. Mağarada uzaktaki ad karanlıkta kalır: yanına gidilince ölçülür
        yerler = ev("a => __sahne(a).children.list.filter((o) => o.type === 'Text' && o.scrollFactorX === 1 && !/^\\p{Emoji_Presentation}$/u.test(o.text)).map((o) => [o.text, o.x, o.y])", a)
        if not yerler: o.hata(a, "haritada hiç yazı bulunamadı")
        for y, x, yy in yerler:
            ev("([a, x, y]) => { const s = __sahne(a); s.kilit = true; s.hedef = null; s.temur.setPosition(Math.max(20, Math.min(s.dunyaW - 20, x + (a === 'Ergenekon' ? 75 : y > s.dunyaH ? 130 : 60))), Math.max(60, Math.min(s.dunyaH - 5, y))); __kare(3); __ciz(); __kare(1); s.kilit = false }", [a, x, yy + (45 if a == "Ergenekon" else 90)]); t(f"{a} harita, {y}", y)
        # tüccar: yetmeyen akçe, alışveriş
        ev("a => { const s = __sahne(a), k = s.kisiler.find((k) => k.img.texture.key === 'k_tuccar'); s.temur.setPosition(k.img.x + 30, k.img.y + 20); __kare(3); s.konus(k); __sozKapat(a); __kare(4) }", a); t(f"{a} tüccar", "Seyyar Tüccar", "✕ Kapat", ust=9500)
        if n in (0, 5): dokun(pg, "Kımız ("); t(f"{a} tüccar, aldın", "Kımız aldın.", ust=9500)
        dokun(pg, "✕ Kapat"); o.kapandi(pg, f"{a} tüccar", f"!__sahne('{a}').kilit")
        dokun(pg, "❚❚"); o.kapandi(pg, f"{a} mola açılışı", "!!document.querySelector('.kr-perde')"); tikla(pg, '.kr-perde [data-a="devam"]'); ev("__kare(4)"); o.kapandi(pg, f"{a} mola", "!document.querySelector('.kr-perde')")
    ctx.close()


def tuccarFakir(o, b):
    ctx, pg, ev = sayfa(o, b, tam=True); yukle(ev, kayit("Altay", 5, akce=0)); ev("__kare(10); const s = __sahne('Altay'), k = s.kisiler.find((k) => k.img.texture.key === 'k_tuccar'); s.konus(k); __sozKapat('Altay'); __bas('Altay', 'Kımız'); __kare(2)"); o.tuval(pg, "tüccar, akçe yetmiyor", "Akçen yetmiyor.", ust=9500); ctx.close()


DUSMAN = dict(Otag="oncu", Orman="tepegoz", Idil="evren", Ural="bahadir", Kizilkum="saruca", Ergenekon="bekci", Altay="karacor")


def dovus(o, b, grafik="yuksek", bolgeler=BOLGE):
    ctx, pg, ev = sayfa(o, b, grafik=grafik, tam=True); g = "" if grafik == "yuksek" else " [düşük]"; t = lambda ad, *k, **u: o.tuval(pg, ad + g, *k, **u)
    for a in bolgeler:
        yukle(ev, kayit(a, 5, yoldaslar=YOLDAS, yigitler=YIGIT, kurut=2, bal=1, can=20, bayrak=dict(kopuz=True)))
        ev("([a, y]) => { __git('Savas', { yaratik: y, haritaId: 'deneme', donus: a }); __kare(16) }", [a, DUSMAN[a]]); t(f"dövüş {a}, açılış", "Can", "Öfke", "Gök", "Temür & Bozbörü  SV 2  ❤ 20/36", "❚❚")
        ev("const s = __sahne('Savas'); s.gok = 100; s.sira(); __kare(2)"); t(f"dövüş {a}, seçim", "Ne yapacaksın?", "⚔ VUR", "🕊 BAĞIŞLA", "💬 TÖREYLE KONUŞ", "🎒 EŞYA / YOLDAŞ", "✦ GÖK ÖFKESİ ✦")
        ev("const s = __sahne('Savas'); s.ofke = 0; s.sira(); __kare(2)"); t(f"dövüş {a}, bağışlanabilir", "BAĞIŞLAYABİLİRSİN" if o.dil == "tr" else "⚔ VUR")
        if a == bolgeler[0]:   # alt menüler dolu kutuda durur, bölgeye bağlı değildir
            ev("__bas('Savas', '💬 TÖREYLE KONUŞ'); __kare(2)"); t(f"dövüş {a}, töreyle konuş", "👁 Gözle", "✕ Kapat")
            ev("const s = __sahne('Savas'); s.sira(); s.esyaMenu(); __kare(2)"); t(f"dövüş {a}, eşya", "Kopuz çal (öfke −25)", "1/3")
            ev("__bas('Savas', '▶'); __kare(2)"); t(f"dövüş {a}, eşya 2", "2/3")
            ev("const s = __sahne('Savas'); s.sira(); s.bagisla(); __kare(2)"); t(f"dövüş {a}, bağışla", "✕ Kapat"); dokun(pg, "✕ Kapat"); o.kapandi(pg, "dövüş alt menüsü", "__sahne('Savas').durum === 'menu'")
        ev("const s = __sahne('Savas'); s.sira(); s.vur(); __kare(2)"); t(f"dövüş {a}, vur", "İşaret ortadaki altın bölgeye gelince dokun!")
        ev("const s = __sahne('Savas'); s.vurGoster(5); s.cameras.main.shakeEffect.reset(); __kare(1); s.cameras.main.shakeEffect.reset()"); t(f"dövüş {a}, hasar", "-5")
        ev("const s = __sahne('Savas'); __kare(30); s.kac(4000, false); __kare(24); s.cameras.main.shakeEffect.reset()"); t(f"dövüş {a}, kaçış", "❚❚")
    ctx.close()


def sonlar(o, b, grafik="yuksek"):
    ctx, pg, ev = sayfa(o, b, grafik=grafik, tam=True); g = "" if grafik == "yuksek" else " [düşük]"; t = lambda ad, *k, **u: o.tuval(pg, ad + g, *k, **u)
    for i in range(1, 6):
        yukle(ev, kayit(BOLGE[i], i - 1)); ev("i => { __git('BolumSonu', { bolum: i }); __kare(24); __soz('BolumSonu') }", i); t(f"bölüm sonu {i}, konuşma", "▼")
        yukle(ev, kayit(BOLGE[i], i, yoldaslar=YOLDAS[:i * 2], yigitler=YIGIT[:i])); ev("i => { __git('BolumSonu', { bolum: i }); __kare(20) }", i); t(f"bölüm sonu {i}", f"{i}. BÖLÜM TAMAMLANDI ({i}/6)", "Ana Menü", "📣 Paylaş", f"Devam: {AD[i]}", "Bir Mr. Anduv! yapımıdır.")
    for ad, ek in (("Kılıç Sonu", dict(tore=1, kilic=20)), ("Töre Sonu", dict(tore=20, kilic=1, bayrak=dict(karacorYol="tore"))), ("Kılavuz Sonu", dict(yoldaslar=YOLDAS, yigitler=YIGIT, bayrak=dict(karacorYol="tore")))):
        d = kayit("Altay", 5, **ek); yukle(ev, d); ev("__git('Final'); __kare(40); __soz('Final')"); t(f"final konuşması, {ad}", "▼")
        d = kayit("Altay", 5, **{**ek, "bayrak": {**ek.get("bayrak", {}), "final": True}}); yukle(ev, d); ev("__git('Final'); __kare(190)")
        if pg.locator(".kr-perde").count(): tikla(pg, '.kr-perde [data-a="sonra"]'); o.kapandi(pg, "final, puan sorusu", "!document.querySelector('.kr-perde')")
        t(f"final yazıları, {ad}", "KURT YOLU", ad, "Yeni Destan", "Ana Menü", "Her merhamet bir kapı açar.", "Bozkır Sınavı açıldı: ana menüden 1923 dalgaya meydan oku.")
    ctx.close()


def sinav(o, b, grafik="yuksek"):
    ctx, pg, ev = sayfa(o, b, yerel=kayit(), grafik=grafik, tam=True); g = "" if grafik == "yuksek" else " [düşük]"; t = lambda ad, *k, **u: o.tuval(pg, ad + g, *k, **u)
    for i in range(6):
        ev("i => { localStorage.setItem('kurt-yolu-sinav', JSON.stringify({ menzil: i * 25, en: i * 25 })); __git('Sinav'); __kare(20) }", i); t(f"sınav {BOLGE[i + 1]}", "Bozkır Sınavı", "❤❤❤", "❚❚")
        if not i and not ev("(() => { const z = __sahne('Sinav').ilerleme.dolu, W = __oyun.config.width; return z.x >= 12 && z.x + 280 <= W - 12 })()"): o.hata("sınav", "ilerleme çubuğu ekranın kenarına taşıyor")
        if not i:
            ev("for (let i = 0; i < 250 && __sahne('Sinav').durum !== 'kac'; i++) __kare(1)"); t(f"sınav {BOLGE[i + 1]}, kaçış", "Bozbörü'yü sürükle, saldırılardan kaç!")
            ev("const s = __sahne('Sinav'); s.dalga = s.s.menzil + 25; s.guncelle(); s.durum = 'kac'; s.dalgaBitti(true); __kare(2)"); t(f"sınav {BOLGE[i + 1]}, menzil", "❚❚")
        ev("const s = __sahne('Sinav'); s.dalga = 100; s.durum = 'kac'; s.can = 1; s.dalgaBitti(true); __kare(2)"); t(f"sınav {BOLGE[i + 1]}, Dede Korkut sözü", "❚❚")
        ev("i => { localStorage.setItem('kurt-yolu-sinav', JSON.stringify({ menzil: i * 25, en: i * 25 })); __git('Sinav'); __kare(20); const s = __sahne('Sinav'); s.durum = 'kac'; s.can = 0; s.guncelle(); s.dalgaBitti(false); __kare(2) }", i); t(f"sınav {BOLGE[i + 1]}, düştü", "Yeniden dene", "Ana Menü", "📣 Paylaş")
    ev("__git('Sinav'); __kare(10); __sahne('Sinav').akBoru(); __kare(80)"); t("sınav, Ak Börü", "Ak Börü", "1923 / 1923", "📣 Paylaş", "Ana Menü"); ctx.close()


def klasik(o, b):   # klasik kumanda açıkken: kabuğun yazıları ve kısa ekran
    ctx, pg, ev = sayfa(o, b, yerel=kayit(), gb=True, tam=True); o.pencere(pg, "klasik kumanda", ".km-kabuk .km-menu", 9, ".km-kabuk"); o.tuval(pg, "klasik kumanda, ana menü", "KURT YOLU", "Devam Et")
    yukle(ev, kayit("Orman", 0)); ev("__kare(20)"); o.tuval(pg, "klasik kumanda, harita", "Kımız 3", "❚❚")
    ev("__git('Savas', { yaratik: 'karakus', haritaId: 'x', donus: 'Orman' }); __kare(16); const s = __sahne('Savas'); s.gok = 100; s.sira(); __kare(2)"); o.tuval(pg, "klasik kumanda, dövüş", "⚔ VUR", "✦ GÖK ÖFKESİ ✦")
    ctx.close()


GORULEN = set()


def dok(o, n):   # her ayrı bulgu bir kez yazılır
    for ekran, x in o.bulgu[n:]:
        a = (x["yazi"], x["sinif"], x["renk"], x["oran"] or ekran)
        if a not in GORULEN: GORULEN.add(a); print(f"      {ekran}: {x['oran']} < {x['esik']}  {x['sinif']}  \"{x['yazi']}\"  {x['renk']} / {x['zemin']}", flush=True)
    return len(o.bulgu)


def kos(b, dil, boy):
    o = Olcum(dil, boy); yazilan = 0; yalniz = os.environ.get("YALNIZ", "")
    for ad, f in (("menu", lambda: menu(o, b)), ("koyu", lambda: pencereler(o, b, "koyu")), ("aydinlik", lambda: pencereler(o, b, "aydinlik")), ("harita", lambda: harita(o, b)), ("tuccar", lambda: tuccarFakir(o, b)), ("dovus", lambda: dovus(o, b)),
                  ("sonlar", lambda: sonlar(o, b)), ("sinav", lambda: sinav(o, b)), ("klasik", lambda: klasik(o, b)),
                  ("dusuk", lambda: (harita(o, b, "dusuk", ["Ural"]), dovus(o, b, "dusuk", ["Ural"]), sonlar(o, b, "dusuk")))):   # Grafik Düşük: gölge çizilmez, çözünürlük az
        if yalniz and ad not in yalniz.split(): continue
        t0 = time.time()
        try: f()
        except Exception as e: o.hata(ad, "GEZİNTİ DURDU: " + str(e).split("\nCall log")[0][:300])
        print(f"   {o.ad} {ad}: {time.time() - t0:.0f} sn", flush=True); yazilan = dok(o, yazilan)
    for y, ekran in o.soluk.items():
        if y not in o.tam: o.hata(ekran, "hiç tam görünmedi: " + y[:60])
    dok(o, yazilan); return o


if __name__ == "__main__":
    class Sessiz(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    if not os.path.isfile(os.path.join(WWW, "index.html")): sys.exit(f"{WWW} yok: önce npx vite build")
    if os.environ.get("KARE"): os.makedirs(os.environ["KARE"], exist_ok=True)
    srv = ThreadingHTTPServer(("127.0.0.1", 0), partial(Sessiz, directory=WWW)); threading.Thread(target=srv.serve_forever, daemon=True).start()
    ADRES = f"http://127.0.0.1:{srv.server_port}"; toplam = 0
    with sync_playwright() as p:
        yol = os.environ.get("CHROMIUM", "/opt/pw-browsers/chromium")
        for boy in BOYLAR:
            for dil in DILLER:
                b = p.chromium.launch(args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"], **({"executable_path": yol} if os.path.isfile(yol) else {}))
                o = kos(b, dil, boy); b.close(); toplam += len(o.bulgu)
                print(f"== {o.ad}: {len(o.say)} ekranda {sum(o.say.values())} yazı ölçüldü, {len(o.bulgu)} bulgu", flush=True)
    print("okunurluk:", "sorun yok" if not toplam else f"{toplam} bulgu ({len(GORULEN)} ayrı)")
    sys.exit(1 if toplam else 0)
