// Sahne arka planları — menü, savaş, bölüm sonu ve final manzaraları (Mr. Anduv! görsel kalite tabanı, A7).
// Katmanlı: gök degradesi → Kuş Yolu ve yıldızlar → ay/güneş haleli → üç sıra dağ (karlı tepe, yüz gölgesi, kenar ışığı,
// aralarda pus) → bölgeye özgü orta plan (otağ obası, kayın ormanı, İdil suyu, Ural çamları, Kızılkum tepeleri,
// Ergenekon mağarası, Altay balbalları) → zemin (ot, taş, çiçek) → kamp ateşi ışığı → kenar karartması.
// Saf tuval çizimi: g bağlamı oyunun mantıksal koordinatındadır (y0 = -OFS üst, y1 = 640+OFS alt).
import { ton, daire, elips, egri, dog, dai, cizgi, tohum } from './kalem.js';

export const TEMA = {
  // Ana menü: Altay eteğinde gece, uzakta oba
  Menu: { gok: ['#070a1c', '#0f1532', '#28244a', '#5a3a3e'], yildiz: 140, kusyolu: true, ay: true,
    dag: [['#3a4166', true], ['#262a48', true], ['#1a1b30', false]], pus: '#3a3458', ozel: 'oba',
    zemin: ['#3b2a16', '#24170c', '#120d08'], ot: '#6a5a30' },
  // Altınorda Otağı ve bozkır: akşam kızıllığı
  Otag: { gok: ['#1b2246', '#463a68', '#b0604c', '#f0a860'], yildiz: 30, gunes: true,
    dag: [['#7a6088', true], ['#55466c', true], ['#3a3050', false]], pus: '#c07a6a', ozel: 'oba',
    zemin: ['#8a7a3a', '#5a4a22', '#24170c'], ot: '#c8b060' },
  Orman: { gok: ['#0c1812', '#1d3a26', '#4f7a4a', '#b8c890'], yildiz: 0,
    dag: [['#5a7a5a', false], ['#3a5a3e', false]], pus: '#8aa880', ozel: 'orman',
    zemin: ['#4a6a2e', '#2a401c', '#0e1a0c'], ot: '#7aa04a' },
  Idil: { gok: ['#0e2a3a', '#2f5f6e', '#8ab8b4', '#efdcaa'], yildiz: 12, ay: true,
    dag: [['#6a8a94', false], ['#4a6a74', false]], pus: '#a8c8c0', ozel: 'idil',
    zemin: ['#7a8f4a', '#4a5f2a', '#0e2229'], ot: '#a8b860' },
  Ural: { gok: ['#16243a', '#3d5a78', '#8fb0c8', '#e4eef6'], yildiz: 0,
    dag: [['#8aa2bc', true], ['#5d7a94', true], ['#3a5470', true]], pus: '#c8d8e6', ozel: 'ural',
    zemin: ['#f2f6fa', '#c4d2de', '#1c2a3a'], ot: '#ffffff', kar: true },
  Kizilkum: { gok: ['#2e1830', '#7a3430', '#d8703a', '#f8cc78'], yildiz: 8, gunes: true,
    dag: [['#a0604a', false], ['#7a4434', false]], pus: '#f0a868', ozel: 'kum',
    zemin: ['#e6bc74', '#b07a3a', '#3a2410'], ot: '#f6d79a' },
  Ergenekon: { magara: true, ozel: 'ergenekon', zemin: ['#3a302a', '#221c18', '#0a0806'], ot: '#5a4a40' },
  Altay: { gok: ['#0b0a1c', '#2a2244', '#6a4a7a', '#c88a86'], yildiz: 110, kusyolu: true, ay: true,
    dag: [['#6a5a8a', true], ['#463a64', true], ['#2c2440', true]], pus: '#8a6a94', ozel: 'altay',
    zemin: ['#4a4058', '#2a2436', '#0d0b14'], ot: '#7a6a8a' },
  // Final: Altay'da şafak
  Safak: { gok: ['#2c2440', '#6a4a7a', '#e08a60', '#f8d880'], yildiz: 25, gunes: true, isinlar: true,
    dag: [['#9a7aa0', true], ['#5a4a72', true], ['#2c2440', true]], pus: '#f0a878', ozel: 'altay',
    zemin: ['#3a3048', '#24202e', '#100c16'], ot: '#8a6a7a' },
};
// Bölüm sonu gecesi: bölgenin gökü karartılır, yıldız ve ay çıkar
export function gece(t) {
  if (t.magara) return t;
  return { ...t, gok: t.gok.map((c, i) => ton(c, -0.55 + i * 0.08)), yildiz: Math.max(t.yildiz || 0, 90), ay: true, gunes: false,
    dag: t.dag.map(([c, k]) => [ton(c, -0.5), k]), pus: ton(t.pus, -0.55), zemin: t.zemin.map((c) => ton(c, -0.45)), ot: ton(t.ot, -0.4) };
}

const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

// ---------- gök ----------
function gok(g, w, y0, ufuk, st) { g.fillStyle = dog(g, 0, y0, 0, ufuk + 20, st); g.fillRect(0, y0, w, ufuk + 20 - y0); }

