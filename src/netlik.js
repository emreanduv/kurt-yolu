// Netlik (yüksek çözünürlük) — Mr. Anduv! görsel kalite tabanı, Kasım 2026.
// Phaser oyunu 360×640 "mantıksal" ölçüde kurar ve tuvali o ölçüde çizer; telefon onu 3 katına büyütür, çizimler bulanık
// ya da kaba pikselli görünür. Burada oyunun mantığına (koordinatlar, kamera, dokunma) hiç dokunmadan yalnız tuvalin
// GERÇEK piksel sayısını S katına çıkarıyoruz: WebGL çizim alanı S kat büyük, izdüşüm aynı kalır; viewport/scissor
// varsayılan çerçeveye çizilirken S ile çarpılır. Böylece vektör (Graphics), yazı ve yüksek çözünürlüklü dokular
// telefonun kendi piksel yoğunluğunda keskin çizilir; eski piksel dokular yine NEAREST ile tertemiz bloklar olarak kalır.
import Phaser from 'phaser';

const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
const ekran = typeof window !== 'undefined' ? Math.max(window.innerWidth, 1) : 360;
// Tuvalin ekrandaki CSS genişliği ≈ pencere genişliği (dik ekranda FIT); 360 mantıksal piksele düşen gerçek piksel
export const S = Math.max(1, Math.min(3, Math.round((dpr * ekran / 360) * 4) / 4));
// Yüksek çözünürlüklü dokuların mantıksal piksel başına gerçek pikseli (büyütülmüş görünümlere de yetsin diye S'den fazla)
export const DR = 4;

function glSar(r) {
  const gl = r.gl;
  if (!gl || gl.__netlik) return;
  gl.__netlik = true;
  let fb = null;
  const vp = [0, 0, 1, 1], sc = [0, 0, 1, 1];
  const vAsil = gl.viewport.bind(gl), sAsil = gl.scissor.bind(gl), bAsil = gl.bindFramebuffer.bind(gl);
  const uygula = () => {
    const k = fb ? 1 : S;
    vAsil(vp[0] * k, vp[1] * k, vp[2] * k, vp[3] * k);
    sAsil(Math.round(sc[0] * k), Math.round(sc[1] * k), Math.round(sc[2] * k), Math.round(sc[3] * k));
  };
  gl.viewport = (x, y, w, h) => { vp[0] = x; vp[1] = y; vp[2] = w; vp[3] = h; vAsil(x * (fb ? 1 : S), y * (fb ? 1 : S), w * (fb ? 1 : S), h * (fb ? 1 : S)); };
  gl.scissor = (x, y, w, h) => { sc[0] = x; sc[1] = y; sc[2] = w; sc[3] = h; const k = fb ? 1 : S; sAsil(Math.round(x * k), Math.round(y * k), Math.round(w * k), Math.round(h * k)); };
  gl.bindFramebuffer = (t, f) => { bAsil(t, f); if (t === gl.FRAMEBUFFER || t === gl.DRAW_FRAMEBUFFER) { const yeni = f || null; if (yeni !== fb) { fb = yeni; uygula(); } } };
}

export function netlikKur() {
  if (S <= 1) return;
  const R = Phaser.Renderer.WebGL && Phaser.Renderer.WebGL.WebGLRenderer;
  if (R && !R.prototype.__netlik) {
    R.prototype.__netlik = true;
    const asil = R.prototype.resize;
    R.prototype.resize = function (w, h) {
      glSar(this);
      const c = this.canvas || this.game?.canvas;
      if (c && w && h) { c.width = Math.round(w * S); c.height = Math.round(h * S); }
      const sonuc = asil.call(this, w, h);
      // Phaser scissor y'sini drawingBufferHeight'tan hesaplar: mantıksal yüksekliği ver, ölçeği gl sarmalı uygular
      this.drawingBufferHeight = h;
      this.gl.scissor(0, 0, w, h);
      return sonuc;
    };
  }
  // Yazılar: tuval S kat büyük olduğu için yazı dokusu da S katında üretilsin (yoksa bulanık kalır)
  const F = Phaser.GameObjects.GameObjectFactory.prototype;
  if (F.text && !F.text.__netlik) {
    const t = F.text;
    F.text = function (...a) { const o = t.apply(this, a); try { if (o.style.resolution < S) o.setResolution(S); } catch { /* */ } return o; };
    F.text.__netlik = true;
  }
}

// Yüksek çözünürlüklü doku: ciz(ctx) mantıksal ölçüde (lw×lh) çizer; doku DR katı piksel taşır ama oyunda lw×lh görünür.
export function hdDoku(scene, anahtar, lw, lh, ciz, dr = DR) {
  const tm = scene.textures;
  if (tm.exists(anahtar)) { if (tm.get(anahtar).__hd) return tm.get(anahtar); tm.remove(anahtar); }
  const c = document.createElement('canvas');
  c.width = Math.ceil(lw * dr); c.height = Math.ceil(lh * dr);
  const g = c.getContext('2d');
  g.scale(dr, dr); g.lineJoin = 'round'; g.lineCap = 'round';
  ciz(g, lw, lh);
  const tex = tm.addCanvas(anahtar, c);
  const src = tex.source[0];
  src.width = lw; src.height = lh;
  tex.get().setSize(lw, lh);
  tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  tex.__hd = true;
  return tex;
}
