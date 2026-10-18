import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { D, kaydet } from '../state.js';
import { URAL_GIRIS, KEMER_BULUNDU } from '../data/diyaloglar.js';
import { YARATIKLAR } from '../data/yaratiklar.js';
import { yazi } from '../theme.js';

const GW = 520, GH = 1600;
const YARIKLAR = [1150, 650]; // buz yarıklarının y konumu

const DUSMANLAR = [
  ['ural_okcu', 'okcu', 260, 1380],
  ['ural_kariyesi', 'kariyesi', 160, 980],
  ['ural_tulpar', 'tulpar', 380, 820],
  ['ural_sahmeran', 'sahmeran', 110, 470],
];

export class Ural extends HaritaTemel {
  constructor() { super('Ural'); this.bolgeAdi = 'Ural Dağları'; }

  create() {
    this.zemin();
    this.kur({ genislik: GW, yukseklik: GH, baslangic: { x: 260, y: 1540 } });

    YARIKLAR.forEach((y) => {
      this.atlama(200, y + 50, 200, y - 64);
      this.atlama(330, y - 50, 330, y + 64, '⤵');
    });

    DUSMANLAR.forEach(([id, tur, x, y]) => {
      if (D().yenilenler.includes(id)) return;
      const img = this.add.image(x, y, tur).setOrigin(0.5, 1).setDepth(y);
      this.tweens.add({ targets: img, y: y - 4, duration: 700 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tetik(x - 40, y - 60, 80, 90, () => {
        this.diyalog.goster([{ kim: '', metin: YARATIKLAR[tur].giris }], () => this.dovus(tur, id));
      });
    });

    // Ural'ın tamgalı kemeri: yolun doğusunda, karın altında
    if (!D().bayrak.kemer) {
      this.kemer = this.add.image(470, 930, 'kemer').setDepth(930).setAlpha(0.3);
      this.parilti = this.add.image(470, 915, 'parilti').setDepth(931).setVisible(false);
      this.tweens.add({ targets: this.parilti, angle: 90, scale: 1.4, duration: 600, yoyo: true, repeat: -1 });
      this.tetik(435, 895, 70, 70, () => {
        D().bayrak.kemer = true; kaydet();
        this.kemer.destroy(); this.parilti.destroy();
        this.diyalog.goster(KEMER_BULUNDU);
      });
    }

    // Demir Bahadır geçidi tutuyor
    if (!D().yenilenler.includes('ural_bahadir')) {
      const b = this.add.image(260, 260, 'bahadir').setOrigin(0.5, 1).setDepth(260).setScale(1.5);
      this.tweens.add({ targets: b, scaleY: 1.55, duration: 1200, yoyo: true, repeat: -1 });
      yazi(this, 260, 160, '!', 26, '#e04a3a', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(261);
      this.tetik(170, 240, 180, 110, () => {
        this.diyalog.goster([{ kim: 'Demir Bahadır', metin: 'Dur! Karaçor Han\'ın geçidinden kimse geçemez. Hele bir kurtla hiç!' }],
          () => this.dovus('bahadir', 'ural_bahadir'));
      });
    }

    if (!D().bayrak.uralGiris) {
      D().bayrak.uralGiris = true; kaydet();
      this.diyalog.goster(URAL_GIRIS);
    }
    this.cameras.main.fadeIn(400);
  }

  update(t, dt) {
    super.update(t, dt);
    if (this.parilti?.active) {
      const yakin = Phaser.Math.Distance.Between(this.boru.x, this.boru.y, 470, 930) < 170;
      this.parilti.setVisible(yakin);
      this.kemer.setAlpha(yakin ? 1 : 0.25);
    }
    // Hafif kar yağışı
    if (this.kar) for (const k of this.kar) {
      k.y += k.v * dt / 1000; k.x += Math.sin((t + k.f) / 600) * 0.3;
      if (k.y > this.cameras.main.scrollY + 660) { k.y = this.cameras.main.scrollY - 10; k.x = this.cameras.main.scrollX + Math.random() * 360; }
    }
  }

  zemin() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0xdfe9f2).fillRect(0, 0, GW, GH);
    const r = new Phaser.Math.RandomDataGenerator(['ural']);
    for (let i = 0; i < 1100; i++) {
      g.fillStyle(r.pick([0xcfdbe6, 0xeef4f9, 0xbfcfdc, 0xf7fbff]));
      g.fillRect(r.between(0, GW), r.between(0, GH), r.between(2, 6), r.between(2, 5));
    }
    // ayak izleri ve patika
    g.fillStyle(0xb7c7d6);
    for (let y = 0; y < GH; y += 7) g.fillEllipse(260 + Math.sin(y / 160) * 60, y, 60, 10);
    // buz yarıkları
    YARIKLAR.forEach((y) => {
      g.fillStyle(0x2a4560).fillRect(0, y - 26, GW, 52);
      g.fillStyle(0x6f9fc0).fillRect(0, y - 26, GW, 6).fillRect(0, y + 20, GW, 6);
      for (let x = 0; x < GW; x += 22) g.fillStyle(0xdfe9f2).fillTriangle(x, y - 22, x + 11, y - 8, x + 22, y - 22);
      this.engel(0, y - 30, GW, 60);
    });
    // Şahmeran'ın mağarası
    g.fillStyle(0x5a5f66).fillEllipse(110, 440, 150, 90);
    g.fillStyle(0x1a1c20).fillEllipse(110, 452, 80, 50);
    // Bahadır'ın geçidi: iki yanda kayalar
    g.fillStyle(0x6d6a63).fillRect(0, 150, 150, 120).fillRect(370, 150, 150, 120);
    g.fillStyle(0xeef4f9).fillRect(0, 150, 150, 14).fillRect(370, 150, 150, 14);
    this.engel(0, 150, 150, 120); this.engel(370, 150, 150, 120);
    // kaya ve çamlar
    for (let i = 0; i < 90; i++) {
      const y = r.between(300, GH - 40), x = r.between(10, GW - 10);
      const yol = 260 + Math.sin(y / 160) * 60;
      if (Math.abs(x - yol) < 85) continue;
      if (YARIKLAR.some((yy) => Math.abs(y - yy) < 90)) continue;
      if (Math.abs(x - 470) < 40 && Math.abs(y - 930) < 40) continue;
      if (Math.abs(x - 110) < 90 && Math.abs(y - 450) < 70) continue;
      this.cam(x, y, r);
    }
    this.kar = [];
    for (let i = 0; i < 40; i++) {
      const k = this.add.rectangle(Math.random() * 360, Math.random() * 640 + 900, 2, 2, 0xffffff, 0.9).setDepth(7000);
      k.v = 30 + Math.random() * 40; k.f = Math.random() * 3000; this.kar.push(k);
    }
  }

  cam(x, y, r) {
    const g = this.add.graphics().setDepth(y);
    g.fillStyle(0x1a120a, 0.2).fillEllipse(x, y + 2, 30, 8);
    g.fillStyle(0x5a3a20).fillRect(x - 3, y - 10, 6, 10);
    const ton = r.pick([0x2f5a3a, 0x24492e, 0x3a6b46]);
    g.fillStyle(ton).fillTriangle(x - 18, y - 8, x, y - 46, x + 18, y - 8).fillTriangle(x - 14, y - 26, x, y - 58, x + 14, y - 26);
    g.fillStyle(0xf7fbff).fillTriangle(x - 6, y - 44, x, y - 58, x + 6, y - 44);
    this.engel(x - 6, y - 8, 12, 10);
  }
}
