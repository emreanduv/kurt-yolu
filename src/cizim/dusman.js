// Kurt Yolu düşmanları ve yaratıkları — Mr. Anduv! görsel kalite tabanında (Kasım 2026, çizim planı A5).
// Her çizim eski piksel dokusunun mantıksal kutusunda (sütun×3, satır×3) yapılır; savaş boyu (b_) aynı çizimin büyütülmüşüdür.
// Ortak karakterler evrenin öteki oyunlarındaki çizimden taşındı: Tepegöz (Gökalp), Yelbegen yedi başlı ve Albastı (Tulpar),
// Erlik Gölgesi (Gökalp). Kara Tümen askerleri ortak kadronun insan kalıbından (kadro.js) giydirilir.
import { OL, ton } from './kalem.js';
import * as K from './kadro.js';

// ---- Tulpar/Gökalp çizim dili (aynı adlarla), tek bir bağlam üzerinde ----
let g = null, OLK = 1; // OLK: büyütülmüş çizimde kontur kalınlığı sabit kalsın diye bölen
const shade = ton;
const circ = (x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, 6.2832); };
const ell = (x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, 6.2832); };
function rrect(x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function cap(x1, y1, x2, y2, r) { const a = Math.atan2(y2 - y1, x2 - x1); g.beginPath(); g.arc(x1, y1, r, a + Math.PI / 2, a - Math.PI / 2); g.arc(x2, y2, r, a - Math.PI / 2, a + Math.PI / 2); g.closePath(); }
function poly(p) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); }
function egri(p) {
  const n = p.length / 2; g.beginPath();
  const mx = (i) => (p[(i % n) * 2] + p[((i + 1) % n) * 2]) / 2, my = (i) => (p[(i % n) * 2 + 1] + p[((i + 1) % n) * 2 + 1]) / 2;
  g.moveTo(mx(0), my(0)); for (let i = 1; i <= n; i++) g.quadraticCurveTo(p[(i % n) * 2], p[(i % n) * 2 + 1], mx(i), my(i)); g.closePath();
}
function fs(fill, ol = OL, lw = 0.5) { g.fillStyle = fill; g.fill(); if (ol) { g.lineWidth = lw / OLK; g.strokeStyle = ol; g.lineJoin = 'round'; g.stroke(); } }
function lg(x0, y0, x1, y1, st) { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; }
function rg(x, y, r0, r1, st, x1 = x, y1 = y) { const gr = g.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; }
function ln(x1, y1, x2, y2, c, w) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = c; g.lineWidth = w / OLK; g.lineCap = 'round'; g.stroke(); }
// Hale: aynı rengin saydama sönüşü (gri hale olmasın; GELISIM G42)
function glow(x, y, r, rgb, a = 1) {
  if (a <= 0 || r <= 0) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a);
  const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.3, `rgba(${rgb},0.5)`); gr.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore();
}
function golge(x, y, rx, a = 0.32) { ell(x, y, rx, Math.max(1, rx * 0.2)); g.fillStyle = `rgba(30,14,4,${a})`; g.fill(); }
function tohum(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
// Kıvılcım/parçacık: küçük dört köşeli parıltı
function parilti(x, y, r, renk, a = 0.9) { g.save(); g.globalAlpha = a; poly([x, y - r, x + r * 0.3, y - r * 0.3, x + r, y, x + r * 0.3, y + r * 0.3, x, y + r, x - r * 0.3, y + r * 0.3, x - r, y, x - r * 0.3, y - r * 0.3]); g.fillStyle = renk; g.fill(); g.restore(); }
// Bir çizimi kutunun içine sığdır (port edilen çizimler için): kaynak sınırları [x0,y0,x1,y1], kutu w×h, ayak altta
function sigdir(w, h, sinir, fn, alt = 0.5) {
  const [x0, y0, x1, y1] = sinir, s = Math.min(w / (x1 - x0), (h - alt) / (y1 - y0));
  g.save(); g.translate((w - (x1 - x0) * s) / 2 - x0 * s, h - alt - y1 * s); g.scale(s, s); OLK = s; fn(); OLK = 1; g.restore();
}

/* ======================= Kara Tümen askerleri (insan kalıbı 36×48) ======================= */
const TEN = '#e8b98a';
const TUMEN = { kaftan: '#3a3a46', kenar: '#a9aeb8', kusak: '#8a2222', salvar: '#26262c', cizme: '#3a2a20', sapka: 'none', sac: '#1a120a', ten: TEN, yay: false, gomlek: '#7a2020', biyik: '#1a120a' };

// Kaşları çatık (düşman yüzü), ortak kalıbın kaşının üstüne
function catik(cx = 18) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 4.4, 10.5); g.quadraticCurveTo(cx + s * 2.6, 11.1, cx + s * 1.1, 12.1); g.strokeStyle = '#1a120a'; g.lineWidth = 0.95; g.lineCap = 'round'; g.stroke(); } }
// Pul zırh (kuyak) gövdeye
function kuyak(renk, x0 = 10, x1 = 26, y0 = 21.4, y1 = 28.6) {
  g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
  for (let y = y0, r = 0; y < y1; y += 1.7, r++) for (let x = x0 - (r % 2) * 1.2; x < x1 + 1; x += 2.4) {
    g.beginPath(); g.moveTo(x - 1.2, y); g.lineTo(x - 1.2, y + 1.2); g.quadraticCurveTo(x, y + 2.3, x + 1.2, y + 1.2); g.lineTo(x + 1.2, y); g.closePath();
    g.fillStyle = lg(0, y, 0, y + 2, [shade(renk, 0.35), renk, shade(renk, -0.35)]); g.fill(); g.strokeStyle = 'rgba(20,14,10,0.7)'; g.lineWidth = 0.25; g.stroke();
  }
  g.restore();
}
// Sivri miğfer: kubbe, siperlik, burunluk, zincir yanaklık; isteğe bağlı sorguç (tüy)
function migfer(cx, renk, kenar, sorguc = null, zincir = true) {
  if (zincir) for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(cx + s * 7.1, 9); g.quadraticCurveTo(cx + s * 7.9, 14, cx + s * 7.2, 18.2); g.lineTo(cx + s * 4.6, 18.6); g.quadraticCurveTo(cx + s * 5.6, 13, cx + s * 5, 9.6); g.closePath();
    fs(lg(0, 9, 0, 18.6, [shade('#8a8f98', 0.2), '#6a6f78', '#3c4048']), OL, 0.4);
    for (let y = 10.4; y < 18; y += 1.3) for (let k = 0; k < 2; k++) { circ(cx + s * (5.6 + k * 1.1 + (y % 2.6 > 1.3 ? 0.5 : 0)), y, 0.32); g.fillStyle = 'rgba(230,235,240,0.55)'; g.fill(); }
  }
  if (sorguc) { g.beginPath(); g.moveTo(cx, -0.4); g.quadraticCurveTo(cx + 5.5, -4.6, cx + 9.4, -1.6); g.quadraticCurveTo(cx + 5, -2, cx + 0.8, 1.2); g.closePath(); fs(lg(cx, -4, cx + 9, 0, [shade(sorguc, 0.3), sorguc, shade(sorguc, -0.3)]), OL, 0.4); }
  g.beginPath(); g.moveTo(cx - 7.2, 9.4); g.quadraticCurveTo(cx - 7.2, 2.6, cx, 0.2); g.quadraticCurveTo(cx + 7.2, 2.6, cx + 7.2, 9.4); g.closePath();
  fs(rg(cx - 2.4, 3, 0.4, 9.5, [shade(renk, 0.45), renk, shade(renk, -0.4)]), OL, 0.55);
  ln(cx - 1.6, 1.8, cx - 4.6, 7.6, 'rgba(255,255,255,0.35)', 0.6);
  cap(cx, 0.6, cx, -1.6, 0.55); fs(lg(0, -2, 0, 1, ['#fff2c0', kenar]), OL, 0.3);
  rrect(cx - 7.6, 8.2, 15.2, 2.2, 0.9); fs(lg(0, 8.2, 0, 10.4, [shade(kenar, 0.3), kenar, shade(kenar, -0.35)]), OL, 0.4);
  for (const x of [-5, -2.5, 2.5, 5]) { circ(cx + x, 9.3, 0.35); g.fillStyle = '#fff6d8'; g.fill(); }
  rrect(cx - 0.65, 9.6, 1.3, 4.6, 0.5); fs(lg(cx - 0.6, 0, cx + 0.6, 0, [shade(renk, 0.3), shade(renk, -0.2)]), OL, 0.35);
}
function el(x, y, ten = TEN) { circ(x, y, 1.85); fs(rg(x - 0.5, y - 0.5, 0, 2, [shade(ten, 0.15), ten, shade(ten, -0.2)]), OL, 0.4); }
// Mızrak: sap, demir uç, kızıl yele püskülü
function mizrak(x, yUst, yAlt, puskul = '#a8322a', bayrak = null) {
  rrect(x - 0.6, yUst + 4, 1.2, yAlt - yUst - 4, 0.5); fs(lg(x - 0.6, 0, x + 0.6, 0, ['#b07a46', '#6a4422']), OL, 0.35);
  poly([x, yUst - 1.6, x + 1.4, yUst + 2.6, x, yUst + 4.4, x - 1.4, yUst + 2.6]); fs(lg(x - 1.4, 0, x + 1.4, 0, ['#f2f4f8', '#a9aeb8', '#6a6f78']), OL, 0.35);
  if (bayrak) { g.beginPath(); g.moveTo(x - 0.6, yUst + 5); g.quadraticCurveTo(x - 4, yUst + 5.6, x - 7.4, yUst + 5.2); g.lineTo(x - 5, yUst + 7.2); g.lineTo(x - 7.6, yUst + 9.2); g.quadraticCurveTo(x - 4, yUst + 8.8, x - 0.6, yUst + 9.4); g.closePath(); fs(lg(0, yUst + 5, 0, yUst + 9, [shade(bayrak, 0.25), bayrak, shade(bayrak, -0.3)]), OL, 0.35); }
  for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(x - 0.4 + i * 0.2, yUst + 4.4); g.quadraticCurveTo(x - 1.6 + i * 0.7, yUst + 6.4, x - 1.8 + i * 0.9, yUst + 7.8); g.strokeStyle = shade(puskul, i % 2 ? 0.15 : -0.2); g.lineWidth = 0.55; g.stroke(); }
}

