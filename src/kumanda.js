/* Kurt Yolu — Klasik kumanda (Gameboy modu) ve gerçek kumanda / klavye desteği.
   Bir Mr. Anduv! yapımıdır.

   Üç giriş kaynağı tek yerde toplanır:
     1) ekrandaki klasik kumanda (yön haçı, A, B, MENÜ) — Ayarlar → "Klasik kumanda" açıkken görünür,
     2) gerçek oyun kumandası (Xbox, PlayStation, MFi; tarayıcının Gamepad API'si),
     3) klavye (oklar / WASD, A = Z · Boşluk · Enter, B = X · Backspace, MENÜ = Esc · P).
   Oyunun kendisi yeniden yazılmaz; kumanda, oyunun dokunmatik düğmelerine ve alanlarına "el" olur:
     - haritada yön haçıyla yürü, A ile yanındaki kişiyle konuş,
     - diyalogda A ya da B ile ilerle,
     - dövüşte düğmeler arasında yön haçıyla gez, A ile seç, B ile alt menüyü kapat; VUR çubuğunda A ile vur,
     - kaçışta kalbi / Bozbörü'yü yön haçıyla sür (sürüklemekten daha hassas),
     - Mola, Ayarlar ve ipucu kartlarında yön haçıyla gez, A seç, B geri.
   Hiçbir veri toplanmaz; seçim yalnız bu cihazda saklanır.
   Not: her oyunun klasik kumandası kendi kimliğiyle çizilir (Kurt Yolu: kurt postu grisi, keçe ve Göktürk tamgalı altın çerçeve). */

import { cikisSor } from './rehber.js';
import { erkenBasis } from './dukkan.js';

const AYAR = 'kurt-yolu-kumanda';
const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama yok */ } };

const tut = { yukari: false, asagi: false, sol: false, sag: false };   // basılı tutulan yönler (bütün kaynakların birleşimi)
const kaynak = { pad: {}, klavye: {}, kol: {} };                          // kaynak başına basılı tuşlar
let kumandaIzi = false;   // oyuncu kumanda/klavye kullanıyor mu (odak çerçevesi yalnız o zaman görünür)
let gbAcik = !!oku(AYAR, { gb: false }).gb;

export const klasikAcik = () => gbAcik;
export function klasikDegistir() {
  gbAcik = !gbAcik; yaz(AYAR, { gb: gbAcik }); kabukUygula();
  // ekran boyu açılışta seçiliyor (theme.js H): ana menüdeysek oyunu hemen yeni boyla yeniden aç, oyun içindeysek bir sonraki açılışta
  if (ustSahne()?.scene.key === 'Menu') setTimeout(() => location.reload(), 150);
  return gbAcik;
}

const oyun = () => (typeof window !== 'undefined' ? window.__oyun : null);
const perdeAcik = () => { const l = document.querySelectorAll('.kr-perde'); return l[l.length - 1] || null; };

/* ---------- yön birleşimi ---------- */
const KAPAT = /Kapat|Vazgeç|Close|Cancel/;
const YON = ['yukari', 'asagi', 'sol', 'sag'];
function yonGuncelle() {
  for (const y of YON) {
    const once = tut[y];
    tut[y] = !!(kaynak.pad[y] || kaynak.klavye[y] || kaynak.kol[y]);
    if (tut[y] && !once) olay(y);
  }
}
function bas(kay, tus, v) {
  const once = !!kaynak[kay][tus];
  kaynak[kay][tus] = v;
  if (kay !== 'pad') kumandaIzi = true;
  if (YON.includes(tus)) { yonGuncelle(); return; }
  if (v && !once) olay(tus);
}

