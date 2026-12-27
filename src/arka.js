// Sahne arka planları (Phaser tarafı): vektör manzarayı tek yüksek çözünürlüklü dokuya çizer, ışıklı parçacıkları kurar.
// Bellek: aynı anda yalnız bir arka plan dokusu tutulur (telefonda GPU belleği şişmesin); aynı bölgede ikinci savaş aynı dokuyu kullanır.
import Phaser from 'phaser';
import { hdDoku, S } from './netlik.js';
import { W, H, OFS } from './theme.js';
import * as M from './cizim/sahne.js';

const P = { p_yildiz: [8, 8, M.pYildiz], p_kivilcim: [6, 6, M.pKivilcim], p_isik: [12, 12, M.pIsik], p_kar: [6, 6, M.pKar], p_alev: [20, 30, M.pAlev], p_kayan: [60, 4, M.pKayan] };
export function parcaciklariUret(scene) { for (const [a, [w, h, f]] of Object.entries(P)) hdDoku(scene, a, w, h, f); }

export function arkaPlan(scene, anahtar, o) {
  parcaciklariUret(scene);
  const tm = scene.textures, key = 'arka_' + anahtar + '_' + W + 'x' + H;   // telefon çevrilince eski ölçüdeki doku kullanılmasın
  tm.getTextureKeys().forEach((k) => { if (k.startsWith('arka_') && k !== key) tm.remove(k); });
  const tema = typeof o.tema === 'string' ? M.TEMA[o.tema] || M.TEMA.Otag : o.tema;
  hdDoku(scene, key, W, 640 + 2 * OFS, (g) => { g.translate(0, OFS); M.manzara(g, W, -OFS, 640 + OFS, { ...o, tema }); }, Math.max(1.5, Math.min(S, 3)));
  return scene.add.image(0, -OFS, key).setOrigin(0).setDepth(-10);
}

// Canlı katman: titreyen yıldızlar, kayan yıldız, kamp ateşi, kıvılcım, ateş böceği, kar
export function canli(scene, o) {
  const R = Phaser.Math;
  if (o.yildiz) {
    for (let i = 0; i < o.yildiz; i++) {
      const s = scene.add.image(R.Between(0, W), R.Between(-OFS, o.yildizAlt || 300), 'p_yildiz').setDepth(-9)
        .setScale(R.FloatBetween(0.4, 1)).setAlpha(R.FloatBetween(0.4, 1)).setBlendMode('ADD');
      scene.tweens.add({ targets: s, alpha: 0.12, duration: R.Between(900, 2600), yoyo: true, repeat: -1, delay: R.Between(0, 1500) });
    }
  }
  if (o.kayan) {
    const at = () => {
      const k = scene.add.image(R.Between(40, W), R.Between(-OFS, 120), 'p_kayan').setDepth(-9).setAngle(160).setAlpha(0).setBlendMode('ADD');
      scene.tweens.add({ targets: k, x: k.x - 140, y: k.y + 50, alpha: { from: 0.9, to: 0 }, duration: 900, ease: 'Sine.in', onComplete: () => k.destroy() });
    };
    scene.time.addEvent({ delay: 6500, loop: true, callback: at, startAt: 4000 });
  }
  if (o.ates) {
    const [x, y, s = 1] = o.ates;
    const a1 = scene.add.image(x, y + 1, 'p_alev').setOrigin(0.5, 1).setScale(s * 1.2).setDepth(-8).setBlendMode('ADD');
    const a2 = scene.add.image(x + 3 * s, y + 1, 'p_alev').setOrigin(0.5, 1).setScale(s * 0.8).setDepth(-8).setFlipX(true).setBlendMode('ADD');
    scene.tweens.add({ targets: a1, scaleY: s * 1.45, scaleX: s * 1.05, duration: 180, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    scene.tweens.add({ targets: a2, scaleY: s * 1.05, angle: 6, duration: 230, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    const isik = scene.add.image(x, y - 10 * s, 'p_kivilcim').setScale(14 * s).setAlpha(0.18).setDepth(-8).setBlendMode('ADD');
    scene.tweens.add({ targets: isik, alpha: 0.26, duration: 260, yoyo: true, repeat: -1 });
    scene.add.particles(x, y - 12 * s, 'p_kivilcim', { x: { min: -5, max: 5 }, speedY: { min: -60, max: -25 }, speedX: { min: -12, max: 12 },
      lifespan: { min: 700, max: 1500 }, scale: { start: 0.9, end: 0 }, alpha: { start: 1, end: 0 }, frequency: 140, blendMode: 'ADD' }).setDepth(-7);
  }
  if (o.kivilcim) {
    scene.add.particles(0, o.kivilcim[1], 'p_kivilcim', { x: { min: 0, max: W }, speedY: { min: -40, max: -15 }, speedX: { min: -10, max: 10 },
      lifespan: 4000, scale: { start: 0.8, end: 0.1 }, alpha: { start: 0.9, end: 0 }, frequency: 220, blendMode: 'ADD' }).setDepth(-9);
  }
  if (o.bocek) {
    for (let i = 0; i < o.bocek; i++) {
      const b = scene.add.image(R.Between(10, W - 10), R.Between(o.bocekY[0], o.bocekY[1]), 'p_isik').setScale(0.5).setAlpha(0).setDepth(-8).setBlendMode('ADD');
      const gez = () => scene.tweens.add({ targets: b, x: R.Clamp(b.x + R.Between(-50, 50), 5, W - 5), y: R.Clamp(b.y + R.Between(-30, 30), o.bocekY[0], o.bocekY[1]),
        alpha: { from: 0.1, to: 0.9 }, duration: R.Between(1600, 3000), yoyo: true, onComplete: gez });
      scene.time.delayedCall(R.Between(0, 2000), gez);
    }
  }
  if (o.kar) {
    scene.add.particles(0, -OFS - 10, 'p_kar', { x: { min: -20, max: W + 20 }, speedY: { min: 18, max: 45 }, speedX: { min: -14, max: 6 },
      lifespan: 16000, scale: { min: 0.3, max: 0.9 }, alpha: { min: 0.5, max: 0.95 }, frequency: 180 }).setDepth(-8);
  }
}

// Savaş ve Bozkır Sınavı için bölge seçenekleri (düşman y=250'de durur, arena gölgesi 258)
export const SAVAS_CANLI = {
  Orman: { bocek: 8, bocekY: [40, 250] }, Idil: { bocek: 4, bocekY: [150, 250] }, Ural: { kar: true },
  Ergenekon: { kivilcim: [0, 300] }, Altay: { yildiz: 18, yildizAlt: 160 }, Otag: {},
};
export function savasArka(scene, bolge, tohum = 7) {
  const b = M.TEMA[bolge] && bolge !== 'Menu' && bolge !== 'Safak' ? bolge : 'Otag';
  const o = { tema: b, ufuk: 214, zemin: 226, tepe: 6, arena: [W / 2, 258, 120], ustKarart: 90, altKarart: 290, tohum,
    ay: [W * 0.84, 100, 13], gunes: [W * 0.76, 150, 22] };   // ay can/öfke çubuklarının (y 42–72) altında kalsın
  const img = arkaPlan(scene, 'savas_' + b, o);
  canli(scene, SAVAS_CANLI[b] || {});
  return img;
}
