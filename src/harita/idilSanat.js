// İdil Kıyısı: çiçekli çayır, kumlu nehir kıyıları, akıntılı su, bataklık, Evren'in gölü, sazlar, sal, Kara Tümen çadırları.
import { tuval, zeminTuvali } from './piksel.js';
import { hdDoku } from '../netlik.js';
import * as I from '../cizim/idil.js';

const P = { k: '#1c2414' };

function saz(scene, anahtar, tohum) {
  const t = tuval(11, 13, P);
  const boy = [8, 11, 6, 12, 9, 7].map((b, i) => b - ((i + tohum) % 3));
  boy.forEach((b, i) => {
    const x = 1 + i * 2 - (i > 2 ? 1 : 0), egim = i < 2 ? -1 : i > 3 ? 1 : 0;
    for (let y = 12; y > 12 - b; y--) t.nokta(x + (y < 12 - b / 2 ? egim : 0), y, (i + y) % 3 ? '#8aa860' : '#6f8f4a');
    if (i % 2 === 0) { t.nokta(x + egim, 12 - b, '#7a5230'); t.nokta(x + egim, 11 - b, '#5a3a20'); t.nokta(x + egim, 13 - b, '#7a5230'); }
  });
  t.nokta(0, 12, '#5f7f3c'); t.nokta(10, 12, '#5f7f3c');
  t.hat();
  t.doku(scene, anahtar, 3);
}

function sal(scene) {
  const t = tuval(18, 7, P);
  for (let i = 0; i < 6; i++) for (let y = 0; y < 7; y++) t.nokta(i * 3, y, '#5a3a20'), t.nokta(i * 3 + 1, y, y === 0 ? '#b88450' : '#8a5a2e'), t.nokta(i * 3 + 2, y, '#7a5230');
  [1, 5].forEach((y) => { for (let x = 0; x < 18; x++) t.nokta(x, y, x % 2 ? '#c9b98f' : '#a8977a'); });
  t.hat();
  t.doku(scene, 'i_sal', 3);
}

function cadir(scene) {   // Kara Tümen'in kara keçe çadırı, kızıl tuğlu
  const t = tuval(20, 18, P);
  for (let y = 4; y < 18; y++) {
    const hw = Math.round((y - 3) * 0.72);
    for (let x = 10 - hw; x <= 10 + hw; x++) t.nokta(x, y, x > 10 + hw * 0.3 ? '#22222a' : (x + y) % 5 === 0 ? '#3a3a44' : '#2f2f38');
  }
  t.dikdortgen(8, 12, 5, 6, '#14141a'); t.cizgi(10, 12, 10, 17, '#3a3a44');
  for (let x = 1; x < 20; x += 3) t.nokta(x, 16, '#a8322a');
  t.dikdortgen(10, 0, 1, 5, '#5a3a20');
  t.dikdortgen(11, 0, 4, 2, '#a8322a'); t.nokta(14, 2, '#a8322a');
  t.hat();
  t.doku(scene, 'i_cadir', 3);
}

function sandik(scene) {
  const t = tuval(11, 6, P);
  t.dikdortgen(0, 0, 11, 6, '#6b4423'); t.dikdortgen(0, 0, 11, 1, '#8a5a2e');
  t.dikdortgen(5, 0, 1, 6, '#43280f'); t.nokta(2, 3, '#8d8a80'); t.nokta(8, 3, '#8d8a80');
  t.hat();
  t.doku(scene, 'i_sandik', 3);
}

function kopru(scene) {   // Deli Dumrul'un kuru çay üstündeki köprüsü
  const t = tuval(48, 10, P);
  for (let x = 0; x < 48; x++) for (let y = 2; y < 8; y++) t.nokta(x, y, x % 4 === 3 ? '#43280f' : y === 2 ? '#b88450' : (x + y) % 7 ? '#8a5a2e' : '#7a5230');
  [1, 15, 31, 46].forEach((x) => t.dikdortgen(x, 0, 2, 10, '#5a3a20'));
  for (let x = 0; x < 48; x++) t.nokta(x, 1, x % 2 ? '#c9b98f' : '#a8977a');
  t.hat();
  t.doku(scene, 'i_kopru', 3);
}

export function idilSanatHazirla(scene) {
  kopru(scene);
  saz(scene, 'i_saz0', 0); saz(scene, 'i_saz1', 1); saz(scene, 'i_saz2', 2);
  sal(scene); cadir(scene); sandik(scene);
  for (let n = 0; n < 3; n++) hdDoku(scene, 'i_saz' + n, 33, 39, (g) => I.saz(g, n));
  hdDoku(scene, 'i_sal', 54, 21, I.sal); hdDoku(scene, 'i_cadir', 60, 54, I.cadir); hdDoku(scene, 'i_sandik', 33, 18, I.sandik); hdDoku(scene, 'i_kopru', 144, 30, I.kopru);
}

function su(z, x0, x1, y0, y1, merkezY) {
  for (let y = y0; y < y1; y += 3) for (let x = x0; x < x1; x += 3) {
    const d = Math.abs(y - merkezY) / ((y1 - y0) / 2);
    z.px(x, y, d > 0.85 ? '#5f9fcf' : d > 0.5 ? '#3f7fb5' : '#336fa5');
  }
}