/* ---------- tek seferlik basışlar: A, B, MENÜ ve yön (odak gezintisi) ---------- */
function olay(tus) {
  if (document.getElementById('dilSoru')) return;   // ilk açılış: tuşlar arkadaki menüye değil dil sorusuna gider (dil.js)
  if (gbAcik) kumandaIzi = true;
  const p = perdeAcik();
  if (p) return perdeOlay(p, tus);
  const s = ustSahne();
  if (!s) return;
  if (tus === 'menu') { const kapat = kapatDugmesi(s); if (kapat) tikla(kapat); else molaAc(s); return; }   // Esc, P, Start: önce açık pencere kapanır (Android geri tuşuyla aynı sıra)
  if (s.diyalog?.acik) { if (tus === 'a' || tus === 'b') s.diyalog.ilerle(); return; }
  if (haritaMi(s)) {
    if (!dugmeler(s).length) { if (tus === 'a') haritaEtkiles(s); return; }   // tüccar penceresi açıksa aşağıdaki düğme gezintisine düş
  }
  const liste = dugmeler(s);
  if (liste.length) {
    if (YON.includes(tus)) return odakTasi(s, liste, tus);
    if (tus === 'a') {
      const o = odakGecerli(s, liste);
      // tüccar yeni açıldı: konuşmayı hızlı geçen basışlar mal almasın (dukkan.js); Kapat seçiliyse bekletilmez
      if (s.__dukkan?.active && o !== kapatDugmesi(s) && erkenBasis(s)) return;
      return tikla(o);
    }
    if (tus === 'b') { const kapat = kapatDugmesi(s); if (kapat) tikla(kapat); return; }
    return;
  }
  // düğme yoksa: "dokun" bekleyen an (VUR çubuğu, mesajın sonu) — A bir dokunuş sayılır
  if (tus === 'a' && !kalpli(s)) dokunusGonder(s);
}

/* İlk açılıştaki dil sorusu kolu kendisi okur (dil.js). Dili seçen basış ana menüde oyunu başlatmasın: soru açıkken kol okunmaz,
   kapanınca da düğmeler bırakılana kadar beklenir. Açılışta da beklenir: English sayfayı yeniler, yavaş telefonda döngü soruyu hiç görmeyebilir. */
let dilBekle = true;
function dilSoruyor(kol) {
  if (document.getElementById('dilSoru')) dilBekle = true;
  else if (dilBekle && document.readyState === 'complete' && ![0, 1, 8, 9, 12, 13, 14, 15].some((i) => kol.buttons[i]?.pressed)) dilBekle = false;
  return dilBekle;
}

