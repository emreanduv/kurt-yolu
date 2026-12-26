import Phaser from 'phaser';
import { W, H, OFS, RENK, BASLIK, yazi, buton, imza } from '../theme.js';
import { D, kayitVar, yukle, sifirla } from '../state.js';
import { arkaPlan, canli } from '../arka.js';
import { muzik, sesAcik, sesDegistir } from '../ses.js';
import { nasilOynanir, ayarlar, paylas, tamSurumEkrani } from '../rehber.js';
import { kilitliMi, tamAlinabilir, sessizKontrol } from '../tamsurum.js';
import { sinavAcikMi, sinavDurum, SON_DALGA } from './Sinav.js';

export class Menu extends Phaser.Scene {
  constructor() { super('Menu'); }
  create() {
    this.cameras.main.setScroll(0, -OFS);
    // Altay eteğinde gece: Kuş Yolu, hilal, karlı dağlar, uzakta oba ve kamp ateşi (vektör, A7)
    arkaPlan(this, 'menu', { tema: 'Menu', ufuk: 330, zemin: 398, tepe: 40, ay: [W - 80, 92, 24], tohum: 11 });
    canli(this, { yildiz: 26, yildizAlt: 280, kayan: true });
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
    if (devam) this.__odak = dv;   // kumandada A, A kaydı silmesin: kayıt varken seçim "Devam Et"te başlar
    // Nasıl Oynanır, Ayarlar ve Arkadaşına öner (test ekibinin önerisi)
    const sesEtiket = () => sesBtn?.etiket.setText(sesAcik() ? '♪' : '✕');
    buton(this, W / 2 - 82, 594, 156, 36, '❓ Nasıl Oynanır', () => nasilOynanir(), { boyut: 14 });
    buton(this, W / 2 + 82, 594, 156, 36, '⚙ Ayarlar', () => ayarlar(sesEtiket), { boyut: 14 });
    // Bozkır Sınavı: baştan açık, ilk 38 dalga ücretsiz (38 kuralı)
    const sv = sinavDurum(), acik = sinavAcikMi();
    const svEtiket = !acik ? '🔒 Bozkır Sınavı · destanı bitir' : sv.bitti ? '✦ Bozkır Sınavı · Ak Börü' : sv.en ? `🐺 Bozkır Sınavı · ${sv.en}/${SON_DALGA}` : '🐺 Bozkır Sınavı';
    const sb = buton(this, W / 2, 545, 220, 38, svEtiket, () => {
      this.cameras.main.fadeOut(400, 0, 0, 0);
      this.time.delayedCall(420, () => this.scene.start('Sinav'));
    }, { boyut: 14 });
    sb.pasif(!acik);
    // Tam Sürüm her zaman bulunabilsin (inceleyici de görsün): ana menüde ★ Tam Sürüm
    if (tamAlinabilir()) {
      const sol = 176, sag = W - 62, gen = Math.min(132, sag - sol);
      buton(this, (sol + sag) / 2, 28, gen, 36, '★ Tam Sürüm', () => tamSurumEkrani({ kapat: () => this.scene.restart() }), { boyut: 13 });
    }
    sessizKontrol();
    buton(this, 92, 28, 160, 36, '📣 Arkadaşına öner', () => paylas(), { boyut: 13 });

    imza(this, 640 + OFS - 18);

    muzik('menu');
    const sesBtn = buton(this, W - 34, 28, 48, 36, sesAcik() ? '♪' : '♪̸', () => { sesBtn.etiket.setText(sesDegistir() ? '♪' : '✕'); }, { boyut: 18 });
    sesBtn.etiket.setText(sesAcik() ? '♪' : '✕');
  }

  basla() {
    if (kilitliMi(D().bolge)) return tamSurumEkrani({ sonra: () => this.basla(), kapat: () => {} });
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.time.delayedCall(420, () => {
      this.scene.start(D().bolge || 'Otag');
    });
  }
}
