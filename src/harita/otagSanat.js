// Otağ'ın yeni piksel çizimleri: keçe otağlar, çit, tuğlar, kazan, kımız tulumu, ot, çiçek.
// Hepsi kodla, piksel piksel çiziliyor. Sonbahar bozkırı paleti.
import Phaser from 'phaser';
import { tuval as tuvalTemel, golge } from './piksel.js';
import { hdDoku } from '../netlik.js';
import * as O from '../cizim/oba.js';

export { golge };

const R = {
  k: '#2a1a0e', // dış hat
  c: '#efe4cb', // keçe açık
  C: '#d9c9a5', // keçe gölge
  D: '#bba97f', // keçe koyu / kafes
  r: '#7a5230', // ip
  t: '#5a3a20', // tündük, ahşap
  T: '#8a5a2e',
  d: '#6b4423', // kapı
  e: '#43280f',
  g: '#e0a83a', // altın
  s: '#8d8a80', // taş
  S: '#b4b0a4',
  n: '#3a3a3a', // kazan
  N: '#5c5a55',
  y: '#c9a24a', // saman
  Y: '#e6c46a',
  h: '#1b1b1b', // at kılı
  w: '#f2eee4',
  m: '#9a6a3a', // deri
  M: '#b88450',
};

const tuval = (w, h) => tuvalTemel(w, h, R);

// Keçe otağ: tündüklü kubbe, ip bağları, süslü kuşak, kafesli duvar, oymalı kapı
function otagDokusu(scene, anahtar, kusak) {
  const t = tuval(34, 30), cx = 17;
  for (let y = 2; y <= 14; y++) {
    const hw = Math.round(15.5 * Math.sqrt(Math.max(0, 1 - ((14 - y) / 13) ** 2)));
    for (let x = cx - hw; x <= cx + hw; x++) t.nokta(x, y, x > cx + hw * 0.45 ? 'C' : 'c');
  }
  [2, 8, 13, 17, 21, 26, 32].forEach((bx) => t.cizgi(cx, 2, bx, 14, 'r', true));
  t.dikdortgen(cx - 3, 0, 7, 2, 't'); t.nokta(cx, 0, 'g');
  for (let x = 1; x <= 32; x++) { t.nokta(x, 15, kusak); t.nokta(x, 16, kusak); if (x % 4 === 1) { t.nokta(x, 15, 'g'); t.nokta(x + 1, 16, 'g'); } }
  for (let y = 17; y <= 27; y++) for (let x = 2; x <= 31; x++) {
    let c = x > 22 ? 'C' : 'c';
    if ((x + y) % 6 === 0 || (x - y + 60) % 6 === 0) c = 'D';
    t.nokta(x, y, c);
  }
  for (let x = 2; x <= 31; x++) t.nokta(x, 18, 'r');
  t.dikdortgen(cx - 3, 19, 7, 9, 'd');
  t.dikdortgen(cx - 2, 20, 5, 7, 'e');
  t.cizgi(cx - 2, 20, cx + 2, 26, 'g', true); t.cizgi(cx + 2, 20, cx - 2, 26, 'g', true);
  t.nokta(cx, 23, 'g');
  t.hat();
  t.doku(scene, anahtar);
}

function citDokusu(scene) {
  const t = tuval(16, 12);
  [1, 9].forEach((x) => t.dikdortgen(x, 1, 3, 11, 'T'));
  [1, 9].forEach((x) => t.dikdortgen(x + 2, 1, 1, 11, 't'));
  t.dikdortgen(0, 4, 16, 2, 'T'); t.dikdortgen(0, 8, 16, 2, 'T');
  t.dikdortgen(0, 5, 16, 1, 't'); t.dikdortgen(0, 9, 16, 1, 't');
  t.doku(scene, 'o_cit', 3);
}

function tugDokusu(scene) {
  const t = tuval(10, 34);
  t.dikdortgen(4, 6, 2, 28, 't'); t.dikdortgen(5, 6, 1, 28, 'T');
  t.cizgi(5, 0, 3, 4, 'g'); t.cizgi(5, 0, 6, 4, 'g'); t.dikdortgen(3, 4, 4, 2, 'g');
  for (let y = 6; y < 20; y++) { const w = Math.min(4, 1 + (y - 6) >> 1); for (let x = 5 - w; x <= 5 + w; x++) t.nokta(x, y, (x + y) % 3 ? 'h' : '#3a3030'); }
  t.dikdortgen(3, 6, 5, 1, '#a8322a');
  t.hat();
  t.doku(scene, 'o_tug', 3);
}

function kazanDokusu(scene) {
  const t = tuval(20, 18);
  t.cizgi(2, 17, 10, 0, 't'); t.cizgi(18, 17, 10, 0, 't'); t.cizgi(10, 0, 10, 4, 't');
  t.cizgi(10, 4, 10, 7, 'n');
  for (let y = 7; y <= 14; y++) { const hw = y < 9 ? 6 : 7 - Math.max(0, y - 12); for (let x = 10 - hw; x <= 10 + hw; x++) t.nokta(x, y, x > 12 ? 'n' : 'N'); }
  t.dikdortgen(3, 7, 15, 1, 'S');
  t.hat();
  t.doku(scene, 'o_kazan', 3);
}

