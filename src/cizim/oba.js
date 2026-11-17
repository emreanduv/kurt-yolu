// Oba (Altınorda Otağı) çizimleri — keçe otağlar, çit, tuğ, kazan, kımız tulumu, saman, keçe sereni, bozkır zemini.
// Mr. Anduv! görsel kalite tabanı; ölçüler eski piksel dokularıyla aynı (oyunun yerleşimi değişmez).
import { OL, ton, daire, elips, kutu, kapsul, cokgen, egri, boya, dog, dai, cizgi, tohum } from './kalem.js';

const KECE = '#efe4cb', IP = '#7a5230', AHSAP = '#8a5a2e', ALTIN = '#e0a83a';

/* Keçe otağ — 102×90, tabanı altta. kusak: renkli kuşak (kırmızı/mavi/yeşil) */
export function otag(g, kusak) {
  const cx = 51;
  // duvar (kafes) — gövde
  g.beginPath(); g.moveTo(6, 47); g.lineTo(96, 47); g.lineTo(95, 84); g.quadraticCurveTo(51, 88.6, 7, 84); g.closePath();
  boya(g, dog(g, 6, 0, 96, 0, ['#fbf3df', KECE, '#d9c9a5', '#b9a780']));
  // kafes deseni (keçenin altından hafif görünen çaprazlar)
  g.save(); g.clip();
  g.strokeStyle = 'rgba(140,110,70,0.22)'; g.lineWidth = 0.7;
  for (let x = -40; x < 110; x += 7) { g.beginPath(); g.moveTo(x, 47); g.lineTo(x + 38, 86); g.stroke(); g.beginPath(); g.moveTo(x + 38, 47); g.lineTo(x, 86); g.stroke(); }
  // keçe kat izleri ve alt kirlenme
  g.fillStyle = dog(g, 0, 74, 0, 88, ['rgba(120,90,50,0)', 'rgba(120,90,50,0.28)']); g.fillRect(0, 74, 102, 16);
  g.restore();
  // duvarı saran bağ ipi
  g.beginPath(); g.moveTo(6.5, 55); g.quadraticCurveTo(51, 57.6, 95.5, 55); g.strokeStyle = IP; g.lineWidth = 1.3; g.stroke();
  g.beginPath(); g.moveTo(6.5, 55); g.quadraticCurveTo(51, 57.6, 95.5, 55); g.strokeStyle = 'rgba(255,220,170,0.35)'; g.lineWidth = 0.4; g.stroke();
  // kubbe
  g.beginPath(); g.moveTo(3, 48); g.bezierCurveTo(4, 26, 26, 8.6, 51, 7.6); g.bezierCurveTo(76, 8.6, 98, 26, 99, 48); g.quadraticCurveTo(51, 52.6, 3, 48); g.closePath();
  boya(g, dai(g, 36, 14, 4, 74, ['#fffaee', KECE, '#d6c49c', '#a8966e']));
  // kubbe ipleri (tündükten aşağı yayılan)
  g.save(); g.clip();
  for (let i = -3; i <= 3; i++) {
    const bx = cx + i * 15.6;
    g.beginPath(); g.moveTo(cx + i * 2.2, 9.6); g.quadraticCurveTo(cx + i * 10, 22, bx, 50.4);
    g.strokeStyle = 'rgba(95,60,30,0.85)'; g.lineWidth = 1.05; g.stroke();
    g.strokeStyle = 'rgba(255,225,180,0.28)'; g.lineWidth = 0.35; g.stroke();
  }
  // sağ yarıda gölge
  g.fillStyle = dog(g, 51, 0, 100, 0, ['rgba(80,50,20,0)', 'rgba(80,50,20,0.22)']); g.fillRect(51, 0, 51, 60);
  g.restore();
  // kuşak (renkli dokuma şerit, altın koçboynuzu motifleri)
  g.beginPath(); g.moveTo(3.4, 44.4); g.quadraticCurveTo(51, 49.4, 98.6, 44.4); g.lineTo(98.8, 49.4); g.quadraticCurveTo(51, 54.4, 3.2, 49.4); g.closePath();
  boya(g, dog(g, 0, 44, 0, 54, [ton(kusak, 0.25), kusak, ton(kusak, -0.3)]), OL, 0.55);
  for (let i = 0; i < 9; i++) {
    const x = 9 + i * 10.5, y = 47 + Math.sin((x / 102) * Math.PI) * 2.4;
    g.beginPath(); g.moveTo(x - 2.6, y + 0.6); g.quadraticCurveTo(x - 2.6, y - 1.6, x - 1, y - 1.2); g.quadraticCurveTo(x, y - 0.4, x, y + 0.4);
    g.quadraticCurveTo(x, y - 0.4, x + 1, y - 1.2); g.quadraticCurveTo(x + 2.6, y - 1.6, x + 2.6, y + 0.6); g.strokeStyle = ALTIN; g.lineWidth = 0.7; g.stroke();
  }
  // tündük (ahşap taç halkası) ve duman deliği örtüsü
  elips(g, cx, 8.4, 9.4, 2.8); boya(g, dog(g, 0, 5.6, 0, 11.2, ['#a8703a', '#6b4423']), OL, 0.55);
  elips(g, cx, 7.8, 6.4, 1.7); boya(g, '#3a2414', null);
  for (let i = -2; i <= 2; i++) cizgi(g, cx + i * 2.6, 6.4, cx + i * 2.6, 9.2, '#a8703a', 0.7);
  // kapı: oymalı, kırmızı-kahve, altın koçboynuzu
  kutu(g, cx - 9.6, 59.4, 19.2, 27.4, 1.5); boya(g, dog(g, 0, 59, 0, 87, ['#9a6a3a', '#6b4423']), OL, 0.6);
  kutu(g, cx - 7.4, 61.6, 14.8, 24, 1); boya(g, dog(g, cx - 7, 0, cx + 7, 0, ['#a8322a', '#7a2020']), OL, 0.45);
  cizgi(g, cx, 61.8, cx, 85.4, '#4a1a14', 0.5);
  for (const yy of [67, 79]) {
    for (const s of [-1, 1]) {
      g.beginPath(); g.moveTo(cx + s * 0.8, yy + 2.6); g.quadraticCurveTo(cx + s * 0.8, yy - 1.4, cx + s * 3.4, yy - 1.4); g.quadraticCurveTo(cx + s * 5.6, yy - 1, cx + s * 5, yy + 1.4); g.quadraticCurveTo(cx + s * 4.2, yy + 2.4, cx + s * 3, yy + 1);
      g.strokeStyle = ALTIN; g.lineWidth = 0.75; g.stroke();
    }
  }
  daire(g, cx + 2.4, 73.4, 0.8); boya(g, '#f6d37a', OL, 0.3);
  // kapı önüne düşen içerinin sıcak ışığı (hafif)
  g.globalCompositeOperation = 'lighter'; elips(g, cx, 86.4, 11, 2); g.fillStyle = 'rgba(255,170,80,0.18)'; g.fill(); g.globalCompositeOperation = 'source-over';
}

