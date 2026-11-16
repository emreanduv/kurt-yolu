// Kurt Yolu — yiğitler, binekler, eşyalar ve savaş efektleri (Çizim planı A6, Mr. Anduv! görsel kalite tabanı).
// At ve Buğra, Tamga Yolu 2D'deki çizimin aynısı (evren kuralı: ortak hayvan her oyunda aynı); yiğitler ortak insan kalıbı.
// Kutular eski piksel kalıplarının ölçüsünde (anahtar ve mantıksal ölçü aynı; oyun mantığı, çarpışma değişmez).
import { OL, ton, daire, elips, kutu, kapsul, cokgen, egri, boya, dog, dai, cizgi, goz, yerGolgesi } from './kalem.js';
import * as K from './kadro.js';

const govdeBoya = (g, x0, x1, c) => dog(g, x0, 0, x1, 0, [ton(c, 0.18), c, ton(c, -0.25)]);
const rgb = (h) => `${parseInt(h.slice(1, 3), 16)},${parseInt(h.slice(3, 5), 16)},${parseInt(h.slice(5, 7), 16)}`;
// Hale: aynı rengin saydamına söner (GELISIM G42: rgba(0,0,0,0)'a sönen degrade gri hale yapar)
const hale = (g, x, y, r, renk, a = 0.55) => { daire(g, x, y, r); g.fillStyle = dai(g, x, y, 0, r, [`rgba(${rgb(renk)},${a})`, `rgba(${rgb(renk)},${a * 0.35})`, `rgba(${rgb(renk)},0)`]); g.fill(); };
function kurkCiz(g, x0, y0, x1, y1, renk, adim = 2.2, boy = 1.6, egim = 0.5, tohum = 7) {
  let s = tohum; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  g.strokeStyle = renk; g.lineWidth = 0.35; g.lineCap = 'round';
  for (let y = y0; y < y1; y += adim * 0.8) for (let x = x0 + (Math.round(y) % 2) * adim * 0.5; x < x1; x += adim) {
    const jx = x + (r() - 0.5) * adim * 0.6, jy = y + (r() - 0.5) * adim * 0.5;
    g.beginPath(); g.moveTo(jx, jy); g.quadraticCurveTo(jx + egim * boy * 0.4, jy + boy * 0.5, jx + egim * boy, jy + boy); g.stroke();
  }
}
// Dört kollu parıltı (ışık noktası)
function yildiz(g, x, y, r, renk = '#fffbe8', a = 0.95) {
  g.beginPath();
  for (let i = 0; i < 8; i++) { const ac = (i / 8) * Math.PI * 2 - Math.PI / 2, rr = i % 2 ? r * 0.22 : r; g.lineTo(x + Math.cos(ac) * rr, y + Math.sin(ac) * rr); }
  g.closePath(); g.globalAlpha = a; g.fillStyle = renk; g.fill(); g.globalAlpha = 1;
}

/* ---------------- At — kutu 42×33, sağa bakar (Tamga Yolu 2D yoldas2d.js ile aynı) ---------------- */
export function at(g, govde = '#a0703a', yele = null, nal = '#2a1c12') {
  yele = yele || ton(govde, -0.5);
  const koyu = ton(govde, -0.22);
  yerGolgesi(g, 20, 31.6, 15, 1.6, 0.3);
  // kuyruk
  g.beginPath(); g.moveTo(8.2, 13.2); g.bezierCurveTo(2.4, 14, 1.2, 21, 2.6, 27.6);
  g.quadraticCurveTo(4.6, 24.6, 5.4, 22.6); g.quadraticCurveTo(6, 25.6, 7.6, 27); g.bezierCurveTo(6.8, 21, 8, 17.4, 10.4, 15.6); g.closePath();
  boya(g, dog(g, 0, 13, 0, 28, [ton(yele, 0.25), yele, ton(yele, -0.3)]));
  cizgi(g, 6.6, 15.4, 4, 24.6, ton(yele, 0.35), 0.4);
  // uzaktaki bacaklar (koyu)
  const bacak = (x, renk, ileri = 0) => {
    // üst bacak kalın ve kaslı, incik ince, bilekte eklem
    g.beginPath(); g.moveTo(x - 2.6, 18.4); g.quadraticCurveTo(x - 2.4, 23.4, x + ileri - 1.3, 25.8); g.lineTo(x + ileri + 1.3, 25.8); g.quadraticCurveTo(x + 2.4, 22.4, x + 2.6, 18.4); g.closePath();
    boya(g, dog(g, x - 2.6, 0, x + 2.6, 0, [ton(renk, 0.14), renk, ton(renk, -0.25)]));
    kapsul(g, x + ileri, 25.6, x + ileri, 29.4, 1.1); boya(g, dog(g, x - 1.2, 0, x + 1.2, 0, [ton(renk, 0.1), renk, ton(renk, -0.3)]));
    daire(g, x + ileri, 26, 1.25); boya(g, renk, null);
    kutu(g, x + ileri - 1.7, 29.2, 3.6, 2.2, 0.6); boya(g, dog(g, 0, 29.2, 0, 31.4, [ton(nal, 0.3), nal]), OL, 0.4);
  };
  bacak(14.4, ton(koyu, -0.12), -0.8); bacak(30.6, ton(koyu, -0.12), 0.8);
  // gövde
  elips(g, 19.4, 16.6, 12.6, 6.6); boya(g, dog(g, 0, 10, 0, 23.4, [ton(govde, 0.22), govde, ton(govde, -0.28)]));
  elips(g, 17, 13.6, 7, 1.8); g.fillStyle = 'rgba(255,240,215,0.28)'; g.fill();
  // boyun ve göğüs
  g.beginPath(); g.moveTo(26.2, 12.4); g.quadraticCurveTo(29.6, 6.6, 33.2, 3.4); g.lineTo(37.4, 6.2);
  g.quadraticCurveTo(34.4, 11.4, 33, 18.6); g.quadraticCurveTo(29.4, 21.2, 26.4, 19.6); g.closePath();
  boya(g, dog(g, 26, 0, 37, 0, [ton(govde, 0.15), govde, ton(govde, -0.2)]));
  // baş: alın, uzun burun, yumuşak ağız
  g.beginPath(); g.moveTo(32.4, 3.6); g.quadraticCurveTo(35.6, 0.6, 38, 3.4); g.lineTo(41.2, 9.4);
  g.quadraticCurveTo(41.6, 11.8, 39.4, 12); g.quadraticCurveTo(36.6, 11.8, 35.4, 9.6); g.quadraticCurveTo(33.4, 8.6, 32.4, 3.6); g.closePath();
  boya(g, dai(g, 35.6, 4.2, 0.5, 8, [ton(govde, 0.2), govde, ton(govde, -0.22)]));
  // alında akıtma (beyaz şerit)
  g.beginPath(); g.moveTo(36.4, 2.6); g.quadraticCurveTo(38.6, 6.4, 40.4, 9.8); g.lineTo(39.4, 10.2); g.quadraticCurveTo(37.4, 6.6, 35.8, 3.2); g.closePath(); boya(g, 'rgba(250,246,236,0.92)', null);
  elips(g, 40, 10.4, 0.55, 0.42); g.fillStyle = ton(govde, -0.6); g.fill();   // burun deliği
  cizgi(g, 37.8, 11.6, 40.4, 11.4, ton(govde, -0.5), 0.4);                   // ağız
  // kulaklar
  for (const [x, a] of [[33.6, -0.25], [35.2, 0.1]]) { g.save(); g.translate(x, 2.4); g.rotate(a); cokgen(g, [-1.1, 0.8, 0, -3.4, 1.2, 0.8]); boya(g, a < 0 ? koyu : govde, OL, 0.45); g.restore(); }
  goz(g, 36, 5, 0.95, '#2a1408', 1);
  // yele (boyun boyunca, tırtıklı)
  g.beginPath(); g.moveTo(33.2, 2.2);
  const yeleN = [[31.8, 4.4], [30.8, 5.2], [29.8, 7], [28.8, 7.6], [27.8, 9.6], [26.8, 10.2], [25.8, 12.4]];
  for (const [x, y] of yeleN) g.lineTo(x, y);
  g.quadraticCurveTo(27.6, 11.8, 28.6, 10.4); g.quadraticCurveTo(30.6, 7.8, 32.6, 5.6); g.quadraticCurveTo(34.4, 3.8, 33.2, 2.2); g.closePath();
  boya(g, dog(g, 26, 2, 34, 12, [ton(yele, 0.3), yele]), OL, 0.4);
  cokgen(g, [33.6, 2, 35.4, 1.8, 35, 3.8]); boya(g, yele, null);   // perçem
  // yakındaki bacaklar; kalça ve omuz kası
  bacak(10.2, govde, 0.8); bacak(26.6, govde, -0.6);
  elips(g, 11.2, 16.8, 5, 4.6); boya(g, dai(g, 10, 15, 0.5, 5.4, [ton(govde, 0.2), govde]), null);
  g.beginPath(); g.arc(11.2, 16.8, 5, 0.3, 2.4); g.strokeStyle = ton(govde, -0.35); g.lineWidth = 0.4; g.stroke();
  elips(g, 27.4, 16.4, 3.4, 4.4, -0.2); boya(g, dai(g, 26.6, 15, 0.4, 4.6, [ton(govde, 0.18), govde]), null);
  // yakın bacaklarda ak sekiler (bilek)
  for (const x of [11, 26]) { kutu(g, x - 1.3, 27.8, 2.6, 1.4, 0.5); boya(g, 'rgba(250,246,236,0.9)', null); }
}

