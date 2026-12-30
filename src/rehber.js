/* Kurt Yolu — oyuncu rehberi ve test ekibinin önerileri (Malazgirt Akıncıları 1.6 / CBM 4.4 ile aynı paket):
   - yeni bir şeyle ilk karşılaşınca kısa ipucu kartı ("Anladım" / "Rehberi kapat"), oyun o sırada durur,
   - Nasıl Oynanır ekranı (ana menü, mola menüsü, Ayarlar): bütün ipuçları, görülmeyenler altın çerçeveli,
   - mola menüsü, Ayarlar: ses, puan ver (yalnız telefonda), arkadaşına öner, bize yaz, verilerimi sil.
   Hiçbir veri toplanmaz: puan ve paylaşım telefonun / mağazanın kendi ekranlarıyla yapılır. */
import { Capacitor } from '@capacitor/core';
import { Share } from '@capacitor/share';
import { InAppReview } from '@capacitor-community/in-app-review';
import { D, dil } from './state.js';
import { sesAcik, sesDegistir, konusmaAcik, konusmaDegistir, muzikAcik, muzikDegistir, efektAcik, efektDegistir } from './ses.js';
import pkg from '../package.json';
import { klasikAcik, klasikDegistir } from './kumanda.js';
import { tamAlinabilir, tamMi, fiyat, satinAl, geriYukle } from './tamsurum.js';

export const SURUM = pkg.version;
const ANAHTAR = 'kurt-yolu-rehber', PUAN = 'kurt-yolu-puan';
const KAYIT_ANAHTARLARI = ['kurt-yolu-kayit-v1', 'kurt-yolu-ses', ANAHTAR, PUAN];
const PLAY = 'https://play.google.com/store/apps/details?id=com.anduv.kurtyolu';
const APP_STORE_ID = ''; // App Store Connect → Uygulama Bilgileri → Apple ID (bilinince yazılır)
const APPSTORE = APP_STORE_ID ? `https://apps.apple.com/app/id${APP_STORE_ID}` : 'https://apps.apple.com/tr/search?term=Kurt%20Yolu';

const oku = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
const yaz = (k, v) => { if (window.__silindi) return; try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* depolama yok */ } };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export const platform = () => { try { return Capacitor.getPlatform(); } catch { return 'web'; } };
export const mobil = () => ['ios', 'android'].includes(platform());
export const magaza = () => (platform() === 'ios' ? APPSTORE : PLAY);

