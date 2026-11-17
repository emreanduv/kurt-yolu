// Kurt Yolu kadrosu — evrenin ortak karakterleri, Mr. Anduv! görsel kalite tabanında (Kasım 2026).
// Temür, Bozbörü (yavru ve büyümüş), Dede Korkut ve oba halkı. Aynı çizimler Tamga Yolu'nun 2D sürümünde de kullanılır.
// Ölçüler eski piksel dokularıyla aynı mantıksal kutudadır (oyunun yerleşimi, çarpışma ve ölçekleri değişmez).
import { OL, ton, daire, elips, kutu, kapsul, cokgen, egri, boya, dog, dai, cizgi, hacim, kurk, goz, yerGolgesi } from './kalem.js';

const TEN = '#e8b98a';

/* ---------------- İnsan (Temür ve oba halkı) — kutu 36×48, ayak altta ---------------- */
export const TEMUR_P = {
  kaftan: '#b83a2b', kenar: '#e0a83a', kusak: '#e0a83a', salvar: '#3a2a1c', cizme: '#5a3a24',
  sapka: 'bork', sapkaRenk: '#a8322a', kurkRenk: '#6b4423', sac: '#1f140c', ten: TEN, yay: true, gomlek: '#f3e6c8',
};

function cizme(g, x, yon, renk) {
  // yon: -1 sol ayak (burun sola), +1 sağ
  g.beginPath();
  g.moveTo(x - 2.4, 41.2); g.lineTo(x + 2.4, 41.2); g.lineTo(x + 2.6, 45.2);
  g.quadraticCurveTo(x + yon * 4.6, 45.4, x + yon * 4.4, 43.9);
  g.quadraticCurveTo(x + yon * 5.2, 47.2, x + yon * 1.5, 47.2);
  g.lineTo(x - yon * 2.6, 47.2); g.lineTo(x - yon * 2.6, 45); g.closePath();
  boya(g, dog(g, 0, 41, 0, 47.2, [ton(renk, 0.2), renk, ton(renk, -0.35)]));
  g.fillStyle = 'rgba(255,230,190,0.25)'; g.fillRect(x - 2, 41.8, 3.6, 0.5);
  cizgi(g, x - 2.5, 41.6, x + 2.5, 41.6, ton(renk, -0.45), 0.6);
}

