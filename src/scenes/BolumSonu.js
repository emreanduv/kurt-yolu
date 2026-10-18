import Phaser from 'phaser';
import { W, H, OFS, RENK, BASLIK, yazi, buton, imza } from '../theme.js';
import { D, kaydet } from '../state.js';
import { Diyalog } from '../dialog.js';
import {
  BUYUME, BOLUM_SONU_TORE, BOLUM_SONU_KILIC,
  BOLUM2_SONU_TORE, BOLUM2_SONU_KILIC, RUYA_ALTAY_ATA,
} from '../data/diyaloglar.js';
import { YOLDAS_ADI } from '../data/yaratiklar.js';

// Bölüm sonları: hikâye, ödüller (can, güç) ve sonraki bölgeye geçiş
const BOLUMLER = {
  1: { ad: 'Kayın Ormanı', sonraki: 'Ural', sonrakiAd: 'Ural Dağları', maxCan: 40, guc: 1.3 },
  2: { ad: 'Ural Dağları', sonraki: 'Altay', sonrakiAd: 'Altay Dağları', maxCan: 50, guc: 1.6 },
};

export class BolumSonu extends Phaser.Scene {
  constructor() { super('BolumSonu'); }

  init(data) { this.bolum = data?.bolum || 1; }

  create() {
    this.cameras.main.setScroll(0, -OFS);
    const g = this.add.graphics();
    const gok = this.bolum === 1 ? 0x0b0f24 : 0x1c2a3a;
    g.fillStyle(gok).fillRect(0, -OFS, W, H);
    for (let i = 0; i < 60; i++) this.add.rectangle(Phaser.Math.Between(0, W), Phaser.Math.Between(0, 380), 2, 2, 0xffffff, Math.random());
    g.fillStyle(0x1d2238).fillTriangle(-20, 440, 120, 260, 260, 440).fillTriangle(140, 440, 280, 230, 420, 440);
    g.fillStyle(0xdfe6ef).fillTriangle(280, 230, 258, 262, 302, 262);
    if (this.bolum === 2) g.fillStyle(0xdfe6ef).fillTriangle(120, 260, 98, 292, 142, 292);
    g.fillStyle(this.bolum === 1 ? 0x24170c : 0xcfdbe6).fillRect(0, 430, W, 640 + OFS - 430);
    // kamp ateşi
    const ates = this.add.ellipse(80, 430, 16, 24, 0xe0602a).setOrigin(0.5, 1);
    this.tweens.add({ targets: ates, scaleY: 1.3, duration: 200, yoyo: true, repeat: -1 });

    this.temur = this.add.image(140, 430, 'b_temur').setOrigin(0.5, 1).setScale(0.6);
    this.boru = this.add.image(230, 430, D().borubuyudu ? 'b_kurt' : 'b_yavru').setOrigin(0.5, 1)
      .setScale(D().borubuyudu ? 0.75 : 0.7).setFlipX(true);
    if (D().bayrak.akboru) this.boru.setTint(0xf4f8ff);
    this.diyalog = new Diyalog(this);
    this.cameras.main.fadeIn(500);

    if (D().bayrak['bolum' + this.bolum]) return D().bolge === 'BolumSonu' ? this.bitir(0) : this.ozet();

    if (this.bolum === 1) {
      const once = D().bayrak.tepegozYol === 'tore' ? BOLUM_SONU_TORE : BOLUM_SONU_KILIC;
      this.diyalog.goster(once, () => this.buyume());
    } else {
      const tore = D().bayrak.bahadirYol === 'tore';
      this.diyalog.goster(tore ? BOLUM2_SONU_TORE : BOLUM2_SONU_KILIC, () => {
        this.diyalog.goster(RUYA_ALTAY_ATA, () => this.bitir(tore ? 5 : 0));
      });
    }
  }

  buyume() {
    const isik = this.add.rectangle(0, 0, W, H, 0xdff2ff, 1).setOrigin(0).setScrollFactor(0).setAlpha(0);
    this.tweens.add({ targets: this.boru, scale: 1.1, duration: 1200, yoyo: true, repeat: 1 });
    this.tweens.add({ targets: isik, alpha: 0.9, duration: 1400, delay: 1200, yoyo: true, onYoyo: () => {
      this.boru.setTexture('b_kurt').setScale(0.75);
      D().borubuyudu = true;
    } });
    this.time.delayedCall(4200, () => {
      isik.destroy();
      this.diyalog.goster(BUYUME, () => this.bitir(0));
    });
  }

  // Ödülleri ver, sonraki bölgeye geçişi kaydet
  bitir(ekCan) {
    const d = D(), b = BOLUMLER[this.bolum];
    d.bayrak['bolum' + this.bolum] = true;
    d.maxCan = Math.max(d.maxCan, b.maxCan + ekCan);
    d.can = d.maxCan;
    d.kimiz = Math.max(d.kimiz, 3) + 1;
    d.guc = Math.max(d.guc || 1, b.guc);
    d.bolge = b.sonraki;
    d.konum = null;
    kaydet();
    this.tweens.add({ targets: this.temur, x: this.boru.x, y: 395, duration: 600, onComplete: () => this.ozet() });
  }

  ozet() {
    const d = D(), b = BOLUMLER[this.bolum];
    this.temur.setPosition(this.boru.x, 395);
    const p = this.add.graphics();
    p.fillStyle(0x1a110a, 0.94).fillRoundedRect(20, 40, W - 40, 250, 12);
    p.lineStyle(2, RENK.altin).strokeRoundedRect(20, 40, W - 40, 250, 12);
    yazi(this, W / 2, 66, `${this.bolum}. BÖLÜM TAMAMLANDI`, 20, '#f6d37a', { fontFamily: BASLIK, fontStyle: 'bold' }).setOrigin(0.5);
    yazi(this, W / 2, 96, b.ad, 15, '#c9b98f', { fontStyle: 'italic' }).setOrigin(0.5);
    const yol = d.tore >= d.kilic ? 'Töre yolu' : 'Kılıç yolu';
    const ys = d.yoldaslar.length ? d.yoldaslar.map((i) => YOLDAS_ADI[i]).join(', ') : 'Yok';
    yazi(this, 40, 122, `Bağışlanan: ${d.tore}   Yenilen: ${d.kilic}\nYolun: ${yol}\nYoldaşlar: ${ys}\nCan: ${d.maxCan}   Güç: ×${d.guc.toFixed(1)}`, 15, '#f3e6c8',
      { lineSpacing: 8, wordWrap: { width: W - 80 } });

    buton(this, W / 2, 500, 250, 52, `Devam: ${b.sonrakiAd}`, () => {
      this.cameras.main.fadeOut(400);
      this.time.delayedCall(420, () => this.scene.start(b.sonraki));
    }, { boyut: 17 });
    buton(this, W / 2, 562, 160, 40, 'Ana Menü', () => {
      this.cameras.main.fadeOut(400);
      this.time.delayedCall(420, () => this.scene.start('Menu'));
    }, { boyut: 14 });
    imza(this, 640 + OFS - 18);
  }
}
