import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { D, kaydet } from '../state.js';
import { IDIL_GIRIS, AGLAR_BULUNDU, YUMURTA_BULUNDU } from '../data/diyaloglar.js';
import { YARATIKLAR } from '../data/yaratiklar.js';
import { yazi } from '../theme.js';

const GW = 520, GH = 1600;
const NEHIRLER = [1150, 620];

const DUSMANLAR = [
  ['idil_kayikci', 'kayikci', 250, 1380],
  ['idil_suiyesi', 'suiyesi', 380, 1000],
  ['idil_akturna', 'akturna', 150, 880],
  ['idil_batakcin', 'batakcin', 130, 430],
];

export class Idil extends HaritaTemel {
  constructor() { super('Idil'); this.bolgeAdi = 'İdil Kıyısı'; }

  create() {
    this.zemin();
    this.kur({ genislik: GW, yukseklik: GH, baslangic: { x: 260, y: 1540 } });

    NEHIRLER.forEach((y) => {
      this.sal(210, y + 52);
      this.atlama(210, y + 52, 210, y - 66, '⛵');
      this.sal(330, y - 52);
      this.atlama(330, y - 52, 330, y + 66, '⛵');
    });

    DUSMANLAR.forEach(([id, tur, x, y]) => {
      if (D().yenilenler.includes(id)) return;
      const img = this.add.image(x, y, tur).setOrigin(0.5, 1).setDepth(y);
      this.tweens.add({ targets: img, y: y - 4, duration: 700 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tetik(x - 40, y - 60, 80, 90, () => {
        this.diyalog.goster([{ kim: '', metin: YARATIKLAR[tur].giris }], () => this.dovus(tur, id));
      });
    });

    // Balıkçı Oğuz
    const oguz = this.add.image(340, 1490, 'temur').setOrigin(0.5, 1).setTint(0xa8d0e0).setDepth(1490);
    yazi(this, 340, 1432, 'Balıkçı Oğuz', 11, '#f6d37a').setOrigin(0.5).setDepth(1491);
    this.kisi(oguz, () => (D().gorev?.aglar?.bitti
      ? [{ kim: 'Balıkçı Oğuz', metin: 'Ağlarım için sağ ol yiğit. Evren\'e dikkat et, nehrin başında yaşar.' }]
      : [{ kim: 'Balıkçı Oğuz', metin: 'Ağlarımdan biri sazlıkta, biri karşı kıyıda, biri de bataklığın oralarda olmalı.' }]));

    // Yan görev: balıkçının ağları
    this.toplama('aglar', 'Balıkçının ağları', [[470, 1290, 'ag'], [70, 960, 'ag'], [450, 470, 'ag']], () => {
      D().maxCan += 5; D().can = Math.min(D().maxCan, D().can + 5); kaydet(); this.guncelleArayuz();
      this.diyalog.goster(AGLAR_BULUNDU);
    });

    // Kara Tümen'in nehir kampı ve Evren'in yumurtası
    this.kamp(440, 800);
    if (!D().bayrak.yumurta) {
      const yu = this.add.image(445, 830, 'yumurta').setOrigin(0.5, 1).setDepth(830);
      this.tweens.add({ targets: yu, angle: 6, duration: 300, yoyo: true, repeat: -1 });
      this.tetik(410, 790, 70, 60, () => {
        D().bayrak.yumurta = true; kaydet(); yu.destroy();
        this.diyalog.goster(YUMURTA_BULUNDU);
      });
    }

    // Evren
    if (!D().yenilenler.includes('idil_evren')) {
      const ev = this.add.image(260, 260, 'evren').setOrigin(0.5, 1).setDepth(260).setScale(1.4);
      this.tweens.add({ targets: ev, y: 252, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      yazi(this, 260, 150, '!', 26, '#e04a3a', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(261);
      this.tetik(170, 260, 180, 90, () => {
        this.diyalog.goster([{ kim: '', metin: 'Su köpürdü. Nehrin başındaki gölde dev bir gölge dolaştı...' }],
          () => this.dovus('evren', 'idil_evren'));
      });
    }

    if (!D().bayrak.idilGiris) {
      D().bayrak.idilGiris = true; kaydet();
      this.diyalog.goster(IDIL_GIRIS);
    }
    this.cameras.main.fadeIn(400);
  }

  sal(x, y) {
    const g = this.add.graphics().setDepth(4);
    g.fillStyle(0x7a5230).fillRect(x - 26, y - 8, 52, 16);
    g.lineStyle(1, 0x3a2a1c);
    for (let i = -20; i <= 20; i += 10) g.lineBetween(x + i, y - 8, x + i, y + 8);
  }

  kamp(x, y) {
    const g = this.add.graphics().setDepth(y - 40);
    [[-30, 0], [30, -10]].forEach(([dx, dy]) => {
      g.fillStyle(0x2b2b33).fillTriangle(x + dx - 26, y + dy, x + dx, y + dy - 40, x + dx + 26, y + dy);
      g.fillStyle(0x7a2020).fillRect(x + dx - 2, y + dy - 46, 4, 10);
    });
    g.fillStyle(0x5a3a20).fillRect(x - 6, y + 14, 30, 16);
    this.engel(x - 56, y - 40, 50, 40);
  }

  zemin() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x6f8f4a).fillRect(0, 0, GW, GH);
    const r = new Phaser.Math.RandomDataGenerator(['idil']);
    for (let i = 0; i < 1100; i++) {
      g.fillStyle(r.pick([0x7f9f55, 0x5f7f3c, 0x8aa860, 0x587534]));
      g.fillRect(r.between(0, GW), r.between(0, GH), r.between(2, 6), r.between(2, 6));
    }
    // patika
    g.fillStyle(0x9c8a5a);
    for (let y = 0; y < GH; y += 7) g.fillEllipse(260 + Math.sin(y / 170) * 55, y, 56, 10);
    // nehirler
    NEHIRLER.forEach((y) => {
      g.fillStyle(0xc9b98f).fillRect(0, y - 40, GW, 80);
      g.fillStyle(0x3f7fb5).fillRect(0, y - 30, GW, 60);
      g.fillStyle(0x7fb8e0, 0.6);
      for (let x = 0; x < GW; x += 30) g.fillRect(x + r.between(0, 10), y - 20 + r.between(0, 40), 14, 2);
      this.engel(0, y - 32, GW, 64);
    });
    // bataklık
    g.fillStyle(0x4a5a3a).fillEllipse(130, 440, 200, 110);
    g.fillStyle(0x3f6b5a, 0.7).fillEllipse(110, 450, 90, 40).fillEllipse(170, 420, 60, 30);
    // nehrin başı: Evren'in gölü
    g.fillStyle(0xc9b98f).fillEllipse(260, 230, 340, 170);
    g.fillStyle(0x2f5f8e).fillEllipse(260, 220, 300, 130);
    // sazlar
    for (let i = 0; i < 140; i++) {
      const y = r.between(330, GH - 30), x = r.between(10, GW - 10);
      if (Math.abs(x - (260 + Math.sin(y / 170) * 55)) < 70) continue;
      if (NEHIRLER.some((n) => Math.abs(y - n) < 60)) continue;
      if (Math.abs(x - 440) < 80 && Math.abs(y - 800) < 70) continue;
      const k = this.add.graphics().setDepth(y);
      k.lineStyle(2, r.pick([0x8aa860, 0x6f8f4a, 0xa0b870]));
      for (let j = -6; j <= 6; j += 4) k.lineBetween(x + j, y, x + j * 1.6, y - r.between(18, 30));
      k.fillStyle(0x7a5230).fillRect(x - 1, y - 30, 3, 6);
    }
  }
}
