import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { D, kaydet } from '../state.js';
import { GIRIS, ALTAY_ATA_ILK, ALTAY_ATA_SONRA, KOYLULER, ATLAR_BULUNDU } from '../data/diyaloglar.js';
import { W, H, yazi } from '../theme.js';

const GW = 480, GH = 1000;

export class Otag extends HaritaTemel {
  constructor() { super('Otag'); this.bolgeAdi = 'Altınorda Otağı'; }

  create() {
    this.zemin();
    this.kur({ genislik: GW, yukseklik: GH, baslangic: { x: 240, y: 900 } });

    // Otağlar (keçe çadırlar)
    [[90, 640], [390, 620], [120, 400], [370, 380], [240, 250]].forEach(([x, y]) => this.otag(x, y));
    // Ateş ve kazan
    this.ates(240, 520);

    // Altay Ata
    const ata = this.add.image(240, 470, 'temur').setOrigin(0.5, 1).setTint(0xd8d8f0).setDepth(470);
    this.add.rectangle(254, 470, 3, 46, 0x7a5230).setOrigin(0.5, 1).setDepth(471);
    yazi(this, 240, 410, 'Altay Ata', 11, '#f6d37a').setOrigin(0.5).setDepth(472);
    this.kisi(ata, () => (D().bayrak.ata ? ALTAY_ATA_SONRA : ALTAY_ATA_ILK), {
      sonra: () => {
        if (!D().bayrak.ata) { D().bayrak.ata = true; D().kimiz = Math.max(D().kimiz, 3); kaydet(); this.guncelleArayuz(); }
      },
    });

    // Köylüler
    this.kisi(this.add.image(80, 760, 'temur').setOrigin(0.5, 1).setTint(0xf0c0a0).setDepth(760), KOYLULER.asci);
    this.kisi(this.add.image(400, 720, 'temur').setOrigin(0.5, 1).setTint(0xa0c0a0).setDepth(720), KOYLULER.coban);
    this.kisi(this.add.image(330, 860, 'temur').setOrigin(0.5, 1).setScale(0.75).setTint(0xffd0e0).setDepth(860), KOYLULER.cocuk);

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
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x8a7a3a).fillRect(0, 0, GW, GH);
    const r = new Phaser.Math.RandomDataGenerator(['otag']);
    for (let i = 0; i < 900; i++) {
      g.fillStyle(r.pick([0x9c8a42, 0x7a6c32, 0xb09a4c, 0x6f6a30]), 1);
      g.fillRect(r.between(0, GW), r.between(0, GH), r.between(2, 5), r.between(2, 6));
    }
    // yol
    g.fillStyle(0x6b5530, 1).fillRect(210, 0, 60, GH);
    for (let i = 0; i < 160; i++) { g.fillStyle(0x5a4628).fillRect(r.between(212, 266), r.between(0, GH), 3, 3); }
    // çit
    g.fillStyle(0x5a3a20);
    for (let x = 0; x < GW; x += 16) { if (x < 160 || x > 310) { g.fillRect(x, 96, 4, 22); this.engel(x - 4, 92, 24, 30); } }
    g.fillRect(0, 104, 160, 3).fillRect(320, 104, 160, 3);
  }

  otag(x, y) {
    const g = this.add.graphics().setDepth(y);
    g.fillStyle(0x24170c, 0.35).fillEllipse(x, y + 4, 100, 26);
    g.fillStyle(0xe9dcc0).fillRect(x - 44, y - 50, 88, 50);
    g.fillStyle(0xd8c7a2).fillTriangle(x - 52, y - 48, x, y - 92, x + 52, y - 48);
    g.lineStyle(3, 0xa8322a).lineBetween(x - 44, y - 30, x + 44, y - 30);
    g.lineStyle(2, 0xe0a83a).lineBetween(x - 44, y - 26, x + 44, y - 26);
    g.fillStyle(0x6b4423).fillRect(x - 10, y - 26, 20, 26);
    g.fillStyle(0xa8322a).fillCircle(x, y - 92, 4);
    this.engel(x - 48, y - 60, 96, 62);
  }

  ates(x, y) {
    const g = this.add.graphics().setDepth(y);
    g.fillStyle(0x3a2a1c).fillCircle(x, y, 18);
    g.fillStyle(0x6d6a63);
    for (let a = 0; a < 8; a++) g.fillCircle(x + Math.cos(a) * 18, y + Math.sin(a) * 12, 4);
    const alev = this.add.ellipse(x, y - 6, 18, 26, 0xe0602a).setDepth(y + 1);
    const ic = this.add.ellipse(x, y - 4, 9, 14, 0xf6d37a).setDepth(y + 2);
    this.tweens.add({ targets: [alev, ic], scaleY: 1.25, scaleX: 0.85, duration: 180, yoyo: true, repeat: -1 });
    this.engel(x - 22, y - 16, 44, 30);
  }
}
