// Ural Dağları çizimleri — karlı çam, Bamsı Beyrek'in demir kafesi, kar/buz zemini, Şahmeran'ın mağarası, Bahadır geçidi (Mr. Anduv! görsel kalite tabanı).
import { OL, ton, daire, elips, kutu, kapsul, cokgen, egri, boya, dog, dai, cizgi, tohum } from './kalem.js';

const CAM = [['#16301f', '#2f5a3a', '#4f8458'], ['#122a1b', '#24492e', '#3f7048'], ['#1a3824', '#3a6b46', '#5f9466']];

/* Karlı çam — 48×66, tabanı altta: kızıl gövde, üç kat sivri dal, katların üstünde yumuşak kar */
export function cam(g, t = 0) {
  const [d, o, a] = CAM[t], r = tohum(71 + t * 17);
  // gövde
  kutu(g, 21.6, 50, 4.8, 15.4, 1.2); boya(g, dog(g, 21.6, 0, 26.4, 0, ['#9a6a3a', '#6b4423', '#3f2612']), OL, 0.55);
  cizgi(g, 23, 53, 23.4, 63, 'rgba(30,15,5,0.4)', 0.5);
  elips(g, 24, 65.2, 10, 1.4); g.fillStyle = 'rgba(40,60,90,0.3)'; g.fill();
  // katlar (alttan üste): [taban y, yarı genişlik, boy]
  const katlar = [[54, 22, 22], [40, 17.5, 19], [26, 12.5, 17]];
  for (const [alt, yg, boy] of katlar) {
    const tepe = alt - boy;
    // dallı kenar: testere gibi uçlar
    const yol = () => {
      g.beginPath(); g.moveTo(24, tepe);
      const n = 5;
      for (let i = 1; i <= n; i++) { const k = i / n; g.lineTo(24 + yg * k, tepe + boy * k - (i < n ? 2.2 : 0)); if (i < n) g.lineTo(24 + yg * k - 2, tepe + boy * k + 0.6); }
      g.quadraticCurveTo(24, alt + 3, 24 - yg, alt);
      for (let i = n - 1; i >= 1; i--) { const k = i / n; g.lineTo(24 - yg * k + 2, tepe + boy * k + 0.6); g.lineTo(24 - yg * k, tepe + boy * k - 2.2); }
      g.closePath();
    };
    yol(); g.save(); g.translate(1.2, 1.4); g.fillStyle = 'rgba(10,25,15,0.45)'; g.fill(); g.restore();
    yol(); boya(g, dog(g, 24 - yg, 0, 24 + yg, 0, [a, o, o, d]), OL, 0.7);
    g.save(); yol(); g.clip();
    // iğne yaprak dokusu
    for (let i = 0; i < 60; i++) {
      const y = tepe + 3 + r() * boy, w = yg * ((y - tepe) / boy), x = 24 + (r() - 0.5) * 2 * w;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (x < 24 ? -2.2 : 2.2), y + 1.4);
      g.strokeStyle = x < 22 ? ton(a, 0.2) : ton(d, -0.2); g.globalAlpha = 0.55; g.lineWidth = 0.5; g.stroke(); g.globalAlpha = 1;
    }
    // katın altına bir alt katın gölgesi
    g.fillStyle = dog(g, 0, alt - 6, 0, alt + 3, ['rgba(5,15,10,0)', 'rgba(5,15,10,0.45)']); g.fillRect(0, alt - 6, 48, 10);
    g.restore();
    // kar örtüsü: tepeden aşağı inen dalgalı beyaz şapka
    g.beginPath(); g.moveTo(24, tepe - 0.6);
    g.quadraticCurveTo(24 + yg * 0.45, tepe + boy * 0.35, 24 + yg * 0.62, tepe + boy * 0.55);
    g.quadraticCurveTo(24 + yg * 0.42, tepe + boy * 0.6, 24 + yg * 0.3, tepe + boy * 0.5);
    g.quadraticCurveTo(24 + yg * 0.1, tepe + boy * 0.66, 24 - yg * 0.15, tepe + boy * 0.52);
    g.quadraticCurveTo(24 - yg * 0.4, tepe + boy * 0.62, 24 - yg * 0.66, tepe + boy * 0.58);
    g.quadraticCurveTo(24 - yg * 0.45, tepe + boy * 0.35, 24, tepe - 0.6);
    g.closePath(); boya(g, dog(g, 24 - yg * 0.6, tepe, 24 + yg * 0.6, tepe + boy * 0.6, ['#ffffff', '#eef4f9', '#bccbd8']), 'rgba(40,60,80,0.75)', 0.45);
    // uçlardaki kar topakları
    for (const s of [-1, 1]) { elips(g, 24 + s * (yg - 3), alt - 2.6, 3, 1.4, -s * 0.3); boya(g, s < 0 ? '#f7fbff' : '#cfdbe6', 'rgba(40,60,80,0.6)', 0.35); }
  }
  // tepe karı ve ışıltı
  elips(g, 24, 9.6, 2.2, 1.8); boya(g, '#ffffff', 'rgba(40,60,80,0.6)', 0.35);
  for (let i = 0; i < 6; i++) { daire(g, 10 + r() * 28, 10 + r() * 40, 0.45); g.fillStyle = 'rgba(255,255,255,0.9)'; g.fill(); }
}

