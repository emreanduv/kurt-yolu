// Bozkır Sınavı: finalden sonra açılan kaçınma modu. 1923 dalga, 25'te bir menzil (kayıt noktası),
// 100'de bir Dede Korkut sözü ve kımız, 1923. dalgada Ak Börü sonu. Ana hikâyeye dokunmaz.
import Phaser from 'phaser';
import { W, OFS, BASLIK, YAN, yazi, buton, punto, yanda } from '../theme.js';
import { D, dil, kaydet, yukle, kayitVar } from '../state.js';
import { YARATIKLAR } from '../data/yaratiklar.js';
import { arkaPlan } from '../arka.js';
import { SFX, muzik } from '../ses.js';
import { ipucu, mola, paylas, puanSor, tamSurumEkrani } from '../rehber.js';
import { sinavKilitli, sinavSiniri } from '../tamsurum.js';
import { Savas } from './Savas.js';

export const SON_DALGA = 1923;
const MENZIL = 25;
const ANAHTAR = 'kurt-yolu-sinav';

export function sinavDurum() {
  try { return { acik: false, menzil: 0, en: 0, bitti: false, kimiz: 0, ...JSON.parse(localStorage.getItem(ANAHTAR) || '{}') }; } catch { return { acik: false, menzil: 0, en: 0, bitti: false, kimiz: 0 }; }
}
export function sinavKaydet(s) { if (window.__silindi) return; try { localStorage.setItem(ANAHTAR, JSON.stringify(s)); } catch { /* depolama yok */ } }
// 38 kuralı (19 Aralık 2026): Bozkır Sınavı baştan açık, ilk 38 dalga herkese ücretsiz
export function sinavAcikMi() { return true; }
const destanBitti = () => { try { return sinavDurum().acik || !!JSON.parse(localStorage.getItem('kurt-yolu-kayit-v1') || '{}')?.bayrak?.final; } catch { return false; } };
export function sinavAc() { const s = sinavDurum(); if (!s.acik) { s.acik = true; sinavKaydet(s); } }

const SINAV_TEMA = ['Orman', 'Idil', 'Ural', 'Kizilkum', 'Ergenekon', 'Altay'];
const BOLGELER = [
  { ad: 'Kayın Ormanı', boss: 'tepegoz', renk: [0x1e3318, 0x0e1a0c] },
  { ad: 'İdil Kıyısı', boss: 'evren', renk: [0x2f5f6e, 0x0e2229] },
  { ad: 'Ural Dağları', boss: 'bahadir', renk: [0x5d7a94, 0x1c2a3a] },
  { ad: 'Kızılkum', boss: 'saruca', renk: [0xb87a3a, 0x3a2410] },
  { ad: 'Ergenekon', boss: 'bekci', renk: [0x2a2420, 0x0a0806] },
  { ad: 'Altay Dağları', boss: 'karacor', renk: [0x2c2440, 0x0d0b14] },
];
// Saldırılar bölge sırasıyla açılır
const DESENLER = ['oklar', 'yapraklar', 'kanat', 'kokler', 'su', 'zehir', 'kar', 'kaya', 'kum', 'alev', 'yarasa', 'kivilcim', 'golge', 'zincir', 'goz'];
const BOLGE_DESEN = [['oklar', 'yapraklar', 'kanat', 'kokler'], ['su', 'zehir', 'oklar'], ['kar', 'kaya', 'kanat'], ['kum', 'alev', 'zehir'], ['yarasa', 'kivilcim', 'kaya'], ['golge', 'zincir', 'goz', 'alev']];