function asker(p, ek) { K.insan(g, p); kuyak(p.kaftan); ek && ek(); catik(); }
const oncu = () => {
  mizrak(31, 3, 46.6);
  asker(TUMEN, () => { migfer(18, '#7c828c', '#c9a24a'); });
  el(27.8, 32.9);
};
const okcu = () => {
  asker({ ...TUMEN, kaftan: '#40404c', yay: true, kusak: '#6a2a1a' }, () => { migfer(18, '#6a4a2e', '#a9aeb8', null, false); kurkBork(); });
  // elde gerili yay
  g.beginPath(); g.moveTo(30.2, 19.4); g.quadraticCurveTo(36.2, 32, 30.2, 44.4); g.strokeStyle = OL; g.lineWidth = 2.1; g.stroke(); g.strokeStyle = '#d08a4a'; g.lineWidth = 1.2; g.stroke();
  for (const y of [19.4, 44.4]) { circ(30.2, y, 0.8); fs('#e0a83a', OL, 0.3); }
  ln(30.2, 19.6, 30.2, 44.2, 'rgba(240,232,210,0.9)', 0.35);
  el(31.6, 32.9);
};
function kurkBork() { /* okçunun deri tolgasının kürk kenarı */ g.save(); g.translate(0, 0.4); K_kurk(18 - 7.6, 18 + 7.6, 9, 2.6, '#3a2a1c'); g.restore(); }
function K_kurk(x0, x1, y, kal, renk) {
  g.beginPath(); g.moveTo(x0, y + kal / 2);
  for (let x = x0; x <= x1 + 0.01; x += 1.25) g.quadraticCurveTo(x + 0.62, y - kal / 2 - 0.5, x + 1.25, y - kal / 2 + 0.4);
  for (let x = x1; x >= x0 - 0.01; x -= 1.25) g.quadraticCurveTo(x - 0.62, y + kal / 2 + 0.6, x - 1.25, y + kal / 2 - 0.3);
  g.closePath(); fs(lg(0, y - kal / 2, 0, y + kal / 2, [shade(renk, 0.25), renk, shade(renk, -0.3)]), OL, 0.45);
}
const muhafiz = () => {
  // Kara Kam'ın muhafızı: mor zırh, kam asası (mor ışık)
  glow(30.5, 6, 9, '160,90,230', 0.55);
  rrect(29.9, 7, 1.3, 40, 0.5); fs(lg(29.9, 0, 31.2, 0, ['#5a4a6a', '#2a2036']), OL, 0.35);
  g.beginPath(); g.moveTo(30.5, 7.4); g.quadraticCurveTo(26, 4.6, 27.2, 0.8); g.quadraticCurveTo(29, 3.4, 30.5, 3); g.quadraticCurveTo(32, 3.4, 33.8, 0.8); g.quadraticCurveTo(35, 4.6, 30.5, 7.4); g.closePath(); fs(lg(26, 0, 35, 0, ['#c9a24a', '#8a6a2a']), OL, 0.4);
  circ(30.5, 4.4, 1.9); fs(rg(29.9, 3.8, 0.2, 2.2, ['#ffffff', '#c89af0', '#6a3aa8']), OL, 0.35);
  for (const [dx, dy] of [[-1, 9], [1.2, 10.4]]) { ln(30.5, 8.4, 30.5 + dx * 2, dy + 2, '#d8c8a0', 0.4); circ(30.5 + dx * 2, dy + 2.6, 0.6); fs('#c9a24a', OL, 0.25); }
  asker({ ...TUMEN, kaftan: '#3a2f52', kenar: '#9a7ab8', kusak: '#6a4a9a', salvar: '#1b1726', gomlek: '#6a4a9a' }, () => { migfer(18, '#4a3f66', '#9a7ab8', '#6a4a9a'); });
  el(30.5, 32.6);
  for (const [x, y] of [[25, 3], [35, 9], [27, 12]]) parilti(x, y, 1, '#e6d0ff', 0.8);
};
const kayikci = () => {
asker({ ...TUMEN, kaftan: '#2f4f74', kenar: '#7fb8e0', kusak: '#8a2222', sapka: 'takke', sapkaRenk: '#26262c', gomlek: '#e9e6dc' });
  // kürek, çaprazlama
  g.save(); g.translate(26.4, 31.6); g.rotate(0.5);
  rrect(-0.7, -20, 1.4, 30, 0.6); fs(lg(-0.7, 0, 0.7, 0, ['#9a6a3a', '#5a3a20']), OL, 0.35);
  g.beginPath(); g.moveTo(-0.8, 9); g.quadraticCurveTo(-3, 12, -2.4, 17); g.quadraticCurveTo(0, 18.6, 2.4, 17); g.quadraticCurveTo(3, 12, 0.8, 9); g.closePath(); fs(lg(-2.4, 0, 2.4, 0, ['#b07a46', '#7a5230', '#4a2e18']), OL, 0.4);
  ln(0, 10.6, 0, 17, 'rgba(40,20,8,0.5)', 0.35); g.restore();
    el(27.8, 32.9);
  // ıslak parıltı damlaları
  for (const [x, y] of [[6, 40], [8.6, 43.2], [30, 45]]) { ell(x, y, 0.7, 1); fs(rg(x - 0.2, y - 0.3, 0, 1, ['#ffffff', '#7fb8e0']), OL, 0.25); }
};
const akinci = () => {
  mizrak(30.6, 1.6, 46.6, '#a8322a', '#2a2a2a');
  asker({ ...TUMEN, kaftan: '#a8783a', kenar: '#f6d37a', kusak: '#7a2020', salvar: '#3a2a1c', cizme: '#5a3a24', gomlek: '#e9e6dc' }, () => { migfer(18, '#8a8f98', '#e0a83a', '#a8322a'); });
  el(27.8, 32.9);
};
// Büyük gövdeli bahadırlar (48×45): insan kalıbı %94, apuletler ve göğüs aynası
function bahadirCiz(p, apulet, ayna, sorguc, sakal) {
  golge(24, 44.2, 15, 0.3);
  g.save(); g.translate(7.1, -0.6); g.scale(0.94, 0.94);
  // kılıç (sağ elde, yere dayalı)
  g.save(); g.translate(29.6, 31); g.rotate(0.12);
  rrect(-1.1, 2, 2.2, 14, 0.6); fs(lg(-1.1, 0, 1.1, 0, ['#f6f8fc', '#b8bec8', '#6a6f78']), OL, 0.4); ln(0, 3, 0, 15, 'rgba(255,255,255,0.6)', 0.3);
  rrect(-3.2, 0.6, 6.4, 1.6, 0.6); fs(lg(0, 0, 0, 2, ['#fff2c0', '#c9932e']), OL, 0.35);
  rrect(-0.8, -3.2, 1.6, 3.8, 0.4); fs('#3a2a1c', OL, 0.3); circ(0, -3.6, 1); fs('#e0a83a', OL, 0.3);
  g.restore();
  K.insan(g, { ...p, sakal: sakal || p.sakal });
  kuyak(p.kaftan, 10, 26, 21.2, 29);
  // göğüs aynası (yuvarlak plaka)
  circ(18, 24.6, 3.4); fs(rg(17, 23.4, 0.3, 3.8, [shade(ayna, 0.6), ayna, shade(ayna, -0.4)]), OL, 0.5);
  circ(18, 24.6, 1.6); g.strokeStyle = 'rgba(255,250,220,0.6)'; g.lineWidth = 0.35; g.stroke(); parilti(16.8, 23.2, 1.2, '#ffffff', 0.9);
  // apuletler (üç kat plaka)
  for (const s of [-1, 1]) for (let k = 2; k >= 0; k--) {
    const x = 18 + s * (8.6 + k * 0.6), y = 20.6 + k * 1.9;
    ell(x, y, 4.6 - k * 0.3, 2.3, s * 0.35); fs(lg(0, y - 2.3, 0, y + 2.3, [shade(apulet, 0.45), apulet, shade(apulet, -0.4)]), OL, 0.45);
    circ(x - s * 1.6, y - 0.4, 0.4); g.fillStyle = '#fff6d8'; g.fill();
  }
  migfer(18, apulet, ayna, sorguc);
  catik();
  el(27.8, 32.9); el(8.2, 32.9);
  g.restore();
}
const bahadir = () => bahadirCiz({ ...TUMEN, kaftan: '#4a4f5a', kenar: '#c8c8d0', kusak: '#8a2222', salvar: '#2b2b33' }, '#8a909a', '#e0a83a', '#2b2b33', null);
const saruca = () => bahadirCiz({ ...TUMEN, kaftan: '#a8783a', kenar: '#f6d37a', kusak: '#7a2020', salvar: '#3a2a1c', cizme: '#5a3a24', biyik: '#5a3a20' }, '#d0a24a', '#f6f0d8', '#a8322a', '#6b4423');

/* Karaçor Han (48×48): kara pelerin, altın taç, kızıl gözler */
const karacor = () => {
  golge(24, 47, 18, 0.35);
  glow(24, 26, 26, '110,60,170', 0.35);
  // pelerin, kanat gibi açık
  g.beginPath(); g.moveTo(16, 20.4); g.quadraticCurveTo(4, 26, 0.6, 40.4); g.lineTo(4.4, 38.6); g.lineTo(6.6, 42.6); g.lineTo(10.4, 40); g.lineTo(13.6, 46.6);
  g.lineTo(34.4, 46.6); g.lineTo(37.6, 40); g.lineTo(41.4, 42.6); g.lineTo(43.6, 38.6); g.lineTo(47.4, 40.4); g.quadraticCurveTo(44, 26, 32, 20.4); g.closePath();
  fs(lg(0, 20, 0, 47, ['#3a2f52', '#1b1726', '#0e0b16']), OL, 0.55);
  g.beginPath(); g.moveTo(16, 21); g.quadraticCurveTo(8, 27, 3, 38); g.moveTo(32, 21); g.quadraticCurveTo(40, 27, 45, 38); g.strokeStyle = 'rgba(154,122,184,0.5)'; g.lineWidth = 0.5; g.stroke();
  // pelerin astarı (kızıl)
  g.beginPath(); g.moveTo(17.4, 21.6); g.quadraticCurveTo(11, 30, 12.4, 45.6); g.lineTo(35.6, 45.6); g.quadraticCurveTo(37, 30, 30.6, 21.6); g.closePath(); fs(lg(0, 21, 0, 46, ['#7a2020', '#4a1010']), null);
  g.save(); g.translate(6, 0);
  K.insan(g, { ...TUMEN, kaftan: '#2b2340', kenar: '#c9a24a', kusak: '#c9a24a', salvar: '#1b1726', cizme: '#1e130b', gomlek: '#6a4a9a', sac: '#0e0b16', biyik: '#0e0b16', sakal: '#1b1726' });
  kuyak('#3a2f52', 10, 26, 21.2, 28.6);
  // kızıl göz ışığı
  for (const s of [-1, 1]) { circ(18 + s * 2.7, 13.4, 0.75); g.fillStyle = '#e03020'; g.fill(); glow(18 + s * 2.7, 13.4, 2.6, '255,60,30', 0.5); }
  catik();
  // saç bandı ve altın taç (mor taşlı)
  rrect(10.6, 7.2, 14.8, 2.6, 1); fs(lg(0, 7.2, 0, 9.8, ['#3a2f52', '#1b1726']), OL, 0.4);
  g.beginPath(); g.moveTo(10.8, 7.8); g.lineTo(10.4, 1.6); g.lineTo(13.4, 4.4); g.lineTo(15.6, -0.4); g.lineTo(18, 3.4); g.lineTo(20.4, -0.4); g.lineTo(22.6, 4.4); g.lineTo(25.6, 1.6); g.lineTo(25.2, 7.8); g.closePath();
  fs(lg(0, -0.4, 0, 8, ['#fff2c0', '#e0b048', '#a8742a']), OL, 0.5);
  for (const [x, y, r] of [[18, 5.6, 1.2], [13.6, 6.2, 0.8], [22.4, 6.2, 0.8]]) { circ(x, y, r); fs(rg(x - 0.3, y - 0.3, 0, r, ['#e6d0ff', '#8a4ad0', '#3a1a62']), OL, 0.3); }
  for (const [x, y] of [[10.4, 1.6], [15.6, -0.4], [20.4, -0.4], [25.6, 1.6]]) { circ(x, y, 0.6); fs('#fff6d0', OL, 0.25); }
  // altın madalyon
  circ(18, 25, 1.8); fs(rg(17.4, 24.4, 0.2, 2, ['#fff2c0', '#c9932e']), OL, 0.4);
  g.restore();
  glow(24, 5, 6, '255,210,90', 0.3);
};

/* ======================= Yaratıklar ======================= */
// Alkarısı (36×42): yeşil dağınık saç, solgun yüz, mor giysi, uzun parmaklar
const alkarisi = () => {
  golge(18, 41.2, 11);
  glow(18, 20, 20, '120,200,90', 0.18);
  // arka saç kütlesi
  egri([5.4, 32, 3.4, 16, 8, 3.2, 18, 0.8, 28, 3.2, 32.6, 16, 30.6, 32, 25, 27, 18, 24.4, 11, 27]);
  fs(lg(0, 0, 0, 32, ['#9ac46a', '#5a8f3a', '#2f5420']), OL, 0.55);
  // giysi (yırtık etek)
  g.beginPath(); g.moveTo(12.4, 19.6); g.lineTo(23.6, 19.6); g.quadraticCurveTo(28, 30, 30.6, 40.6);
  for (let i = 0; i < 6; i++) { const x = 30.6 - (i + 1) * 4.2; g.lineTo(x + 2.1, 38.4 + (i % 2) * 1.2); g.lineTo(x, 41); }
  g.quadraticCurveTo(8, 30, 12.4, 19.6); g.closePath();
  fs(lg(6, 0, 30, 0, ['#b49ad0', '#7a5a98', '#4a3466']), OL, 0.55);
  for (const x of [14, 18, 22]) { g.beginPath(); g.moveTo(x, 21); g.quadraticCurveTo(x + (x - 18) * 0.4, 30, x + (x - 18) * 0.9, 39); g.strokeStyle = 'rgba(40,24,60,0.45)'; g.lineWidth = 0.45; g.stroke(); }
  rrect(12.6, 23.6, 10.8, 1.8, 0.7); fs(lg(0, 23.6, 0, 25.4, ['#7fae4a', '#3f6b2a']), OL, 0.35);
  // kollar ve pençe parmaklar
  for (const s of [-1, 1]) {
    cap(18 + s * 5.4, 21.4, 18 + s * 11.4, 30.4, 1.5); fs(lg(0, 21, 0, 31, ['#8a6aa8', '#5a3e78']), OL, 0.45);
    const hx = 18 + s * 11.8, hy = 31.6; circ(hx, hy, 1.5); fs('#d6dcbc', OL, 0.35);
    for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(hx + k * 0.8, hy + 1); g.quadraticCurveTo(hx + k * 1.2 + s * 0.3, hy + 3, hx + k * 1.6 + s * 0.8, hy + 3.6); g.strokeStyle = OL; g.lineWidth = 0.9; g.stroke(); g.strokeStyle = '#d6dcbc'; g.lineWidth = 0.45; g.stroke(); }
  }
  // yüz
  ell(18, 12.4, 5.2, 6.1); fs(rg(16.4, 10.6, 0.5, 7, ['#eef0d8', '#cfd6b0', '#9aa47e']), OL, 0.5);
  for (const s of [-1, 1]) { ell(18 + s * 2.2, 11.8, 1.5, 1.2); fs('#2a1a2a', null); circ(18 + s * 2.2, 11.9, 0.65); g.fillStyle = '#ffd040'; g.fill(); circ(18 + s * 2.2 - 0.2, 11.6, 0.22); g.fillStyle = '#fff'; g.fill(); }
  glow(18, 11.9, 4, '255,210,60', 0.25);
  for (const s of [-1, 1]) ln(18 + s * 3.8, 9.6, 18 + s * 1, 10.6, '#2f5420', 0.7);
  g.beginPath(); g.moveTo(18, 12.4); g.quadraticCurveTo(19.6, 15, 17.6, 15.2); g.strokeStyle = '#6a7458'; g.lineWidth = 0.5; g.stroke();
  g.beginPath(); g.moveTo(15.8, 16.4); g.quadraticCurveTo(18, 15.6, 20.2, 16.4); g.strokeStyle = '#3a1a1a'; g.lineWidth = 0.55; g.stroke();
  poly([17, 16.1, 17.4, 17.3, 17.8, 16.1]); g.fillStyle = '#fffbe8'; g.fill();
  // ön perçem ve yanlardan sarkan tutamlar
  g.beginPath(); g.moveTo(11.6, 12); g.quadraticCurveTo(11.4, 4, 18, 4.4); g.quadraticCurveTo(25, 4, 24.4, 12); g.quadraticCurveTo(22, 7.4, 19, 9.4); g.quadraticCurveTo(17, 7, 15, 9.6); g.quadraticCurveTo(13, 8, 11.6, 12); g.closePath();
  fs(lg(0, 4, 0, 12, ['#a8d478', '#5a8f3a']), OL, 0.45);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(18 + s * 5.4, 9); g.quadraticCurveTo(18 + s * 7.6, 18, 18 + s * 5.6, 27); g.quadraticCurveTo(18 + s * 5, 18, 18 + s * 4.4, 12); g.closePath(); fs(lg(0, 9, 0, 27, ['#8abf5a', '#3f6b2a']), OL, 0.4); }
  g.strokeStyle = 'rgba(30,60,20,0.5)'; g.lineWidth = 0.35;
  for (let k = 0; k < 7; k++) { g.beginPath(); g.moveTo(7 + k * 3.7, 6 + Math.abs(k - 3) * 1.6); g.quadraticCurveTo(6 + k * 3.8, 18, 7.5 + k * 3.5, 29 - Math.abs(k - 3)); g.stroke(); }
  for (const [x, y] of [[4, 8], [32, 12], [30, 4], [6, 22]]) parilti(x, y, 1, '#d8ffb0', 0.8);
};

