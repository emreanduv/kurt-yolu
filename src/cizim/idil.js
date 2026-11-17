// İdil Kıyısı çizimleri — saz, sal, Kara Tümen çadırı, sandık, köprü, çayır/nehir/göl zemini (Mr. Anduv! görsel kalite tabanı).
import { OL, ton, daire, elips, kutu, kapsul, cokgen, egri, boya, dog, dai, cizgi, tohum } from './kalem.js';

/* Saz öbeği — 33×39 (üç çeşit) */
export function saz(g, n = 0) {
  const r = tohum(41 + n * 13);
  const boylar = [24, 33, 18, 36, 27, 21].map((b, i) => b - ((i + n) % 3) * 3);
  boylar.forEach((b, i) => {
    const x = 4 + i * 4.8, egim = (i - 2.5) * 1.6 + (r() - 0.5) * 2, uc = 38 - b;
    g.beginPath(); g.moveTo(x - 1.1, 38.6); g.quadraticCurveTo(x + egim * 0.3, 38 - b * 0.5, x + egim, uc); g.quadraticCurveTo(x + egim * 0.3 + 0.8, 38 - b * 0.5, x + 1.1, 38.6); g.closePath();
    boya(g, dog(g, 0, uc, 0, 38.6, ['#a8cc70', '#7f9f55', '#55722f']), 'rgba(28,36,20,0.85)', 0.45);
    if (i % 2 === 0) {   // kamış püskülü
      kapsul(g, x + egim, uc - 1, x + egim * 1.04, uc + 5, 1.5); boya(g, dog(g, 0, uc, 0, uc + 6, ['#a8703a', '#5a3a20']), 'rgba(28,20,10,0.8)', 0.4);
      cizgi(g, x + egim, uc - 1, x + egim * 1.06, uc - 4, '#6f8f4a', 0.5);
    }
  });
  elips(g, 16.5, 38.4, 13, 1.4); g.fillStyle = 'rgba(30,40,20,0.35)'; g.fill();
}

/* Sal — 54×21 (yukarıdan bakış): bağlı kütükler */
export function sal(g) {
  for (let i = 0; i < 6; i++) {
    const x = 1 + i * 8.8;
    kutu(g, x, 0.6, 8.2, 19.8, 3.6); boya(g, dog(g, x, 0, x + 8.2, 0, ['#c49460', '#8a5a2e', '#5a3a20']), OL, 0.5);
    elips(g, x + 4.1, 2.6, 3, 1.6); boya(g, dai(g, x + 4, 2.6, 0, 3, ['#e0c090', '#a8703a']), 'rgba(40,25,10,0.7)', 0.35);
    cizgi(g, x + 2.4, 6, x + 2.8, 17, 'rgba(60,35,15,0.4)', 0.5);
  }
  for (const y of [5, 15.6]) { kutu(g, 0, y - 1.1, 54, 2.2, 1); boya(g, dog(g, 0, y - 1, 0, y + 1, ['#d8c8a0', '#a8977a']), 'rgba(40,30,15,0.7)', 0.35); }
}

/* Kara Tümen çadırı — 60×54: kara keçe, kızıl tuğ, kızıl şerit */
export function cadir(g) {
  // tuğ direği ve kızıl flama
  kapsul(g, 31, 2, 31, 16, 0.9); boya(g, '#5a3a20', OL, 0.4);
  g.beginPath(); g.moveTo(31.6, 2); g.quadraticCurveTo(38, 2.4, 44, 4.6); g.quadraticCurveTo(38, 5.6, 31.6, 7.6); g.closePath(); boya(g, dog(g, 31, 0, 44, 0, ['#d8483a', '#a8322a', '#7a2020']), OL, 0.45);
  // çadır gövdesi
  g.beginPath(); g.moveTo(31, 10); g.quadraticCurveTo(14, 30, 2, 52.6); g.quadraticCurveTo(31, 54.6, 58, 52.6); g.quadraticCurveTo(48, 30, 31, 10); g.closePath();
  boya(g, dog(g, 4, 0, 58, 0, ['#4a4a56', '#2f2f38', '#22222a', '#16161c']), OL, 0.7);
  g.save(); g.clip();
  g.strokeStyle = 'rgba(90,90,110,0.35)'; g.lineWidth = 0.5; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(31, 10); g.lineTo(31 + i * 9, 54); g.stroke(); }
  g.fillStyle = dog(g, 0, 10, 0, 30, ['rgba(140,140,170,0.25)', 'rgba(140,140,170,0)']); g.fillRect(0, 10, 60, 20);
  g.restore();
  // kızıl şerit
  g.beginPath(); g.moveTo(4.6, 47.4); g.quadraticCurveTo(31, 49.4, 55.6, 47.4); g.strokeStyle = '#a8322a'; g.lineWidth = 1.6; g.stroke();
  // kapı açıklığı (içeriden kızıl ışık)
  g.beginPath(); g.moveTo(31, 33); g.quadraticCurveTo(25.6, 43, 24.6, 53.4); g.lineTo(37.4, 53.4); g.quadraticCurveTo(36.4, 43, 31, 33); g.closePath();
  boya(g, dai(g, 31, 52, 1, 18, ['#8a3a1a', '#3a1610', '#0e0a0c']), OL, 0.5);
  cizgi(g, 31, 33, 31, 53.4, 'rgba(120,60,40,0.5)', 0.5);
}

