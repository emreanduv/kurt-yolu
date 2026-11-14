// Ural Dağları: karlı çamlar, ayak izli patika, buz yarıkları, Şahmeran'ın mağarası, Bahadır geçidinin kayalıkları.
import { tuval, zeminTuvali } from './piksel.js';
import { hdDoku } from '../netlik.js';
import * as U from '../cizim/ural.js';

const P = { k: '#1a2430' };
const hs = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 7;
const CAM = [['#1c3a26', '#2f5a3a', '#3f7048'], ['#183222', '#24492e', '#33603c'], ['#22422c', '#3a6b46', '#4f8458']];

function cam(scene, anahtar, ton) {
  const [d, o, a] = CAM[ton];
  const t = tuval(16, 22, P);
  t.dikdortgen(7, 18, 2, 4, '#5a3a20'); t.nokta(8, 18, '#7a5230');
  // üç kat dal; her katın üstünde kar
  [[17, 7.5, 7], [12, 6, 6], [7, 4.5, 5]].forEach(([alt, yari, boy]) => {
    for (let j = 0; j < boy; j++) {
      const y = alt - j, hw = Math.round(yari * (1 - j / boy) + 0.5);
      for (let x = 8 - hw; x <= 7 + hw; x++) {
        const c = x < 8 - hw / 2 ? a : x > 7 + hw / 2 ? d : o;
        t.nokta(x, y, hs(x, y) === 0 ? d : c);
      }
      if (j === boy - 1 || j === boy - 2) for (let x = 8 - hw; x <= 7 + hw; x++) if (hs(x, y + 1) < 5) t.nokta(x, y, j === boy - 1 ? '#f7fbff' : '#dfe9f2');
    }
    for (let x = Math.round(8 - yari); x <= Math.round(7 + yari); x++) if (hs(x, alt) < 3) t.nokta(x, alt, '#dfe9f2');
  });
  t.nokta(7, 2, '#f7fbff'); t.nokta(8, 2, '#f7fbff'); t.nokta(7, 1, '#f7fbff');
  t.hat();
  t.doku(scene, anahtar, 3);
}

function kafes(scene) {   // Bamsı Beyrek'in demir kafesi
  const t = tuval(17, 19, P);
  t.dikdortgen(0, 0, 17, 2, '#4a4f56'); t.dikdortgen(0, 0, 17, 1, '#8d96a0');
  t.dikdortgen(0, 17, 17, 2, '#4a4f56');
  [0, 4, 8, 12, 16].forEach((x) => { t.dikdortgen(x, 2, 1, 15, '#6d747c'); });
  [0, 8, 16].forEach((x) => { t.nokta(x, 1, '#c9a24a'); t.nokta(x, 18, '#c9a24a'); });
  t.dikdortgen(7, 8, 3, 3, '#8a6a2a'); t.nokta(8, 9, '#3a2a14');
  t.hat();
  t.doku(scene, 'u_kafes', 3);
}

export function uralSanatHazirla(scene) {
  kafes(scene); cam(scene, 'u_cam0', 0); cam(scene, 'u_cam1', 1); cam(scene, 'u_cam2', 2);
  for (let t = 0; t < 3; t++) hdDoku(scene, 'u_cam' + t, 48, 66, (g) => U.cam(g, t));
  hdDoku(scene, 'u_kafes', 51, 57, U.kafes);
}

// Kayalık: piksel taş dokusu, çatlaklar, üstünde düzensiz kar örtüsü
function kayalik(z, x0, y0, w, h) {
  for (let y = y0; y < y0 + h; y += 3) for (let x = x0; x < x0 + w; x += 3) {
    const blok = (Math.floor(x / 24) + Math.floor(y / 18)) % 2;
    const n = z.r.frac();
    const kenar = (x0 > 0 && x < x0 + 12) ? -1 : (x0 === 0 && x > x0 + w - 12) ? 1 : 0;
    z.px(x, y, n < 0.08 ? '#4a4842' : kenar === 1 ? '#4f4d47' : kenar === -1 ? '#5a5852' : n < 0.2 ? '#8a877e' : blok ? '#6d6a63' : '#76736b');
  }
  for (let i = 0; i < 9; i++) {   // çatlaklar
    let x = x0 + z.r.between(6, w - 6), y = y0 + 20;
    for (let j = 0; j < z.r.between(8, 20); j++) { z.px(x, y, '#3d3b36'); x += z.r.between(-1, 1) * 3; y += 3; if (y > y0 + h - 4) break; }
  }
  for (let x = x0; x < x0 + w; x += 3) {
    const kalin = 12 + Math.round(Math.sin(x / 9) * 3 + z.r.frac() * 6);
    for (let y = y0; y < y0 + kalin; y += 3) z.px(x, y, y > y0 + kalin - 4 ? '#bfcfdc' : '#eef4f9');
    if (z.r.frac() < 0.15) z.px(x, y0 + kalin + 3, '#cfdbe6');
  }
  for (let x = x0; x < x0 + w; x += 3) z.px(x, y0 + h - 3, '#3d3b36');
}