// Kuş kalıbı (Karakuş yavrusu, Bozdoğan) 42×30: kanatlar açık, önden
function kus(p) {
  const cx = 21;
  glow(cx, 15, 16, p.hale, 0.2);
  for (const s of [-1, 1]) {
    // kanat
    g.beginPath(); g.moveTo(cx + s * 3, 11.6); g.quadraticCurveTo(cx + s * 9, 3, cx + s * 19.6, 0.8);
    for (let k = 0; k < 6; k++) { const t = k / 5; const x = cx + s * (19.6 - t * 13.6), y = 0.8 + t * 17.4; g.quadraticCurveTo(x + s * 1.4, y + 3.2, x - s * 1.4, y + 2.8); }
    g.quadraticCurveTo(cx + s * 4, 20, cx + s * 2.4, 17); g.closePath();
    fs(lg(cx, 0, cx + s * 20, 16, [p.acik, p.ana, p.koyu]), OL, 0.55);
    // örtü tüyleri ve uçuş tüylerinin çizgileri
    g.beginPath(); g.moveTo(cx + s * 3.4, 12.4); g.quadraticCurveTo(cx + s * 9, 6, cx + s * 16, 4.4); g.quadraticCurveTo(cx + s * 11, 11, cx + s * 4.4, 15.6); g.closePath();
    fs(lg(0, 4, 0, 16, [shade(p.acik, 0.15), p.acik]), null);
    for (let k = 0; k < 5; k++) { const t = (k + 0.5) / 5; ln(cx + s * (8 + t * 4), 9 + t * 3, cx + s * (19 - t * 12.6), 2.6 + t * 16.6, 'rgba(20,14,10,0.45)', 0.4); }
    if (p.benek) for (let k = 0; k < 6; k++) { ell(cx + s * (7 + k * 1.9), 6.6 + (k % 3) * 2.2, 0.8, 0.45, s * 0.4); g.fillStyle = p.benek; g.fill(); }
  }
  // kuyruk
  g.beginPath(); g.moveTo(cx - 3, 21); g.lineTo(cx - 4.6, 27.6); g.quadraticCurveTo(cx, 29.6, cx + 4.6, 27.6); g.lineTo(cx + 3, 21); g.closePath();
  fs(lg(0, 21, 0, 29, [p.ana, p.koyu]), OL, 0.5); for (const x of [-1.6, 0, 1.6]) ln(cx + x * 0.7, 22, cx + x * 1.6, 28.4, 'rgba(20,14,10,0.4)', 0.35);
  if (p.kuyrukBant) ln(cx - 4.2, 26.4, cx + 4.2, 26.4, p.kuyrukBant, 0.8);
  // gövde ve göğüs
  ell(cx, 15.6, 5.2, 7.4); fs(rg(cx - 1.6, 12.6, 0.5, 8.6, [p.acik, p.ana, p.koyu]), OL, 0.55);
  ell(cx, 17, 3.2, 4.8); fs(lg(0, 12, 0, 22, [p.gogus, shade(p.gogus, -0.25)]), null);
  for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 1.2, 14 + k * 1.6, 0.8, 0.3, 2.8); g.strokeStyle = 'rgba(40,24,10,0.45)'; g.lineWidth = 0.3; g.stroke(); }
  // pençeler
  for (const s of [-1, 1]) { const x = cx + s * 2; ln(x, 21.4, x, 24, OL, 1.5); ln(x, 21.4, x, 24, p.ayak, 0.8); for (const t of [-1, 0, 1]) { g.beginPath(); g.moveTo(x, 24); g.quadraticCurveTo(x + t * 1.2, 24.6, x + t * 1.4, 25.8); g.strokeStyle = OL; g.lineWidth = 0.6; g.stroke(); } }
  // baş
  circ(cx, 7.4, 4.1); fs(rg(cx - 1.4, 6, 0.4, 5, [p.acik, p.bas || p.ana, p.koyu]), OL, 0.55);
  if (p.yanak) { g.beginPath(); g.moveTo(cx - 3.6, 7.2); g.quadraticCurveTo(cx - 2.6, 10.2, cx - 1.6, 9); g.moveTo(cx + 3.6, 7.2); g.quadraticCurveTo(cx + 2.6, 10.2, cx + 1.6, 9); g.strokeStyle = p.yanak; g.lineWidth = 0.8; g.stroke(); }
  for (const s of [-1, 1]) { circ(cx + s * 1.9, 6.6, 1.05); fs(rg(cx + s * 1.9 - 0.3, 6.3, 0.1, 1.1, ['#fff2a0', p.goz, '#7a4a08']), OL, 0.3); circ(cx + s * 1.9, 6.7, 0.45); g.fillStyle = '#0d0805'; g.fill(); circ(cx + s * 1.9 - 0.35, 6.25, 0.22); g.fillStyle = '#fff'; g.fill(); }
  for (const s of [-1, 1]) ln(cx + s * 3.2, 5, cx + s * 0.9, 5.8, OL, 0.6);
  // çengel gaga
  g.beginPath(); g.moveTo(cx - 1.4, 8.2); g.quadraticCurveTo(cx, 7.4, cx + 1.4, 8.2); g.quadraticCurveTo(cx + 0.8, 10.8, cx, 11.6); g.quadraticCurveTo(cx - 0.8, 10.8, cx - 1.4, 8.2); g.closePath();
  fs(lg(0, 7.6, 0, 11.6, ['#fff0a0', '#e0a83a', '#a8742a']), OL, 0.4);
}
const karakus = () => kus({ ana: '#3a3a46', acik: '#5c5c6c', koyu: '#16161c', gogus: '#4a4a58', bas: '#2b2b33', goz: '#f6c04a', ayak: '#e0a83a', hale: '200,160,80' });
const bozdogan = () => kus({ ana: '#8a5a2e', acik: '#b88a52', koyu: '#4a2e18', gogus: '#e8d4b0', bas: '#7a5230', goz: '#f6c04a', ayak: '#e0b048', hale: '240,200,120', benek: 'rgba(60,34,14,0.55)', yanak: '#3a2414', kuyrukBant: '#3a2414' });

// Orman İyesi (36×42): yaprak taç, ağaç gövde, kök ayaklar, ışıyan gözler
const iye = () => {
  golge(18, 41, 12);
  glow(18, 20, 18, '170,230,110', 0.2);
  // kökler
  for (const [x0, x1, y1] of [[14, 6, 41], [16, 12, 41.2], [20, 24, 41.2], [22, 30, 41], [18, 18, 41.4]]) {
    g.beginPath(); g.moveTo(x0 - 1.4, 33); g.quadraticCurveTo(x0 - 1, 38, x1 - 1.2, y1); g.lineTo(x1 + 1.2, y1); g.quadraticCurveTo(x0 + 1.4, 38, x0 + 1.4, 33); g.closePath();
    fs(lg(0, 33, 0, 41, ['#7a5230', '#4a2e18']), OL, 0.45);
  }
  // dal kollar
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(18 + s * 4, 20); g.quadraticCurveTo(18 + s * 10, 22, 18 + s * 14, 28.6); g.lineTo(18 + s * 12.6, 29.4); g.quadraticCurveTo(18 + s * 9, 25, 18 + s * 4, 24.4); g.closePath();
    fs(lg(0, 20, 0, 30, ['#8a6238', '#5a3a20']), OL, 0.45);
    ln(18 + s * 11, 25.4, 18 + s * 13.4, 23, '#5a3a20', 0.9);
    for (const [dx, dy] of [[13.6, 22.4], [14.6, 29.6], [10.4, 23]]) { ell(18 + s * dx, dy, 1.7, 1, s * 0.6); fs(lg(0, dy - 1, 0, dy + 1, ['#9ac46a', '#4e7d3a']), OL, 0.35); }
  }
  // gövde
  g.beginPath(); g.moveTo(12.6, 12); g.lineTo(23.4, 12); g.quadraticCurveTo(24.6, 24, 23, 34.4); g.quadraticCurveTo(18, 35.6, 13, 34.4); g.quadraticCurveTo(11.4, 24, 12.6, 12); g.closePath();
  fs(lg(12, 0, 24, 0, ['#9a6c40', '#7a5230', '#4a2e18']), OL, 0.55);
  g.strokeStyle = 'rgba(40,22,10,0.5)'; g.lineWidth = 0.4;
  for (const [x, a] of [[14, 0.6], [16.4, -0.4], [21.4, 0.5], [22.4, -0.6]]) { g.beginPath(); g.moveTo(x, 24); g.quadraticCurveTo(x + a, 29, x - a, 34); g.stroke(); }
  // yüz: oyuk gözler, ışıyan bebekler, budak ağız
  for (const s of [-1, 1]) { ell(18 + s * 2.6, 18.6, 1.9, 1.5); fs(rg(18 + s * 2.6, 19, 0.2, 2, ['#2a1608', '#120a04']), OL, 0.35); circ(18 + s * 2.6, 18.8, 0.75); g.fillStyle = '#d8ff70'; g.fill(); glow(18 + s * 2.6, 18.8, 3, '200,255,90', 0.6); }
  ell(18, 23.4, 1.6, 1); fs('#2a1608', OL, 0.35);
  ln(15, 15.8, 16.6, 16.6, '#3a2010', 0.5); ln(21, 15.8, 19.4, 16.6, '#3a2010', 0.5);
  // yaprak taç: kümeler arkadan öne
  const r = tohum(41);
  const kume = [[18, 4.6, 6.4], [10.6, 7.6, 5.4], [25.4, 7.6, 5.4], [7.4, 12.4, 4.2], [28.6, 12.4, 4.2], [14, 11.2, 5.2], [22, 11.2, 5.2], [18, 9.2, 5]];
  for (const [x, y, rr] of kume) {
    circ(x, y, rr); fs(rg(x - rr * 0.4, y - rr * 0.5, 0.3, rr * 1.2, ['#a8d478', '#5a8f3a', '#2f5420']), OL, 0.5);
    for (let k = 0; k < 4; k++) { const a = r() * 6.28, d = r() * rr * 0.6; ell(x + Math.cos(a) * d, y + Math.sin(a) * d, 1.1, 0.6, a); g.fillStyle = 'rgba(210,255,160,0.45)'; g.fill(); }
  }
  for (const [x, y] of [[4, 20], [32, 18], [8, 30], [29, 33]]) { glow(x, y, 2.6, '220,255,120', 0.7); circ(x, y, 0.5); g.fillStyle = '#f6ffd0'; g.fill(); }
};