/* Sandık — 33×18 */
export function sandik(g) {
  kutu(g, 0.6, 3, 31.8, 14.4, 1.2); boya(g, dog(g, 0, 3, 0, 17.4, ['#9a6a3a', '#6b4423', '#43280f']), OL, 0.55);
  g.beginPath(); g.moveTo(0.6, 6); g.quadraticCurveTo(16.5, -0.6, 32.4, 6); g.lineTo(32.4, 7.6); g.lineTo(0.6, 7.6); g.closePath(); boya(g, dog(g, 0, 1, 0, 8, ['#c49460', '#8a5a2e']), OL, 0.55);
  for (const x of [5, 27.6]) { kutu(g, x - 1, 2.6, 2, 14.8, 0.5); boya(g, dog(g, x - 1, 0, x + 1, 0, ['#b4b0a4', '#6d6a63']), OL, 0.35); }
  kutu(g, 14.6, 8.4, 3.8, 4.4, 0.8); boya(g, dog(g, 0, 8, 0, 13, ['#f6d37a', '#c9932e']), OL, 0.4); daire(g, 16.5, 10.8, 0.6); g.fillStyle = '#3a2414'; g.fill();
}

/* Köprü — 144×30 (yukarıdan, kuru çay üstünde Deli Dumrul'un köprüsü) */
export function kopru(g) {
  for (const x of [3, 45, 93, 138]) { kapsul(g, x, 1.4, x, 28.6, 2.6); boya(g, dog(g, x - 2.6, 0, x + 2.6, 0, ['#8a5a2e', '#5a3a20', '#3a2414']), OL, 0.5); }
  for (let i = 0; i < 24; i++) {
    const x = 0.6 + i * 6;
    kutu(g, x, 6, 5.6, 17.4, 0.8); boya(g, dog(g, 0, 6, 0, 23.4, [i % 3 ? '#b88450' : '#a8703a', '#8a5a2e', '#6b4423']), OL, 0.45);
    cizgi(g, x + 1.6, 8, x + 2, 21, 'rgba(60,35,15,0.35)', 0.4);
  }
  for (const y of [4.6, 24.8]) { kutu(g, 0, y - 1.3, 144, 2.6, 1.2); boya(g, dog(g, 0, y - 1.3, 0, y + 1.3, ['#d8c8a0', '#a8977a']), OL, 0.4); }
}

