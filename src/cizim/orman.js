// Kayın Ormanı çizimleri — sonbahar kayınları, yosunlu kaya, orman tabanı ve patika (Mr. Anduv! görsel kalite tabanı).
import { OL, ton, daire, elips, kutu, egri, boya, dog, dai, cizgi, tohum } from './kalem.js';

const TONLAR = {
  yesil: ['#2f5222', '#4e7d3a', '#6d9c4a', '#a8cc70'],
  koyu: ['#1e3a1a', '#36602e', '#4f7d3c', '#82ae5c'],
  bakir: ['#5e2e14', '#a8582a', '#d4843a', '#f0bc6a'],
};

/* Kayın — 60×84, tabanı altta: gümüş gövde, kara halkalı kabuk, katmanlı yaprak tacı */
export function kayin(g, tonAd, tohumNo = 1) {
  const [d, o, a, p] = TONLAR[tonAd];
  const r = tohum(tohumNo * 31 + tonAd.length * 7);
  // kök ve gövde
  g.beginPath(); g.moveTo(22, 83.4); g.quadraticCurveTo(26.4, 79, 26.8, 70); g.lineTo(27.6, 42); g.lineTo(32.4, 42); g.lineTo(33.2, 70);
  g.quadraticCurveTo(33.6, 79, 38.4, 83.4); g.quadraticCurveTo(30, 82, 22, 83.4); g.closePath();
  boya(g, dog(g, 26, 0, 34, 0, ['#f2efe4', '#d3cebf', '#a9a394', '#7d786c']), OL, 0.6);
  // kabuk halkaları (kayının kara izleri)
  for (const [y, x, w] of [[50, 28.4, 2.4], [56, 30.4, 2], [62, 28, 2.6], [69, 30.6, 2.2], [75, 28.2, 2]]) {
    g.beginPath(); g.ellipse(x + w / 2, y, w / 2 + 0.4, 0.55, 0, 0, 6.3); g.fillStyle = '#3a3a33'; g.fill();
  }
  // ince dal
  g.beginPath(); g.moveTo(32.4, 47); g.quadraticCurveTo(37, 44, 40, 38); g.strokeStyle = OL; g.lineWidth = 1.6; g.stroke(); g.strokeStyle = '#bdb7a8'; g.lineWidth = 0.8; g.stroke();
  // tacın gövdeye düşen gölgesi
  g.fillStyle = 'rgba(20,30,15,0.45)'; g.fillRect(27.7, 42, 4.6, 6);
  // taç: üst üste yuvarlak kümeler, sol üstten ışık
  const kume = [[30, 30, 23, 17], [14, 38, 11, 8.6], [46, 38, 11, 8.6], [30, 12, 14, 10], [19, 20, 12, 9], [41, 20, 12, 9], [30, 41, 15, 6]];
  // arka gölge katmanı
  for (const [cx, cy, rx, ry] of kume) { elips(g, cx + 1.4, cy + 1.6, rx, ry); g.fillStyle = d; g.fill(); }
  g.save();
  g.beginPath(); for (const [cx, cy, rx, ry] of kume) { g.moveTo(cx + rx, cy); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); }
  g.lineWidth = 1.2; g.strokeStyle = OL; g.stroke();
  for (const [cx, cy, rx, ry] of kume) { elips(g, cx, cy, rx, ry); g.fillStyle = dai(g, cx - rx * 0.4, cy - ry * 0.5, 1, Math.max(rx, ry) * 1.3, [p, a, o, d]); g.fill(); }
  // yaprak dokusu: küçük ışıklı ve gölgeli lekeler
  g.beginPath(); for (const [cx, cy, rx, ry] of kume) { g.moveTo(cx + rx, cy); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); } g.clip();
  for (let i = 0; i < 150; i++) {
    const x = 6 + r() * 48, y = 2 + r() * 46, isik = (30 - x) * 0.02 + (25 - y) * 0.03 + (r() - 0.5) * 0.6;
    elips(g, x, y, 1.6 + r() * 1.4, 1.1 + r() * 0.8, r() * 3); g.fillStyle = isik > 0.25 ? p : isik > -0.2 ? a : isik > -0.6 ? o : d; g.globalAlpha = 0.75; g.fill(); g.globalAlpha = 1;
  }
  g.fillStyle = dog(g, 0, 30, 0, 48, ['rgba(10,20,5,0)', 'rgba(10,20,5,0.35)']); g.fillRect(0, 30, 60, 20);
  g.restore();
  // birkaç düşen yaprak
  for (let i = 0; i < 3; i++) { const x = 10 + r() * 40, y = 52 + r() * 26; elips(g, x, y, 1.3, 0.7, r() * 3); boya(g, a, 'rgba(30,20,10,0.6)', 0.3); }
}

