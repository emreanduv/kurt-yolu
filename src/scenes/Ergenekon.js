import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { D, kaydet } from '../state.js';
import { ERGENEKON_GIRIS, KORUKLER_BULUNDU, TAMGA_BULUNDU, BEKCI_KORUK_YOK } from '../data/diyaloglar.js';
import { YARATIKLAR } from '../data/yaratiklar.js';
import { W, H, yazi } from '../theme.js';

const GW = 520, GH = 1500;

const DUSMANLAR = [
  ['erg_yarasa', 'yarasa', 260, 1300],
  ['erg_demircin', 'demircin', 160, 1010],
  ['erg_odiyesi', 'odiyesi', 380, 770],
  ['erg_kayaiyesi', 'kayaiyesi', 260, 530],
];

export class Ergenekon extends HaritaTemel {
  constructor() { super('Ergenekon'); this.bolgeAdi = 'Ergenekon'; }

  create() {
    this.zemin();
    this.kur({ genislik: GW, yukseklik: GH, baslangic: { x: 260, y: 1450 } });

    DUSMANLAR.forEach(([id, tur, x, y]) => {
      if (D().yenilenler.includes(id)) return;
      const img = this.add.image(x, y, tur).setOrigin(0.5, 1).setDepth(y);
      this.tweens.add({ targets: img, y: y - 4, duration: 700 + Math.random() * 400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      this.tetik(x - 40, y - 60, 80, 90, () => {
        this.diyalog.goster([{ kim: '', metin: YARATIKLAR[tur].giris }], () => this.dovus(tur, id));
      });
    });

    // Yaşlı Demirci ve ocak
    this.ocak(400, 1430);
    const demirci = this.add.image(340, 1460, 'temur').setOrigin(0.5, 1).setTint(0xb0a090).setDepth(1460);
    yazi(this, 340, 1402, 'Yaşlı Demirci', 11, '#f6d37a').setOrigin(0.5).setDepth(1461);
    this.kisi(demirci, () => (D().gorev?.koruk?.bitti
      ? [{ kim: 'Yaşlı Demirci', metin: 'Körükler hazır. Kapıdaki Bekçi\'yi geç, gerisini ocaklar halleder.' }]
      : [{ kim: 'Yaşlı Demirci', metin: 'Körük parçaları mağaranın üç ayrı köşesinde. Kurdun burnuna güven.' }]));

    // Ana görev: üç körük parçası
    this.toplama('koruk', 'Körük parçaları', [[470, 1190, 'koruk'], [55, 880, 'koruk'], [465, 560, 'koruk']], () => {
      this.diyalog.goster(KORUKLER_BULUNDU);
    });

    // Altay Ata'nın tamgası: duvar oyuğunda, Bozbörü yaklaşınca parıldar
    if (!D().bayrak.tamga) {
      this.tamga = this.add.image(70, 420, 'tamga').setOrigin(0.5, 1).setDepth(420).setAlpha(0.2);
      this.tamgaIsik = this.add.image(70, 395, 'parilti').setDepth(421).setVisible(false);
      this.tweens.add({ targets: this.tamgaIsik, angle: 90, scale: 1.4, duration: 600, yoyo: true, repeat: -1 });
      this.tetik(35, 385, 70, 60, () => {
        D().bayrak.tamga = true; kaydet();
        this.tamga.destroy(); this.tamgaIsik.destroy();
        this.diyalog.goster(TAMGA_BULUNDU);
      });
    }

    // Demir Bekçi, demir kapının önünde
    if (!D().yenilenler.includes('erg_bekci')) {
      const b = this.add.image(260, 250, 'bekci').setOrigin(0.5, 1).setDepth(250).setScale(1.4);
      this.tweens.add({ targets: b, scaleY: 1.44, duration: 1400, yoyo: true, repeat: -1 });
      this.tetik(170, 240, 180, 100, () => {
        if (!D().gorev?.koruk?.bitti) {
          this.temur.y += 40;
          return this.diyalog.goster(BEKCI_KORUK_YOK, () => { this.tetikler.forEach((t) => { if (!t.kuyu) t.aktif = true; }); });
        }
        this.diyalog.goster([{ kim: 'Demir Bekçi', metin: 'Bin yıldır kimse bu kapıya gelmedi. Geri dön, yoksa demire karışırsın!' }],
          () => this.dovus('bekci', 'erg_bekci'));
      });
    }

    this.karanlik();

    if (!D().bayrak.ergGiris) {
      D().bayrak.ergGiris = true; kaydet();
      this.diyalog.goster(ERGENEKON_GIRIS);
    }
    this.cameras.main.fadeIn(400);
  }

  // Karanlık örtü: Bozbörü'nün gözlerinin ışığı etrafı aydınlatır
  karanlik() {
    if (!this.textures.exists('isikFirca')) {
      const t = this.textures.createCanvas('isikFirca', 260, 260);
      const c = t.getContext();
      const grad = c.createRadialGradient(130, 130, 20, 130, 130, 130);
      grad.addColorStop(0, 'rgba(255,255,255,1)');
      grad.addColorStop(0.6, 'rgba(255,255,255,0.75)');
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = grad; c.fillRect(0, 0, 260, 260);
      t.refresh();
    }
    this.ortu = this.add.renderTexture(0, 0, W, H).setOrigin(0).setScrollFactor(0).setDepth(8000);
    this.firca = this.make.image({ key: 'isikFirca', add: false });
  }

  update(t, dt) {
    super.update(t, dt);
    if (this.tamgaIsik?.active) {
      const yakin = Phaser.Math.Distance.Between(this.boru.x, this.boru.y, 70, 420) < 160;
      this.tamgaIsik.setVisible(yakin);
      this.tamga.setAlpha(yakin ? 1 : 0.2);
    }
    if (this.ortu) {
      const cam = this.cameras.main;
      this.ortu.clear();
      this.ortu.fill(0x05040a, 0.9);
      const x = this.boru.x - cam.scrollX, y = this.boru.y - 20 - cam.scrollY;
      this.firca.setScale(1 + Math.sin(t / 400) * 0.04);
      this.ortu.erase(this.firca, x, y);
      // demirci ocağı da biraz ışık verir
      this.ortu.erase(this.firca, 400 - cam.scrollX, 1410 - cam.scrollY);
    }
  }

  ocak(x, y) {
    const g = this.add.graphics().setDepth(y);
    g.fillStyle(0x3a3540).fillRect(x - 22, y - 30, 44, 30);
    g.fillStyle(0x1a1520).fillRect(x - 12, y - 22, 24, 18);
    const alev = this.add.ellipse(x, y - 12, 14, 18, 0xff9a3a).setDepth(y + 1);
    this.tweens.add({ targets: alev, scaleY: 1.3, duration: 160, yoyo: true, repeat: -1 });
    this.engel(x - 24, y - 20, 48, 22);
  }

  zemin() {
    const g = this.add.graphics().setDepth(0);
    g.fillStyle(0x2a2622).fillRect(0, 0, GW, GH);
    const r = new Phaser.Math.RandomDataGenerator(['ergenekon']);
    for (let i = 0; i < 1100; i++) {
      g.fillStyle(r.pick([0x332e29, 0x231f1b, 0x3a342e, 0x2e2925]));
      g.fillRect(r.between(0, GW), r.between(0, GH), r.between(2, 6), r.between(2, 6));
    }
    // mağara yolu
    g.fillStyle(0x3d3730);
    for (let y = 0; y < GH; y += 7) g.fillEllipse(260 + Math.sin(y / 150) * 70, y, 70, 12);
    // demir damarları
    for (let i = 0; i < 60; i++) {
      const x = r.between(0, GW), y = r.between(0, GH);
      g.lineStyle(2, r.pick([0x5a5f66, 0x7a5a3a, 0x9aa0a8]), 0.7);
      g.lineBetween(x, y, x + r.between(-20, 20), y + r.between(-20, 20));
    }
    // sarkıt ve kayalar (engel)
    for (let i = 0; i < 70; i++) {
      const y = r.between(330, GH - 40), x = r.between(10, GW - 10);
      if (Math.abs(x - (260 + Math.sin(y / 150) * 70)) < 75) continue;
      if ([[470, 1190], [55, 880], [465, 560], [70, 420], [400, 1430]].some(([a, b]) => Math.abs(x - a) < 50 && Math.abs(y - b) < 50)) continue;
      const k = this.add.graphics().setDepth(y);
      const w = r.between(16, 30);
      k.fillStyle(r.pick([0x4a443d, 0x5a5f66, 0x3d3730])).fillTriangle(x - w / 2, y, x, y - w * 1.2, x + w / 2, y);
      this.engel(x - w / 3, y - 8, (w * 2) / 3, 10);
    }
    // demir dağın kapısı
    g.fillStyle(0x5a5f66).fillRect(0, 60, GW, 120);
    g.fillStyle(0x9aa0a8).fillRect(0, 60, GW, 6);
    g.fillStyle(0x3a3f46).fillRect(200, 90, 120, 90);
    g.lineStyle(3, 0x9aa0a8).strokeRect(200, 90, 120, 90);
    this.engel(0, 60, GW, 120);
  }
}
