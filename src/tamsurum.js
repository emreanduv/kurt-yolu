/* Kurt Yolu — Tam Sürüm (Mr. Anduv! kuralı G70, 17 Kasım 2026; 23 kuralı G146, 19 Aralık 2026)
   Oyun ücretsiz indirilir; 1. bölüm (Otağ + Kayın Ormanı, Tepegöz'e kadar) sonuna kadar oynanır.
   İdil Kıyısı ve sonrası uygulama içi tek seferlik "Tam Sürüm" ile açılır (1,99 $).
   Bozkır Sınavı (1923 dalga) baştan açıktır; 23 kuralı: ilk 23 dalga ücretsiz. 23'ü geçmiş eski
   oyuncu, ulaştığı dalganın üstündeki ilk 23 katında durur (sinir = 23 * max(1, ceil(h / 23))),
   sınır bir kez hesaplanıp kayda yazılır, sonra büyümez.
   - Kilit ekranı oyunun ortasında değil, 1. bölüm sonunda "Devam" deyince çıkar.
   - Her zaman bulunabilir: ana menüde ★ Tam Sürüm, Ayarlar'da satın al ve "Satın alımı geri yükle" (Apple 2.1(b) dersi, Malazgirt).
   - 1.6.0'dan önce 1. bölümü geçmiş oyuncular (ücretsiz ya da kısa süre ücretli indirenler) kilitle karşılaşmaz: hediye.
   - Telefon dışında (web önizleme) kilit yok: satış yalnız mağaza uygulamasında. */
import { NativePurchases } from '@capgo/native-purchases';
import { platform } from './rehber.js';

export const URUN = 'com.anduv.kurtyolu.tamsurum';
const ANAHTAR = 'kurt-yolu-tam';           // hak kaydı (kişisel veri değil; "Verilerimi sil" de korur)
const KILITLI = ['Idil', 'Ural', 'Kizilkum', 'Ergenekon', 'Altay', 'Final'];
const ADIM = 23;   // 23 kuralı

const oku = () => { try { return JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch { return {}; } };
const yaz = (v) => { try { localStorage.setItem(ANAHTAR, JSON.stringify(v)); } catch { /* */ } };
const satisVar = () => ['ios', 'android'].includes(platform()) || (typeof window !== 'undefined' && !!window.__TAM_TEST); // __TAM_TEST: yalnız otomatik deneme

// İlk açılışta bir kez: 1. bölümü çoktan geçmiş eski oyuncuya hediye
(function gocEt() {
  const t = oku();
  if (t.goc) return;
  t.goc = 1;
  try {
    const k = JSON.parse(localStorage.getItem('kurt-yolu-kayit-v1') || 'null');
    const s = JSON.parse(localStorage.getItem('kurt-yolu-sinav') || 'null');
    const ileride = k && (k.bayrak?.bolum1 || KILITLI.includes(k.bolge) || (k.bolge === 'BolumSonu' && k.bayrak?.bolum1));
    if (ileride || (s && (s.en || s.acik))) { t.tam = true; t.neden = 'eski-oyuncu'; }
  } catch { /* */ }
  yaz(t);
}());

export const tamMi = () => !satisVar() || !!oku().tam;
export const kilitliMi = (sahne) => !tamMi() && KILITLI.includes(sahne);
// 23 kuralı: Bozkır Sınavı'nın ücretsiz dalga sınırı (h = ulaşılan en yüksek dalga)
export function sinavSiniri() {
  const t = oku();
  if (!t.sinir23) {
    let h = 1;
    try { h = (JSON.parse(localStorage.getItem('kurt-yolu-sinav') || 'null')?.en || 0) + 1; } catch { /* */ }
    t.sinir23 = ADIM * Math.max(1, Math.ceil(h / ADIM));
    yaz(t);
  }
  return t.sinir23;
}
// Web (başka bilgisayar, Emre 19 Aralık 2026): 23 kuralı web'de de geçerli (satın alma yok; kilit ekranı mağaza ve MrAnduvOS
// bağlantılı, public/web-kilit.js). Destan bölümleri 23'ten az olduğu için web'de açık; Bozkır Sınavı 23. dalgada durur.
export const webKilit = () => typeof window !== 'undefined' && !!(window.WebKilit && window.WebKilit.var());
export const sinavKilitli = (dalga) => (!tamMi() || (webKilit() && !oku().tam)) && dalga > sinavSiniri();
export const tamAlinabilir = () => satisVar() && !oku().tam;

export function tamAc(neden = 'satin') { const t = oku(); t.tam = true; t.neden = t.neden || neden; yaz(t); }

export async function fiyat() {
  if (!satisVar()) return '';
  try {
    const r = await NativePurchases.getProducts({ productIdentifiers: [URUN], productType: 'inapp' });
    return r?.products?.[0]?.priceString || '';
  } catch { return ''; }
}

// Satın al: başarılıysa true
export async function satinAl() {
  if (!satisVar()) return false;
  try {
    const r = await NativePurchases.purchaseProduct({ productIdentifier: URUN, productType: 'inapp', quantity: 1 });
    if (r && r.transactionId) { tamAc('satin'); return true; }
  } catch { /* vazgeçildi ya da hata */ }
  return false;
}

// Geri yükle: mağazada alınmışsa true
export async function geriYukle() {
  if (!satisVar()) return false;
  try {
    try { await NativePurchases.restorePurchases(); } catch { /* */ }
    const r = await NativePurchases.getPurchases({ productType: 'inapp' });
    const var_ = (r?.purchases || []).some((p) => p.productIdentifier === URUN
      && (p.purchaseState === undefined || p.purchaseState === 'PURCHASED' || p.purchaseState === '1' || p.purchaseState === 1));
    if (var_) { tamAc('geri-yukle'); return true; }
  } catch { /* */ }
  return false;
}

// Açılışta sessizce: başka cihazda/yeniden kurulumda alınmışsa aç
export function sessizKontrol() { if (tamAlinabilir()) setTimeout(() => { geriYukle(); }, 2500); }

if (typeof window !== 'undefined') window.__tam = { tamMi, kilitliMi, sinavSiniri, sinavKilitli, tamAc, oku, sifirla: () => yaz({ goc: 1 }) };