/* Yosunlu kaya — 39×27 */
export function kaya(g) {
  egri(g, [3, 24, 2, 15, 9, 6, 20, 3, 31, 6, 37, 15, 36, 24, 20, 26]);
  boya(g, dai(g, 14, 8, 1, 30, ['#bdb9ae', '#8f8b82', '#5c5a53', '#3f3d38']), OL, 0.7);
  // çatlak ve kenar ışığı
  g.beginPath(); g.moveTo(22, 6); g.lineTo(20, 13); g.lineTo(24, 18); g.strokeStyle = 'rgba(40,38,34,0.7)'; g.lineWidth = 0.6; g.stroke();
  g.beginPath(); g.moveTo(5, 14); g.quadraticCurveTo(9, 7, 19, 4.4); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 0.9; g.stroke();
  // yosun örtüsü
  g.beginPath(); g.moveTo(6, 11); g.quadraticCurveTo(12, 3.6, 22, 4); g.quadraticCurveTo(26, 6, 24, 8); g.quadraticCurveTo(17, 7.6, 13, 11.4); g.quadraticCurveTo(9, 13, 6, 11); g.closePath();
  boya(g, dog(g, 6, 4, 22, 12, ['#9cc266', '#5d8c45', '#3f6b2a']), null);
  const r = tohum(5); for (let i = 0; i < 14; i++) { daire(g, 8 + r() * 15, 6 + r() * 5, 0.5); g.fillStyle = r() < 0.5 ? '#b8d88a' : '#2f5222'; g.fill(); }
}

