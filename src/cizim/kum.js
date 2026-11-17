// Kızılkum çizimleri — saksağul, taş kuyu, Saruca'nın kızıl çadırı, vaha ılgını, rüzgâr dalgalı kum, kum tepeleri, vaha (Mr. Anduv! görsel kalite tabanı).
import { OL, ton, daire, elips, kutu, kapsul, egri, boya, dog, dai, cizgi, tohum } from './kalem.js';

/* Saksağul çalısı — 39×36, tabanı altta: kıvrık kuru dallar, pullu yeşil uçlar */
export function saksagul(g, ters = false) {
  const r = tohum(ters ? 23 : 11);
  if (ters) { g.translate(39, 0); g.scale(-1, 1); }
  elips(g, 19.5, 34.6, 14, 1.8); g.fillStyle = 'rgba(90,55,20,0.3)'; g.fill();
  const dallar = [[19, 35, 19, 22, 20, 17], [19, 22, 12, 14, 9, 8], [19, 22, 26, 16, 28, 11], [10, 11, 6, 6, 3, 3], [27, 13, 31, 9, 34, 5], [19, 28, 11, 23, 6, 19], [19, 26, 27, 23, 31, 21]];
  for (const [x0, y0, cx, cy, x1, y1] of dallar) {
    for (const [c, w] of [[OL, 2.4], ['#7a6644', 1.4]]) { g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(cx, cy, x1, y1); g.strokeStyle = c; g.lineWidth = w * (y0 > 25 ? 1.2 : 0.85); g.lineCap = 'round'; g.stroke(); }
    g.beginPath(); g.moveTo(x0 - 0.3, y0); g.quadraticCurveTo(cx - 0.4, cy, x1 - 0.3, y1); g.strokeStyle = 'rgba(230,210,170,0.4)'; g.lineWidth = 0.4; g.stroke();
  }
  // uç püskülleri: ince yeşil filizler
  const uclar = [[9, 8], [3, 3], [6, 19], [28, 11], [34, 5], [31, 21], [20, 17], [14, 13], [24, 14], [5, 6]];
  for (const [x, y] of uclar) {
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.42 + (r() - 0.5) * 0.3, l = 3.4 + r() * 3;
      g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.5, y + Math.sin(a) * l * 0.5 + 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.strokeStyle = 'rgba(40,40,15,0.8)'; g.lineWidth = 1.3; g.stroke();
      g.strokeStyle = k % 3 ? '#8a9a5a' : '#b8c884'; g.lineWidth = 0.7; g.stroke();
    }
  }
}

