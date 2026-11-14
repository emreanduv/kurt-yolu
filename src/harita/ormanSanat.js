// Kayın Ormanı: sonbahar kayınları (yeşil, koyu, bakır), yosunlu orman tabanı, çakıllı patika, açıklık.
import { tuval, zeminTuvali } from './piksel.js';
import { hdDoku } from '../netlik.js';
import * as F from '../cizim/orman.js';

const P = { k: '#14200e' };
const hs = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 7;

const TONLAR = {
  yesil: ['#2f5222', '#4e7d3a', '#6d9c4a', '#9cc266'],
  koyu: ['#22401c', '#3a6430', '#4f7d3c', '#77a454'],
  bakir: ['#6a3518', '#a8582a', '#cf7f36', '#eab060'],
};

// Kayın: düz, gümüş gri gövde, kara halkalı kabuk, katmanlı yaprak tacı
function kayin(scene, anahtar, ton) {
  const [d, o, a, p] = TONLAR[ton];
  const t = tuval(20, 28, P);
  // gövde ve kök
  for (let y = 15; y < 27; y++) for (let x = 8; x <= 11; x++) t.nokta(x, y, x === 11 ? '#a9a394' : x === 8 ? '#e9e5d8' : '#d3cebf');
  t.nokta(7, 26, '#bdb7a8'); t.nokta(12, 26, '#a9a394'); t.nokta(6, 27, '#a9a394'); t.nokta(13, 27, '#8f897b');
  t.dikdortgen(7, 27, 6, 1, '#bdb7a8');
  [[9, 18], [10, 21], [8, 23], [10, 25]].forEach(([x, y]) => { t.nokta(x, y, '#3a3a33'); t.nokta(x + 1, y, '#5a5850'); });
  t.nokta(12, 19, '#bdb7a8'); t.nokta(13, 18, '#bdb7a8'); // ince dal
  // taç: üst üste kümeler, sol üstten ışık
  const kume = [[10, 9, 8, 7], [4, 13, 4, 3], [15, 13, 4, 3], [10, 3, 5, 3], [6, 6, 4, 3], [14, 6, 4, 3]];
  kume.forEach(([cx, cy, rx, ry]) => t.elips(cx, cy, rx, ry, (x, y) => {
    const isik = (cx - x) * 0.7 + (cy - y) * 1.1 + (hs(x, y) - 3) * 0.6;
    return isik > 3.2 ? p : isik > 0.5 ? a : isik > -2.6 ? o : d;
  }));
  // yaprak benekleri ve gövdeye düşen gölge
  for (let y = 0; y < 18; y++) for (let x = 0; x < 20; x++) if (t.al(x, y) && hs(x, y) === 0) t.nokta(x, y, d);
  t.dikdortgen(9, 15, 2, 2, '#6f6a5c');
  t.hat();
  t.doku(scene, anahtar, 3);
}

function kaya(scene) {
  const t = tuval(13, 9, P);
  t.elips(6, 5, 6, 3.6, (x, y) => (x + y < 7 ? '#a19d92' : x > 8 || y > 6 ? '#5c5a53' : '#7f7b72'));
  [[3, 2], [4, 2], [5, 1], [6, 1], [7, 1], [2, 3], [3, 3]].forEach(([x, y]) => t.nokta(x, y, '#5d8c45'));
  t.nokta(6, 2, '#77a64f'); t.nokta(8, 5, '#4a4842'); t.nokta(9, 6, '#4a4842');
  t.hat();
  t.doku(scene, 'f_kaya', 3);
}

export function ormanSanatHazirla(scene) {
  kayin(scene, 'f_kayin_yesil', 'yesil');
  kayin(scene, 'f_kayin_koyu', 'koyu');
  kayin(scene, 'f_kayin_bakir', 'bakir');
  kaya(scene);
  for (const [i, t] of ['yesil', 'koyu', 'bakir'].entries()) hdDoku(scene, 'f_kayin_' + t, 60, 84, (g) => F.kayin(g, t, i + 1));
  hdDoku(scene, 'f_kaya', 39, 27, F.kaya);
}

