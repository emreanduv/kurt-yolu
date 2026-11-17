// Ergenekon çizimleri — demir damarlı dikit kayalar, demirci ocağı, örs, mağara tabanı ve demir dağın perçinli kapısı (Mr. Anduv! görsel kalite tabanı).
import { OL, ton, daire, elips, kutu, kapsul, cokgen, egri, boya, dog, dai, cizgi, tohum } from './kalem.js';

/* Dikit kaya — w genişlik (6/8/10 küçük ölçü): 24×27, 30×33, 36×42; tabanı altta */
export function sarkit(g, w) {
  const W = (w + 2) * 3, H = (Math.round(w * 1.3) + 1) * 3, cx = W / 2, r = tohum(w * 13);
  const yol = () => { g.beginPath(); g.moveTo(cx - 1, 1); g.quadraticCurveTo(cx - W * 0.12, H * 0.45, cx - W * 0.46, H - 1.2); g.quadraticCurveTo(cx, H + 0.6, cx + W * 0.46, H - 1.2); g.quadraticCurveTo(cx + W * 0.14, H * 0.5, cx + 1.2, 1); g.quadraticCurveTo(cx, 0, cx - 1, 1); g.closePath(); };
  yol(); boya(g, dog(g, cx - W * 0.46, 0, cx + W * 0.46, 0, ['#8a8378', '#5f584f', '#3a342e', '#221e1a']), OL, 0.7);
  g.save(); yol(); g.clip();
  // akıntı katmanları (damlataş halkaları)
  for (let y = 6; y < H; y += 4 + r() * 3) { g.beginPath(); g.moveTo(0, y); g.quadraticCurveTo(cx, y + 2, W, y); g.strokeStyle = 'rgba(20,16,12,0.35)'; g.lineWidth = 0.6; g.stroke(); g.beginPath(); g.moveTo(0, y - 0.8); g.quadraticCurveTo(cx, y + 1.2, W, y - 0.8); g.strokeStyle = 'rgba(200,190,170,0.15)'; g.lineWidth = 0.5; g.stroke(); }
  // demir damarı
  g.beginPath(); g.moveTo(cx - 3, H * 0.35); g.quadraticCurveTo(cx + 2, H * 0.55, cx - 1, H * 0.8); g.strokeStyle = '#7a5a3a'; g.lineWidth = 1.4; g.stroke(); g.strokeStyle = '#a8743a'; g.lineWidth = 0.6; g.stroke();
  g.fillStyle = dog(g, 0, H * 0.7, 0, H, ['rgba(0,0,0,0)', 'rgba(0,0,0,0.35)']); g.fillRect(0, H * 0.7, W, H * 0.3);
  g.restore();
  // ışık kenarı ve demir parıltıları
  g.beginPath(); g.moveTo(cx - 1, 2); g.quadraticCurveTo(cx - W * 0.1, H * 0.45, cx - W * 0.4, H - 3); g.strokeStyle = 'rgba(220,210,190,0.35)'; g.lineWidth = 0.8; g.stroke();
  for (const [x, y] of [[cx - 2, H * 0.5], [cx + 3, H * 0.72], [cx - 4, H * 0.84]]) { daire(g, x, y, 0.9); g.fillStyle = '#e6eef8'; g.fill(); daire(g, x, y, 2.4); g.fillStyle = 'rgba(200,220,240,0.2)'; g.fill(); }
}

/* Demirci ocağı — 51×36: tuğla gövde, kızgın kor ağzı, körük, külah baca */
export function ocak(g) {
  kutu(g, 3, 4, 45, 32, 2); boya(g, dog(g, 3, 0, 48, 0, ['#5d5762', '#4d4752', '#3a3540', '#2a2630']), OL, 0.7);
  g.save(); kutu(g, 3, 4, 45, 32, 2); g.clip();
  for (let sira = 0; sira < 11; sira++) { const y = 4 + sira * 3.2, kay = (sira % 2) * 4.5; g.beginPath(); g.moveTo(3, y); g.lineTo(48, y); for (let x = 3 + kay; x < 48; x += 9) { g.moveTo(x, y); g.lineTo(x, y + 3.2); } g.strokeStyle = 'rgba(20,16,24,0.6)'; g.lineWidth = 0.5; g.stroke(); }
  g.fillStyle = dai(g, 25.5, 26, 2, 24, ['rgba(255,130,40,0.35)', 'rgba(255,90,20,0.12)', 'rgba(255,90,20,0)']); g.fillRect(0, 0, 51, 36);
  g.restore();
  // ağız: kemerli, içte kor
  g.beginPath(); g.moveTo(15, 32); g.lineTo(15, 18); g.quadraticCurveTo(25.5, 8, 36, 18); g.lineTo(36, 32); g.closePath();
  boya(g, dai(g, 25.5, 30, 1, 18, ['#fff2a0', '#ffb040', '#c95a1a', '#5a1e0a', '#140f0c']), OL, 0.8);
  for (let i = 0; i < 9; i++) { elips(g, 17.5 + i * 2.2, 30.4 - (i % 2), 1.6, 1.1); g.fillStyle = i % 3 ? '#ff8a2a' : '#ffe080'; g.fill(); }
  // üst taş kuşak
  kutu(g, 0.6, 1, 49.8, 4.6, 1.2); boya(g, dog(g, 0, 1, 0, 5.6, ['#9a94a4', '#6d6676', '#4d4752']), OL, 0.6);
  // kıvılcımlar
  const r = tohum(3); for (let i = 0; i < 6; i++) { daire(g, 19 + r() * 13, 10 + r() * 8, 0.5); g.fillStyle = '#ffd070'; g.fill(); }
}