/* ---------- sahne yardımcıları ---------- */
function kapatDugmesi(s) { return dugmeler(s).find((b) => KAPAT.test(b.etiket?.text || '')); }
function ustSahne() {
  const g = oyun(); if (!g) return null;
  return g.scene.getScenes(true)[0] || null;
}
/* Arka plana geçince (bildirim, arama, kilit) oyun kendiliğinden molaya girer (G128) */
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => {
  if (!document.hidden || perdeAcik()) return;
  const s = ustSahne(); if (s) try { molaAc(s); } catch { /* sahne değişiyor */ }
});
const haritaMi = (s) => !!(s.temur && Array.isArray(s.kisiler));
const kalpli = (s) => !!(s.kalp && s.hedefKalp && s.alan);
function gorunur(o) {
  if (!o?.active || !o.input?.enabled) return false;
  for (let x = o; x; x = x.parentContainer) if (!x.visible || x.alpha < 0.5) return false;
  return true;
}
function dugmeler(s) {
  const l = (s.__butonlar || []).filter(gorunur);
  s.__butonlar = (s.__butonlar || []).filter((b) => b.active);
  return l;
}
// düğmenin ekrandaki kutusu: kapsayıcının kendi boyu (setSize) ve dünya konumu; getBounds iPhone'da yazı tipi geç yüklenince kayıyor
function kutu(b) {
  if (b.type === 'Container' && b.width && b.height) {
    const m = b.getWorldTransformMatrix(), sx = m.scaleX || 1, sy = m.scaleY || 1;
    const w = b.width * sx, h = b.height * sy;
    const x = m.tx - w / 2, y = m.ty - h / 2;
    return { x, y, width: w, height: h, centerX: m.tx, centerY: m.ty };
  }
  return b.getBounds();
}
const merkez = (b) => { const r = kutu(b); return { x: r.centerX, y: r.centerY, r }; };
function odakGecerli(s, liste) {
  if (!liste.includes(s.__odak)) {
    // ilk açılışta sahnenin ilk kurduğu düğme (Yeni Destan, VUR, tüccarın ilk malı…) — genelde asıl seçenek odur
    s.__odak = liste[0];
  }
  odakCiz(s);
  return s.__odak;
}
function odakTasi(s, liste, yon) {
  const o = odakGecerli(s, liste); if (!o) return;
  const c = merkez(o), v = { yukari: [0, -1], asagi: [0, 1], sol: [-1, 0], sag: [1, 0] }[yon];
  let en = null, enP = Infinity;
  for (const b of liste) {
    if (b === o) continue;
    const m = merkez(b), dx = m.x - c.x, dy = m.y - c.y;
    const ileri = dx * v[0] + dy * v[1]; if (ileri <= 4) continue;
    const yan = Math.abs(dx * v[1] - dy * v[0]);
    const puan = ileri + yan * 2.2;
    if (puan < enP) { enP = puan; en = b; }
  }
  if (en) { s.__odak = en; odakCiz(s); }
}
function odakCiz(s) {
  if (!s.__odakG || !s.__odakG.scene) {
    s.__odakG = s.add.graphics().setScrollFactor(0).setDepth(20000);
    s.events.once('shutdown', () => { s.__odakG = null; s.__odak = null; });
  }
  const g = s.__odakG.clear();
  const o = s.__odak;
  if (!kumandaIzi || !o || !gorunur(o)) return;
  const k = kutu(o), cam = s.cameras.main, kok = ((n) => { while (n.parentContainer) n = n.parentContainer; return n; })(o);
  // odak çizgisi ekrana sabit (scrollFactor 0); düğme kameraya bağlıysa kamera kaymasını düş (Menü kamerayı ortalamak için kaydırıyor)
  const r = { x: k.x - cam.scrollX * (kok.scrollFactorX ?? 1), y: k.y - cam.scrollY * (kok.scrollFactorY ?? 1), width: k.width, height: k.height };
  g.lineStyle(3, 0xfff1b8, 1).strokeRoundedRect(r.x - 4, r.y - 4, r.width + 8, r.height + 8, 10);
  g.lineStyle(1, 0x120d08, 1).strokeRoundedRect(r.x - 6, r.y - 6, r.width + 12, r.height + 12, 12);
}
const sahteOlay = { stopPropagation() {}, preventDefault() {} };
function sahteIsaretci(s, x = 180, y = 320) {
  return { x, y, worldX: x + (s.cameras?.main?.scrollX || 0), worldY: y + (s.cameras?.main?.scrollY || 0), isDown: false, id: -1, event: sahteOlay };
}
function tikla(b) {
  if (!b) return;
  const p = sahteIsaretci(b.scene);
  b.emit('pointerdown', p, 0, 0, sahteOlay);
  b.emit('pointerup', p, 0, 0, sahteOlay);
}
function dokunusGonder(s) { try { s.input.emit('pointerdown', sahteIsaretci(s), []); } catch { /* sahne kapanıyor */ } }
function molaAc(s) {
  // sahnedeki ❚❚ (mola) yazısına dokunmuş gibi
  const ara = (l) => { for (const o of l || []) { if (o.text === '❚❚' && o.input?.enabled) return o; const ic = o.list && ara(o.list); if (ic) return ic; } return null; };
  const m = ara(s.children?.list);
  if (m) m.emit('pointerdown', sahteIsaretci(s), 0, 0, sahteOlay);
  return !!m;
}

/* ---------- harita: A ile yanındaki kişiyle konuş ---------- */
function haritaEtkiles(s) {
  if (s.kilit || performance.now() < (s.dokunBekle || 0)) return;   // pencereyi kapatan A'nın ikinci basışı konuşma açmasın
  let en = null, enM = Infinity;
  for (const k of s.kisiler) {
    if (!k.img?.active || !k.img.visible) continue;
    const m = Math.hypot(k.img.x - s.temur.x, k.img.y + 18 - s.temur.y);
    if (m < (k.menzil ?? 46) + 34 && m < enM) { en = k; enM = m; }
  }
  if (en) s.konus(en);
}