export function insan(g, p = TEMUR_P) {
  const cx = 18;
  yerGolgesi(g, cx, 46.9, 9.5, 1.8, 0.3);
  // Seçenekler (varsayılan önden duruş; Tamga Yolu 2D yürüyüşü için): p.arka = arkadan görünüş, p.adim = 1/2 yürüme adımı
  const arka = !!p.arka, adim = p.adim || 0;
  const sirtTakimi = () => {
  // sırttaki sadak (oklar omuzdan görünür)
  if (p.yay) {
    g.save(); g.translate(10.6, 21); g.rotate(-0.42);
    kutu(g, -2.1, -5.5, 4.2, 13, 1.6); boya(g, dog(g, -2, 0, 2, 0, ['#9a6a3a', '#6b4423', '#4a2e18']));
    for (let i = 0; i < 3; i++) { const ox = -1.2 + i * 1.2; cizgi(g, ox, -5.4, ox, -8.4, '#d8c8a0', 0.45); cokgen(g, [ox - 0.8, -9.6, ox + 0.8, -9.6, ox + 0.5, -7.4, ox - 0.5, -7.4]); boya(g, i === 1 ? '#e9e6dc' : '#b83a2b', OL, 0.3); }
    g.restore();
    // sırttaki yay (sağ omuzdan kalçaya)
    g.beginPath(); g.moveTo(26.5, 16.5); g.quadraticCurveTo(33.6, 26, 27.6, 36.2);
    g.strokeStyle = OL; g.lineWidth = 2.1; g.stroke(); g.strokeStyle = '#a8703a'; g.lineWidth = 1.2; g.stroke();
    cizgi(g, 26.6, 16.8, 27.6, 36, 'rgba(240,230,210,0.8)', 0.3);
  }
  };
  if (!arka) sirtTakimi();
  // bacaklar (şalvar) ve çizmeler; yürürken bir ayak kalkar (adım 1: sol, 2: sağ)
  for (const [x, yon, i] of [[14.7, -1, 1], [21.3, 1, 2]]) {
    const kalk = adim === i ? -1.8 : 0;
    g.save(); g.translate(0, kalk);
    kapsul(g, x, 35.5, x, 41.6, 3); boya(g, hacim(g, x - 3, x + 3, p.salvar, 0.16, -0.32));
    cizme(g, x, yon, p.cizme);
    g.restore();
  }
  // yürürken gövde hafifçe iner-kalkar
  g.save(); if (adim) g.translate(0, -0.5);
  // kaftan eteği (önü açık, altın kaytanlı)
  g.beginPath(); g.moveTo(9.6, 29); g.lineTo(26.4, 29); g.quadraticCurveTo(28.8, 35, 29.2, 39.8);
  g.quadraticCurveTo(24, 41.2, 19.4, 40.2); g.lineTo(18, 33); g.lineTo(16.6, 40.2); g.quadraticCurveTo(12, 41.2, 6.8, 39.8);
  g.quadraticCurveTo(7.2, 35, 9.6, 29); g.closePath();
  boya(g, hacim(g, 7, 29, p.kaftan, 0.14, -0.3));
  g.beginPath(); g.moveTo(7.3, 39.2); g.quadraticCurveTo(12, 40.5, 16.5, 39.6); g.moveTo(19.5, 39.6); g.quadraticCurveTo(24, 40.5, 28.7, 39.2);
  g.strokeStyle = p.kenar; g.lineWidth = 0.9; g.stroke();
  cizgi(g, 18, 33.4, 16.8, 39.6, ton(p.kaftan, -0.4), 0.45); cizgi(g, 18, 33.4, 19.2, 39.6, ton(p.kaftan, -0.4), 0.45);
  // gövde
  g.beginPath(); g.moveTo(10.6, 20.6); g.quadraticCurveTo(18, 18.8, 25.4, 20.6); g.quadraticCurveTo(27.6, 21.6, 27.2, 24.4);
  g.lineTo(26.6, 30.4); g.lineTo(9.4, 30.4); g.lineTo(8.8, 24.4); g.quadraticCurveTo(8.4, 21.6, 10.6, 20.6); g.closePath();
  boya(g, hacim(g, 8.5, 27.5, p.kaftan, 0.18, -0.3));
  if (!arka) {
  // yaka: içte gömlek, kaftanın çapraz kapanışı altın kaytanla
  cokgen(g, [15.2, 20, 20.8, 20, 18, 24.6]); boya(g, p.gomlek, OL, 0.35);
  g.beginPath(); g.moveTo(14.6, 20.2); g.lineTo(18, 25.2); g.lineTo(21.8, 20.2); g.strokeStyle = p.kenar; g.lineWidth = 0.9; g.stroke();
  cizgi(g, 18, 25.2, 18, 29.2, p.kenar, 0.7);
  for (const y of [26.2, 27.8]) { daire(g, 18.9, y, 0.45); g.fillStyle = p.kenar; g.fill(); }
  } else {
  // sırt: arka dikiş ve yakanın kürk/kaytan şeridi
  g.beginPath(); g.moveTo(11.4, 20.6); g.quadraticCurveTo(18, 22.2, 24.6, 20.6); g.strokeStyle = p.kenar; g.lineWidth = 0.9; g.stroke();
  cizgi(g, 18, 21.8, 18, 28.8, ton(p.kaftan, -0.35), 0.45);
  }
  // çapraz kayış (sadak/yay bağı)
  if (p.yay && !arka) { g.beginPath(); g.moveTo(11, 21); g.lineTo(25.6, 29.4); g.lineTo(26.4, 28); g.lineTo(11.8, 19.8); g.closePath(); boya(g, dog(g, 0, 20, 0, 29, ['#8a5a2e', '#5a3a1c']), OL, 0.35); }
  // kuşak ve toka
  kutu(g, 9.2, 28.9, 17.6, 2.6, 0.8); boya(g, dog(g, 0, 28.9, 0, 31.5, [ton(p.kusak, 0.3), p.kusak, ton(p.kusak, -0.35)]), OL, 0.45);
  kutu(g, 16.6, 28.5, 2.8, 3.4, 0.6); boya(g, dog(g, 0, 28.5, 0, 31.9, ['#fff2c0', '#c9932e']), OL, 0.35);
  // kollar
  for (const [sx, ex0, i] of [[10.2, 8.2, 1], [25.8, 27.8, 2]]) {
    const ex = ex0 + (adim ? (adim === i ? 0.9 : -0.9) * (i === 1 ? 1 : -1) : 0);
    kapsul(g, sx, 22.4, ex, 31, 2.55); boya(g, hacim(g, Math.min(sx, ex) - 2.5, Math.max(sx, ex) + 2.5, p.kaftan, 0.16, -0.32));
    g.beginPath(); g.moveTo(ex - 2.5, 30.6); g.lineTo(ex + 2.5, 30.6); g.strokeStyle = p.kenar; g.lineWidth = 0.9; g.stroke();
    daire(g, ex, 32.9, 1.85); boya(g, dai(g, ex - 0.5, 32.4, 0, 2, [ton(p.ten, 0.15), p.ten, ton(p.ten, -0.2)]), OL, 0.4);
  }
  // boyun ve baş
  kutu(g, 16.2, 17.6, 3.6, 3.2, 1); boya(g, ton(p.ten, -0.18), OL, 0.35);
  // kulaklar
  for (const x of [11.6, 24.4]) { elips(g, x, 13.8, 1.5, 2); boya(g, ton(p.ten, -0.06), OL, 0.4); }
  elips(g, cx, 13.2, 6.6, 6.9); boya(g, dai(g, cx - 2, 11, 1, 8.5, [ton(p.ten, 0.14), p.ten, ton(p.ten, -0.16)]), OL, 0.55);
  if (arka) {
    // ense: başın arkasını saç örter (börkün altından), kulaklar yanda; kelde yalnız parlayan baş
    if (p.sapka !== 'kel') {
    g.beginPath(); g.moveTo(cx - 6.7, 10); g.quadraticCurveTo(cx - 7.4, 17.6, cx, 19.2); g.quadraticCurveTo(cx + 7.4, 17.6, cx + 6.7, 10); g.closePath();
    boya(g, dog(g, 0, 8, 0, 19, [ton(p.sac, 0.22), p.sac, ton(p.sac, -0.2)]), OL, 0.45);
    for (let i = -2; i <= 2; i++) cizgi(g, cx + i * 2, 11, cx + i * 2.3, 17.6, ton(p.sac, 0.3), 0.35);
    }
  } else {
  // saç (şakaklarda) ve kaş
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 6.6, 8.6); g.quadraticCurveTo(cx + s * 7.4, 12, cx + s * 6.2, 14.4); g.quadraticCurveTo(cx + s * 5.4, 11.4, cx + s * 3.4, 8.8); g.closePath(); boya(g, p.sac, null); }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 1.3, 11.2); g.quadraticCurveTo(cx + s * 2.8, 10.3, cx + s * 4.3, 11); g.strokeStyle = p.sac; g.lineWidth = 0.75; g.stroke(); }
  // gözler, yanaklar, burun, ağız
  goz(g, cx - 2.7, 13.3, 1.35); goz(g, cx + 2.7, 13.3, 1.35);
  for (const s of [-1, 1]) { elips(g, cx + s * 4.1, 16, 1.3, 0.75); g.fillStyle = 'rgba(220,90,70,0.28)'; g.fill(); }
  g.beginPath(); g.moveTo(cx - 0.2, 14.4); g.quadraticCurveTo(cx + 0.9, 15.9, cx - 0.3, 16.3); g.strokeStyle = ton(p.ten, -0.4); g.lineWidth = 0.45; g.stroke();
  if (p.sakal) {
    g.beginPath(); g.moveTo(cx - 4.6, 15.6); g.quadraticCurveTo(cx, 22.4, cx + 4.6, 15.6); g.quadraticCurveTo(cx, 18.8, cx - 4.6, 15.6); boya(g, p.sakal, OL, 0.35);
  } else {
    g.beginPath(); g.moveTo(cx - 1.6, 17.5); g.quadraticCurveTo(cx, 18.7, cx + 1.6, 17.5); g.strokeStyle = '#7a2a1e'; g.lineWidth = 0.6; g.stroke();
  }
  if (p.biyik) { for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx, 16.9); g.quadraticCurveTo(cx + s * 2, 16.3, cx + s * 3.2, 17.8); g.strokeStyle = p.biyik; g.lineWidth = 0.8; g.stroke(); } }
  }
  sapka(g, cx, p);
  g.restore();
  if (arka) sirtTakimi();
}