/* Taş kuyu — 60×57: ahşap çatkı, makara, ip, kova; taş bilezik ve derin su */
export function kuyu(g) {
  // direkler ve kiriş
  for (const x of [6, 54]) { kutu(g, x - 2.6, 4, 5.2, 40, 1.2); boya(g, dog(g, x - 2.6, 0, x + 2.6, 0, ['#a8743a', '#6b4423', '#43280f']), OL, 0.6); }
  kutu(g, 1.6, 1, 56.8, 5.4, 1.6); boya(g, dog(g, 0, 1, 0, 6.4, ['#c49460', '#8a5a2e', '#5a3a20']), OL, 0.6);
  cizgi(g, 6, 3, 52, 3, 'rgba(255,230,190,0.35)', 0.6);
  // makara
  daire(g, 30, 9.6, 4); boya(g, dai(g, 29, 8.6, 0, 4, ['#b4b0a4', '#6d6a63', '#3a3833']), OL, 0.55); daire(g, 30, 9.6, 1.2); boya(g, '#3a2414', null);
  // ip ve kova
  cizgi(g, 30, 13, 30, 25, '#3a2a14', 1.4); cizgi(g, 30, 13, 30, 25, '#d8c89a', 0.7);
  g.beginPath(); g.moveTo(25.4, 26); g.lineTo(34.6, 26); g.lineTo(33.4, 32.4); g.lineTo(26.6, 32.4); g.closePath(); boya(g, dog(g, 25, 0, 35, 0, ['#a8743a', '#7a5230', '#4a2a10']), OL, 0.5);
  for (const y of [27.6, 30.8]) cizgi(g, 25.8, y, 34.2, y, '#5a5f66', 0.6);
  g.beginPath(); g.arc(30, 26, 4.4, Math.PI, 0); g.strokeStyle = OL; g.lineWidth = 0.8; g.stroke();
  // taş bilezik
  elips(g, 30, 44.6, 29, 12); boya(g, dog(g, 0, 33, 0, 57, ['#c9b994', '#a8977a', '#7a6a50', '#5a4c38']), OL, 0.8);
  g.save(); elips(g, 30, 44.6, 29, 12); g.clip();
  for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, x = 30 + Math.cos(a) * 24, y = 44.6 + Math.sin(a) * 9.6; elips(g, x, y, 4.6, 3, a + Math.PI / 2); g.fillStyle = i % 2 ? 'rgba(255,240,210,0.18)' : 'rgba(60,45,25,0.18)'; g.fill(); g.strokeStyle = 'rgba(60,45,30,0.55)'; g.lineWidth = 0.5; g.stroke(); }
  g.restore();
  // su ağzı
  elips(g, 30, 43.4, 19, 6.6); boya(g, dai(g, 30, 45, 1, 19, ['#0e1e30', '#1c3248', '#2a4560', '#3a6a90']), OL, 0.7);
  elips(g, 25, 42.4, 5, 1.3); g.fillStyle = 'rgba(160,215,245,0.55)'; g.fill();
  elips(g, 30, 44.2, 3.4, 1.2); g.fillStyle = 'rgba(20,10,0,0.5)'; g.fill();   // kovanın gölgesi
}

/* Saruca'nın kızıl çadırı — 66×54 */
export function cadir(g) {
  kapsul(g, 33.5, 1.4, 33.5, 10, 0.9); boya(g, '#5a3a20', OL, 0.4);
  daire(g, 33.5, 1.6, 1.6); boya(g, dai(g, 33, 1.2, 0, 1.6, ['#fff2b0', '#e6c46a', '#a8822a']), OL, 0.4);
  g.beginPath(); g.moveTo(33.5, 8); g.quadraticCurveTo(18, 26, 2, 53.4); g.quadraticCurveTo(33, 55, 64, 53.4); g.quadraticCurveTo(49, 26, 33.5, 8); g.closePath();
  boya(g, dog(g, 2, 0, 64, 0, ['#c43a2c', '#9a2a22', '#7a2020', '#4e1414']), OL, 0.7);
  g.save(); g.clip();
  for (let i = -4; i <= 4; i++) { g.beginPath(); g.moveTo(33.5, 8); g.lineTo(33.5 + i * 8, 55); g.strokeStyle = 'rgba(255,180,150,0.15)'; g.lineWidth = 0.6; g.stroke(); }
  g.fillStyle = dog(g, 0, 8, 0, 30, ['rgba(255,220,180,0.3)', 'rgba(255,220,180,0)']); g.fillRect(0, 8, 66, 22);
  g.restore();
  // altın kuşak ve tamga deseni
  g.beginPath(); g.moveTo(8.4, 40.6); g.quadraticCurveTo(33, 43.4, 58.6, 40.6); g.strokeStyle = OL; g.lineWidth = 3.2; g.stroke(); g.strokeStyle = '#d8b050'; g.lineWidth = 2.2; g.stroke();
  for (let x = 12; x < 56; x += 5.6) { const y = 41.4 + (1 - ((x - 33) / 26) ** 2) * 1.2; cokgenEl(g, x, y); }
  // kapı
  g.beginPath(); g.moveTo(33.5, 33); g.quadraticCurveTo(27, 44, 26.4, 53.6); g.lineTo(40.6, 53.6); g.quadraticCurveTo(40, 44, 33.5, 33); g.closePath();
  boya(g, dai(g, 33.5, 53, 1, 18, ['#6a2a10', '#3a1010', '#1a0606']), OL, 0.55);
  g.beginPath(); g.moveTo(33.5, 33); g.quadraticCurveTo(38, 40, 37.6, 46); g.strokeStyle = '#e6c46a'; g.lineWidth = 0.8; g.stroke();
}
function cokgenEl(g, x, y) { g.beginPath(); g.moveTo(x, y - 1.1); g.lineTo(x + 1.1, y); g.lineTo(x, y + 1.1); g.lineTo(x - 1.1, y); g.closePath(); g.fillStyle = '#7a2020'; g.fill(); }