// Dede Korkut'un sözlerinden (yüzde bir dalgada biri söylenir)
const SOZLER = [
  'Kul öğünmekle bey olmaz.',
  'Kara eşeğe gem vursan katır olmaz.',
  'Ölen adam dirilmez, çıkan can geri gelmez.',
  'Oğul babanın sırrıdır, iki gözünün biridir.',
  'Ağlarsa anası ağlar, kalanlar yalan ağlar.',
  'Aç ne yemez, tok ne demez.',
  'Kalın ağaç kesilse bile kertiği kalır.',
  'Yoldaşına sırt dönen yolda yalnız kalır.',
  'Yiğitliği kim bilir, erliği kim tanır? Meydanda belli olur.',
  'Dayanmayan kişi yolda kalır.',
  'Konağını bilen yorulmaz.',
  'Bilgisiz yiğit kılıçsız kalkana benzer.',
  'Kısrağın hızını yokuşta sına.',
  'Su taşkın olsa da denize varmadan durmaz.',
  'Ağaç yaprağıyla, yiğit yoldaşıyla güzel.',
  'Sabreden yolcu menzile varır.',
  'Kurt kırk yıl yürür, yolunu şaşırmaz.',
  'Bozkırın sınavı uzun, ödülü büyüktür.',
  'Yol bitti sanma, yolun sonu yeni bir yoldur.',
];

export class Sinav extends Savas {
  constructor() { super('Sinav'); }

  init() {
    this.s = sinavDurum();
    this.dalga = Math.min(SON_DALGA, this.s.menzil + 1);
    this.can = 3;
    this.durum = 'ara';
    this.mermiler = [];
    this.uretenler = [];
    this.kalkan = false;
    this.genis = false;
  }

  create() {
    this.cameras.main.setScroll(0, -OFS);
    this.bg = this.add.graphics();
    this.bolgeNo = -1;

    yazi(this, W / 2, 16, 'Bozkır Sınavı', 22, '#f6d37a', { fontFamily: BASLIK, fontStyle: 'bold' }).setOrigin(0.5, 0);
    this.dalgaYazi = yazi(this, W / 2, 48, '', 16, '#f3e6c8', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    this.ilerleme = this.bar((W - 280) / 2 - yanda(40, 80), 76, '', 0xe0a83a, 280);
    this.bolgeYazi = yazi(this, 16, 96, '', 13, '#efe2bd').setDepth(5);   // bekçi büyüyünce yazının önüne geçmesin
    this.canYazi = yazi(this, W - 16, 96, '', 15, '#ff6a4a', { fontStyle: 'bold' }).setOrigin(1, 0);
    this.boss = this.add.image(W / 2, 200, 'kalp').setOrigin(0.5, 1).setVisible(false);
    this.tweens.add({ targets: this.boss, y: 194, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // Kaçış kutusu (büyük, ortada)
    const kx = (W - 300) / 2, ky = 212, kw = 300, kh = 240;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.85).fillRect(kx, ky, kw, kh);
    g.lineStyle(3, 0xffffff).strokeRect(kx, ky, kw, kh);
    this.kacKatmani = this.add.container(0, 0).setDepth(50);
    this.maske = this.make.graphics({ add: false });
    this.maske.fillStyle(0xffffff).fillRect(kx - 2, ky - 2, kw + 4, kh + 4);
    this.kacKatmani.setMask(this.maske.createGeometryMask());
    this.alan = new Phaser.Geom.Rectangle(kx + 8, ky + 8, kw - 16, kh - 16);
    this.kalp = this.add.image(W / 2, ky + kh / 2, 'kalp').setDepth(51);
    this.hedefKalp = { x: this.kalp.x, y: this.kalp.y };
    this.dokunulmaz = 0;

    this.mesajYazi = yazi(this, W / 2, yanda(472, 458), '', 15, '#f3e6c8', { align: 'center', wordWrap: { width: W - yanda(40, 24) }, lineSpacing: yanda(4, 0) }).setOrigin(0.5, 0);
    this.dugmeler = this.add.container(0, 0).setDepth(80);

    this.surukle = (p) => { if (p.isDown) this.hedefKalp = { x: p.worldX, y: p.worldY - 30 }; };
    this.input.on('pointermove', this.surukle);
    this.input.on('pointerdown', this.surukle);

    const molaYazi = yazi(this, W - 12, 12, '❚❚', 16, '#e0a83a', { fontStyle: 'bold', strokeThickness: 7, padding: { bottom: 4 } }).setOrigin(1, 0).setDepth(90)
      .setInteractive({ useHandCursor: true });
    molaYazi.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); mola(this, () => this.git('Menu')); });

