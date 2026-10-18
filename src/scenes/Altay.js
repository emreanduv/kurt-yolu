import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { D, kaydet } from '../state.js';
import { ALTAY_GIRIS, PINAR, ZIRVE } from '../data/diyaloglar.js';
import { YARATIKLAR } from '../data/yaratiklar.js';
import { yazi } from '../theme.js';

const GW = 520, GH = 1500;
const UCURUM = 1020;

const DUSMANLAR = [
  ['altay_golge1', 'golge', 250, 1300],
  ['altay_muhafiz', 'muhafiz', 300, 880],
  ['altay_yelbegen', 'yelbegen', 140, 640],
  ['altay_golge2', 'golge', 330, 470],
];

export class Altay extends HaritaTemel {
  constructor() { super('Altay'); this.bolgeAdi = 'Altay Dağları'; }

  create() {
    this.zemin();
    this.kur({ genislik: GW, yukseklik: GH, baslangic: { x: 260, y: 1450 } });

    this.atlama(220, UCURUM + 50, 220, UCURUM - 64);
    this.atlama(320, UCURUM - 50, 320, UCURUM + 64, '⤵');

    DUSMANLAR.forEach(([id, tur, x, y]) => {
      if (D().yenilenler.includes(id)) return;
      const img = this.add.image(x, y, tur).setOrigin(0.5, 1).setDepth(y);
      this.tweens.add({ targets: img, y: y - 5, alpha: tur === 'golge' ? 0.7 : 1, duration: 800 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tetik(x - 40, y - 60, 80, 90, () => {
        this.diyalog.goster([{ kim: '', metin: YARATIKLAR[tur].giris }], () => this.dovus(tur, id));
      });
    });

    // Kutsal pınar
    const pg = this.add.graphics().setDepth(2);
    pg.fillStyle(0x6d6a63).fillEllipse(440, 780, 90, 50);
    pg.fillStyle(0x6fa8c9).fillEllipse(440, 778, 66, 32);
    pg.fillStyle(0xdff2ff, 0.7).fillEllipse(430, 772, 22, 8);
    yazi(this, 440, 740, 'Kutsal Pınar', 11, '#dff2ff').setOrigin(0.5).setDepth(3);
    this.engel(410, 765, 60, 26);
    if (!D().bayrak.akboru) {
      this.tetik(395, 795, 90, 50, () => {
        this.kilit = true; this.hedef = null;
        this.cameras.main.flash(900, 220, 240, 255);
        D().bayrak.akboru = true; kaydet();
        this.boru.setTint(0xf4f8ff);
        this.diyalog.goster(PINAR, () => { this.kilit = false; });
      });
    }

    // Zirve: Karaçor ve zincirli Ural
    const kc = this.add.image(260, 210, 'karacor').setOrigin(0.5, 1).setDepth(210).setScale(1.5);
    const ural = this.add.image(330, 180, 'temur').setOrigin(0.5, 1).setDepth(180).setTint(0x8fb4e0);
    const zg = this.add.graphics().setDepth(181);
    zg.lineStyle(2, 0x8d8d86).strokeCircle(330, 160, 14);
    this.tweens.add({ targets: kc, scaleY: 1.56, duration: 1300, yoyo: true, repeat: -1 });
    yazi(this, 330, 120, 'Ural', 11, '#dff2ff').setOrigin(0.5).setDepth(182);
    this.tetik(160, 200, 200, 110, () => {
      if (!D().bayrak.akboru) {
        this.temur.y += 40;
        return this.diyalog.goster([{ kim: 'Temür', metin: 'Karaçor\'un gücü çok büyük. Altay Ata\'nın dediği kutsal pınarı bulmalıyız.' }],
          () => { this.tetikler.forEach((t) => (t.aktif = true)); });
      }
      this.diyalog.goster(ZIRVE, () => this.dovus('karacor', 'altay_karacor'));
    });

    if (!D().bayrak.altayGiris) {
      D().bayrak.altayGiris = true; kaydet();
      this.diyalog.goster(ALTAY_GIRIS);
    }
    this.cameras.main.fadeIn(400);
  }

  zemin() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x3a3546).fillRect(0, 0, GW, GH);
    const r = new Phaser.Math.RandomDataGenerator(['altay']);
    for (let i = 0; i < 1100; i++) {
      g.fillStyle(r.pick([0x433d52, 0x302b3b, 0x4d465e, 0x2a2633]));
      g.fillRect(r.between(0, GW), r.between(0, GH), r.between(2, 6), r.between(2, 6));
    }
    // taş basamaklı yol
    for (let y = 0; y < GH; y += 18) {
      const x = 260 + Math.sin(y / 200) * 50;
      g.fillStyle(0x5a5466).fillRoundedRect(x - 34, y, 68, 14, 4);
    }
    // uçurum
    g.fillStyle(0x0d0b12).fillRect(0, UCURUM - 28, GW, 56);
    g.fillStyle(0x5a5466).fillRect(0, UCURUM - 28, GW, 5).fillRect(0, UCURUM + 23, GW, 5);
    this.engel(0, UCURUM - 30, GW, 60);
    // zirve platformu ve kara ay
    g.fillStyle(0x24202e).fillEllipse(260, 190, 380, 170);
    g.lineStyle(2, 0x6a4a9a, 0.6).strokeEllipse(260, 190, 300, 120);
    g.fillStyle(0x6a4a9a).fillCircle(140, 190, 6).fillCircle(380, 190, 6).fillCircle(260, 120, 6);
    // kayalar
    for (let i = 0; i < 80; i++) {
      const y = r.between(330, GH - 40), x = r.between(10, GW - 10);
      if (Math.abs(x - (260 + Math.sin(y / 200) * 50)) < 80) continue;
      if (Math.abs(y - UCURUM) < 80) continue;
      if (Math.abs(x - 440) < 70 && Math.abs(y - 780) < 60) continue;
      const k = this.add.graphics().setDepth(y);
      const w = r.between(18, 34);
      k.fillStyle(0x24202e, 0.35).fillEllipse(x, y + 2, w + 8, 8);
      k.fillStyle(r.pick([0x5a5466, 0x6b6478, 0x4d465e])).fillTriangle(x - w / 2, y, x + r.between(-6, 6), y - w, x + w / 2, y);
      this.engel(x - w / 3, y - 8, (w * 2) / 3, 10);
    }
    // yıldızlar (kara ay gecesi)
    for (let i = 0; i < 60; i++) g.fillStyle(0xffffff, Math.random() * 0.6 + 0.2).fillRect(r.between(0, GW), r.between(0, 320), 2, 2);
  }
}
