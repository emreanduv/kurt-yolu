import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { idilSanatHazirla, idilZemini } from '../harita/idilSanat.js';
import { golge } from '../harita/piksel.js';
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
    this.tuccar(160, 1490);                                  // seyyar tüccar (akçe → erzak, teçhizat)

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
    this.add.image(x, y, 'i_sal').setDepth(4);
  }

  kamp(x, y) {
    [[-30, 0], [30, -10]].forEach(([dx, dy]) => {
      golge(this, x + dx + 4, y + dy, 64, 12, 1, 0.3);
      this.add.image(x + dx, y + dy + 3, 'i_cadir').setOrigin(0.5, 1).setDepth(y - 40);
    });
    this.add.image(x + 9, y + 31, 'i_sandik').setOrigin(0.5, 1).setDepth(y - 40);
    this.engel(x - 56, y - 40, 50, 40);
  }

  zemin() {
    const yolX = (y) => 260 + Math.sin(y / 170) * 55;
    idilSanatHazirla(this);
    this.add.image(0, 0, idilZemini(this, GW, GH, yolX, NEHIRLER)).setOrigin(0).setDepth(0);
    const r = new Phaser.Math.RandomDataGenerator(['idil']);
    NEHIRLER.forEach((y) => this.engel(0, y - 32, GW, 64));
    // sazlar
    for (let i = 0; i < 140; i++) {
      const y = r.between(330, GH - 30), x = r.between(10, GW - 10);
      if (Math.abs(x - yolX(y)) < 70) continue;
      if (NEHIRLER.some((n) => Math.abs(y - n) < 60)) continue;
      if (Math.abs(x - 440) < 80 && Math.abs(y - 800) < 70) continue;
      this.add.image(x, y + 2, 'i_saz' + r.between(0, 2)).setOrigin(0.5, 1).setDepth(y).setFlipX(r.frac() < 0.5);
    }
    // gölün ve nehirlerin kıyısında sazlar (süs, engelsiz)
    [[100, 200], [118, 262], [410, 210], [395, 268], [30, 1112], [490, 1190], [470, 585], [20, 660]].forEach(([x, y], i) =>
      this.add.image(x, y, 'i_saz' + (i % 3)).setOrigin(0.5, 1).setDepth(y));
  }
}
