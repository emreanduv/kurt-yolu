// Altay Dağı çizimleri — kara ay gecesinin mor kayaları, kutsal pınar, mor ateşli taş mangal, taş basamaklar, uçurum, tamgalı çember (Mr. Anduv! görsel kalite tabanı).
import { OL, ton, daire, elips, kutu, kapsul, cokgen, egri, boya, dog, dai, cizgi, tohum } from './kalem.js';

/* Kaya — w (7/9/11 küçük ölçü): 30×24, 36×30, 42×39; tabanı altta, kar şapkalı olabilir */
export function kaya(g, w, kar) {
  const W = (w + 3) * 3, H = (Math.round(w * 1.05) + 1) * 3, tx = W * 0.42, r = tohum(w * 7 + (kar ? 1 : 0));
  const yol = () => egri(g, [1.6, H - 1, 3, H * 0.6, tx - W * 0.2, H * 0.18, tx, 1.4, tx + W * 0.22, H * 0.14, W - 4, H * 0.55, W - 1.2, H - 1, W / 2, H + 0.4]);
  yol(); boya(g, dog(g, 0, 0, W, H, ['#8a82a2', '#625b78', '#433d52', '#24202e']), OL, 0.75);
  g.save(); yol(); g.clip();
  // yüzeyler: sol aydınlık, sağ gölge, ayrık kırık çizgileri
  g.beginPath(); g.moveTo(tx, 0); g.lineTo(tx + 2, H * 0.5); g.lineTo(W * 0.62, H); g.lineTo(W, H); g.lineTo(W, 0); g.closePath(); g.fillStyle = 'rgba(15,10,30,0.35)'; g.fill();
  for (let i = 0; i < 4; i++) { let x = 4 + r() * (W - 8), y = H * 0.3 + r() * H * 0.3; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 3; j++) { x += (r() - 0.5) * 6; y += 3 + r() * 4; g.lineTo(x, y); } g.strokeStyle = 'rgba(20,15,30,0.7)'; g.lineWidth = 0.6; g.stroke(); }
  // ay ışığı kenarı
  g.fillStyle = dog(g, 0, H * 0.7, 0, H, ['rgba(0,0,0,0)', 'rgba(10,8,18,0.45)']); g.fillRect(0, H * 0.7, W, H * 0.3);
  // yosun ve kırağı
  for (let i = 0; i < 8; i++) { daire(g, 3 + r() * W * 0.4, H * 0.55 + r() * H * 0.35, 0.8 + r()); g.fillStyle = r() < 0.5 ? 'rgba(110,140,120,0.5)' : 'rgba(220,225,245,0.35)'; g.fill(); }
  g.restore();
  g.beginPath(); g.moveTo(3, H * 0.6); g.quadraticCurveTo(tx - W * 0.2, H * 0.18, tx, 1.8); g.strokeStyle = 'rgba(210,200,240,0.5)'; g.lineWidth = 0.8; g.stroke();
  if (kar) {
    g.beginPath(); g.moveTo(tx - W * 0.26, H * 0.24); g.quadraticCurveTo(tx - 2, -0.6, tx + W * 0.24, H * 0.16);
    g.quadraticCurveTo(tx + W * 0.16, H * 0.28, tx + W * 0.06, H * 0.24); g.quadraticCurveTo(tx - W * 0.04, H * 0.34, tx - W * 0.12, H * 0.27); g.quadraticCurveTo(tx - W * 0.2, H * 0.33, tx - W * 0.26, H * 0.24); g.closePath();
    boya(g, dog(g, tx - W * 0.2, 0, tx + W * 0.2, H * 0.3, ['#ffffff', '#eef0f8', '#b8b4d0']), 'rgba(30,25,50,0.7)', 0.45);
  }
}