/* ---------------- Buğra (iki hörgüçlü kervan devesi) — kutu 45×30, sağa bakar (Tamga Yolu 2D kizilkaya2d.js ile aynı) ---------------- */
export function bugra(g, P = { ana: '#c09060', acik: '#dcb884', yun: '#7a5232', kilim: '#a8322a' }) {
  const { ana, acik, yun, kilim } = P, koyu = ton(ana, -0.32);
  yerGolgesi(g, 22, 29.2, 19, 1.6, 0.32);
  // uzak bacaklar (gölgede)
  for (const x of [14.4, 30.6]) { kapsul(g, x, 19, x + 0.2, 27.6, 1.5); boya(g, govdeBoya(g, x - 1.5, x + 1.5, koyu), OL, 0.45); elips(g, x + 0.4, 28.2, 2, 0.8); boya(g, ton(koyu, -0.2), OL, 0.35); }
  // kısa püsküllü kuyruk
  g.beginPath(); g.moveTo(5.6, 12.6); g.quadraticCurveTo(3.4, 15, 4.2, 19.4); g.strokeStyle = OL; g.lineWidth = 1.3; g.stroke();
  g.beginPath(); g.moveTo(5.6, 12.6); g.quadraticCurveTo(3.4, 15, 4.2, 19.4); g.strokeStyle = ana; g.lineWidth = 0.8; g.stroke();
  elips(g, 4.2, 20, 1, 1.6); boya(g, yun, OL, 0.35);
  // gövde (iki hörgüç)
  const govde = [5, 21, 4.6, 12, 6.6, 6, 8.6, 0.8, 13.6, 0.8, 15.6, 7.8, 18.2, 7.6, 20.2, 0.6, 25.4, 0.8, 27.6, 8, 31.4, 10.4, 33.6, 18, 27, 22.6, 15, 22.6];
  egri(g, govde); boya(g, dai(g, 16, 8, 1, 22, [ton(acik, 0.2), acik, ana, koyu]));
  g.save(); egri(g, govde); g.clip();
  // hörgüç tepelerinde koyu kışlık yün
  for (const [x, y] of [[11.2, 3.4], [22.8, 3.2]]) { elips(g, x, y, 4.6, 3.8); g.fillStyle = dog(g, 0, y - 4, 0, y + 4, [ton(yun, 0.15), yun, `rgba(${parseInt(yun.slice(1, 3), 16)},${parseInt(yun.slice(3, 5), 16)},${parseInt(yun.slice(5, 7), 16)},0)`]); g.fill(); }
  kurkCiz(g, 7, 0, 28, 8, 'rgba(50,28,12,0.45)', 1.6, 1.4, 0.3, 5);
  elips(g, 19, 22, 16, 3.4); g.fillStyle = 'rgba(30,14,4,0.25)'; g.fill();            // karın gölgesi
  elips(g, 17, 9.4, 9, 1.6); g.fillStyle = 'rgba(255,240,210,0.3)'; g.fill();          // sırt ışığı
  g.restore();
  // hörgüçler arasında dürülü kilim (kervan yükü)
  kapsul(g, 14.6, 9.6, 19, 9.4, 2.4); boya(g, dog(g, 0, 7, 0, 12, [ton(kilim, 0.2), kilim, ton(kilim, -0.3)]), OL, 0.45);
  for (const x of [15.4, 17, 18.6]) cizgi(g, x, 7.4, x, 11.8, '#f2c060', 0.45);
  g.beginPath(); g.moveTo(14.2, 12); g.lineTo(13.8, 18); g.moveTo(19.2, 12); g.lineTo(19.8, 18); g.strokeStyle = '#5a3a1c'; g.lineWidth = 0.5; g.stroke();   // bağ ipi
  // boyun (öne ve yukarı), altında sarkan yün yele
  const boyun = [29.6, 17, 30, 10, 33, 6.4, 36.6, 3.6, 39.4, 5.2, 37.4, 8.6, 35.4, 12.6, 34, 19];
  egri(g, boyun); boya(g, dog(g, 30, 0, 38, 0, [ton(acik, 0.15), ana, koyu]));
  g.beginPath(); g.moveTo(37, 8.8);
  for (let i = 0; i <= 8; i++) { const t = i / 8, x = 37 - t * 3.6, y = 8.8 + t * 9; g.quadraticCurveTo(x + 1.6, y + 0.4, x + 0.4, y + 1.6); }
  g.lineTo(32.6, 16); g.quadraticCurveTo(34.6, 12, 35.6, 9); g.closePath();
  boya(g, dog(g, 32, 0, 38, 0, [ton(yun, 0.2), yun]), OL, 0.4);
  // yakın bacaklar: ince uzun, boğumlu diz, geniş taban
  for (const x of [10.2, 27]) {
    kapsul(g, x, 19, x - 0.2, 24, 1.9); boya(g, govdeBoya(g, x - 2, x + 2, ana), OL, 0.5);
    kapsul(g, x - 0.2, 24, x, 27.8, 1.5); boya(g, govdeBoya(g, x - 1.6, x + 1.6, ana), OL, 0.5);
    elips(g, x - 0.1, 24.2, 1.9, 1.2); boya(g, ton(ana, -0.18), OL, 0.4);   // diz nasırı
    elips(g, x + 0.4, 28.4, 2.4, 0.9); boya(g, dog(g, 0, 27.6, 0, 29.2, [ton(koyu, 0.1), ton(koyu, -0.25)]), OL, 0.4);
  }
  // baş: uzun yüz, küçük kulak, sarkık dudak
  elips(g, 37.6, 2.6, 0.9, 1.4, -0.5); boya(g, koyu, OL, 0.4);
  const bas = [35.6, 4.6, 37.2, 1.2, 41.2, 1.2, 44.6, 3.6, 45, 6.8, 42.8, 8.6, 39, 8.2, 36, 7.2];
  egri(g, bas); boya(g, dai(g, 39.6, 3, 0.4, 6, [ton(acik, 0.2), acik, ana]));
  g.beginPath(); g.moveTo(42.2, 7.2); g.quadraticCurveTo(43.6, 7.4, 44.4, 6.8); g.strokeStyle = '#6a4a30'; g.lineWidth = 0.4; g.stroke();   // ağız yarığı
  g.beginPath(); g.moveTo(43.4, 4.6); g.quadraticCurveTo(44, 4.4, 44.2, 5); g.strokeStyle = '#3a2414'; g.lineWidth = 0.45; g.stroke();   // burun yarığı
  goz(g, 39.4, 3.9, 0.95, '#3a2414', 1);
  g.beginPath(); g.moveTo(38.4, 3.4); g.quadraticCurveTo(39.4, 2.7, 40.4, 3.4); g.lineTo(40.4, 3.7); g.quadraticCurveTo(39.4, 3.2, 38.4, 3.7); g.closePath(); g.fillStyle = ton(ana, -0.1); g.fill();   // ağır göz kapağı
  for (const d of [0, 0.6, 1.2]) cizgi(g, 38.6 + d, 3.5, 38.3 + d * 1.1, 2.7, '#2a1a0e', 0.25);   // uzun kirpikler
  // kırmızı yular ve püsküller
  g.strokeStyle = ton(kilim, -0.1); g.lineWidth = 0.5;
  g.beginPath(); g.moveTo(37.4, 1.8); g.quadraticCurveTo(36.8, 5, 37.8, 7.8); g.moveTo(37.6, 6.2); g.quadraticCurveTo(40.6, 5.6, 43.8, 5.8); g.stroke();
  for (const [x, y] of [[37.9, 8.2]]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x - 0.8, y + 2.4); g.lineTo(x + 0.8, y + 2.4); g.closePath(); g.fillStyle = kilim; g.fill(); daire(g, x, y, 0.5); g.fillStyle = '#f2c060'; g.fill(); }
  // boyunda pirinç çan
  cizgi(g, 34.6, 13.4, 34.4, 15.4, '#5a3a1c', 0.4);
  g.beginPath(); g.moveTo(33.4, 18); g.quadraticCurveTo(33.4, 15.2, 34.4, 15.2); g.quadraticCurveTo(35.4, 15.2, 35.4, 18); g.closePath();
  boya(g, dog(g, 33.4, 0, 35.4, 0, ['#f6d37a', '#c8902a', '#8a5a1a']), OL, 0.4);
  daire(g, 34.4, 18.2, 0.4); g.fillStyle = '#5a3a1a'; g.fill();
  elips(g, 33.9, 16.2, 0.3, 0.7); g.fillStyle = 'rgba(255,255,230,0.8)'; g.fill();
}