/* ---- ipuçları: [başlık, metin] ---- */
export const IPUCU = {
  harita: ['🐾 Yürümek ve konuşmak', 'Gitmek istediğin yere dokun ya da parmağını sürükle; Bozbörü peşinden gelir. Bir kişiye dokununca yanına yürür, konuşursun. Parlayan eşyalar yan görevdir. Oyun kendiliğinden kaydedilir; ❚❚ ile mola verirsin.'],
  savas: ['⚔ Dövüş', 'VUR ile saldırırsın: işaret bir kez geçer, altın bölgedeyken dokun. TÖREYLE KONUŞ menüsünde önce Gözle ile düşmanı tanı, sonra konuşarak öfkesini düşür. Düşmanın adı sararınca BAĞIŞLA; bağışlanan bazı yaratıklar yoldaşın olur. BAĞIŞLA menüsünden kaçabilirsin de (boss dövüşlerinden kaçılmaz). Tecrübe ve seviye (SV) yalnız düşman yenerek gelir. EŞYA / YOLDAŞ menüsünde kımız, yoldaşlar ve yiğitler var.'],
  kac: ['❤ Kaçış', 'Düşman saldırırken kalbi parmağınla sürükle; oklardan, alevlerden ve gölgelerden kaç. Kutunun içinde kaldığın sürece süre bitince sıra yine sende.'],
  dukkan: ['🪙 Seyyar Tüccar', 'Dövüş kazandıkça (bağışlasan da yensen de) akçe kazanırsın. Her bölgede bir tüccar var: kımız, kurut ve bal şerbeti gibi erzak, daha güçlü silah, hasarı azaltan zırh ve Gök çubuğunu hızlandıran tılsım satar. Bölgeler ilerledikçe daha iyi mallar gelir.'],
  gok: ['✦ Gök Öfkesi', 'Gök çubuğu doldu! Vurdukça ve hasar aldıkça dolar. Ekranın altındaki GÖK ÖFKESİ düğmesiyle Bozbörü ile birlikte büyük bir saldırı yaparsın.'],
  yoldas: ['🐺 Yoldaşlar', 'Bağışladığın yaratık yoldaşın oldu. Dövüşte EŞYA / YOLDAŞ menüsünden her yoldaşı bir kez çağırabilirsin; her birinin kendi yeteneği var. Bütün yoldaşları toplayan gizli sonu görür.'],
  bolum: ['🔥 Bölüm sonu', 'Her bölümün sonunda canın ve gücün artar, kımızın tazelenir. Töre ya da kılıç: seçtiğin yol sonu değiştirir.'],
  sinav: ['🐺 Bozkır Sınavı', 'Ana menüden açılan meydan okuma: 1923 dalga (ilk 38 dalga ücretsiz). Her dalgada Bozbörü\'yü sürükleyip saldırılardan kaç; üç canın var. Her 25 dalga bir menzildir: kayıt alınır, canın tazelenir, düşersen oradan devam edersin. Her 100 dalgada Dede Korkut bir söz söyler ve destanına bir kımız eklenir. 1923. dalgayı geçen Bozbörü Ak Börü olur.'],
  kumanda: ['🎮 Klasik kumanda', 'Ayarlar\'dan Klasik kumanda\'yı açarsan ekranın altında yön haçı, A, B ve MENÜ tuşları çıkar. Haritada yön haçıyla yürü, A ile yanındaki kişiyle konuş; diyalogda A ile ilerle; dövüşte yön haçıyla seç, A ile onayla, B ile geri dön; VUR çubuğunda A ile vur; kaçışta kalbi yön haçıyla sür. Telefona ya da bilgisayara bağlı gerçek bir oyun kumandası (Xbox, PlayStation, MFi) ya da klavye (oklar, Z = A, X = B, Esc = MENÜ) de aynı şekilde çalışır.'],
  muzik: ['🎧 Kendi müziğin', 'Spotify, YouTube ya da başka bir uygulamada müzik dinlerken oyna: Ayarlar → Müzik: Kapalı. Oyunun müziği susar, kılıç ve yaratık sesleri müziğinle birlikte çalar.'],
  binek: ['🏇 Bozbörü\'nün sırtında', 'Bozbörü büyüdü, artık sırtındasın: daha hızlı gidersin. Haritadaki işaretli yerlerden Bozbörü seni karşıya atlatır.'],
};
const SIRA = ['harita', 'savas', 'kac', 'gok', 'yoldas', 'bolum', 'binek', 'sinav', 'kumanda', 'muzik'];

export function durum() {
  let d = oku(ANAHTAR, null);
  if (!d) {
    // Eski oyuncu: rehber yokken başlamış bir kayıt varsa, geçtiği yerlerin ipuçlarını zorla gösterme
    d = { gor: {}, kapali: false };
    try {
      const k = JSON.parse(localStorage.getItem('kurt-yolu-kayit-v1') || 'null');
      if (k && (k.bayrak?.ata || (k.yenilenler || []).length)) {
        ['harita', 'savas', 'kac'].forEach((x) => { d.gor[x] = 1; });
        if ((k.yenilenler || []).length > 3) d.gor.gok = 1;
        if ((k.yoldaslar || []).length) d.gor.yoldas = 1;
        if (k.bayrak?.bolum1) { d.gor.bolum = 1; d.gor.binek = 1; }
      }
    } catch { /* bozuk kayıt */ }
    yaz(ANAHTAR, d);
  }
  return d;
}
const kaydet = (d) => yaz(ANAHTAR, d);
export function goruldu(k) { const d = durum(); d.gor[k] = 1; kaydet(d); }
export function bastan() { kaydet({ gor: {}, kapali: false }); }

