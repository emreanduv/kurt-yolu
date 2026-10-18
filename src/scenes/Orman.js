import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { D, kaydet } from '../state.js';
import { OT_BULUNDU } from '../data/diyaloglar.js';
import { YARATIKLAR } from '../data/yaratiklar.js';
import { yazi } from '../theme.js';

const GW = 520, GH = 1500;

// Haritadaki yaratıklar: [harita kimliği, yaratık, x, y]
const DUSMANLAR = [
  ['orman_oncu', 'oncu', 260, 1250],
  ['orman_alkarisi', 'alkarisi', 170, 1010],
  ['orman_karakus', 'karakus', 360, 780],
  ['orman_iye', 'iye', 230, 540],
];

export class Orman extends HaritaTemel {
  constructor() { super('Orman'); this.bolgeAdi = 'Kayın Ormanı'; }

  create() {
    this.zemin();
    this.kur({ genislik: GW, yukseklik: GH, baslangic: { x: 260, y: 1440 } });

    DUSMANLAR.forEach(([id, tur, x, y]) => {
      if (D().yenilenler.includes(id)) return;
      const img = this.add.image(x, y, tur).setOrigin(0.5, 1).setDepth(y);
      this.tweens.add({ targets: img, y: y - 4, duration: 700 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tetik(x - 40, y - 60, 80, 90, () => {
        this.diyalog.goster([{ kim: '', metin: YARATIKLAR[tur].giris }], () => this.dovus(tur, id));
      });
    });

    // Şifalı ot — yolun dışında, bir kayanın dibinde. Bozbörü yaklaşınca parıldar.
    if (!D().bayrak.sifaliOt) {
      this.ot = this.add.image(455, 660, 'ot').setOrigin(0.5, 1).setDepth(660).setAlpha(0.6);
      this.parilti = this.add.image(455, 640, 'parilti').setDepth(661).setVisible(false);
      this.tweens.add({ targets: this.parilti, angle: 90, scale: 1.4, duration: 600, yoyo: true, repeat: -1 });
      this.tetik(420, 620, 80, 70, () => {
        D().bayrak.sifaliOt = true; kaydet();
        this.ot.destroy(); this.parilti.destroy();
        this.diyalog.goster(OT_BULUNDU);
      });
    }

    // Tepegöz
    if (!D().bayrak.tepegoz) {
      const tg = this.add.image(260, 250, 'tepegoz').setOrigin(0.5, 1).setDepth(250).setScale(1.6);
      this.tweens.add({ targets: tg, scaleY: 1.65, duration: 1400, yoyo: true, repeat: -1 });
      yazi(this, 260, 120, '!', 26, '#e04a3a', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(251);
      this.tetik(170, 230, 180, 120, () => {
        const ileri = DUSMANLAR.some(([id]) => !D().yenilenler.includes(id));
        const satir = ileri
          ? [{ kim: 'Temür', metin: 'Ormanın derininden bir böğürtü geliyor... Tepegöz! Hazır mıyız, Bozbörü?' }]
          : [{ kim: 'Temür', metin: 'Tepegöz! Gözünde bir ok yarası var... Bu yüzden mi öfkeli?' }];
        this.diyalog.goster(satir, () => this.dovus('tepegoz', 'orman_tepegoz'));
      });
    }

    // Güneyden otağa dönüş
    yazi(this, 260, GH - 20, '▼ Altınorda', 12, '#f6d37a').setOrigin(0.5).setDepth(5);
    this.tetik(200, GH - 14, 120, 14, () => {
      this.kilit = true; D().bolge = 'Otag'; D().konum = { x: 240, y: 90 + 40 }; kaydet();
      this.cameras.main.fadeOut(400);
      this.time.delayedCall(420, () => this.scene.start('Otag'));
    });

    if (!D().bayrak.ormanGiris) {
      D().bayrak.ormanGiris = true; kaydet();
      this.diyalog.goster([
        { kim: 'Temür', metin: 'Kayın Ormanı... Kara Tümen\'in izleri buradan geçiyor.' },
        { kim: '', metin: 'Bozbörü burnunu havaya kaldırdı. Doğuda, yolun dışında bir şey kokluyor gibi.' },
      ]);
    }
    this.cameras.main.fadeIn(400);
  }

  update(t, dt) {
    super.update(t, dt);
    // Bozbörü otun yakınındaysa parıltı görünür (iz sürme)
    if (this.parilti?.active) {
      const yakin = Phaser.Math.Distance.Between(this.boru.x, this.boru.y, 455, 660) < 170;
      this.parilti.setVisible(yakin);
      this.ot.setAlpha(yakin ? 1 : 0.35);
    }
  }

  zemin() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x2f4a24).fillRect(0, 0, GW, GH);
    const r = new Phaser.Math.RandomDataGenerator(['orman']);
    for (let i = 0; i < 1200; i++) {
      g.fillStyle(r.pick([0x3a5a2c, 0x26401e, 0x45683a, 0x2a3f1f]));
      g.fillRect(r.between(0, GW), r.between(0, GH), r.between(2, 6), r.between(2, 6));
    }
    // kıvrılan patika
    g.fillStyle(0x5a4628);
    for (let y = 0; y < GH; y += 6) {
      const x = 260 + Math.sin(y / 180) * 70;
      g.fillEllipse(x, y, 74, 14);
    }
    // ağaçlar (patikadan uzak olanlar)
    for (let i = 0; i < 150; i++) {
      const y = r.between(40, GH - 40);
      const x = r.between(10, GW - 10);
      const yol = 260 + Math.sin(y / 180) * 70;
      if (Math.abs(x - yol) < 80) continue;
      if (Math.abs(x - 455) < 40 && Math.abs(y - 650) < 40) continue;
      if (y < 380 && Math.abs(x - 260) < 140) continue; // Tepegöz alanı açık
      this.agac(x, y, r);
    }
    // otun yanındaki kaya
    g.fillStyle(0x6d6a63).fillEllipse(478, 650, 34, 24);
    this.engel(462, 638, 32, 22);
    // açıklık
    g.fillStyle(0x4a5a2c).fillEllipse(260, 230, 280, 200);
  }

  agac(x, y, r) {
    const g = this.add.graphics().setDepth(y);
    g.fillStyle(0x1a120a, 0.3).fillEllipse(x, y + 2, 34, 10);
    g.fillStyle(0xd9d4c6).fillRect(x - 4, y - 34, 8, 34); // kayın gövdesi
    g.fillStyle(0x2b2b2b).fillRect(x - 4, y - 24, 4, 2).fillRect(x, y - 14, 4, 2);
    const ton = r.pick([0x4e7d3a, 0x3f6b2a, 0x5d8c45]);
    g.fillStyle(ton).fillCircle(x, y - 46, 20).fillCircle(x - 14, y - 36, 14).fillCircle(x + 14, y - 36, 14);
    this.engel(x - 6, y - 8, 12, 10);
  }
}