/* Ahşap çit — 48×36, tabanı altta */
export function cit(g) {
  for (const y of [14, 24]) { kutu(g, -1, y, 50, 3.4, 1.2); boya(g, dog(g, 0, y, 0, y + 3.4, ['#b07a40', '#7a5230', '#5a3a20']), OL, 0.45); }
  for (const x of [6, 30]) {
    g.beginPath(); g.moveTo(x - 3, 35.4); g.lineTo(x - 3, 6); g.lineTo(x, 2.4); g.lineTo(x + 3, 6); g.lineTo(x + 3, 35.4); g.closePath();
    boya(g, dog(g, x - 3, 0, x + 3, 0, ['#b88450', AHSAP, '#5a3a20']), OL, 0.5);
    for (const y of [16, 26]) { cizgi(g, x - 3.4, y - 0.6, x + 3.4, y + 1.4, '#3a2414', 0.7); }
    cizgi(g, x - 1, 8, x - 1.4, 33, 'rgba(255,220,170,0.25)', 0.4);
  }
}

/* Tuğ — 30×102: altın tepelik, at kılından püskül, ahşap direk */
export function tug(g) {
  const cx = 15;
  kapsul(g, cx, 18, cx, 100, 1.5); boya(g, dog(g, cx - 1.5, 0, cx + 1.5, 0, ['#b88450', AHSAP, '#4a2e18']), OL, 0.5);
  // püskül: aşağı dökülen kara at kılı
  g.beginPath(); g.moveTo(cx - 3, 13);
  for (let i = 0; i <= 8; i++) { const a = i / 8, x = cx - 9 + a * 18, y = 36 + Math.sin(a * Math.PI) * 6; g.quadraticCurveTo(x - 1, y - 6, x, y); }
  g.lineTo(cx + 3, 13); g.closePath();
  boya(g, dog(g, cx - 9, 0, cx + 9, 0, ['#4a4a52', '#1b1b1b', '#2b2b33']), OL, 0.5);
  g.strokeStyle = 'rgba(200,200,220,0.35)'; g.lineWidth = 0.35;
  for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(cx + i * 0.8, 15); g.quadraticCurveTo(cx + i * 2, 26, cx + i * 2.6, 36); g.stroke(); }
  // altın bilezik ve sivri tepelik
  kutu(g, cx - 3.4, 11, 6.8, 3.4, 1); boya(g, dog(g, 0, 11, 0, 14.4, ['#fff2c0', ALTIN, '#9a6a1a']), OL, 0.4);
  g.beginPath(); g.moveTo(cx, 0.6); g.quadraticCurveTo(cx + 3.2, 6, cx + 2.2, 11); g.lineTo(cx - 2.2, 11); g.quadraticCurveTo(cx - 3.2, 6, cx, 0.6); g.closePath();
  boya(g, dog(g, cx - 3, 0, cx + 3, 0, ['#fff2c0', ALTIN, '#9a6a1a']), OL, 0.45);
}

