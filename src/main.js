import Phaser from 'phaser';
import { W, H, olcuYenile, donduMu } from './theme.js';
import { Boot } from './scenes/Boot.js';
import { Menu } from './scenes/Menu.js';
import { Otag } from './scenes/Otag.js';
import { Orman } from './scenes/Orman.js';
import { Savas } from './scenes/Savas.js';
import { BolumSonu } from './scenes/BolumSonu.js';
import { Ural } from './scenes/Ural.js';
import { Altay } from './scenes/Altay.js';
import { Final } from './scenes/Final.js';
import { Idil } from './scenes/Idil.js';
import { Kizilkum } from './scenes/Kizilkum.js';
import { Ergenekon } from './scenes/Ergenekon.js';
import { Sinav } from './scenes/Sinav.js';
import { kumandaBaslat } from './kumanda.js';
import { netlikKur } from './netlik.js';
import { tamSesi } from './rehber.js';
import { SFX } from './ses.js';

tamSesi(() => SFX.gorevBitti());

netlikKur();

// Dil paketi (public/dil.js): Phaser yazıları satırlara bölünmeden önce bütün olarak çevrilir
if (window.DIL) {
  const T = Phaser.GameObjects.Text.prototype, asil = T.setText;
  T.setText = function (v) {
    if (window.DIL.kod !== 'en') return asil.call(this, v);
    if (typeof v === 'string') v = window.DIL.t(v);
    else if (Array.isArray(v)) v = v.map((x) => window.DIL.t(String(x)));
    return asil.call(this, v);
  };
}

const oyun = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'oyun',
  width: W,
  height: H,
  backgroundColor: '#120d08',
  pixelArt: true,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  input: { activePointers: 2 },
  scene: [Boot, Menu, Otag, Orman, Idil, Ural, Kizilkum, Ergenekon, Altay, Savas, BolumSonu, Final, Sinav],
});

window.__oyun = oyun; // test için

// Telefon çevrilince: her sahne kurulmadan hemen önce ölçü yenilenir. Ana menü ve harita hemen yeniden kurulur (harita, dövüşten
// dönüşteki gibi aynı yerde); dövüş, sınav ve bölüm sonu yarıda kesilmez, bir sonraki sahnede uyar.
const baslat = oyun.scene.start;
oyun.scene.start = function (...a) {
  if (olcuYenile()) { oyun.config.width = W; oyun.config.height = H; oyun.scale.setGameSize(W, H); window.dispatchEvent(new Event('resize')); }
  return baslat.apply(this, a);
};
setInterval(() => {
  if (!donduMu() || document.querySelector('.kr-perde,.vtPerde,.wkPerde,#dilSoru,#bilOrtak')) return;
  const s = oyun.scene.getScenes(true)[0];
  if (s?.scene.key === 'Menu') s.scene.restart();
  else if (s?.yerindeKur) s.yerindeKur();
}, 400);
kumandaBaslat();
