import Phaser from 'phaser';
import { W, H } from './theme.js';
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
kumandaBaslat();