/* ---------------- Deve ve Kara Buğra — kutu 45×30, sağa bakar ---------------- */
export const deve = (g) => bugra(g, { ana: '#b08050', acik: '#d4a872', yun: '#6b4423', kilim: '#2f5f8f' });
// Kara Buğra: Karaçor'un büyüsüyle kudurmuş; kara yün, kızgın göz, çevresinde mor büyü dumanı
export function karaBugra(g) {
  // arkada büyü dumanı
  for (const [x, y, r] of [[8, 6, 6], [24, 2.5, 5], [16, 15, 7]]) hale(g, x, y, r, '#6a4a9a', 0.32);
  bugra(g, { ana: '#3e3640', acik: '#5e5462', yun: '#1c181e', kilim: '#7a2020' });
  // kızgın göz ve burundan çıkan soluk
  hale(g, 39.4, 3.9, 3.4, '#ff4a30', 0.7);
  daire(g, 39.6, 4, 0.75); g.fillStyle = '#ffd040'; g.fill(); daire(g, 39.6, 4, 0.35); g.fillStyle = '#7a1008'; g.fill();
  g.beginPath(); g.moveTo(37.6, 2.6); g.lineTo(41.2, 3.6); g.strokeStyle = OL; g.lineWidth = 0.6; g.stroke();   // çatık kaş
  for (const [x, y, r] of [[45.6, 6.4, 0.9], [46.4, 5, 0.6]]) { daire(g, x - 1.4, y, r); g.fillStyle = 'rgba(230,220,240,0.45)'; g.fill(); }
  // gövdede büyü izleri (mor kıvılcımlar)
  for (const [x, y] of [[9, 4], [27.5, 3], [31, 14], [5, 12]]) yildiz(g, x, y, 1.6, '#c8a8f0', 0.9);
}