/* ---------- sürekli kontrol: haritada yürüme, kaçışta kalp ---------- */
let onceki = 0, haritaYurudu = false;
function dongu(t) {
  const dt = Math.min(50, onceki ? t - onceki : 16); onceki = t;
  kolOku();
  const s = !perdeAcik() && ustSahne();
  // tüccar penceresi kumandayla açıldıysa A'nın neyi seçeceği ilk andan görünsün
  if (s && kumandaIzi && haritaMi(s) && !s.diyalog?.acik) { const l = dugmeler(s); if (l.length) odakGecerli(s, l); }
  const dx = (tut.sag ? 1 : 0) - (tut.sol ? 1 : 0), dy = (tut.asagi ? 1 : 0) - (tut.yukari ? 1 : 0);
  if (s && haritaMi(s) && !dugmeler(s).length) {
    if ((dx || dy) && !s.kilit && !s.diyalog?.acik) {
      const n = Math.hypot(dx, dy) || 1;
      s.hedef = { x: s.temur.x + (dx / n) * 28, y: s.temur.y + (dy / n) * 28 };
      haritaYurudu = true;
    } else if (haritaYurudu) { if (!s.hedef?.kisi) s.hedef = null; haritaYurudu = false; }
  } else haritaYurudu = false;
  if (s && kalpli(s) && (dx || dy)) {
    const n = Math.hypot(dx, dy) || 1, hiz = 0.26 * dt;
    const a = s.alan, h = s.hedefKalp, k = s.kalp;
    // sürükleme hedefi kalbin 30 px üstüne konuyor; kumandada hedef doğrudan kalbin kendisi
    const bx = Math.abs(h.x - k.x) > 40 ? k.x : h.x, by = Math.abs(h.y - k.y) > 40 ? k.y : h.y;
    s.hedefKalp = { x: Math.max(a.x, Math.min(a.right, bx + (dx / n) * hiz)), y: Math.max(a.y, Math.min(a.bottom, by + (dy / n) * hiz)) };
  }
  if (s && kumandaIzi && s.__odak) odakCiz(s);
  requestAnimationFrame(dongu);
}

/* ---------- açılır pencereler (Mola, Ayarlar, ipucu, tüccar onayı…) ---------- */
function perdeOlay(p, tus) {
  const btn = [...p.querySelectorAll('button')].filter((b) => !b.disabled && b.offsetParent);
  if (!btn.length) return;
  let o = btn.find((b) => b.classList.contains('km-odak')) || null;
  const odakla = (b) => { btn.forEach((x) => x.classList.remove('km-odak')); b.classList.add('km-odak'); b.scrollIntoView({ block: 'nearest' }); };
  if (!o) { odakla(btn[0]); o = btn[0]; if (YON.includes(tus)) return; }
  if (tus === 'a') return o.click();
  if (tus === 'b' || tus === 'menu') {
    // 'sonra' önce: Tam Sürüm ekranında 'geri' satın alımı geri yükler
    const geri = ['sonra', 'geri', 'hayir', 'devam', 'tamam'].map((a) => p.querySelector(`[data-a="${a}"]`)).find(Boolean);
    return geri && geri.click();
  }
  const r0 = o.getBoundingClientRect(), v = { yukari: [0, -1], asagi: [0, 1], sol: [-1, 0], sag: [1, 0] }[tus];
  let en = null, enP = Infinity;
  for (const b of btn) {
    if (b === o) continue;
    const r = b.getBoundingClientRect();
    const dx = r.left + r.width / 2 - (r0.left + r0.width / 2), dy = r.top + r.height / 2 - (r0.top + r0.height / 2);
    const ileri = dx * v[0] + dy * v[1]; if (ileri <= 2) continue;
    const puan = ileri + Math.abs(dx * v[1] - dy * v[0]) * 2.2;
    if (puan < enP) { enP = puan; en = b; }
  }
  if (en) odakla(en);
}

/* ---------- Android geri tuşu (G158): açık pencereyi kapatır, oyunda molayı açar, ana menüde "Oyundan çıkılsın mı?" ----------
   MainActivity geri tuşunda window.mrGeri() çağırır; çıkış yalnız soruya "Çık" denince olur. */
