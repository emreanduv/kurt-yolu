// Oyun durumu ve cihazda otomatik kayıt
const ANAHTAR = 'kurt-yolu-kayit-v1';

export const yeniDurum = () => ({
  bolge: 'Otag',          // Otag | Orman | BolumSonu
  konum: null,            // {x, y} haritadaki son konum
  can: 30,
  maxCan: 30,
  kimiz: 3,
  tore: 0,                // bağışlanan düşman sayısı
  kilic: 0,               // yenilen düşman sayısı
  yoldaslar: [],          // yaratık kimlikleri
  yigitler: [],           // Oğuz yiğitleri (1.1)
  yenilenler: [],         // haritadan kalkan düşmanlar
  bayrak: {},             // giris, sifaliOt, tepegoz, bolum1 ...
  borubuyudu: false,
  guc: 1,                 // Temür'ün vuruş gücü çarpanı (bölümlerle artar)
  akce: 0,                // dövüşlerden kazanılan para (seyyar tüccarda harcanır)
  kurut: 0, bal: 0,       // erzak (kımız yukarıda)
  silah: 0, zirh: 0, tilsim: false,   // teçhizat (dukkan.js)
  seviye: 1,              // SV: yalnız düşman yenerek (kılıç yolu) kazanılan tecrübeyle artar, bağışlamak tecrübe vermez
  tecrube: 0,
});

let durum = yeniDurum();

export const D = () => durum;

export function kaydet() {
  if (typeof window !== 'undefined' && window.__silindi) return;   // Verilerimi sil'den sonra sayfa yenilenene kadar süren oyun eski kaydı geri yazamaz
  try { localStorage.setItem(ANAHTAR, JSON.stringify(durum)); } catch (e) { /* kayıt yoksa sorun değil */ }
}

export function yukle() {
  try {
    const s = localStorage.getItem(ANAHTAR);
    if (s) { durum = { ...yeniDurum(), ...JSON.parse(s) }; return true; }
  } catch (e) { /* bozuk kayıt */ }
  return false;
}

export function kayitVar() {
  try { return !!localStorage.getItem(ANAHTAR); } catch (e) { return false; }
}

// Seviye eşikleri (toplam tecrübe) ve seviye başına kalıcı can artışı
export const SV_ESIK = [0, 10, 30, 70, 120, 200, 300, 500, 800, 1200, 1700, 2500];
export const SV_CAN = 4;
export const svGuc = () => 1 + 0.07 * ((durum.seviye || 1) - 1);
export function tecrubeEkle(n) {
  durum.tecrube = (durum.tecrube || 0) + n;
  let atladi = 0;
  while ((durum.seviye || 1) < SV_ESIK.length && durum.tecrube >= SV_ESIK[durum.seviye || 1]) {
    durum.seviye = (durum.seviye || 1) + 1; durum.maxCan += SV_CAN; durum.can += SV_CAN; atladi++;
  }
  return atladi;
}

// Dil: gösterilen yazının çevirisi (Türkçede aynısı). Kayda çevrilmiş ad yazılmaz, kayıtta kod kimliği durur
export const dil = (s) => (window.DIL ? window.DIL.t(s) : s);

export function sifirla() { durum = yeniDurum(); kaydet(); }