function yildizlar(g, w, y0, y1, n, kusyolu, r) {
  if (kusyolu) {
    // Kuş Yolu (Samanyolu): çapraz yumuşak bant ve sık toz
    g.save(); g.translate(w * 0.5, (y0 + y1) / 2); g.rotate(-0.55); g.scale(1, 0.2);
    g.fillStyle = dai(g, 0, 0, 0, w * 0.9, ['rgba(190,180,230,0.16)', 'rgba(150,140,200,0.07)', 'rgba(120,110,180,0)']);
    daire(g, 0, 0, w * 0.9); g.fill(); g.restore();
    for (let i = 0; i < 260; i++) {
      const t = r() * 2 - 1, k = (r() - 0.5) * 70 * (1 - Math.abs(t) * 0.5);
      const x = w * 0.5 + t * w * 0.8 * Math.cos(-0.55) - k * Math.sin(-0.55);
      const y = (y0 + y1) / 2 + t * w * 0.8 * Math.sin(-0.55) + k * Math.cos(-0.55);
      if (y < y0 || y > y1) continue;
      g.fillStyle = `rgba(230,225,255,${0.12 + r() * 0.3})`; g.fillRect(x, y, 0.5, 0.5);
    }
  }
  for (let i = 0; i < n; i++) {
    const x = r() * w, y = y0 + Math.pow(r(), 1.3) * (y1 - y0), b = r();
    const a = (1 - (y - y0) / (y1 - y0)) * 0.7 + 0.25;
    if (b > 0.9) {
      g.fillStyle = dai(g, x, y, 0, 3.5, [`rgba(255,250,230,${a * 0.6})`, 'rgba(255,250,230,0)']); daire(g, x, y, 3.5); g.fill();
      cizgi(g, x - 2.6, y, x + 2.6, y, `rgba(255,250,235,${a * 0.7})`, 0.3); cizgi(g, x, y - 2.6, x, y + 2.6, `rgba(255,250,235,${a * 0.7})`, 0.3);
    }
    daire(g, x, y, 0.25 + b * 0.55); g.fillStyle = `rgba(${240 + (b * 15) | 0},${236 + (r() * 18) | 0},255,${a})`; g.fill();
  }
}

// Hilal: ayrı tuvalde kesilip konur (gök boyanmaz); hale, ay denizleri, ince kenar ışığı
export function ay(g, x, y, r) {
  g.fillStyle = dai(g, x, y, r * 0.6, r * 4.5, ['rgba(243,230,200,0.28)', 'rgba(200,190,230,0.08)', 'rgba(200,190,230,0)']);
  daire(g, x, y, r * 4.5); g.fill();
  const K = 4, s = Math.ceil(r * 2 + 4), c = document.createElement('canvas'); c.width = c.height = s * K;
  const m = c.getContext('2d'); m.scale(K, K); const o = s / 2;
  daire(m, o, o, r); m.fillStyle = dai(m, o - r * 0.3, o - r * 0.3, 0, r * 1.3, ['#fffaf0', '#f3e6c8', '#c8b898']); m.fill();
  [[-0.35, 0.2, 0.22], [0.1, 0.45, 0.16], [-0.1, -0.35, 0.12], [-0.55, -0.15, 0.1]].forEach(([a, b, k]) => {
    daire(m, o + a * r, o + b * r, k * r); m.fillStyle = 'rgba(150,135,110,0.28)'; m.fill(); });
  m.globalCompositeOperation = 'destination-out';
  daire(m, o + r * 0.42, o - r * 0.24, r * 0.86); m.fillStyle = '#000'; m.fill();
  g.drawImage(c, x - o, y - o, s, s);
}

function gunes(g, x, y, r, isinlar, w) {
  g.fillStyle = dai(g, x, y, r * 0.5, r * 7, ['rgba(255,230,160,0.55)', 'rgba(255,190,120,0.18)', 'rgba(255,170,110,0)']);
  g.fillRect(x - r * 7, y - r * 7, r * 14, r * 14);
  if (isinlar) {
    g.save(); g.translate(x, y);
    for (let i = 0; i < 14; i++) {
      const a = Math.PI + (i + 0.5) * Math.PI / 14, d = w * 1.4;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - 0.04) * d, Math.sin(a - 0.04) * d); g.lineTo(Math.cos(a + 0.04) * d, Math.sin(a + 0.04) * d); g.closePath();
      g.fillStyle = dog(g, 0, 0, Math.cos(a) * d, Math.sin(a) * d, ['rgba(255,236,180,0.22)', 'rgba(255,236,180,0)']); g.fill();
    }
    g.restore();
  }
  daire(g, x, y, r); g.fillStyle = dai(g, x, y - r * 0.3, 0, r, ['#fffbe8', '#fbe2a0', '#f2b060']); g.fill();
}