export function sapka(g, cx, p) {
  if (p.sapka === 'bork') {
    // keçe tepe + kürk kenar (Temür'ün börkü), tepede altın düğme
    g.beginPath(); g.moveTo(cx - 6.4, 8.4); g.quadraticCurveTo(cx - 6.2, 1.6, cx + 0.6, 0.9); g.quadraticCurveTo(cx + 6.8, 1.4, cx + 6.4, 8.4); g.closePath();
    boya(g, dai(g, cx - 2, 2.6, 0.5, 8, [ton(p.sapkaRenk, 0.25), p.sapkaRenk, ton(p.sapkaRenk, -0.35)]));
    cizgi(g, cx, 1.4, cx - 0.4, 7.6, ton(p.sapkaRenk, -0.35), 0.4);
    daire(g, cx + 0.4, 1.1, 0.9); boya(g, dai(g, cx, 0.8, 0, 1, ['#fff2c0', '#c9932e']), OL, 0.3);
    kurk(g, cx - 7.4, cx + 7.4, 8.6, 3.2, p.kurkRenk, 1.25);
  } else if (p.sapka === 'takke') {
    g.beginPath(); g.moveTo(cx - 6.2, 8.6); g.quadraticCurveTo(cx, 2.8, cx + 6.2, 8.6); g.closePath();
    boya(g, dog(g, 0, 3, 0, 8.6, [ton(p.sapkaRenk, 0.2), p.sapkaRenk, ton(p.sapkaRenk, -0.3)]));
    g.beginPath(); g.moveTo(cx - 5.8, 7.6); g.quadraticCurveTo(cx, 6.2, cx + 5.8, 7.6); g.strokeStyle = p.kenar; g.lineWidth = 0.7; g.stroke();
  } else if (p.sapka === 'yazma') {
    g.beginPath(); g.moveTo(cx - 7.2, 15.6); g.quadraticCurveTo(cx - 8, 3, cx, 2.6); g.quadraticCurveTo(cx + 8, 3, cx + 7.2, 15.6);
    g.quadraticCurveTo(cx + 5.2, 9.2, cx, 8.8); g.quadraticCurveTo(cx - 5.2, 9.2, cx - 7.2, 15.6); g.closePath();
    boya(g, dog(g, 0, 2.6, 0, 15, [ton(p.sapkaRenk, 0.2), p.sapkaRenk, ton(p.sapkaRenk, -0.25)]));
    for (let i = 0; i < 7; i++) { const a = -2.6 + i * 0.36; daire(g, cx + Math.cos(a) * 6.2, 9.4 + Math.sin(a) * 5.4, 0.45); g.fillStyle = p.kenar; g.fill(); }
  } else if (p.sapka === 'none') {
    g.beginPath(); g.moveTo(cx - 6.8, 12); g.quadraticCurveTo(cx - 7.4, 4.6, cx, 4.8); g.quadraticCurveTo(cx + 7.4, 4.6, cx + 6.8, 12);
    g.quadraticCurveTo(cx + 3, 7.6, cx - 1, 8.6); g.quadraticCurveTo(cx - 4.6, 9, cx - 6.8, 12); g.closePath();
    boya(g, dog(g, 0, 4.6, 0, 12, [ton(p.sac, 0.25), p.sac]));
  } else if (p.sapka === 'kel') {
    // Keloğlan: saçsız, parlayan tepe
    elips(g, cx - 1.8, 7.8, 2.2, 1.1, -0.3); g.fillStyle = 'rgba(255,248,230,0.55)'; g.fill();
  } else if (p.sapka === 'kece') {
    // ak keçe külah (Dede Korkut, aksakallar)
    g.beginPath(); g.moveTo(cx - 6.8, 8.8); g.quadraticCurveTo(cx - 5, -0.4, cx + 1.4, -0.6); g.quadraticCurveTo(cx + 6.4, 0.6, cx + 6.8, 8.8); g.closePath();
    boya(g, dog(g, cx - 6, 0, cx + 7, 0, [ton(p.sapkaRenk, 0.12), p.sapkaRenk, ton(p.sapkaRenk, -0.22)]));
    kutu(g, cx - 7.2, 7.4, 14.4, 2.4, 1.1); boya(g, dog(g, 0, 7.4, 0, 9.8, [ton(p.kenar, 0.2), p.kenar, ton(p.kenar, -0.3)]), OL, 0.4);
  }
}

/* ---------------- Dede Korkut — kutu 39×48: ak sakal, ak keçe külah, mavi cüppe, elinde kopuz ---------------- */
export const KORKUT_P = { cuppe: '#2f4f7a', ic: '#e9e6dc', kenar: '#c9a24a', sapkaRenk: '#efe8d8', sakal: '#f4f1ea', ten: TEN, kopuz: true };

export function kopuz(g, x, y, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.rotate(0.22);
  kutu(g, -0.8, -13, 1.6, 12, 0.6); boya(g, dog(g, -1, 0, 1, 0, ['#a8703a', '#6b4423']), OL, 0.35);   // sap
  kutu(g, -1.4, -15.2, 2.8, 3, 0.8); boya(g, '#5a3a20', OL, 0.35);                                        // burgu başı
  for (const k of [-1, 1]) { cizgi(g, k * 1.4, -14.4, k * 2.4, -14.6, '#3a2414', 0.5); }
  g.beginPath(); g.moveTo(0, -2.4); g.bezierCurveTo(4.6, -2, 5.2, 5, 0, 6.4); g.bezierCurveTo(-5.2, 5, -4.6, -2, 0, -2.4); g.closePath();
  boya(g, dai(g, -1.4, 0.4, 0.4, 6.4, ['#d89a58', '#9a6a3a', '#5a3a1c']));                                 // tekne
  elips(g, 0, 2.4, 2.3, 2.2); boya(g, dai(g, 0, 2, 0, 2.4, ['#f2e6c8', '#cdb88e']), OL, 0.3);              // deri kapak
  for (const k of [-0.5, 0.5]) cizgi(g, k, -13.6, k * 1.4, 4.4, 'rgba(250,240,210,0.85)', 0.2);         // teller
  g.restore();
}

