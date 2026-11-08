import Phaser from 'phaser';
import { W, H, OFS, RENK, BASLIK, YAZI, yazi, buton, imza } from '../theme.js';
import { D, kaydet, sifirla } from '../state.js';
import { Diyalog } from '../dialog.js';
import { SFX, muzik } from '../ses.js';
import { SON_GIZLI, SON_TORE, SON_KILIC } from '../data/diyaloglar.js';
import { adKoy } from '../data/korkut.js';
import { YOLDAS_ADI, TUM_YOLDASLAR } from '../data/yaratiklar.js';
import { puanSor, paylas } from '../rehber.js';
import { sinavAc } from './Sinav.js';

export class Final extends Phaser.Scene {
  constructor() { super('Final'); }

  create() {
    muzik('final'); SFX.kurt();
    const d = D();
    const gizli = TUM_YOLDASLAR.every((y) => d.yoldaslar.includes(y));
    const tore = d.bayrak.karacorYol === 'tore';
    this.son = gizli ? { ad: 'Kılavuz Sonu', satir: SON_GIZLI, renk: 0x9fd0ef }
      : tore ? { ad: 'Töre Sonu', satir: SON_TORE, renk: 0xe0a83a }
        : { ad: 'Kılıç Sonu', satir: SON_KILIC, renk: 0xb83a2b };

    this.cameras.main.setScroll(0, -OFS);
    // Altay'da şafak
    const g = this.add.graphics();
    g.fillStyle(0x2c2440).fillRect(0, -OFS, W, OFS + 10);
    for (let i = 0; i < 32; i++) {
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(0x2c2440), Phaser.Display.Color.ValueToColor(0xf0a860), 31, i);
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b)).fillRect(0, i * 14, W, 15);
    }
    g.fillStyle(0xf6d37a).fillCircle(W / 2, 420, 46);
    g.fillStyle(0x1d2238).fillTriangle(-40, 470, 120, 300, 280, 470).fillTriangle(100, 470, 270, 260, 440, 470);
    g.fillStyle(0xdfe6ef).fillTriangle(270, 260, 248, 292, 292, 292);
    g.fillStyle(0x24202e).fillRect(0, 460, W, 640 + OFS - 460);

    const kurt = this.add.image(220, 470, 'b_kurt').setOrigin(0.5, 1).setScale(0.75).setFlipX(true).setTint(0xf4f8ff);
    this.add.image(150, 470, 'b_temur').setOrigin(0.5, 1).setScale(0.6);
    this.add.image(100, 470, 'b_temur').setOrigin(0.5, 1).setScale(0.6).setTint(0x8fb4e0);
    if (gizli) {
      TUM_YOLDASLAR.forEach((t, i) => {
        this.add.image(32 + (i % 6) * 59, i < 6 ? 520 : 580, t).setOrigin(0.5, 1).setScale(0.8);
      });
    }
    this.tweens.add({ targets: kurt, y: 466, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    this.diyalog = new Diyalog(this);
    this.cameras.main.fadeIn(800);

    if (d.bayrak.final) return this.jenerik();
    const korkut = this.add.image(-40, 470, 'b_korkut').setOrigin(0.5, 1).setScale(0.6);
    const adSatir = adKoy(gizli ? 'gizli' : tore ? 'tore' : 'kilic');
    this.diyalog.goster(this.son.satir, () => {
      this.tweens.add({ targets: korkut, x: 46, duration: 1200, ease: 'Sine.out' });
      SFX.kopuzEzgi();
      this.time.delayedCall(1300, () => this.diyalog.goster(adSatir, () => this.finalBitti()));
    });
  }

  finalBitti() {
    const d = D();
    d.bayrak.final = true; d.bolge = 'Final'; kaydet();
    sinavAc();
    this.jenerik();
  }

  jenerik() {
    const d = D();
    const perde = this.add.rectangle(0, 0, W, H, 0x120d08, 1).setOrigin(0).setDepth(10).setAlpha(0).setScrollFactor(0);
    this.tweens.add({ targets: perde, alpha: 0.88, duration: 900 });
    const satirlar = [
      ['KURT YOLU', 34, '#f6d37a', BASLIK],
      ['Temür ile Bozbörü', 18, '#f3e6c8', BASLIK],
      ['', 12],
      [this.son.ad, 22, '#' + this.son.renk.toString(16).padStart(6, '0'), BASLIK],
      ['', 12],
      [`Bağışlanan: ${d.tore}   Yenilen: ${d.kilic}`, 17],
      [`Yoldaşlar: ${d.yoldaslar.length} / ${TUM_YOLDASLAR.length}   Yiğitler: ${(d.yigitler || []).length} / 5`, 16],
      ['', 12],
      ['Altınorda diyarı yeniden özgür.', 17, '#c9b98f'],
      ['Her merhamet bir kapı açar.', 17, '#c9b98f'],
      ['Bu boyu Dede Korkut düzdü, koştu.', 15, '#c9b98f'],
      ['', 16],
      ['Bir Mr. Anduv! yapımıdır.', 19, '#e0a83a', BASLIK],
    ];
    const kap = this.add.container(0, H + 20).setDepth(11);
    let y = 0;
    satirlar.forEach(([m, b, r = '#f3e6c8', f]) => {
      if (m) kap.add(yazi(this, W / 2, y, m, b, r, { fontFamily: f || YAZI, fontStyle: f ? 'bold' : 'normal', align: 'center' }).setOrigin(0.5, 0));
      y += b + 14;
    });
    this.tweens.add({ targets: kap, y: 60, duration: 5000, ease: 'Sine.out', onComplete: () => {
      if (!TUM_YOLDASLAR.every((t) => d.yoldaslar.includes(t))) {
        yazi(this, W / 2, 470, 'Gizli bir son daha var: tüm yoldaşları topla.', 13, '#9fd0ef', { fontStyle: 'italic' }).setOrigin(0.5).setDepth(12);
      }
      yazi(this, W / 2, 492, 'Bozkır Sınavı açıldı: ana menüden 1923 dalgaya meydan oku.', 12, '#f6d37a', { fontStyle: 'italic' }).setOrigin(0.5).setDepth(12);
      buton(this, W / 2, 520, 220, 48, 'Yeni Destan', () => { sifirla(); this.git('Otag'); }, { boyut: 17 }).setDepth(12);
      buton(this, W / 2 - 64, 578, 120, 40, 'Ana Menü', () => this.git('Menu'), { boyut: 14 }).setDepth(12);
      buton(this, W / 2 + 64, 578, 120, 40, '📣 Paylaş', () => paylas(
        `Kurt Yolu'nu bitirdim: ${this.son.ad}! ${d.yoldaslar.length}/${TUM_YOLDASLAR.length} yoldaş, ${(d.yigitler || []).length}/5 yiğit. Temür ile Bozbörü'nün destanı:`), { boyut: 14 }).setDepth(12);
      this.time.delayedCall(900, () => puanSor('final', this));
    } });
  }

  git(s) {
    this.cameras.main.fadeOut(400);
    this.time.delayedCall(420, () => this.scene.start(s));
  }
}
