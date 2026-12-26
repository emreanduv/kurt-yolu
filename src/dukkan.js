// Seyyar tüccar ve dükkânı: dövüşlerden kazanılan akçe burada işe yarar.
// Tüketilen erzak (dövüşte EŞYA menüsünden), kalıcı teçhizat (silah: vuruş gücü, zırh: alınan hasar, tılsım: Gök çubuğu).
// Teçhizat bölge bölge açılır; her bölgenin tüccarı bir öncekinden daha iyi mal getirir.
import { W, H, RENK, BASLIK, yazi, buton } from './theme.js';
import { D, kaydet } from './state.js';
import { SFX } from './ses.js';
import { ipucu } from './rehber.js';

const BOLGE_SIRA = ['Otag', 'Orman', 'Idil', 'Ural', 'Kizilkum', 'Ergenekon', 'Altay'];
export const SILAH = [
  { ad: 'Av Yayı', carpan: 1 },
  { ad: 'Çelik Kılıç', carpan: 1.2, fiyat: 60, bolge: 1 },
  { ad: 'Kartal Yayı', carpan: 1.4, fiyat: 140, bolge: 3 },
  { ad: 'Gök Demir Kılıcı', carpan: 1.6, fiyat: 260, bolge: 5 },
];
export const ZIRH = [
  { ad: 'Keçe Kaftan', azalt: 0 },
  { ad: 'Keçe Zırh', azalt: 1, fiyat: 40, bolge: 0 },
  { ad: 'Pullu Zırh', azalt: 2, fiyat: 120, bolge: 2 },
  { ad: 'Demir Zırh', azalt: 3, fiyat: 240, bolge: 4 },
];
export const ERZAK = [
  { kod: 'kimiz', ad: 'Kımız', aciklama: '+12 can', fiyat: 8 },
  { kod: 'kurut', ad: 'Kurut', aciklama: '+25 can', fiyat: 18, bolge: 1 },
  { kod: 'bal', ad: 'Bal Şerbeti', aciklama: 'canı doldurur', fiyat: 45, bolge: 3 },
];
export const TILSIM = { ad: 'Kam Tılsımı', aciklama: 'Gök %30 hızlı dolar', fiyat: 90, bolge: 2 };

export const silahCarpani = () => SILAH[D().silah || 0].carpan;
export const zirhAzalt = () => ZIRH[D().zirh || 0].azalt;
export const tilsimCarpani = () => (D().tilsim ? 1.3 : 1);
/* dövüş ödülü: düşmanın gücüyle orantılı; bağışlamak da öldürmek de akçe getirir (Undertale'deki gibi) */
export const akceOdulu = (y) => Math.round(y.can / 2 + y.hasar * 2 + (y.boss ? 25 : 0) + (y.final ? 60 : 0));