/* ---------------- Oğuz yiğitleri — kutu 36×48 (ortak insan kalıbı, kendi giysi ve eşyalarıyla) ---------------- */
const T = K.TEMUR_P;
export const YIGIT_P = {
  // Basat: arslan sütü emmiş yiğit; altın börk, arslan yelesi gibi kürk kenar, sırtında yay
  basat: { ...T, kaftan: '#3f6b2a', kenar: '#e0c070', kusak: '#c9a24a', sapkaRenk: '#c9a24a', kurkRenk: '#d8a24a', biyik: '#6b4423', salvar: '#2e2418' },
  // Deli Dumrul: kara zırhlı kaftan, kızıl kaytan, kara kürklü börk, elinde topuz
  dumrul: { ...T, yay: false, kaftan: '#34343e', kenar: '#a8322a', kusak: '#8d8d86', sapkaRenk: '#2a2024', kurkRenk: '#3a2a1c', sac: '#120c08', biyik: '#120c08', salvar: '#1e1a1c', cizme: '#2a2024' },
  // Bamsı Beyrek: on altı yıl tutsaklıktan ağarmış sakal, mavi kaftan
  beyrek: { ...T, yay: false, kaftan: '#2f5f8f', kenar: '#dfe6ef', kusak: '#b4b2a8', sapkaRenk: '#3f7fb5', kurkRenk: '#b4b2a8', sac: '#8a8880', sakal: '#c8c6be', biyik: '#c8c6be' },
  // Kan Turalı: genç, altın kaftan, kızıl börk, belinde kılıç
  turali: { ...T, yay: false, kaftan: '#c9a24a', kenar: '#7a2020', kusak: '#a8322a', sapkaRenk: '#a8322a', kurkRenk: '#5a3a1c' },
  // Salur Kazan: beylerin beyi; mor kaftan, ak kürklü börk, sorguç, kara sakal
  kazan: { ...T, yay: false, kaftan: '#5a3a80', kenar: '#f6d37a', kusak: '#f6d37a', sapkaRenk: '#7a5a98', kurkRenk: '#ece6da', sakal: '#3a2a1c', biyik: '#3a2a1c' },
};

function topuz(g) {
  // sağ elde (27.8, 32.9) tutulan, omzun üstüne kalkmış çivili topuz
  g.save(); g.translate(28, 33); g.rotate(0.32);
  kapsul(g, 0, 2.6, 0, -12, 0.95); boya(g, dog(g, -1, 0, 1, 0, ['#a8703a', '#6b4423', '#3a2414']), OL, 0.4);
  for (const y of [-1.6, 0.4]) cizgi(g, -1, y, 1, y - 0.6, '#d8c8a0', 0.35);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; cokgen(g, [Math.cos(a - 0.3) * 2.6, -15 + Math.sin(a - 0.3) * 2.6, Math.cos(a) * 4.3, -15 + Math.sin(a) * 4.3, Math.cos(a + 0.3) * 2.6, -15 + Math.sin(a + 0.3) * 2.6]); boya(g, '#8d8d86', OL, 0.3); }
  daire(g, 0, -15, 3); boya(g, dai(g, -1, -16, 0.2, 3.4, ['#e8e8ee', '#8d8d86', '#3e3e46']), OL, 0.5);
  elips(g, -1, -16.1, 0.9, 0.6); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill();
  g.restore();
}
function zirhPul(g) {
  // kaftanın üstünde göğüste pul zırh (kollarla örtüşmeyen orta şerit)
  g.save(); kutu(g, 12.4, 22.4, 11.2, 6.2, 1.4); g.clip();
  for (let y = 22.4; y < 29; y += 1.5) for (let x = 12 + ((y * 2) % 2 ? 0.8 : 0); x < 24; x += 1.6) {
    g.beginPath(); g.arc(x, y, 0.85, 0, Math.PI); g.fillStyle = 'rgba(160,160,176,0.55)'; g.fill(); g.strokeStyle = 'rgba(20,14,10,0.6)'; g.lineWidth = 0.25; g.stroke();
  }
  g.restore();
}
function kilic(g) {
  // sol kalçada kınında kılıç (kabza yukarıda)
  g.save(); g.translate(8.6, 29.4); g.rotate(0.38);
  kutu(g, -1, 0, 2, 12.4, 0.9); boya(g, dog(g, -1, 0, 1, 0, ['#8a2a20', '#5a1a14']), OL, 0.4);
  for (const y of [2, 10.6]) { kutu(g, -1.2, y, 2.4, 1, 0.3); boya(g, '#e0b040', OL, 0.25); }
  kutu(g, -2.4, -0.9, 4.8, 1, 0.4); boya(g, dog(g, 0, -1, 0, 0, ['#f6d37a', '#a87a20']), OL, 0.3);
  kapsul(g, 0, -1, 0, -4, 0.6); boya(g, '#3a2414', OL, 0.3); daire(g, 0, -4.4, 0.8); boya(g, '#e0b040', OL, 0.3);
  g.restore();
}
function sorguc(g) {
  // börkün yanında turna tüyü sorguç ve altın kakma
  g.beginPath(); g.moveTo(22.4, 5.4); g.bezierCurveTo(23.6, 3, 25.6, 1.4, 27.4, 0.4); g.quadraticCurveTo(26.4, 2.6, 23.6, 6); g.closePath();
  boya(g, dog(g, 22, 6, 27, 0, ['#f4f1ea', '#ffffff', '#c8c6be']), OL, 0.35);
  cizgi(g, 22.8, 5.6, 26.6, 1, 'rgba(120,110,100,0.5)', 0.25);
  daire(g, 22.6, 5.8, 1.1); boya(g, dai(g, 22.3, 5.5, 0, 1.2, ['#fff2c0', '#c9932e']), OL, 0.3);
  daire(g, 22.6, 5.8, 0.4); g.fillStyle = '#a8322a'; g.fill();
}
export const YIGIT = {
  basat: (g) => K.insan(g, YIGIT_P.basat),
  dumrul: (g) => { K.insan(g, YIGIT_P.dumrul); zirhPul(g); topuz(g); },
  beyrek: (g) => K.insan(g, YIGIT_P.beyrek),
  turali: (g) => { kilic(g); K.insan(g, YIGIT_P.turali); },
  kazan: (g) => { K.insan(g, YIGIT_P.kazan); sorguc(g); },
};

