// İlk açılışta dil seçen basış yalnız dili seçer: arkadaki ana menüye geçip oyunu başlatmaz. Kol, klavye ve dokunma; işlemci 1 ve 6 kat yavaş.
// Kol: A, dil sorusu kolu okuduktan sonra ve oyunun sıradaki karesinden önce de basılır (yavaş telefonda sık olan sıra; "takılan"). Taklit koldur.
// Kullanım: npx vite build && node araclar/testler/dil-kol.cjs   (WWW=klasör: başka derleme, YAVAS=1 ya da 6: tek hız)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const WWW = path.resolve(process.env.WWW || path.join(__dirname, '..', '..', 'dist'));
const TUR = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2', mp3: 'audio/mpeg' };
const HIZ = process.env.YAVAS ? [+process.env.YAVAS] : [1, 6];
(async () => {
  const yol = '/opt/pw-browsers/chromium', b = await chromium.launch({ args: ['--mute-audio', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], ...(fs.existsSync(yol) ? { executablePath: yol } : {}) });
  let hata = 0, sayi = 0;
  const dene = async (hiz, dil, [w, h], giris) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: true, serviceWorkers: 'block' }), s = await c.newPage(), sh = []; s.setDefaultTimeout(60000); s.on('pageerror', (e) => sh.push(e.message));
    await c.route('**/*', (r) => { const u = new URL(r.request().url()); if (u.host !== 'localhost') return /^(data|blob):$/.test(u.protocol) ? r.continue() : r.abort(); const f = path.join(WWW, decodeURIComponent(u.pathname)); return fs.existsSync(f) && fs.statSync(f).isFile() ? r.fulfill({ path: f, contentType: TUR[f.split('.').pop()] || 'application/octet-stream' }) : r.fulfill({ status: 404 }); });
    await (await c.newCDPSession(s)).send('Emulation.setCPUThrottlingRate', { rate: hiz });
    await s.addInitScript((kol) => {
      const basili = () => JSON.parse(sessionStorage.getItem('__basili') || '[]');   // basılı düğme sayfa yenilenince de basılı kalır (English)
      if (kol) navigator.getGamepads = () => [{ connected: true, id: 'deneme', index: 0, mapping: 'standard', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, (_, i) => ({ pressed: basili().includes(i), value: +basili().includes(i) })) }];
      window.__bas = (i, v) => sessionStorage.setItem('__basili', JSON.stringify(v ? [i] : []));
      const raf = window.requestAnimationFrame.bind(window), sira = []; window.__dur = false;   // __dur: kareler gecikir
      window.requestAnimationFrame = (f) => raf((t) => { if (window.__dur) sira.push(f); else f(t); });
      window.__sal = () => { window.__dur = false; sira.splice(0).forEach((f) => requestAnimationFrame(f)); };
    }, giris.startsWith('kol'));
    const menude = () => s.waitForFunction(() => window.__oyun && (__oyun.scene.getScene('Menu')?.children?.list.length || 0) > 5 && __oyun.scene.isActive('Menu'));
    const kare = (n) => s.evaluate((n) => new Promise((ok) => { const f = (k) => k ? requestAnimationFrame(() => f(k - 1)) : ok(); f(n); }), n);
    const bak = () => s.evaluate(() => ({ dil: localStorage.getItem('mranduv.dil'), soru: !!document.getElementById('dilSoru'), sahne: __oyun.scene.getScenes(true).map((x) => x.scene.key).join(), perde: document.querySelectorAll('.kr-perde').length, kayit: localStorage.getItem('kurt-yolu-kayit-v1') }));
    const tus = giris === 'bosluk' ? 'Space' : 'Enter', bas = (v) => giris.startsWith('kol') ? s.evaluate((v) => __bas(0, v), v) : s.keyboard[v ? 'down' : 'up'](tus);
    await s.goto('http://localhost/index.html'); await s.waitForSelector('#dilSoru'); await menude(); await s.waitForTimeout(500); await kare(10);
    if (giris === 'enter') { await s.keyboard.press('KeyZ'); await kare(10); }   // oyunun öteki tuşları da soru açıkken arkadaki menüye geçmez
    if (giris === 'dokun') await s.locator(`#dilSoru [data-k=${dil}]`).tap();
    else {
      if (dil === 'en') { if (giris.startsWith('kol')) { await s.evaluate(() => __bas(13, true)); await s.waitForTimeout(400); await s.evaluate(() => __bas(13, false)); await s.waitForTimeout(400); } else await s.keyboard.press('ArrowDown'); }
      if (giris === 'kol-takilan') await s.evaluate(() => { __dur = true; });
      await bas(true);
      if (giris === 'kol-takilan' && dil === 'tr') { await s.waitForFunction(() => !document.getElementById('dilSoru'), null, { polling: 50 }); await s.evaluate(() => __sal()); }
    }
    await s.waitForFunction(() => localStorage.getItem('mranduv.dil') && !document.getElementById('dilSoru') && document.readyState === 'complete', null, { polling: 50 });
    await menude().catch(() => {}); await s.waitForTimeout(1200); await kare(10); const q = await bak();
    if (giris !== 'dokun') { await bas(false); await s.waitForTimeout(300); await kare(10); }
    const q2 = await bak();
    // yeni basış oyunu açar
    if (giris === 'dokun') {
      const n = await s.evaluate(() => { const o = __oyun.scene.getScene('Menu').__butonlar.find((x) => x.active && x.etiket.text === DIL.t('Yeni Destan')), t = o.getWorldTransformMatrix(), k = o.scene.cameras.main, r = __oyun.canvas.getBoundingClientRect(), g = __oyun.scale.gameSize; return [r.left + (t.tx - k.scrollX) * r.width / g.width, r.top + (t.ty - k.scrollY) * r.height / g.height]; });
      await s.touchscreen.tap(...n);
    } else { await bas(true); await kare(8); await bas(false); }
    const acildi = await s.waitForFunction(() => !__oyun.scene.isActive('Menu'), null, { timeout: 15000 }).then(() => true, () => false);
    const durdu = (x) => x.dil === dil && !x.soru && x.sahne === 'Menu' && !x.perde && !x.kayit, iyi = durdu(q) && durdu(q2) && acildi && !sh.length;
    sayi++; hata += !iyi; console.log(`${iyi ? 'tamam ' : 'HATA  '} ${hiz}x ${dil} ${w}x${h} ${giris}: seçen basış ana menüde kaldı, yeni basış oyunu açtı ${iyi ? '' : JSON.stringify([q, q2, acildi, sh])}`); await c.close();
  };
  for (const hiz of HIZ) for (const dil of ['tr', 'en']) for (const boy of [[390, 844], [844, 390]]) for (const giris of ['kol', 'kol-takilan', 'enter', 'bosluk', 'dokun']) {
    try { await dene(hiz, dil, boy, giris); } catch (e) { hata++; sayi++; console.log(`HATA   ${hiz}x ${dil} ${boy.join('x')} ${giris}: ${e.message.split('\n')[0]}`); }
  }
  await b.close(); console.log(`dil-kol: ${sayi} deneme, hata=${hata}`); process.exit(hata ? 1 : 0);
})();
