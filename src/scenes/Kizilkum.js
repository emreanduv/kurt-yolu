import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { kumSanatHazirla, kumZemini, kumTepesi, vaha } from '../harita/kumSanat.js';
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
    this.tuccar(160, 1490);                                  // seyyar tüccar (akçe → erzak, teçhizat)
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
    const kerim = this.add.image(340, 1490, 'k_tuccar').setOrigin(0.5, 1).setDepth(1490);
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
    this.add.ellipse(x + 4, y + 8, 64, 16, 0x7a5a2a, 0.35).setDepth(1);
    this.add.image(x, y, 'k_kuyu').setOrigin(0.5, 43.5 / 57).setDepth(y);
    this.engel(x - 24, y - 10, 48, 16);
    yazi(this, x, y - 56, 'Kuyu', 11, '#dff2ff').setOrigin(0.5).setDepth(y + 1);
  }

  zemin() {
    kumSanatHazirla(this);
    const z = kumZemini(this, GW, GH);
    this.add.image(0, 0, 'k_zemin').setOrigin(0).setDepth(0);
    const r = new Phaser.Math.RandomDataGenerator(['kizilkum']);
    // kum tepeleri
    for (let i = 0; i < 26; i++) {
      const x = r.between(0, GW), y = r.between(300, GH - 60);
      if (Math.abs(x - 260) < 90) continue;
      const onemli = [...KUYULAR, [480, 1150], [50, 820], [480, 380], ...DUSMANLAR.map((d) => [d[2], d[3]])];
      if (onemli.some(([kx, ky]) => Math.abs(x - kx) < 110 && Math.abs(y - ky) < 90)) continue;
      kumTepesi(z, x, y);
      this.engel(x - 40, y - 10, 80, 20);
    }
    vaha(z);
    // saksağul çalıları
    for (let i = 0; i < 50; i++) {
      const x = r.between(10, GW - 10), y = r.between(320, GH - 30);
      if (Math.abs(x - 260) < 70) continue;
      this.add.image(x, y + 2, 'k_saksagul' + r.between(0, 1)).setOrigin(0.5, 1).setDepth(y);
    }
    // Saruca'nın vahası: kızıl çadırlar ve ılgınlar
    [[160, 210], [360, 210]].forEach(([x, y]) => {
      this.add.ellipse(x + 4, y, 70, 12, 0x3a2a10, 0.3).setDepth(1);
      this.add.image(x, y + 3, 'k_cadir').setOrigin(0.5, 1).setDepth(y);
    });
    [[112, 236], [408, 236], [200, 286], [330, 290]].forEach(([x, y]) => this.add.image(x, y, 'k_kavak').setOrigin(0.5, 1).setDepth(y));
  }
}