/* Kutsal pınar — 93×54 (merkezden yerleşir): taş halka, berrak su, ay yansıması, ışıltı */
export function pinar(g) {
  const r = tohum(41);
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  leke(46.5, 28, 46, 'rgba(140,200,240,0.18)');
  // çimen ve yosun çevresi
  elips(g, 46.5, 28, 45, 24); g.fillStyle = dai(g, 46.5, 28, 30, 46, ['rgba(70,110,80,0.7)', 'rgba(60,90,70,0)']); g.fill();
  // taş halka
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2, x = 46.5 + Math.cos(a) * 36, y = 27 + Math.sin(a) * 17.5, s = 5.6 + r() * 2;
    egri(g, [x - s, y + 1, x - s * 0.6, y - s * 0.6, x + s * 0.5, y - s * 0.7, x + s, y + 0.4, x + s * 0.4, y + s * 0.6, x - s * 0.6, y + s * 0.5]);
    boya(g, dai(g, x - 2, y - 2, 0.5, s * 1.4, ['#bdb8c8', '#8d8a96', '#5a5866', '#3a3846']), OL, 0.6);
  }
  // su
  elips(g, 46.5, 27, 30, 13.4); boya(g, dai(g, 44, 24, 1, 31, ['#bfe8ff', '#6fa8c9', '#3f78a0', '#1f4a70']), OL, 0.7);
  g.save(); elips(g, 46.5, 27, 30, 13.4); g.clip();
  for (let i = 0; i < 3; i++) { elips(g, 46.5, 27, 8 + i * 7, 3.6 + i * 3); g.strokeStyle = `rgba(220,245,255,${0.4 - i * 0.1})`; g.lineWidth = 0.6; g.stroke(); }
  elips(g, 38, 22, 6, 1.6); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill();   // ayın yansıması
  g.restore();
  // ışıltı ve çiçekler
  for (let i = 0; i < 9; i++) { const x = 20 + r() * 53, y = 16 + r() * 22; g.save(); g.translate(x, y); g.beginPath(); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.moveTo(0, 0); g.lineTo(0, 1.8); } g.strokeStyle = 'rgba(230,250,255,0.85)'; g.lineWidth = 0.5; g.stroke(); g.restore(); }
  for (const [x, y] of [[8, 14], [84, 16], [10, 42], [80, 42]]) { for (let p = 0; p < 5; p++) { const a = p / 5 * 6.28; daire(g, x + Math.cos(a) * 1.3, y + Math.sin(a) * 1.3, 0.9); g.fillStyle = '#d8c8f0'; g.fill(); } daire(g, x, y, 0.6); g.fillStyle = '#f6d37a'; g.fill(); }
}

/* Taş mangal — 21×27, tabanı altta: mor ateş ve halesi */
export function mangal(g) {
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 0.5, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  leke(10.5, 10, 10.5, 'rgba(170,120,240,0.45)');
  // ayak ve çanak
  g.beginPath(); g.moveTo(5, 26.4); g.lineTo(7, 18); g.lineTo(14, 18); g.lineTo(16, 26.4); g.closePath(); boya(g, dog(g, 5, 0, 16, 0, ['#7a7290', '#4d465e', '#2a2633']), OL, 0.55);
  g.beginPath(); g.moveTo(1.2, 14.6); g.quadraticCurveTo(10.5, 22, 19.8, 14.6); g.lineTo(19.8, 13.4); g.lineTo(1.2, 13.4); g.closePath(); boya(g, dog(g, 0, 13, 0, 20, ['#9a92b0', '#625b78', '#3a3546']), OL, 0.6);
  elips(g, 10.5, 13.6, 9.3, 1.8); boya(g, dai(g, 10.5, 13.6, 0.5, 9, ['#f0c8ff', '#8a5ac0', '#2a1a3a']), OL, 0.5);
  // alev: üç dil
  for (const [x, h, w, c] of [[10.5, 12, 3.6, ['#ffffff', '#d8b8ff', '#9a6ad8', 'rgba(106,74,154,0.4)']], [7.4, 7.6, 2.2, ['#efe0ff', '#a07ad0', 'rgba(106,74,154,0.3)']], [13.8, 8.6, 2.2, ['#efe0ff', '#a07ad0', 'rgba(106,74,154,0.3)']]]) {
    g.beginPath(); g.moveTo(x - w, 13.4); g.quadraticCurveTo(x - w * 1.1, 13.4 - h * 0.5, x, 13.4 - h); g.quadraticCurveTo(x + w * 1.1, 13.4 - h * 0.5, x + w, 13.4); g.closePath();
    g.fillStyle = dog(g, 0, 13.4, 0, 13.4 - h, c.slice().reverse()); g.fill();
  }
  daire(g, 10.5, 11, 1.6); g.fillStyle = '#ffffff'; g.fill();
  for (const [x, y] of [[6, 3], [15, 1.6], [12, 0.8]]) { daire(g, x, y, 0.5); g.fillStyle = '#e0c8ff'; g.fill(); }
}

