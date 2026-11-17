// Mr. Anduv! çizim kalemi — evrenin ortak vektör çizim araçları (Demir Kağnı / Tulpar / Gökalp ile aynı dil).
// Her işlev verilen 2B bağlamda (g) çalışır; ölçü mantıksal pikseldir. Kontur rengi kayıt defterindeki "mürekkep".
export const OL = '#1e130b';

const SHC = {};
export function ton(h, a) {
  const k = h + a; if (SHC[k]) return SHC[k];
  const n = parseInt(h.slice(1), 16); let r = n >> 16, gg = (n >> 8) & 255, b = n & 255;
  const f = a < 0 ? 0 : 255, p = Math.abs(a);
  r = Math.round((f - r) * p + r); gg = Math.round((f - gg) * p + gg); b = Math.round((f - b) * p + b);
  return (SHC[k] = '#' + ((1 << 24) | (r << 16) | (gg << 8) | b).toString(16).slice(1));
}
export const daire = (g, x, y, r) => { g.beginPath(); g.arc(x, y, Math.max(0.01, r), 0, 6.2832); };
export const elips = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, 6.2832); };
export function kutu(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
export function kapsul(g, x1, y1, x2, y2, r) {
  const a = Math.atan2(y2 - y1, x2 - x1); g.beginPath();
  g.arc(x1, y1, r, a + Math.PI / 2, a - Math.PI / 2); g.arc(x2, y2, r, a - Math.PI / 2, a + Math.PI / 2); g.closePath();
}
export function cokgen(g, p) { g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); }
// Yumuşak eğri yol: noktalardan kuadratik geçişle kapalı şekil
export function egri(g, p) {
  const n = p.length / 2; g.beginPath();
  const mx = (i) => (p[(i % n) * 2] + p[((i + 1) % n) * 2]) / 2, my = (i) => (p[(i % n) * 2 + 1] + p[((i + 1) % n) * 2 + 1]) / 2;
  g.moveTo(mx(0), my(0));
  for (let i = 1; i <= n; i++) g.quadraticCurveTo(p[(i % n) * 2], p[(i % n) * 2 + 1], mx(i), my(i));
  g.closePath();
}
export function boya(g, dolgu, ol = OL, lw = 0.55) {
  g.fillStyle = dolgu; g.fill();
  if (ol) { g.lineWidth = lw; g.strokeStyle = ol; g.lineJoin = 'round'; g.stroke(); }
}
export function dog(g, x0, y0, x1, y1, st) { const gr = g.createLinearGradient(x0, y0, x1, y1); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; }
export function dai(g, x, y, r0, r1, st, x1 = x, y1 = y) { const gr = g.createRadialGradient(x, y, r0, x1, y1, r1); st.forEach((c, i) => gr.addColorStop(i / (st.length - 1), c)); return gr; }
export function cizgi(g, x1, y1, x2, y2, c, w) { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.stroke(); }
export function tohum(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
// Hacim: üstten ışık, alttan gölge (gövde boyamasının standart degradesi)
export const hacim = (g, x0, x1, renk, ac = 0.18, kara = -0.28) => dog(g, x0, 0, x1, 0, [ton(renk, ac), renk, ton(renk, kara)]);
// Kürk kenarı: tırtıklı yumuşak bant (börk kenarı, kurt yakası)
export function kurk(g, x0, x1, y, kal, renk, adim = 1.4) {
  g.beginPath(); g.moveTo(x0, y + kal / 2);
  for (let x = x0; x <= x1 + 0.01; x += adim) g.quadraticCurveTo(x + adim / 2, y - kal / 2 - 0.5, x + adim, y - kal / 2 + 0.4);
  for (let x = x1; x >= x0 - 0.01; x -= adim) g.quadraticCurveTo(x - adim / 2, y + kal / 2 + 0.6, x - adim, y + kal / 2 - 0.3);
  g.closePath();
  boya(g, dog(g, 0, y - kal / 2, 0, y + kal / 2, [ton(renk, 0.25), renk, ton(renk, -0.3)]), OL, 0.5);
  g.strokeStyle = 'rgba(255,240,220,0.35)'; g.lineWidth = 0.3;
  for (let x = x0 + 0.6; x < x1; x += 1.1) { g.beginPath(); g.moveTo(x, y + kal * 0.3); g.lineTo(x + 0.4, y - kal * 0.3); g.stroke(); }
}
// Göz: ak, renkli bebek, ışık noktası (karakterin canlılığı buradan gelir)
export function goz(g, x, y, r, iris = '#3a2414', bak = 0) {
  elips(g, x, y, r * 0.82, r); boya(g, '#fbf6ec', OL, 0.35);
  daire(g, x + bak * r * 0.25, y + r * 0.08, r * 0.62); g.fillStyle = dai(g, x, y - r * 0.2, 0, r * 0.7, [ton(iris, 0.35), iris, ton(iris, -0.5)]); g.fill();
  daire(g, x + bak * r * 0.25, y + r * 0.12, r * 0.3); g.fillStyle = '#0d0805'; g.fill();
  daire(g, x - r * 0.22 + bak * r * 0.2, y - r * 0.28, r * 0.2); g.fillStyle = '#ffffff'; g.fill();
}
// Yer gölgesi (karakterin ayağının altında)
export function yerGolgesi(g, x, y, rx, ry = rx * 0.28, a = 0.32) { elips(g, x, y, rx, ry); g.fillStyle = `rgba(30,14,4,${a})`; g.fill(); }