function tulumDokusu(scene) {
  const t = tuval(12, 14);
  for (let y = 3; y < 14; y++) { const hw = Math.round(4.5 * Math.sin(((y - 2) / 12) * Math.PI)) + 1; for (let x = 6 - hw; x <= 6 + hw; x++) t.nokta(x, y, x > 7 ? 'm' : 'M'); }
  t.dikdortgen(5, 0, 2, 3, 'm'); t.dikdortgen(4, 3, 4, 1, 'g');
  t.cizgi(2, 6, 10, 6, 'r', true);
  t.hat();
  t.doku(scene, 'o_tulum', 3);
}

function samanDokusu(scene) {
  const t = tuval(18, 12);
  for (let y = 1; y < 12; y++) for (let x = 1; x < 17; x++) t.nokta(x, y, (x * 3 + y * 7) % 5 === 0 ? 'Y' : y < 3 ? 'Y' : 'y');
  t.dikdortgen(1, 4, 16, 1, 'r'); t.dikdortgen(1, 8, 16, 1, 'r');
  t.hat();
  t.doku(scene, 'o_saman', 3);
}

function serenDokusu(scene) {   // keçe kurutma sereni
  const t = tuval(26, 18);
  t.dikdortgen(1, 2, 2, 16, 't'); t.dikdortgen(23, 2, 2, 16, 't'); t.dikdortgen(1, 2, 24, 1, 'T');
  for (let y = 3; y < 12; y++) for (let x = 5; x < 21; x++) t.nokta(x, y, (x % 4 === 0) ? '#a8322a' : (y % 3 === 0 ? 'C' : 'c'));
  for (let x = 5; x < 21; x += 2) t.nokta(x, 12, 'g');
  t.hat();
  t.doku(scene, 'o_seren', 3);
}

// Zemin: sonbahar bozkırı, yol, taşlar, çiçekler, ot öbekleri (tek seferlik büyük doku)
function zeminDokusu(scene, gw, gh) {
  if (scene.textures.exists('o_zemin')) return;
  const tex = scene.textures.createCanvas('o_zemin', gw, gh);
  const ctx = tex.getContext();
  const r = new Phaser.Math.RandomDataGenerator(['otag-zemin']);
  ctx.fillStyle = '#8f8040'; ctx.fillRect(0, 0, gw, gh);
  const px = (x, y, c, s = 3) => { ctx.fillStyle = c; ctx.fillRect(Math.floor(x / s) * s, Math.floor(y / s) * s, s, s); };
  for (let i = 0; i < 5200; i++) px(r.between(0, gw), r.between(0, gh), r.pick(['#9c8c48', '#857636', '#a8964e', '#7b6d33', '#948445']));
  // ot öbekleri
  for (let i = 0; i < 260; i++) {
    const x = r.between(0, gw), y = r.between(0, gh);
    [[0, 0], [3, -3], [-3, -3], [0, -6], [6, 0], [-6, 0]].forEach(([a, b], j) => px(x + a, y + b, j % 2 ? '#a99a4f' : '#6f6a2c'));
  }
  // bozkır çiçekleri
  for (let i = 0; i < 90; i++) {
    const x = r.between(0, gw), y = r.between(0, gh), c = r.pick(['#e6c46a', '#d8d0f0', '#c94a35', '#f2eee4']);
    px(x, y, c); px(x + 3, y + 3, '#5c6a2a');
  }
  // yol: tekerlek izleri, kenar taşları
  ctx.fillStyle = '#6b5530'; ctx.fillRect(207, 0, 66, gh);
  for (let i = 0; i < 900; i++) px(r.between(210, 270), r.between(0, gh), r.pick(['#5e4a28', '#7a6238', '#665030']));
  for (let y = 0; y < gh; y += 3) { px(222, y, '#57442a'); px(258, y, '#57442a'); }
  for (let y = 0; y < gh; y += r.between(14, 26)) { px(205, y, '#8d8a80', 3); px(205, y + 3, '#b4b0a4'); px(272, y + 8, '#8d8a80'); px(272, y + 11, '#b4b0a4'); }
  // ateş çevresi çiğnenmiş toprak
  ctx.fillStyle = 'rgba(107,85,48,0.75)';
  ctx.beginPath(); ctx.ellipse(240, 520, 64, 40, 0, 0, Math.PI * 2); ctx.fill();
  tex.refresh();
}

export function otagSanatHazirla(scene, gw, gh) {
  otagDokusu(scene, 'o_otag_kirmizi', 'R'.replace('R', '#a8322a'));
  otagDokusu(scene, 'o_otag_mavi', '#2f5f8f');
  otagDokusu(scene, 'o_otag_yesil', '#3f6b2a');
  citDokusu(scene); tugDokusu(scene); kazanDokusu(scene); tulumDokusu(scene); samanDokusu(scene); serenDokusu(scene);
  zeminDokusu(scene, gw, gh);
  // Mr. Anduv! görsel kalite tabanı: aynı anahtarlar, vektör çizim
  for (const [ad, renk] of [['kirmizi', '#a8322a'], ['mavi', '#2f5f8f'], ['yesil', '#3f6b2a']]) hdDoku(scene, 'o_otag_' + ad, 102, 90, (g) => O.otag(g, renk));
  hdDoku(scene, 'o_cit', 48, 36, O.cit); hdDoku(scene, 'o_tug', 30, 102, O.tug); hdDoku(scene, 'o_kazan', 60, 54, O.kazan);
  hdDoku(scene, 'o_tulum', 36, 42, O.tulum); hdDoku(scene, 'o_saman', 54, 36, O.saman); hdDoku(scene, 'o_seren', 78, 54, O.seren);
  hdDoku(scene, 'o_zemin', gw, gh, (g) => O.bozkir(g, gw, gh), 2);
}