export function korkut(g, p = KORKUT_P) {
  const cx = 17;
  yerGolgesi(g, cx + 2, 46.9, 11, 1.8, 0.3);
  // cüppe (yere kadar, hafif genişleyen)
  g.beginPath(); g.moveTo(cx - 6.6, 20.6); g.quadraticCurveTo(cx, 18.8, cx + 6.6, 20.6); g.quadraticCurveTo(cx + 10, 30, cx + 10.4, 45.6);
  g.quadraticCurveTo(cx, 47.2, cx - 10.4, 45.6); g.quadraticCurveTo(cx - 10, 30, cx - 6.6, 20.6); g.closePath();
  boya(g, hacim(g, cx - 10, cx + 10, p.cuppe, 0.16, -0.34));
  // iç entari (önden görünen ak şerit) ve altın kenar
  g.beginPath(); g.moveTo(cx - 2.6, 24); g.lineTo(cx + 2.6, 24); g.lineTo(cx + 3.8, 46.3); g.lineTo(cx - 3.8, 46.3); g.closePath(); boya(g, dog(g, cx - 3, 0, cx + 3, 0, [p.ic, ton(p.ic, -0.15)]), OL, 0.4);
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 2.6, 24); g.lineTo(cx + s * 3.8, 46.3); g.strokeStyle = p.kenar; g.lineWidth = 0.75; g.stroke(); }
  g.beginPath(); g.moveTo(cx - 10.2, 45.2); g.quadraticCurveTo(cx, 46.8, cx + 10.2, 45.2); g.strokeStyle = p.kenar; g.lineWidth = 0.9; g.stroke();
  // kuşak
  kutu(g, cx - 7.6, 30, 15.2, 2.4, 0.8); boya(g, dog(g, 0, 30, 0, 32.4, ['#e6c46a', '#c9a24a', '#8a6a2a']), OL, 0.4);
  // sol kol (yanda) ve el
  kapsul(g, cx - 6.4, 22.6, cx - 8.4, 33.2, 2.7); boya(g, hacim(g, cx - 11, cx - 4, p.cuppe, 0.16, -0.32));
  daire(g, cx - 8.4, 34.8, 1.8); boya(g, p.ten, OL, 0.4);
  // sakal (göğse dalga dalga inen)
  g.beginPath(); g.moveTo(cx - 5.4, 15.4); g.quadraticCurveTo(cx - 6, 22, cx - 2.6, 27.4); g.quadraticCurveTo(cx - 1, 25.8, cx, 30.2);
  g.quadraticCurveTo(cx + 1, 25.8, cx + 2.6, 27.4); g.quadraticCurveTo(cx + 6, 22, cx + 5.4, 15.4); g.closePath();
  boya(g, dog(g, 0, 15, 0, 30, [p.sakal, ton(p.sakal, -0.14)]), OL, 0.45);
  g.strokeStyle = 'rgba(160,150,140,0.5)'; g.lineWidth = 0.3;
  for (const s of [-2.6, -0.9, 0.9, 2.6]) { g.beginPath(); g.moveTo(cx + s, 18.6); g.quadraticCurveTo(cx + s * 1.25, 23, cx + s * 0.7, 27); g.stroke(); }
  // sağ kol kopuzu tutuyor
  if (p.kopuz) kopuz(g, cx + 12.4, 31, 1);
  else { kapsul(g, cx + 11.2, 12, cx + 11.6, 46.4, 0.95); boya(g, dog(g, cx + 10, 0, cx + 13, 0, ['#a8703a', '#5a3a20']), OL, 0.4); elips(g, cx + 11.2, 11.4, 1.7, 1.3); boya(g, '#7a5230', OL, 0.4); }
  kapsul(g, cx + 6.4, 22.6, cx + 10, 30.6, 2.7); boya(g, hacim(g, cx + 4, cx + 13, p.cuppe, 0.16, -0.32));
  daire(g, cx + 10.6, 31.6, 1.8); boya(g, p.ten, OL, 0.4);
  // baş
  for (const x of [cx - 6.4, cx + 6.4]) { elips(g, x, 13.6, 1.4, 1.9); boya(g, ton(p.ten, -0.06), OL, 0.4); }
  elips(g, cx, 13, 6.3, 6.6); boya(g, dai(g, cx - 2, 11, 1, 8, [ton(p.ten, 0.12), p.ten, ton(p.ten, -0.18)]), OL, 0.55);
  // bilge bakış: hafif kısık gözler, ak gür kaşlar, ak bıyık
  for (const s of [-1, 1]) {
    elips(g, cx + s * 2.6, 13.4, 1.05, 0.8); boya(g, '#3a2414', null); daire(g, cx + s * 2.6 - 0.35, 13.1, 0.28); g.fillStyle = '#fff'; g.fill();
    g.beginPath(); g.moveTo(cx + s * 1.2, 11.6); g.quadraticCurveTo(cx + s * 2.8, 10.4, cx + s * 4.6, 11.8); g.strokeStyle = p.sakal; g.lineWidth = 1.1; g.stroke();
    cizgi(g, cx + s * 3.8, 15.2, cx + s * 4.8, 14.6, 'rgba(140,90,60,0.35)', 0.3);
  }
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx, 16.3); g.quadraticCurveTo(cx + s * 2.4, 15.5, cx + s * 4, 17.6); g.quadraticCurveTo(cx + s * 2.2, 17.2, cx, 17.2); g.closePath(); boya(g, p.sakal, OL, 0.3); }
  g.beginPath(); g.moveTo(cx - 0.2, 13.9); g.quadraticCurveTo(cx + 1.1, 15.4, cx - 0.2, 15.9); g.strokeStyle = ton(p.ten, -0.4); g.lineWidth = 0.45; g.stroke();
  sapka(g, cx, { sapka: 'kece', sapkaRenk: p.sapkaRenk, kenar: p.kenar });
}