/* Örs — 30×18 */
export function ors(g) {
  elips(g, 15, 17, 12, 1.4); g.fillStyle = 'rgba(0,0,0,0.4)'; g.fill();
  g.beginPath(); g.moveTo(1, 2); g.lineTo(26, 2); g.quadraticCurveTo(29.6, 2.4, 29.4, 4.6); g.lineTo(23, 6.4); g.lineTo(20, 6.4); g.lineTo(19, 10); g.lineTo(23.4, 14); g.lineTo(23.4, 16.6); g.lineTo(6.6, 16.6); g.lineTo(6.6, 14); g.lineTo(11, 10); g.lineTo(10, 6.4); g.lineTo(3, 6.4); g.quadraticCurveTo(0.4, 4, 1, 2); g.closePath();
  boya(g, dog(g, 0, 1, 0, 17, ['#c9d0d8', '#7a8088', '#4a4f56', '#2a2e33']), OL, 0.7);
  cizgi(g, 2.4, 2.8, 25, 2.8, 'rgba(255,255,255,0.75)', 0.7);
  g.fillStyle = 'rgba(255,140,60,0.25)'; g.fillRect(2, 2.6, 8, 3);
}

/* Ergenekon zemini — gw×gh */
export function ergenekonZemin(g, gw, gh, yolX) {
  const r = tohum(1923);
  g.fillStyle = '#2a2622'; g.fillRect(0, 0, gw, gh);
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  for (let i = 0; i < 90; i++) leke(r() * gw, r() * gh, 30 + r() * 80, r() < 0.5 ? 'rgba(70,62,54,0.5)' : 'rgba(10,8,6,0.5)');
  // taş levhalar: düzensiz çokgenler, kenarı karanlık, üstü hafif ışık
  for (let i = 0; i < 160; i++) {
    const x = r() * gw, y = 190 + r() * (gh - 190), s = 10 + r() * 22, p = [];
    for (let k = 0; k < 6; k++) { const a = k / 6 * 6.28 + r() * 0.5; p.push(x + Math.cos(a) * s * (0.7 + r() * 0.4), y + Math.sin(a) * s * 0.6 * (0.7 + r() * 0.4)); }
    cokgen(g, p); g.fillStyle = r() < 0.5 ? 'rgba(80,72,64,0.35)' : 'rgba(20,17,14,0.35)'; g.fill(); g.strokeStyle = 'rgba(12,10,8,0.6)'; g.lineWidth = 0.8; g.stroke();
  }
  for (let i = 0; i < 6000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(90,82,72,0.35)' : 'rgba(10,8,6,0.35)'; g.fillRect(r() * gw, r() * gh, 0.9, 0.9); }
  // patika: ayakla düzlenmiş, çakıllı
  g.beginPath(); for (let y = 0; y <= gh; y += 8) g.lineTo(yolX(y) - 33, y); for (let y = gh; y >= 0; y -= 8) g.lineTo(yolX(y) + 33, y); g.closePath();
  g.fillStyle = '#3d3730'; g.fill(); g.strokeStyle = 'rgba(15,12,10,0.7)'; g.lineWidth = 2; g.stroke();
  g.save(); g.clip();
  for (let i = 0; i < 700; i++) { const y = r() * gh, x = yolX(y) + (r() - 0.5) * 66; elips(g, x, y, 1 + r() * 1.6, 0.8 + r()); g.fillStyle = r() < 0.5 ? '#5a544c' : '#2f2a25'; g.fill(); }
  g.restore();
  // demir damarları: kızılımsı pas ve gümüş parıltı
  for (let i = 0; i < 38; i++) {
    let x = r() * gw, y = 190 + r() * (gh - 190); const dx = r() < 0.5 ? -1 : 1;
    g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 5; j++) { x += dx * (5 + r() * 6); y += (r() - 0.5) * 8; g.lineTo(x, y); }
    g.strokeStyle = 'rgba(95,65,40,0.55)'; g.lineWidth = 1.4; g.stroke(); g.strokeStyle = 'rgba(150,155,165,0.35)'; g.lineWidth = 0.4; g.stroke();
    daire(g, x, y, 1); g.fillStyle = '#e6eef8'; g.fill(); leke(x, y, 5, 'rgba(200,220,240,0.35)');
  }
  // demir dağın duvarı: perçinli levhalar
  g.fillStyle = dog(g, 0, 58, 0, 182, ['#7a8088', '#5a5f66', '#4a4f56', '#33383e']); g.fillRect(0, 58, gw, 124);
  for (let y = 60; y < 180; y += 30) for (let x = 0; x < gw; x += 48) {
    kutu(g, x + 1, y + 1, 46, 28, 1.4); g.fillStyle = dog(g, x, y, x + 20, y + 30, ['rgba(255,255,255,0.12)', 'rgba(0,0,0,0)', 'rgba(0,0,0,0.25)']); g.fill(); g.strokeStyle = 'rgba(20,22,26,0.85)'; g.lineWidth = 1; g.stroke();
    for (const [px, py] of [[x + 5, y + 5], [x + 43, y + 5], [x + 5, y + 25], [x + 43, y + 25]]) { daire(g, px, py, 1.3); boya(g, dai(g, px - 0.4, py - 0.4, 0, 1.3, ['#e6eaf0', '#7a8088', '#3a3f46']), 'rgba(15,15,18,0.8)', 0.3); }
    if (r() < 0.4) { elips(g, x + 10 + r() * 26, y + 10 + r() * 10, 4 + r() * 4, 2 + r() * 2); g.fillStyle = 'rgba(138,90,42,0.35)'; g.fill(); }
  }
  cizgi(g, 0, 59, gw, 59, '#c9d0d8', 1.4); cizgi(g, 0, 181, gw, 181, '#121417', 2.4);
  g.fillStyle = dog(g, 0, 182, 0, 200, ['rgba(0,0,0,0.6)', 'rgba(0,0,0,0)']); g.fillRect(0, 182, gw, 18);
  // çift kanatlı kapı
  kutu(g, 199, 89, 122, 92, 3); boya(g, dog(g, 199, 0, 321, 0, ['#9aa0a8', '#6d747c', '#4a4f56']), OL, 1.2);
  for (const [x0, x1] of [[205, 259], [261, 315]]) {
    kutu(g, x0, 96, x1 - x0, 82, 1.6); boya(g, dog(g, x0, 96, x1, 178, x0 < 259 ? ['#4a4f56', '#3a3f46', '#2a2e33'] : ['#42474e', '#33383e', '#24282c']), OL, 0.8);
    for (let y = 108; y < 176; y += 18) { cizgi(g, x0 + 2, y, x1 - 2, y, 'rgba(15,16,20,0.7)', 1.2); cizgi(g, x0 + 2, y + 1.2, x1 - 2, y + 1.2, 'rgba(200,205,215,0.18)', 0.6); }
  }
  for (let y = 102; y < 176; y += 18) for (const x of [212, 248, 270, 306]) { daire(g, x, y, 1.6); boya(g, dai(g, x - 0.5, y - 0.5, 0, 1.6, ['#f2f4f8', '#9aa0a8', '#4a4f56']), OL, 0.35); }
  cizgi(g, 260, 96, 260, 178, '#0e0f12', 2);
  // halkalı kulplar
  for (const x of [252, 268]) { g.beginPath(); g.arc(x, 140, 4, 0, 6.28); g.strokeStyle = OL; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = '#c9a24a'; g.lineWidth = 1.2; g.stroke(); }
  // kurt başı tamgası (altın): kulaklar, alın, burun
  const T = [253, 121, 256, 114, 259.5, 118, 263, 114, 266, 121, 264, 128, 259.5, 133, 255, 128];
  cokgen(g, T); g.save(); g.shadowColor = 'rgba(255,200,90,0.8)'; g.shadowBlur = 6; boya(g, dog(g, 253, 114, 266, 133, ['#fff2b0', '#e6c46a', '#a8822a']), OL, 0.7); g.restore();
  for (const x of [256.6, 262.4]) { elips(g, x, 122.5, 1.2, 0.7); g.fillStyle = '#3a2414'; g.fill(); }
  // kızgın derz: demir erimeyi bekliyor
  g.save(); g.shadowColor = 'rgba(255,120,30,0.9)'; g.shadowBlur = 8; cizgi(g, 206, 175, 314, 175, '#ff8a2a', 1.6); g.restore();
  leke(260, 182, 50, 'rgba(255,110,30,0.25)');
}
