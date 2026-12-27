/* İngilizce denetimi, 1. kol: kaynak. Oyunun kodundaki her yazı (src/, public/bildirim-paket.js) oyunun kendi sözlüğünden (public/dil.js +
   dil-en.js) geçirilir; çıkan metinde Türkçe sözcük kalıyorsa bulgudur. `${...}` ile kurulan yazılar gerçek adlarla (yaratık, mal, bölge,
   görev...) doldurulup denenir. Hangi ekranda çıktığına bakmaz: hiç oynanmayan yol da yakalanır. Ekranda gerçekten yazılan: ingilizce.py.
   Türkçe sözcük: sözlüğün Türkçe yanında ya da kodda geçen, İngilizce yanında hiç geçmeyen sözcük; ya da çğıöşü taşıyıp İngilizce yanda olmayan.
   Özel adlar (Dede Korkut, Bozbörü, akçe, töre) İngilizce yanda da geçtiği için kendiliğinden serbesttir.
   Kullanım: node ingilizce-kaynak.mjs [--sozcuk]   (--sozcuk: ingilizce.py için sözcük listelerini basar). Çıkış 1 = Türkçe kaldı. */
import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { parseAst } from 'vite';
import { YARATIKLAR } from '../../src/data/yaratiklar.js';

const KOK = path.resolve(import.meta.dirname, '../..');
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8');
// oyunun dil dosyaları, sayfasız
const w = { localStorage: { getItem: () => 'en', setItem() {} }, document: { readyState: 'loading', addEventListener() {}, documentElement: {} } }; w.window = w;
vm.createContext(w); for (const f of ['public/dil-en.js', 'public/dil.js']) vm.runInContext(oku(f), w);
const { DIL_EN, DIL: { t } } = w;

export const sozcukler = (s) => (s.match(/\p{L}+/gu) || []).filter((x) => x.length > 1).map((x) => x.replace(/İ/g, 'i').toLowerCase());
// yazı olmayanlar: kod kimlikleri (küçük harfli tek sözcük), biçim (CSS), sahne ve motor adları, HTML kaçışları
const KIMLIK = /^[a-z0-9_][\w.\-/]*$|^#[0-9a-f]+$|^(ADD|(Sine|Quad)\.\w+|Container|Boot|BolumSonu|Safak|PURCHASED)$/u, BICIM = /[;{]\s*[a-z-]+\s*:|rgba?\(|^\(prefers|^(https?|mailto):|^\W*[.#\[][a-z]|serif/i;

