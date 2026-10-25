// Mağaza ekran görüntülerini üretir (iPhone 6.9", iPad 13", Android).
// Önce: npm run build && npx vite preview --port 4174
// Sonra: node araclar/ekran-goruntuleri.mjs [adres]
import { mkdirSync } from 'node:fs';
const pw = await import(process.env.PLAYWRIGHT_YOLU || 'playwright');
const { chromium } = pw.default || pw;
const ADRES = process.argv[2] || 'http://localhost:4174/';

const durum = (o) => ({ bolge: 'Otag', konum: null, can: 30, maxCan: 30, kimiz: 3, tore: 0, kilic: 0, yoldaslar: [], yigitler: [], yenilenler: [], bayrak: {}, borubuyudu: false, guc: 1, ...o });
const tamamla = (p, sahne) => p.evaluate((sc) => { const d = window.__oyun.scene.getScene(sc).diyalog; d.zam?.remove(); d.metin.setText(d.tam); d.yaziyor = false; }, sahne);
const diyalogIlerle = async (p, sahne, n) => { for (let i = 0; i < n; i++) { await p.evaluate((sc) => { const s = window.__oyun.scene.getScene(sc); s.diyalog.zam?.remove(); s.diyalog.yaziyor = false; s.diyalog.ilerle(); }, sahne); await p.waitForTimeout(60); } await p.waitForTimeout(1600); };

// [ad, kayıt, hazırlık]
const SAHNELER = [
  ['01-menu', null, async (p) => { await p.waitForTimeout(1200); }],
  ['02-altay-ata', durum({ bayrak: { giris: true } }), async (p) => {
    await devam(p);
    await p.evaluate(() => { const s = window.__oyun.scene.getScene('Otag'); s.temur.x = 240; s.temur.y = 500; s.konus(s.kisiler[0]); });
    await p.waitForTimeout(2600);
  }],
  ['01b-dede-korkut', durum({ bolge: 'BolumSonu', borubuyudu: true, maxCan: 36, can: 36, bayrak: { giris: true, ata: true, kopuz: true, tepegoz: true, tepegozYol: 'tore', bolum1: true } }), async (p) => {
    await p.evaluate(() => { const g = window.__oyun; g.scene.getScenes(true).forEach((s) => g.scene.stop(s.scene.key)); g.scene.start('BolumSonu', { bolum: 2 }); });
    await p.waitForTimeout(800);
    await p.evaluate(() => { const s = window.__oyun.scene.getScene('BolumSonu'); s.diyalog.kapat(); s.bitir(0); });
    await p.waitForTimeout(2200);
    await diyalogIlerle(p, 'BolumSonu', 1);
    await tamamla(p, 'BolumSonu');
  }],
  ['03-tepegoz', durum({ bolge: 'Orman', yoldaslar: ['alkarisi', 'karakus'] }), async (p) => {
    await devam(p);
    await savas(p, 'tepegoz', 'Orman', (s) => { s.dCan = 26; s.gok = 70; s.guncelle(); s.dusmanTuru(); });
    await surukle(p, 1800);
  }],
  ['04-ural', durum({ bolge: 'Ural', borubuyudu: true, maxCan: 40, can: 40, guc: 1.3, bayrak: { bolum1: true, uralGiris: true } }), async (p) => {
    await devam(p);
    await p.evaluate(() => { const s = window.__oyun.scene.getScene('Ural'); s.temur.x = 300; s.temur.y = 1000; s.hedef = { x: 380, y: 900 }; });
    await p.waitForTimeout(1500);
  }],
  ['04b-deli-dumrul', durum({ bolge: 'Idil', borubuyudu: true, maxCan: 36, can: 36, guc: 1.15, yigitler: ['basat'], bayrak: { bolum1: true, kopuz: true, idilGiris: true } }), async (p) => {
    await devam(p);
    await p.evaluate(() => { const s = window.__oyun.scene.getScene('Idil'); s.diyalog.kapat(); const k = s.kisiler.find((k) => k.img.texture.key === 'y_dumrul'); s.temur.x = k.img.x + 40; s.temur.y = k.img.y + 50; s.konus(k); });
    await p.waitForTimeout(1200);
    await tamamla(p, 'Idil');
    await p.waitForTimeout(300);
  }],
  ['06-ergenekon', durum({ bolge: 'Ergenekon', borubuyudu: true, maxCan: 54, can: 54, guc: 1.6, bayrak: { bolum1: true, bolum2: true, bolum3: true, bolum4: true, ergGiris: true } }), async (p) => {
    await devam(p);
    await p.evaluate(() => { const s = window.__oyun.scene.getScene('Ergenekon'); s.temur.x = 360; s.temur.y = 860; s.hedef = { x: 380, y: 800 }; });
    await p.waitForTimeout(1500);
  }],
  ['05-karacor', durum({ bolge: 'Altay', borubuyudu: true, maxCan: 55, can: 41, guc: 1.6, tore: 6, yoldaslar: ['alkarisi', 'karakus', 'iye', 'tepegoz', 'tulpar'], bayrak: { bolum1: true, bolum2: true, akboru: true } }), async (p) => {
    await devam(p);
    await savas(p, 'karacor', 'Altay', (s) => { s.dCan = 58; s.ofke = 45; s.gok = 100; s.durum = 'menu'; s.mesajYazi.setText('Karaçor Han\'ın öfkesi azalıyor. Töreyle konuşmaya devam et!'); s.menu.setVisible(true); s.guncelle(); });
    await p.waitForTimeout(500);
  }],
];

