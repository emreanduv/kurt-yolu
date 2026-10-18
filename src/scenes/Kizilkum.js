import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { D, kaydet } from '../state.js';
import { KIZILKUM_GIRIS, DEVELER_BULUNDU, KUYU, SUSUZ } from '../data/diyaloglar.js';
import { YARATIKLAR } from '../data/yaratiklar.js';
import { yazi } from '../theme.js';

const GW = 520, GH = 1600;
const SU_MAX = 5;
const KUYULAR = [[120, 1250], [410, 860], [150, 470]];

const DUSMANLAR = [
  ['kum_albasti', 'albasti', 260, 1360],
  ['kum_kumejderi', 'kumejderi', 380, 1060],
  ['kum_akinci', 'akinci', 200, 720],
  ['kum_bozdogan', 'bozdogan', 360, 540],
];

export class Kizilkum extends HaritaTemel {
  constructor() { super('Kizilkum'); this.bolgeAdi = 'Kızılkum'; }

  create() {
    this.zemin();
    this.kur({ genislik: GW, yukseklik: GH, baslangic: { x: 260, y: 1540 } });
    if (D().su === undefined) D().su = SU_MAX;
    this.suSayac = 0;
    this.susuzSayac = 0;

    DUSMANLAR.forEach(([id, tur, x, y]) => {
      if (D().yenilenler.includes(id)) return;
      const img = this.add.image(x, y, tur).setOrigin(0.5, 1).setDepth(y);
      this.tweens.add({ targets: img, y: y - 4, duration: 700 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tetik(x - 40, y - 60, 80, 90, () => {
        this.diyalog.goster([{ kim: '', metin: YARATIKLAR[tur].giris }], () => this.dovus(tur, id));
      });
    });

    // Kuyular: matarayı doldurur (her girişte tekrar kullanılabilir)
    KUYULAR.forEach(([x, y]) => {
      this.kuyu(x, y);
      const tk = { r: new Phaser.Geom.Rectangle(x - 34, y - 6, 68, 40), aktif: true, kuyu: true };
      tk.fn = () => {
        D().su = SU_MAX; kaydet(); this.guncelleArayuz();
        this.diyalog.goster(KUYU);
      };
      this.tetikler.push(tk);
    });

    // Tüccar Kerim
    const kerim = this.add.image(340, 1490, 'temur').setOrigin(0.5, 1).setTint(0xe8c890).setDepth(1490);
    yazi(this, 340, 1432, 'Tüccar Kerim', 11, '#f6d37a').setOrigin(0.5).setDepth(1491);
    this.kisi(kerim, () => (D().bayrak.kervan
      ? [{ kim: 'Tüccar Kerim', metin: 'Develerim sayende kurtuldu. Su tulumlarını sakla, Saruca\'nın askerleri susuz.' }]
      : [{ kim: 'Tüccar Kerim', metin: 'Develer fırtınada üç yana dağıldı. Kuyulardan uzaklaşma, çöl affetmez.' }]));

    // Yan görev: kayıp develer
    this.toplama('develer', 'Kayıp develer', [[480, 1150, 'deve'], [50, 820, 'deve'], [480, 380, 'deve']], () => {
      D().bayrak.kervan = true; D().kimiz += 2; kaydet(); this.guncelleArayuz();
      this.diyalog.goster(DEVELER_BULUNDU);
    });

    // Saruca Bey
    if (!D().yenilenler.includes('kum_saruca')) {
      const sb = this.add.image(260, 250, 'saruca').setOrigin(0.5, 1).setDepth(250).setScale(1.5);
      this.tweens.add({ targets: sb, scaleY: 1.55, duration: 1200, yoyo: true, repeat: -1 });
      yazi(this, 260, 150, '!', 26, '#e04a3a', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(251);
      this.tetik(170, 240, 180, 100, () => {
        this.diyalog.goster([{ kim: 'Saruca Bey', metin: 'Bir kurt ve bir çocuk! Kuyu benim, çöl benim. Geri dön ya da kumda kal!' }],
          () => this.dovus('saruca', 'kum_saruca'));
      });
    }

    if (!D().bayrak.kumGiris) {
      D().bayrak.kumGiris = true; kaydet();
      this.diyalog.goster(KIZILKUM_GIRIS);
    }
    this.guncelleArayuz();
    this.cameras.main.fadeIn(400);
  }

  guncelleArayuz() {
    const su = D().su ?? SU_MAX;
    this.ekSatir = `💧 Su ${'■'.repeat(su)}${'□'.repeat(SU_MAX - su)}`;
    super.guncelleArayuz();
  }

  update(t, dt) {
    super.update(t, dt);
    // Kuyudan uzaklaşınca kuyu yeniden kullanılabilir
    for (const tk of this.tetikler) if (tk.kuyu && !tk.aktif && !tk.r.contains(this.temur.x, this.temur.y)) tk.aktif = true;
    // Yürürken su azalır; su bitince can azalır (bayıltmaz, en az 1 kalır)
    if (this.kilit || this.diyalog.acik || !this.hedef) return;
    this.suSayac += dt;
    if (this.suSayac > 5000) {
      this.suSayac = 0;
      if (D().su > 0) {
        D().su--; kaydet(); this.guncelleArayuz();
        if (D().su === 0) { this.hedef = null; this.diyalog.goster(SUSUZ); }
      }
    }
    if (D().su === 0) {
      this.susuzSayac += dt;
      if (this.susuzSayac > 3000) {
        this.susuzSayac = 0;
        D().can = Math.max(1, D().can - 2); kaydet(); this.guncelleArayuz();
        this.cameras.main.flash(150, 200, 80, 40);
      }
    }
  }

  kuyu(x, y) {
    const g = this.add.graphics().setDepth(y);
    g.fillStyle(0x8a7a5a).fillEllipse(x, y, 54, 26);
    g.fillStyle(0x2a4560).fillEllipse(x, y - 2, 34, 14);
    g.fillStyle(0x5a3a20).fillRect(x - 24, y - 40, 4, 38).fillRect(x + 20, y - 40, 4, 38).fillRect(x - 24, y - 42, 48, 4);
    this.engel(x - 24, y - 10, 48, 16);
    yazi(this, x, y - 56, 'Kuyu', 11, '#dff2ff').setOrigin(0.5).setDepth(y + 1);
  }

  zemin() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0xd9b36a).fillRect(0, 0, GW, GH);
    const r = new Phaser.Math.RandomDataGenerator(['kizilkum']);
    for (let i = 0; i < 1000; i++) {
      g.fillStyle(r.pick([0xe2c07a, 0xc9a05a, 0xd0a860, 0xb8893e]));
      g.fillRect(r.between(0, GW), r.between(0, GH), r.between(2, 7), r.between(1, 3));
    }
    // kum tepeleri
    for (let i = 0; i < 26; i++) {
      const x = r.between(0, GW), y = r.between(300, GH - 60);
      if (Math.abs(x - 260) < 90) continue;
      const onemli = [...KUYULAR, [480, 1150], [50, 820], [480, 380], ...DUSMANLAR.map((d) => [d[2], d[3]])];
      if (onemli.some(([kx, ky]) => Math.abs(x - kx) < 110 && Math.abs(y - ky) < 90)) continue;
      g.fillStyle(0xc9a05a).fillEllipse(x, y, 120, 40);
      g.fillStyle(0xe2c07a).fillEllipse(x - 10, y - 6, 90, 22);
      this.engel(x - 40, y - 10, 80, 20);
    }
    // saksağul çalıları
    for (let i = 0; i < 50; i++) {
      const x = r.between(10, GW - 10), y = r.between(320, GH - 30);
      if (Math.abs(x - 260) < 70) continue;
      const k = this.add.graphics().setDepth(y);
      k.lineStyle(2, 0x6b5a3a);
      for (let j = 0; j < 5; j++) k.lineBetween(x, y, x + r.between(-12, 12), y - r.between(10, 20));
      k.fillStyle(0x8a9a5a).fillCircle(x - 6, y - 16, 3).fillCircle(x + 7, y - 14, 3);
    }
    // Saruca'nın vahası
    g.fillStyle(0x7f9f55).fillEllipse(260, 230, 320, 160);
    g.fillStyle(0x3f7fb5).fillEllipse(260, 210, 110, 40);
    g.fillStyle(0x7a2020).fillTriangle(130, 210, 160, 160, 190, 210).fillTriangle(330, 210, 360, 160, 390, 210);
  }
}