/* ---------------- Bozbörü yavrusu — kutu 33×33, önden oturuş ---------------- */
const BOZ = { sirt: '#8d8d86', acik: '#b4b2a8', ak: '#ece8dc', koyu: '#5c5b56', goz: '#e0a020' };
export function yavru(g, k = BOZ) {
  const cx = 16.5;
  yerGolgesi(g, cx, 31.6, 10, 1.6, 0.3);
  // kuyruk (sağdan öne kıvrılır)
  g.beginPath(); g.moveTo(22, 27.6); g.quadraticCurveTo(31.4, 27.2, 30.2, 19.6); g.quadraticCurveTo(29.2, 16.6, 27.2, 17.4);
  g.quadraticCurveTo(28.4, 24.6, 21.6, 24.8); g.closePath(); boya(g, dog(g, 22, 17, 31, 28, [k.acik, k.sirt, k.koyu]));
  g.beginPath(); g.moveTo(27.2, 17.4); g.quadraticCurveTo(29.6, 16.4, 30.2, 19.6); g.quadraticCurveTo(29, 19.2, 27.8, 19.8); g.closePath(); boya(g, k.ak, null);
  // gövde (oturan armut)
  egri(g, [cx - 7.6, 30.6, cx - 8, 23, cx - 4.6, 17.6, cx, 16.8, cx + 4.6, 17.6, cx + 8, 23, cx + 7.6, 30.6, cx, 31.2]);
  boya(g, dai(g, cx - 2, 20, 1, 12, [k.acik, k.sirt, k.koyu]));
  // göğüs tüyü
  egri(g, [cx - 3.6, 20, cx, 18.6, cx + 3.6, 20, cx + 3.2, 25.6, cx, 28.4, cx - 3.2, 25.6]); boya(g, dog(g, 0, 18, 0, 28, ['#ffffff', k.ak]), null);
  g.strokeStyle = 'rgba(150,140,120,0.5)'; g.lineWidth = 0.3; for (const s of [-1.6, 0, 1.6]) { g.beginPath(); g.moveTo(cx + s, 21.4); g.lineTo(cx + s * 0.6, 25.6); g.stroke(); }
  // ön patiler
  for (const s of [-1, 1]) {
    kapsul(g, cx + s * 3, 24.4, cx + s * 3.2, 29.6, 1.9); boya(g, hacim(g, cx + s * 3 - 2, cx + s * 3 + 2, k.acik, 0.15, -0.25));
    elips(g, cx + s * 3.3, 30.4, 2.4, 1.3); boya(g, dog(g, 0, 29, 0, 31.6, [k.ak, ton(k.ak, -0.2)]), OL, 0.45);
    for (const t of [-0.8, 0.8]) cizgi(g, cx + s * 3.3 + t, 29.8, cx + s * 3.3 + t, 31.2, 'rgba(90,80,70,0.6)', 0.25);
  }
  // kulaklar
  for (const s of [-1, 1]) {
    cokgen(g, [cx + s * 2.8, 6.4, cx + s * 8.6, 0.6, cx + s * 8.8, 8.6]); boya(g, dog(g, 0, 1, 0, 9, [k.sirt, k.koyu]));
    cokgen(g, [cx + s * 4.4, 6.4, cx + s * 8, 2.6, cx + s * 7.8, 7.6]); boya(g, '#d9a59a', null);
  }
  // baş
  egri(g, [cx - 8.6, 12.6, cx - 6.6, 5.4, cx, 4.2, cx + 6.6, 5.4, cx + 8.6, 12.6, cx + 5.6, 17.4, cx, 18.6, cx - 5.6, 17.4]);
  boya(g, dai(g, cx - 2, 8, 1, 11, [k.acik, k.sirt, ton(k.sirt, -0.15)]));
  // yanak tüyleri (ak), alında koyu maske
  for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 8.4, 12.4); g.lineTo(cx + s * 9.6, 14.8); g.lineTo(cx + s * 7.8, 14.6); g.lineTo(cx + s * 8.6, 16.4); g.lineTo(cx + s * 5.4, 16.8); g.closePath(); boya(g, k.ak, null); }
  g.beginPath(); g.moveTo(cx - 4.6, 6.6); g.quadraticCurveTo(cx, 4.6, cx + 4.6, 6.6); g.quadraticCurveTo(cx + 1.4, 9.4, cx, 11.6); g.quadraticCurveTo(cx - 1.4, 9.4, cx - 4.6, 6.6); g.closePath();
  g.fillStyle = 'rgba(70,68,62,0.45)'; g.fill();
  // ağız bölgesi
  egri(g, [cx - 4.2, 14.4, cx - 2.8, 11.6, cx, 11.2, cx + 2.8, 11.6, cx + 4.2, 14.4, cx + 2.4, 17.4, cx, 17.8, cx - 2.4, 17.4]); boya(g, dog(g, 0, 11, 0, 18, ['#ffffff', k.ak]), OL, 0.35);
  // gözler (kehribar)
  goz(g, cx - 3.4, 10.3, 1.7, k.goz, 0.2); goz(g, cx + 3.4, 10.3, 1.7, k.goz, -0.2);
  // burun ve ağız
  g.beginPath(); g.moveTo(cx - 1.7, 13.2); g.quadraticCurveTo(cx, 12.4, cx + 1.7, 13.2); g.quadraticCurveTo(cx + 0.6, 15, cx, 15.1); g.quadraticCurveTo(cx - 0.6, 15, cx - 1.7, 13.2); g.closePath();
  boya(g, dai(g, cx - 0.5, 13.2, 0, 1.8, ['#5a5a5a', '#1a1a1a']), null); daire(g, cx - 0.6, 13.3, 0.32); g.fillStyle = 'rgba(255,255,255,0.7)'; g.fill();
  g.beginPath(); g.moveTo(cx, 15.1); g.lineTo(cx, 16); g.moveTo(cx - 1.6, 16.2); g.quadraticCurveTo(cx, 17, cx + 1.6, 16.2); g.strokeStyle = '#3a2a22'; g.lineWidth = 0.4; g.stroke();
}