/* Tepegöz (57×54) — Gökalp'teki çizim (açık yeşil ten, kara diken saç, tek iri göz, sopa) */
const tepegoz = () => sigdir(57, 54, [-15.5, -10.5, 29, 45.6], () => {
  const y = 0;
  ell(4, 44.4, 19, 1.8); g.fillStyle = 'rgba(20,10,4,0.4)'; g.fill();
  for (const [lx, o] of [[-9, 0.8], [2, -0.8]]) { rrect(lx, y + 32 + o * 0.3, 7.5, 12 - o * 0.3, 2.2); fs(lg(lx, 0, lx + 7, 0, ['#9fae7e', '#76845a'])); rrect(lx - 1, y + 42, 9.5, 2.6, 1.2); fs(lg(0, y + 42, 0, y + 44.6, ['#5a3a24', '#3a2414'])); }
  g.beginPath(); g.moveTo(-12, y + 34); g.quadraticCurveTo(-14, y + 18, -8, y + 14); g.lineTo(9, y + 14); g.quadraticCurveTo(14, y + 18, 12, y + 34); g.closePath(); fs(rg(-3, y + 18, 1, 20, ['#c6d3a0', '#9fae7e', '#6a7a4e'], 0, y + 24));
  rrect(-11, y + 24, 22, 10, 2); fs(lg(0, y + 24, 0, y + 34, ['#8a6a3a', '#6a4a2a', '#3a2414']), OL, 0.4); for (let k = -9; k < 10; k += 4) ln(k, y + 25, k + 1, y + 33, 'rgba(30,15,5,0.4)', 0.4);
  rrect(-11.4, y + 23.2, 22.8, 2.4, 1); fs(lg(0, y + 23, 0, y + 25.6, ['#c9a24a', '#8a6a2a']), OL, 0.35);
  // sopa: dışa doğru kaldırılmış
  g.save(); g.translate(13, y + 15); g.rotate(0.5); rrect(-2.6, -26, 6, 28, 2.6); fs(lg(-2.6, 0, 3.4, 0, ['#9b6a35', '#5c3a1a'])); ln(-0.6, -24, -0.6, 0, 'rgba(255,220,170,0.3)', 0.6); for (let k = 0; k < 5; k++) { circ(0.4, -23 + k * 4.5, 0.9); fs('#c8c2b2', OL, 0.25); } g.restore();
  g.save(); g.translate(14, y + 16); g.rotate(-0.2); cap(0, 0, -1, 5, 3); fs(lg(-3, 0, 3, 0, ['#c6d3a0', '#9fae7e'])); g.restore();
  g.save(); g.translate(-12, y + 16); g.rotate(0.4); cap(0, 0, 0, 12, 3); fs(lg(-3, 0, 3, 0, ['#c6d3a0', '#9fae7e'])); circ(0, 13, 3.1); fs(rg(-0.8, 12.2, 0.3, 3.4, ['#d6e2b2', '#9fae7e'])); g.restore();
  const hy = y - 2; ell(0, hy + 6, 12, 11); fs(rg(-3, hy + 2, 1, 14, ['#dae6b8', '#c6d3a0', '#8a9a6a'], 0, hy + 6));
  for (let i = 0; i < 7; i++) { poly([-11 + i * 3.6, hy - 1, -9.4 + i * 3.6, hy - 6 - (i % 2) * 2, -7.6 + i * 3.6, hy - 1]); fs('#3a2a1e', null); }
  g.beginPath(); g.moveTo(-12, hy + 2); g.quadraticCurveTo(0, hy - 6, 12, hy + 2); g.lineTo(12, hy - 1); g.quadraticCurveTo(0, hy - 9, -12, hy - 1); g.closePath(); fs('#3a2a1e', null);
  for (const s of [-1, 1]) { ell(s * 12, hy + 7, 1.8, 2.6); fs('#b8c690', OL, 0.4); }
  const ex = 0.6, ey = hy + 6; ell(ex, ey, 6.2, 5.2); fs('#ffffff', '#2a1a10', 0.6);
  circ(ex + 1, ey + 0.4, 2.8); fs(rg(ex + 0.4, ey - 0.4, 0.3, 3, ['#ff6a5a', '#d13b2b', '#7a1a10']), null); circ(ex + 1, ey + 0.4, 1.2); g.fillStyle = '#1a1010'; g.fill(); circ(ex + 0.2, ey - 0.6, 0.6); g.fillStyle = '#fff'; g.fill();
  ln(ex - 6, ey - 6, ex - 1, ey - 4.6, '#2a1a10', 1); ln(ex + 1, ey - 4.6, ex + 6, ey - 6, '#2a1a10', 1);
  g.beginPath(); g.moveTo(-6, hy + 12.5); g.quadraticCurveTo(0, hy + 16.5, 6, hy + 12.5); g.lineTo(5, hy + 14.5); g.quadraticCurveTo(0, hy + 17.5, -5, hy + 14.5); g.closePath(); fs('#3a1420', null);
  poly([-3.6, hy + 13.2, -2.6, hy + 15.4, -1.6, hy + 13.6]); g.fillStyle = '#fff6e0'; g.fill(); poly([1.6, hy + 13.6, 2.6, hy + 15.4, 3.6, hy + 13.2]); g.fill();
});

// Kar İyesi (36×39): kar örtülü süzülen ruh, buz tacı, mavi ışıklı gözler
const kariyesi = () => {
  glow(18, 18, 20, '170,215,255', 0.4);
  ell(18, 38, 9, 1.2); g.fillStyle = 'rgba(80,110,150,0.25)'; g.fill();
  // buz tacı
  for (const [x, h, w] of [[12.4, 5, 1.4], [15.2, 7.6, 1.6], [18, 9.6, 1.8], [20.8, 7.6, 1.6], [23.6, 5, 1.4]]) { poly([x - w, 5.8, x, 5.8 - h, x + w, 5.8]); fs(lg(x - w, 0, x + w, 0, ['#ffffff', '#bfe0f6', '#7fb0d8']), OL, 0.35); ln(x - 0.3, 5, x - 0.1, 6.8 - h, 'rgba(255,255,255,0.8)', 0.3); }
  // örtü (alttan dalgalı, süzülür)
  g.beginPath(); g.moveTo(18, 2.6); g.quadraticCurveTo(28.4, 3, 28.6, 16); g.quadraticCurveTo(29, 26, 33, 34);
  for (let i = 0; i < 6; i++) { const x = 33 - (i + 1) * 5; g.quadraticCurveTo(x + 2.5, 37.2 - (i % 2) * 2, x, 34 + (i % 2) * 1.4); }
  g.quadraticCurveTo(7, 26, 7.4, 16); g.quadraticCurveTo(7.6, 3, 18, 2.6); g.closePath();
  fs(lg(0, 2, 0, 36, ['#ffffff', '#e4eff8', '#a9c3d8']), OL, 0.55);
  for (const x of [11, 15, 21, 25]) { g.beginPath(); g.moveTo(x, 15); g.quadraticCurveTo(x + (x - 18) * 0.2, 25, x + (x - 18) * 0.5, 33); g.strokeStyle = 'rgba(110,150,190,0.45)'; g.lineWidth = 0.45; g.stroke(); }
  // yüz oyuğu
  ell(18, 12.4, 5.6, 5); fs(rg(18, 11.4, 0.5, 6, ['#5a7a9a', '#2e4660', '#1a2a3e']), OL, 0.45);
  for (const s of [-1, 1]) { ell(18 + s * 2.2, 12, 1.3, 1.6); g.fillStyle = '#e8f8ff'; g.fill(); circ(18 + s * 2.2, 12.2, 0.6); g.fillStyle = '#3a8ad8'; g.fill(); glow(18 + s * 2.2, 12, 3.4, '140,210,255', 0.7); }
  g.beginPath(); g.moveTo(16.4, 15.4); g.quadraticCurveTo(18, 14.8, 19.6, 15.4); g.strokeStyle = '#a9d6f4'; g.lineWidth = 0.45; g.stroke();
  // savrulan kollar
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(18 + s * 9.8, 17); g.quadraticCurveTo(18 + s * 16, 20, 18 + s * 16.6, 27); g.quadraticCurveTo(18 + s * 13, 23.4, 18 + s * 10.2, 23); g.closePath();
    fs(lg(0, 17, 0, 27, ['#ffffff', '#c8dcec']), OL, 0.45);
  }
  // kar taneleri
  const kar = (x, y, r) => { for (let k = 0; k < 3; k++) { const a = k * 1.047; ln(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, '#ffffff', 0.4); } };
  for (const [x, y, r] of [[3, 6, 1.4], [33, 4, 1.2], [4, 26, 1], [32.6, 22, 1.4], [27, 1.4, 0.9], [9, 36, 0.9]]) { glow(x, y, r * 2.4, '200,235,255', 0.6); kar(x, y, r); }
};

/* Tulpar (57×39): kanatlı ak tay, sağa bakar */
const tulpar = () => {
  golge(25, 38.2, 17, 0.28);
  glow(26, 18, 26, '200,230,255', 0.3);
  const AK = ['#ffffff', '#ece9e0', '#c4c0b4'], YELE = '#a9c3d8';
  // uzak bacaklar
  for (const [x, o] of [[12, 1], [33, -1]]) { cap(x, 27, x + o * 1.4, 35.4, 1.5); fs(lg(0, 27, 0, 36, ['#d8d4c8', '#a8a498']), OL, 0.45); rrect(x + o * 1.4 - 1.7, 35, 3.4, 2.2, 0.8); fs(lg(0, 35, 0, 37.2, ['#e0b048', '#8a6a2a']), OL, 0.35); }
  // kuyruk
  g.beginPath(); g.moveTo(6.4, 21); g.quadraticCurveTo(-0.4, 20, 0.8, 31); g.quadraticCurveTo(2.6, 26, 4.6, 27.6); g.quadraticCurveTo(4.4, 24, 7.6, 23.6); g.closePath();
  fs(lg(0, 20, 0, 31, ['#dcecf8', YELE, '#7a9ab8']), OL, 0.5);
  // uzak kanat
  g.save(); g.translate(19, 18.6); g.rotate(-0.3); kanat(0.85, ['#c8dcec', '#9ab8d0', '#6a8aa8']); g.restore();
  // gövde
  egri([6, 22, 12, 17.6, 24, 17, 34, 18, 39, 21.6, 38, 27, 30, 29.6, 18, 29.4, 8, 27.4]); fs(rg(18, 19, 1, 22, AK, 24, 24), OL, 0.55);
  // yakın bacaklar
  for (const [x, o] of [[16, -1], [37, 1]]) { cap(x, 27, x + o * 1.2, 35.6, 1.7); fs(lg(x - 2, 0, x + 2, 0, AK), OL, 0.45); rrect(x + o * 1.2 - 1.9, 35.2, 3.8, 2.4, 0.8); fs(lg(0, 35, 0, 37.6, ['#fff2c0', '#e0b048', '#8a6a2a']), OL, 0.4); }
  // boyun ve baş
  g.beginPath(); g.moveTo(32, 20); g.quadraticCurveTo(36, 10, 41, 6.6); g.lineTo(45.6, 9.6); g.quadraticCurveTo(41, 15, 39.6, 23); g.closePath(); fs(lg(32, 0, 44, 0, AK), OL, 0.5);
  g.beginPath(); g.moveTo(39.6, 4.6); g.quadraticCurveTo(44, 2, 48, 5.6); g.quadraticCurveTo(53.6, 10, 53, 13.2); g.quadraticCurveTo(51.6, 15.4, 48.4, 13.6); g.quadraticCurveTo(45, 12.4, 41.6, 11); g.quadraticCurveTo(38.4, 8.6, 39.6, 4.6); g.closePath();
  fs(rg(43, 5, 0.5, 11, AK), OL, 0.55);
  ell(52.2, 12.4, 0.5, 0.35); g.fillStyle = '#6a6458'; g.fill();
  g.beginPath(); g.moveTo(49.6, 14.2); g.quadraticCurveTo(51, 14.6, 52, 14); g.strokeStyle = '#8a8478'; g.lineWidth = 0.4; g.stroke();
  for (const [x, y, a] of [[41.4, 3.2, -0.5], [43.6, 2.6, -0.2]]) { g.save(); g.translate(x, y); g.rotate(a); poly([-1, 1.6, 0, -2.4, 1, 1.6]); fs(lg(0, -2, 0, 2, ['#ffffff', '#d8d4c8']), OL, 0.4); g.restore(); }
  circ(46.2, 7.4, 1.25); fs(rg(45.9, 7.1, 0.1, 1.3, ['#5a8ac8', '#1e3a66']), OL, 0.35); circ(45.8, 6.9, 0.38); g.fillStyle = '#fff'; g.fill();
  // yele
  for (let k = 0; k < 6; k++) { const t = k / 5, x = 40 - t * 7.4, y = 4.4 + t * 13.4; g.beginPath(); g.moveTo(x + 1.4, y - 1.2); g.quadraticCurveTo(x - 3.2, y - 0.6, x - 4, y + 3); g.quadraticCurveTo(x - 1, y + 1.6, x + 1.6, y + 1.6); g.closePath(); fs(lg(x - 4, 0, x + 2, 0, ['#7a9ab8', YELE, '#dcecf8']), OL, 0.35); }
  // yakın kanat
  g.save(); g.translate(24, 19.4); kanat(1.05, ['#ffffff', '#dcecf8', '#a9c3d8']); g.restore();
  for (const [x, y] of [[8, 6], [3, 14], [50, 22], [30, 2]]) parilti(x, y, 1.2, '#ffffff', 0.85);
};
function kanat(s, renk) {
  // kökten yukarı-geriye kalkık kanat: ön kenar kavisli, arka kenar tüy tüy
  const U = [[-10.4, -19], [-13.2, -14.6], [-13.4, -10], [-11.6, -5.6], [-8.4, -2.2], [-4, 0.4]];
  g.save(); g.scale(s, s);
  g.beginPath(); g.moveTo(2.4, 0.6); g.quadraticCurveTo(3, -13, -10.4, -19);
  for (let i = 1; i < U.length; i++) { const [x0, y0] = U[i - 1], [x1, y1] = U[i]; const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; g.quadraticCurveTo(mx - 2.6, my + 0.4, x1, y1); }
  g.quadraticCurveTo(-1, 1.6, 2.4, 0.6); g.closePath();
  g.fillStyle = lg(-12, -19, 2, 0, renk); g.fill(); g.lineWidth = 0.45 / OLK; g.strokeStyle = OL; g.lineJoin = 'round'; g.stroke();
  for (let i = 1; i < U.length - 1; i++) ln(-0.4 + i * 0.3, -2.6 - i * 0.6, U[i][0] + 0.8, U[i][1] + 0.4, 'rgba(60,90,120,0.45)', 0.4);
  g.beginPath(); g.moveTo(2.2, 0); g.quadraticCurveTo(2.4, -10, -7, -15.6); g.quadraticCurveTo(-2, -8, -2.4, -1); g.closePath(); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fill();
  g.restore();
}

