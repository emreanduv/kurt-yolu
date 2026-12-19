// Müzik ve çoğu ses kodla üretilir (Web Audio, kopuz ve kös). Vuruş, ıska, hasar ve düğme sesleri gerçek CC0 kayıtlar
// (public/sesler, ornek-ses.js; kaynaklar sesler/LISANSLAR-SES.md); dosya yüklenmezse sentez yedek olarak çalar.
const ANAHTAR = 'kurt-yolu-ses';
let AC = null, ANA = null, MUZ = null, GURULTU = null;
let acik = true;
try { acik = localStorage.getItem(ANAHTAR) !== '0'; } catch (e) { /* varsayılan açık */ }

function ses() {
  if (AC) return AC;
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
  const comp = AC.createDynamicsCompressor();
  comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(AC.destination);
  ANA = AC.createGain(); ANA.gain.value = acik ? 0.9 : 0; ANA.connect(comp);
  MUZ = AC.createGain(); MUZ.gain.value = 0.55; MUZ.connect(ANA);
  GURULTU = AC.createBuffer(1, AC.sampleRate, AC.sampleRate);
  const d = GURULTU.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  if (window.OrnekSes) { window.OrnekSes.kur({ ac: () => AC, sfx: () => ANA, muzik: () => MUZ, kok: 'sesler/', takim: { kilic: ['kilic1', 'kilic2', 'kilic3'], savur: ['savur1', 'savur2', 'savur3'], vurus: ['vurus1', 'vurus2', 'vurus3', 'vurus4'], tik: ['tik1'], akce: ['akce1', 'akce2'] } }); window.OrnekSes.yenile(); }
  return AC;
}

// iOS ve tarayıcılar sesi ilk dokunuşta açar
function kilidiAc() {
  const a = ses(); voxYukle();
  if (a && a.state !== 'running') a.resume();
}
['pointerdown', 'touchend', 'keydown'].forEach((e) => window.addEventListener(e, kilidiAc, { passive: true }));
document.addEventListener('visibilitychange', () => {
  if (!AC) return;
  if (document.hidden) AC.suspend(); else if (acik) AC.resume();
});

/* ---- Konuşmalar (G127): Temür'ün kısa replikleri, geliştiricinin kendi ses klonuyla (ElevenLabs, TR + EN; kayıt araclar/replik/README.md).
   İki replik arası en az 6 sn, aynı replik en az 90 sn arayla; çalarken müzik kısılır. Dosya yoksa sessiz geçer. Ayarlar → Konuşmalar. */
const VOX_AD = ['basla', 'hucum', 'zafer', 'yoldas', 'ofke', 'bolum', 'ganimet', 'iyiles'];
const VOX_ANAHTAR = 'kurt-yolu-konusma';
let voxAcik = true, voxSon = -99, voxYuklendi = '';
const voxSonAd = {};
try { voxAcik = localStorage.getItem(VOX_ANAHTAR) !== '0'; } catch (e) { /* varsayılan açık */ }
const voxDil = () => (window.DIL && window.DIL.kod === 'en' ? 'en' : 'tr');
function voxYukle() {
  const d = voxDil(); if (!window.OrnekSes || !AC || voxYuklendi === d) return; voxYuklendi = d;
  window.OrnekSes.kur({ onYukle: VOX_AD.map((a) => 'vox-' + d + '-' + a) });
}
// Ayarlar › Müzik / Ses efektleri / Konuşmalar ayrı ayrı kapanır (ortak ses-ayar.js, G150). Eski "Konuşmalar: Kapalı" kaydı bir kez taşınır.
const SA = () => window.SesAyar;
if (!voxAcik && SA()) { SA().ayarla('konusma', false); voxAcik = true; try { localStorage.removeItem(VOX_ANAHTAR); } catch (e) { /* yoksay */ } }
export const konusmaAcik = () => (SA() ? SA().konusma() : voxAcik);
export function konusmaDegistir() { if (SA()) { SA().ayarla('konusma', !SA().konusma()); return SA().konusma(); } voxAcik = !voxAcik; try { localStorage.setItem(VOX_ANAHTAR, voxAcik ? '1' : '0'); } catch (e) { /* yoksay */ } return voxAcik; }
export const muzikAcik = () => (SA() ? SA().muzik() : true);
export function muzikDegistir() { if (SA()) SA().ayarla('muzik', !SA().muzik()); return muzikAcik(); }
export const efektAcik = () => (SA() ? SA().efekt() : true);
export function efektDegistir() { if (SA()) SA().ayarla('efekt', !SA().efekt()); return efektAcik(); }
const izin = (hedef) => !SA() || (hedef === MUZ ? SA().muzik() : SA().efekt());
export function vox(ad) {
  if (!acik || !konusmaAcik() || !ses() || AC.state !== 'running' || !window.OrnekSes) return;
  voxYukle();
  const t = AC.currentTime; if (t - voxSon < 6 || t - (voxSonAd[ad] ?? -999) < 90) return;
  if (!window.OrnekSes.cal('vox-' + voxDil() + '-' + ad, { ses: 1.0, perde: 0 })) return;
  voxSon = t; voxSonAd[ad] = t;
  try { const g = MUZ.gain; g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0.18, t + 0.15); g.setTargetAtTime(0.55, t + 2.8, 0.4); } catch (e) { /* yoksay */ }
}

