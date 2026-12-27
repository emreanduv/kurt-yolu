// Kurt Yolu — ortak renkler, yazı tipleri ve arayüz yardımcıları
import { SFX } from './ses.js';

// Uzun ekranlı telefonlarda siyah bant kalmasın diye yükseklik ekrana göre 640–800 arasında seçilir
// Klasik kumanda (Gameboy modu) açıksa ekran kumandanın üstüne sığsın diye en kısa boy (640) seçilir: oyun daha geniş görünür
const gbKayit = (() => { try { return !!JSON.parse(localStorage.getItem('kurt-yolu-kumanda') || '{}').gb; } catch { return false; } })();
const gbAcik = () => gbKayit;
// Klasik kumandada genişlik, kumandanın üstünde kalan kutuyu tam dolduracak kadar açılır (360–480; haritalar 480–520 geniş):
// oyun çerçeveye boşluksuz oturur. Ölçüler kumanda.js yerles() ile aynı (KABUK 222, KENAR 6, BOSLUK 7).
function gbGenislik() {
  // kumanda.js telefonun gerçek ölçüsünü (çentik/saat dahil) ilk açılışta ölçüp saklar; sonraki açılışlar onu kullanır
  try { const k = +localStorage.getItem('kurt-yolu-gbW'); if (k >= 360 && k <= 480) return k; } catch { /* */ }
  try {
    const p = document.createElement('div');
    p.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom) 0';
    document.documentElement.appendChild(p);
    const c = getComputedStyle(p), ust = parseFloat(c.paddingTop) || 0, alt = parseFloat(c.paddingBottom) || 0; p.remove();
    const azW = window.innerWidth - 2 * 6 - 2 * 7, azH = window.innerHeight - (222 + alt) - Math.max(7, ust + 6) - 2 * 7 - 8;
    return Math.round(Math.min(480, Math.max(360, 640 * azW / Math.max(1, azH))));
  } catch { return 360; }
}
// Yan tutulan telefonda 640 satır ekranın 360–390 noktasına sığar: her şey 0,6 katına iner, 11'lik yazı 6–7 nokta kalırdı.
// Orada tuval 480 genişliğinde kurulur (boş duran yanlara doğru açılır) ve yazı() boyları ekranda okunacak tabanın altına inmez.
function yanOlcek() {
  if (typeof window === 'undefined' || window.innerWidth <= window.innerHeight || window.innerHeight >= 560) return 0;
  let bosluk = 0;
  try {
    const p = document.createElement('div');
    p.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) 0 env(safe-area-inset-bottom) 0';
    document.documentElement.appendChild(p);
    const c = getComputedStyle(p); bosluk = (parseFloat(c.paddingTop) || 0) + (parseFloat(c.paddingBottom) || 0); p.remove();
    if (!bosluk && window.Capacitor?.getPlatform?.() === 'ios') bosluk = 21;   // iPhone açılışta güvenli alanı 0 bildirebilir
  } catch { /* */ }
  if (gbAcik()) bosluk = Math.max(12, bosluk + 6) + 14;   // klasik kumandanın çerçevesi (kumanda.js yerles)
  return (window.innerHeight - bosluk) / 640;
}

export let H, W, OFS, YAN;   // OFS: sabit 640 yüksekliğe göre dizilmiş ekranları dikeyde ortalamak için kaydırma. YAN: yan tutulan telefon
let olcek = 0;
function olc() {
  olcek = yanOlcek(); YAN = olcek > 0;
  const oran = typeof window !== 'undefined' ? window.innerHeight / Math.max(1, window.innerWidth) : 16 / 9;
  H = gbAcik() || YAN ? 640 : Math.round(Math.min(800, Math.max(640, 360 * oran)));
  W = YAN ? 480 : gbAcik() ? gbGenislik() : 360;
  OFS = Math.round((H - 640) / 2);
}
olc();
// Telefon çevrilince ölçüler yeni sahne kurulmadan önce yenilenir (main.js). Dönüş: değişti mi
export const donduMu = () => (yanOlcek() > 0) !== YAN;
export function olcuYenile() { if (!donduMu()) return false; olc(); return true; }
// Yan ekranda en küçük yazı: ekranda 11, cümlede 12 nokta. Dik ekranda ve bilgisayarda boy olduğu gibi kalır
export const punto = (boyut, cumle) => (YAN ? Math.max(boyut, Math.ceil((cumle ? 12 : 11) / olcek * 10) / 10) : boyut);
export const yanda = (dik, yan) => (YAN ? yan : dik);