/* Orman tabanı (gw×gh) + kıvrılan patika + Tepegöz'ün açıklığı — yumuşak, boyalı */
export function ormanZemin(g, gw, gh, yolX) {
  const r = tohum(613);
  g.fillStyle = '#2f4a24'; g.fillRect(0, 0, gw, gh);
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  for (let i = 0; i < 90; i++) leke(r() * gw, r() * gh, 30 + r() * 80, r() < 0.5 ? 'rgba(90,130,60,0.35)' : 'rgba(15,30,12,0.35)');
  // ışık huzmeleri (tacın arasından düşen güneş lekeleri)
  for (let i = 0; i < 26; i++) leke(r() * gw, r() * gh, 14 + r() * 24, 'rgba(220,210,130,0.18)');
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? `rgba(20,35,15,${0.15 + r() * 0.2})` : `rgba(110,150,70,${0.1 + r() * 0.15})`; g.fillRect(r() * gw, r() * gh, 0.8 + r(), 0.8 + r()); }
  // dökülmüş yapraklar
  for (let i = 0; i < 900; i++) { const x = r() * gw, y = r() * gh; elips(g, x, y, 1.3 + r(), 0.6 + r() * 0.4, r() * 3); g.fillStyle = ['#8a5a2e', '#a8662e', '#6b4423', '#c98a3a', '#7a4a22'][i % 5]; g.globalAlpha = 0.85; g.fill(); g.globalAlpha = 1; }
  // eğrelti otları
  const egrelti = (x, y, s) => {
    for (const yon of [-1, 1]) for (let k = 0; k < 3; k++) {
      const a = -Math.PI / 2 + yon * (0.5 + k * 0.35), l = (9 - k * 1.6) * s;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.8, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.7);
      g.strokeStyle = '#5d8c45'; g.lineWidth = 1.1 * s; g.stroke();
      for (let t = 0.3; t < 1; t += 0.18) { const px = x + Math.cos(a) * l * t, py = y + Math.sin(a) * l * 0.75 * t; cizgi(g, px, py, px + yon * 1.6 * s, py - 1.2 * s, '#77a454', 0.6 * s); }
    }
  };
  for (let i = 0; i < 170; i++) { const x = r() * gw, y = r() * gh; if (Math.abs(x - yolX(y)) < 44) continue; egrelti(x, y, 0.7 + r() * 0.6); }
  // mantarlar
  for (let i = 0; i < 50; i++) {
    const x = r() * gw, y = r() * gh, k = r() < 0.5; if (Math.abs(x - yolX(y)) < 44) continue;
    kutu(g, x - 0.7, y - 2.4, 1.4, 2.6, 0.5); boya(g, '#efe9dc', 'rgba(30,20,10,0.6)', 0.3);
    g.beginPath(); g.ellipse(x, y - 2.4, 2.6, 1.8, 0, Math.PI, 0); g.closePath(); boya(g, k ? '#c8382c' : '#a8743a', 'rgba(30,20,10,0.6)', 0.3);
    if (k) for (const [dx, dy] of [[-1, -3.2], [0.8, -3.6], [1.6, -2.8]]) { daire(g, x + dx, y + dy, 0.35); g.fillStyle = '#f6f2e8'; g.fill(); }
  }
  // açıklık: Tepegöz'ün otlağı (ezilmiş çimen, toprak, kemikler)
  leke(260, 230, 150, 'rgba(110,120,60,0.75)');
  elips(g, 260, 240, 74, 42); g.fillStyle = dai(g, 255, 236, 4, 76, ['#7a6238', '#6b5530', 'rgba(90,75,40,0)']); g.fill();
  for (const [x, y, a] of [[220, 260, 0.3], [300, 220, -0.5], [240, 200, 1.2], [318, 262, 0.1]]) {
    g.save(); g.translate(x, y); g.rotate(a); kutu(g, -4, -0.8, 8, 1.6, 0.8); boya(g, '#e9e5d8', 'rgba(40,30,20,0.7)', 0.35);
    for (const s of [-1, 1]) { daire(g, s * 4.4, -0.7, 1.1); daire(g, s * 4.4, 0.7, 1.1); } g.fillStyle = '#e9e5d8'; g.fill(); g.restore();
  }
  // patika
  g.beginPath(); for (let y = 0; y <= gh; y += 8) g.lineTo(yolX(y) - 34, y); for (let y = gh; y >= 0; y -= 8) g.lineTo(yolX(y) + 34, y); g.closePath();
  g.fillStyle = '#5a4628'; g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 2600; i++) { const y = r() * gh, x = yolX(y) + (r() - 0.5) * 72; g.fillStyle = r() < 0.5 ? 'rgba(45,32,15,0.35)' : 'rgba(140,115,75,0.3)'; g.fillRect(x, y, 1 + r() * 1.6, 1 + r() * 1.6); }
  for (let y = 0; y < gh; y += 10 + r() * 14) { const x = yolX(y) + (r() - 0.5) * 56; elips(g, x, y, 1.6 + r() * 1.4, 1.1 + r() * 0.7); boya(g, dog(g, 0, y - 2, 0, y + 2, ['#c4c0b4', '#8d8a80']), 'rgba(40,30,20,0.5)', 0.3); }
  // kenarlarda yumuşak gölge (patika ormanın içine gömülsün)
  for (let y = 0; y < gh; y += 6) for (const s of [-1, 1]) { g.fillStyle = 'rgba(25,35,15,0.18)'; g.fillRect(yolX(y) + s * 30 - (s < 0 ? 0 : 4), y, 4, 6); }
  g.restore();
  // yola uzanan kökler
  for (let y = 40; y < gh; y += 90 + r() * 70) {
    const sol = r() < 0.5, x0 = yolX(y) + (sol ? -40 : 40), x1 = yolX(y) + (sol ? -12 : 12);
    g.beginPath(); g.moveTo(x0, y); g.bezierCurveTo((x0 + x1) / 2, y - 4, (x0 + x1) / 2, y + 5, x1, y + 2); g.strokeStyle = '#2a1e10'; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = '#6b4a2a'; g.lineWidth = 1.2; g.stroke();
  }
}