/* ---------------- Eşyalar ---------------- */
// Ural'ın tamgalı kemeri — 24×15: dürülmüş deri kemer, altın plakalar, ortada tamgalı toka
export function kemer(g) {
  hale(g, 12, 7.5, 10, '#f6d37a', 0.35);
  elips(g, 12, 8, 10.6, 5.6); g.lineWidth = 3.6; g.strokeStyle = OL; g.stroke();
  elips(g, 12, 8, 10.6, 5.6); g.lineWidth = 2.6; g.strokeStyle = dog(g, 0, 2, 0, 14, ['#a8703a', '#6b4423', '#3a2414']); g.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.2; if (Math.abs(Math.sin(a) - 1) < 0.15) continue;
    const x = 12 + Math.cos(a) * 10.6, y = 8 + Math.sin(a) * 5.6;
    kutu(g, x - 1.1, y - 1.1, 2.2, 2.2, 0.5); boya(g, dai(g, x - 0.4, y - 0.4, 0, 1.6, ['#fff2c0', '#e0a83a', '#8a6a2a']), OL, 0.3);
  }
  // toka
  elips(g, 12, 12.4, 4.2, 2.6); boya(g, dai(g, 11, 11.6, 0.2, 4.4, ['#fff6d0', '#e0b040', '#8a6a2a']), OL, 0.5);
  g.beginPath(); g.moveTo(10.2, 13.4); g.lineTo(12, 11); g.lineTo(13.8, 13.4); g.moveTo(12, 11); g.lineTo(12, 13.8); g.strokeStyle = '#6a4a14'; g.lineWidth = 0.45; g.stroke();
  elips(g, 10.6, 11.5, 1.2, 0.5); g.fillStyle = 'rgba(255,255,240,0.75)'; g.fill();
  yildiz(g, 15.2, 10.6, 1.8);
}
// Balıkçının ağı — 24×15: dürülmüş ağ, mantar yüzdürgeçler, taş ağırlıklar
export function ag(g) {
  yerGolgesi(g, 12, 14.2, 10.5, 1.2, 0.3);
  const yigin = [1.4, 13, 2.6, 6.4, 6, 3.2, 11, 2.2, 16.4, 2.8, 20.6, 5.2, 22.8, 11.4, 21.4, 13.8, 12, 14.2];
  egri(g, yigin); boya(g, dai(g, 10, 5, 1, 13, ['#d8c8a0', '#b8a070', '#7a6040']));
  g.save(); egri(g, yigin); g.clip();
  g.strokeStyle = 'rgba(60,40,20,0.75)'; g.lineWidth = 0.4;
  for (let i = -6; i < 14; i++) { g.beginPath(); g.moveTo(i * 2, 0); g.quadraticCurveTo(i * 2 + 5, 8, i * 2 + 9, 16); g.stroke(); g.beginPath(); g.moveTo(i * 2 + 9, 0); g.quadraticCurveTo(i * 2 + 4, 8, i * 2, 16); g.stroke(); }
  elips(g, 12, 13, 11, 2.6); g.fillStyle = 'rgba(40,24,10,0.25)'; g.fill();
  g.restore();
  // üst ip ve mantarlar
  g.beginPath(); g.moveTo(2.8, 7); g.quadraticCurveTo(12, 1.2, 21.4, 7.6); g.strokeStyle = '#5a3a1c'; g.lineWidth = 0.7; g.stroke();
  for (const [x, y] of [[5, 4.8], [10.4, 3], [15.8, 3.4], [20, 6]]) { elips(g, x, y, 1.5, 1.1); boya(g, dai(g, x - 0.4, y - 0.4, 0, 1.6, ['#f0b060', '#c86a2a']), OL, 0.35); }
  for (const [x, y] of [[4, 13], [13, 13.6], [19.6, 13.2]]) { elips(g, x, y, 1.3, 0.9); boya(g, dai(g, x - 0.3, y - 0.3, 0, 1.4, ['#9a9890', '#5a5852']), OL, 0.35); }
}
// Evren'in yumurtası — 24×21: mavi, parlayan; içinde kıpırdayan ışık
export function yumurta(g) {
  hale(g, 12, 10, 12, '#7fb8e0', 0.5);
  yerGolgesi(g, 12, 19.8, 6.4, 1, 0.3);
  const yol = () => { g.beginPath(); g.moveTo(12, 1.6); g.bezierCurveTo(17.8, 1.6, 19.4, 12, 19, 14.6); g.bezierCurveTo(18.4, 18.8, 15.6, 20, 12, 20); g.bezierCurveTo(8.4, 20, 5.6, 18.8, 5, 14.6); g.bezierCurveTo(4.6, 12, 6.2, 1.6, 12, 1.6); g.closePath(); };
  yol(); boya(g, dai(g, 9.6, 7, 0.5, 14, ['#e6f4ff', '#7fb8e0', '#3f7fb5', '#1f4a70']), OL, 0.6);
  g.save(); yol(); g.clip();
  hale(g, 12.6, 13, 5.6, '#e8fbff', 0.55);                                       // içteki ışık
  for (const [x, y, r] of [[8, 13, 0.9], [15.4, 9, 0.7], [10.4, 17, 0.6], [16, 15.6, 0.8], [9.4, 6.8, 0.5]]) { elips(g, x, y, r * 1.3, r); g.fillStyle = 'rgba(20,50,90,0.35)'; g.fill(); }
  g.beginPath(); g.moveTo(6, 11); g.quadraticCurveTo(12, 9, 18.4, 11.6); g.strokeStyle = 'rgba(230,248,255,0.4)'; g.lineWidth = 0.6; g.stroke();   // pul izi
  g.restore();
  elips(g, 9.2, 6, 1.6, 2.6, -0.4); g.fillStyle = 'rgba(255,255,255,0.75)'; g.fill();
  yildiz(g, 17.6, 4.4, 2.2); yildiz(g, 5.4, 17, 1.4, '#dff2ff');
}
// Demircinin körüğü — 24×21: tahta kanatlar, katlı deri, demir burun
export function koruk(g) {
  yerGolgesi(g, 11, 20, 10, 1.1, 0.3);
  // demir burun (sağa)
  cokgen(g, [16.4, 9, 23.4, 10, 23.4, 11.6, 16.4, 12.6]); boya(g, dog(g, 0, 9, 0, 12.6, ['#c8c8d0', '#5a5f66', '#2e3036']), OL, 0.45);
  daire(g, 23.2, 10.8, 0.5); g.fillStyle = '#1a1416'; g.fill();
  // katlı deri gövde
  const deri = [3.4, 4, 15.6, 7.6, 17.6, 10.8, 15.6, 14, 3.4, 17.6];
  cokgen(g, deri); boya(g, dog(g, 0, 4, 0, 17.6, ['#c09060', '#8a5a2e', '#5a3a1c']));
  for (let i = 0; i < 4; i++) { const t = (i + 1) / 5, x = 3.4 + t * 13; g.beginPath(); g.moveTo(x, 4 + t * 3.6); g.quadraticCurveTo(x + 1.4, 10.8, x, 17.6 - t * 3.6); g.strokeStyle = 'rgba(40,20,8,0.55)'; g.lineWidth = 0.5; g.stroke(); }
  // tahta kanatlar (üst ve alt), sap
  for (const [y0, y1, s] of [[1.2, 4.6, -1], [17, 20.4, 1]]) {
    kutu(g, 1, Math.min(y0, y1), 16.2, 2.6, 1); boya(g, dog(g, 0, y0, 0, y1, ['#a8703a', '#7a5230', '#4a2e18']), OL, 0.5);
    for (const x of [4, 9, 14]) { daire(g, x, (y0 + y1) / 2 - 0.4 * s, 0.45); g.fillStyle = '#c8c8d0'; g.fill(); }
  }
  kapsul(g, 0.6, 2.6, 0.6, 18.6, 0.9); boya(g, '#5a3a20', OL, 0.4);
  hale(g, 22, 10.8, 3, '#ff9a3a', 0.45);
}
// Altay Ata'nın tamgası — 21×21: tunç levha, kazılı tamga, kutlu ışık
export function tamga(g) {
  hale(g, 10.5, 10.5, 10.5, '#f6d37a', 0.4);
  daire(g, 10.5, 10.5, 8.4); boya(g, dai(g, 8, 8, 0.5, 10, ['#f6d880', '#c9a24a', '#8a6a2a', '#5a4418']), OL, 0.6);
  daire(g, 10.5, 10.5, 6.8); g.strokeStyle = 'rgba(90,60,20,0.6)'; g.lineWidth = 0.5; g.stroke();
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; daire(g, 10.5 + Math.cos(a) * 7.6, 10.5 + Math.sin(a) * 7.6, 0.35); g.fillStyle = '#6a4a14'; g.fill(); }
  // kazılı yay-ok tamgası (oyuk: koyu çizgi + alt kenarda ışık)
  const tamgaYol = () => { g.beginPath(); g.moveTo(6.4, 6.6); g.quadraticCurveTo(10.5, 10.5, 6.4, 14.4); g.moveTo(6.6, 10.5); g.lineTo(14.6, 10.5); g.moveTo(12.6, 8.6); g.lineTo(14.8, 10.5); g.lineTo(12.6, 12.4); g.moveTo(10.5, 5.6); g.lineTo(10.5, 7.6); g.moveTo(10.5, 13.4); g.lineTo(10.5, 15.4); };
  g.save(); g.translate(0.25, 0.3); tamgaYol(); g.strokeStyle = 'rgba(255,240,190,0.65)'; g.lineWidth = 0.9; g.stroke(); g.restore();
  tamgaYol(); g.strokeStyle = '#4a3010'; g.lineWidth = 0.9; g.stroke();
  elips(g, 7.4, 6.6, 2.4, 1.2, -0.6); g.fillStyle = 'rgba(255,250,225,0.55)'; g.fill();
  yildiz(g, 16.4, 4.2, 2);
}
// Dede Korkut'un kopuzu — 21×24: armut gövde, deri göğüs, uzun sap, iki tel
export function kopuz(g) {
  yerGolgesi(g, 8.6, 23.2, 6, 0.9, 0.28);
  // sap (sağ üste eğik) ve burgu başı
  g.save(); g.translate(9, 14); g.rotate(0.42);
  kutu(g, -1, -13.4, 2, 12, 0.8); boya(g, dog(g, -1, 0, 1, 0, ['#c08a4a', '#7a5230', '#4a2e18']), OL, 0.4);
  kutu(g, -1.5, -15.6, 3, 3.2, 0.9); boya(g, '#5a3a20', OL, 0.4);
  for (const y of [-14.8, -13.2]) { kapsul(g, -2.6, y, 2.6, y, 0.45); boya(g, '#e9d8b0', OL, 0.25); }
  g.restore();
  // gövde
  const govde = () => { g.beginPath(); g.moveTo(9, 9.6); g.bezierCurveTo(14.6, 10, 15.6, 17.6, 13.6, 20.6); g.quadraticCurveTo(9, 23.4, 4.4, 20.6); g.bezierCurveTo(2.4, 17.6, 3.4, 10, 9, 9.6); g.closePath(); };
  govde(); boya(g, dai(g, 7, 13, 0.5, 11, ['#d8a060', '#a8703a', '#6b4423', '#3a2414']), OL, 0.55);
  // deri göğüs (alt yarı) ve köprü
  g.save(); govde(); g.clip(); elips(g, 9, 19, 5.4, 4); boya(g, dai(g, 8, 18, 0.3, 5.4, ['#f4e6c4', '#d8c090']), 'rgba(60,36,16,0.6)', 0.4); g.restore();
  kutu(g, 7.4, 18.8, 3.4, 0.9, 0.3); boya(g, '#3a2414', null);
  // teller (gövdeden sapın ucuna)
  for (const d of [-0.5, 0.5]) { g.beginPath(); g.moveTo(9 + d, 21); g.lineTo(9 + d + 0.4, 18.8); g.lineTo(15 + d, 1.6); g.strokeStyle = 'rgba(250,240,220,0.9)'; g.lineWidth = 0.25; g.stroke(); }
  elips(g, 6, 12.6, 1, 2, 0.4); g.fillStyle = 'rgba(255,240,210,0.5)'; g.fill();
  // ezgi ışığı
  yildiz(g, 17.4, 9, 1.7); yildiz(g, 2.6, 7, 1.2, '#f6d37a');
}
// Beyrek'in yayı — 21×24: çift kavisli Türk yayı (boynuz uçlar, sargılı kabza), kiriş solda
export function yay(g) {
  hale(g, 9, 12, 9, '#f6d37a', 0.25);
  const kol = () => { g.beginPath(); g.moveTo(3.6, 1.2); g.bezierCurveTo(1.6, 3.4, 9.6, 5.6, 9.8, 12); g.bezierCurveTo(9.6, 18.4, 1.6, 20.6, 3.6, 22.8); };
  kol(); g.strokeStyle = OL; g.lineWidth = 2.6; g.stroke();
  kol(); g.strokeStyle = dog(g, 0, 0, 0, 24, ['#e9d8b0', '#a8703a', '#7a2020', '#a8703a', '#e9d8b0']); g.lineWidth = 1.7; g.stroke();
  kol(); g.strokeStyle = 'rgba(255,240,210,0.45)'; g.lineWidth = 0.4; g.stroke();
  // kiriş
  g.beginPath(); g.moveTo(3.4, 1.6); g.lineTo(3.4, 22.4); g.strokeStyle = '#f4ecd8'; g.lineWidth = 0.45; g.stroke();
  // kabza sargısı
  kutu(g, 8.3, 10, 3, 4, 0.8); boya(g, dog(g, 8, 0, 11.4, 0, ['#c9a24a', '#8a6a2a']), OL, 0.4);
  for (const y of [10.9, 11.9, 12.9]) cizgi(g, 8.4, y, 11.2, y + 0.4, '#5a4418', 0.3);
  // boynuz uçlar
  for (const [x, y] of [[3.6, 1.2], [3.6, 22.8]]) { daire(g, x, y, 0.9); boya(g, '#f4f1ea', OL, 0.35); }
  yildiz(g, 15.4, 5, 1.8);
}
// Kaçma alanındaki küçük Bozbörü başı (oyuncunun "kalbi") — 22×14
export function kalp(g) {
  hale(g, 11, 8, 8, '#dff2ff', 0.4);
  for (const s of [-1, 1]) { cokgen(g, [11 + s * 2.4, 4.2, 11 + s * 6.6, 0.6, 11 + s * 6.8, 6.2]); boya(g, '#8d8d86', OL, 0.45); cokgen(g, [11 + s * 3.6, 4.2, 11 + s * 6.1, 2, 11 + s * 6.1, 5.4]); boya(g, '#e0c0b0', null); }
  egri(g, [11, 2.6, 16.4, 4, 17.6, 8.6, 14.6, 12.6, 11, 13.6, 7.4, 12.6, 4.4, 8.6, 5.6, 4]);
  boya(g, dai(g, 9.6, 5.6, 0.5, 9, ['#d8d6ce', '#b4b2a8', '#7a7870']), OL, 0.5);
  egri(g, [11, 8, 13.6, 9.6, 12.6, 12.8, 11, 13.2, 9.4, 12.8, 8.4, 9.6]); boya(g, '#f4f1ea', null);
  for (const s of [-1, 1]) { egri(g, [11 + s * 6.4, 8.6, 11 + s * 4.8, 11, 11 + s * 3.4, 9.6]); boya(g, '#e9e6dc', null); }
  goz(g, 8.4, 7.2, 1.2, '#c88a1a'); goz(g, 13.6, 7.2, 1.2, '#c88a1a');
  elips(g, 11, 10.2, 1.3, 0.85); boya(g, '#1e1a18', null); elips(g, 10.6, 9.9, 0.4, 0.25); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fill();
}