/* ---- ortak katman (DOM) ---- */
let stil = false;
function stilEkle() {
  if (stil) return; stil = true;
  const s = document.createElement('style');
  s.textContent = `
  .kr-perde{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;background:rgba(18,13,8,.72);padding:16px;
    padding-top:max(16px,env(safe-area-inset-top));padding-bottom:max(16px,env(safe-area-inset-bottom));box-sizing:border-box;touch-action:auto}
  .kr-perde.ust{align-items:flex-start;background:rgba(18,13,8,.35)}
  .kr-kutu{background:#1a110a;border:2px solid #e0a83a;border-radius:12px;color:#f3e6c8;font:15px/1.45 "Trebuchet MS","Segoe UI",Verdana,sans-serif;
    width:100%;max-width:380px;max-height:100%;overflow:auto;padding:16px;box-sizing:border-box;box-shadow:0 6px 24px rgba(0,0,0,.6);-webkit-user-select:none;user-select:none}
  .kr-kutu h2{font:bold 21px Georgia,"Times New Roman",serif;color:#f6d37a;margin:0 0 10px;text-align:center}
  .kr-kutu h3{font:bold 16px Georgia,"Times New Roman",serif;color:#f6d37a;margin:0 0 4px}
  .kr-kutu p{margin:0 0 10px}
  .kr-kutu .soluk{color:#c9b98f;font-size:13px;text-align:center}
  .kr-kutu .imza{color:#e0a83a;font-style:italic;font-size:13px;text-align:center;margin:10px 0 0}
  .kr-dz{display:flex;flex-direction:column;gap:8px}
  .kr-yan{display:flex;gap:8px}.kr-yan>*{flex:1}
  .kr-btn{font:bold 15px "Trebuchet MS","Segoe UI",Verdana,sans-serif;color:#f6d37a;background:#3b2614;border:2px solid #e0a83a;border-radius:8px;padding:10px 12px;cursor:pointer;min-height:44px}
  .kr-btn:active{background:#5a3a1c}.kr-btn.sade{border-color:#6b4423;color:#f3e6c8}.kr-btn.tehlike{border-color:#b83a2b;color:#f3c2b8}.kr-btn.altin{background:#e0a83a;color:#24170c}.kr-btn:disabled{opacity:.6}
  .kr-etk{font-size:12px;color:#c9b98f;text-transform:uppercase;letter-spacing:1px;margin:6px 0 -2px}
  .kr-sat{border:1px solid #3b2614;border-radius:8px;padding:8px 10px;margin:0 0 8px}
  .kr-sat.yeni{border:2px solid #e0a83a;background:#24170c}
  .kr-sat p{margin:0;font-size:14px}
  html.kr-acik .kr-perde{background:rgba(60,45,25,.45)}
  html.kr-acik .kr-kutu{background:#f4ead2;color:#2a1c0e;border-color:#b07a22;box-shadow:0 6px 24px rgba(60,40,10,.35)}
  html.kr-acik .kr-kutu h2,html.kr-acik .kr-kutu h3{color:#7a4d12}
  html.kr-acik .kr-kutu .soluk,html.kr-acik .kr-etk{color:#6b5a3a}
  html.kr-acik .kr-kutu .imza{color:#8a5814}
  html.kr-acik .kr-btn{background:#ead9b2;color:#4a2e10;border-color:#b07a22}
  html.kr-acik .kr-btn:active{background:#dcc592}
  html.kr-acik .kr-btn.sade{border-color:#c4a56a;color:#2a1c0e}
  html.kr-acik .kr-btn.altin{background:#e0a83a;color:#24170c}
  html.kr-acik .kr-btn.tehlike{border-color:#b83a2b;color:#8a2216}
  html.kr-acik .kr-sat{border-color:#d8c497}html.kr-acik .kr-sat.yeni{background:#efe0bb}`;
  document.head.appendChild(s);
}
/* ---- Tema (G125): Sistem / Aydınlık / Koyu. Menü ve paneller temaya uyar; oyun sahnesi kendi renginde kalır. Varsayılan Koyu (oyunun bilinen görünüşü). */
const TEMA_ANAHTAR = 'kurt-yolu-tema';
const TEMA_AD = { sistem: '🌓 Tema: Sistem', aydinlik: '🌓 Tema: Aydınlık', koyu: '🌓 Tema: Koyu' };
let tema = 'koyu';
try { tema = localStorage.getItem(TEMA_ANAHTAR) || 'koyu'; } catch (e) { /* varsayılan */ }
const temaMq = window.matchMedia ? window.matchMedia('(prefers-color-scheme: light)') : null;
function temaUygula() {
  const acik = tema === 'aydinlik' || (tema === 'sistem' && !!(temaMq && temaMq.matches));
  document.documentElement.classList.toggle('kr-acik', acik);
}
if (temaMq && temaMq.addEventListener) temaMq.addEventListener('change', temaUygula);
temaUygula();
function temaSirada() {
  const sira = ['sistem', 'aydinlik', 'koyu']; tema = sira[(sira.indexOf(tema) + 1) % 3];
  try { localStorage.setItem(TEMA_ANAHTAR, tema); } catch (e) { /* yoksay */ }
  temaUygula(); return TEMA_AD[tema];
}
function perde(html, { ust = false } = {}) {
  stilEkle();
  const p = document.createElement('div');
  p.className = 'kr-perde' + (ust ? ' ust' : '');
  p.innerHTML = `<div class="kr-kutu" role="dialog" aria-modal="true">${html}</div>`;
  // dokunuş oyuna geçmesin
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach((e) => p.addEventListener(e, (ev) => ev.stopPropagation()));
  document.body.appendChild(p);
  return p;
}
const bagla = (p, sec, fn) => { p.querySelectorAll(sec).forEach((b) => b.addEventListener('click', (e) => { e.preventDefault(); fn(b, e); })); };
let tostZ;
function tost(m) {
  stilEkle();
  let t = document.getElementById('kr-tost');
  if (!t) { t = document.createElement('div'); t.id = 'kr-tost'; t.style.cssText = 'position:fixed;left:50%;bottom:calc(24px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:60;background:#1a110a;border:2px solid #e0a83a;border-radius:8px;color:#f3e6c8;font:14px "Trebuchet MS",sans-serif;padding:8px 14px;max-width:320px;text-align:center'; document.body.appendChild(t); }
  t.textContent = m; t.hidden = false; clearTimeout(tostZ); tostZ = setTimeout(() => { t.hidden = true; }, 2600);
}