function geriTusu() {
  if (document.getElementById('dilSoru')) return 'tamam';   // ilk açılıştaki dil sorusu atlanmaz
  const ortak = document.querySelector('#bilOrtakH, .vtKapat');   // ortak pencereler
  if (ortak) { ortak.click(); return 'tamam'; }
  const p = perdeAcik();
  if (p) { perdeOlay(p, 'b'); return 'tamam'; }
  const s = ustSahne();
  if (!s || s.scene.key === 'Boot') return 'tamam';
  const kapat = kapatDugmesi(s);
  if (kapat) tikla(kapat); else if (s.scene.key === 'Menu' || !molaAc(s)) cikisSor(s);
  return 'tamam';
}

/* ---------- klavye ---------- */
const TUS = {
  ArrowUp: 'yukari', KeyW: 'yukari', ArrowDown: 'asagi', KeyS: 'asagi', ArrowLeft: 'sol', KeyA: 'sol', ArrowRight: 'sag', KeyD: 'sag',
  KeyZ: 'a', Space: 'a', Enter: 'a', NumpadEnter: 'a', KeyX: 'b', Backspace: 'b', Escape: 'menu', KeyP: 'menu',
};
function klavye() {
  window.addEventListener('keydown', (e) => { const t = TUS[e.code]; if (!t) return; e.preventDefault(); if (!e.repeat) bas('klavye', t, true); });
  window.addEventListener('keyup', (e) => { const t = TUS[e.code]; if (t) bas('klavye', t, false); });
  window.addEventListener('blur', () => { for (const t of Object.keys(kaynak.klavye)) bas('klavye', t, false); });
}

/* ---------- gerçek kumanda (Gamepad API: standart düzen) ---------- */
function kolOku() {
  const kollar = navigator.getGamepads ? [...navigator.getGamepads()].filter(Boolean) : [];
  if (!kollar.length || dilSoruyor(kollar[0])) return;
  const k = kollar[0], b = (i) => !!k.buttons[i]?.pressed, ax = k.axes[0] || 0, ay = k.axes[1] || 0;
  const durum = {
    yukari: b(12) || ay < -0.5, asagi: b(13) || ay > 0.5, sol: b(14) || ax < -0.5, sag: b(15) || ax > 0.5,
    a: b(0), b: b(1), menu: b(9) || b(8),
  };
  for (const [t, v] of Object.entries(durum)) if (!!kaynak.kol[t] !== v) bas('kol', t, v);
}