const yazilar = [], havuz = { ad: [], aciklama: [], SOZLER: [], gorev: [] }, ortakEn = [];
const kaynak = (n, s) => s.slice(n.start, n.end), satir = (n, s) => s.slice(0, n.start).split('\n').length;
const ekle = (parca, yer) => { for (const p of parca.join('\u0001').split(/<[^>]*>|&#?\w+;/)) { const l = p.split('\u0001'); if (/\p{L}{2}/u.test(p)) yazilar.push([l, yer]); } };
function gez(n, s, f, ust, dil) {
  if (!n || typeof n.type !== 'string' || n.type === 'ImportDeclaration') return;
  if (n.type === 'Property' && /^(tr|en)$/.test(n.key.name)) dil = n.key.name;
  if (n.type === 'Property' && n.value.type === 'Literal' && typeof n.value.value === 'string') { const a = n.key.name === 'sonrakiAd' ? 'ad' : n.key.name; if (a in havuz) havuz[a].push(n.value.value); }
  if (n.type === 'VariableDeclarator' && n.id.name in havuz && n.init?.type === 'ArrayExpression') havuz[n.id.name].push(...n.init.elements.map((e) => e.value));
  if (n.type === 'CallExpression' && n.callee.property?.name === 'toplama') { havuz.ad.push(n.arguments[1].value); havuz.gorev.push(n.arguments[1].value); }   // yan görev adı
  if (n.type === 'Literal' && typeof n.value === 'string' && !(ust.type === 'Property' && ust.key === n)) {
    if (dil === 'en') ortakEn.push(n.value);
    else if (dil !== 'tr' && !BICIM.test(n.value.replace(/<[^>]*>/g, '')) && !KIMLIK.test(n.value.trim())) ekle([n.value], f + ':' + satir(n, s));
  }
  if (n.type === 'TemplateLiteral') {
    const ham = n.quasis.map((q) => q.value.cooked);
    if (!BICIM.test(ham.join('7').replace(/<[^>]*>/g, ''))) {
      const p = []; ham.forEach((q, i) => { p.push(q); if (n.expressions[i]) p.push('\u0002' + kaynak(n.expressions[i], s)); });
      // etiketli şablonda (HTML) yer tutucu sayıdır; adla dolan yer tutucu yalnız düz yazılarda
      ekle(/</.test(ham.join('')) ? [ham.join('7')] : p, f + ':' + satir(n, s));
    }
  }
  for (const k in n) { const v = n[k]; for (const c of Array.isArray(v) ? v : [v]) if (c && typeof c === 'object' && c.type) gez(c, s, f, n, dil); }
}
function dosyalar(d) { return fs.readdirSync(path.join(KOK, d), { withFileTypes: true }).flatMap((a) => (a.isDirectory() ? (/^(cizim|harita|_onizleme)$/.test(a.name) ? [] : dosyalar(d + '/' + a.name)) : /\.js$/.test(a.name) && a.name !== 'sprites.js' ? [d + '/' + a.name] : [])); }
for (const f of [...dosyalar('src'), 'public/bildirim-paket.js']) gez(parseAst(oku(f)), oku(f), f, {});
const n1 = yazilar.length;
// ortak çekirdekler (değiştirilmez) kendi İngilizcesini taşır: o sözcükler serbest, eksiği burada aranmaz
const havuzN = Object.fromEntries(Object.entries(havuz).map(([k, l]) => [k, l.length])); // ortak dosyadaki ad ve açıklamalar oyunun adları değildir, havuza kalmaz
const vitrinAd = []; for (const f of fs.readdirSync(path.join(KOK, 'public'))) if (/\.js$/.test(f) && !/^(dil|dil-en|bildirim-paket)\.js$/.test(f)) { const s = oku('public/' + f); gez(parseAst(s), s, f, {}); if (f === 'vitrin.js') for (const m of s.matchAll(/\bad:\s*(['"])((?:\\.|(?!\1).)*)\1/g)) vitrinAd.push(m[2]); }
yazilar.length = n1; for (const k in havuz) havuz[k].length = havuzN[k];

const DEGER = Object.values(DIL_EN), EN = new Set([...DEGER, ...ortakEn].flatMap(sozcukler)), TR = new Set([...Object.keys(DIL_EN), ...yazilar.map(([p]) => p.filter((x) => x[0] !== '\u0002').join(' '))].flatMap(sozcukler).filter((x) => !EN.has(x)));
const turkce = (s) => sozcukler(s).filter((x) => !EN.has(x) && (TR.has(x) || /[çğıöşü]/.test(x)));

if (process.argv.includes('--sozcuk')) { console.log(JSON.stringify({ en: [...EN], tr: [...TR], vitrin: vitrinAd.flatMap(sozcukler), yaratik: Object.fromEntries(Object.entries(YARATIKLAR).map(([k, y]) => [k, y.yoldas?.yetenek || ''])) })); process.exit(0); }

const bulgu = new Map(); let denenen = 0;
const dene = (s, yer) => { denenen++; const y = t(s), l = turkce(y); if (l.length && !bulgu.has(s)) bulgu.set(s, [yer, y, l]); };
for (const [p, yer] of yazilar) {
  if (p.length === 1) { dene(p[0], yer); continue; }
  const yuva = p.map((x) => (x[0] !== '\u0002' ? [x] : x === '\u0002g.ad' ? havuz.gorev : /^.((.*\.)?ad|YOLDAS_ADI\[[^(]*|b\.sonrakiAd)$/.test(x) ? havuz.ad : /aciklama$/.test(x) ? havuz.aciklama : /^.SOZLER/.test(x) ? havuz.SOZLER : /^.yol\b/.test(x) ? (/Lower/.test(x) ? ['töre yolu', 'kılıç yolu'] : ['Töre yolu', 'Kılıç yolu']) : ['7']));
  const n = Math.max(...yuva.map((l) => l.length)); for (let i = 0; i < n; i++) dene(yuva.map((l) => l[i % l.length]).join(''), yer);
}
for (const [s, [yer, y, l]] of bulgu) console.log(`${yer}: ${JSON.stringify(s)} → ${JSON.stringify(y)}  [${l.join(', ')}]`);
console.log(`İngilizce, kaynak: ${yazilar.length} yazı, ${denenen} deneme, ${bulgu.size} Türkçe`);
process.exit(bulgu.size ? 1 : 0);