/* Çayır, yol, nehirler, bataklık ve Evren'in gölü — gw×gh */
export function idilZemin(g, gw, gh, yolX, nehirler) {
  const r = tohum(907);
  g.fillStyle = '#6f8f4a'; g.fillRect(0, 0, gw, gh);
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  for (let i = 0; i < 90; i++) leke(r() * gw, r() * gh, 30 + r() * 80, r() < 0.5 ? 'rgba(150,180,100,0.3)' : 'rgba(60,85,40,0.3)');
  for (let i = 0; i < 9000; i++) { g.fillStyle = r() < 0.5 ? `rgba(60,85,40,${0.12 + r() * 0.15})` : `rgba(170,200,120,${0.1 + r() * 0.15})`; g.fillRect(r() * gw, r() * gh, 0.8 + r(), 0.8 + r()); }
  const ot = (x, y, s) => { for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.25, l = (4 + r() * 4) * s; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.4, y + Math.sin(a) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.strokeStyle = k % 2 ? '#9cbf68' : '#55722f'; g.lineWidth = 0.8 * s; g.stroke(); } };
  for (let i = 0; i < 360; i++) ot(r() * gw, r() * gh, 0.7 + r() * 0.6);
  for (let i = 0; i < 260; i++) {
    const x = r() * gw, y = r() * gh, c = ['#f2eee4', '#e6c46a', '#b8a0e0', '#e88a9a'][i % 4];
    for (let p = 0; p < 5; p++) { const a = p / 5 * 6.28; daire(g, x + Math.cos(a), y + Math.sin(a), 0.8); g.fillStyle = c; g.fill(); }
    daire(g, x, y, 0.5); g.fillStyle = '#c9a24a'; g.fill();
  }
  // yol
  g.beginPath(); for (let y = 0; y <= gh; y += 8) g.lineTo(yolX(y) - 26, y); for (let y = gh; y >= 0; y -= 8) g.lineTo(yolX(y) + 26, y); g.closePath();
  g.fillStyle = '#9c8a5a'; g.fill();
  g.save(); g.clip(); for (let i = 0; i < 2000; i++) { const y = r() * gh, x = yolX(y) + (r() - 0.5) * 54; g.fillStyle = r() < 0.5 ? 'rgba(110,95,60,0.35)' : 'rgba(210,195,150,0.3)'; g.fillRect(x, y, 1 + r() * 1.4, 1 + r() * 1.4); } g.restore();
  // nehirler
  for (const ny of nehirler) {
    g.fillStyle = dog(g, 0, ny - 42, 0, ny + 42, ['rgba(184,168,126,0)', '#b8a87e', '#c9b98f', '#c9b98f', '#b8a87e', 'rgba(184,168,126,0)']); g.fillRect(0, ny - 42, gw, 84);
    g.fillStyle = dog(g, 0, ny - 30, 0, ny + 30, ['#7fb8e0', '#3f7fb5', '#2f6aa0', '#3f7fb5', '#5f9fcf']); g.fillRect(0, ny - 30, gw, 60);
    for (const [y, c] of [[ny - 30, 'rgba(230,245,255,0.8)'], [ny + 29, 'rgba(200,230,250,0.6)']]) { g.beginPath(); g.moveTo(0, y); for (let x = 0; x <= gw; x += 6) g.lineTo(x, y + Math.sin(x * 0.2) * 1.1); g.strokeStyle = c; g.lineWidth = 1.4; g.stroke(); }
    for (let i = 0; i < 70; i++) { const x = r() * gw, y = ny - 22 + r() * 44, l = 8 + r() * 14; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 1.2, x + l, y); g.strokeStyle = `rgba(200,235,255,${0.25 + r() * 0.35})`; g.lineWidth = 0.7; g.stroke(); }
    for (let i = 0; i < 50; i++) { const x = r() * gw, y = ny + (r() < 0.5 ? -36 : 36) + (r() - 0.5) * 4; elips(g, x, y, 1.4 + r(), 1 + r() * 0.6); boya(g, '#a8a498', 'rgba(50,40,30,0.5)', 0.3); }
  }
  // bataklık
  leke(130, 440, 110, 'rgba(60,75,50,0.9)');
  for (const [x, y, rx, ry] of [[110, 450, 45, 20], [170, 420, 30, 15], [85, 420, 18, 9]]) { elips(g, x, y, rx, ry); g.fillStyle = dai(g, x - rx * 0.3, y - ry * 0.4, 1, rx, ['#5f8f7a', '#3f6b5a', '#2f5a4a']); g.fill(); g.strokeStyle = 'rgba(30,45,30,0.6)'; g.lineWidth = 0.8; g.stroke(); }
  const nilufer = (x, y) => { g.beginPath(); g.arc(x, y, 3, 0.4, 6.0); g.lineTo(x, y); g.closePath(); boya(g, '#6f9f45', 'rgba(30,50,20,0.7)', 0.35); for (let p = 0; p < 5; p++) { const a = p / 5 * 6.28; elips(g, x + Math.cos(a) * 1.2, y - 1 + Math.sin(a) * 0.8, 1, 0.6, a); g.fillStyle = '#f2c0d0'; g.fill(); } daire(g, x, y - 1, 0.5); g.fillStyle = '#f6d37a'; g.fill(); };
  for (const [x, y] of [[100, 446], [124, 456], [168, 418], [90, 420]]) nilufer(x, y);
  // Evren'in gölü: kumlu kıyı, derinleşen su, yansıma
  elips(g, 260, 230, 170, 85); g.fillStyle = dai(g, 260, 230, 100, 172, ['#c9b98f', '#b8a87e', 'rgba(127,159,85,0)']); g.fill();
  elips(g, 260, 220, 150, 65); g.fillStyle = dai(g, 245, 212, 4, 152, ['#163a5e', '#20426a', '#2f5f8e', '#5f9fcf']); g.fill();
  g.strokeStyle = 'rgba(220,240,255,0.7)'; g.lineWidth = 1.2; g.stroke();
  for (let i = 0; i < 40; i++) { const a = r() * 6.28, rr = 0.3 + r() * 0.55, x = 260 + Math.cos(a) * 150 * rr, y = 220 + Math.sin(a) * 65 * rr; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - 1, x + 9, y); g.strokeStyle = 'rgba(160,210,240,0.45)'; g.lineWidth = 0.7; g.stroke(); }
  leke(230, 200, 40, 'rgba(255,255,255,0.12)');
  for (const [x, y] of [[140, 250], [372, 196], [178, 176], [350, 262]]) nilufer(x, y);
}
