import Phaser from 'phaser';
import { W, H, OFS, RENK, BASLIK, YAZI, yazi, sigdir, buton, imza, punto, yanda } from '../theme.js';
import { D, kaydet, sifirla } from '../state.js';
import { arkaPlan, canli } from '../arka.js';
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
        : { ad: 'Kılıç Sonu', satir: SON_KILIC, renk: 0xe8705a };

    this.cameras.main.setScroll(0, -OFS);
    // Altay'da şafak: güneş dağların ardından doğar, ışınlar, balballar (vektör, A7)
    arkaPlan(this, 'final', { tema: 'Safak', ufuk: 455, zemin: 466, tepe: 6, gunes: [W / 2, 300, 36], tohum: 31 });
    canli(this, { yildiz: 10, yildizAlt: 120 });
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
    this.tweens.add({ targets: perde, alpha: 0.66, duration: 900 });   // şafak manzarası (A7) perdenin ardından görünsün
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
    satirlar.forEach(([m, b0, r = '#f3e6c8', f]) => {
      const b = m ? punto(b0) : yanda(b0, 0);
      if (m) kap.add(sigdir(yazi(this, W / 2, y, m, b, r === '#c9b98f' ? yanda(r, '#ddcfa8') : r, { fontFamily: f || YAZI, fontStyle: f ? 'bold' : 'normal', align: 'center' }).setOrigin(0.5, 0).setShadow(0, 2, '#000000', 6, false, true), W - 24));
      y += b + yanda(14, 12);
    });
    this.tweens.add({ targets: kap, y: 44, duration: 5000, ease: 'Sine.out', onComplete: () => {
      if (!TUM_YOLDASLAR.every((t) => d.yoldaslar.includes(t))) {
        sigdir(yazi(this, W / 2, yanda(464, 426), 'Gizli bir son daha var: tüm yoldaşları topla.', 13, '#9fd0ef', { fontStyle: 'italic', align: 'center', ...yanda({}, { wordWrap: { width: W - 40 } }) }), W - 24).setOrigin(0.5).setDepth(12);
      }
      sigdir(yazi(this, W / 2, yanda(483, 481), 'Bozkır Sınavı açıldı: ana menüden 1923 dalgaya meydan oku.', 12, '#f6d37a', { fontStyle: 'italic', align: 'center', ...yanda({}, { wordWrap: { width: W - 40 } }) }), W - 24).setOrigin(0.5).setDepth(12);
      buton(this, W / 2, yanda(520, 533), 220, yanda(48, 44), 'Yeni Destan', () => { sifirla(); this.git('Otag'); }, { boyut: 17 }).setDepth(12);
      buton(this, W / 2 - yanda(64, 82), yanda(578, 585), yanda(120, 156), 40, 'Ana Menü', () => this.git('Menu'), { boyut: 14 }).setDepth(12);
      buton(this, W / 2 + yanda(64, 82), yanda(578, 585), yanda(120, 156), 40, '📣 Paylaş', () => paylas(
        `Kurt Yolu'nu bitirdim: ${this.son.ad}! ${d.yoldaslar.length}/${TUM_YOLDASLAR.length} yoldaş, ${(d.yigitler || []).length}/5 yiğit. Temür ile Bozbörü'nün destanı:`), { boyut: 14 }).setDepth(12);
      this.time.delayedCall(900, () => puanSor('final', this));
    } });
  }

  git(s) {
    this.cameras.main.fadeOut(400);
    this.time.delayedCall(420, () => this.scene.start(s));
  }
}