export const sesAcik = () => acik;
export function sesDegistir() {
  acik = !acik;
  try { localStorage.setItem(ANAHTAR, acik ? '1' : '0'); } catch (e) { /* yoksay */ }
  if (ses()) ANA.gain.setTargetAtTime(acik ? 0.9 : 0, AC.currentTime, 0.05);
  return acik;
}

function ton(f, sure = 0.12, tip = 'square', v = 0.04, kayma = 0, gecikme = 0, hedef = null) {
  if (!ses() || AC.state !== 'running' || !izin(hedef)) return;
  const t0 = AC.currentTime + gecikme;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = tip; o.frequency.setValueAtTime(f, t0);
  if (kayma) o.frequency.exponentialRampToValueAtTime(f * kayma, t0 + sure);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(v, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
  o.connect(g); g.connect(hedef || ANA); o.start(t0); o.stop(t0 + sure + 0.03);
}

function hisirti(sure = 0.15, v = 0.1, frek = 900, gecikme = 0, tip = 'lowpass', hedef = null) {
  if (!ses() || AC.state !== 'running' || !izin(hedef)) return;
  const t0 = AC.currentTime + gecikme;
  const s = AC.createBufferSource(); s.buffer = GURULTU;
  const f = AC.createBiquadFilter(); f.type = tip; f.frequency.value = frek;
  const g = AC.createGain();
  g.gain.setValueAtTime(v, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + sure);
  s.connect(f); f.connect(g); g.connect(hedef || ANA); s.start(t0); s.stop(t0 + sure + 0.02);
}

// Kopuz teli gibi kısa, parlak bir çekme sesi
function kopuz(f, gecikme = 0, v = 0.05, hedef = null) {
  ton(f, 0.5, 'triangle', v, 0, gecikme, hedef);
  ton(f * 2, 0.18, 'sine', v * 0.4, 0, gecikme, hedef);
}
function kos(gecikme = 0, buyuk = false, hedef = null) {   // kös davulu
  ton(buyuk ? 62 : 90, buyuk ? 0.35 : 0.18, 'sine', buyuk ? 0.2 : 0.11, 0.5, gecikme, hedef);
  hisirti(0.07, buyuk ? 0.08 : 0.04, 450, gecikme, 'lowpass', hedef);
}

// Bozkır pentatoniği (La minör pentatonik)
const PENTA = [220, 261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
let sonTik = 0;
const ornek = (ad, o) => !!(acik && ses() && AC.state === 'running' && window.OrnekSes && window.OrnekSes.cal(ad, o));

export const SFX = {
  tik() { const n = performance.now(); if (n - sonTik < 55) return; sonTik = n; ton(640 + Math.random() * 120, 0.03, 'square', 0.012); },
  tikla() { if (ornek('tik', { ses: 0.4, perde: 0.03 })) return; ton(520, 0.05, 'triangle', 0.05); ton(780, 0.05, 'triangle', 0.03, 0, 0.03); },
  vurIsabet() { if (ornek('kilic', { ses: 0.55 })) { ton(180, 0.16, 'square', 0.03, 0.4); return; } hisirti(0.12, 0.16, 2400, 0, 'highpass'); ton(180, 0.16, 'square', 0.06, 0.4); },
  vurTam() { if (ornek('kilic', { ses: 0.7, hiz: 0.9 })) { ornek('vurus', { ses: 0.5 }); ton(880, 0.08, 'square', 0.03, 1.5); return; } hisirti(0.08, 0.14, 3500, 0, 'highpass'); ton(880, 0.08, 'square', 0.05, 1.5); ton(220, 0.22, 'square', 0.07, 0.35, 0.04); },
  iska() { if (ornek('savur', { ses: 0.6 })) return; hisirti(0.25, 0.06, 1200, 0, 'bandpass'); },
  hasarAl() { ornek('vurus', { ses: 0.6, hiz: 0.85 }); ton(160, 0.22, 'sawtooth', 0.06, 0.5); hisirti(0.1, 0.08, 600); },
  konus() { [0, 2, 4].forEach((n, i) => kopuz(PENTA[n + 3], i * 0.09, 0.04)); },
  bagisFail() { ton(300, 0.18, 'triangle', 0.04, 0.8); },
  iyiles() { setTimeout(() => vox('iyiles'), 500); [3, 4, 5, 7].forEach((n, i) => ton(PENTA[n] * 2, 0.16, 'sine', 0.045, 0, i * 0.07)); },
  yoldas() { setTimeout(() => vox('yoldas'), 600); [4, 5, 7, 8].forEach((n, i) => kopuz(PENTA[n], i * 0.08, 0.05)); },
  gokOfkesi() { vox('ofke'); kurt(); hisirti(0.9, 0.12, 1800, 0.1, 'bandpass'); [0, 2, 4, 5, 7].forEach((n, i) => ton(PENTA[n] * 2, 0.25, 'square', 0.04, 0, 0.3 + i * 0.07)); },
  dusmanSaldiri() { kos(0, true); kos(0.18); },
  zaferTore() { setTimeout(() => vox('zafer'), 900); [4, 5, 7, 8, 7].forEach((n, i) => kopuz(PENTA[n], i * 0.14, 0.06)); ton(PENTA[5], 0.9, 'sine', 0.04, 0, 0.7); },
  zaferKilic() { setTimeout(() => vox('zafer'), 900); kos(0, true); [0, 2, 4, 5].forEach((n, i) => ton(PENTA[n] * 2, 0.16, 'square', 0.04, 0, 0.1 + i * 0.12)); kos(0.6, true); },
  yenilgi() { [5, 4, 2, 1, 0].forEach((n, i) => ton(PENTA[n], 0.28, 'triangle', 0.05, 0, i * 0.2)); },
  esya() { setTimeout(() => vox('ganimet'), 400); ton(988, 0.08, 'square', 0.035); ton(1318, 0.16, 'square', 0.035, 0, 0.07); },
  gorevBitti() { [0, 2, 4, 5, 7].forEach((n, i) => kopuz(PENTA[n] * 2, i * 0.09, 0.05)); },
  savasBasla() { setTimeout(() => vox('hucum'), 700); hisirti(0.35, 0.1, 2000, 0, 'bandpass'); kos(0.05, true); kos(0.25, true); },
  atla() { ton(300, 0.3, 'sine', 0.05, 2.2); },
  bolumSonu() { setTimeout(() => vox('bolum'), 1600); kos(0, true); kos(0.3); kos(0.45); [0, 2, 3, 4, 5, 7, 5, 8].forEach((n, i) => kopuz(PENTA[n], 0.2 + i * 0.16, 0.06)); kos(1.6, true); },
  kurt() { kurt(); },
  kopuzEzgi() { [0, 2, 3, 4, 3, 2, 4, 5].forEach((n, i) => kopuz(PENTA[n] * 2, i * 0.13, 0.06)); kopuz(PENTA[0], 0, 0.05); kopuz(PENTA[0], 0.52, 0.05); },
};

function kurt() {   // Bozbörü'nün ulumasi
  if (!ses() || AC.state !== 'running') return;
  const t0 = AC.currentTime;
  const o = AC.createOscillator(), g = AC.createGain(), v = AC.createOscillator(), vg = AC.createGain();
  o.type = 'sawtooth';
  const f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
  o.frequency.setValueAtTime(330, t0);
  o.frequency.linearRampToValueAtTime(560, t0 + 0.35);
  o.frequency.linearRampToValueAtTime(520, t0 + 1.0);
  o.frequency.linearRampToValueAtTime(380, t0 + 1.4);
  v.frequency.value = 5.5; vg.gain.value = 8; v.connect(vg); vg.connect(o.frequency);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(0.05, t0 + 0.15);
  g.gain.setValueAtTime(0.05, t0 + 1.0);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.45);
  o.connect(f); f.connect(g); g.connect(ANA);
  o.start(t0); v.start(t0); o.stop(t0 + 1.5); v.stop(t0 + 1.5);
}

// ---- Müzik: her bölge için tekrar eden kısa bir ezgi ----
const TEMALAR = {
  menu:   { bpm: 76,  kok: 0, desen: [4, -1, 3, 2, 0, -1, 2, -1, 3, 4, 5, -1, 4, 3, 2, -1], bas: [0, 0, 3, 2], davul: 0 },
  harita: { bpm: 92,  kok: 0, desen: [0, 2, 3, 4, 3, -1, 2, 0, 2, 3, 4, 5, 4, -1, 3, 2], bas: [0, 2, 3, 0], davul: 1 },
  orman:  { bpm: 88,  kok: 2, desen: [2, 4, 5, -1, 4, 3, 2, -1, 3, 4, 2, 0, 2, -1, -1, -1], bas: [0, 0, 2, 3], davul: 1 },
  su:     { bpm: 84,  kok: 4, desen: [4, -1, 5, 4, 2, -1, 3, -1, 4, 5, 7, -1, 5, 4, 2, -1], bas: [0, 3, 0, 2], davul: 1 },
  dag:    { bpm: 80,  kok: 1, desen: [5, -1, 4, -1, 3, 2, 3, -1, 2, -1, 0, -1, 2, 3, 2, -1], bas: [0, 0, 2, 2], davul: 1 },
  col:    { bpm: 96,  kok: 3, desen: [0, 1, 2, -1, 4, 2, 1, 0, 2, -1, 4, 5, 4, 2, 1, -1], bas: [0, 0, 0, 3], davul: 2 },
  magara: { bpm: 70,  kok: 0, desen: [0, -1, -1, 2, -1, -1, 1, -1, 0, -1, -1, 3, -1, 2, -1, -1], bas: [0, 0, 1, 0], davul: 1 },
  altay:  { bpm: 84,  kok: 2, desen: [4, 5, 7, -1, 5, 4, 5, -1, 4, 2, 4, 5, 4, -1, 2, -1], bas: [0, 3, 2, 0], davul: 1 },
  savas:  { bpm: 132, kok: 0, desen: [0, 0, 3, 0, 4, 0, 3, 2, 0, 0, 3, 0, 5, 4, 3, 2], bas: [0, 0, 3, 2], davul: 3, sert: true },
  boss:   { bpm: 120, kok: -2, desen: [0, -1, 0, 1, 0, -1, 3, 2, 0, -1, 0, 1, 4, 3, 1, 0], bas: [0, 0, 1, 0], davul: 4, sert: true },
  final:  { bpm: 72,  kok: 0, desen: [4, 5, 7, 5, 4, -1, 2, -1, 4, 5, 4, 2, 0, -1, -1, -1], bas: [0, 2, 3, 0], davul: 0 },
};

let calan = null, zaman = null, adim = 0, sonraki = 0;
function notaF(kok, n) {
  const i = n + 2 + kok;
  const oktav = Math.floor(i / 5);
  const p = [220, 261.63, 293.66, 329.63, 392][((i % 5) + 5) % 5];
  return p * Math.pow(2, oktav - 1);
}

function zamanla() {
  // Kendi müziğinle oyna (G140): Spotify/YouTube çalıyorsa ya da Ayarlar'da "Her zaman" seçiliyse oyun müziği susar, efektler sürer
  if (!calan || !AC || AC.state !== 'running' || window.SesKurtarici?.disMuzik?.() || !muzikAcik()) return;
  const t = TEMALAR[calan];
  const sekiz = 60 / t.bpm / 2;
  if (sonraki < AC.currentTime - 0.1) sonraki = AC.currentTime + 0.05;
  while (sonraki < AC.currentTime + 0.25) {
    const gec = Math.max(0, sonraki - AC.currentTime);
    const n = t.desen[adim % 16];
    if (n >= 0) {
      if (t.sert) ton(notaF(t.kok, n) * 2, sekiz * 0.9, 'square', 0.028, 0, gec, MUZ);
      else kopuz(notaF(t.kok, n) * 2, gec, 0.04, MUZ);
    }
    if (adim % 4 === 0) {
      const b = t.bas[(adim / 4) % 4];
      ton(notaF(t.kok, b) / 2, sekiz * 3.6, t.sert ? 'sawtooth' : 'triangle', t.sert ? 0.025 : 0.035, 0, gec, MUZ);
    }
    if (t.davul === 1 && adim % 8 === 0) kos(gec, false, MUZ);
    if (t.davul === 2 && adim % 4 === 0) kos(gec, adim % 8 === 0, MUZ);
    if (t.davul >= 3) {
      if (adim % 4 === 0) kos(gec, true, MUZ);
      if (adim % 4 === 2) kos(gec, false, MUZ);
      if (t.davul === 4 && adim % 2 === 1) hisirti(0.04, 0.03, 5000, gec, 'highpass', MUZ);
    }
    adim++;
    sonraki += sekiz;
  }
}

export function muzik(tema) {
  if (calan === tema) return;
  calan = tema;
  adim = 0;
  if (!zaman) zaman = setInterval(zamanla, 80);
  if (ses()) {
    sonraki = AC.currentTime + 0.1;
    MUZ.gain.cancelScheduledValues(AC.currentTime);
    MUZ.gain.setValueAtTime(0.0001, AC.currentTime);
    MUZ.gain.exponentialRampToValueAtTime(0.55, AC.currentTime + 0.8);
  }
}

export function muzikDur() { calan = null; }

// Uygulamadan çıkıp dönünce ses motorunu gerekirse sıfırdan kur (ses-kurtarici.js)
window.SesKurtarici?.yenidenKur(() => { AC = null; });