export function idilZemini(scene, gw, gh, yolX, nehirler) {
  const z = zeminTuvali(scene, 'i_zemin', gw, gh, 'idil-zemin', '#6f8f4a');
  z.serp(6000, ['#7f9f55', '#5f7f3c', '#8aa860', '#587534', '#759a4e']);
  for (let i = 0; i < 300; i++) {   // ot öbekleri
    const x = z.r.between(0, gw), y = z.r.between(0, gh);
    [[0, 0], [3, -3], [-3, -3], [0, -6]].forEach(([a, b], j) => z.px(x + a, y + b, j % 2 ? '#9cbf68' : '#55722f'));
  }
  for (let i = 0; i < 220; i++) {   // çayır çiçekleri
    const x = z.r.between(0, gw), y = z.r.between(0, gh), c = z.r.pick(['#f2eee4', '#e6c46a', '#b8a0e0', '#e88a9a']);
    z.px(x, y, c); z.px(x + 3, y, c); z.px(x, y + 3, c); z.px(x + 3, y + 3, '#c9a24a');
  }
  z.yol(yolX, 54, '#9c8a5a', ['#8a7a4e', '#ab9a68', '#93825a'], '#7f7048');
  for (let y = 0; y < gh; y += z.r.between(12, 24)) { const x = yolX(y) + z.r.between(-20, 20); z.px(x, y, '#c9b98f'); }
  // nehirler: çakıllı kıyı, ıslak kum, akıntı
  nehirler.forEach((ny) => {
    for (let y = ny - 42; y < ny + 42; y += 3) for (let x = 0; x < gw; x += 3) {
      const d = Math.abs(y - ny);
      z.px(x, y, d > 36 ? (z.r.frac() < 0.5 ? '#b8a87e' : '#7f9f55') : d > 31 ? '#a89870' : z.r.frac() < 0.08 ? '#a8977a' : '#c9b98f');
    }
    su(z, 0, gw, ny - 30, ny + 30, ny);
    for (let x = 0; x < gw; x += 3) { z.px(x, ny - 30, z.r.frac() < 0.6 ? '#cfe6f2' : '#7fb8e0'); z.px(x, ny + 27, z.r.frac() < 0.4 ? '#cfe6f2' : '#5f9fcf'); }
    for (let i = 0; i < 60; i++) {   // akıntı çizgileri
      const x = z.r.between(0, gw), y = ny - 22 + z.r.between(0, 44), l = z.r.between(3, 6);
      for (let j = 0; j < l; j++) z.px(x + j * 3, y, j === 0 || j === l - 1 ? '#5f9fcf' : '#9fd0ee');
    }
    for (let i = 0; i < 40; i++) z.px(z.r.between(0, gw), ny + z.r.pick([-36, -34, 34, 36]), z.r.pick(['#8d8a80', '#b4b0a4']));
  });
  // bataklık: koyu çamur, durgun su, nilüferler
  z.elips(130, 440, 100, 55, (x, y, d) => (d > 0.8 ? (z.r.frac() < 0.5 ? '#4a5a3a' : '#5f7f3c') : z.r.pick(['#4a5a3a', '#44523a', '#52623e'])));
  [[110, 450, 45, 20], [170, 420, 30, 15], [85, 420, 18, 9]].forEach(([x, y, rx, ry]) => z.elips(x, y, rx, ry, (px, py, d) => (d > 0.7 ? '#2f5a4a' : z.r.frac() < 0.1 ? '#4f7f6a' : '#3f6b5a')));
  [[100, 446], [124, 456], [168, 418], [90, 420]].forEach(([x, y]) => { z.px(x, y, '#6f9f45'); z.px(x + 3, y, '#6f9f45'); z.px(x, y + 3, '#5a8a38'); z.px(x + 3, y - 3, '#f2c0d0'); });
  // Evren'in gölü
  z.elips(260, 230, 170, 85, (x, y, d) => (d > 0.86 ? (z.r.frac() < 0.5 ? '#b8a87e' : '#7f9f55') : z.r.frac() < 0.07 ? '#a8977a' : '#c9b98f'));
  z.elips(260, 220, 150, 65, (x, y, d) => (d > 0.88 ? '#5f9fcf' : d > 0.55 ? '#2f5f8e' : d > 0.2 ? '#284f7a' : '#20426a'));
  for (let i = 0; i < 40; i++) {
    const a = z.r.frac() * Math.PI * 2, rr = 0.3 + z.r.frac() * 0.55, x = 260 + Math.cos(a) * 150 * rr, y = 220 + Math.sin(a) * 65 * rr;
    z.px(x, y, '#5f8fbf'); z.px(x + 3, y, '#7fb8e0'); z.px(x + 6, y, '#5f8fbf');
  }
  [[140, 250], [372, 196], [178, 176], [350, 262]].forEach(([x, y]) => { z.px(x, y, '#6f9f45'); z.px(x + 3, y, '#6f9f45'); z.px(x + 3, y + 3, '#5a8a38'); z.px(x, y - 3, '#f2eee4'); });
  z.bitir();
  hdDoku(scene, 'i_zemin', gw, gh, (g) => I.idilZemin(g, gw, gh, yolX, nehirler), 2);
  return 'i_zemin';
}