// ---------- dağlar ----------
function dagSirasi(g, w, taban, yuk, n, renk, kar, r, isikRenk) {
  const tepe = [];
  for (let i = 0; i < n; i++) tepe.push({ x: (i + 0.15 + r() * 0.7) / n * w * 1.2 - w * 0.1, h: 0.45 + r() * 0.55, hw: w / n * (0.8 + r() * 0.7) });
  const nk = [], ad = 3; let gur = 0;
  for (let x = -6; x <= w + 6; x += ad) {
    let h = 0; for (const p of tepe) h = Math.max(h, p.h * Math.max(0, 1 - Math.abs(x - p.x) / p.hw));
    gur = gur * 0.6 + (r() - 0.5) * 0.08; nk.push([x, taban - yuk * Math.max(0.04, h + gur * h)]);
  }
  const yol = () => { g.beginPath(); g.moveTo(-6, taban + 4); nk.forEach(([x, y]) => g.lineTo(x, y)); g.lineTo(w + 6, taban + 4); g.closePath(); };
  yol(); g.fillStyle = dog(g, 0, taban - yuk, 0, taban, [ton(renk, 0.1), renk, ton(renk, -0.15)]); g.fill();
  g.save(); yol(); g.clip();
  // yüz gölgesi: her tepenin sağ yamacı
  for (const p of tepe) {
    const py = taban - yuk * p.h;
    g.beginPath(); g.moveTo(p.x, py); g.lineTo(p.x + p.hw * 1.1, taban + 4); g.lineTo(p.x + p.hw * 0.15, taban + 4); g.closePath();
    g.fillStyle = rgba(ton(renk, -0.5), 0.35); g.fill();
    // kaya damarları
    for (let k = 0; k < 4; k++) { const t = 0.2 + k * 0.18; cizgi(g, p.x - p.hw * t * 0.5, py + yuk * p.h * t, p.x - p.hw * t * 0.2, py + yuk * p.h * (t + 0.12), rgba(ton(renk, -0.4), 0.3), 0.6); }
  }
  if (kar) {
    // kar örtüsü: tepeden aşağı dişli kenar
    for (const p of tepe) {
      if (p.h < 0.55) continue;
      const py = taban - yuk * p.h, d = yuk * p.h * 0.32;
      g.beginPath(); g.moveTo(p.x - p.hw * 0.6, py - 2);
      for (let k = -5; k <= 5; k++) g.lineTo(p.x + k * p.hw * 0.07, py + d * (0.6 + (k % 2 ? 0.55 : 0) + r() * 0.3) * (1 - Math.abs(k) / 7));
      g.lineTo(p.x + p.hw * 0.6, py - 2); g.closePath();
      g.fillStyle = dog(g, p.x - p.hw * 0.3, py, p.x + p.hw * 0.3, py + d, ['#ffffff', '#e8eef6', '#a8b8d0']); g.fill();
      g.beginPath(); g.moveTo(p.x, py); g.lineTo(p.x + p.hw * 0.4, py + d * 1.5); g.lineTo(p.x + p.hw * 0.05, py + d * 1.5); g.closePath();
      g.fillStyle = 'rgba(70,90,140,0.28)'; g.fill();
    }
  }
  g.restore();
  // kenar ışığı (sırtın ışık alan çizgisi)
  g.beginPath(); nk.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.strokeStyle = rgba(isikRenk || '#fff2d8', 0.22); g.lineWidth = 0.7; g.stroke();
}
function pus(g, w, y, h, renk, a = 0.55) { g.fillStyle = dog(g, 0, y - h, 0, y + 6, [rgba(renk, 0), rgba(renk, a)]); g.fillRect(0, y - h, w, h + 6); }