export function uralZemini(scene, gw, gh, yolX, yariklar) {
  const z = zeminTuvali(scene, 'u_zemin', gw, gh, 'ural-zemin', '#dfe9f2');
  z.serp(5200, ['#cfdbe6', '#eef4f9', '#d6e2ec', '#f7fbff', '#c6d4e0']);
  // rüzgârın kardaki dalgaları
  for (let i = 0; i < 160; i++) {
    const x = z.r.between(0, gw), y = z.r.between(0, gh), l = z.r.between(3, 7);
    for (let j = 0; j < l; j++) z.px(x + j * 3, y + Math.round(Math.sin(j) * 1.5) * 3, '#c3d1de');
  }
  // kardan çıkan taşlar ve kuru otlar
  for (let i = 0; i < 70; i++) {
    const x = z.r.between(0, gw), y = z.r.between(0, gh);
    if (z.r.frac() < 0.5) { z.px(x, y, '#8d96a0'); z.px(x + 3, y, '#6d747c'); z.px(x, y - 3, '#f7fbff'); } else { z.px(x, y, '#9a8a5a'); z.px(x + 3, y - 3, '#b8a670'); }
  }
  // patika: çiğnenmiş kar ve ayak izleri
  z.yol(yolX, 58, '#c9d6e2', ['#bccbd8', '#d2dee8', '#b4c4d2'], '#e6eef5');
  for (let y = 0; y < gh; y += 15) {
    const x = yolX(y) + (Math.floor(y / 15) % 2 ? -9 : 6);
    z.px(x, y, '#9fb1c2'); z.px(x, y + 3, '#a9b9c9');
  }
  // buz yarıkları
  yariklar.forEach((yy) => {
    for (let y = yy - 30; y < yy + 30; y += 3) for (let x = 0; x < gw; x += 3) {
      const d = Math.abs(y - yy);
      z.px(x, y, d > 24 ? (y < yy ? '#9fc7e0' : '#7fafcc') : d > 18 ? '#4f7fa0' : d > 9 ? '#2a4560' : '#16283a');
    }
    for (let x = 0; x < gw; x += 3) {
      z.px(x, yy - 30, '#f7fbff'); z.px(x, yy + 27, '#dfe9f2');
      if (z.r.frac() < 0.3) for (let j = 0; j < z.r.between(2, 5); j++) z.px(x, yy - 27 + j * 3, j ? '#bfe0f2' : '#eef8ff'); // sarkıtlar
      if (z.r.frac() < 0.06) z.px(x, yy + z.r.between(-6, 6), '#6f9fc0');
    }
  });
  // Şahmeran'ın mağarası: karlı kaya tepesi, karanlık ağız, buz sarkıtları
  z.elips(110, 440, 75, 45, (x, y, d) => {
    const ust = y < 440 - 45 * Math.sqrt(Math.max(0, 1 - ((x - 110) / 75) ** 2)) + 14;
    if (ust) return d > 0.85 ? '#bfcfdc' : '#eef4f9';
    const n = z.r.frac();
    return n < 0.1 ? '#3d3b36' : x > 140 ? '#4a4f56' : x < 80 ? '#6d727a' : '#5a5f66';
  });
  z.elips(110, 456, 40, 27, (x, y, d) => (d > 0.7 ? '#24262c' : d > 0.35 ? '#141518' : '#0a0a0c'));
  for (let x = 80; x < 140; x += 6) for (let j = 0; j < 1 + (x % 4); j++) z.px(x, 432 + j * 3, j ? '#bfe0f2' : '#eef8ff');
  [[98, 462], [124, 462]].forEach(([x, y]) => { z.px(x, y, '#7fd05a'); }); // karanlıkta parlayan gözler
  // Bahadır geçidi
  kayalik(z, 0, 150, 150, 120);
  kayalik(z, 370, 150, 150, 120);
  z.bitir();
  hdDoku(scene, 'u_zemin', gw, gh, (g) => U.uralZemin(g, gw, gh, yolX, yariklar), 2);
  return 'u_zemin';
}
