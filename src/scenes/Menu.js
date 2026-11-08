import Phaser from 'phaser';
import { W, H, OFS, RENK, BASLIK, yazi, buton, imza } from '../theme.js';
import { D, kayitVar, yukle, sifirla } from '../state.js';
import { muzik, sesAcik, sesDegistir } from '../ses.js';
import { nasilOynanir, ayarlar, paylas } from '../rehber.js';
import { sinavAcikMi, sinavDurum, SON_DALGA } from './Sinav.js';

export class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    this.cameras.main.setScroll(0, -OFS);
    const g = this.add.graphics();
    g.fillStyle(0x0b0f24).fillRect(0, -OFS, W, OFS + 10);
    // gece göğü
    for (let i = 0; i < 32; i++) {
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(0x0b0f24), Phaser.Display.Color.ValueToColor(0x3b2614), 31, i);
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b)).fillRect(0, i * (H / 32), W, H / 32 + 1);
    }
    for (let i = 0; i < 70; i++) {
      const s = this.add.rectangle(Phaser.Math.Between(0, W), Phaser.Math.Between(0, 330), 2, 2, 0xffffff, Phaser.Math.FloatBetween(0.3, 1));
      this.tweens.add({ targets: s, alpha: 0.1, duration: Phaser.Math.Between(800, 2400), yoyo: true, repeat: -1 });
    }
    g.fillStyle(0xf3e6c8).fillCircle(280, 92, 26);
    g.fillStyle(0x0d1128).fillCircle(291, 86, 22);
    // Altay dağları
    g.fillStyle(0x1d2238).fillTriangle(-20, 420, 90, 250, 200, 420).fillTriangle(110, 420, 250, 220, 390, 420);
    g.fillStyle(0xdfe6ef).fillTriangle(250, 220, 228, 255, 272, 255).fillTriangle(90, 250, 74, 276, 106, 276);
    // bozkır tepesi
    g.fillStyle(0x24170c).fillEllipse(W / 2, 470, 520, 160);
    g.fillStyle(0x3b2614).fillRect(0, 470, W, 640 + OFS - 470);

    yazi(this, W / 2, 140, 'KURT YOLU', 50, '#f6d37a', { fontFamily: BASLIK, fontStyle: 'bold', stroke: '#24170c', strokeThickness: 6 }).setOrigin(0.5);
    yazi(this, W / 2, 190, 'Temür ile Bozbörü', 20, '#f3e6c8', { fontFamily: BASLIK, fontStyle: 'italic' }).setOrigin(0.5);

    const kurt = this.add.image(W / 2 + 36, 400, 'kurt').setOrigin(0.5, 1).setScale(1.3).setFlipX(true);
    this.add.image(W / 2 - 44, 400, 'temur').setOrigin(0.5, 1).setScale(1.3);
    this.tweens.add({ targets: kurt, y: 397, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    const devam = kayitVar();
    let onay = false;
    const yeni = buton(this, W / 2, 440, 220, 46, 'Yeni Destan', () => {
      if (devam && !onay) { onay = true; yeni.etiket.setText('Emin misin? Kayıt silinir'); yeni.etiket.setFontSize(14); return; }
      sifirla();
      this.basla();
    }, { boyut: 20 });
    const dv = buton(this, W / 2, 494, 220, 46, 'Devam Et', () => { yukle(); this.basla(); }, { boyut: 20 });
    dv.pasif(!devam);
    // Nasıl Oynanır, Ayarlar ve Arkadaşına öner (test ekibinin önerisi)
    const sesEtiket = () => sesBtn?.etiket.setText(sesAcik() ? '♪' : '✕');
    buton(this, W / 2 - 82, 594, 156, 36, '❓ Nasıl Oynanır', () => nasilOynanir(), { boyut: 14 });
    buton(this, W / 2 + 82, 594, 156, 36, '⚙ Ayarlar', () => ayarlar(sesEtiket), { boyut: 14 });
    // Bozkır Sınavı: finalden sonra açılır
    const sv = sinavDurum(), acik = sinavAcikMi();
    const svEtiket = !acik ? '🔒 Bozkır Sınavı · destanı bitir' : sv.bitti ? '✦ Bozkır Sınavı · Ak Börü' : sv.en ? `🐺 Bozkır Sınavı · ${sv.en}/${SON_DALGA}` : '🐺 Bozkır Sınavı';
    const sb = buton(this, W / 2, 545, 220, 38, svEtiket, () => {
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(420, () => this.scene.start('Sinav'));
    }, { boyut: 14 });
    sb.pasif(!acik);
    buton(this, 92, 28, 160, 36, '📣 Arkadaşına öner', () => paylas(), { boyut: 13 });

    imza(this, 640 + OFS - 18);

    muzik('menu');
    const sesBtn = buton(this, W - 34, 28, 48, 36, sesAcik() ? '♪' : '♪̸', () => { sesBtn.etiket.setText(sesDegistir() ? '♪' : '✕'); }, { boyut: 18 });
    sesBtn.etiket.setText(sesAcik() ? '♪' : '✕');
  }

  basla() {
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.time.delayedCall(420, () => {
      this.scene.start(D().bolge || 'Otag');
    });
  }
}