/* ---------- ekrandaki klasik kumanda (Gameboy modu) ---------- */
let kabuk = null;
function stil() {
  if (document.getElementById('km-stil')) return;
  const s = document.createElement('style'); s.id = 'km-stil';
  s.textContent = `
  .km-odak{outline:3px solid #fff1b8;outline-offset:2px;box-shadow:0 0 0 6px rgba(18,13,8,.8)}
  body.km-gb{background:#2b2c2e}
  body.km-gb #oyun{overflow:hidden;border-radius:6px}
  .km-cerceve{position:fixed;z-index:0;pointer-events:none;box-sizing:border-box;border-radius:16px 16px 36px 16px;
    background:#120d08;border:3px solid #c9973a;box-shadow:0 0 0 3px #4a4c50,0 0 0 5px #c9973a,0 10px 30px rgba(0,0,0,.6)}
  #oyun{position:fixed;z-index:1}
  .km-guvenli{position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;
    padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
  .km-kabuk{position:fixed;left:0;right:0;bottom:0;height:222px;padding-bottom:env(safe-area-inset-bottom);z-index:40;
    touch-action:none;-webkit-user-select:none;user-select:none;
    background:
      repeating-linear-gradient(115deg,rgba(255,255,255,.035) 0 2px,transparent 2px 7px),
      repeating-linear-gradient(65deg,rgba(0,0,0,.05) 0 3px,transparent 3px 9px),
      linear-gradient(#55585d,#3c3e42 60%,#2e3033)}
  .km-tamga{position:absolute;left:50%;top:7px;transform:translateX(-50%);color:#ffe9b0;font:bold 12px Georgia,serif;letter-spacing:6px;white-space:nowrap}
  .km-hac{position:absolute;left:20px;top:32px;width:132px;height:132px}
  .km-hac i{position:absolute;background:#1d1e20;border:2px solid #8a8d92;box-sizing:border-box}
  .km-hac i.d{left:44px;top:0;width:44px;height:132px;border-radius:8px}
  .km-hac i.y{left:0;top:44px;width:132px;height:44px;border-radius:8px}
  .km-hac b{position:absolute;background:#1d1e20;color:#c9973a;font-size:16px;line-height:1}
  .km-hac .b1{left:58px;top:10px}.km-hac .b2{left:58px;bottom:10px}.km-hac .b3{left:10px;top:58px}.km-hac .b4{right:10px;top:58px}
  .km-hac.on-yukari .b1,.km-hac.on-asagi .b2,.km-hac.on-sol .b3,.km-hac.on-sag .b4{color:#fff1b8}
  .km-dug{position:absolute;width:66px;height:66px;border-radius:50%;border:3px solid #c9973a;color:#f6d37a;font:bold 26px Georgia,serif;
    display:flex;align-items:center;justify-content:center;background:radial-gradient(circle at 35% 30%,#8a3326,#5c1f17);box-shadow:0 5px 0 #2a0e0a}
  .km-dug.bas{transform:translateY(4px);box-shadow:0 1px 0 #2a0e0a;background:#4a1912}
  .km-dug.a{right:22px;top:38px}.km-dug.b{right:102px;top:82px}
  .km-menu{position:absolute;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));padding:7px 22px;border-radius:999px;
    background:#1d1e20;border:2px solid #8a8d92;color:#c9973a;font:bold 13px "Trebuchet MS",sans-serif;letter-spacing:2px}
  .km-menu.bas{background:#000;color:#fff1b8}
  .km-kabuk.yan{top:0;height:auto;z-index:0;padding-bottom:0}
  .km-kabuk.yan .km-tamga{left:calc(env(safe-area-inset-left) + 90px);top:12px;font-size:11px;letter-spacing:2px}
  .km-kabuk.yan .km-hac{left:calc(env(safe-area-inset-left) + 24px);top:calc(50% - 66px)}
  .km-kabuk.yan .km-dug.a{right:calc(env(safe-area-inset-right) + 18px);top:calc(50% - 80px)}
  .km-kabuk.yan .km-dug.b{right:calc(env(safe-area-inset-right) + 98px);top:calc(50% - 6px)}
  .km-kabuk.yan .km-menu{left:calc(env(safe-area-inset-left) + 90px);bottom:calc(12px + env(safe-area-inset-bottom))}
  .km-kabuk.yan .km-imza{font-size:11px;right:calc(env(safe-area-inset-right) + 14px);bottom:calc(14px + env(safe-area-inset-bottom))}
  .km-imza{position:absolute;right:18px;bottom:calc(16px + env(safe-area-inset-bottom));color:#ffe9b0;font:italic 10px Georgia,serif}`;
  document.head.appendChild(s);
}
function kabukKur() {
  stil();
  const k = document.createElement('div');
  k.className = 'km-kabuk'; k.setAttribute('aria-label', 'Klasik kumanda');
  k.innerHTML = `<div class="km-tamga">◆ KURT YOLU ◆</div>
    <div class="km-hac" data-t="hac"><i class="d"></i><i class="y"></i><b class="b1">▲&#xFE0E;</b><b class="b2">▼&#xFE0E;</b><b class="b3">◀&#xFE0E;</b><b class="b4">▶&#xFE0E;</b></div>
    <div class="km-dug b" data-t="b">B</div><div class="km-dug a" data-t="a">A</div>
    <div class="km-menu" data-t="menu">MENÜ</div><div class="km-imza">Bir Mr. Anduv! yapımıdır.</div>`;
  // yön haçı: parmağın merkeze göre konumu (çaprazlar da olur), kaydırınca yön değişir
  const hac = k.querySelector('.km-hac');
  const hacYaz = (e) => {
    const r = hac.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
    const o = Math.hypot(x, y) > 14;
    const d = { yukari: o && y < -Math.abs(x) * 0.5, asagi: o && y > Math.abs(x) * 0.5, sol: o && x < -Math.abs(y) * 0.5, sag: o && x > Math.abs(y) * 0.5 };
    for (const [t, v] of Object.entries(d)) bas('pad', t, v);
    hac.className = 'km-hac ' + Object.keys(d).filter((t) => d[t]).map((t) => 'on-' + t).join(' ');
  };
  const hacBirak = () => { for (const t of YON) bas('pad', t, false); hac.className = 'km-hac'; };
  hac.addEventListener('pointerdown', (e) => { e.preventDefault(); hac.setPointerCapture(e.pointerId); hacYaz(e); });
  hac.addEventListener('pointermove', (e) => { if (hac.hasPointerCapture(e.pointerId)) hacYaz(e); });
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => hac.addEventListener(ev, hacBirak));
  k.querySelectorAll('.km-dug,.km-menu').forEach((d) => {
    const t = d.dataset.t;
    d.addEventListener('pointerdown', (e) => { e.preventDefault(); d.classList.add('bas'); bas('pad', t, true); if (navigator.vibrate) navigator.vibrate(8); });
    ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => d.addEventListener(ev, () => { d.classList.remove('bas'); bas('pad', t, false); }));
  });
  ['touchstart', 'touchend', 'mousedown', 'mouseup'].forEach((e) => k.addEventListener(e, (ev) => ev.stopPropagation()));
  document.body.appendChild(k);
  return k;
}
function kabukUygula() {
  if (gbAcik) { if (!kabuk) kabuk = kabukKur(); kabuk.hidden = false; document.body.classList.add('km-gb'); kumandaIzi = true; }
  else { if (kabuk) kabuk.hidden = true; document.body.classList.remove('km-gb'); }
  yerlesTekrar();
}