export function dukkanAc(scene, bolge) {
  if (scene.dukkan?.acik()) return;   // zaten açık: üst üste iki pencere kurulmasın
  const bi = Math.max(0, BOLGE_SIRA.indexOf(bolge));
  scene.kilit = true; scene.hedef = null;
  const k = scene.add.container(0, 0).setScrollFactor(0).setDepth(9500);
  // pencerenin dışına dokununca da kapanır; basış da dışarıda başlamış olmalı (pencereyi açan dokunuş sayılmasın)
  let alt = H, disarida = false;
  const disi = (p) => p.x < 14 || p.x > W - 14 || p.y < 70 || p.y > alt;
  const basti = (p) => { disarida = disi(p); };
  const birakti = (p) => { if (disarida && disi(p)) kapat(); disarida = false; };
  scene.input.on('pointerdown', basti); scene.input.on('pointerup', birakti);
  const kapat = () => { scene.input.off('pointerdown', basti); scene.input.off('pointerup', birakti); k.destroy(); scene.dukkan = null; scene.kilit = false; scene.yut?.(); scene.guncelleArayuz?.(); kaydet(); };
  scene.dukkan = { acik: () => k.active, kapat };
  const ciz = (mesaj = '') => {
    const odak = scene.__odak?.parentContainer === k ? scene.__odak.mal : null;   // kol ve klavye: alışverişten sonra odak aynı malda kalır
    k.removeAll(true);
    const d = D();
    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.6).fillRect(0, 0, W, H);
    k.add(g);
    k.add(yazi(scene, W / 2, 92, 'Seyyar Tüccar', 20, '#f6d37a', { fontFamily: BASLIK, fontStyle: 'bold' }).setOrigin(0.5, 0));
    k.add(yazi(scene, W / 2, 124, `Kesende ${d.akce || 0} akçe`, 15, '#f3e6c8').setOrigin(0.5, 0));
    let y = 168;
    const satir = (mal, metin, fiyat, al, pasif, not) => {
      const b = buton(scene, W / 2, y, W - 60, 40, `${metin}${fiyat != null ? `  ·  ${fiyat} akçe` : ''}`, al, { boyut: 13 });
      b.mal = mal; if (pasif) b.pasif(true); else if (mal === odak) scene.__odak = b;
      k.add(b);
      if (not) k.add(yazi(scene, W / 2, y + 22, not, 11, '#c9b98f').setOrigin(0.5, 0));
      y += not ? 58 : 48;
    };
    const ode = (fiyat, fn, metin) => () => {
      if ((d.akce || 0) < fiyat) { SFX.bagisFail?.(); return ciz('Akçen yetmiyor.'); }
      d.akce -= fiyat; fn(); SFX.iyiles?.(); kaydet(); ciz(metin);
    };
    for (const e of ERZAK.filter((e) => (e.bolge ?? 0) <= bi)) {
      satir(e.kod, `${e.ad} (${e.aciklama})  ×${d[e.kod] || 0}`, e.fiyat, ode(e.fiyat, () => { d[e.kod] = (d[e.kod] || 0) + 1; }, `${e.ad} aldın.`));
    }
    const s = SILAH[(d.silah || 0) + 1];
    if (s) satir('silah', s.bolge <= bi ? `${s.ad} (vuruş ×${s.carpan})` : `${s.ad} · ileride`, s.bolge <= bi ? s.fiyat : null, ode(s.fiyat, () => { d.silah = (d.silah || 0) + 1; }, `${s.ad} artık senin. Vuruşların daha güçlü.`), s.bolge > bi, `Şimdiki: ${SILAH[d.silah || 0].ad}`);
    const z = ZIRH[(d.zirh || 0) + 1];
    if (z) satir('zirh', z.bolge <= bi ? `${z.ad} (hasar −${z.azalt})` : `${z.ad} · ileride`, z.bolge <= bi ? z.fiyat : null, ode(z.fiyat, () => { d.zirh = (d.zirh || 0) + 1; }, `${z.ad} giydin. Aldığın hasar azaldı.`), z.bolge > bi, `Şimdiki: ${ZIRH[d.zirh || 0].ad}`);
    if (!d.tilsim) satir('tilsim', TILSIM.bolge <= bi ? `${TILSIM.ad} (${TILSIM.aciklama})` : `${TILSIM.ad} · ileride`, TILSIM.bolge <= bi ? TILSIM.fiyat : null, ode(TILSIM.fiyat, () => { d.tilsim = true; }, 'Tılsımı boynuna taktın.'), TILSIM.bolge > bi);
    if (mesaj) k.add(yazi(scene, W / 2, y - 14, mesaj, 13, '#f6d37a', { align: 'center', wordWrap: { width: W - 60 } }).setOrigin(0.5, 0));
    y += 36;   // mesaj satırı
    const kp = buton(scene, W / 2, y, 160, 44, '✕ Kapat', kapat, { boyut: 15 }); k.add(kp);
    if (odak && !scene.__odak?.active) scene.__odak = kp;   // o maldan alınacak kalmadı: yanlış malı aldırmasın
    alt = y + 22 + 16;
    g.fillStyle(0x1a110a, 0.97).fillRoundedRect(14, 70, W - 28, alt - 70, 12);
    g.lineStyle(2, RENK.altin).strokeRoundedRect(14, 70, W - 28, alt - 70, 12);
    // Phaser dokunma alanını kabın değil, nesnenin kendi kaydırma çarpanıyla hesaplar: çocuklara da 0 verilmezse harita
    // kaydıkça düğmeler göründükleri yerde olmaz ve pencere kapanmaz (Emre, 26 Aralık 2026)
    k.setScrollFactor(0, 0, true);
    scene.guncelleArayuz?.();
  };
  ciz();
  ipucu(scene, 'dukkan');
}