// Şahmeran (36×45): taçlı kadın başı, yılan gövde (saygıyla; evrende halk inancı)
const sahmeran = () => {
  golge(17, 44.4, 14);
  glow(16, 20, 20, '150,220,120', 0.2);
  // kuyruk: belden aşağı kıvrılıp yere halka olur
  const P = [[16, 24], [20, 28], [25, 32], [25, 37.6], [18, 41.4], [9, 41], [4.6, 37], [6.4, 33.6]];
  const kat = (renk, r0, r1, dy = 0) => { const n = 60; for (let i = n; i >= 0; i--) { const t = i / n * (P.length - 1), k = Math.min(P.length - 2, Math.floor(t)), f = t - k; const x = P[k][0] + (P[k + 1][0] - P[k][0]) * f, y = P[k][1] + (P[k + 1][1] - P[k][1]) * f + dy; circ(x, y, r0 + (r1 - r0) * (i / n)); g.fillStyle = typeof renk === 'function' ? renk(x, y) : renk; g.fill(); } };
  kat(OL, 5.3, 1.7); kat((x, y) => rg(x - 1.4, y - 1.6, 0.2, 5, ['#9ad468', '#5a8f3a', '#2f5420']), 4.8, 1.2);
  kat('#e6e08a', 2.2, 0.5, 2.2);
  // pul çizgileri
  for (let i = 1; i < P.length - 1; i++) { const [x, y] = P[i]; const r = 4.6 - i * 0.4; for (let k = -1; k <= 1; k++) { g.beginPath(); g.arc(x + k * r * 0.5, y - 1, r * 0.35, 0.3, 2.8); g.strokeStyle = 'rgba(20,50,16,0.5)'; g.lineWidth = 0.35; g.stroke(); } }
  // kuyruk ucu kıvrık
  g.beginPath(); g.moveTo(6.4, 33.6); g.quadraticCurveTo(7.6, 30.4, 5.2, 29.8); g.strokeStyle = OL; g.lineWidth = 2.4; g.stroke(); g.strokeStyle = '#5a8f3a'; g.lineWidth = 1.4; g.stroke();
  // gövde (pullu yelek)
  g.beginPath(); g.moveTo(10.6, 15.6); g.quadraticCurveTo(16, 14, 21.4, 15.6); g.quadraticCurveTo(22.6, 22, 20.6, 27); g.lineTo(11.4, 27); g.quadraticCurveTo(9.4, 22, 10.6, 15.6); g.closePath();
  fs(lg(10, 0, 22, 0, ['#8ac85a', '#4e7d3a', '#2f5420']), OL, 0.5);
  g.save(); g.clip(); for (let y = 16; y < 27; y += 1.6) for (let x = 10 + (Math.round(y) % 2) * 0.8; x < 22; x += 1.8) { g.beginPath(); g.arc(x, y, 0.8, 0.2, 2.9); g.strokeStyle = 'rgba(220,255,170,0.35)'; g.lineWidth = 0.3; g.stroke(); } g.restore();
  // kollar, eller önde birleşik
  for (const s of [-1, 1]) { cap(16 + s * 5, 16.6, 16 + s * 2.2, 22.6, 1.4); fs(lg(0, 16, 0, 23, ['#f0c89a', '#d8a070']), OL, 0.4); }
  circ(16, 23.2, 1.7); fs('#e8b98a', OL, 0.4);
  // altın gerdanlık
  g.beginPath(); g.arc(16, 14.2, 3.6, 0.3, 2.84); g.strokeStyle = '#e0b048'; g.lineWidth = 0.8; g.stroke(); circ(16, 17.8, 0.8); fs('#d13b2b', OL, 0.3);
  // saç (uzun, kara), yüz
  g.beginPath(); g.moveTo(9.4, 18); g.quadraticCurveTo(8.6, 4, 16, 3.6); g.quadraticCurveTo(23.4, 4, 22.6, 18); g.quadraticCurveTo(20.6, 15, 20, 10); g.lineTo(12, 10); g.quadraticCurveTo(11.4, 15, 9.4, 18); g.closePath();
  fs(lg(0, 4, 0, 18, ['#3a2a1c', '#1a120a']), OL, 0.45);
  rrect(14.6, 12.4, 2.8, 2.6, 0.8); fs('#d8a070', OL, 0.3);
  ell(16, 9.8, 4.4, 4.9); fs(rg(14.8, 8.4, 0.4, 6, ['#f6d2a8', '#e8b98a', '#c8956a']), OL, 0.5);
  for (const s of [-1, 1]) { ell(16 + s * 1.7, 9.8, 0.9, 0.75); g.fillStyle = '#fbf6ec'; g.fill(); circ(16 + s * 1.7, 9.9, 0.5); g.fillStyle = '#2f7a3a'; g.fill(); circ(16 + s * 1.7 - 0.15, 9.7, 0.18); g.fillStyle = '#fff'; g.fill(); ln(16 + s * 0.9, 8.4, 16 + s * 2.8, 8.2, '#1a120a', 0.45); }
  g.beginPath(); g.moveTo(15, 12.4); g.quadraticCurveTo(16, 13.1, 17, 12.4); g.strokeStyle = '#a8322a'; g.lineWidth = 0.5; g.stroke();
  // taç
  g.beginPath(); g.moveTo(11.6, 6.4); g.lineTo(11.4, 2.2); g.lineTo(13.6, 4); g.lineTo(16, 0.2); g.lineTo(18.4, 4); g.lineTo(20.6, 2.2); g.lineTo(20.4, 6.4); g.quadraticCurveTo(16, 5.2, 11.6, 6.4); g.closePath();
  fs(lg(0, 0, 0, 6.4, ['#fff2c0', '#e0b048', '#a8742a']), OL, 0.45);
  circ(16, 3.8, 0.8); fs(rg(15.8, 3.6, 0.1, 0.8, ['#c0ffb0', '#2f8a3a']), OL, 0.25);
  glow(16, 3, 5, '255,220,120', 0.4);
};

/* Yelbegen (51×39) — Tulpar'daki yedi başlı dev */
const yelbegen = () => sigdir(51, 39, [-8.5, -8.6, 31, 40.6], () => {
  const y = 0, step = 0.8;
  ell(14, 40.2, 17, 1.6); g.fillStyle = 'rgba(25,12,4,0.4)'; g.fill();
  for (const [lx, o] of [[6, step], [17, -step]]) { rrect(lx, y + 30 + o * 0.3, 7, 10 - o * 0.3, 2); fs(lg(lx, 0, lx + 7, 0, ['#5a6a4c', '#2f3a2a'])); rrect(lx - 1, y + 37.5, 9, 3, 1.2); fs('#3a2a1a'); }
  g.beginPath(); g.moveTo(2, y + 33); g.quadraticCurveTo(-1, y + 18, 4, y + 12); g.lineTo(24, y + 12); g.quadraticCurveTo(30, y + 18, 26, y + 33); g.closePath(); fs(rg(10, y + 16, 1, 20, ['#7a8a62', '#4d5a44', '#2a3424'], 14, y + 22));
  rrect(2, y + 24, 24, 3.2, 1); fs(lg(0, y + 24, 0, y + 27, ['#a03028', '#6a1810']), OL, 0.35); circ(14, y + 25.6, 1.4); fs('#e0b048', OL, 0.3);
  for (const s of [-1, 1]) { g.save(); g.translate(s < 0 ? 3 : 25, y + 14); g.rotate(s * 0.35); cap(0, 0, 0, 11, 2.6); fs(lg(-2.6, 0, 2.6, 0, ['#8a9a72', '#4d5a44'])); circ(0, 12, 2.6); fs('#8a9a72'); g.restore(); }
  g.save(); g.translate(-2, y + 26); g.rotate(-0.25); rrect(-2, -22, 5, 24, 2.2); fs(lg(-2, 0, 3, 0, ['#9b6a35', '#5c3a1a'])); for (let k = 0; k < 4; k++) { circ(0.5, -19 + k * 4, 0.8); fs('#c8c2b2', OL, 0.25); } g.restore();
  const heads = [[3, -6], [11, -9], [19, -6], [-3, 2], [5, 1], [13, 1], [21, 2]];
  heads.forEach(([hx, hy]) => {
    const cx = hx + 4, cy = y + hy + 4;
    ln(cx, cy + 3, 14, y + 13, '#4d5a44', 2.6); circ(cx, cy, 4.4); fs(rg(cx - 1.4, cy - 1.6, 0.4, 5, ['#b0c090', '#8a9a72', '#5a6a4c']), OL, 0.45);
    poly([cx - 3.6, cy - 2.6, cx - 4.6, cy - 6.4, cx - 2.2, cy - 3.6]); fs('#f0e4c8', OL, 0.3); poly([cx + 3.6, cy - 2.6, cx + 4.6, cy - 6.4, cx + 2.2, cy - 3.6]); fs('#f0e4c8', OL, 0.3);
    for (const s of [-1, 1]) { circ(cx + s * 1.6, cy - 0.4, 1); fs('#ff3020', null); } glow(cx, cy - 0.4, 4, '255,60,30', 0.3);
    g.beginPath(); g.moveTo(cx - 2, cy + 2); g.quadraticCurveTo(cx, cy + 3.2, cx + 2, cy + 2); g.strokeStyle = '#1a1010'; g.lineWidth = 0.5 / OLK; g.stroke();
    poly([cx - 1.2, cy + 2.3, cx - 0.8, cy + 3.3, cx - 0.4, cy + 2.4]); g.fillStyle = '#fff'; g.fill(); poly([cx + 0.4, cy + 2.4, cx + 0.8, cy + 3.3, cx + 1.2, cy + 2.3]); g.fill();
  });
});

/* Erlik Gölgesi (36×36) — Gökalp'teki gölge, büyük */
const golgeCiz = () => {
  glow(18, 16, 20, '150,70,220', 0.45);
  sigdir(36, 36, [-8, -9, 8, 10.5], () => {
    const x = 0, y = 0;
    g.beginPath(); g.moveTo(x - 6, y + 4); g.quadraticCurveTo(x - 7, y - 7, x, y - 7.5); g.quadraticCurveTo(x + 7, y - 7, x + 6, y + 4);
    for (let k = 0; k < 4; k++) g.quadraticCurveTo(x + 4.5 - k * 3, y + 7 + (k % 2) * 1.6, x + 3 - k * 3, y + 4); g.closePath();
    fs(rg(x - 2, y - 3, 0.5, 9, ['#a060d8', '#7a38b0', '#3e1a62'], x, y), '#1a0a2a', 0.5);
    for (const [a, b, c] of [[-5, 4, -7.4], [-1, 6, -3], [3, 5, 1]]) { g.beginPath(); g.moveTo(x + a, y + b); g.quadraticCurveTo(x + a - 0.6, y + b + 2.6, x + c, y + b + 4); g.strokeStyle = 'rgba(110,50,170,0.6)'; g.lineWidth = 0.9 / OLK; g.stroke(); }
    for (const s of [-1, 1]) { ell(x + s * 2.3, y - 2, 1.5, 1.8); fs('#ffffff', null); circ(x + s * 2.3 + 0.4, y - 1.6, 0.7); g.fillStyle = '#2a0a3a'; g.fill(); circ(x + s * 2.3 + 0.1, y - 2.3, 0.25); g.fillStyle = '#fff'; g.fill(); }
    g.beginPath(); g.moveTo(x - 1.6, y + 1.6); g.quadraticCurveTo(x, y + 0.6, x + 1.6, y + 1.6); g.strokeStyle = '#1a0a2a'; g.lineWidth = 0.5 / OLK; g.stroke();
  }, 2);
  for (const [x, y, r] of [[4, 6, 1.2], [32, 10, 1], [6, 28, 0.9], [30, 30, 1.2]]) { circ(x, y, r); g.fillStyle = 'rgba(160,90,230,0.55)'; g.fill(); }
};

const DUSMAN_A = { oncu, okcu, muhafiz, kayikci, akinci, bahadir, saruca, karacor, alkarisi, karakus, bozdogan, iye, tepegoz, kariyesi, tulpar, sahmeran, yelbegen, golge: golgeCiz };
function ciz(ctx, ad, tablo) { g = ctx; OLK = 1; const f = tablo[ad]; if (f) f(); g = null; return !!f; }