/* Bamsı Beyrek'in demir kafesi — 51×57 */
export function kafes(g) {
  // arka zemin gölgesi ve içerideki karanlık
  kutu(g, 2, 6, 47, 45, 2); g.fillStyle = 'rgba(15,18,24,0.55)'; g.fill();
  // üst ve alt kuşaklar
  for (const [y, h] of [[1, 6.4], [50, 6.4]]) {
    kutu(g, 0.6, y, 49.8, h, 1.6); boya(g, dog(g, 0, y, 0, y + h, ['#b4bcc6', '#6d747c', '#3a3f46']), OL, 0.6);
    for (let x = 4; x < 50; x += 7.6) { daire(g, x, y + h / 2, 0.9); boya(g, dai(g, x - 0.3, y + h / 2 - 0.3, 0, 1, ['#e6eaf0', '#7a8088']), null); }
  }
  // parmaklıklar
  for (let i = 0; i < 7; i++) {
    const x = 3.6 + i * 7.3;
    kapsul(g, x, 7, x, 50, 1.4); boya(g, dog(g, x - 1.4, 0, x + 1.4, 0, ['#c9d0d8', '#6d747c', '#2f3439']), OL, 0.5);
    for (const y of [20, 37]) { kutu(g, x - 1.9, y, 3.8, 1.8, 0.6); boya(g, '#4a4f56', OL, 0.35); }
  }
  // altın kilit ve pas izleri
  kutu(g, 21.5, 23, 8, 9, 1.6); boya(g, dog(g, 0, 23, 0, 32, ['#f6d37a', '#c9932e', '#8a6a2a']), OL, 0.55);
  g.beginPath(); g.arc(25.5, 23, 2.6, Math.PI, 0); g.strokeStyle = OL; g.lineWidth = 1.5; g.stroke(); g.strokeStyle = '#c9a24a'; g.lineWidth = 0.8; g.stroke();
  daire(g, 25.5, 27, 0.9); g.fillStyle = '#3a2414'; g.fill(); kutu(g, 25.1, 27.4, 0.8, 2.4, 0.3); g.fill();
  const r = tohum(19); for (let i = 0; i < 14; i++) { elips(g, 2 + r() * 47, 8 + r() * 42, 0.8 + r() * 0.8, 0.4 + r() * 0.5); g.fillStyle = 'rgba(138,90,42,0.55)'; g.fill(); }
  // üstte kar
  g.beginPath(); g.moveTo(0.8, 2.4); for (let x = 0.8; x <= 50.4; x += 4.2) g.quadraticCurveTo(x + 2.1, -0.8, x + 4.2, 2); g.lineTo(50.4, 3.4); g.lineTo(0.8, 3.4); g.closePath();
  boya(g, dog(g, 0, -1, 0, 3.4, ['#ffffff', '#dfe9f2']), 'rgba(40,60,80,0.6)', 0.35);
}

