import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { ormanSanatHazirla, ormanZemini } from '../harita/ormanSanat.js';
import { golge } from '../harita/piksel.js';
import { D, kaydet } from '../state.js';
import { OT_BULUNDU } from '../data/diyaloglar.js';
import { YARATIKLAR } from '../data/yaratiklar.js';
import { yazi, yanda } from '../theme.js';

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
    this.tuccar(160, 1390);                                  // seyyar tüccar (akçe → erzak, teçhizat)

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
      yazi(this, 260, 120, '!', 26, '#ff6a4a', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(251);
      this.tetik(170, 230, 180, 120, () => {
        const ileri = DUSMANLAR.some(([id]) => !D().yenilenler.includes(id));
        const satir = ileri
          ? [{ kim: 'Temür', metin: 'Ormanın derininden bir böğürtü geliyor... Tepegöz! Hazır mıyız, Bozbörü?' }]
          : [{ kim: 'Temür', metin: 'Tepegöz! Gözünde bir ok yarası var... Bu yüzden mi öfkeli?' }];
        this.diyalog.goster(satir, () => this.dovus('tepegoz', 'orman_tepegoz'));
      });
    }

    // Güneyden otağa dönüş
    yazi(this, 260, GH - 20, '▼ Altınorda', 12, '#f6d37a').setOrigin(0.5).setDepth(yanda(5, GH + 60));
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
    const yolX = (y) => 260 + Math.sin(y / 180) * 70;
    ormanSanatHazirla(this);
    this.add.image(0, 0, ormanZemini(this, GW, GH, yolX)).setOrigin(0).setDepth(0);
    const r = new Phaser.Math.RandomDataGenerator(['orman']);
    // ağaçlar (patikadan uzak olanlar)
    for (let i = 0; i < 150; i++) {
      const y = r.between(40, GH - 40);
      const x = r.between(10, GW - 10);
      if (Math.abs(x - yolX(y)) < 80) continue;
      if (Math.abs(x - 455) < 40 && Math.abs(y - 650) < 40) continue;
      if (y < 380 && Math.abs(x - 260) < 140) continue; // Tepegöz alanı açık
      this.agac(x, y, r);
    }
    // otun yanındaki kaya
    golge(this, 478, 660, 40, 10, 1, 0.35);
    this.add.image(478, 652, 'f_kaya').setDepth(650);
    this.engel(462, 638, 32, 22);
  }

  agac(x, y, r) {
    golge(this, x + 3, y + 1, 40, 12, 1, 0.35);
    const ton = r.pick(['yesil', 'koyu', 'yesil', 'bakir']);
    this.add.image(x, y + 3, 'f_kayin_' + ton).setOrigin(0.5, 1).setDepth(y).setFlipX(r.frac() < 0.5);
    this.engel(x - 6, y - 8, 12, 10);
  }
}