export const RENK = {
  gece: 0x120d08,
  toprak: 0x3b2614,
  koyuToprak: 0x24170c,
  altin: 0xe0a83a,
  acikAltin: 0xf6d37a,
  gok: 0x6fa8c9,
  kirmizi: 0xb83a2b,
  yesil: 0x5f8f3a,
  krem: 0xf3e6c8,
  beyaz: 0xffffff,
};

export const YAZI = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';
export const BASLIK = 'Georgia, "Times New Roman", serif';

// Okunurluk (G154): yazı çoğu zaman doğrudan sahnenin (çadır, kar, su, ay) üstüne düşer. Harfin çevresine boyuyla orantılı koyu kontur konur;
// böylece açık renk yazı her zeminde okunur. Koyu panelin üstünde kontur zeminle birleşir, görünmez. Kendi zemini olan düğme konturu kapatır.
export const KONTUR = '#120d08';
const konturKalinlik = (boyut) => Math.max(4, Math.min(10, Math.round(boyut * 0.4)));

export function yazi(scene, x, y, metin, boyut = 16, renk = '#f3e6c8', ekstra = {}) {
  boyut = punto(boyut, ekstra.wordWrap);
  const kalin = ekstra.strokeThickness ?? konturKalinlik(boyut);
  return scene.add.text(x, y, metin, {
    fontFamily: YAZI,
    fontSize: boyut + 'px',
    color: renk,
    stroke: KONTUR,
    strokeThickness: kalin,
    ...ekstra,
    lineSpacing: (ekstra.lineSpacing ?? 0) - kalin,   // Phaser konturu satır yüksekliğine katar; satır aralığı eskisi gibi kalsın
  });
}

// Yazı ayrılan yere sığmıyorsa (çoğu zaman İngilizcesi) taşıp çerçeveye ya da komşu yazıya binmesin: o kadar küçülür
export function sigdir(t, enFazla) {
  t.setScale(1);
  if (t.width > enFazla) t.setScale(enFazla / t.width);
  return t;
}

// Oyun tarzı buton: altın çerçeveli koyu panel
export function buton(scene, x, y, w, h, metin, onClick, opts = {}) {
  const c = scene.add.container(x, y);
  const g = scene.add.graphics();
  const ciz = (basili) => {
    g.clear();
    g.fillStyle(opts.dolgu ?? (basili ? 0x5a3a1c : RENK.toprak), 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    g.lineStyle(2, opts.cerceve ?? RENK.altin, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
  };
  ciz(false);
  const t = yazi(scene, 0, 0, metin, opts.boyut ?? 16, opts.renk ?? '#f6d37a', { fontStyle: 'bold', align: 'center', strokeThickness: 0 }).setOrigin(0.5);
  const yaz = t.setText, pay = yanda(12, 8);
  // yan ekranda sığmayan etiket küçülmeden önce ince yazılır (en uzun birkaç satır; boy 11 noktanın altına inmesin)
  const otur = () => { if (YAN) { t.setFontStyle('bold'); if (t.width > w - pay) t.setFontStyle('normal'); } return sigdir(t, w - pay); };
  t.setText = (m) => { yaz.call(t, m); return otur(); };
  otur();
  c.add([g, t]);
  c.setSize(w, h);
  c.setInteractive({ useHandCursor: true });
  // Yalnızca butonun üstünde başlayan dokunuş sayılır (sürükleyip bırakınca yanlışlıkla basılmasın)
  let basildi = false;
  c.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); basildi = true; ciz(true); });
  c.on('pointerout', () => { basildi = false; ciz(false); });
  c.on('pointerup', (p, lx, ly, ev) => { ev?.stopPropagation?.(); ciz(false); if (!basildi) return; basildi = false; if (!opts.sessiz) SFX.tikla(); onClick && onClick(); });
  c.etiket = t;
  (scene.__butonlar ||= []).push(c);   // klasik kumanda ve gerçek kumanda bu düğmeler arasında gezinir (kumanda.js)
  c.pasif = (v) => { c.setAlpha(v ? 0.7 : 1); v ? c.disableInteractive() : c.setInteractive({ useHandCursor: true }); };
  return c;
}

export function imza(scene, y = H - 18) {
  return yazi(scene, W / 2, y, 'Bir Mr. Anduv! yapımıdır.', 12, '#e0a83a', { fontStyle: 'italic' }).setOrigin(0.5);
}
