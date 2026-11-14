// Altay Dağı: kara ay gecesi, mor taşlar, taş basamaklar, uçurum, zirvenin tamgalı çemberi, kutsal pınar.
import { tuval, zeminTuvali } from './piksel.js';
import { hdDoku } from '../netlik.js';
import * as A from '../cizim/altay.js';

const P = { k: '#0d0b12' };
const hs = (x, y) => (((x * 73856093) ^ (y * 19349663)) >>> 0) % 7;

function kaya(scene, anahtar, w, kar) {
  const h = Math.round(w * 1.05), t = tuval(w + 3, h + 1, P), tepe = Math.round(w * 0.45);
  for (let y = 0; y <= h; y++) {
    const oran = y / h, sol = tepe - tepe * oran, sag = tepe + (w - tepe) * oran;
    for (let x = Math.round(sol); x <= Math.round(sag); x++) {
      const isik = (x - tepe) / Math.max(1, (sag - sol) / 2);
      let c = isik < -0.35 ? '#7a7290' : isik > 0.35 ? '#3a3546' : hs(x, y) === 0 ? '#4d465e' : '#5a5466';
      if (kar && y < h * 0.3 && isik < 0.3) c = y < h * 0.18 ? '#eef0f8' : '#c9c6dc';
      t.nokta(x, y, c);
    }
  }
  t.nokta(tepe - 1, Math.round(h * 0.6), '#2a2633'); t.nokta(tepe, Math.round(h * 0.6) + 1, '#2a2633');
  t.hat();
  t.doku(scene, anahtar, 3);
}

function pinar(scene) {
  const t = tuval(31, 18, P);
  t.elips(15, 9, 15, 8, (x, y) => (hs(x, y) < 2 ? '#5a5853' : y < 8 ? '#8d8a80' : '#6d6a63'));
  t.elips(15, 9, 11, 5, (x, y) => (y < 8 ? '#4f88a9' : '#6fa8c9'));
  t.elips(12, 8, 3, 1, '#dff2ff');
  t.nokta(19, 11, '#dff2ff'); t.nokta(20, 11, '#bfe4f5');
  [[4, 4], [26, 5], [3, 13]].forEach(([x, y]) => { t.nokta(x, y, '#5d8c45'); t.nokta(x + 1, y, '#77a64f'); });
  t.hat();
  t.doku(scene, 'a_pinar', 3);
}

function mangal(scene) {   // zirvedeki mor ateşli taş mangal
  const t = tuval(7, 9, P);
  t.dikdortgen(1, 5, 5, 4, '#4d465e'); t.dikdortgen(0, 5, 7, 1, '#7a7290');
  t.elips(3, 3, 2, 2.5, '#6a4a9a'); t.nokta(3, 3, '#c9a8f0'); t.nokta(3, 1, '#a07ad0');
  t.hat();
  t.doku(scene, 'a_mangal', 3);
}

export function altaySanatHazirla(scene) {
  kaya(scene, 'a_kaya0', 7, false); kaya(scene, 'a_kaya1', 9, true); kaya(scene, 'a_kaya2', 11, true);
  pinar(scene); mangal(scene);
  [[7, false], [9, true], [11, true]].forEach(([w, kar], i) => hdDoku(scene, 'a_kaya' + i, (w + 3) * 3, (Math.round(w * 1.05) + 1) * 3, (g) => A.kaya(g, w, kar)));
  hdDoku(scene, 'a_pinar', 93, 54, A.pinar); hdDoku(scene, 'a_mangal', 21, 27, A.mangal);
}

export function altayZemini(scene, gw, gh, yolX, ucurum) {
  const z = zeminTuvali(scene, 'a_zemin', gw, gh, 'altay-zemin', '#3a3546');
  z.serp(6000, ['#433d52', '#302b3b', '#4d465e', '#2a2633', '#3f394d']);
  // kırağı ve yosun lekeleri
  for (let i = 0; i < 50; i++) { const x = z.r.between(0, gw), y = z.r.between(320, gh), rx = z.r.between(9, 20); z.elips(x, y, rx, rx * 0.5, () => (z.r.frac() < 0.5 ? '#4d5a52' : '#46524a')); }
  z.serp(500, ['#56506a', '#625b78'], 0, 300, gw, gh);
  // taş basamaklı yol
  for (let y = 0; y < gh; y += 18) {
    const x = yolX(y);
    for (let yy = y; yy < y + 15; yy += 3) for (let xx = x - 33; xx < x + 33; xx += 3) {
      const kose = (yy === y || yy >= y + 12) && (xx < x - 27 || xx > x + 27);
      if (kose) continue;
      z.px(xx, yy, yy === y ? '#7a7290' : yy >= y + 12 ? '#3a3546' : z.r.frac() < 0.12 ? '#4d465e' : '#5a5466');
    }
    if (z.r.frac() < 0.5) { const cx = x + z.r.between(-20, 20); z.px(cx, y + 6, '#3a3546'); z.px(cx + 3, y + 9, '#3a3546'); }
    for (let xx = x - 30; xx < x + 30; xx += 3) z.px(xx, y + 15, '#24202e');
  }
  // uçurum: dişli kaya kenarları, dipte sis
  for (let y = ucurum - 30; y < ucurum + 30; y += 3) for (let x = 0; x < gw; x += 3) {
    const d = Math.abs(y - ucurum), dis = Math.round(Math.sin(x / 7) * 1.5 + Math.sin(x / 3.1)) * 3;
    if (d + dis > 27) continue;
    z.px(x, y, d + dis > 22 ? '#5a5466' : d + dis > 18 ? '#24202e' : d < 6 ? '#16131e' : '#0d0b12');
  }
  for (let i = 0; i < 40; i++) z.px(z.r.between(0, gw), ucurum + z.r.between(-6, 6), '#2a2633');
  // zirve platformu: taş döşeme, tamgalı çember
  z.elips(260, 190, 190, 85, (x, y, d) => (d > 0.9 ? '#2a2633' : ((Math.floor(x / 18) + Math.floor(y / 12)) % 2 ? '#2a2535' : '#24202e')));
  for (let a = 0; a < Math.PI * 2; a += 0.025) {
    const x = 260 + Math.cos(a) * 150, y = 190 + Math.sin(a) * 60;
    z.px(x, y, '#6a4a9a');
    if (Math.round(a * 40) % 25 === 0) { z.px(x - 3, y - 3, '#a07ad0'); z.px(x + 3, y - 3, '#a07ad0'); z.px(x, y + 3, '#a07ad0'); }
  }
  // kara ay gecesinin yıldızları
  for (let i = 0; i < 70; i++) z.px(z.r.between(0, gw), z.r.between(0, 100), `rgba(255,255,255,${(0.25 + z.r.frac() * 0.6).toFixed(2)})`);
  z.bitir();
  hdDoku(scene, 'a_zemin', gw, gh, (g) => A.altayZemin(g, gw, gh, yolX, ucurum), 2);
  return 'a_zemin';
}