/* Vaha ılgını — 36×54: tüylü yeşil taç, pembe çiçek uçları */
export function kavak(g) {
  const r = tohum(29);
  g.beginPath(); g.moveTo(15, 53.4); g.quadraticCurveTo(17, 46, 16.4, 36); g.lineTo(19.6, 36); g.quadraticCurveTo(19.4, 46, 21.6, 53.4); g.closePath();
  boya(g, dog(g, 15, 0, 22, 0, ['#9a6a3a', '#6b4423', '#3f2612']), OL, 0.55);
  const kume = [[18, 24, 14, 13], [10, 30, 8, 7], [26, 30, 8, 7], [18, 11, 10, 9]];
  for (const [cx, cy, rx, ry] of kume) { elips(g, cx + 1.2, cy + 1.4, rx, ry); g.fillStyle = '#2f5222'; g.fill(); }
  g.save(); g.beginPath(); for (const [cx, cy, rx, ry] of kume) { g.moveTo(cx + rx, cy); g.ellipse(cx, cy, rx, ry, 0, 0, 6.3); }
  g.lineWidth = 1.1; g.strokeStyle = OL; g.stroke(); g.clip();
  for (const [cx, cy, rx, ry] of kume) { elips(g, cx, cy, rx, ry); g.fillStyle = dai(g, cx - rx * 0.4, cy - ry * 0.5, 1, Math.max(rx, ry) * 1.3, ['#a8cc70', '#77a64f', '#5d8c45', '#3f6b2a']); g.fill(); }
  for (let i = 0; i < 120; i++) {
    const x = 4 + r() * 28, y = 2 + r() * 36, isik = (18 - x) * 0.03 + (18 - y) * 0.03 + (r() - 0.5) * 0.6;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y + 2.6); g.strokeStyle = isik > 0.2 ? '#c4e090' : isik > -0.3 ? '#6d9c4a' : '#2f5222'; g.lineWidth = 0.7; g.stroke();
  }
  g.restore();
  for (let i = 0; i < 16; i++) { daire(g, 6 + r() * 24, 3 + r() * 26, 0.7); g.fillStyle = r() < 0.5 ? '#f2a6c0' : '#e88aa8'; g.fill(); }
}