// Kayalık: katmanlı taş blokları, çatlaklar, üstünde kalın kar örtüsü (Bahadır geçidi)
function kayalik(g, x0, y0, w, h, sol, r) {
  const yolK = () => egri(g, [x0 + (sol ? 0 : 10), y0 + 18, x0 + w * 0.3, y0 + 8, x0 + w * 0.7, y0 + 12, x0 + w - (sol ? 8 : 0), y0 + 16, x0 + w - (sol ? 4 : 0), y0 + h - 8, x0 + w * 0.6, y0 + h + 2, x0 + w * 0.25, y0 + h, x0 + (sol ? 0 : 6), y0 + h - 10]);
  g.save();
  egri(g, [x0 + (sol ? 0 : 10), y0 + 18, x0 + w * 0.3, y0 + 8, x0 + w * 0.7, y0 + 12, x0 + w - (sol ? 8 : 0), y0 + 16, x0 + w - (sol ? 4 : 0), y0 + h - 8, x0 + w * 0.6, y0 + h + 2, x0 + w * 0.25, y0 + h, x0 + (sol ? 0 : 6), y0 + h - 10]);
  g.fillStyle = 'rgba(20,30,45,0.35)'; g.save(); g.translate(4, 5); g.fill(); g.restore();
  boya(g, dog(g, x0, y0, x0 + w, y0 + h, ['#9a978e', '#76736b', '#5a5852', '#3d3b36']), OL, 1);
  g.clip();
  // taş blokları
  // katmanlı taş: yatay tabakalar, köşeli yüzler (üstü ışık, altı gölge)
  for (let y = y0 + 24; y < y0 + h; y += 14 + r() * 8) {
    let x = x0 - 4;
    while (x < x0 + w) {
      const bw = 16 + r() * 26, bh = 11 + r() * 6, e = (r() - 0.5) * 4;
      cokgen(g, [x + 1, y + e, x + bw * 0.4, y - 2 + e, x + bw - 1, y + 1 + e, x + bw, y + bh, x + bw * 0.5, y + bh + 1.5, x, y + bh - 1]);
      g.fillStyle = dog(g, x, y, x + bw * 0.3, y + bh, ['rgba(215,210,200,0.32)', 'rgba(120,116,108,0.05)', 'rgba(25,24,22,0.35)']); g.fill();
      g.strokeStyle = 'rgba(30,28,25,0.5)'; g.lineWidth = 0.6; g.stroke();
      x += bw + 1;
    }
  }
  for (let i = 0; i < 3; i++) { let x = x0 + 8 + r() * (w - 16), y = y0 + 26; g.beginPath(); g.moveTo(x, y); for (let j = 0; j < 6; j++) { x += (r() - 0.5) * 8; y += 5 + r() * 6; g.lineTo(x, y); } g.strokeStyle = 'rgba(25,24,22,0.65)'; g.lineWidth = 0.8; g.stroke(); }
  g.restore();
  // kar örtüsü: kayanın üstünü saran, kenardan sarkan dalgalı kar
  g.save(); g.translate(0, -5); yolK(); g.restore(); g.save(); g.clip();
  g.beginPath(); g.moveTo(x0 - 4, y0 - 4); g.lineTo(x0 + w + 4, y0 - 4);
  for (let x = x0 + w + 4; x >= x0 - 4; x -= 8) g.quadraticCurveTo(x - 4, y0 + 34 + Math.sin(x / 5) * 5, x - 8, y0 + 27 + Math.cos(x / 6) * 4);
  g.closePath(); boya(g, dog(g, 0, y0, 0, y0 + 36, ['#ffffff', '#eef4f9', '#bfcfdc']), 'rgba(40,60,80,0.7)', 0.8);
  g.restore();
  g.save(); g.translate(0, -5); yolK(); g.restore(); g.strokeStyle = 'rgba(40,60,80,0.6)'; g.lineWidth = 0.8; g.save(); g.beginPath(); g.rect(x0 - 10, y0 - 10, w + 20, 40); g.clip(); g.save(); g.translate(0, -5); yolK(); g.restore(); g.stroke(); g.restore();
}

