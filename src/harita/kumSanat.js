// Kızılkum: rüzgâr dalgalı kum, kervan izi, gölgeli kum tepeleri, saksağul çalıları, taş kuyular, Saruca'nın vahası.
import { tuval, zeminTuvali } from './piksel.js';
import { hdDoku } from '../netlik.js';
import * as K from '../cizim/kum.js';

const P = { k: '#3a2410' };

function saksagul(scene, anahtar, ters) {
  const t = tuval(13, 12, P);
  const dal = [[6, 11, 6, 7], [6, 7, 3, 3], [6, 7, 9, 4], [3, 3, 1, 1], [9, 4, 11, 2], [6, 9, 2, 6], [6, 8, 10, 7]];
  dal.forEach(([a, b, c, d]) => t.cizgi(ters ? 12 - a : a, b, ters ? 12 - c : c, d, '#6b5a3a'));
  t.nokta(ters ? 6 : 6, 10, '#4f4028');
  [[3, 2], [1, 1], [2, 0], [9, 3], [11, 1], [12, 2], [2, 5], [10, 6], [6, 6], [5, 5]].forEach(([x, y], i) => {
    const xx = ters ? 12 - x : x;
    t.nokta(xx, y, i % 3 ? '#8a9a5a' : '#a8b878'); t.nokta(xx + 1, y, '#7a8a4a');
  });
  t.hat();
  t.doku(scene, anahtar, 3);
}

function kuyu(scene) {
  const t = tuval(20, 19, P);
  // ahşap çatkı, makara, ip, kova
  t.dikdortgen(1, 0, 18, 2, '#7a5230'); t.dikdortgen(1, 0, 18, 1, '#a8743a');
  t.dikdortgen(1, 2, 2, 12, '#5a3a20'); t.dikdortgen(17, 2, 2, 12, '#5a3a20');
  t.dikdortgen(9, 2, 2, 2, '#3a2a14');
  t.cizgi(10, 4, 10, 8, '#c9b98f');
  t.dikdortgen(9, 8, 3, 2, '#8a5a2e');
  // taş bilezik ve su
  t.elips(10, 14, 9.5, 4.2, (x, y) => ((x + (y % 2) * 2) % 4 === 0 ? '#6d6450' : y < 13 ? '#b4a684' : '#8a7a5a'));
  t.elips(10, 13.6, 6, 2.2, (x, y) => (y < 13 ? '#1c3248' : x < 8 ? '#3a6a90' : '#2a4560'));
  t.nokta(8, 13, '#7fb8e0');
  t.hat();
  t.doku(scene, 'k_kuyu', 3);
}

function cadir(scene) {   // Saruca'nın kızıl çadırı
  const t = tuval(22, 18, P);
  for (let y = 3; y < 18; y++) {
    const hw = Math.round((y - 2) * 0.72);
    for (let x = 11 - hw; x <= 11 + hw; x++) t.nokta(x, y, x > 11 + hw * 0.35 ? '#6a1a1a' : (x - y) % 6 === 0 ? '#9a2a22' : '#7a2020');
  }
  for (let x = 1; x < 22; x++) { t.nokta(x, 13, (x % 3) ? '#c9a24a' : '#e6c46a'); }
  t.dikdortgen(9, 12, 5, 6, '#3a1010'); t.dikdortgen(9, 13, 5, 1, '#c9a24a');
  t.dikdortgen(11, 0, 1, 3, '#5a3a20'); t.nokta(11, 0, '#e6c46a');
  t.hat();
  t.doku(scene, 'k_cadir', 3);
}

function kavak(scene) {   // vaha ılgını
  const t = tuval(12, 18, P);
  t.dikdortgen(5, 12, 2, 6, '#6b4423');
  t.elips(6, 7, 4.5, 6.5, (x, y) => ((x + y) % 4 === 0 ? '#3f6b2a' : x < 5 ? '#77a64f' : '#5d8c45'));
  t.nokta(4, 3, '#9cc266'); t.nokta(3, 6, '#9cc266');
  t.hat();
  t.doku(scene, 'k_kavak', 3);
}