/* Kazan — 60×54: üç ayaklı sacayak üstünde kara demir kazan (alev sahnede canlı çizilir) */
export function kazan(g) {
  const cx = 30;
  for (const [x0, x1] of [[10, 22], [50, 38], [30, 30]]) { g.beginPath(); g.moveTo(cx + (x1 - 30) * 0.2, 4); g.lineTo(x0, 53); g.strokeStyle = OL; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = '#4a4a50'; g.lineWidth = 1.6; g.stroke(); }
  // asma zinciri
  for (let y = 5; y < 18; y += 2.4) { elips(g, cx, y, 0.9, 1.3); g.strokeStyle = '#2a2a2e'; g.lineWidth = 0.6; g.stroke(); }
  // kazan gövdesi
  g.beginPath(); g.moveTo(12, 22); g.quadraticCurveTo(10, 40, 30, 44); g.quadraticCurveTo(50, 40, 48, 22); g.closePath();
  boya(g, dai(g, 22, 26, 2, 26, ['#6a6a70', '#3a3a3f', '#1b1b1e']), OL, 0.6);
  // ağız kenarı ve içindeki kımız/çorba
  elips(g, cx, 22, 18.6, 4.2); boya(g, dog(g, 0, 18, 0, 26, ['#5c5a55', '#2a2a2e']), OL, 0.55);
  elips(g, cx, 22.4, 15.6, 3); boya(g, dai(g, cx - 4, 21.6, 0, 16, ['#d8b878', '#a8803a', '#6b4a20']), null);
  // buhar
  g.strokeStyle = 'rgba(255,250,240,0.4)'; g.lineWidth = 1.2;
  for (const x of [24, 32, 38]) { g.beginPath(); g.moveTo(x, 19); g.bezierCurveTo(x - 3, 14, x + 3, 10, x - 1, 4); g.stroke(); }
  // kulplar ve ışık parıltısı (alevden)
  for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 19, 25, 2.6, 0, Math.PI * 2); g.strokeStyle = '#1b1b1e'; g.lineWidth = 1.1; g.stroke(); }
  g.beginPath(); g.moveTo(16, 34); g.quadraticCurveTo(30, 43, 44, 34); g.strokeStyle = 'rgba(255,150,60,0.55)'; g.lineWidth = 1.1; g.stroke();
  cizgi(g, 15.4, 26, 17, 33, 'rgba(255,255,255,0.25)', 1);
}

/* Kımız tulumu — 36×42 */
export function tulum(g) {
  egri(g, [9, 18, 13, 9, 23, 9, 28, 16, 31, 30, 26, 40, 11, 40, 5, 31]);
  boya(g, dai(g, 13, 20, 1, 22, ['#d09a5e', '#9a6a3a', '#5a3a1c']), OL, 0.6);
  // boyun ve bağ
  kutu(g, 14.6, 3, 6.8, 8, 2); boya(g, dog(g, 14, 0, 22, 0, ['#b88450', '#7a5230']), OL, 0.5);
  cizgi(g, 14, 9.4, 22, 9.4, '#c94a35', 1.4); daire(g, 22.4, 10.6, 1); boya(g, '#c94a35', OL, 0.3);
  // dikiş ve süs
  g.setLineDash([1.2, 1]); g.beginPath(); g.moveTo(18, 12); g.quadraticCurveTo(19, 26, 18, 39); g.strokeStyle = '#3a2414'; g.lineWidth = 0.5; g.stroke(); g.setLineDash([]);
  for (const [x, y] of [[12, 24], [24, 24], [18, 32]]) { cokgen(g, [x, y - 2.2, x + 2.2, y, x, y + 2.2, x - 2.2, y]); boya(g, ALTIN, OL, 0.3); }
  cizgi(g, 10, 17, 9, 28, 'rgba(255,230,190,0.35)', 1.1);
}

