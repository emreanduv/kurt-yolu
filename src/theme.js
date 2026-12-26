// Kurt Yolu — ortak renkler, yazı tipleri ve arayüz yardımcıları
import { SFX } from './ses.js';

// Uzun ekranlı telefonlarda siyah bant kalmasın diye yükseklik ekrana göre 640–800 arasında seçilir
const oran = typeof window !== 'undefined' ? window.innerHeight / Math.max(1, window.innerWidth) : 16 / 9;
// Klasik kumanda (Gameboy modu) açıksa ekran kumandanın üstüne sığsın diye en kısa boy (640) seçilir: oyun daha geniş görünür
const gbAcik = (() => { try { return !!JSON.parse(localStorage.getItem('kurt-yolu-kumanda') || '{}').gb; } catch { return false; } })();
export const H = gbAcik ? 640 : Math.round(Math.min(800, Math.max(640, 360 * oran)));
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
export const W = gbAcik ? gbGenislik() : 360;
// Sabit 640 yüksekliğe göre dizilmiş ekranları dikeyde ortalamak için kaydırma
export const OFS = Math.round((H - 640) / 2);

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
const konturKalinlik = (boyut) => Math.max(4, Math.min(10, Math.round(boyut * 0.34)));

export function yazi(scene, x, y, metin, boyut = 16, renk = '#f3e6c8', ekstra = {}) {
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
  const yaz = t.setText;
  t.setText = (m) => { yaz.call(t, m); return sigdir(t, w - 12); };
  sigdir(t, w - 12);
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