/* ======================= İkinci küme: İdil, Kızılkum, Ergenekon, Altay ======================= */
// Su İyesi (36×42): sudan örtü, serin yüz, ayağı su halkası
const suiyesi = () => {
  glow(18, 22, 20, '127,184,224', 0.35);
  ell(18, 40, 14, 2.2); fs(rg(18, 40, 1, 14, ['#bfe6fa', '#5a9ad0', '#2f5f8f']), OL, 0.45);
  for (const r of [5, 9, 12.4]) { ell(18, 40, r, r * 0.15); g.strokeStyle = 'rgba(230,248,255,0.6)'; g.lineWidth = 0.35; g.stroke(); }
  // akan beden
  g.beginPath(); g.moveTo(18, 2); g.quadraticCurveTo(27.4, 2.6, 27.6, 14); g.quadraticCurveTo(28, 26, 31.6, 38.4); g.quadraticCurveTo(25, 41, 18, 39.6); g.quadraticCurveTo(11, 41, 4.4, 38.4); g.quadraticCurveTo(8, 26, 8.4, 14); g.quadraticCurveTo(8.6, 2.6, 18, 2); g.closePath();
  fs(lg(6, 0, 30, 0, ['#9ad0f0', '#3f7fb5', '#1e4a78']), OL, 0.55);
  g.save(); g.clip(); for (let y = 18; y < 40; y += 3.2) { g.beginPath(); for (let x = 4; x <= 32; x += 2) { const yy = y + Math.sin(x * 0.7 + y) * 0.7; x === 4 ? g.moveTo(x, yy) : g.lineTo(x, yy); } g.strokeStyle = 'rgba(220,245,255,0.45)'; g.lineWidth = 0.45; g.stroke(); } g.restore();
  g.beginPath(); g.moveTo(11, 6); g.quadraticCurveTo(9.8, 16, 10.6, 30); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 0.8; g.stroke();
  // kollar (dalga gibi)
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(18 + s * 8.6, 17); g.quadraticCurveTo(18 + s * 15.4, 19, 18 + s * 15, 26); g.quadraticCurveTo(18 + s * 13.6, 23, 18 + s * 11.6, 24.6); g.quadraticCurveTo(18 + s * 12.4, 21, 18 + s * 8.8, 21.4); g.closePath(); fs(lg(0, 17, 0, 26, ['#bfe6fa', '#5a9ad0']), OL, 0.45); }
  // yüz
  ell(18, 11.6, 5, 5.4); fs(rg(16.6, 10, 0.4, 6, ['#f2fbff', '#cfe6f2', '#9ac0d8']), OL, 0.5);
  for (const s of [-1, 1]) { ell(18 + s * 2, 11.4, 1, 1.2); g.fillStyle = '#fbfdff'; g.fill(); circ(18 + s * 2, 11.6, 0.65); g.fillStyle = '#1e5a8a'; g.fill(); circ(18 + s * 2 - 0.25, 11.2, 0.22); g.fillStyle = '#fff'; g.fill(); }
  g.beginPath(); g.moveTo(16.6, 14.4); g.quadraticCurveTo(18, 15.2, 19.4, 14.4); g.strokeStyle = '#3f7fb5'; g.lineWidth = 0.45; g.stroke();
  // su başlığı perçemi
  g.beginPath(); g.moveTo(12.6, 11); g.quadraticCurveTo(12, 4, 18, 4.2); g.quadraticCurveTo(24, 4, 23.4, 11); g.quadraticCurveTo(21, 6.6, 18, 7.4); g.quadraticCurveTo(15, 6.6, 12.6, 11); g.closePath(); fs(lg(0, 4, 0, 11, ['#c8ecff', '#5a9ad0']), OL, 0.4);
  // damlalar
  for (const [x, y] of [[4, 10], [32, 8], [6, 30], [31, 30], [26, 2]]) { g.beginPath(); g.moveTo(x, y - 1.6); g.quadraticCurveTo(x + 1, y, x, y + 0.8); g.quadraticCurveTo(x - 1, y, x, y - 1.6); g.closePath(); fs(lg(0, y - 1.6, 0, y + 1, ['#ffffff', '#7fb8e0']), OL, 0.25); }
};
// Ak Turna (42×45): ak turna, kızıl tepe, kara kanat uçları, uzun bacaklar (sağa bakar)
const akturna = () => {
  golge(20, 44.4, 10);
  glow(22, 22, 18, '255,250,230', 0.25);
  for (const [x, o] of [[18, -0.6], [22, 0.6]]) { ln(x, 32, x + o, 43.6, OL, 1.5); ln(x, 32, x + o, 43.6, '#d85a4a', 0.8); for (const t of [-1, 0, 1]) ln(x + o, 43.6, x + o + t * 2.2, 44.6, '#a83a2a', 0.6); }
  // kuyruk (kara kabarık)
  g.beginPath(); g.moveTo(9, 24); g.quadraticCurveTo(2.4, 26, 1.6, 31); g.quadraticCurveTo(5, 29.4, 7, 31.4); g.quadraticCurveTo(8.4, 28.4, 11.6, 29); g.closePath(); fs(lg(0, 24, 0, 32, ['#4a4a58', '#16161c']), OL, 0.45);
  // gövde
  egri([7.4, 25.6, 12, 20.4, 22, 19.4, 30, 21.6, 30.6, 27, 24, 32.4, 14, 32, 8.6, 29.2]); fs(rg(18, 21, 1, 14, ['#ffffff', '#ece9e0', '#bdb8aa']), OL, 0.55);
  // kanat (kat kat, uçları kara)
  g.beginPath(); g.moveTo(26, 21.6); g.quadraticCurveTo(18, 19, 8.6, 24); g.quadraticCurveTo(14, 27, 22.4, 27.4); g.closePath(); fs(lg(8, 0, 26, 0, ['#d8d4c8', '#ffffff']), OL, 0.45);
  for (let k = 0; k < 4; k++) { const y = 23.4 + k * 1.2; g.beginPath(); g.moveTo(15 - k, y); g.quadraticCurveTo(10 - k * 0.6, y + 0.6, 6.4 - k * 0.4, y + 2.6 + k * 0.3); g.quadraticCurveTo(11 - k, y + 2, 15 - k, y + 1.4); g.closePath(); fs(lg(6, 0, 15, 0, ['#16161c', '#3a3a46']), OL, 0.3); }
  for (let k = 0; k < 3; k++) ln(24 - k * 3, 21.6 + k * 0.4, 15 - k * 2, 25.4 + k * 0.5, 'rgba(120,110,95,0.45)', 0.35);
  // boyun
  g.beginPath(); g.moveTo(25, 21.4); g.quadraticCurveTo(25, 12, 22.6, 8.6); g.lineTo(25.6, 7.4); g.quadraticCurveTo(28.6, 13, 29, 22); g.closePath(); fs(lg(22, 0, 29, 0, ['#ffffff', '#ddd9cc']), OL, 0.5);
  // baş, kızıl alın, gaga
  ell(25.4, 6.4, 3.4, 2.9); fs(rg(24.6, 5.4, 0.3, 3.6, ['#ffffff', '#ece9e0', '#c4c0b4']), OL, 0.5);
  g.beginPath(); g.moveTo(23, 4.6); g.quadraticCurveTo(25.6, 2.4, 28.4, 4.8); g.quadraticCurveTo(28.4, 7.2, 26.6, 7.6); g.quadraticCurveTo(24.6, 7.4, 23, 4.6); g.closePath(); fs(rg(26, 4.8, 0.2, 3, ['#ff7a5a', '#d13b2b']), OL, 0.35);
  poly([28.2, 5.6, 36.6, 7.2, 28.2, 7.6]); fs(lg(0, 5.6, 0, 7.6, ['#ffd27a', '#e0a83a', '#a8742a']), OL, 0.4);
  circ(26.6, 5.8, 0.8); fs('#f6d37a', OL, 0.25); circ(26.7, 5.9, 0.38); g.fillStyle = '#0d0805'; g.fill();
  for (const [x, y] of [[6, 10], [36, 16], [33, 32]]) parilti(x, y, 1.1, '#fffbe8', 0.85);
};
// Bataklık Cini (36×36): yosunlu balçık, kızıl gözler, sarkan kollar, kabarcıklar
const batakcin = () => {
  glow(18, 20, 18, '120,200,80', 0.25);
  ell(18, 34.6, 15, 2); fs(rg(18, 34.6, 1, 15, ['#5a7a3a', '#2f4420']), null);
  // dokunaç kollar
  for (const [x0, x1, y1] of [[8, 2.6, 34], [12, 8, 35.4], [24, 28, 35.4], [28, 33.4, 34]]) { g.beginPath(); g.moveTo(x0 - 1.6, 24); g.quadraticCurveTo(x0 + (x1 - x0) * 0.2, 30, x1, y1); g.quadraticCurveTo(x0 + (x1 - x0) * 0.4 + 1.6, 30, x0 + 1.6, 24); g.closePath(); fs(lg(0, 24, 0, 35, ['#5a8f3a', '#2f5420']), OL, 0.45); }
  // balçık gövde
  g.beginPath(); g.moveTo(5, 26); g.quadraticCurveTo(2.6, 12, 10, 5.6); g.quadraticCurveTo(18, 0.4, 26, 5.6); g.quadraticCurveTo(33.4, 12, 31, 26);
  for (let i = 0; i < 6; i++) { const x = 31 - (i + 1) * 26 / 6; g.quadraticCurveTo(x + 26 / 12, 29.6 - (i % 2) * 2.2, x, 26.6 + (i % 2)); }
  g.closePath(); fs(rg(14, 9, 1, 22, ['#a8d478', '#5a8f3a', '#2a4a1c'], 18, 16), OL, 0.55);
  // yosun lekeleri, damlalar
  const r = tohum(77); for (let k = 0; k < 9; k++) { const x = 8 + r() * 20, y = 8 + r() * 14; ell(x, y, 1 + r() * 1.4, 0.6 + r() * 0.6, r()); g.fillStyle = r() < 0.5 ? 'rgba(40,70,24,0.45)' : 'rgba(200,240,150,0.35)'; g.fill(); }
  ell(12, 8, 3, 1.4, -0.5); g.fillStyle = 'rgba(255,255,255,0.35)'; g.fill();
  // gözler, ağız
  for (const s of [-1, 1]) { ell(18 + s * 4, 13, 2.2, 1.9); fs('#1a1a10', OL, 0.35); circ(18 + s * 4, 13.2, 1.1); g.fillStyle = '#ff4a2a'; g.fill(); glow(18 + s * 4, 13.2, 3.6, '255,80,40', 0.5); circ(18 + s * 4 - 0.4, 12.7, 0.3); g.fillStyle = '#fff'; g.fill(); ln(18 + s * 6.4, 10.2, 18 + s * 2, 11.4, '#1e3a14', 0.8); }
  g.beginPath(); g.moveTo(13.4, 18); g.quadraticCurveTo(18, 21.4, 22.6, 18); g.quadraticCurveTo(18, 19.4, 13.4, 18); g.closePath(); fs('#1a1208', OL, 0.4);
  for (const x of [15.4, 20.6]) { poly([x - 0.6, 18.6, x, 20, x + 0.6, 18.6]); g.fillStyle = '#e8e4c8'; g.fill(); }
  for (const [x, y, rr] of [[6, 4, 1.2], [30, 2.6, 0.9], [33, 14, 1.1], [3, 16, 0.8]]) { circ(x, y, rr); fs(rg(x - rr * 0.3, y - rr * 0.3, 0, rr, ['rgba(255,255,255,0.9)', 'rgba(160,220,120,0.3)']), 'rgba(40,70,24,0.6)', 0.3); }
};
// Kalın gövdeli yılan/ejder için boru (Catmull-Rom üzerinde daireler)
function boruNokta(P, t) {
  const n = P.length - 1, k = Math.min(n - 1, Math.floor(t * n)), f = t * n - k;
  const p0 = P[Math.max(0, k - 1)], p1 = P[k], p2 = P[k + 1], p3 = P[Math.min(n, k + 2)];
  const c = (a, b, cc, d) => 0.5 * (2 * b + (-a + cc) * f + (2 * a - 5 * b + 4 * cc - d) * f * f + (-a + 3 * b - 3 * cc + d) * f * f * f);
  return [c(p0[0], p1[0], p2[0], p3[0]), c(p0[1], p1[1], p2[1], p3[1])];
}
function boru(P, r0, r1, renk, karin, pul, adim = 140) {
  const R = (t) => r0 + (r1 - r0) * t;
  for (let i = 0; i <= adim; i++) { const t = i / adim, [x, y] = boruNokta(P, t); circ(x, y, R(t) + 0.55); g.fillStyle = OL; g.fill(); }
  for (let i = 0; i <= adim; i++) { const t = i / adim, [x, y] = boruNokta(P, t), r = R(t); circ(x, y, r); g.fillStyle = rg(x - r * 0.4, y - r * 0.5, r * 0.1, r * 1.1, renk); g.fill(); }
  for (let i = 0; i <= adim; i++) { const t = i / adim, [x, y] = boruNokta(P, t), r = R(t); circ(x, y + r * 0.45, r * 0.42); g.fillStyle = karin; g.fill(); }
  for (let i = 6; i < adim; i += 7) { const t = i / adim, [x, y] = boruNokta(P, t), r = R(t); g.beginPath(); g.arc(x, y - r * 0.15, r * 0.55, 3.6, 5.8); g.strokeStyle = pul; g.lineWidth = 0.4; g.stroke(); }
}
function sirtYuzgec(P, r0, r1, renk, t0 = 0.1, t1 = 0.9, n = 9) {
  for (let i = 0; i < n; i++) { const t = t0 + (t1 - t0) * i / (n - 1), [x, y] = boruNokta(P, t), [x2, y2] = boruNokta(P, Math.min(1, t + 0.01)); const r = r0 + (r1 - r0) * t; const a = Math.atan2(y2 - y, x2 - x) - Math.PI / 2; const nx = Math.cos(a), ny = Math.sin(a); const bx = x + nx * r * 0.8, by = y + ny * r * 0.8; poly([bx - Math.cos(a + 1.57) * r * 0.5, by - Math.sin(a + 1.57) * r * 0.5, bx + nx * r * 0.9, by + ny * r * 0.9, bx + Math.cos(a + 1.57) * r * 0.5, by + Math.sin(a + 1.57) * r * 0.5]); fs(lg(bx, by, bx + nx * r, by + ny * r, [renk, shade(renk, 0.4)]), OL, 0.35); }
}
// Ejder başı (sağa bakar), (x,y) başın ortası
function ejderBasi(x, y, s, deri, boynuz, goz) {
  g.save(); g.translate(x, y); g.scale(s, s);
  for (const [bx, a] of [[-2.6, -0.4], [0.2, -0.15]]) { g.save(); g.translate(bx, -3.6); g.rotate(a); g.beginPath(); g.moveTo(-1, 0.6); g.quadraticCurveTo(-3.4, -3.6, -5.4, -5.6); g.quadraticCurveTo(-2, -3.6, 1, 0.2); g.closePath(); fs(lg(-5, -5, 1, 0, ['#fff2c0', boynuz, shade(boynuz, -0.35)]), OL, 0.4); g.restore(); }
  g.beginPath(); g.moveTo(-5, 1.6); g.quadraticCurveTo(-5, -4.4, 0.6, -4.2); g.quadraticCurveTo(4, -4, 7.6, -1.6); g.quadraticCurveTo(9.4, 0.4, 8.6, 2); g.quadraticCurveTo(4, 3.6, 0, 4.4); g.quadraticCurveTo(-4, 4.4, -5, 1.6); g.closePath();
  fs(rg(-1, -2.6, 0.3, 9, deri), OL, 0.55);
  g.beginPath(); g.moveTo(1, 2.6); g.quadraticCurveTo(5, 2, 8.4, 1.6); g.strokeStyle = OL; g.lineWidth = 0.5; g.stroke();
  for (const x0 of [3.6, 6]) { poly([x0, 2.2, x0 + 0.6, 3.6, x0 + 1.1, 2]); g.fillStyle = '#fffbe8'; g.fill(); }
  circ(7.4, -0.8, 0.35); g.fillStyle = OL; g.fill();
  ell(1.4, -1.4, 1.5, 1.2); fs('#fff2c0', OL, 0.3); circ(1.7, -1.3, 0.75); g.fillStyle = goz; g.fill(); ell(1.8, -1.3, 0.22, 0.6); g.fillStyle = '#120804'; g.fill(); circ(1.2, -1.8, 0.25); g.fillStyle = '#fff'; g.fill();
  ln(-0.6, -2.8, 3, -2.4, OL, 0.7);
  g.beginPath(); g.moveTo(7.6, 0.2); g.quadraticCurveTo(10.6, 0.6, 12, -1.6); g.moveTo(7.2, 1.6); g.quadraticCurveTo(10.4, 3.4, 11.6, 5.4); g.strokeStyle = shade(boynuz, -0.1); g.lineWidth = 0.45; g.stroke();
  g.restore();
}
// Evren (57×48): mavi dev yılan-ejder, altın boynuz, kızıl göz
const evren = () => {
  golge(28, 47, 20, 0.3);
  glow(30, 26, 26, '110,170,230', 0.3);
  const P = [[2, 22], [6, 27], [10, 36], [18, 42.6], [30, 43.4], [40, 38], [40, 28], [35, 22], [38, 14], [44, 11]];
  const D = ['#bfe6fa', '#3f7fb5', '#1e3a66'];
  sirtYuzgec(P, 1.2, 6.2, '#7fb8e0', 0.2, 0.9, 11);
  boru(P, 1.2, 6.2, D, 'rgba(230,240,200,0.75)', 'rgba(20,40,80,0.5)');
  ejderBasi(46, 11.4, 1.15, ['#d8f0ff', '#5a9ad0', '#1e3a66'], '#e0b048', '#e03020');
  glow(47.6, 9.8, 3.6, '255,60,30', 0.4);
  for (const [x, y] of [[8, 8], [24, 4], [52, 24], [4, 42]]) parilti(x, y, 1.2, '#dff2ff', 0.85);
};
// Kum Ejderi (54×39): kum rengi kanatsız ejder, dört kısa bacak, kum savrulur
const kumejderi = () => {
  golge(25, 38.4, 20, 0.3);
  glow(26, 24, 22, '255,210,120', 0.22);
  const P = [[2, 12], [5, 20], [12, 27], [22, 28.6], [30, 26], [36, 19], [40, 12], [44, 9]];
  const D = ['#f6e0a8', '#d9b36a', '#8a6232'];
  for (const [x, o] of [[13, -1], [27, 1]]) { cap(x, 28, x + o * 1.6, 36.6, 2.2); fs(lg(0, 28, 0, 37, [shade('#b8893e', 0.1), '#7a5a2a']), OL, 0.45); }
  sirtYuzgec(P, 1.2, 5, '#a8742a', 0.15, 0.85, 9);
  boru(P, 1.2, 5.2, D, 'rgba(255,245,215,0.7)', 'rgba(90,60,20,0.5)');
  for (const [x, o] of [[17, -1], [31, 1]]) { cap(x, 29, x + o * 1.6, 36.8, 2.4); fs(lg(x - 2, 0, x + 2, 0, D), OL, 0.45); for (const t of [-1, 0, 1]) { poly([x + o * 1.6 + t * 1.3 - 0.5, 37.4, x + o * 1.6 + t * 1.6, 38.6, x + o * 1.6 + t * 1.3 + 0.5, 37.4]); fs('#f6f0d8', OL, 0.25); } }
  ejderBasi(46.6, 8.8, 1.05, ['#fff2c8', '#d9b36a', '#7a5a2a'], '#c94a35', '#e03020');
  const r = tohum(19); for (let k = 0; k < 14; k++) { const x = r() * 54, y = 30 + r() * 8; circ(x, y, 0.3 + r() * 0.5); g.fillStyle = `rgba(230,200,130,${0.4 + r() * 0.4})`; g.fill(); }
};
/* Albastı (36×39) — Tulpar'daki çizim (yosun rengi saç, solgun yüz, kızıl gözler) */
const albasti = () => {
  golge(18, 38.4, 10);
  glow(18, 22, 16, '255,70,40', 0.15);
  sigdir(36, 39, [-8.8, -14.4, 8, 0.4], () => {
    for (const s of [-1, 1]) { rrect(s * 3 - 1.6, -3, 3.2, 3, 1.2); fs('#5a3a22'); }
    g.beginPath(); g.moveTo(-7, -1.5); g.quadraticCurveTo(-8.5, -11, -1, -13.5); g.quadraticCurveTo(7, -14, 7.4, -6); g.quadraticCurveTo(7.6, -1.5, 5, -1); g.quadraticCurveTo(0, 0.5, -7, -1.5); g.closePath(); fs(lg(-6, -14, 6, 0, ['#8aac6a', '#4a5e3e', '#2c3a26']));
    for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(-6 + k * 2.2, -10 + Math.abs(k - 2.5) * 0.6); g.quadraticCurveTo(-6.5 + k * 2.2 + Math.sin(k) * 0.6, -5, -6.8 + k * 2.2, -1.6); g.strokeStyle = 'rgba(30,45,25,0.5)'; g.lineWidth = 0.4 / OLK * 2; g.stroke(); }
    ell(1.6, -7.2, 4.3, 3.9); fs(rg(0.6, -8.4, 0.4, 5, ['#fff6dc', '#e6dcb4', '#b8ac84'], 1.6, -7.2));
    for (const ex of [0, 3.4]) { ell(ex, -7.8, 1.1, 0.95); fs('#1a0606', null); circ(ex + 0.2, -7.8, 0.6); g.fillStyle = '#ff3a22'; g.fill(); } glow(1.7, -7.8, 4, '255,60,30', 0.35);
    g.beginPath(); g.moveTo(-0.4, -5.4); g.quadraticCurveTo(1.6, -4, 3.8, -5.4); g.strokeStyle = '#3a1a10'; g.lineWidth = 0.45 / OLK * 2; g.stroke(); poly([0.6, -5, 1.1, -3.9, 1.5, -4.9]); g.fillStyle = '#fff'; g.fill();
    ln(-0.6, -9.6, 1, -9.2, '#2c3a26', 0.55 * 2); ln(2.6, -9.2, 4.2, -9.6, '#2c3a26', 0.55 * 2);
  }, 0.6);
};
// Mağara Yarasası (42×21)
const yarasa = () => {
  glow(21, 9, 12, '255,60,40', 0.15);
  for (const s of [-1, 1]) {
    g.beginPath(); g.moveTo(21 + s * 2.4, 6); g.quadraticCurveTo(21 + s * 10, 0.6, 21 + s * 20.4, 1.2);
    const U = [[19.6, 8], [15, 9.4], [10.6, 12], [5.4, 10.6]];
    for (let i = 0; i < U.length; i++) { const p0 = i ? U[i - 1] : [20.4, 1.2], p1 = U[i]; g.quadraticCurveTo(21 + s * (p0[0] + p1[0]) / 2 - s * 0.6, (p0[1] + p1[1]) / 2 - 2.2, 21 + s * p1[0], p1[1]); }
    g.quadraticCurveTo(21 + s * 3, 11, 21 + s * 2, 10); g.closePath();
    fs(lg(21, 0, 21 + s * 20, 10, ['#5a4a7a', '#3a2f52', '#1b1726']), OL, 0.5);
    for (const [x, y] of [[19.6, 8], [15, 9.4], [10.6, 12]]) ln(21 + s * 4, 4.6, 21 + s * x, y, 'rgba(20,14,30,0.6)', 0.5);
    ln(21 + s * 2.4, 6, 21 + s * 20.4, 1.2, 'rgba(160,140,200,0.4)', 0.35);
  }
  ell(21, 8.6, 3.6, 4.6); fs(rg(20, 7, 0.3, 5, ['#6a5a8a', '#3a2f52', '#1b1726']), OL, 0.5);
  for (const s of [-1, 1]) { poly([21 + s * 1.2, 5, 21 + s * 3.2, 0.6, 21 + s * 3.2, 5.4]); fs('#3a2f52', OL, 0.4); poly([21 + s * 1.9, 4.6, 21 + s * 2.9, 2, 21 + s * 2.8, 4.8]); g.fillStyle = '#c87a9a'; g.fill(); }
  for (const s of [-1, 1]) { circ(21 + s * 1.4, 7.2, 0.8); g.fillStyle = '#ff3a22'; g.fill(); glow(21 + s * 1.4, 7.2, 2.4, '255,60,30', 0.5); }
  for (const s of [-1, 1]) { poly([21 + s * 0.4, 9.6, 21 + s * 0.8, 11, 21 + s * 1.2, 9.6]); g.fillStyle = '#fff'; g.fill(); }
  for (const s of [-1, 1]) ln(21 + s * 1.2, 13, 21 + s * 1.6, 15.4, OL, 0.6);
};
// Metal gövdeli yaratıklar için perçin
function percin(x, y, r = 0.55) { circ(x, y, r); fs(rg(x - r * 0.3, y - r * 0.3, 0, r, ['#ffffff', '#a8aeb8', '#4a4f56']), OL, 0.25); }
const DEMIR = ['#c8ced8', '#7a808a', '#3a3e46'];
// Demir Cini (36×39): körük gözlü demir cin, göğsünde kor
const demircin = () => {
  golge(18, 38.6, 11);
  glow(18, 22, 16, '255,150,60', 0.3);
  for (const s of [-1, 1]) { rrect(18 + s * 4.6 - 2.6, 31, 5.2, 7, 1.2); fs(lg(0, 31, 0, 38, DEMIR), OL, 0.45); rrect(18 + s * 4.6 - 3.2, 36.2, 6.4, 2.4, 1); fs(lg(0, 36, 0, 38.6, ['#9aa0a8', '#33373c']), OL, 0.4); }
  for (const s of [-1, 1]) { g.save(); g.translate(18 + s * 10, 20); g.rotate(s * 0.25); rrect(-2.2, 0, 4.4, 10, 1.8); fs(lg(-2.2, 0, 2.2, 0, DEMIR), OL, 0.45); circ(0, 11.4, 2.6); fs(rg(-0.8, 10.6, 0.3, 3, DEMIR), OL, 0.45); percin(0, 2, 0.5); g.restore(); }
  rrect(8, 17.6, 20, 14.6, 3.6); fs(lg(8, 0, 28, 0, DEMIR), OL, 0.55);
  for (const [x, y] of [[10, 19.6], [26, 19.6], [10, 30.2], [26, 30.2]]) percin(x, y);
  // kor ızgarası
  rrect(13, 21, 10, 8, 2); fs(rg(18, 25, 0.5, 7, ['#fff2b0', '#ff9a3a', '#c8401a']), OL, 0.45); glow(18, 25, 9, '255,150,60', 0.7);
  for (const x of [15.4, 18, 20.6]) ln(x, 21.4, x, 28.6, '#3a3e46', 0.8);
  // baş: kova miğfer, göz yarığı
  rrect(11.4, 3.4, 13.2, 13, 3.4); fs(lg(11, 0, 25, 0, DEMIR), OL, 0.55);
  poly([18, 0.4, 19.4, 3.6, 16.6, 3.6]); fs('#9aa0a8', OL, 0.35);
  rrect(13, 8, 10, 3.2, 1.4); fs('#1a1410', OL, 0.4);
  for (const s of [-1, 1]) { ell(18 + s * 2.6, 9.6, 1.4, 1); g.fillStyle = '#ffb04a'; g.fill(); glow(18 + s * 2.6, 9.6, 3.6, '255,160,60', 0.8); }
  for (let x = 14; x < 23; x += 2) ln(x, 13.2, x, 15, '#4a4f56', 0.5);
  ln(13, 4.6, 13.4, 14, 'rgba(255,255,255,0.4)', 0.6);
  for (const [x, y] of [[4, 12], [31, 8], [6, 30], [32, 32]]) { parilti(x, y, 1.1, '#ffd27a', 0.9); }
};
// Od İyesi (36×36): kat kat alev, sevimli-sert yüz, kor kıvılcımları
const odiyesi = () => {
  glow(18, 20, 22, '255,140,50', 0.55);
  ell(18, 35, 10, 1.4); g.fillStyle = 'rgba(120,40,10,0.35)'; g.fill();
  const alev = (sx, sy, renk) => {
    g.beginPath(); g.moveTo(18, 34.6 * sy + (1 - sy) * 34.6);
    const Y = (y) => 34.6 - (34.6 - y) * sy, X = (x) => 18 + (x - 18) * sx;
    g.moveTo(X(18), Y(34.6)); g.quadraticCurveTo(X(4), Y(32), X(5.4), Y(20)); g.quadraticCurveTo(X(6), Y(13), X(10), Y(9)); g.quadraticCurveTo(X(10), Y(14), X(12.4), Y(15));
    g.quadraticCurveTo(X(12), Y(6), X(18), Y(0.6)); g.quadraticCurveTo(X(18), Y(8), X(22), Y(10)); g.quadraticCurveTo(X(24), Y(6), X(27), Y(4));
    g.quadraticCurveTo(X(26), Y(10), X(29), Y(16)); g.quadraticCurveTo(X(32.4), Y(24), X(29), Y(30)); g.quadraticCurveTo(X(25), Y(35), X(18), Y(34.6)); g.closePath();
    return renk;
  };
  alev(1, 1); fs(lg(0, 0, 0, 35, ['#f6b04a', '#e0602a', '#a8281a']), OL, 0.55);
  alev(0.72, 0.78); fs(lg(0, 6, 0, 35, ['#ffe08a', '#f6a03a']), null);
  alev(0.45, 0.52); fs(lg(0, 16, 0, 35, ['#fffbe0', '#ffd06a']), null);
  for (const s of [-1, 1]) { ell(18 + s * 3.2, 20, 1.6, 2); fs('#3a1408', null); circ(18 + s * 3.2 - 0.4, 19.4, 0.5); g.fillStyle = '#fff6d0'; g.fill(); ln(18 + s * 5.4, 16.6, 18 + s * 1.6, 17.8, '#7a2010', 0.8); }
  g.beginPath(); g.moveTo(15, 24.4); g.quadraticCurveTo(18, 27, 21, 24.4); g.quadraticCurveTo(18, 25.6, 15, 24.4); g.closePath(); fs('#3a1408', null);
  const r = tohum(23); for (let k = 0; k < 9; k++) { const x = 3 + r() * 30, y = 1 + r() * 18; circ(x, y, 0.4 + r() * 0.5); g.fillStyle = r() < 0.5 ? '#ffd06a' : '#ff8a3a'; g.fill(); glow(x, y, 1.8, '255,170,70', 0.5); }
};
// Kaya İyesi (36×36): yosunlu kaya, yarık ağız, kızıl gözler
const kayaiyesi = () => {
  golge(18, 35.4, 14, 0.35);
  const TAS = ['#b8bcc0', '#7a7f86', '#3e4248'];
  for (const s of [-1, 1]) { poly([18 + s * 4, 28, 18 + s * 8.6, 28, 18 + s * 9.4, 35.2, 18 + s * 3.4, 35.2]); fs(lg(0, 28, 0, 35, TAS), OL, 0.45); }
  for (const s of [-1, 1]) { poly([18 + s * 11, 15, 18 + s * 16.4, 19, 18 + s * 16.8, 27, 18 + s * 12.6, 28.4, 18 + s * 10.6, 22]); fs(lg(18 + s * 11, 0, 18 + s * 17, 0, TAS), OL, 0.45); }
  poly([6, 12, 9.6, 3.6, 18, 1, 27, 3.4, 30.4, 11, 31.4, 22, 27.6, 29.6, 18, 31.4, 8.4, 29.6, 4.8, 21]); fs(rg(13, 8, 1, 24, TAS, 18, 16), OL, 0.6);
  // yüzeyler ve çatlaklar
  poly([9.6, 3.6, 18, 1, 15, 8.4, 6, 12]); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fill();
  poly([27.6, 29.6, 31.4, 22, 26, 22.6, 22, 30.8]); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fill();
  g.beginPath(); g.moveTo(24, 3); g.lineTo(22.6, 7.4); g.lineTo(24.6, 10); g.moveTo(7, 20); g.lineTo(10.4, 22.4); g.lineTo(9.6, 26); g.strokeStyle = 'rgba(30,30,34,0.6)'; g.lineWidth = 0.5; g.stroke();
  // yosun
  g.beginPath(); g.moveTo(8.4, 6.6); g.quadraticCurveTo(14, 1, 22, 2.2); g.quadraticCurveTo(26, 3, 27.4, 5.4); g.quadraticCurveTo(24, 6.4, 22, 5.4); g.quadraticCurveTo(20, 7.6, 17, 5.6); g.quadraticCurveTo(14, 8, 11.6, 6.4); g.quadraticCurveTo(10, 8.4, 8.4, 6.6); g.closePath(); fs(lg(0, 1, 0, 8, ['#9ac46a', '#4e7d3a']), OL, 0.4);
  for (const s of [-1, 1]) { poly([18 + s * 1.4, 12, 18 + s * 5.4, 11, 18 + s * 5, 14.4, 18 + s * 1.8, 14.4]); fs('#1a1410', OL, 0.35); circ(18 + s * 3.4, 12.9, 0.8); g.fillStyle = '#ff4a2a'; g.fill(); glow(18 + s * 3.4, 12.9, 3, '255,80,40', 0.6); }
  g.beginPath(); g.moveTo(12.6, 19.6); g.lineTo(15, 21.4); g.lineTo(17.2, 19.8); g.lineTo(19.4, 21.6); g.lineTo(21.4, 19.8); g.lineTo(23.4, 20.8); g.lineTo(22.6, 22.6); g.lineTo(13.4, 22.4); g.closePath(); fs('#1a1410', OL, 0.4);
  for (const [x, y] of [[3, 6], [33, 4], [2, 30]]) { poly([x - 0.9, y + 0.6, x, y - 1, x + 1, y + 0.4, x + 0.2, y + 1.2]); fs('#8a8f96', OL, 0.25); }
};
// Demir Bekçi (57×48): Ergenekon kapısının dev demir bekçisi, göğsünde kor haç
const bekci = () => {
  golge(28.5, 47.4, 20, 0.38);
  glow(28.5, 26, 26, '255,140,50', 0.25);
  // bacaklar
  for (const s of [-1, 1]) { rrect(28.5 + s * 6 - 3.6, 34, 7.2, 10.4, 1.6); fs(lg(0, 34, 0, 44, DEMIR), OL, 0.5); rrect(28.5 + s * 6.4 - 4.6, 43, 9.2, 4.2, 1.4); fs(lg(0, 43, 0, 47.2, ['#9aa0a8', '#2a2e34']), OL, 0.45); percin(28.5 + s * 6, 37); }
  // kollar
  for (const s of [-1, 1]) {
    ell(28.5 + s * 19, 19.6, 6, 5.2); fs(rg(28.5 + s * 18, 17.6, 0.5, 7, DEMIR), OL, 0.55);
    rrect(28.5 + s * 19 - 3.6, 22, 7.2, 12, 2.4); fs(lg(28.5 + s * 19 - 3.6, 0, 28.5 + s * 19 + 3.6, 0, DEMIR), OL, 0.5);
    rrect(28.5 + s * 19 - 4.6, 32.4, 9.2, 6.6, 2.6); fs(rg(28.5 + s * 18, 34, 0.5, 6, ['#9aa0a8', '#5a5f66', '#2a2e34']), OL, 0.5);
    for (let k = 0; k < 3; k++) ln(28.5 + s * 19 - 2.6 + k * 2.6, 36.6, 28.5 + s * 19 - 2.6 + k * 2.6, 38.6, '#2a2e34', 0.5);
    percin(28.5 + s * 17, 17); percin(28.5 + s * 21, 19.6);
  }
  // gövde
  poly([14, 15, 43, 15, 40.6, 34.6, 16.4, 34.6]); fs(lg(14, 0, 43, 0, DEMIR), OL, 0.6);
  poly([16, 16.4, 41, 16.4, 39.6, 22, 17.4, 22]); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill();
  for (const [x, y] of [[16.6, 17], [40.4, 17], [17.8, 33], [39.2, 33]]) percin(x, y, 0.7);
  // kor haç
  rrect(25.4, 20.6, 6.2, 12.4, 1.4); fs(rg(28.5, 26.6, 0.5, 8, ['#fff2b0', '#ff9a3a', '#b8401a']), OL, 0.45);
  rrect(22, 24, 13, 5.4, 1.4); fs(rg(28.5, 26.6, 0.5, 8, ['#fff2b0', '#ff9a3a', '#b8401a']), OL, 0.45);
  glow(28.5, 26.6, 12, '255,150,60', 0.75);
  // baş (miğfer, siper)
  rrect(19.6, 2.4, 17.8, 13.6, 4); fs(lg(19.6, 0, 37.4, 0, DEMIR), OL, 0.6);
  poly([28.5, -0.2, 30.4, 2.6, 26.6, 2.6]); fs('#9aa0a8', OL, 0.35);
  rrect(21.4, 6.6, 14.2, 4, 1.6); fs('#1a1410', OL, 0.45);
  rrect(22.4, 7.4, 12.2, 2.4, 1.2); fs(lg(0, 7.4, 0, 9.8, ['#fff2b0', '#ff9a3a']), null); glow(28.5, 8.6, 9, '255,160,60', 0.8);
  ln(28.5, 10.6, 28.5, 15.4, '#3a3e46', 0.8);
  for (const x of [23.6, 33.4]) percin(x, 13.4, 0.6);
  ln(21, 4, 21.4, 14, 'rgba(255,255,255,0.4)', 0.7);
  for (const [x, y] of [[6, 8], [51, 6], [4, 40], [53, 40], [12, 2]]) parilti(x, y, 1.2, '#ffd27a', 0.85);
};
Object.assign(DUSMAN_A, { suiyesi, akturna, batakcin, evren, kumejderi, albasti, yarasa, demircin, odiyesi, kayaiyesi, bekci });

