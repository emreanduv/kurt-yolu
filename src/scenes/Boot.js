import Phaser from 'phaser';
import { dokulariUret, efektleriUret } from '../sprites.js';

export class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    dokulariUret(this);
    const g = this.make.graphics({ x: 0, y: 0, add: false });
    // ok
    g.fillStyle(0xd08a4a).fillRect(0, 3, 22, 2);
    g.fillStyle(0xe9e6dc).fillTriangle(22, 0, 28, 4, 22, 8);
    g.fillStyle(0xb83a2b).fillRect(0, 1, 4, 6);
    g.generateTexture('ok', 28, 8); g.clear();
    // yaprak
    g.fillStyle(0x77a64f).fillEllipse(6, 5, 12, 8);
    g.lineStyle(1, 0x3f6b2a).lineBetween(1, 5, 11, 5);
    g.generateTexture('yaprak', 12, 10); g.clear();
    // tüy (karakuş)
    g.fillStyle(0x2b2b33).fillTriangle(0, 6, 18, 0, 18, 12);
    g.fillStyle(0x45454f).fillTriangle(4, 6, 18, 3, 18, 9);
    g.generateTexture('tuy', 18, 12); g.clear();
    // kök
    g.fillStyle(0x5a3a20).fillTriangle(0, 60, 7, 0, 14, 60);
    g.fillStyle(0x7a5230).fillTriangle(4, 60, 7, 10, 10, 60);
    g.generateTexture('kok', 14, 60); g.clear();
    // kaya
    g.fillStyle(0x6d6a63).fillCircle(13, 13, 13);
    g.fillStyle(0x8f8b82).fillCircle(9, 9, 6);
    g.generateTexture('kaya', 26, 26); g.clear();
    // kar tanesi
    g.fillStyle(0xffffff).fillRect(4, 0, 2, 10).fillRect(0, 4, 10, 2);
    g.fillStyle(0xdff2ff).fillRect(1, 1, 2, 2).fillRect(7, 7, 2, 2).fillRect(7, 1, 2, 2).fillRect(1, 7, 2, 2);
    g.generateTexture('karT', 10, 10); g.clear();
    // zehirli yılan başı
    g.fillStyle(0x4e7d3a).fillCircle(7, 7, 7);
    g.fillStyle(0x9ad04a).fillCircle(5, 5, 3);
    g.fillStyle(0xe04a3a).fillRect(12, 6, 4, 2);
    g.generateTexture('zehirT', 16, 14); g.clear();
    // alev topu
    g.fillStyle(0xe0602a).fillCircle(9, 9, 9);
    g.fillStyle(0xf6b04a).fillCircle(9, 10, 5);
    g.fillStyle(0xfff2c0).fillCircle(9, 11, 2);
    g.generateTexture('alevT', 18, 18); g.clear();
    // Erlik gölgesi küresi
    g.fillStyle(0x3a2f52).fillCircle(9, 9, 9);
    g.fillStyle(0x6a4a9a).fillCircle(9, 9, 5);
    g.fillStyle(0xe04a3a).fillRect(5, 7, 2, 2).fillRect(11, 7, 2, 2);
    g.generateTexture('golgeT', 18, 18); g.clear();
    // parıltı
    g.fillStyle(0xf6d37a).fillTriangle(6, 0, 8, 6, 4, 6).fillTriangle(6, 14, 8, 8, 4, 8);
    g.fillTriangle(0, 7, 6, 5, 6, 9).fillTriangle(14, 7, 8, 5, 8, 9);
    g.generateTexture('parilti', 14, 14);
    g.destroy();
    efektleriUret(this);
    this.scene.start('Menu');
  }
}