// Oyun koordinatını (360×640) ekrandaki noktaya çevirir
async function nokta(p, x, y) {
  const r = await p.$eval('canvas', (c) => { const b = c.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, gh: window.__oyun.config.height }; });
  const ofs = (r.gh - 640) / 2;
  return [r.x + (x * r.w) / 360, r.y + ((y + ofs) * r.h) / r.gh];
}
async function devam(p) { const [x, y] = await nokta(p, 180, 536); await p.mouse.click(x, y); await p.waitForTimeout(1500); }
async function savas(p, tur, donus, fn) {
  await p.evaluate(([tur, donus]) => { const g = window.__oyun; g.scene.getScenes(true).forEach((s) => g.scene.stop(s.scene.key)); g.scene.start('Savas', { yaratik: tur, haritaId: 'x', donus }); }, [tur, donus]);
  await p.waitForTimeout(700);
  await p.evaluate((src) => { const s = window.__oyun.scene.getScene('Savas'); s.time.removeAllEvents(); s.input.removeAllListeners('pointerdown'); (0, eval)('(' + src + ')')(s); }, fn.toString());
}
async function surukle(p, ms) {
  const [x0, y0] = await nokta(p, 180, 550);
  await p.mouse.move(x0, y0); await p.mouse.down();
  const t0 = Date.now(); let i = 0;
  while (Date.now() - t0 < ms) {
    i++;
    const [x, y] = await nokta(p, 180 + Math.sin(i / 3) * 70, 540 + Math.cos(i / 4) * 30);
    await p.mouse.move(x, y); await p.waitForTimeout(60);
  }
}

const CIHAZLAR = [
  ['store/screenshots-ios/iphone', 440, 956, 3],   // 1320 × 2868 (6.9")
  ['store/screenshots-ios/ipad', 1032, 1376, 2],   // 2064 × 2752 (13")
  ['store/screenshots/android', 360, 640, 3],      // 1080 × 1920
];
mkdirSync('store/screenshots-ios', { recursive: true });
mkdirSync('store/screenshots', { recursive: true });
const b = await chromium.launch();
for (const [on, w, h, dpr] of CIHAZLAR) {
  for (const [ad, kayit, hazirla] of SAHNELER) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr });
    const p = await ctx.newPage();
    await p.addInitScript((k) => { try { if (k) localStorage.setItem('kurt-yolu-kayit-v1', JSON.stringify(k)); else localStorage.clear(); } catch (e) {} }, kayit);
    await p.goto(ADRES); await p.waitForTimeout(1000);
    await hazirla(p);
    await p.screenshot({ path: `${on}-${ad}.png` });
    await ctx.close(); console.log('✓', `${on}-${ad}.png`);
  }
}
await b.close();