/* ---------------- Bozbörü (büyümüş kurt) — kutu 81×39, yandan, başı solda ---------------- */
// Orta çizgi + kalınlıklardan uzuv: [x, y, yarıKalınlık] eklemleri
function uzuv(g, e) {
  const L = [], R = [];
  for (let i = 0; i < e.length; i++) {
    const [x, y, w] = e[i], [x0, y0] = e[Math.max(0, i - 1)], [x1, y1] = e[Math.min(e.length - 1, i + 1)];
    const a = Math.atan2(y1 - y0, x1 - x0) + Math.PI / 2;
    L.push([x + Math.cos(a) * w, y + Math.sin(a) * w]); R.push([x - Math.cos(a) * w, y - Math.sin(a) * w]);
  }
  const p = L.concat(R.reverse()).flat(); egri(g, p);
}
function pati(g, x, y, c) { elips(g, x, y, 2.9, 1.25); boya(g, dog(g, 0, y - 1.2, 0, y + 1.2, [ton(c, 0.1), ton(c, -0.25)]), OL, 0.4); for (const t of [-1, 0.2]) cizgi(g, x + t - 0.6, y - 0.2, x + t - 0.6, y + 1, 'rgba(40,30,25,0.55)', 0.25); }
export function kurt(g, k = BOZ) {
  yerGolgesi(g, 42, 37.9, 31, 1.5, 0.3);
  const uzak = ton(k.sirt, -0.25);
  // uzak bacaklar (gölgede)
  uzuv(g, [[28, 19, 3.2], [29, 27, 2.1], [28.8, 33, 1.6], [27.4, 36.4, 1.5]]); boya(g, dog(g, 0, 18, 0, 37, [uzak, ton(uzak, -0.15)]));
  pati(g, 26.2, 37, uzak);
  uzuv(g, [[59, 17, 4.6], [61.6, 25.4, 2.8], [66.4, 30.6, 1.7], [64.6, 36.4, 1.5]]); boya(g, dog(g, 0, 16, 0, 37, [uzak, ton(uzak, -0.15)]));
  pati(g, 63.4, 37, uzak);
  // kuyruk: gür, uçları tüylü, ucu koyu
  g.beginPath(); g.moveTo(65.6, 12.6);
  g.bezierCurveTo(74.6, 11, 80.4, 18, 78.8, 27.4);
  for (let i = 0; i < 5; i++) { const t = i / 4, x = 78.8 - t * 4.4, y = 27.4 + Math.sin(t * 3) * 3.4 + t * 1.6; g.quadraticCurveTo(x + 1.6, y + 2, x - 0.6, y + 1.2); }
  g.bezierCurveTo(73.8, 26, 72.6, 20, 66.4, 19.2); g.closePath();
  boya(g, dog(g, 66, 12, 76, 32, [k.acik, k.sirt, ton(k.sirt, -0.2)]));
  g.beginPath(); g.moveTo(78.6, 26); g.quadraticCurveTo(79, 31, 75.2, 32.4); g.quadraticCurveTo(76, 29.2, 75, 27.8); g.closePath(); g.fillStyle = '#2e2c28'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.3)'; g.lineWidth = 0.3; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(69 + i * 1.6, 14 + i * 1.6); g.quadraticCurveTo(72 + i * 1.4, 17 + i * 2, 71 + i * 1.6, 21 + i * 1.6); g.stroke(); }
  // gövde: derin göğüs, içe çekik bel, yuvarlak sağrı
  g.beginPath();
  g.moveTo(14.4, 9.6); g.bezierCurveTo(19, 8.2, 22, 9.4, 25, 10.6);
  g.bezierCurveTo(36, 10.4, 50, 12.4, 58, 11.6); g.bezierCurveTo(64, 11, 69, 13, 68.8, 17.6);
  g.bezierCurveTo(68.6, 21.4, 64.6, 23.4, 59.6, 22.6);
  g.bezierCurveTo(54, 21.6, 48, 22.4, 42, 24.8); g.bezierCurveTo(36, 27.2, 29, 28.6, 24.2, 27);
  g.bezierCurveTo(19.4, 25.4, 15.8, 22, 14.2, 17.2); g.closePath();
  boya(g, dog(g, 0, 9.6, 0, 28, [ton(k.sirt, -0.12), k.sirt, k.acik, k.ak]));
  // sırtta koyu eyer, karında ak tüy saçağı
  g.beginPath(); g.moveTo(22, 11); g.bezierCurveTo(36, 9.6, 52, 12, 64, 12.4); g.bezierCurveTo(54, 15.4, 38, 14.2, 24, 15.4); g.closePath(); g.fillStyle = 'rgba(52,50,46,0.55)'; g.fill();
  g.beginPath(); g.moveTo(25, 26.6);
  for (let x = 25, i = 0; x < 55; x += 1.6, i++) { const yb = 26.6 - (x - 25) * 0.16; g.quadraticCurveTo(x + 0.5, yb + 0.7 + (i % 3) * 0.25, x + 1.6, yb - 0.1); }
  g.lineTo(55, 22); g.lineTo(26, 24.2); g.closePath(); g.fillStyle = 'rgba(236,232,220,0.7)'; g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.32)'; g.lineWidth = 0.32;
  for (let x = 30; x < 62; x += 3) { g.beginPath(); g.moveTo(x, 16.4 + Math.sin(x) * 0.6); g.quadraticCurveTo(x + 1, 17.8, x + 2.2, 18.6); g.stroke(); }
  // ön (yakın) bacaklar: omuz-dirsek-bilek; arka bacak: kalça-diz-topuk
  uzuv(g, [[23.4, 17, 4.4], [24.6, 26.6, 2.5], [24, 32.8, 1.75], [22.6, 36.4, 1.6]]); boya(g, dog(g, 19, 0, 28, 0, [k.acik, k.sirt, ton(k.sirt, -0.2)]));
  pati(g, 21.4, 37.1, k.acik);
  elips(g, 61, 17.6, 6.6, 6, -0.3); boya(g, dai(g, 59.4, 14.6, 1, 8, [k.acik, k.sirt, ton(k.sirt, -0.1)]), null);
  g.beginPath(); g.moveTo(55.6, 21.4); g.quadraticCurveTo(60.8, 24.6, 66.6, 20.8); g.strokeStyle = 'rgba(40,36,32,0.45)'; g.lineWidth = 0.4; g.stroke();
  uzuv(g, [[60.4, 21, 3.6], [63.2, 26.4, 2.6], [67.6, 31, 1.75], [65.4, 36.4, 1.55]]); boya(g, dog(g, 59, 0, 69, 0, [k.acik, k.sirt, ton(k.sirt, -0.2)]));
  pati(g, 64.2, 37.1, k.acik);
  // boyun yelesi (tırtıklı, gür)
  g.beginPath(); g.moveTo(14.6, 8.6); g.bezierCurveTo(20, 6.6, 26, 9.6, 27, 15);
  const yele = [[27.4, 18], [25.4, 19.2], [26.4, 21.8], [24, 22.4], [24.4, 25.4], [21.4, 24.6], [20.8, 27.2], [18.4, 24.8], [16.4, 26], [16, 22.6], [13.2, 21.4]];
  for (const [x, y] of yele) g.lineTo(x, y);
  g.quadraticCurveTo(11, 16, 14.6, 8.6); g.closePath();
  boya(g, dog(g, 12, 7, 26, 26, [k.acik, k.sirt, k.ak]));
  g.strokeStyle = 'rgba(70,66,60,0.45)'; g.lineWidth = 0.35; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(19 + i * 1.8, 11 + i); g.quadraticCurveTo(21 + i * 1.6, 16 + i, 19.6 + i * 1.4, 21 + i); g.stroke(); }
  // kulaklar (dik, uyanık)
  cokgen(g, [10.6, 7.6, 12.2, 1.4, 15.4, 7.2]); boya(g, dog(g, 0, 1.4, 0, 7.6, [k.koyu, ton(k.sirt, -0.1)]));
  cokgen(g, [13.2, 7.4, 15.8, 0.4, 18.6, 7.8]); boya(g, dog(g, 0, 0.4, 0, 7.8, [k.koyu, k.sirt]));
  cokgen(g, [14.6, 7, 15.8, 2.6, 17.2, 7]); boya(g, '#c99a90', null);
  // baş: alın, uzun burun, güçlü çene
  g.beginPath(); g.moveTo(18.6, 9); g.bezierCurveTo(20, 13, 19, 16.4, 15.6, 17.8);
  g.bezierCurveTo(12, 18.6, 7, 18, 3.2, 16.8); g.quadraticCurveTo(0.4, 16, 0.8, 14.2); g.quadraticCurveTo(1.2, 12.8, 3, 12.4);
  g.bezierCurveTo(5.6, 11.8, 8, 10.4, 10, 8.6); g.bezierCurveTo(12.6, 6.6, 16.4, 6.8, 18.6, 9); g.closePath();
  boya(g, dog(g, 0, 7, 0, 18.4, [k.sirt, k.acik, k.ak]));
  g.beginPath(); g.moveTo(16.6, 8.6); g.quadraticCurveTo(11.6, 9.4, 7.2, 11.8); g.quadraticCurveTo(11.6, 12.6, 15.8, 12.6); g.closePath(); g.fillStyle = 'rgba(56,54,50,0.5)'; g.fill();
  g.beginPath(); g.moveTo(2.6, 15.9); g.quadraticCurveTo(6.4, 16.9, 10.6, 15.9); g.strokeStyle = '#2a2420'; g.lineWidth = 0.5; g.stroke();
  elips(g, 1.6, 13.6, 1.45, 1.15); boya(g, dai(g, 1.2, 13.2, 0, 1.6, ['#5a5a5a', '#111']), null); daire(g, 1.2, 13.2, 0.3); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fill();
  g.beginPath(); g.moveTo(9.4, 11.6); g.quadraticCurveTo(11.2, 10, 13.2, 11.1); g.quadraticCurveTo(11.2, 12.8, 9.4, 11.6); g.closePath(); boya(g, k.goz, OL, 0.35);
  daire(g, 11.3, 11.3, 0.55); g.fillStyle = '#120a04'; g.fill(); daire(g, 10.9, 11, 0.22); g.fillStyle = '#fff'; g.fill();
  cizgi(g, 9.2, 10.4, 13.4, 9.9, 'rgba(40,36,32,0.6)', 0.4);
  g.beginPath(); g.moveTo(15, 15.4); g.lineTo(18.4, 17.8); g.lineTo(15.6, 17.6); g.lineTo(16.8, 19.8); g.lineTo(12.8, 17.6); g.closePath(); boya(g, k.ak, null);
}

