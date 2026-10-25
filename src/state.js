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
});

let durum = yeniDurum();

export const D = () => durum;

export function kaydet() {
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

export function sifirla() { durum = yeniDurum(); kaydet(); }