export function kumSanatHazirla(scene) {
  saksagul(scene, 'k_saksagul0', false); saksagul(scene, 'k_saksagul1', true);
  kuyu(scene); cadir(scene); kavak(scene);
  hdDoku(scene, 'k_saksagul0', 39, 36, (g) => K.saksagul(g, false)); hdDoku(scene, 'k_saksagul1', 39, 36, (g) => K.saksagul(g, true));
  hdDoku(scene, 'k_kuyu', 60, 57, K.kuyu); hdDoku(scene, 'k_cadir', 66, 54, K.cadir); hdDoku(scene, 'k_kavak', 36, 54, K.kavak);
}

export function kumZemini(scene, gw, gh) {
  const z = zeminTuvali(scene, 'k_zemin', gw, gh, 'kum-zemin', '#d9b36a');
  z.serp(5200, ['#e2c07a', '#c9a05a', '#d0a860', '#e8c886', '#cfa75e']);
  // rüzgâr dalgaları
  for (let y = 0; y < gh; y += 12) for (let x = 0; x < gw; x += 3) {
    const yy = y + Math.round(Math.sin((x + y * 0.7) / 22) * 2) * 3;
    if ((x + y) % 27 < 15) z.px(x, yy, '#c69c56');
    if ((x + y) % 27 < 9) z.px(x, yy - 3, '#e8c886');
  }
  // çakıl, kemik
  z.serp(140, ['#a87a42', '#8d6a3a', '#b8a684']);
  [[60, 1000], [430, 600], [70, 300]].forEach(([x, y]) => { z.px(x, y, '#f2eee4'); z.px(x + 3, y, '#e9e5d8'); z.px(x + 6, y - 3, '#f2eee4'); z.px(x + 9, y, '#d3cebf'); });
  // kervan izi: deve tabanları
  for (let y = 300; y < gh; y += 12) { const x = 260 + Math.sin(y / 140) * 18; z.px(x - 9, y, '#b8893e'); z.px(x + 6, y + 6, '#b8893e'); }
  z.bitir();
  // Yüksek çözünürlüklü zemin: tepe ve vaha sahnede sonradan eklendiği için tuval açık tutulur, vaha() onu yeniler.
  const onceden = scene.textures.exists('k_zemin') && scene.textures.get('k_zemin').__hd;
  const tex = hdDoku(scene, 'k_zemin', gw, gh, (g) => K.kumZemin(g, gw, gh), 2);
  z.hd = !onceden && tex && tex.getSourceImage ? { tex, g: tex.getSourceImage().getContext('2d') } : null;
  z.bitir = () => {};   // eski piksel tuval artık kullanılmıyor
  return z;
}

// Kum tepesi: güneş batıdan, gölgesi doğuda, sırtında ince çizgi
export function kumTepesi(z, x, y) {
  z.elips(x, y, 60, 20, (px, py, d) => {
    const a = (px - x) / 60, b = (py - y) / 20;
    if (d > 0.85 && b > 0) return '#b8893e';
    return a + b * 0.6 > 0.15 ? '#c9a05a' : a + b * 0.6 < -0.45 ? '#f0d494' : '#e2c07a';
  });
  for (let i = -36; i <= 36; i += 3) z.px(x + i, y - 6 + Math.round((i / 36) ** 2 * 6), '#f6dea4');
  if (z.hd) K.kumTepesi(z.hd.g, x, y);
}

export function vaha(z) {
  z.elips(260, 230, 160, 80, (x, y, d) => (d > 0.82 ? (z.r.frac() < 0.5 ? '#9fa860' : '#d9b36a') : z.r.pick(['#7f9f55', '#6f8f4a', '#8aa860', '#759a4e'])));
  z.elips(260, 210, 56, 21, (x, y, d) => (d > 0.75 ? '#5f9fcf' : d > 0.3 ? '#3f7fb5' : '#336fa5'));
  [[236, 206], [268, 214], [286, 204]].forEach(([x, y]) => { z.px(x, y, '#9fd0ee'); z.px(x + 3, y, '#9fd0ee'); });
  z.bitir();
  if (z.hd) { K.vaha(z.hd.g); z.hd.tex.refresh ? z.hd.tex.refresh() : z.hd.tex.source[0].update(); }
}