    muzik('savas');
    this.cameras.main.fadeIn(300);
    this.guncelle();
    const ilk = this.s.menzil === 0 && this.s.en === 0;
    this.mesajKoy(ilk
      ? (destanBitti() ? 'Dede Korkut: "Destanın bitti ama yol bitmez. Bozkırın 1923 dalgasını geç, Bozbörü Ak Börü olsun."'
        : 'Dede Korkut: "Bozkırın 1923 dalgası var. Hepsini geçen Bozbörü Ak Börü olur."')
      : `Menzil ${this.s.menzil / MENZIL}'den devam. Kaldığın yer: ${this.dalga}. dalga.`);
    if (!ipucu(this, 'sinav', () => this.time.delayedCall(400, () => this.dalgaHazir()))) this.time.delayedCall(ilk ? 2600 : 1400, () => this.dalgaHazir());
  }

  // ---- Görünüm ----
  // son menzil hep Altay: 1923. dalgada Karaçor'un gölgesi beklesin
  bolge(n = this.dalga) { return n > SON_DALGA - MENZIL + 2 ? 5 : Math.floor((n - 1) / MENZIL) % BOLGELER.length; }

  arkaPlanCiz(i) {
    if (i === this.bolgeNo) return;
    this.bolgeNo = i;
    // bölge manzarası (vektör, A7): önce eski görüntü kalkar, sonra doku değişir
    this.bgImg?.destroy();
    this.bgImg = arkaPlan(this, 'sinav' + i, { tema: SINAV_TEMA[i], ufuk: 190, zemin: 204, tepe: 4, ustKarart: 120, altKarart: 210, tohum: 40 + i,
      ay: [W * 0.82, 150, 12], gunes: [W * 0.2, 176, 20] });
  }

  guncelle() {
    const i = this.bolge(), menzilNo = Math.ceil(this.dalga / MENZIL), bekci = this.dalga % MENZIL === 0;
    this.arkaPlanCiz(i);
    this.dalgaYazi.setText(`${this.dalga}. dalga / ${SON_DALGA}` + (bekci ? '  ·  Menzil bekçisi' : ''));
    this.barAyarla(this.ilerleme, (this.dalga - 1) / SON_DALGA);
    this.bolgeYazi.setText(`Menzil ${menzilNo} · ${BOLGELER[i].ad}`);
    this.canYazi.setText('❤'.repeat(Math.max(0, this.can)) + '♡'.repeat(3 - Math.max(0, this.can)));
    const b = YARATIKLAR[BOLGELER[i].boss];
    if (b) {
      this.boss.setTexture('b_' + b.doku).setVisible(true).setAlpha(bekci ? 1 : 0.45);
      this.boss.setScale(Math.min(1, (bekci ? 110 : 80) / this.boss.height));
    }
  }

  // ---- Dalga ----
  zorluk(n) {
    const acik = DESENLER.slice(0, Math.min(DESENLER.length, 4 + Math.floor(n / 20)));
    const bolgeninki = BOLGE_DESEN[this.bolge(n)].filter((d) => acik.includes(d));
    const havuz = [...new Set([...bolgeninki, ...bolgeninki, ...acik])];
    const bekci = n % MENZIL === 0;
    const adet = (n < 150 ? 1 : n < 600 ? 2 : n < 1300 ? 3 : 4) + (bekci ? 1 : 0);
    return {
      havuz, adet,
      hiz: 1 + Math.min(1.1, n / 1700),
      aralik: Math.max(0.55, 1 - n / 2600),
      sure: Math.round((4800 + Math.min(3200, n * 2)) * (bekci ? 1.5 : 1)),
      bekci,
    };
  }

  dalgaHazir() {
    if (this.durum === 'son') return;
    // 38 kuralı: kilit dalganın ortasında değil, dalga başlamadan çıkar
    if (sinavKilitli(this.dalga)) {
      this.mesajKoy(`${sinavSiniri()}. dalga tamam!`);
      return tamSurumEkrani({ sinav: sinavSiniri(), sonra: () => this.dalgaHazir(), kapat: () => this.git('Menu') });
    }
    this.guncelle();
    const z = this.zorluk(this.dalga);
    this.mesajKoy(z.bekci ? `${BOLGELER[this.bolge()].ad} bekçisi geliyor!` : `${this.dalga}. dalga`);
    if (z.bekci) { muzik('boss'); window.His.kamera(this, 250, 0.01); }
    this.time.delayedCall(z.bekci ? 1100 : 700, () => this.dalgaBasla(z));
  }

  dalgaBasla(z) {
    this.durum = 'kac';
    this.mesajKoy('Bozbörü\'yü sürükle, saldırılardan kaç!');
    const secilen = Phaser.Utils.Array.Shuffle(z.havuz.slice()).filter((d, i, a) => a.indexOf(d) === i).slice(0, z.adet);
    this.hiz = z.hiz;
    this.uretenler = secilen.map((d) => this.time.addEvent({ delay: this.aralik(d) * z.aralik * (secilen.length > 1 ? 1.25 : 1), loop: true, callback: () => this.uret(d) }));
    this.bitis = this.time.delayedCall(z.sure, () => this.dalgaBitti(true));
  }

  temizle() {
    this.uretenler.forEach((u) => u.remove());
    this.uretenler = [];
    this.bitis?.remove();
    this.mermiler.forEach((m) => m.img?.destroy());
    this.mermiler = [];
    this.kacKatmani.removeAll(true);
  }

  update(t, dt) {
    if (this.durum !== 'kac') {   // dalga arasında da Bozbörü gezinebilsin
      if (this.kalp) {
        const s = Math.min(1, dt / 1000 * 14);
        this.kalp.x += (Phaser.Math.Clamp(this.hedefKalp.x, this.alan.x, this.alan.right) - this.kalp.x) * s;
        this.kalp.y += (Phaser.Math.Clamp(this.hedefKalp.y, this.alan.y, this.alan.bottom) - this.kalp.y) * s;
        this.kalp.setAlpha(1);
      }
      return;
    }
    for (const m of this.mermiler) {
      if (m.hz) continue;
      m.hz = true; m.vx *= this.hiz; m.vy *= this.hiz;
      if (m.takip) m.takip *= this.hiz;
    }
    super.update(t, dt);
  }

  isabet() {
    if (this.durum !== 'kac') return;
    this.dokunulmaz = 900;
    SFX.hasarAl();
    this.can--;
    window.His.kamera(this, 120, 0.012);
    this.guncelle();
    if (this.can <= 0) this.dalgaBitti(false);
  }

  dalgaBitti(gecti) {
    if (this.durum !== 'kac') return;
    this.durum = 'ara';
    this.temizle();
    const s = this.s, n = this.dalga;
    if (!gecti) return this.dustu();
    s.en = Math.max(s.en, n);
    if (n >= SON_DALGA) { sinavKaydet(s); return this.akBoru(); }
    let bekle = 500;
    if (n % MENZIL === 0) {
      s.menzil = n;
      this.can = 3;
      SFX.gorevBitti();
      muzik('savas');
      let metin = `Menzil ${n / MENZIL} tamam! Kayıt alındı, canın tazelendi.`;
      if (n % 100 === 0) {
        metin += `\n\nDede Korkut: "${SOZLER[(n / 100 - 1) % SOZLER.length]}"`;
        if (s.kimiz < n / 100 && kayitVar()) {
          s.kimiz = n / 100;
          if (yukle()) { D().kimiz = (D().kimiz || 0) + 1; kaydet(); metin += '\n+1 kımız destanına eklendi.'; }
        }
        SFX.kopuzEzgi();
        bekle = 3600;
      } else bekle = 1800;
      this.mesajKoy(metin);
      if (n === 100) this.time.delayedCall(bekle, () => puanSor('sinav', this));
    }
    sinavKaydet(s);
    this.dalga = n + 1;
    this.time.delayedCall(bekle, () => this.dalgaHazir());
  }

  dustu() {
    SFX.yenilgi();
    sinavKaydet(this.s);
    const geri = this.s.menzil + 1;
    this.mesajKoy(`Bozbörü yere düştü: ${this.dalga}. dalga.\nEn iyi: ${this.s.en}. Menzilden devam: ${geri}. dalga.`, yanda(535, 580));
    const y = yanda(614, 602), g = yanda(120, 150);   // yan ekranda üç düğme tek sırada: sözün altına yer kalır
    this.dugme(W / 2, yanda(560, y), yanda(220, g), yanda(46, 40), 'Yeniden dene', () => { this.dugmeler.removeAll(true); this.dalga = geri; this.can = 3; this.dalgaHazir(); });
    this.dugme(W / 2 - yanda(64, 156), y, g, 38, 'Ana Menü', () => this.git('Menu'));
    this.dugme(W / 2 + yanda(64, 156), y, g, 38, '📣 Paylaş', () => paylas(`Kurt Yolu'nun Bozkır Sınavı'nda ${this.s.en}. dalgaya ulaştım! Sen kaçıncı dalgada düşeceksin?`));
  }

  akBoru() {
    this.durum = 'son';
    this.s.bitti = true; this.s.menzil = 0; sinavKaydet(this.s);
    muzik('final'); SFX.kurt();
    this.kalp.setTint(0xf4f8ff);
    this.boss.setTexture('b_kurt').setTint(0xf4f8ff).setAlpha(1).setFlipX(true);
    this.boss.setScale(Math.min(1, 120 / this.boss.height));
    this.bolgeYazi.setText('Ak Börü');
    this.cameras.main.flash(900, 240, 248, 255);
    this.barAyarla(this.ilerleme, 1);
    this.dalgaYazi.setText(`${SON_DALGA} / ${SON_DALGA}`);
    this.mesajKoy('Bozkırın 1923 dalgasını geçtin.\nDede Korkut: "Bozbörü artık Ak Börü\'dür. Yolunu şaşırmayan kurt, yolu da gösterir."', yanda(556, 580));
    this.time.delayedCall(1800, () => {
      this.dugme(W / 2 + yanda(0, 106), yanda(580, 602), 200, yanda(44, 40), '📣 Paylaş', () => paylas(`Kurt Yolu'nun Bozkır Sınavı'nda 1923 dalganın hepsini geçtim. Bozbörü artık Ak Börü!`));
      this.dugme(W / 2 - yanda(0, 106), yanda(630, 602), 200, 38, 'Ana Menü', () => this.git('Menu'));
      this.time.delayedCall(900, () => puanSor('akboru', this));
    });
  }

  // Alttaki düğmelere binen uzun söz (çoğu zaman İngilizcesi) sığana kadar küçülür
  mesajKoy(metin, alt = 999) {
    let b = punto(15, true);
    if (YAN) metin = dil(metin).replace(/\n\n/g, '\n');   // yan ekranda boş satıra yer yok
    this.mesajYazi.setFontSize(b).setText(metin);
    while (b > punto(12, true) && this.mesajYazi.y + this.mesajYazi.height > alt) this.mesajYazi.setFontSize(--b);
  }

  dugme(x, y, w, h, metin, fn) { this.dugmeler.add(buton(this, x, y, w, h, metin, fn, { boyut: 15 })); }

  git(s) {
    this.temizle();
    this.durum = 'son';
    this.cameras.main.fadeOut(400);
    this.time.delayedCall(420, () => this.scene.start(s));
  }
}
