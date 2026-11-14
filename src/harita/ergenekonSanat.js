// Ergenekon: demir damarlı mağara tabanı, sarkıtlar, demirci ocağı, demir dağın perçinli kapısı.
import { tuval, zeminTuvali } from './piksel.js';
import { hdDoku } from '../netlik.js';
import * as E from '../cizim/ergenekon.js';

const P = { k: '#0e0c0a' };
const hs = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 7;

function sarkit(scene, anahtar, w) {
  const h = Math.round(w * 1.3), t = tuval(w + 2, h + 1, P), cx = (w + 1) / 2;
  for (let y = 0; y <= h; y++) {
    const hw = (w / 2) * (y / h);
    for (let x = Math.round(cx - hw); x <= Math.round(cx + hw); x++) {
      const isik = (cx - x) / Math.max(1, hw);
      t.nokta(x, y, isik > 0.45 ? '#6d665c' : isik < -0.4 ? '#2f2a25' : hs(x, y) === 0 ? '#5a5f66' : '#4a443d');
    }
  }
  [[cx - 1, h * 0.5], [cx + 1, h * 0.75]].forEach(([x, y]) => { t.nokta(x, y, '#9aa0a8'); t.nokta(x + 1, y + 1, '#c9d0d8'); });
  t.nokta(cx - w * 0.2, h * 0.85, '#a8743a');
  t.hat();
  t.doku(scene, anahtar, 3);
}

function ocak(scene) {
  const t = tuval(17, 12, P);
  for (let y = 0; y < 12; y++) for (let x = 1; x < 16; x++) {
    const sira = Math.floor(y / 3), kay = (sira % 2) * 2;
    t.nokta(x, y, (x + kay) % 4 === 0 || y % 3 === 2 ? '#2a2630' : x > 12 ? '#3a3540' : '#4d4752');
  }
  t.dikdortgen(5, 4, 7, 6, '#140f0c'); t.dikdortgen(6, 7, 5, 3, '#5a1e0a');
  t.dikdortgen(6, 9, 5, 1, '#c95a1a');
  t.dikdortgen(4, 0, 9, 1, '#6d6676');
  t.hat();
  t.doku(scene, 'e_ocak', 3);
}

function ors(scene) {
  const t = tuval(10, 6, P);
  t.dikdortgen(0, 0, 10, 2, '#5a5f66'); t.dikdortgen(0, 0, 8, 1, '#9aa0a8'); t.nokta(9, 1, '#5a5f66');
  t.dikdortgen(3, 2, 4, 2, '#3a3f46'); t.dikdortgen(2, 4, 6, 2, '#4a4f56');
  t.hat();
  t.doku(scene, 'e_ors', 3);
}

export function ergenekonSanatHazirla(scene) {
  sarkit(scene, 'e_kaya0', 6); sarkit(scene, 'e_kaya1', 8); sarkit(scene, 'e_kaya2', 10);
  ocak(scene); ors(scene);
  [6, 8, 10].forEach((w, i) => hdDoku(scene, 'e_kaya' + i, (w + 2) * 3, (Math.round(w * 1.3) + 1) * 3, (g) => E.sarkit(g, w)));
  hdDoku(scene, 'e_ocak', 51, 36, E.ocak); hdDoku(scene, 'e_ors', 30, 18, E.ors);
}

export function ergenekonZemini(scene, gw, gh, yolX) {
  const z = zeminTuvali(scene, 'e_zemin', gw, gh, 'ergenekon-zemin', '#2a2622');
  z.serp(6000, ['#332e29', '#231f1b', '#3a342e', '#2e2925', '#28241f']);
  // taş levhalar ve çatlaklar
  for (let i = 0; i < 120; i++) {
    let x = z.r.between(0, gw), y = z.r.between(0, gh);
    for (let j = 0; j < z.r.between(4, 10); j++) { z.px(x, y, '#191613'); x += 3 * z.r.between(-1, 1); y += 3; }
  }
  // patika: ayakla düzlenmiş taş, çakıl
  z.yol(yolX, 68, '#3d3730', ['#36312b', '#46403a', '#413b34'], '#2f2a25');
  for (let y = 0; y < gh; y += z.r.between(10, 20)) { const x = yolX(y) + z.r.between(-24, 24); z.px(x, y, '#5a544c'); }
  // demir damarları ve parıltıları
  for (let i = 0; i < 70; i++) {
    let x = z.r.between(0, gw), y = z.r.between(0, gh);
    const c = z.r.pick(['#5a5f66', '#7a5a3a', '#6d727a']), l = z.r.between(4, 9), dx = z.r.pick([-1, 1]);
    for (let j = 0; j < l; j++) { z.px(x, y, c); if (j % 3 === 1) z.px(x, y - 3, '#9aa0a8'); x += 3 * dx; y += 3 * z.r.between(-1, 1); }
    z.px(x, y, '#c9d0d8');
  }
  // demir dağın kapısı: perçinli demir levhalar, ortada kurt başlı çift kanat
  for (let y = 60; y < 180; y += 3) for (let x = 0; x < gw; x += 3) {
    const lx = x % 48, ly = (y - 60) % 30;
    const c = lx < 3 || ly < 3 ? '#3a3f46' : lx > 44 || ly > 26 ? '#4a4f56' : ly < 6 ? '#7a8088' : z.r.frac() < 0.05 ? '#7a5a3a' : '#5a5f66';
    z.px(x, y, c);
    if (lx === 6 && ly === 9) z.px(x, y, '#9aa0a8');
  }
  for (let x = 0; x < gw; x += 3) { z.px(x, 60, '#9aa0a8'); z.px(x, 63, '#9aa0a8'); z.px(x, 177, '#1a1c20'); }
  for (let y = 90; y < 180; y += 3) for (let x = 200; x < 320; x += 3) {
    const kenar = x < 206 || x > 313 || y < 96, orta = Math.abs(x - 259) < 3;
    z.px(x, y, kenar ? '#9aa0a8' : orta ? '#1a1c20' : (y - 90) % 18 < 3 ? '#4a4f56' : x < 259 ? '#3a3f46' : '#33383e');
  }
  for (let y = 102; y < 176; y += 18) [212, 248, 270, 306].forEach((x) => z.px(x, y, '#c9d0d8'));
  // kapıdaki kurt tamgası (altın)
  [[253, 120], [256, 117], [259, 114], [262, 117], [265, 120], [259, 120], [259, 126], [253, 129], [265, 129], [256, 132], [262, 132]].forEach(([x, y]) => z.px(x, y, '#c9a24a'));
  // kızgın derzler: demir erimeyi bekliyor
  for (let x = 206; x < 314; x += 6) z.px(x, 174, '#c95a1a');
  z.bitir();
  hdDoku(scene, 'e_zemin', gw, gh, (g) => E.ergenekonZemin(g, gw, gh, yolX), 2);
  return 'e_zemin';
}