// Sahneyi durdur / sürdür (kart açıkken oyun beklesin)
function dur(scene) { try { if (scene?.sys?.isActive()) { scene.scene.pause(); return true; } } catch { /* */ } return false; }
function surdur(scene, durdu) { try { if (durdu) scene.scene.resume(); } catch { /* */ } }

/* ---- ipucu kartı: ilk karşılaşmada bir kez ---- */
export function ipucu(scene, k, sonra) {
  const d = durum(), x = IPUCU[k];
  if (!x || d.kapali || d.gor[k] || document.querySelector('.kr-perde')) return false;
  const durdu = dur(scene);
  const p = perde(`<h3>${esc(x[0])}</h3><p>${esc(x[1])}</p>
    <div class="kr-yan"><button class="kr-btn" data-a="tamam">Anladım</button><button class="kr-btn sade" data-a="kapat">Rehberi kapat</button></div>`, { ust: true });
  bagla(p, '[data-a]', (b) => {
    const dd = durum(); dd.gor[k] = 1; if (b.dataset.a === 'kapat') dd.kapali = true; kaydet(dd);
    p.remove(); surdur(scene, durdu); sonra && sonra();
  });
  return true;
}

/* ---- Nasıl Oynanır ---- */
export function nasilOynanir(geri) {
  const d = durum();
  const liste = SIRA.map((k) => `<div class="kr-sat${d.gor[k] ? '' : ' yeni'}"><h3>${esc(IPUCU[k][0])}</h3><p>${esc(IPUCU[k][1])}</p></div>`).join('');
  const p = perde(`<h2>❓ Nasıl Oynanır</h2>
    <p>Temür ile kurdu Bozbörü, kaçırılan ağabeyi Ural'ı kurtarmak için altı bölgeyi geçip Altay'ın zirvesine yürür. Yolda yaratıklarla karşılaşırsın: ister kılıçla yen, ister töreyle konuşup bağışla.</p>
    <p class="soluk">Altın çerçeveliler henüz karşılaşmadığın ipuçları.</p>
    ${liste}
    <div class="kr-dz"><button class="kr-btn" data-a="bastan">↺ Rehberi baştan göster</button><button class="kr-btn sade" data-a="geri">Kapat</button></div>
    <p class="soluk"><b>Lisanslar ve kaynaklar:</b> çizimler, müzik ve hikâye Mr. Anduv!; vuruş ve düğme sesleri OpenGameArt CC0 (artisticdude, rubberduck); konuşmalar geliştiricinin kendi sesinden yapay zekâ seslendirmesi (ElevenLabs); Phaser (MIT Lisansı, Photon Storm); Capacitor (MIT Lisansı, Ionic); uygulama simgesi yapay zekâ üretimi (ElevenLabs).</p>
    <p class="imza">Bir Mr. Anduv! yapımıdır.</p>`);
  bagla(p, '[data-a="bastan"]', () => { bastan(); tost('Rehber açıldı: ipuçları yeniden gösterilecek.'); p.remove(); nasilOynanir(geri); });
  bagla(p, '[data-a="geri"]', () => { p.remove(); geri && geri(); });
}