// ---------- orta plan ----------
function otagSilu(g, x, y, s, renk, kapi = true) {
  g.beginPath(); g.moveTo(x - 13 * s, y); g.lineTo(x - 13 * s, y - 8 * s); g.quadraticCurveTo(x - 11 * s, y - 15 * s, x - 2 * s, y - 18 * s);
  g.lineTo(x + 2 * s, y - 18 * s); g.quadraticCurveTo(x + 11 * s, y - 15 * s, x + 13 * s, y - 8 * s); g.lineTo(x + 13 * s, y); g.closePath();
  g.fillStyle = renk; g.fill();
  cizgi(g, x - 13 * s, y - 8 * s, x + 13 * s, y - 8 * s, rgba('#c9a24a', 0.35), 0.6 * s);
  if (kapi) {
    g.fillStyle = dai(g, x, y - 3 * s, 0, 14 * s, ['rgba(255,190,90,0.4)', 'rgba(255,160,70,0)']); daire(g, x, y - 3 * s, 14 * s); g.fill();
    g.fillStyle = '#ffcf7a'; g.fillRect(x - 2.4 * s, y - 6.5 * s, 4.8 * s, 6.5 * s);
    g.fillStyle = 'rgba(255,240,200,0.8)'; g.fillRect(x - 1.2 * s, y - 5.5 * s, 2.4 * s, 5.5 * s);
  }
  // tündükten tüten duman
  g.beginPath(); g.moveTo(x, y - 18 * s);
  for (let k = 1; k < 6; k++) g.quadraticCurveTo(x + (k % 2 ? 3 : -3) * s, y - (18 + k * 4 - 2) * s, x + (k % 2 ? 1 : -1) * s * k * 0.4, y - (18 + k * 4) * s);
  g.strokeStyle = 'rgba(220,210,200,0.14)'; g.lineWidth = 1.6 * s; g.stroke();
}
function tug(g, x, y, s, renk) {
  cizgi(g, x, y, x, y - 34 * s, renk, 0.9 * s);
  daire(g, x, y - 35 * s, 1.3 * s); g.fillStyle = '#e0a83a'; g.fill();
  egri(g, [x, y - 33 * s, x + 3.2 * s, y - 28 * s, x + 2.4 * s, y - 20 * s, x, y - 18 * s, x - 2.4 * s, y - 20 * s, x - 3.2 * s, y - 28 * s]);
  g.fillStyle = renk; g.fill();
}
function oba(g, w, taban, r, gece) {
  const renk = gece ? '#141322' : '#2a2034';
  [[0.12, 0.55], [0.26, 0.7], [0.7, 0.62], [0.84, 0.8], [0.93, 0.5]].forEach(([fx, s], i) => {
    if (fx * w > w * 0.4 && fx * w < w * 0.62) return;
    otagSilu(g, fx * w, taban, s, renk, i !== 2);
  });
  tug(g, w * 0.38, taban, 0.7, renk);
  // uzak kamp ateşi
  const ax = w * 0.78, ay2 = taban + 1;
  g.fillStyle = dai(g, ax, ay2, 0, 26, ['rgba(255,170,80,0.45)', 'rgba(255,140,60,0)']); daire(g, ax, ay2, 26); g.fill();
  egri(g, [ax, ay2 - 6, ax + 2, ay2 - 2, ax + 1.6, ay2, ax - 1.6, ay2, ax - 2, ay2 - 2]); g.fillStyle = '#ffd27a'; g.fill();
  // otlayan atlar (siluet)
  [[0.52, 1], [0.58, -1]].forEach(([fx, yon]) => at(g, fx * w, taban + 2, 0.55, yon, renk));
}
function at(g, x, y, s, yon, renk) {
  g.save(); g.translate(x, y); g.scale(s * yon, s);
  egri(g, [-9, -9, 0, -10.5, 8, -9.5, 10, -6, 7, -4.5, -8, -4.5, -10, -6.5]); g.fillStyle = renk; g.fill();
  egri(g, [7, -9, 11, -13, 13, -7, 15, -2.5, 13, -2, 10.5, -6]); g.fill();
  [-7, -4.5, 5, 7.5].forEach((lx) => { g.fillRect(lx - 0.7, -5, 1.4, 5); });
  egri(g, [-9.5, -8, -13, -6, -12.5, -1.5, -11, -5.5]); g.fill();
  g.restore();
}
function orman(g, w, y0, taban, r, renk) {
  // üç kat kayın gövdesi: uzaktan yakına koyulaşır
  [[ton(renk, 0.15), 0.55, 9], [ton(renk, -0.25), 0.8, 7], [ton(renk, -0.6), 1.15, 5]].forEach(([c, k, n], kat) => {
    for (let i = 0; i < n; i++) {
      const x = (i + r() * 0.8) / n * w, gw = (4 + r() * 4) * k, alt = taban + kat * 8;
      g.beginPath(); g.moveTo(x - gw / 2, alt); g.lineTo(x - gw * 0.36, y0); g.lineTo(x + gw * 0.36, y0); g.lineTo(x + gw / 2, alt); g.closePath();
      g.fillStyle = dog(g, x - gw / 2, 0, x + gw / 2, 0, [ton(c, 0.18), c, ton(c, -0.3)]); g.fill();
      // kayın kabuğu: yatay açık izler
      for (let j = 0; j < 8; j++) { const yy = y0 + r() * (alt - y0); cizgi(g, x - gw * 0.3, yy, x - gw * 0.05, yy + 0.4, rgba('#e0e8d0', 0.12 + kat * 0.04), 0.5); }
      // kök
      egri(g, [x - gw, alt + 1, x - gw * 0.4, alt - 4, x + gw * 0.4, alt - 4, x + gw, alt + 1]); g.fill();
    }
    // yaprak örtüsü
    for (let i = 0; i < 9; i++) {
      const x = r() * w, y = y0 + 10 + r() * 50 - kat * 6, rr = 28 + r() * 30;
      g.fillStyle = dai(g, x, y, 0, rr, [rgba(ton(c, 0.1), 0.9), rgba(c, 0.6), rgba(c, 0)]); daire(g, x, y, rr); g.fill();
    }
  });
  // yaprak tavanı: koyu, dalgalı alt kenarlı örtü ve ışık alan yaprak kümeleri
  g.beginPath(); g.moveTo(-4, y0 - 4);
  for (let x = -4; x <= w + 4; x += 10) g.lineTo(x, y0 + 46 + Math.sin(x * 0.05) * 14 + r() * 12);
  g.lineTo(w + 4, y0 - 4); g.closePath();
  g.fillStyle = dog(g, 0, y0, 0, y0 + 70, ['#0a140c', '#16281a', 'rgba(30,50,30,0.85)']); g.fill();
  for (let i = 0; i < 70; i++) {
    const x = r() * w, y = y0 + r() * 70, rr = 4 + r() * 8;
    egri(g, [x - rr, y, x - rr * 0.3, y - rr * 0.8, x + rr, y - rr * 0.2, x + rr * 0.5, y + rr * 0.7, x - rr * 0.4, y + rr * 0.6]);
    g.fillStyle = ['#16281a', '#1f3a22', '#2c4e2c', '#3e6a36'][(r() * 4) | 0]; g.globalAlpha = 0.8; g.fill(); g.globalAlpha = 1;
  }
  // ışık huzmeleri
  for (let i = 0; i < 4; i++) {
    const x = w * (0.15 + i * 0.24 + r() * 0.08), gw = 14 + r() * 16;
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + gw, y0); g.lineTo(x + gw + 60, taban + 10); g.lineTo(x + 40, taban + 10); g.closePath();
    g.fillStyle = dog(g, 0, y0, 0, taban + 10, ['rgba(255,244,190,0.2)', 'rgba(255,244,190,0.05)', 'rgba(255,244,190,0)']); g.fill();
  }
}
function idil(g, w, ufuk, zemin, ayX, r) {
  // karşı kıyı: alçak ağaç sırası
  g.fillStyle = '#1e3a3a'; g.beginPath(); g.moveTo(0, ufuk + 3);
  for (let x = 0; x <= w; x += 6) g.lineTo(x, ufuk - 3 - Math.abs(Math.sin(x * 0.11) * 6) - r() * 3);
  g.lineTo(w, ufuk + 3); g.closePath(); g.fill();
  // su
  g.fillStyle = dog(g, 0, ufuk, 0, zemin, ['#9cc4c0', '#4f8a92', '#21485a']); g.fillRect(0, ufuk, w, zemin - ufuk + 4);
  for (let i = 0; i < 70; i++) {
    const y = ufuk + 2 + Math.pow(r(), 1.4) * (zemin - ufuk), x = r() * w, l = 4 + (y - ufuk) * 0.4 * r();
    cizgi(g, x, y, x + l, y, `rgba(240,250,245,${0.12 + r() * 0.22})`, 0.4 + (y - ufuk) * 0.01);
  }
  if (ayX != null) for (let y = ufuk + 2; y < zemin; y += 2.2) { const k = 2 + (y - ufuk) * 0.15 + r() * 3; cizgi(g, ayX - k, y, ayX + k, y, 'rgba(255,248,220,0.32)', 0.6); }
}
function sazlik(g, x, y, s, r, renk) {
  for (let i = 0; i < 9; i++) {
    const bx = x + (r() - 0.5) * 24 * s, h = (24 + r() * 26) * s, e = (r() - 0.5) * 10 * s;
    g.beginPath(); g.moveTo(bx, y); g.quadraticCurveTo(bx + e * 0.3, y - h * 0.6, bx + e, y - h); g.strokeStyle = renk; g.lineWidth = 0.9 * s; g.stroke();
    if (i % 3 === 0) { elips(g, bx + e, y - h + 3 * s, 1.4 * s, 4 * s, e * 0.02); g.fillStyle = '#4a2c18'; g.fill(); }
  }
}
function camSilu(g, x, y, h, renk, kar) {
  const w = h * 0.36;
  for (let k = 0; k < 4; k++) {
    const t = y - h * (0.12 + k * 0.2), ww = w * (1 - k * 0.2);
    g.beginPath(); g.moveTo(x, t - h * 0.3); g.lineTo(x + ww, t + h * 0.08); g.lineTo(x - ww, t + h * 0.08); g.closePath();
    g.fillStyle = renk; g.fill();
    if (kar) { g.beginPath(); g.moveTo(x, t - h * 0.3); g.lineTo(x + ww * 0.5, t - h * 0.12); g.lineTo(x - ww * 0.7, t - h * 0.04); g.closePath(); g.fillStyle = 'rgba(245,250,255,0.75)'; g.fill(); }
  }
  g.fillStyle = renk; g.fillRect(x - 1, y - h * 0.12, 2, h * 0.12);
}
function kumTepeleri(g, w, ufuk, zemin, r) {
  [['#c07a4a', 0], ['#d89458', 0.4], ['#e6ac68', 0.75]].forEach(([c, t]) => {
    const yb = ufuk + (zemin - ufuk) * t, a = 10 + t * 14;
    const tepe = r() * w;
    g.beginPath(); g.moveTo(-4, zemin + 6); g.lineTo(-4, yb);
    for (let x = 0; x <= w + 4; x += 4) g.lineTo(x, yb - a * Math.exp(-Math.pow((x - tepe) / (w * 0.32), 2)) - Math.sin(x * 0.03 + t * 5) * 3);
    g.lineTo(w + 4, zemin + 6); g.closePath();
    g.fillStyle = dog(g, 0, yb - a, 0, zemin, [ton(c, 0.2), c, ton(c, -0.25)]); g.fill();
    // gölgeli yamaç
    g.beginPath(); g.moveTo(tepe, yb - a); g.quadraticCurveTo(tepe + w * 0.15, yb, tepe + w * 0.4, zemin + 6); g.lineTo(tepe, zemin + 6); g.closePath();
    g.fillStyle = 'rgba(120,50,40,0.18)'; g.fill();
  });
  // saksağul siluetleri
  [[0.1, 1], [0.9, 0.8]].forEach(([fx, s]) => {
    const x = fx * w, y = ufuk + 4;
    for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.35; cizgi(g, x, y, x + Math.cos(a) * 14 * s, y + Math.sin(a) * 14 * s, '#5a3424', 1.1 * s); }
  });
}
function balbal(g, x, y, s, renk) {
  egri(g, [x - 4 * s, y, x - 4.5 * s, y - 14 * s, x - 3 * s, y - 20 * s, x + 3 * s, y - 20 * s, x + 4.5 * s, y - 14 * s, x + 4 * s, y]);
  g.fillStyle = renk; g.fill();
  // oyulmuş yüz: kaş ve bıyık izi
  cizgi(g, x - 2 * s, y - 15.5 * s, x + 2 * s, y - 15.5 * s, rgba('#ffffff', 0.12), 0.5 * s);
  cizgi(g, x - 1.8 * s, y - 12 * s, x + 1.8 * s, y - 12 * s, rgba('#ffffff', 0.1), 0.5 * s);
}
function altay(g, w, taban, renk) {
  g.beginPath(); g.ellipse(w * 0.74, taban + 2, 46, 12, 0, Math.PI, 0); g.fillStyle = renk; g.fill();
  [0.08, 0.15, 0.22, 0.3].forEach((fx, i) => balbal(g, fx * w, taban + 1, 0.9 - i * 0.1, renk));
}
function magara(g, w, y0, y1, zemin, r) {
  g.fillStyle = dog(g, 0, y0, 0, zemin, ['#0a0806', '#1e1814', '#2e241e']); g.fillRect(0, y0, w, zemin - y0 + 10);
  // uzak demir dağ: eritilen damar
  const cx = w * 0.5, cy = zemin - 40;
  g.fillStyle = dai(g, cx, cy, 0, w * 0.6, ['rgba(255,120,40,0.35)', 'rgba(200,70,20,0.12)', 'rgba(120,30,10,0)']); g.fillRect(0, y0, w, zemin - y0);
  // kaya katmanları (yandan içe)
  [[0, '#2a221c'], [1, '#1a1410'], [2, '#0e0a08']].forEach(([k, c]) => {
    [-1, 1].forEach((yon) => {
      const x0 = yon < 0 ? -4 : w + 4, d = (0.2 + k * 0.1) * w;
      const p = [x0, y0 - 4];
      for (let i = 0; i <= 8; i++) { const t = i / 8; p.push(x0 - yon * d * (0.6 + Math.sin(t * 7 + k) * 0.25 + r() * 0.15), y0 + t * (zemin - y0 + 20)); }
      p.push(x0, zemin + 20);
      g.beginPath(); g.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath();
      g.fillStyle = dog(g, x0, 0, x0 - yon * d, 0, [c, ton(c, 0.12)]); g.fill();
      g.strokeStyle = 'rgba(255,140,60,0.12)'; g.lineWidth = 0.8; g.stroke();
    });
  });
  // sarkıtlar
  for (let i = 0; i < 16; i++) {
    const x = r() * w, l = 10 + r() * 34, b = 3 + r() * 5;
    g.beginPath(); g.moveTo(x - b, y0 + 40 * r() - 2); g.quadraticCurveTo(x - b * 0.2, y0 + l * 0.7, x, y0 + l + 20); g.quadraticCurveTo(x + b * 0.2, y0 + l * 0.7, x + b, y0 - 2); g.closePath();
    g.fillStyle = dog(g, x - b, 0, x + b, 0, ['#3a2e26', '#1a1410']); g.fill();
  }
  // erimiş demir damarları: yan duvarlarda, aşağı süzülen kızıl izler (parlayan)
  g.save(); g.shadowColor = 'rgba(255,110,30,0.9)'; g.shadowBlur = 6;
  for (let i = 0; i < 10; i++) {
    const sol = i % 2 === 0;
    let x = sol ? r() * w * 0.22 : w - r() * w * 0.22, y = y0 + 40 + r() * (zemin - y0 - 90);
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 3; k++) { const nx = x + (r() - 0.5) * 8, ny = y + 8 + r() * 10; g.quadraticCurveTo(x + (r() - 0.5) * 10, (y + ny) / 2, nx, ny); x = nx; y = ny; }
    g.strokeStyle = `rgba(255,${110 + (r() * 50) | 0},50,0.55)`; g.lineWidth = 1 + r() * 1.2; g.stroke();
    daire(g, x, y + 1, 1.2); g.fillStyle = 'rgba(255,200,120,0.8)'; g.fill();
  }
  g.restore();
}