export function ormanZemini(scene, gw, gh, yolX) {
  const z = zeminTuvali(scene, 'f_zemin', gw, gh, 'orman-zemin', '#2f4a24');
  z.serp(6200, ['#3a5a2c', '#26401e', '#45683a', '#2a3f1f', '#34522a']);
  // yosun lekeleri
  for (let i = 0; i < 70; i++) {
    const x = z.r.between(0, gw), y = z.r.between(0, gh), rx = z.r.between(12, 30);
    z.elips(x, y, rx, rx * 0.5, () => (z.r.frac() < 0.5 ? '#4f7a38' : '#45703a'));
  }
  // dökülmüş yapraklar (bakır, kahve, sarı)
  z.serp(1500, ['#8a5a2e', '#a8662e', '#6b4423', '#c98a3a', '#7a4a22']);
  // eğrelti otları
  for (let i = 0; i < 160; i++) {
    const x = z.r.between(0, gw), y = z.r.between(0, gh);
    const c = z.r.pick(['#5d8c45', '#4e7d3a', '#6d9c4a']);
    [[0, 0], [-3, -3], [3, -3], [-6, -6], [6, -6], [0, -6], [-9, -6], [9, -6], [0, -9]].forEach(([a, b]) => z.px(x + a, y + b, c));
    z.px(x, y - 3, '#3a5a2c');
  }
  // mantarlar
  for (let i = 0; i < 50; i++) {
    const x = z.r.between(0, gw), y = z.r.between(0, gh), kirmizi = z.r.frac() < 0.5;
    z.px(x, y, '#e9e5d8'); z.px(x - 3, y - 3, kirmizi ? '#b8322a' : '#a8743a'); z.px(x, y - 3, kirmizi ? '#d84a3a' : '#c98a4a'); z.px(x + 3, y - 3, kirmizi ? '#b8322a' : '#a8743a');
    if (kirmizi) z.px(x, y - 3, '#f2eee4', 2);
  }
  // açıklık: Tepegöz'ün otlağı, ezilmiş çimen ve kemikler
  z.elips(260, 230, 140, 100, (x, y, d) => (d > 0.82 ? (z.r.frac() < 0.5 ? '#4a5a2c' : '#3a5a2c') : z.r.pick(['#5a6a34', '#4f6230', '#62723a', '#566830'])));
  z.elips(260, 240, 70, 40, (x, y, d) => (d > 0.7 && z.r.frac() < 0.5 ? '#5a6a34' : z.r.pick(['#6b5530', '#5e4a28', '#73603a'])));
  [[220, 260], [300, 220], [240, 200], [318, 262]].forEach(([x, y]) => { z.px(x, y, '#e9e5d8'); z.px(x + 3, y, '#d3cebf'); z.px(x + 6, y + 3, '#e9e5d8'); });
  // patika: toprak, çakıl, kök
  z.yol(yolX, 72, '#5a4628', ['#4e3c22', '#6b5530', '#665030', '#4a3a20'], '#45381f');
  for (let y = 0; y < gh; y += z.r.between(10, 22)) {
    const x = yolX(y) + z.r.between(-28, 28);
    z.px(x, y, '#8d8a80'); z.px(x + 3, y, '#b4b0a4');
  }
  for (let y = 40; y < gh; y += z.r.between(90, 160)) {   // yola uzanan kökler
    const x = yolX(y) + (z.r.frac() < 0.5 ? -36 : 30);
    for (let i = 0; i < 6; i++) z.px(x + (x < yolX(y) ? i * 3 : -i * 3), y + (i % 2) * 3, '#3a2a14');
  }
  z.bitir();
  hdDoku(scene, 'f_zemin', gw, gh, (g) => F.ormanZemin(g, gw, gh, yolX), 2);
  return 'f_zemin';
}
