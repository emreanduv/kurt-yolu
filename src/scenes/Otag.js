import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { D, kaydet } from '../state.js';
import { GIRIS, ALTAY_ATA_ILK, ALTAY_ATA_SONRA, KOYLULER, ATLAR_BULUNDU } from '../data/diyaloglar.js';
import { W, H, yazi } from '../theme.js';
import { otagSanatHazirla, golge } from '../harita/otagSanat.js';

const GW = 480, GH = 1000;

export class Otag extends HaritaTemel {
  constructor() { super('Otag'); this.bolgeAdi = 'Altınorda Otağı'; }

  create() {
    otagSanatHazirla(this, GW, GH);
    this.zemin();
    this.kur({ genislik: GW, yukseklik: GH, baslangic: { x: 240, y: 900 } });
    this.tuccar(150, 880);                                  // seyyar tüccar (akçe → erzak, teçhizat)

    // Otağlar (keçe çadırlar)
    [[90, 640, 'kirmizi'], [390, 620, 'mavi'], [120, 400, 'yesil'], [370, 380, 'kirmizi'], [240, 250, 'mavi']].forEach(([x, y, r]) => this.otag(x, y, r));
    this.susle();
    // Ateş ve kazan
    this.ates(240, 520);

    // Altay Ata
    const ata = this.add.image(240, 470, 'k_ata').setOrigin(0.5, 1).setDepth(470);
    yazi(this, 240, 410, 'Altay Ata', 11, '#f6d37a').setOrigin(0.5).setDepth(472);
    this.kisi(ata, () => (D().bayrak.ata ? ALTAY_ATA_SONRA : ALTAY_ATA_ILK), {
      sonra: () => {
        if (!D().bayrak.ata) { D().bayrak.ata = true; D().kimiz = Math.max(D().kimiz, 3); kaydet(); this.guncelleArayuz(); }
      },
    });

    // Köylüler
    this.kisi(this.add.image(80, 760, 'k_asci').setOrigin(0.5, 1).setDepth(760), KOYLULER.asci);
    this.kisi(this.add.image(400, 720, 'k_coban').setOrigin(0.5, 1).setDepth(720), KOYLULER.coban);
    this.kisi(this.add.image(330, 860, 'k_cocuk').setOrigin(0.5, 1).setScale(0.75).setDepth(860), KOYLULER.cocuk);

    // Yan görev: çobanın kaçan atları
    this.toplama('atlar', 'Kaçan atlar', [[440, 900, 'at'], [40, 520, 'at'], [450, 250, 'at']], () => {
      D().kimiz += 2; kaydet(); this.guncelleArayuz();
      this.diyalog.goster(ATLAR_BULUNDU);
    });

    // Kuzey kapısında pusuya yatmış öncü (öğretici dövüş)
    if (!D().yenilenler.includes('otag_oncu')) {
      const oncu = this.add.image(240, 150, 'oncu').setOrigin(0.5, 1).setDepth(150);
      this.tweens.add({ targets: oncu, x: 260, duration: 1200, yoyo: true, repeat: -1 });
      this.tetik(150, 120, 180, 70, () => {
        if (!D().bayrak.ata) return this.geriCevir('Önce Altay Ata ile konuşmalıyım.', 'oncu');
        this.diyalog.goster([{ kim: 'Temür', metin: 'Kara Tümen\'in geride kalan bir öncüsü! Bozbörü, hazır ol!' }],
          () => this.dovus('oncu', 'otag_oncu'));
      });
    }

    // Kuzey çıkışı: Kayın Ormanı
    yazi(this, 240, 46, '▲ Kayın Ormanı', 14, '#f6d37a', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(5);
    this.tetik(160, 30, 160, 40, () => {
      if (!D().bayrak.ata) return this.geriCevir('Önce Altay Ata ile konuşmalıyım.');
      if (!D().yenilenler.includes('otag_oncu')) return this.geriCevir('Kapıdaki öncüyü geçmeden olmaz.');
      this.kilit = true;
      D().bolge = 'Orman'; D().konum = null; kaydet();
      this.cameras.main.fadeOut(500);
      this.time.delayedCall(520, () => this.scene.start('Orman'));
    });

    if (!D().bayrak.giris) {
      const karanlik = this.add.rectangle(0, 0, W, H, 0x000000, 0.75).setOrigin(0).setScrollFactor(0).setDepth(8500);
      this.diyalog.goster(GIRIS, () => {
        D().bayrak.giris = true; kaydet();
        this.tweens.add({ targets: karanlik, alpha: 0, duration: 700, onComplete: () => karanlik.destroy() });
        this.diyalog.goster([{ kim: 'İpucu', metin: 'Gitmek istediğin yere dokun. Biriyle konuşmak için ona dokun. Altay Ata ateşin başında.' }]);
      });
    }
    this.cameras.main.fadeIn(400);
  }

  geriCevir(metin) {
    this.hedef = null;
    this.temur.y += 30;
    this.diyalog.goster([{ kim: 'Temür', metin }], () => { this.tetikler.forEach((t) => (t.aktif = true)); });
  }

  zemin() {
    this.add.image(0, 0, 'o_zemin').setOrigin(0).setDepth(0);
    // çit (kuzey kapısının iki yanında)
    for (let x = 0; x < GW; x += 48) {
      if (x + 48 <= 196 || x >= 290) this.add.image(x, 120, 'o_cit').setOrigin(0, 1).setDepth(120);
    }
    for (let x = 0; x < GW; x += 16) { if (x < 160 || x > 310) this.engel(x - 4, 92, 24, 30); }
  }

  otag(x, y, renk = 'kirmizi') {
    golge(this, x + 4, y + 2, 108, 26, 1);
    this.add.image(x, y + 6, 'o_otag_' + renk).setOrigin(0.5, 1).setDepth(y);
    this.engel(x - 48, y - 60, 96, 62);
  }

  // Obanın gündelik hayatı: tuğlar, saman, keçe sereni, kımız tulumu
  susle() {
    [[186, 128], [294, 128]].forEach(([x, y]) => { golge(this, x, y, 22, 8, 1); this.add.image(x, y, 'o_tug').setOrigin(0.5, 1).setDepth(y); this.engel(x - 6, y - 10, 12, 12); });
    [[30, 300], [52, 318], [450, 470]].forEach(([x, y]) => { golge(this, x, y, 50, 12, 1); this.add.image(x, y, 'o_saman').setOrigin(0.5, 1).setDepth(y); this.engel(x - 26, y - 22, 52, 22); });
    golge(this, 400, 520, 70, 12, 1); this.add.image(400, 520, 'o_seren').setOrigin(0.5, 1).setDepth(520); this.engel(364, 498, 72, 22);
    golge(this, 282, 478, 26, 8, 1); this.add.image(282, 478, 'o_tulum').setOrigin(0.5, 1).setDepth(478);
  }

  ates(x, y) {
    const g = this.add.graphics().setDepth(y - 2);
    g.fillStyle(0x3a2a1c).fillEllipse(x, y + 2, 40, 22);
    for (let a = 0; a < 10; a++) {
      const ax = x + Math.cos(a * 0.63) * 20, ay = y + 2 + Math.sin(a * 0.63) * 11;
      g.fillStyle(0x8d8a80).fillRect(ax - 4, ay - 3, 8, 6); g.fillStyle(0xb4b0a4).fillRect(ax - 4, ay - 3, 6, 2);
    }
    this.add.image(x, y + 10, 'o_kazan').setOrigin(0.5, 1).setDepth(y + 3);
    const alev = this.add.ellipse(x, y + 2, 18, 22, 0xe0602a).setDepth(y + 1);
    const ic = this.add.ellipse(x, y + 4, 9, 12, 0xf6d37a).setDepth(y + 2);
    this.tweens.add({ targets: [alev, ic], scaleY: 1.25, scaleX: 0.85, duration: 180, yoyo: true, repeat: -1 });
    this.engel(x - 22, y - 16, 44, 30);
  }
}
