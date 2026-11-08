// Bütün haritaların ortak piksel araçları: küçük nesne tuvali ve büyük zemin tuvali.
import Phaser from 'phaser';

// Küçük piksel tuval: noktaları işaretle, dış hattı otomatik çiz, dokuya çevir.
export function tuval(w, h, palet = {}) {
  const p = Array.from({ length: h }, () => Array(w).fill(null));
  return {
    w, h, p,
    nokta(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) p[y][x] = c; },
    al(x, y) { return p[y]?.[x]; },
    dikdortgen(x, y, ww, hh, c) { for (let j = y; j < y + hh; j++) for (let i = x; i < x + ww; i++) this.nokta(i, j, c); },
    elips(cx, cy, rx, ry, c) {
      for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const a = (x - cx) / (rx + 0.5), b = (y - cy) / (ry + 0.5);
        if (a * a + b * b <= 1) this.nokta(x, y, typeof c === 'function' ? c(x, y) : c);
      }
    },
    cizgi(x0, y0, x1, y1, c, sadeceDolu = false) {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let e = dx + dy;
      for (;;) {
        if (!sadeceDolu || p[y0]?.[x0]) this.nokta(x0, y0, c);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; }
      }
    },
    hat(renk = 'k') {
      const q = p.map((r) => r.slice());
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (q[y][x]) continue;
        if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => q[y + b]?.[x + a] && q[y + b][x + a] !== renk)) p[y][x] = renk;
      }
    },
    doku(scene, anahtar, olcek = 3) {
      if (scene.textures.exists(anahtar)) return;
      const tex = scene.textures.createCanvas(anahtar, w * olcek, h * olcek);
      const ctx = tex.getContext();
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const c = p[y][x]; if (!c) continue;
        ctx.fillStyle = palet[c] || c; ctx.fillRect(x * olcek, y * olcek, olcek, olcek);
      }
      tex.refresh();
    },
  };
}

// Büyük zemin tuvali: 3 piksellik bloklarla boyar (nesnelerle aynı piksel boyu).
export function zeminTuvali(scene, anahtar, gw, gh, tohum, taban) {
  const var_ = scene.textures.exists(anahtar);
  const tex = var_ ? null : scene.textures.createCanvas(anahtar, gw, gh);
  const ctx = tex ? tex.getContext() : null;
  const r = new Phaser.Math.RandomDataGenerator([tohum]);
  const S = 3;
  const z = {
    r, ctx, var: var_, gw, gh,
    px(x, y, c, s = S) { if (!ctx) return; ctx.fillStyle = c; ctx.fillRect(Math.floor(x / S) * S, Math.floor(y / S) * S, s, s); },
    dolgu(x, y, w, h, c) { if (!ctx) return; ctx.fillStyle = c; ctx.fillRect(Math.floor(x / S) * S, Math.floor(y / S) * S, Math.ceil(w / S) * S, Math.ceil(h / S) * S); },
    // piksel kenarlı elips; c bir fonksiyon olabilir (x, y, kenar-uzaklığı 0..1)
    elips(cx, cy, rx, ry, c) {
      if (!ctx) return;
      for (let y = cy - ry; y <= cy + ry; y += S) for (let x = cx - rx; x <= cx + rx; x += S) {
        const a = (x - cx) / rx, b = (y - cy) / ry, d = a * a + b * b;
        if (d <= 1) z.px(x, y, typeof c === 'function' ? c(x, y, d) : c);
      }
    },
    serp(n, renkler, x0 = 0, y0 = 0, x1 = gw, y1 = gh) { for (let i = 0; i < n; i++) z.px(r.between(x0, x1), r.between(y0, y1), r.pick(renkler)); },
    // kıvrılan yol: fx(y) orta çizgi, g genişlik
    yol(fx, g, taban, desen, kenar) {
      if (!ctx) return;
      for (let y = 0; y < gh; y += S) {
        const cx = fx(y), sol = cx - g / 2, sag = cx + g / 2;
        for (let x = sol; x <= sag; x += S) {
          const kenarda = x - sol < S * 1.5 || sag - x < S * 1.5;
          z.px(x, y, kenarda && kenar ? kenar : (r.frac() < 0.22 ? r.pick(desen) : taban));
        }
      }
    },
    bitir() { if (tex) tex.refresh(); },
  };
  if (ctx) { ctx.fillStyle = taban; ctx.fillRect(0, 0, gw, gh); }
  return z;
}

export function golge(scene, x, y, w, h, derinlik, alfa = 0.3) {
  return scene.add.ellipse(x, y, w, h, 0x24170c, alfa).setDepth(derinlik);
}