/* ---------- yerleşim: iPhone'da (WebKit) vh/transform/padding'e güvenmeden, piksel piksel JS ile ----------
   Normal modda oyun saatin/çentiğin altından başlar; Gameboy modunda çerçeveli ekran üstte, kumanda altta. */
let prob = null, cerceve = null;
function guvenli() {
  if (!prob) { prob = document.createElement('div'); prob.className = 'km-guvenli'; document.body.appendChild(prob); }
  const c = getComputedStyle(prob), n = (v) => parseFloat(v) || 0;
  const g = { ust: n(c.paddingTop), sag: n(c.paddingRight), alt: n(c.paddingBottom), sol: n(c.paddingLeft) };
    // iPhone açılışta güvenli alanı 0 bildirebilir (Legend Heads TestFlight, 21 Kas 2026: çerçeve saatin altına kaydı): gerçek değer saklanır, 0 gelirse saklanan ya da tahmin
    try { const dik = innerHeight > innerWidth, ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || window.Capacitor?.getPlatform?.() === 'ios';
      if (dik && g.ust > 0) localStorage.setItem('mranduv-guvenli-ust', String(g.ust));
      if (dik && g.ust === 0 && ios) { const k = parseFloat(localStorage.getItem('mranduv-guvenli-ust')); g.ust = k > 0 ? k : (screen.height >= 812 ? 60 : 20); } } catch (e) { /* */ }
  return g;
}
function yerles() {
  const el = document.getElementById('oyun'); if (!el) return;
  const vw = window.innerWidth, vh = window.innerHeight, g = guvenli();
  let x, y, w, h;
  const yan = vw > vh;
  if (kabuk) kabuk.classList.toggle('yan', gbAcik && yan);
  if (gbAcik && yan) {
    // yan ekran: kumanda iki yanda (yön haçı solda, A/B sağda), oyun ortada tam yükseklikte
    const S = Math.round(Math.min(190, Math.max(150, vw * 0.18))), BOSLUK = 7, cfg = oyun()?.config, ORAN = cfg ? cfg.width / cfg.height : 9 / 16;
    const azH = vh - Math.max(6, g.ust) - Math.max(6, g.alt) - 2 * BOSLUK, azW = vw - 2 * S - g.sol - g.sag - 2 * BOSLUK;
    h = Math.round(Math.min(azH, azW / ORAN)); w = Math.round(h * ORAN);
    x = Math.round((vw - w) / 2); y = Math.round((vh - h) / 2);
    if (!cerceve) { cerceve = document.createElement('div'); cerceve.className = 'km-cerceve'; document.body.appendChild(cerceve); }
    Object.assign(cerceve.style, { display: 'block', left: x - BOSLUK + 'px', top: y - BOSLUK + 'px', width: w + 2 * BOSLUK + 'px', height: h + 2 * BOSLUK + 'px' });
  } else if (gbAcik) {
    const KABUK = 222 + g.alt, KENAR = 6, BOSLUK = 7, cfg = oyun()?.config, ORAN = cfg ? cfg.width / cfg.height : 9 / 16;
    const ustY = Math.max(BOSLUK, g.ust + 6);
    const azW = vw - 2 * KENAR - 2 * BOSLUK, azH = vh - KABUK - ustY - 2 * BOSLUK - 8;
    // bu telefonda çerçeveyi tam dolduracak oyun genişliği: saklanır, oyun bir sonraki açılışta bu genişlikle kurulur (theme.js)
    try { const iW = Math.round(Math.min(480, Math.max(360, 640 * azW / Math.max(1, azH)))); if (cfg && Math.abs(iW - cfg.width) > 2) {
      localStorage.setItem('kurt-yolu-gbW', String(iW));
      // fark büyükse ve ana menüdeysek bir kez hemen yeni genişlikle yeniden aç
      if (Math.abs(iW - cfg.width) > 12 && ustSahne()?.scene.key === 'Menu' && !sessionStorage.getItem('kurt-yolu-gbYeni')) { sessionStorage.setItem('kurt-yolu-gbYeni', '1'); setTimeout(() => location.reload(), 300); }
    } } catch { /* */ }
    w = Math.min(azW, azH * ORAN); h = Math.min(azH, w / ORAN); w = Math.round(w); h = Math.round(h);
    x = Math.round((vw - w) / 2); y = ustY + BOSLUK;
    if (!cerceve) { cerceve = document.createElement('div'); cerceve.className = 'km-cerceve'; document.body.appendChild(cerceve); }
    Object.assign(cerceve.style, { display: 'block', left: x - BOSLUK + 'px', top: y - BOSLUK + 'px', width: w + 2 * BOSLUK + 'px', height: h + 2 * BOSLUK + 'px' });
  } else {
    if (cerceve) cerceve.style.display = 'none';
    x = g.sol; y = g.ust; w = vw - g.sol - g.sag; h = vh - g.ust - g.alt;
  }
  Object.assign(el.style, { left: x + 'px', top: y + 'px', width: w + 'px', height: h + 'px' });
  try { oyun()?.scale.refresh(); } catch { /* */ }
}
// iPhone görünümü dönüşte/ilk açılışta geç oturur: birkaç kez yeniden ölç
function yerlesTekrar() { yerles(); requestAnimationFrame(yerles); [60, 250, 700].forEach((t) => setTimeout(yerles, t)); }

/* ---------- dokunmatiğe dönen oyuncu: odak çerçevesi gizlenir ---------- */
function dokunmaIzle() {
  window.addEventListener('pointerdown', (e) => {
    if (gbAcik || e.pointerType === 'mouse' && e.button !== 0) return;
    if (e.target.closest?.('.km-kabuk')) return;
    kumandaIzi = false;
    const s = ustSahne(); s?.__odakG?.clear();
    document.querySelectorAll('.km-odak').forEach((b) => b.classList.remove('km-odak'));
  }, true);
}

/* ---------- başlat ---------- */
export function kumandaBaslat() {
  if (typeof window === 'undefined' || window.__kumanda) return;
  stil(); klavye(); dokunmaIzle();
  window.addEventListener('resize', yerlesTekrar); window.addEventListener('orientationchange', yerlesTekrar);
  window.visualViewport?.addEventListener('resize', yerlesTekrar);
  window.addEventListener('gamepadconnected', () => { kumandaIzi = true; });
  kabukUygula();
  requestAnimationFrame(dongu);
  window.mrGeri = geriTusu;
  window.__kumanda = { tut, klasikAcik, klasikDegistir, bas, ustSahne };   // test için
}