/* ---------------- Oba halkı paletleri (eski piksel renklerinin aynısı) ---------------- */
export const OBA = {
  k_asci: { ...TEMUR_P, yay: false, kaftan: '#efe9dc', kenar: '#a8322a', kusak: '#a8322a', sapka: 'takke', sapkaRenk: '#a8322a', biyik: '#4a2e18' },
  k_coban: { ...TEMUR_P, yay: false, kaftan: '#4e7d3a', kenar: '#d8c8a0', kusak: '#8a5a2e', sapka: 'bork', sapkaRenk: '#e9e6dc', kurkRenk: '#a08868' },
  k_cocuk: { ...TEMUR_P, yay: false, kaftan: '#d0a84a', kenar: '#3f7fb5', kusak: '#3f7fb5', sapka: 'none', sac: '#3a2a1c' },
  k_tuccar: { ...TEMUR_P, yay: false, kaftan: '#c9a24a', kenar: '#2f5f8f', kusak: '#2f5f8f', sapka: 'kece', sapkaRenk: '#f2eee4', biyik: '#3a2414', sakal: '#4a3020' },
  k_demirci: { ...TEMUR_P, yay: false, kaftan: '#5c4a3a', kenar: '#8a5a2e', kusak: '#8a5a2e', sapka: 'takke', sapkaRenk: '#3a3a3a', biyik: '#1f140c', salvar: '#2a2420' },
};
export const ATA_P = { ...KORKUT_P, cuppe: '#3f5f3a', kenar: '#d8c8a0', kopuz: false };

/* ---------------- İnsan, yandan (sağa bakar; sola bakış aynalanır) — kutu 36×48, Tamga Yolu 2D yürüyüşü ----------------
   adim: 0 duruş, 1 ve 2 yürüme adımları (bacaklar açılır, kol karşı yöne sallanır). Aynı palet (TEMUR_P / OBA) kullanılır. */