/* Kızılkum zemini — gw×gh: ışık-gölgeli rüzgâr dalgaları, çakıl, kemik, kervan izi */
export function kumZemin(g, gw, gh) {
  const r = tohum(331);
  g.fillStyle = dog(g, 0, 0, gw, gh, ['#e2c07a', '#d9b36a', '#d4aa60']); g.fillRect(0, 0, gw, gh);
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  for (let i = 0; i < 70; i++) leke(r() * gw, r() * gh, 40 + r() * 100, r() < 0.6 ? 'rgba(250,226,168,0.35)' : 'rgba(226,160,90,0.14)');
  // dalgalar: rüzgârın çizdiği uzun, kavisli sırtlar (her biri gölge + ışık çifti)
  for (let i = 0; i < 520; i++) {
    const x0 = r() * (gw + 60) - 40, y0 = r() * gh, l = 26 + r() * 50, e = (r() - 0.5) * 6, k = 1.6 + r() * 2.4;
    g.beginPath(); g.moveTo(x0, y0); g.bezierCurveTo(x0 + l * 0.3, y0 - k + e, x0 + l * 0.7, y0 + k * 0.5 + e, x0 + l, y0 + e * 0.6);
    g.strokeStyle = `rgba(170,115,55,${0.16 + r() * 0.16})`; g.lineWidth = 0.9; g.stroke();
    g.beginPath(); g.moveTo(x0 + 2, y0 - 1.3); g.bezierCurveTo(x0 + l * 0.3, y0 - k - 1.3 + e, x0 + l * 0.7, y0 + k * 0.5 - 1.3 + e, x0 + l - 2, y0 + e * 0.6 - 1.3);
    g.strokeStyle = `rgba(255,240,200,${0.25 + r() * 0.2})`; g.lineWidth = 0.7; g.stroke();
  }
  for (let i = 0; i < 6000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(150,100,45,0.25)' : 'rgba(255,240,200,0.35)'; g.fillRect(r() * gw, r() * gh, 0.7, 0.7); }
  // çakıllar
  for (let i = 0; i < 120; i++) { const x = r() * gw, y = r() * gh, s = 1 + r() * 1.8; elips(g, x, y, s * 1.3, s); boya(g, ['#a87a42', '#8d6a3a', '#b8a684'][i % 3], 'rgba(60,35,10,0.6)', 0.3); daire(g, x - s * 0.4, y - s * 0.4, s * 0.35); g.fillStyle = 'rgba(255,240,210,0.6)'; g.fill(); }
  // ağarmış kemikler
  for (const [x, y] of [[60, 1000], [430, 600], [70, 300]]) {
    elips(g, x + 6, y + 3, 9, 1.6); g.fillStyle = 'rgba(120,80,30,0.3)'; g.fill();
    kapsul(g, x, y, x + 10, y - 2, 1.1); boya(g, dog(g, 0, y - 3, 0, y + 1, ['#ffffff', '#e9e5d8', '#c3bdab']), 'rgba(60,45,25,0.8)', 0.4);
    for (const [ex, ey] of [[x, y], [x + 10, y - 2]]) { daire(g, ex - 0.6, ey - 1, 1.4); daire(g, ex + 0.6, ey + 1, 1.4); boya(g, '#f2eee4', 'rgba(60,45,25,0.8)', 0.35); }
    egri(g, [x + 12, y + 3, x + 15, y + 1, x + 17, y + 3, x + 15, y + 5]); boya(g, '#e9e5d8', 'rgba(60,45,25,0.7)', 0.35);
  }
  // kervan izi: deve tabanları (iki loblu)
  for (let y = 300; y < gh; y += 12) {
    const x = 260 + Math.sin(y / 140) * 18;
    for (const [dx, dy] of [[-9, 0], [6, 6]]) { for (const s of [-1, 1]) { elips(g, x + dx + s * 1.3, y + dy, 1.3, 2, s * 0.2); g.fillStyle = 'rgba(150,100,45,0.55)'; g.fill(); } }
  }
}

/* Kum tepesi — merkezi (x,y), 120×40: batıdan ışık, doğuda koyu gölge yüzü, keskin hilal sırt */
export function kumTepesi(g, x, y) {
  elips(g, x + 10, y + 10, 64, 14); g.fillStyle = 'rgba(130,75,25,0.28)'; g.fill();
  const govde = () => { g.beginPath(); g.moveTo(x - 62, y + 8); g.bezierCurveTo(x - 46, y - 10, x - 20, y - 26, x + 4, y - 24); g.bezierCurveTo(x + 26, y - 20, x + 48, y - 6, x + 62, y + 9); g.bezierCurveTo(x + 30, y + 20, x - 30, y + 20, x - 62, y + 8); g.closePath(); };
  govde(); g.fillStyle = dog(g, x - 60, y - 24, x + 10, y + 18, ['#fbe6b2', '#efd08e', '#dcb46c']); g.fill();
  g.save(); govde(); g.clip();
  // gölge yüzü: sırttan doğuya ve aşağı
  g.beginPath(); g.moveTo(x + 4, y - 24); g.bezierCurveTo(x - 4, y - 10, x - 2, y + 4, x - 14, y + 20); g.lineTo(x + 70, y + 20); g.lineTo(x + 70, y - 30); g.closePath();
  g.fillStyle = dog(g, x, y - 20, x + 50, y + 14, ['#b8833f', '#a8763a', '#c4955a']); g.fill();
  // rüzgâr yüzündeki ince dalgalar
  for (let i = 0; i < 6; i++) { const yy = y + 12 - i * 5; g.beginPath(); g.moveTo(x - 56 + i * 6, yy); g.quadraticCurveTo(x - 34 + i * 4, yy - 4, x - 12 - i * 2, yy - 1); g.strokeStyle = 'rgba(190,140,80,0.35)'; g.lineWidth = 0.7; g.stroke(); }
  g.fillStyle = dog(g, 0, y + 6, 0, y + 20, ['rgba(120,70,20,0)', 'rgba(120,70,20,0.25)']); g.fillRect(x - 64, y + 6, 130, 16);
  g.restore();
  // keskin sırt: ışıklı çizgi
  g.beginPath(); g.moveTo(x - 50, y - 2); g.bezierCurveTo(x - 30, y - 18, x - 10, y - 25, x + 4, y - 24); g.bezierCurveTo(x - 4, y - 10, x - 2, y + 4, x - 14, y + 18);
  g.strokeStyle = 'rgba(255,248,220,0.9)'; g.lineWidth = 1.1; g.stroke();
  govde(); g.strokeStyle = 'rgba(120,75,30,0.35)'; g.lineWidth = 0.6; g.stroke();
}

/* Saruca'nın vahası — (260,230) çevresi: çayır, kıyı, su, yansıma */
export function vaha(g) {
  const r = tohum(77);
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  elips(g, 260, 230, 166, 84); g.fillStyle = dai(g, 260, 230, 110, 168, ['#9fa860', 'rgba(217,179,106,0)']); g.fill();
  elips(g, 260, 230, 156, 76); g.fillStyle = dai(g, 250, 220, 10, 158, ['#86a85a', '#759a4e', '#6f8f4a', '#8a9a5a']); g.fill();
  g.save(); elips(g, 260, 230, 156, 76); g.clip();
  for (let i = 0; i < 1600; i++) { const a = r() * 6.28, rr = Math.sqrt(r()), x = 260 + Math.cos(a) * 156 * rr, y = 230 + Math.sin(a) * 76 * rr; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 2, y - 2.5 - r() * 2); g.strokeStyle = r() < 0.5 ? '#a8cc70' : '#4f7d3a'; g.globalAlpha = 0.55; g.lineWidth = 0.7; g.stroke(); }
  g.globalAlpha = 1; g.restore();
  // kıyı kumu ve göl
  elips(g, 260, 211, 62, 26); g.fillStyle = '#d9c38a'; g.fill();
  elips(g, 260, 210, 56, 21); g.fillStyle = dai(g, 252, 205, 2, 58, ['#1e4a78', '#2a5f95', '#3f7fb5', '#6fb0dc']); g.fill(); g.strokeStyle = 'rgba(230,248,255,0.85)'; g.lineWidth = 1.1; g.stroke();
  for (let i = 0; i < 14; i++) { const x = 220 + r() * 80, y = 200 + r() * 18; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 3, y - 0.8, x + 7, y); g.strokeStyle = 'rgba(180,225,250,0.6)'; g.lineWidth = 0.6; g.stroke(); }
  leke(244, 202, 18, 'rgba(255,255,255,0.22)');
  // kıyıda saz
  for (const [x, y] of [[206, 214], [212, 220], [312, 212], [306, 222], [258, 232]]) for (let k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x + k, y); g.quadraticCurveTo(x + k - 1, y - 4, x + k + (k - 1.5), y - 8 - k); g.strokeStyle = k % 2 ? '#9cbf68' : '#55722f'; g.lineWidth = 0.8; g.stroke(); }
}
