import { W, H, RENK, yazi, yanda } from './theme.js';
import { SFX } from './ses.js';

// Ekranın altında, dokundukça ilerleyen diyalog kutusu
export class Diyalog {
  constructor(scene) {
    this.scene = scene;
    this.acik = false;
    const kh = this.kutuH = yanda(150, 200);
    this.kap = scene.add.container(0, H - kh - 12).setDepth(10000).setScrollFactor(0).setVisible(false);
    const g = scene.add.graphics();
    g.fillStyle(0x1a110a, 0.94).fillRoundedRect(10, 0, W - 20, kh, 10);
    g.lineStyle(2, RENK.altin, 1).strokeRoundedRect(10, 0, W - 20, kh, 10);
    this.isim = yazi(scene, 24, 10, '', 15, '#f6d37a', { fontStyle: 'bold' });
    this.metin = yazi(scene, 24, yanda(34, 40), '', 15, '#f3e6c8', { wordWrap: { width: W - 52 }, lineSpacing: 4 });
    this.ok = yazi(scene, W - yanda(34, 42), kh - yanda(26, 34), '▼', 14, '#e0a83a');
    this.kap.add([g, this.isim, this.metin, this.ok]);
    scene.tweens.add({ targets: this.ok, alpha: 0.2, duration: 500, yoyo: true, repeat: -1 });

    // Tüm ekranı kaplayan dokunma alanı
    this.alan = scene.add.zone(0, 0, W, H).setOrigin(0).setScrollFactor(0).setDepth(9999).setInteractive();
    this.alan.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); this.ilerle(); });
    this.alan.disableInteractive();
  }

  goster(satirlar, bitince) {
    this.satirlar = satirlar.slice();
    this.bitince = bitince;
    this.acik = true;
    this.kap.setVisible(true);
    this.alan.setInteractive();
    this.sonraki();
  }

  sonraki() {
    const s = this.satirlar.shift();
    if (!s) return this.kapat();
    this.isim.setText(s.kim || '');
    this.tam = window.DIL ? window.DIL.t(s.metin) : s.metin;   // dil: yazı daktilo gibi akmadan önce çevrilir
    this.i = 0;
    this.metin.setText('');
    this.yaziyor = true;
    this.zam?.remove();
    this.zam = this.scene.time.addEvent({
      delay: 22, repeat: this.tam.length - 1,
      callback: () => {
        this.i++;
        this.metin.setText(this.tam.slice(0, this.i));
        if (this.i % 2 === 0 && this.tam[this.i - 1] !== ' ') SFX.tik();
        if (this.i >= this.tam.length) this.yaziyor = false;
      },
    });
  }

  ilerle() {
    if (!this.acik) return;
    if (!this.yaziyor) SFX.tik();
    if (this.yaziyor) {
      this.zam?.remove();
      this.metin.setText(this.tam);
      this.yaziyor = false;
      return;
    }
    this.sonraki();
  }

  kapat() {
    this.acik = false;
    this.kap.setVisible(false);
    this.alan.disableInteractive();
    const f = this.bitince;
    this.bitince = null;
    // Aynı dokunuşun haritaya geçmemesi için bir kare bekle
    this.scene.time.delayedCall(60, () => f && f());
  }
}