/* ---- Ayarlar ---- */
export function ayarlar(geri) {
  const p = perde(`<h2>⚙ Ayarlar</h2>
    <div class="kr-dz">
      <button class="kr-btn" data-a="ses">${sesAcik() ? '♪ Ses: Açık' : '✕ Ses: Kapalı'}</button>
      <button class="kr-btn" data-a="tema">${TEMA_AD[tema]}</button>
      <button class="kr-btn" data-a="konusma">${konusmaAcik() ? '🗣 Konuşmalar: Açık' : '🗣 Konuşmalar: Kapalı'}</button>
      <button class="kr-btn" data-a="muzik">${muzikAcik() ? '🎵 Müzik: Açık' : '🎵 Müzik: Kapalı'}</button>
      <button class="kr-btn" data-a="efekt">${efektAcik() ? '⚔ Ses efektleri: Açık' : '⚔ Ses efektleri: Kapalı'}</button>
      ${window.GrafikAyar ? `<button class="kr-btn" data-a="grafik">🖼 ${window.GrafikAyar.etiket()}</button>` : ''}
      <button class="kr-btn" data-a="kumanda">${klasikAcik() ? '🎮 Klasik kumanda: Açık' : '🎮 Klasik kumanda: Kapalı'}</button>
      <button class="kr-btn" data-a="dil">🌐 Dil · Language: ${window.DIL ? window.DIL.ad() : 'Türkçe'}</button>
      <button class="kr-btn" data-a="nasil">❓ Nasıl Oynanır</button>
      ${tamAlinabilir() ? '<button class="kr-btn altin" data-a="tam">★ Tam Sürüm</button><button class="kr-btn" data-a="geriyukle">↺ Satın alımı geri yükle</button>' : ''}
      ${mobil() ? '<button class="kr-btn" data-a="puan">★ Puan ver</button>' : ''}
      <button class="kr-btn" data-a="paylas">📣 Arkadaşına öner</button>
      <div class="kr-etk">Görüş ve öneri</div>
      <button class="kr-btn" data-a="yaz">✉ Bize yaz</button>
      <div class="kr-etk">Veriler</div>
      <button class="kr-btn tehlike" data-a="sil">🗑 Verilerimi sil</button>
      <button class="kr-btn sade" data-a="geri">Kapat</button>
    </div>
    <p class="soluk" style="margin-top:10px">Kurt Yolu ${esc(SURUM)} · ${esc(platform())} · Reklam yok, veri toplanmaz.</p>
    <p class="imza">Bir Mr. Anduv! yapımıdır.</p>`);
  bagla(p, '[data-a="ses"]', (b) => { b.textContent = sesDegistir() ? '♪ Ses: Açık' : '✕ Ses: Kapalı'; });
  bagla(p, '[data-a="tema"]', (b) => { b.textContent = temaSirada(); });
  // Müzik / Ses efektleri / Konuşmalar ayrı ayrı (G150): Spotify dinleyen müziği kapatır
  bagla(p, '[data-a="muzik"]', (b) => { b.textContent = muzikDegistir() ? '🎵 Müzik: Açık' : '🎵 Müzik: Kapalı'; });
  bagla(p, '[data-a="efekt"]', (b) => { b.textContent = efektDegistir() ? '⚔ Ses efektleri: Açık' : '⚔ Ses efektleri: Kapalı'; });
  bagla(p, '[data-a="konusma"]', (b) => { b.textContent = konusmaDegistir() ? '🗣 Konuşmalar: Açık' : '🗣 Konuşmalar: Kapalı'; });
  bagla(p, '[data-a="grafik"]', (b) => { b.textContent = '🖼 ' + window.GrafikAyar.dongu(); });   // G152: Otomatik / Düşük / Orta / Yüksek
  bagla(p, '[data-a="dil"]', () => { if (window.DIL) window.DIL.degistir(); });
  bagla(p, '[data-a="kumanda"]', (b) => { b.textContent = klasikDegistir() ? '🎮 Klasik kumanda: Açık' : '🎮 Klasik kumanda: Kapalı'; });
  bagla(p, '[data-a="nasil"]', () => { p.remove(); nasilOynanir(() => ayarlar(geri)); });
  bagla(p, '[data-a="puan"]', () => puanVer());
  bagla(p, '[data-a="tam"]', () => { p.remove(); tamSurumEkrani({ kapat: () => ayarlar(geri) }); });
  bagla(p, '[data-a="geriyukle"]', async (b) => { b.disabled = true; const ok = await geriYukle(); b.disabled = false; tost(ok ? 'Tam Sürüm geri yüklendi. Hayırlı yolculuklar!' : 'Geri yüklenecek satın alım bulunamadı.'); if (ok) { p.remove(); ayarlar(geri); } });
  bagla(p, '[data-a="paylas"]', () => paylas());
  bagla(p, '[data-a="yaz"]', () => bizeYaz());
  bagla(p, '[data-a="sil"]', () => { p.remove(); silOnay(() => ayarlar(geri)); });
  bagla(p, '[data-a="geri"]', () => { p.remove(); geri && geri(); });
}