/* Ural zemini — gw×gh: rüzgâr dalgalı kar, patika ve ayak izleri, buz yarıkları, Şahmeran'ın mağarası, Bahadır geçidi */
export function uralZemin(g, gw, gh, yolX, yariklar) {
  const r = tohum(613);
  g.fillStyle = dog(g, 0, 0, gw, gh, ['#f0f6fb', '#e8f0f7', '#e0eaf3']); g.fillRect(0, 0, gw, gh);
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  for (let i = 0; i < 80; i++) leke(r() * gw, r() * gh, 40 + r() * 90, r() < 0.75 ? 'rgba(255,255,255,0.5)' : 'rgba(170,195,220,0.06)');
  // rüzgârın kardaki dalgaları: gölgeli ve ışıklı ince yaylar
  for (let i = 0; i < 420; i++) {
    const x = r() * gw, y = r() * gh, l = 10 + r() * 22;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + l / 2, y - 2.4, x + l, y);
    g.strokeStyle = 'rgba(130,155,185,0.35)'; g.lineWidth = 0.9; g.stroke();
    g.beginPath(); g.moveTo(x + 1, y - 1.2); g.quadraticCurveTo(x + l / 2, y - 3.4, x + l - 1, y - 1.2); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 0.7; g.stroke();
  }
  for (let i = 0; i < 4000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,0.7)' : 'rgba(160,185,210,0.25)'; g.fillRect(r() * gw, r() * gh, 0.8, 0.8); }
  // kardan çıkan taşlar ve kuru ot
  for (let i = 0; i < 80; i++) {
    const x = r() * gw, y = r() * gh;
    if (r() < 0.55) { egri(g, [x - 4, y + 1, x - 2, y - 3, x + 3, y - 3.4, x + 5, y + 1]); boya(g, dog(g, x - 4, y - 3, x + 5, y + 1, ['#b4bcc6', '#6d747c', '#4a4f56']), 'rgba(30,36,44,0.8)', 0.45); elips(g, x - 0.5, y - 2.6, 3, 1); g.fillStyle = '#f7fbff'; g.fill(); }
    else for (let k = 0; k < 5; k++) { const a = -Math.PI / 2 + (k - 2) * 0.3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 3, y - 3, x + Math.cos(a) * 6, y + Math.sin(a) * 6); g.strokeStyle = k % 2 ? '#b8a670' : '#8a7a4a'; g.lineWidth = 0.6; g.stroke(); }
  }
  // patika: çiğnenmiş, mavi gölgeli kar
  g.beginPath(); for (let y = 0; y <= gh; y += 8) g.lineTo(yolX(y) - 29, y); for (let y = gh; y >= 0; y -= 8) g.lineTo(yolX(y) + 29, y); g.closePath();
  g.fillStyle = '#c9d6e2'; g.fill(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2.2; g.stroke();
  g.save(); g.clip();
  for (let i = 0; i < 1600; i++) { const y = r() * gh, x = yolX(y) + (r() - 0.5) * 58; g.fillStyle = r() < 0.5 ? 'rgba(150,170,195,0.35)' : 'rgba(240,246,252,0.5)'; g.fillRect(x, y, 1 + r(), 1 + r()); }
  // kızak ve çizme izleri
  for (let y = 0; y < gh; y += 15) {
    const sol = Math.floor(y / 15) % 2, x = yolX(y) + (sol ? -9 : 6);
    elips(g, x, y, 2.4, 3.6, 0.15); g.fillStyle = 'rgba(110,135,165,0.55)'; g.fill();
    elips(g, x - 0.4, y - 1, 1.6, 2.2, 0.15); g.fillStyle = 'rgba(80,105,140,0.4)'; g.fill();
  }
  g.restore();
  // buz yarıkları: derinleşen mavi, sarkıtlı kenar
  for (const yy of yariklar) {
    g.beginPath(); g.moveTo(0, yy - 30); for (let x = 0; x <= gw; x += 6) g.lineTo(x, yy - 30 + Math.sin(x / 13) * 2.4);
    for (let x = gw; x >= 0; x -= 6) g.lineTo(x, yy + 28 + Math.sin(x / 11) * 2); g.closePath();
    g.fillStyle = dog(g, 0, yy - 30, 0, yy + 30, ['#9fc7e0', '#4f7fa0', '#2a4560', '#0e1c2c', '#16283a', '#4f7fa0', '#7fafcc']); g.fill();
    g.save(); g.clip();
    for (let i = 0; i < 30; i++) { const x = r() * gw; g.beginPath(); g.moveTo(x, yy - 28); g.lineTo(x + (r() - 0.5) * 12, yy + 4); g.strokeStyle = 'rgba(190,230,255,0.25)'; g.lineWidth = 1 + r() * 2; g.stroke(); }
    g.fillStyle = dog(g, 0, yy - 6, 0, yy + 8, ['rgba(5,10,20,0)', 'rgba(5,10,20,0.6)', 'rgba(5,10,20,0)']); g.fillRect(0, yy - 6, gw, 14);
    g.restore();
    // üst kenarda kar dudağı ve sarkıtlar
    g.beginPath(); g.moveTo(0, yy - 34); for (let x = 0; x <= gw; x += 6) g.lineTo(x, yy - 30 + Math.sin(x / 13) * 2.4 + 1.6); g.lineTo(gw, yy - 34); g.closePath();
    boya(g, dog(g, 0, yy - 34, 0, yy - 28, ['#ffffff', '#dfe9f2']), 'rgba(60,90,120,0.6)', 0.6);
    for (let x = 3; x < gw; x += 5 + r() * 6) {
      const l = 3 + r() * 9, y0 = yy - 29 + Math.sin(x / 13) * 2.4;
      g.beginPath(); g.moveTo(x - 1.4, y0); g.lineTo(x, y0 + l); g.lineTo(x + 1.4, y0); g.closePath();
      boya(g, dog(g, x - 1.4, 0, x + 1.4, 0, ['#ffffff', '#bfe0f2', '#7fb4d6']), 'rgba(40,80,110,0.55)', 0.3);
    }
    g.beginPath(); for (let x = 0; x <= gw; x += 6) g.lineTo(x, yy + 28 + Math.sin(x / 11) * 2); g.strokeStyle = '#eef8ff'; g.lineWidth = 1.6; g.stroke();
  }
  // Şahmeran'ın mağarası: karlı kaya tepesi, karanlık ağız, buz sarkıtları, parlayan gözler
  egri(g, [38, 470, 46, 418, 80, 398, 112, 394, 148, 402, 180, 428, 186, 476, 110, 486]);
  g.save(); g.translate(5, 5); g.fillStyle = 'rgba(30,45,65,0.35)'; g.fill(); g.restore();
  boya(g, dog(g, 40, 400, 186, 486, ['#8a8e96', '#6d727a', '#4a4f56', '#2f3338']), OL, 1);
  g.beginPath(); g.moveTo(42, 440); g.quadraticCurveTo(60, 400, 112, 392); g.quadraticCurveTo(168, 398, 184, 446); g.quadraticCurveTo(160, 426, 140, 434); g.quadraticCurveTo(112, 418, 86, 432); g.quadraticCurveTo(62, 426, 42, 440); g.closePath();
  boya(g, dog(g, 0, 392, 0, 440, ['#ffffff', '#eef4f9', '#bfcfdc']), 'rgba(40,60,80,0.7)', 0.8);
  egri(g, [72, 478, 76, 450, 92, 434, 110, 430, 128, 434, 144, 450, 148, 478]);
  boya(g, dai(g, 110, 470, 2, 40, ['#020203', '#0a0a0c', '#1a1c22', '#2c2f36']), OL, 0.9);
  for (let x = 82; x < 140; x += 4.6) { const l = 4 + ((x * 7) % 9); g.beginPath(); g.moveTo(x - 1.6, 434 + Math.abs(x - 110) * 0.15); g.lineTo(x, 434 + l + Math.abs(x - 110) * 0.15); g.lineTo(x + 1.6, 434 + Math.abs(x - 110) * 0.15); g.closePath(); boya(g, dog(g, x - 1.6, 0, x + 1.6, 0, ['#ffffff', '#bfe0f2', '#7fb4d6']), 'rgba(40,80,110,0.6)', 0.3); }
  for (const [x, y] of [[98, 462], [124, 462]]) { leke(x, y, 9, 'rgba(127,208,90,0.55)'); elips(g, x, y, 2.4, 1.3); g.fillStyle = '#c6f29a'; g.fill(); elips(g, x, y, 0.7, 1.2); g.fillStyle = '#1a3010'; g.fill(); }
  // Bahadır geçidi kayalıkları
  kayalik(g, 0, 150, 150, 120, true, r);
  kayalik(g, 370, 150, 150, 120, false, r);
}