/* Saman yığını — 54×36 */
export function saman(g) {
  const r = tohum(77);
  egri(g, [3, 35, 6, 18, 16, 6, 30, 3, 44, 8, 51, 20, 51, 35, 27, 36]);
  boya(g, dai(g, 20, 10, 2, 34, ['#f6dc8a', '#e6c46a', '#b8903a', '#8a6a2a']), OL, 0.6);
  g.save(); g.clip();
  for (let i = 0; i < 70; i++) {
    const x = 4 + r() * 46, y = 6 + r() * 29, a = (r() - 0.5) * 1.4, l = 3 + r() * 4;
    cizgi(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l * 0.6, r() < 0.5 ? 'rgba(255,240,180,0.7)' : 'rgba(120,85,30,0.55)', 0.45);
  }
  g.fillStyle = dog(g, 0, 26, 0, 36, ['rgba(70,45,10,0)', 'rgba(70,45,10,0.35)']); g.fillRect(0, 26, 54, 10);
  g.restore();
  // üstte bağ ipi
  g.beginPath(); g.moveTo(8, 16); g.quadraticCurveTo(27, 9, 47, 17); g.strokeStyle = IP; g.lineWidth = 0.9; g.stroke();
}

/* Keçe sereni — 78×54: iki direk, ip, üstünde kuruyan desenli keçeler */
export function seren(g) {
  for (const x of [6, 72]) { kapsul(g, x, 8, x, 53, 1.6); boya(g, dog(g, x - 1.6, 0, x + 1.6, 0, ['#b88450', AHSAP, '#4a2e18']), OL, 0.5); }
  g.beginPath(); g.moveTo(6, 9); g.quadraticCurveTo(39, 13, 72, 9); g.strokeStyle = IP; g.lineWidth = 1; g.stroke();
  const kece = (x0, w, renk, desen) => {
    const y0 = 9 + Math.sin(((x0 + w / 2) / 78) * Math.PI) * 3.6;
    g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + w, y0 + 0.3); g.quadraticCurveTo(x0 + w + 1, y0 + 20, x0 + w - 0.6, y0 + 31); g.lineTo(x0 + 0.6, y0 + 31.4); g.quadraticCurveTo(x0 - 1, y0 + 18, x0, y0); g.closePath();
    boya(g, dog(g, x0, 0, x0 + w, 0, [ton(renk, 0.15), renk, ton(renk, -0.22)]), OL, 0.5);
    // keçe deseni: koçboynuzu sırası ve kenar
    g.strokeStyle = desen; g.lineWidth = 0.8;
    g.strokeRect(x0 + 2, y0 + 2.4, w - 4, 26.4);
    for (let k = 0; k < 3; k++) {
      const yy = y0 + 8 + k * 8, mx = x0 + w / 2;
      g.beginPath(); g.moveTo(mx, yy + 2.2); g.quadraticCurveTo(mx - 0.4, yy - 1.6, mx - 3.4, yy - 1.4); g.quadraticCurveTo(mx - 5, yy + 0.4, mx - 3.2, yy + 1.6);
      g.moveTo(mx, yy + 2.2); g.quadraticCurveTo(mx + 0.4, yy - 1.6, mx + 3.4, yy - 1.4); g.quadraticCurveTo(mx + 5, yy + 0.4, mx + 3.2, yy + 1.6); g.stroke();
    }
    for (let k = 0; k < 4; k++) cizgi(g, x0 + 3 + k * (w - 6) / 3, y0 + 31.2, x0 + 3 + k * (w - 6) / 3, y0 + 34, desen, 0.8);   // püskül
  };
  kece(10, 20, '#a8322a', '#f6d37a'); kece(32, 18, '#efe4cb', '#2f5f8f'); kece(52, 17, '#2f5f8f', '#efe4cb');
}