function silOnay(geri) {
  const p = perde(`<h2>🗑 Verilerimi sil</h2>
    <p>Bu cihazdaki bütün Kurt Yolu verileri silinir: kayıtlı destanın (bölüm, yoldaşlar, seçimler), ses ayarı ve rehber. Bu işlem geri alınamaz.</p>
    <p class="soluk">Bu veriler bu cihazda, iPhone ve iPad'de ayrıca senin iCloud hesabında durur; ikisinden de silinir.</p>
    <p class="soluk">Tam Sürüm satın alımın ve dil seçimin kalır.</p>
    <div class="kr-yan"><button class="kr-btn sade" data-a="hayir">Vazgeç</button><button class="kr-btn tehlike" data-a="evet">Evet, sil</button></div>`);
  bagla(p, '[data-a="evet"]', async () => { await verileriSil(); p.remove(); tost('Verilerin silindi.'); setTimeout(() => location.reload(), 900); });
  bagla(p, '[data-a="hayir"]', () => { p.remove(); geri && geri(); const b = document.querySelector('.kr-perde [data-a="sil"]'); if (b) b.focus(); });
}

/* ---- Tam Sürüm (G70): ilk bölüm ücretsiz, devamı tek seferlik satın alma ---- */
export function tamSurumEkrani({ bolumSonu = false, sinav = 0, sonra, kapat } = {}) {
  if (document.querySelector('.kr-perde')) return;
  if (window.WebKilit && window.WebKilit.var()) { window.WebKilit.ac({ n: sinav || 38, dil: window.DIL ? window.DIL.kod : 'tr', ios: '6824180601', sonra: kapat }); return; }
  const p = perde(`<h2>★ Tam Sürüm</h2>
    <p>${sinav ? `Bozkır Sınavı'nın ${sinav} dalgası ücretsizdi, hepsini geçtin! Kalan dalgalar ve destanın devamı Tam Sürüm ile açılır.` : bolumSonu ? 'Birinci bölüm tamam, Tepegöz yolunu açtı! Destan buradan İdil Kıyısı\'na, Ural Dağları\'na, Kızılkum\'a, Ergenekon\'a ve Altay\'a uzanıyor.' : 'İlk bölüm (Otağ ve Kayın Ormanı) ücretsiz. Destanın devamı Tam Sürüm ile açılır.'}</p>
    <p>Tam Sürüm ile: 5 bölüm daha, Dede Korkut'un boyları, beş Oğuz yiğidi, final ve Bozkır Sınavı'nın 1923 dalgasının hepsi. Tek seferlik ödeme; reklam yok, abonelik yok.</p>
    <div class="kr-dz">
      <button class="kr-btn altin" data-a="al">★ Tam Sürüm'ü al <span class="kr-fiyat"></span></button>
      <button class="kr-btn" data-a="geri">↺ Satın alımı geri yükle</button>
      <button class="kr-btn sade" data-a="sonra">Sonra</button>
    </div>
    <p class="soluk kr-msj" style="margin-top:8px"></p>`);
  const msj = p.querySelector('.kr-msj');
  fiyat().then((f) => { const e = p.querySelector('.kr-fiyat'); if (e && f) e.textContent = '· ' + f; });
  const bitti = () => { p.remove(); tost('Tam Sürüm açıldı. Hayırlı yolculuklar!'); try { SFXbasari(); } catch { /* */ } sonra ? sonra() : kapat && kapat(); };
  bagla(p, '[data-a="al"]', async (b) => {
    b.disabled = true; msj.textContent = '';
    if (await satinAl()) return bitti();
    b.disabled = false; if (!tamMi()) msj.textContent = 'Satın alma tamamlanamadı. Bağlantını kontrol edip yeniden dene.';
  });
  bagla(p, '[data-a="geri"]', async (b) => {
    b.disabled = true;
    if (await geriYukle()) return bitti();
    b.disabled = false; msj.textContent = 'Geri yüklenecek satın alım bulunamadı.';
  });
  bagla(p, '[data-a="sonra"]', () => { p.remove(); kapat && kapat(); });
}
let SFXbasari = () => {};
export function tamSesi(fn) { SFXbasari = fn; }

/* ---- mola menüsü (haritada ve dövüşte) ---- */
export function mola(scene, anaMenuyeDon) {
  if (document.querySelector('.kr-perde')) return;
  const durdu = dur(scene);
  const ac = () => {
    const p = perde(`<h2>❚❚ Mola</h2><div class="kr-dz">
      <button class="kr-btn" data-a="devam">▶︎ Devam et</button>
      <button class="kr-btn" data-a="nasil">❓ Nasıl Oynanır</button>
      <button class="kr-btn" data-a="ayar">⚙ Ayarlar</button>
      <button class="kr-btn sade" data-a="menu">Ana Menü</button></div>
      <p class="soluk" style="margin-top:10px">Destanın kendiliğinden kaydedilir.</p>`);
    bagla(p, '[data-a="devam"]', () => { p.remove(); surdur(scene, durdu); });
    bagla(p, '[data-a="nasil"]', () => { p.remove(); nasilOynanir(ac); });
    bagla(p, '[data-a="ayar"]', () => { p.remove(); ayarlar(ac); });
    bagla(p, '[data-a="menu"]', () => { p.remove(); surdur(scene, durdu); anaMenuyeDon && anaMenuyeDon(); });
  };
  ac();
}

/* ---- Android geri tuşu, ana menüde (G158): oyun sorusuz kapanmaz ---- */
export function cikisSor(scene) {
  if (document.querySelector('.kr-perde')) return;
  const durdu = dur(scene);
  const p = perde(`<h2>Oyundan çıkılsın mı?</h2><p class="soluk">Destanın kendiliğinden kaydedilir.</p>
    <div class="kr-yan"><button class="kr-btn" data-a="hayir">Oyunda kal</button><button class="kr-btn sade" data-a="evet">Çık</button></div>`);
  bagla(p, '[data-a="hayir"]', () => { p.remove(); surdur(scene, durdu); });
  bagla(p, '[data-a="evet"]', () => { p.remove(); surdur(scene, durdu); window.MrAndroid?.cik(); });
}

/* ---- paylaş: telefonun paylaşım menüsü, yoksa tarayıcınınki, yoksa panoya kopyala ---- */
export async function paylas(metin) {
  metin = dil(metin || 'Kurt Yolu: Temür ile kurdu Bozbörü\'nün Altay\'a uzanan destanı. Vur, bağışla ya da töreyle konuş; Dede Korkut da yolda!');   // telefonun paylaşım menüsü sayfa değildir: burada çevrilir
  const url = magaza();
  try {
    if (mobil()) { await Share.share({ title: 'Kurt Yolu', text: metin, url, dialogTitle: dil('Arkadaşına öner') }); return; }
    if (navigator.share) { await navigator.share({ title: 'Kurt Yolu', text: metin, url }); return; }
  } catch (e) { if (/cancel|abort/i.test(e?.message || e?.name || '')) return; }
  try { await navigator.clipboard.writeText(metin + ' ' + url); tost('Bağlantı kopyalandı, istediğin yere yapıştır.'); } catch { tost(url); }
}

/* ---- bize yaz: hazır e-posta ---- */
export function ilerleme() {
  const d = D(), b = d.bayrak || {};
  const bolum = [1, 2, 3, 4, 5].filter((n) => b['bolum' + n]).length;
  return `bölüm ${Math.min(6, bolum + 1)}/6${b.final ? ' (bitti)' : ''}, yoldaş ${(d.yoldaslar || []).length}, yiğit ${(d.yigitler || []).length}, bağış ${d.tore || 0}, yenilen ${d.kilic || 0}`;
}
export function mektup() {
  const konu = `Kurt Yolu – Görüş ve öneri (${SURUM}, ${platform()})`;
  const govde = `Merhaba, oyunla ilgili görüşüm:\n\n\n— Kurt Yolu ${SURUM} · ${platform()} · ${ilerleme()}`;
  return { konu: dil(konu), govde: dil(govde) };
}
export function bizeYaz() {
  const { konu, govde } = mektup();
  location.href = 'mailto:emreanduvart@gmail.com?subject=' + encodeURIComponent(konu) + '&body=' + encodeURIComponent(govde);
}

/* ---- puan: yalnız telefonda; 1. ve 3. bölüm sonunda ve finalde, en çok iki kez, yenilgide asla ---- */
const puanDurum = () => oku(PUAN, { n: 0, tamam: false, son: 0 });
export function puanSor(an, scene) {
  if (!mobil()) return false;
  const pd = puanDurum();
  if (pd.tamam || pd.n >= 2 || pd.son === an || document.querySelector('.kr-perde')) return false;
  pd.son = an; pd.n++; yaz(PUAN, pd);
  const durdu = dur(scene);
  const p = perde(`<h2>Destan hoşuna gidiyor mu?</h2>
    <p style="text-align:center">Kurt Yolu'nu beğendiysen mağazada birkaç yıldız, başka yolculara yol gösterir.</p>
    <div class="kr-dz"><button class="kr-btn" data-a="puan">★ Puan ver</button><button class="kr-btn" data-a="oner">✉ Önerim var</button><button class="kr-btn sade" data-a="sonra">Sonra</button></div>`);
  const kapat = () => { p.remove(); surdur(scene, durdu); };
  bagla(p, '[data-a="puan"]', () => { kapat(); puanVer(); });
  bagla(p, '[data-a="oner"]', () => { kapat(); bizeYaz(); });
  bagla(p, '[data-a="sonra"]', kapat);
  return true;
}
export async function puanVer() {
  const pd = puanDurum(); pd.tamam = true; yaz(PUAN, pd);
  try { if (mobil()) { await InAppReview.requestReview(); return; } } catch { /* mağaza bağlantısına düş */ }
  try { window.open(magaza(), '_blank'); } catch { location.href = magaza(); }
}

/* ---- verilerimi sil: kayıt, ses, rehber, puan sorusu (Tam Sürüm hakkı korunur; mağazadan da geri yüklenebilir) ---- */
export async function verileriSil() {
  window.__silindi = true;   // state.js kaydet, Sinav.js sinavKaydet ve buradaki yaz bundan sonra yazmaz
  try { for (const k of Object.keys(localStorage)) if ((k.startsWith('kurt-yolu') || KAYIT_ANAHTARLARI.includes(k)) && k !== 'kurt-yolu-tam' && !/·[th]$/.test(k)) localStorage.removeItem(k); } catch { /* */ } // Tam Sürüm hakkı ve iCloud silme işareti (·t ·h) korunur
  try { for (const k of ['mranduv_ses_ayar', 'mranduv_grafik', 'mranduv_grafik_oto', 'mranduv_yazi', 'mrAnduvTitresim', 'mrAnduvHis', 'mrAnduvFM']) localStorage.removeItem(k); } catch { /* */ } // ses, grafik, titreşim: varsayılana döner
  try { window.BildirimOrtak?.sil(); } catch { /* */ } // bildirim izni ayarı ve planlanan bildirimler; soruyu açıp vazgeçmek bunlara dokunmaz
  try { sessionStorage.clear(); } catch { /* */ }
  try { if (window.caches) for (const k of await caches.keys()) await caches.delete(k); } catch { /* */ }
}

/* test için */
if (typeof window !== 'undefined') window.__rehber = { durum, bastan, IPUCU, ayarlar, nasilOynanir, puanSor, paylas, bizeYaz, mektup, verileriSil, ilerleme };