export function insanYan(g, p = TEMUR_P, adim = 0) {
  const cx = 18.6;
  yerGolgesi(g, 18, 46.9, 8.6, 1.7, 0.3);
  const ac = adim === 1 ? 3.2 : adim === 2 ? -3.2 : 0;         // ön bacağın açılması
  const bob = adim ? -0.5 : 0;
  // sırttaki yay (arkada, sol yanda görünür) ve sadak
  if (p.yay) {
    g.beginPath(); g.moveTo(13.2, 16.6 + bob); g.quadraticCurveTo(5.4, 26.4, 12.4, 36.4 + bob);
    g.strokeStyle = OL; g.lineWidth = 2.1; g.stroke(); g.strokeStyle = '#a8703a'; g.lineWidth = 1.2; g.stroke();
    cizgi(g, 13.1, 16.9 + bob, 12.5, 36.1 + bob, 'rgba(240,230,210,0.8)', 0.3);
    g.save(); g.translate(13, 22 + bob); g.rotate(0.38);
    kutu(g, -2, -5.5, 4, 12.5, 1.5); boya(g, dog(g, -2, 0, 2, 0, ['#9a6a3a', '#6b4423', '#4a2e18']));
    for (let i = 0; i < 3; i++) { const ox = -1.1 + i * 1.1; cizgi(g, ox, -5.4, ox, -8.2, '#d8c8a0', 0.45); cokgen(g, [ox - 0.75, -9.4, ox + 0.75, -9.4, ox + 0.45, -7.2, ox - 0.45, -7.2]); boya(g, i === 1 ? '#e9e6dc' : '#b83a2b', OL, 0.3); }
    g.restore();
  }
  // bacaklar: arkadaki (koyu) önce, öndeki sonra
  const bacak = (x, koyu, kalk) => {
    const sal = koyu ? ton(p.salvar, -0.18) : p.salvar, cz = koyu ? ton(p.cizme, -0.18) : p.cizme;
    kapsul(g, 18, 34.5, x, 41.2 - kalk, 2.8); boya(g, hacim(g, x - 3, x + 3, sal, 0.14, -0.3));
    g.beginPath(); g.moveTo(x - 2.4, 40.6 - kalk); g.lineTo(x + 2.2, 40.6 - kalk); g.lineTo(x + 2.4, 44.6 - kalk);
    g.quadraticCurveTo(x + 5.6, 44.8 - kalk, x + 5.4, 47.2 - kalk); g.lineTo(x - 2.6, 47.2 - kalk); g.closePath();
    boya(g, dog(g, 0, 40.6, 0, 47.2, [ton(cz, 0.2), cz, ton(cz, -0.35)]));
    cizgi(g, x - 2.4, 41.2 - kalk, x + 2.2, 41.2 - kalk, ton(cz, -0.45), 0.6);
  };
  bacak(18 - ac, true, adim ? 0.6 : 0); bacak(18 + ac, false, 0);
  g.save(); g.translate(0, bob);
  // arkadaki kol
  const sal = adim === 1 ? -2.6 : adim === 2 ? 2.6 : 0;
  kapsul(g, 17.6, 22.6, 17.6 - sal, 30.6, 2.3); boya(g, ton(p.kaftan, -0.28));
  daire(g, 17.6 - sal, 32.4, 1.7); boya(g, ton(p.ten, -0.2), OL, 0.4);
  // etek: arkası geniş, önü kaytanlı
  g.beginPath(); g.moveTo(12.2, 29); g.lineTo(24, 29); g.quadraticCurveTo(26.4, 34.4, 26.2, 39.4);
  g.quadraticCurveTo(19, 41, 10.6, 39.6); g.quadraticCurveTo(10.8, 34, 12.2, 29); g.closePath();
  boya(g, hacim(g, 10.6, 26.4, p.kaftan, 0.14, -0.3));
  g.beginPath(); g.moveTo(24.2, 30); g.quadraticCurveTo(25.8, 34.6, 25.7, 39.2); g.strokeStyle = p.kenar; g.lineWidth = 0.9; g.stroke();
  g.beginPath(); g.moveTo(11, 39.1); g.quadraticCurveTo(19, 40.6, 25.8, 39.2); g.strokeStyle = p.kenar; g.lineWidth = 0.8; g.stroke();
  // gövde
  g.beginPath(); g.moveTo(13.4, 20.4); g.quadraticCurveTo(18.6, 19, 23, 20.6); g.quadraticCurveTo(24.8, 23, 24.2, 30.4);
  g.lineTo(12.4, 30.4); g.quadraticCurveTo(11.6, 23.4, 13.4, 20.4); g.closePath();
  boya(g, hacim(g, 11.8, 24.8, p.kaftan, 0.18, -0.3));
  g.beginPath(); g.moveTo(21.4, 20.2); g.quadraticCurveTo(23.6, 24.6, 24, 29.4); g.strokeStyle = p.kenar; g.lineWidth = 0.9; g.stroke();
  if (p.yay) { g.beginPath(); g.moveTo(14, 20.4); g.lineTo(22.8, 29.2); g.lineTo(23.4, 27.8); g.lineTo(15, 19.6); g.closePath(); boya(g, dog(g, 0, 20, 0, 29, ['#8a5a2e', '#5a3a1c']), OL, 0.35); }
  kutu(g, 11.8, 28.9, 13, 2.6, 0.8); boya(g, dog(g, 0, 28.9, 0, 31.5, [ton(p.kusak, 0.3), p.kusak, ton(p.kusak, -0.35)]), OL, 0.45);
  kutu(g, 21.8, 28.5, 2.6, 3.4, 0.6); boya(g, dog(g, 0, 28.5, 0, 31.9, ['#fff2c0', '#c9932e']), OL, 0.35);
  // öndeki kol
  kapsul(g, 18.4, 22.4, 18.4 + sal, 30.8, 2.5); boya(g, hacim(g, 15.5, 21.5 + sal, p.kaftan, 0.16, -0.32));
  g.beginPath(); g.moveTo(16 + sal, 30.5); g.lineTo(20.8 + sal, 30.5); g.strokeStyle = p.kenar; g.lineWidth = 0.9; g.stroke();
  daire(g, 18.4 + sal, 32.7, 1.85); boya(g, dai(g, 17.9 + sal, 32.2, 0, 2, [ton(p.ten, 0.15), p.ten, ton(p.ten, -0.2)]), OL, 0.4);
  // boyun ve baş (profil): burun sağda, kulak ortada, saç ensede
  kutu(g, 16.6, 17.4, 3.8, 3.4, 1); boya(g, ton(p.ten, -0.18), OL, 0.35);
  g.beginPath(); g.moveTo(cx - 6.2, 12.6); g.quadraticCurveTo(cx - 6.4, 6.4, cx, 6.3); g.quadraticCurveTo(cx + 5.4, 6.4, cx + 6, 11.6);
  g.quadraticCurveTo(cx + 7.6, 13.8, cx + 6.2, 14.8); g.quadraticCurveTo(cx + 6, 18.6, cx + 2.4, 19.6); g.quadraticCurveTo(cx - 4.6, 20.4, cx - 6.2, 12.6); g.closePath();
  boya(g, dai(g, cx + 1.6, 11, 1, 9, [ton(p.ten, 0.14), p.ten, ton(p.ten, -0.16)]), OL, 0.55);
  // saç (ense ve şakak)
  g.beginPath(); g.moveTo(cx - 6.3, 9.2); g.quadraticCurveTo(cx - 7.4, 15.4, cx - 4.4, 18.2); g.quadraticCurveTo(cx - 3, 14, cx - 0.6, 9.4); g.closePath(); boya(g, p.sac, null);
  // kulak: küçük, içinde kıvrım (göz gibi okunmasın diye dolu ve gölgeli)
  elips(g, cx - 2.3, 14, 1.05, 1.55); boya(g, ton(p.ten, -0.12), OL, 0.35);
  g.beginPath(); g.arc(cx - 2.1, 14, 0.6, -1.9, 1.9); g.strokeStyle = ton(p.ten, -0.42); g.lineWidth = 0.35; g.stroke();
  g.beginPath(); g.moveTo(cx + 2.2, 11); g.quadraticCurveTo(cx + 3.6, 10.2, cx + 5, 10.8); g.strokeStyle = p.sac; g.lineWidth = 0.75; g.stroke();
  goz(g, cx + 3.5, 13.2, 1.25, '#3a2414', 1);
  elips(g, cx + 3.6, 16, 1.2, 0.7); g.fillStyle = 'rgba(220,90,70,0.28)'; g.fill();
  if (p.sakal) {
    g.beginPath(); g.moveTo(cx - 0.6, 16.2); g.quadraticCurveTo(cx + 1.4, 22.4, cx + 5.2, 17.8); g.quadraticCurveTo(cx + 3, 18.4, cx - 0.6, 16.2); boya(g, p.sakal, OL, 0.35);
  } else { g.beginPath(); g.moveTo(cx + 4.2, 17.6); g.quadraticCurveTo(cx + 5.2, 17.9, cx + 5.8, 17.3); g.strokeStyle = '#7a2a1e'; g.lineWidth = 0.6; g.stroke(); }
  if (p.biyik) { g.beginPath(); g.moveTo(cx + 6, 16.4); g.quadraticCurveTo(cx + 4.4, 16.6, cx + 3.4, 17.8); g.strokeStyle = p.biyik; g.lineWidth = 0.8; g.stroke(); }
  sapka(g, cx, p);
  g.restore();
}