/* ---------------- Savaş ve harita efektleri (Boot.js dokuları) ---------------- */
// ok — 28×8, sağa uçar
export function ok(g) {
  kapsul(g, 3, 4, 22, 4, 0.75); boya(g, dog(g, 0, 3, 0, 5, ['#e0a060', '#a8703a', '#6b4423']), OL, 0.35);
  cokgen(g, [21.4, 2, 27.6, 4, 21.4, 6, 22.6, 4]); boya(g, dog(g, 21, 2, 27, 6, ['#f4f4f8', '#a8acb4', '#5a5f66']), OL, 0.4);
  for (const s of [-1, 1]) { cokgen(g, [0.4, 4 + s * 3.6, 6.4, 4 + s * 0.6, 6.8, 4, 1.8, 4]); boya(g, s < 0 ? '#c94a35' : '#e9e6dc', OL, 0.35); }
  cizgi(g, 1.6, 4, 6.6, 4, '#7a2020', 0.4);
  cizgi(g, 6, 3.5, 20, 3.5, 'rgba(255,240,210,0.5)', 0.3);
}
// yaprak — 12×10
export function yaprak(g) {
  g.beginPath(); g.moveTo(0.8, 5.4); g.bezierCurveTo(3, 0.6, 9, 0.4, 11.4, 4.6); g.bezierCurveTo(9, 9.4, 3, 9.6, 0.8, 5.4); g.closePath();
  boya(g, dai(g, 5, 3.4, 0.3, 7, ['#b8e070', '#77a64f', '#3f6b2a']), OL, 0.45);
  g.beginPath(); g.moveTo(0.4, 5.4); g.quadraticCurveTo(6, 4.4, 11, 4.8); g.strokeStyle = '#3f6b2a'; g.lineWidth = 0.45; g.stroke();
  for (const x of [3.4, 5.8, 8.2]) { cizgi(g, x, 4.9, x + 1.4, 2.6, 'rgba(50,90,30,0.7)', 0.3); cizgi(g, x, 5, x + 1.4, 7.2, 'rgba(50,90,30,0.7)', 0.3); }
  elips(g, 5.2, 3, 2, 0.6, -0.1); g.fillStyle = 'rgba(255,255,220,0.4)'; g.fill();
}
// tuy (Karakuş tüyü) — 18×12, ucu solda
export function tuy(g) {
  g.beginPath(); g.moveTo(0.6, 6); g.bezierCurveTo(5, 0.6, 13, 0.4, 17.4, 4.4); g.lineTo(17.4, 7.6); g.bezierCurveTo(13, 11.6, 5, 11.4, 0.6, 6); g.closePath();
  boya(g, dog(g, 0, 1, 0, 11, ['#5a5a6a', '#2b2b33', '#16161c']), OL, 0.45);
  g.save(); g.clip(); for (let x = 2; x < 17; x += 1.3) { cizgi(g, x, 6, x + 1.6, 1, 'rgba(120,120,140,0.5)', 0.25); cizgi(g, x, 6, x + 1.6, 11, 'rgba(120,120,140,0.4)', 0.25); } g.restore();
  cizgi(g, 1.4, 6, 17.6, 6, '#c8c8d0', 0.55);
  elips(g, 8, 3.6, 4, 0.8, -0.1); g.fillStyle = 'rgba(200,200,230,0.3)'; g.fill();
}
// kok (yerden fışkıran kök) — 14×60, ucu yukarıda
export function kok(g) {
  g.beginPath(); g.moveTo(1, 60); g.bezierCurveTo(2.6, 40, 4.6, 28, 6.4, 14); g.quadraticCurveTo(7, 4, 7.4, 0.4); g.quadraticCurveTo(9, 8, 9, 16);
  g.bezierCurveTo(9.4, 30, 11.6, 44, 13.2, 60); g.closePath();
  boya(g, dog(g, 1, 0, 13, 0, ['#9a6a3a', '#7a5230', '#5a3a20', '#3a2414']), OL, 0.6);
  g.save(); g.clip();
  for (let y = 8; y < 60; y += 4.5) { g.beginPath(); g.moveTo(2, y + 2); g.quadraticCurveTo(7, y - 1, 12, y + 1.4); g.strokeStyle = 'rgba(40,22,10,0.5)'; g.lineWidth = 0.45; g.stroke(); }
  cizgi(g, 5.2, 58, 7.4, 6, 'rgba(255,220,170,0.35)', 0.6);
  g.restore();
  // yan kökçükler ve toprak
  for (const [x, y, s] of [[4.8, 34, -1], [9.8, 26, 1], [4, 46, -1], [11, 44, 1]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + s * 2.4, y - 2, x + s * 3, y - 5); g.strokeStyle = OL; g.lineWidth = 1.1; g.stroke(); g.strokeStyle = '#7a5230'; g.lineWidth = 0.55; g.stroke(); }
  for (const [x, y, r] of [[2.4, 58.6, 1.6], [12, 58.4, 1.8], [7, 59.2, 1.4]]) { daire(g, x, y, r); boya(g, '#4a3420', OL, 0.3); }
}
// kaya — 26×26
export function kaya(g) {
  const tas = [3.6, 9, 9, 2.4, 17.4, 2, 23.4, 7.6, 24.6, 15.4, 20.4, 23.4, 11.4, 24.6, 3.4, 19.4, 1.6, 13.6];
  cokgen(g, tas); boya(g, dai(g, 9, 7, 1, 20, ['#b8b4aa', '#8f8b82', '#6d6a63', '#45423c']), OL, 0.7);
  // yüzeyler
  cokgen(g, [9, 2.4, 17.4, 2, 23.4, 7.6, 14.6, 10.4, 6.8, 8]); g.fillStyle = 'rgba(255,250,235,0.22)'; g.fill();
  cokgen(g, [14.6, 10.4, 23.4, 7.6, 24.6, 15.4, 20.4, 23.4, 15.6, 17]); g.fillStyle = 'rgba(30,20,10,0.22)'; g.fill();
  g.beginPath(); g.moveTo(6.8, 8); g.lineTo(14.6, 10.4); g.lineTo(15.6, 17); g.lineTo(11.4, 24.6); g.moveTo(14.6, 10.4); g.lineTo(23.4, 7.6); g.moveTo(15.6, 17); g.lineTo(24.6, 15.4);
  g.strokeStyle = 'rgba(40,30,20,0.5)'; g.lineWidth = 0.5; g.stroke();
  cizgi(g, 7, 14, 10, 18, 'rgba(40,30,20,0.45)', 0.4);
  for (const [x, y, r] of [[6, 17, 1.6], [18.6, 19, 1.2]]) { elips(g, x, y, r * 1.4, r); g.fillStyle = 'rgba(110,140,70,0.55)'; g.fill(); }   // yosun
  elips(g, 11, 5.2, 3, 1, -0.2); g.fillStyle = 'rgba(255,255,245,0.45)'; g.fill();
}
// karT (kar tanesi) — 10×10, altı kollu
export function karT(g) {
  hale(g, 5, 5, 5, '#dff2ff', 0.5);
  g.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    cizgi(g, 5, 5, 5 + c * 4.2, 5 + s * 4.2, '#ffffff', 0.7);
    for (const t of [2.2, 3.2]) { const x = 5 + c * t, y = 5 + s * t; for (const d of [-0.6, 0.6]) cizgi(g, x, y, x + Math.cos(a + d) * 1.1, y + Math.sin(a + d) * 1.1, '#ffffff', 0.45); }
  }
  daire(g, 5, 5, 0.9); g.fillStyle = '#ffffff'; g.fill();
}
// zehirT (zehirli yılan başı) — 16×14, sağa bakar, dil sağda
export function zehirT(g) {
  egri(g, [1.2, 7, 2.6, 2.4, 7.6, 1.2, 12.4, 4, 13, 7, 12, 10, 7.6, 12.8, 2.6, 11.6]);
  boya(g, dai(g, 6, 4.6, 0.5, 9, ['#a8d860', '#5e9440', '#2e5a22']), OL, 0.55);
  // pul deseni ve karın
  for (const [x, y] of [[4, 4.4], [6.6, 3.4], [9, 4.2], [5.4, 6.4], [8, 6.2]]) { elips(g, x, y, 0.9, 0.6); g.fillStyle = 'rgba(30,60,20,0.45)'; g.fill(); }
  g.beginPath(); g.moveTo(2.6, 10.6); g.quadraticCurveTo(7, 12.6, 11.6, 9.6); g.strokeStyle = '#e0d880'; g.lineWidth = 0.7; g.stroke();
  // göz (yarık bebek)
  elips(g, 9.4, 5.6, 1.5, 1.2); boya(g, dai(g, 9, 5.2, 0, 1.6, ['#fff080', '#e0b020']), OL, 0.35);
  elips(g, 9.5, 5.6, 0.3, 1); g.fillStyle = '#120a04'; g.fill();
  daire(g, 12.2, 7.6, 0.35); g.fillStyle = '#1a1208'; g.fill();
  // çatal dil
  g.beginPath(); g.moveTo(12.6, 8.2); g.lineTo(14.4, 8.2); g.lineTo(15.8, 7); g.moveTo(14.4, 8.2); g.lineTo(15.8, 9.4); g.strokeStyle = '#e04a3a'; g.lineWidth = 0.6; g.stroke();
  // zehir damlası
  elips(g, 11.6, 11.6, 0.7, 1); g.fillStyle = 'rgba(180,240,90,0.85)'; g.fill();
}
// alevT (alev topu) — 18×18
export function alevT(g) {
  hale(g, 9, 9, 9, '#ff9a3a', 0.55);
  const tac = (r0, r1, n, f) => { const p = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2 + f; const r = i % 2 ? r0 : r1; p.push(9 + Math.cos(a) * r, 9 + Math.sin(a) * r); } return p; };
  egri(g, tac(5.6, 8.2, 14, 0.2)); boya(g, dai(g, 9, 9, 0.5, 8.4, ['#ffd070', '#f08a3a', '#c83a18']), 'rgba(120,30,10,0.75)', 0.45);
  egri(g, tac(4, 5.8, 10, 0.5)); g.fillStyle = dai(g, 9, 9, 0.3, 5.8, ['#fff8e0', '#ffd860', '#f6a040']); g.fill();
  daire(g, 9, 9, 2.6); g.fillStyle = dai(g, 8.4, 8.4, 0, 2.8, ['#ffffff', '#fff6d0']); g.fill();
  for (const [x, y] of [[2.2, 3.4], [15.6, 3], [15.2, 15.4], [2.6, 15]]) { daire(g, x, y, 0.65); g.fillStyle = '#ffd070'; g.fill(); }
}
// golgeT (Erlik gölgesi küresi) — 18×18
export function golgeT(g) {
  hale(g, 9, 9, 9, '#6a4a9a', 0.6);
  egri(g, [9, 1.6, 14.4, 3.4, 16.4, 9, 14, 14.8, 9, 16.6, 3.8, 14.6, 1.6, 9, 3.6, 3.4]);
  boya(g, dai(g, 9, 8, 0.5, 8, ['#8a6ab8', '#3a2f52', '#1b1726']), 'rgba(20,10,30,0.9)', 0.5);
  // duman kıvrımları
  for (const [x, y, a] of [[4.6, 5, 0.6], [13.2, 12.6, -2.4], [12.8, 4.4, 2.2]]) { g.beginPath(); g.arc(x, y, 2.4, a, a + 2.4); g.strokeStyle = 'rgba(180,150,230,0.55)'; g.lineWidth = 0.5; g.stroke(); }
  // kızıl gözler
  for (const x of [6.4, 11.6]) { hale(g, x, 8.4, 2.2, '#ff4a30', 0.7); elips(g, x, 8.4, 1.2, 0.7, x < 9 ? 0.25 : -0.25); g.fillStyle = '#ff6a40'; g.fill(); daire(g, x, 8.4, 0.35); g.fillStyle = '#fff0a0'; g.fill(); }
}
// parilti — 14×14 (açık renkli: oyun bazen tint verir)
export function parilti(g) {
  hale(g, 7, 7, 7, '#fff2c0', 0.6);
  g.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2 - Math.PI / 2, r = i % 2 ? 1.4 : 6.8; g.lineTo(7 + Math.cos(a) * r, 7 + Math.sin(a) * r); }
  g.closePath(); boya(g, dai(g, 7, 7, 0.2, 6.6, ['#ffffff', '#fff6d6', '#f6d37a']), 'rgba(170,120,30,0.7)', 0.35);
  yildiz(g, 7, 7, 3.6, '#ffffff', 0.9);
  daire(g, 7, 7, 1); g.fillStyle = '#ffffff'; g.fill();
}
export const EFEKT = { ok: [28, 8, ok], yaprak: [12, 10, yaprak], tuy: [18, 12, tuy], kok: [14, 60, kok], kaya: [26, 26, kaya], karT: [10, 10, karT],
  zehirT: [16, 14, zehirT], alevT: [18, 18, alevT], golgeT: [18, 18, golgeT], parilti: [14, 14, parilti] };