// Mantıksal kutular (eski piksel haritasının sütun×3, satır×3 ölçüsü)
export const BOY = {
  oncu: [36, 48], okcu: [36, 48], muhafiz: [36, 48], kayikci: [36, 48], akinci: [36, 48], bahadir: [48, 45], saruca: [48, 45], karacor: [48, 48],
  alkarisi: [36, 42], karakus: [42, 30], bozdogan: [42, 30], iye: [36, 42], tepegoz: [57, 54], kariyesi: [36, 39], tulpar: [57, 39], sahmeran: [36, 45],
  yelbegen: [51, 39], golge: [36, 36], suiyesi: [36, 42], akturna: [42, 45], batakcin: [36, 36], evren: [57, 48], albasti: [36, 39], kumejderi: [54, 39],
  yarasa: [42, 21], demircin: [36, 39], odiyesi: [36, 36], kayaiyesi: [36, 36], bekci: [57, 48],
};
export const DUSMAN = Object.fromEntries(Object.keys(DUSMAN_A).map((a) => [a, (ctx) => ciz(ctx, a, DUSMAN_A)]));

// Kuş kalıbı dışarıya (Tamga Yolu 2D: aynı gövdeden güvercin, sülün, kuzgun, bürküt… paletleri)
export function kusHD(ctx, p) { g = ctx; OLK = 1; try { kus(p); } finally { g = null; } }
export const KUS_P = {
  karakus: { ana: '#3a3a46', acik: '#5c5c6c', koyu: '#16161c', gogus: '#4a4a58', bas: '#2b2b33', goz: '#f6c04a', ayak: '#e0a83a', hale: '200,160,80' },
  bozdogan: { ana: '#8a5a2e', acik: '#b88a52', koyu: '#4a2e18', gogus: '#e8d4b0', bas: '#7a5230', goz: '#f6c04a', ayak: '#e0b048', hale: '240,200,120', benek: 'rgba(60,34,14,0.55)', yanak: '#3a2414', kuyrukBant: '#3a2414' },
};