// ---------- zemin ----------
function zeminCiz(g, w, zemin, tepe, y1, t, r) {
  const yy = (x) => zemin + tepe * Math.pow((x - w / 2) / (w / 2), 2);
  g.beginPath(); g.moveTo(-4, y1 + 4);
  for (let x = -4; x <= w + 4; x += 4) g.lineTo(x, yy(x) + Math.sin(x * 0.07) * 1.2);
  g.lineTo(w + 4, y1 + 4); g.closePath();
  g.fillStyle = dog(g, 0, zemin, 0, y1, [t.zemin[0], t.zemin[1], t.zemin[2]]); g.fill();
  // üst kenar ışığı
  g.beginPath(); for (let x = -4; x <= w + 4; x += 4) (x < 0 ? g.moveTo(x, yy(x)) : g.lineTo(x, yy(x) + Math.sin(x * 0.07) * 1.2));
  g.strokeStyle = rgba(t.ot, 0.45); g.lineWidth = 0.8; g.stroke();
  // ot, taş, çiçek (yakın plan daha seyrek ve iri)
  for (let i = 0; i < w * 0.9; i++) {
    const x = r() * w, d = Math.pow(r(), 1.8), y = yy(x) + 1 + d * (y1 - zemin) * 0.9, k = 0.6 + d * 2.2;
    if (t.kar) { daire(g, x, y, 0.3 + r() * 0.4); g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.5})`; g.fill(); if (r() < 0.15) { cizgi(g, x - 1.5, y, x + 1.5, y, 'rgba(255,255,255,0.7)', 0.25); cizgi(g, x, y - 1.5, x, y + 1.5, 'rgba(255,255,255,0.7)', 0.25); } continue; }
    if (t.ozel === 'kum') { cizgi(g, x, y, x + 6 * k, y + 0.6 * k, rgba(ton(t.zemin[0], -0.3), 0.25), 0.4 * k); continue; }
    if (t.ozel === 'ergenekon') { if (r() < 0.4) { elips(g, x, y, 2 * k, 1.1 * k); g.fillStyle = rgba(t.ot, 0.6); g.fill(); } continue; }
    const yon = (r() - 0.5) * 1.6;
    for (let j = -1; j <= 1; j++) cizgi(g, x + j * k * 0.8, y, x + j * k * 0.8 + yon * k + j * k * 0.6, y - (2.4 + r() * 2) * k, rgba(j ? t.ot : ton(t.ot, 0.2), 0.35 + d * 0.3), 0.35 * k);
    if (r() < 0.04 && t.ozel !== 'orman') { daire(g, x + yon * k, y - 3 * k, 0.7 * k); g.fillStyle = r() < 0.5 ? '#c83a2a' : '#f2c84a'; g.fill(); }
    if (r() < 0.03) { elips(g, x, y + k, 2.4 * k, 1.3 * k); g.fillStyle = dog(g, x, y, x, y + 2 * k, ['#8a8478', '#4a463e']); g.fill(); }
  }
}

function kampAtesi(g, x, y) {
  g.save(); g.translate(x, y); g.scale(1, 0.32);
  g.fillStyle = dai(g, 0, 0, 0, 120, ['rgba(255,170,80,0.5)', 'rgba(255,120,50,0.18)', 'rgba(255,100,40,0)']); daire(g, 0, 0, 120); g.fill();
  g.restore();
  // odunlar
  [[-9, 2, 9, -3, '#5a3a20'], [-8, -3, 10, 2, '#6b4423']].forEach(([a, b, c, d, renk]) => {
    g.beginPath(); g.moveTo(x + a, y + b); g.lineTo(x + c, y + d); g.strokeStyle = renk; g.lineWidth = 3.4; g.lineCap = 'round'; g.stroke();
    cizgi(g, x + a, y + b - 0.8, x + c, y + d - 0.8, 'rgba(255,170,90,0.6)', 0.8);
  });
  // taş halkası
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, sx = x + Math.cos(a) * 13, sy = y + 1 + Math.sin(a) * 4;
    elips(g, sx, sy, 3.2, 2.2); g.fillStyle = dog(g, sx, sy - 2, sx, sy + 2, [Math.sin(a) < 0 ? '#b08a6a' : '#8a7462', '#3a3028']); g.fill();
  }
}

// Ana çizim: o = { tema, ufuk, zemin, tepe, ay:[x,y,r], gunes:[x,y,r], ates:[x,y], arena:[x,y,rx], ustKarart }
export function manzara(g, w, y0, y1, o) {
  const t = o.tema, r = tohum(o.tohum || 7);
  const ufuk = o.ufuk, zemin = o.zemin;
  if (t.magara) magara(g, w, y0, y1, zemin, r);
  else {
    gok(g, w, y0, ufuk, t.gok);
    if (t.yildiz) yildizlar(g, w, y0, ufuk - 30, t.yildiz, t.kusyolu, r);
    if (t.ay && o.ay) ay(g, ...o.ay);
    if (t.gunes && o.gunes) gunes(g, o.gunes[0], o.gunes[1], o.gunes[2], t.isinlar, w);
    const yuk = Math.min(200, (ufuk - y0) * 0.55);
    t.dag.forEach(([c, kar], i) => {
      const n = t.dag.length, k = (i + 1) / n;
      dagSirasi(g, w, ufuk + i * 3, yuk * (1 - i * 0.28), 3 + i * 2, c, kar, r, t.gunes ? '#ffd8a0' : '#e8ecff');
      pus(g, w, ufuk + i * 3, yuk * 0.35 * (1.2 - k), t.pus, 0.4 + 0.15 * (n - i));
    });
    // uzak ova: dağ eteğinden zemine kadar (tepeli zeminin ardında boşluk kalmasın)
    g.fillStyle = dog(g, 0, ufuk, 0, zemin + (o.tepe || 0) + 10, [ton(t.zemin[1], -0.15), ton(t.zemin[1], -0.35)]); g.fillRect(0, ufuk + 2, w, zemin + (o.tepe || 0) + 12 - ufuk);
    pus(g, w, ufuk + 14, 16, t.pus, 0.35);
    if (t.ozel === 'oba') oba(g, w, ufuk + 6, r, !t.gunes);
    if (t.ozel === 'orman') orman(g, w, y0, zemin + 2, r, '#3a5034');
    if (t.ozel === 'idil') idil(g, w, ufuk + 6, zemin + 4, o.ay ? o.ay[0] : null, r);
    if (t.ozel === 'ural') { [[0.06, 52], [0.16, 40], [0.86, 46], [0.95, 60], [0.3, 30], [0.72, 28]].forEach(([fx, h]) => camSilu(g, fx * w, ufuk + 8 + h * 0.15, h, h > 40 ? '#2a4058' : '#4a6280', true)); }
    if (t.ozel === 'kum') kumTepeleri(g, w, ufuk, zemin + 4, r);
    if (t.ozel === 'altay') altay(g, w, ufuk + 6, ton(t.dag[t.dag.length - 1][0], -0.35));
  }
  zeminCiz(g, w, zemin, o.tepe || 0, y1, t, r);
  if (t.ozel === 'idil') { sazlik(g, 14, zemin + 10, 1, r, '#3a5a2a'); sazlik(g, w - 16, zemin + 12, 1.1, r, '#3a5a2a'); }
  if (t.ozel === 'ural') { camSilu(g, -4, zemin + 30, 120, '#1a2a3a', true); camSilu(g, w + 6, zemin + 34, 140, '#1a2a3a', true); }
  if (t.ozel === 'orman') {
    // yakın plan eğrelti
    [[8, 1], [w - 10, -1]].forEach(([x, yon]) => { for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + yon * (0.2 + i * 0.22); g.beginPath(); g.moveTo(x, zemin + 30); g.quadraticCurveTo(x + Math.cos(a) * 20, zemin + 30 + Math.sin(a) * 26, x + Math.cos(a) * 34, zemin + 26 + Math.sin(a) * 30); g.strokeStyle = '#2e4a22'; g.lineWidth = 2.6; g.stroke(); } });
  }
  if (o.arena) {
    const [ax, ay2, rx] = o.arena;
    g.save(); g.translate(ax, ay2); g.scale(1, 0.24);
    g.fillStyle = dai(g, 0, 0, 0, rx * 1.4, [t.magara ? 'rgba(255,160,90,0.3)' : 'rgba(255,245,215,0.28)', 'rgba(255,240,210,0)']); daire(g, 0, 0, rx * 1.4); g.fill();
    g.fillStyle = dai(g, 0, 0, 0, rx * 0.55, ['rgba(20,10,4,0.38)', 'rgba(20,10,4,0)']); daire(g, 0, 0, rx * 0.55); g.fill();
    g.restore();
  }
  if (o.ates) kampAtesi(g, ...o.ates);
  // üst karartma (yazılar okunsun) ve kenar karartması
  if (o.ustKarart) { g.fillStyle = dog(g, 0, y0, 0, o.ustKarart, ['rgba(8,5,3,0.55)', 'rgba(8,5,3,0)']); g.fillRect(0, y0, w, o.ustKarart - y0); }
  if (o.altKarart) { g.fillStyle = dog(g, 0, o.altKarart, 0, y1, ['rgba(10,6,3,0)', 'rgba(10,6,3,0.7)']); g.fillRect(0, o.altKarart, w, y1 - o.altKarart); }
  g.save(); g.translate(w / 2, (y0 + y1) / 2); g.scale(1, (y1 - y0) / w);
  g.fillStyle = dai(g, 0, 0, w * 0.45, w * 0.78, ['rgba(0,0,0,0)', 'rgba(0,0,0,0.4)']); g.fillRect(-w, -w, w * 2, w * 2);
  g.restore();
}

// ---------- parçacık dokuları (küçük, ışıklı) ----------
export function pYildiz(g) { g.fillStyle = dai(g, 4, 4, 0, 4, ['rgba(255,252,235,1)', 'rgba(255,248,220,0.5)', 'rgba(255,248,220,0)']); daire(g, 4, 4, 4); g.fill(); cizgi(g, 0.5, 4, 7.5, 4, 'rgba(255,255,255,0.7)', 0.3); cizgi(g, 4, 0.5, 4, 7.5, 'rgba(255,255,255,0.7)', 0.3); }
export function pKivilcim(g) { g.fillStyle = dai(g, 3, 3, 0, 3, ['rgba(255,240,180,1)', 'rgba(255,150,60,0.7)', 'rgba(255,90,30,0)']); daire(g, 3, 3, 3); g.fill(); }
export function pIsik(g) { g.fillStyle = dai(g, 6, 6, 0, 6, ['rgba(230,255,160,1)', 'rgba(190,240,110,0.45)', 'rgba(160,220,90,0)']); daire(g, 6, 6, 6); g.fill(); }
export function pKar(g) { g.fillStyle = dai(g, 3, 3, 0, 3, ['rgba(255,255,255,1)', 'rgba(235,245,255,0.6)', 'rgba(235,245,255,0)']); daire(g, 3, 3, 3); g.fill(); }
// Alev: üç katlı dil (dış kızıl, orta turuncu, öz sarı-beyaz), 20×30, tabanı altta
export function pAlev(g) {
  g.fillStyle = dai(g, 10, 24, 0, 14, ['rgba(255,170,70,0.5)', 'rgba(255,120,40,0)']); g.fillRect(0, 8, 20, 22);
  [[['#c8401e', '#e8682a'], 9, 26, 1], [['#f08a2a', '#f8b04a'], 6.5, 20, 0.9], [['#ffe8a0', '#fff8e0'], 3.6, 12, 1]].forEach(([[a, b], rw, h, al]) => {
    g.beginPath(); g.moveTo(10, 29 - h - 1); g.bezierCurveTo(10 + rw * 0.4, 29 - h * 0.6, 10 + rw, 29 - h * 0.35, 10 + rw * 0.8, 27);
    g.quadraticCurveTo(10, 30.5, 10 - rw * 0.8, 27); g.bezierCurveTo(10 - rw, 29 - h * 0.35, 10 - rw * 0.2, 29 - h * 0.7, 10, 29 - h - 1); g.closePath();
    g.globalAlpha = al; g.fillStyle = dog(g, 0, 29 - h, 0, 29, [b, a]); g.fill(); g.globalAlpha = 1;
  });
}
export function pKayan(g) { g.fillStyle = dog(g, 0, 0, 60, 0, ['rgba(255,255,255,0)', 'rgba(220,230,255,0.5)', 'rgba(255,255,255,1)']); g.beginPath(); g.moveTo(0, 2); g.lineTo(58, 0.8); g.lineTo(60, 2); g.lineTo(58, 3.2); g.closePath(); g.fill(); }