/* Altay zemini — gw×gh */
export function altayZemin(g, gw, gh, yolX, ucurum) {
  const r = tohum(1071);
  g.fillStyle = dog(g, 0, 0, 0, gh, ['#2a2535', '#3a3546', '#3a3546', '#332e40']); g.fillRect(0, 0, gw, gh);
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  for (let i = 0; i < 80; i++) leke(r() * gw, 200 + r() * gh, 30 + r() * 80, r() < 0.5 ? 'rgba(98,91,120,0.4)' : 'rgba(18,15,26,0.45)');
  // kırağı ve yosun lekeleri
  for (let i = 0; i < 60; i++) { const x = r() * gw, y = 320 + r() * (gh - 320), rx = 9 + r() * 14, yosun = r() < 0.5; for (let k = 0; k < 14; k++) { daire(g, x + (r() - 0.5) * rx * 1.6, y + (r() - 0.5) * rx * 0.7, 1 + r() * 2.2); g.fillStyle = yosun ? 'rgba(90,120,100,0.35)' : 'rgba(210,215,240,0.16)'; g.fill(); } }
  for (let i = 0; i < 5000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(120,110,150,0.3)' : 'rgba(10,8,18,0.35)'; g.fillRect(r() * gw, r() * gh, 0.9, 0.9); }
  // çakıl taşları
  for (let i = 0; i < 140; i++) { const x = r() * gw, y = 300 + r() * (gh - 300), s = 1.4 + r() * 2.4; egri(g, [x - s, y + s * 0.4, x - s * 0.5, y - s * 0.6, x + s * 0.6, y - s * 0.5, x + s, y + s * 0.4]); boya(g, dog(g, x - s, y - s, x + s, y + s, ['#8a82a2', '#4d465e']), 'rgba(13,11,18,0.8)', 0.35); }
  // taş basamaklı yol
  for (let y = 0; y < gh; y += 18) {
    const x = yolX(y);
    elips(g, x + 2, y + 16, 34, 3); g.fillStyle = 'rgba(8,6,14,0.5)'; g.fill();
    kutu(g, x - 33, y + 1, 66, 14, 3.4); boya(g, dog(g, 0, y, 0, y + 15, ['#8a82a2', '#625b78', '#4d465e', '#3a3546']), '#14111c', 0.8);
    cizgi(g, x - 30, y + 2.4, x + 30, y + 2.4, 'rgba(220,210,250,0.45)', 0.8);
    if ((y / 18) % 3 === 1) { const cx = x + ((y * 7) % 40) - 20; g.beginPath(); g.moveTo(cx, y + 3); g.lineTo(cx + 2, y + 8); g.lineTo(cx - 1, y + 13); g.strokeStyle = 'rgba(20,16,30,0.7)'; g.lineWidth = 0.6; g.stroke(); }
    if ((y / 18) % 4 === 2) { elips(g, x - 26, y + 12, 4, 1.6); g.fillStyle = 'rgba(100,135,110,0.6)'; g.fill(); }
  }
  // uçurum: dişli kaya kenarları, derinlik, dipte sis
  const kenar = (s) => { g.beginPath(); g.moveTo(0, ucurum + s * 27); for (let x = 0; x <= gw; x += 4) g.lineTo(x, ucurum + s * (27 - Math.abs(Math.sin(x / 7) * 4 + Math.sin(x / 3.1) * 2.4))); };
  g.beginPath(); for (let x = 0; x <= gw; x += 4) g.lineTo(x, ucurum - (27 - Math.abs(Math.sin(x / 7) * 4 + Math.sin(x / 3.1) * 2.4)));
  for (let x = gw; x >= 0; x -= 4) g.lineTo(x, ucurum + (27 - Math.abs(Math.sin(x / 7) * 4 + Math.sin(x / 3.1) * 2.4))); g.closePath();
  g.fillStyle = dog(g, 0, ucurum - 28, 0, ucurum + 28, ['#3a3546', '#14111c', '#06050a', '#0d0b12', '#24202e']); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 26; i++) { const x = r() * gw; g.beginPath(); g.moveTo(x, ucurum - 26); g.lineTo(x + (r() - 0.5) * 10, ucurum - 4); g.strokeStyle = 'rgba(98,91,120,0.35)'; g.lineWidth = 1 + r() * 2; g.stroke(); }
  for (let i = 0; i < 18; i++) leke(r() * gw, ucurum + 4 + r() * 10, 12 + r() * 16, 'rgba(160,150,200,0.22)');
  g.restore();
  kenar(-1); g.strokeStyle = '#8a82a2'; g.lineWidth = 1.4; g.stroke();
  kenar(1); g.strokeStyle = '#5a5466'; g.lineWidth = 1.2; g.stroke();
  // zirve platformu: taş döşeme
  elips(g, 260, 190, 190, 85); g.fillStyle = '#2a2535'; g.fill(); g.strokeStyle = '#14111c'; g.lineWidth = 2; g.stroke();
  g.save(); elips(g, 260, 190, 188, 83); g.clip();
  for (let y = 100; y < 280; y += 12) { const kay = ((y / 12) % 2) * 9; for (let x = 60 + kay; x < 470; x += 18) { kutu(g, x + 0.6, y + 0.6, 16.8, 10.8, 1.6); g.fillStyle = ((x + y) / 6) % 3 < 1 ? '#302a3c' : '#28232f'; g.fill(); g.strokeStyle = 'rgba(10,8,16,0.8)'; g.lineWidth = 0.6; g.stroke(); cizgi(g, x + 2, y + 1.6, x + 15, y + 1.6, 'rgba(160,150,200,0.18)', 0.5); } }
  g.fillStyle = dai(g, 260, 190, 20, 190, ['rgba(160,122,208,0.18)', 'rgba(0,0,0,0)', 'rgba(5,4,10,0.45)']); g.fillRect(60, 100, 400, 180);
  g.restore();
  // tamgalı çember: mor ışıklı halka
  g.save(); g.shadowColor = 'rgba(170,120,240,0.9)'; g.shadowBlur = 10;
  elips(g, 260, 190, 150, 60); g.strokeStyle = '#8a5ac0'; g.lineWidth = 2.4; g.stroke();
  g.restore();
  elips(g, 260, 190, 150, 60); g.strokeStyle = '#d8b8ff'; g.lineWidth = 0.8; g.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2, x = 260 + Math.cos(a) * 150, y = 190 + Math.sin(a) * 60;
    leke(x, y, 10, 'rgba(170,120,240,0.45)');
    // küçük kurt-ayak tamgası: üç parmak, bir taban
    daire(g, x, y + 1.6, 2); g.fillStyle = '#e8d8ff'; g.fill();
    for (const dx of [-2.6, 0, 2.6]) { daire(g, x + dx, y - 2.2 - (dx ? 0 : 0.8), 1); g.fill(); }
  }
  // kara ay gecesinin yıldızları
  for (let i = 0; i < 80; i++) { const x = r() * gw, y = r() * 100, s = 0.4 + r() * 0.9; daire(g, x, y, s); g.fillStyle = `rgba(255,255,255,${0.35 + r() * 0.6})`; g.fill(); if (s > 1.1) leke(x, y, 4, 'rgba(200,190,255,0.35)'); }
}