/* Bozkır zemini (480×GH): sonbahar otu, yol ve tekerlek izleri, ateş çevresi — yumuşak, boyalı */
export function bozkir(g, gw, gh) {
  const r = tohum(1071);
  g.fillStyle = dog(g, 0, 0, gw, gh, ['#9a8a46', '#8f8040', '#8a7c3e']); g.fillRect(0, 0, gw, gh);
  const leke = (x, y, rad, c) => { const gr = g.createRadialGradient(x, y, 1, x, y, rad); gr.addColorStop(0, c); gr.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2); };
  for (let i = 0; i < 70; i++) leke(r() * gw, r() * gh, 30 + r() * 70, r() < 0.5 ? 'rgba(175,160,85,0.35)' : 'rgba(95,90,40,0.28)');
  // tane
  for (let i = 0; i < 9000; i++) { const v = r(); g.fillStyle = v < 0.5 ? `rgba(70,60,25,${0.08 + r() * 0.12})` : `rgba(210,195,120,${0.08 + r() * 0.12})`; g.fillRect(r() * gw, r() * gh, 0.8 + r(), 0.8 + r()); }
  // yol
  g.beginPath(); g.moveTo(209, 0); for (let y = 0; y <= gh; y += 20) g.lineTo(209 + Math.sin(y * 0.02) * 1.6, y); g.lineTo(271, gh); for (let y = gh; y >= 0; y -= 20) g.lineTo(271 + Math.sin(y * 0.017 + 1) * 1.6, y); g.closePath();
  g.fillStyle = dog(g, 209, 0, 271, 0, ['#6b5530', '#7a6238', '#6b5530']); g.fill();
  g.save(); g.clip();
  for (let i = 0; i < 1600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(60,45,22,0.25)' : 'rgba(150,125,80,0.25)'; g.fillRect(205 + r() * 70, r() * gh, 1 + r() * 1.6, 1 + r() * 1.6); }
  for (const x of [224, 256]) { g.beginPath(); g.moveTo(x, 0); for (let y = 0; y <= gh; y += 10) g.lineTo(x + Math.sin(y * 0.03) * 1.2, y); g.strokeStyle = 'rgba(55,40,20,0.5)'; g.lineWidth = 2.6; g.stroke(); g.strokeStyle = 'rgba(160,135,90,0.3)'; g.lineWidth = 0.6; g.stroke(); }
  g.restore();
  // yol kenarı taşları
  for (let y = 4; y < gh; y += 14 + r() * 14) for (const x of [205 + r() * 3, 272 + r() * 3]) { elips(g, x, y, 2.4 + r() * 1.4, 1.6 + r()); boya(g, dog(g, 0, y - 2, 0, y + 2, ['#c4c0b4', '#8d8a80']), 'rgba(40,30,20,0.6)', 0.4); }
  // ot öbekleri (yay gibi kıvrık sap demetleri)
  const ot = (x, y, s, c1, c2) => {
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.24 + (r() - 0.5) * 0.1, l = (5 + r() * 4) * s;
      g.beginPath(); g.moveTo(x + (k - 3) * 0.6, y); g.quadraticCurveTo(x + Math.cos(a) * l * 0.4, y + Math.sin(a) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.strokeStyle = k % 2 ? c1 : c2; g.lineWidth = 0.9 * s; g.stroke();
    }
  };
  for (let i = 0; i < 420; i++) { const x = r() * gw, y = r() * gh; if (x > 200 && x < 280) continue; ot(x, y, 0.7 + r() * 0.7, '#b4a456', '#6f6a2c'); }
  // bozkır çiçekleri
  for (let i = 0; i < 160; i++) {
    const x = r() * gw, y = r() * gh; if (x > 200 && x < 280) continue;
    const c = ['#e6c46a', '#d8d0f0', '#c94a35', '#f2eee4'][i % 4];
    cizgi(g, x, y, x + 0.3, y + 3, '#5c6a2a', 0.5);
    for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; daire(g, x + Math.cos(a) * 1, y + Math.sin(a) * 1, 0.75); g.fillStyle = c; g.fill(); }
    daire(g, x, y, 0.5); g.fillStyle = '#f6d37a'; g.fill();
  }
  // ateş çevresi çiğnenmiş toprak
  leke(240, 520, 70, 'rgba(95,72,38,0.85)');
  elips(g, 240, 520, 60, 36); g.fillStyle = 'rgba(107,85,48,0.35)'; g.fill();
}
