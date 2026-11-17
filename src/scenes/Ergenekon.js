import Phaser from 'phaser';
import { HaritaTemel } from './HaritaTemel.js';
import { ergenekonSanatHazirla, ergenekonZemini } from '../harita/ergenekonSanat.js';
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
    this.tuccar(160, 1400);                                  // seyyar tüccar (akçe → erzak, teçhizat)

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
    const demirci = this.add.image(340, 1460, 'k_demirci').setOrigin(0.5, 1).setDepth(1460);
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

  // Karanlık örtü: Bozbörü'nün gözlerinin ışığı etrafı aydınlatır.
  // Not (A8, Kasım 2026): eskiden renderTexture + erase idi; netlik.js tuvali S kat büyütünce (telefonda S=3)
  // RenderTexture çerçeve tamponu bütün sahneyi karartıyordu. Şimdi yarım çözünürlüklü 2D tuval: her karede
  // koyu örtü + 'destination-out' ile yumuşak ışık delikleri; yumuşak degrade olduğu için yarım çözünürlük fark ettirmez.
  karanlik() {
    const K = 2, tw = Math.ceil(W / K), th = Math.ceil(H / K);
    if (this.textures.exists('ergOrtu')) this.textures.remove('ergOrtu');
    this.ortuDoku = this.textures.createCanvas('ergOrtu', tw, th);
    this.ortuDoku.setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.ortuK = K;
    this.ortu = this.add.image(0, 0, 'ergOrtu').setOrigin(0).setScale(K).setScrollFactor(0).setDepth(8000);
    this.events.once('shutdown', () => { this.ortu = null; });
  }

  isikDelik(c, x, y, olcek) {
    const K = this.ortuK, r = 130 * olcek / K;
    x /= K; y /= K;
    const g = c.createRadialGradient(x, y, 20 * olcek / K, x, y, r);
    g.addColorStop(0, 'rgba(0,0,0,1)');
    g.addColorStop(0.6, 'rgba(0,0,0,0.75)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }

  update(t, dt) {
    super.update(t, dt);
    if (this.tamgaIsik?.active) {
      const yakin = Phaser.Math.Distance.Between(this.boru.x, this.boru.y, 70, 420) < 160;
      this.tamgaIsik.setVisible(yakin);
      this.tamga.setAlpha(yakin ? 1 : 0.2);
    }
    if (this.ortu) {
      const cam = this.cameras.main, c = this.ortuDoku.getContext();
      c.globalCompositeOperation = 'source-over';
      c.clearRect(0, 0, this.ortuDoku.width, this.ortuDoku.height);
      c.fillStyle = 'rgba(5,4,10,0.9)';
      c.fillRect(0, 0, this.ortuDoku.width, this.ortuDoku.height);
      c.globalCompositeOperation = 'destination-out';
      this.isikDelik(c, this.boru.x - cam.scrollX, this.boru.y - 20 - cam.scrollY, 1 + Math.sin(t / 400) * 0.04);
      // demirci ocağı da biraz ışık verir
      this.isikDelik(c, 400 - cam.scrollX, 1410 - cam.scrollY, 1);
      c.globalCompositeOperation = 'source-over';
      this.ortuDoku.refresh();
    }
  }

  ocak(x, y) {
    this.add.ellipse(x + 4, y + 2, 60, 12, 0x000000, 0.35).setDepth(1);
    this.add.image(x, y + 2, 'e_ocak').setOrigin(0.5, 1).setDepth(y);
    this.add.image(x + 42, y + 12, 'e_ors').setOrigin(0.5, 1).setDepth(y + 14);
    const alev = this.add.ellipse(x, y - 12, 14, 18, 0xff9a3a).setDepth(y + 1);
    this.tweens.add({ targets: alev, scaleY: 1.3, duration: 160, yoyo: true, repeat: -1 });
    this.engel(x - 24, y - 20, 48, 22);
  }

  zemin() {
    const yolX = (y) => 260 + Math.sin(y / 150) * 70;
    ergenekonSanatHazirla(this);
    this.add.image(0, 0, ergenekonZemini(this, GW, GH, yolX)).setOrigin(0).setDepth(0);
    const r = new Phaser.Math.RandomDataGenerator(['ergenekon']);
    // sarkıt ve kayalar (engel)
    for (let i = 0; i < 70; i++) {
      const y = r.between(330, GH - 40), x = r.between(10, GW - 10);
      if (Math.abs(x - yolX(y)) < 75) continue;
      if ([[470, 1190], [55, 880], [465, 560], [70, 420], [400, 1430]].some(([a, b]) => Math.abs(x - a) < 50 && Math.abs(y - b) < 50)) continue;
      const w = r.between(16, 30);
      this.add.ellipse(x + 3, y + 1, w + 10, 8, 0x000000, 0.35).setDepth(1);
      this.add.image(x, y + 3, 'e_kaya' + (w < 21 ? 0 : w < 26 ? 1 : 2)).setOrigin(0.5, 1).setDepth(y).setFlipX(r.frac() < 0.5);
      this.engel(x - w / 3, y - 8, (w * 2) / 3, 10);
    }
    this.engel(0, 60, GW, 120);
  }
}
