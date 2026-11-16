import { hdDoku } from './netlik.js';
import * as K from './cizim/kadro.js';
import { DUSMAN, BOY } from './cizim/dusman.js';
import * as E from './cizim/esya.js';
// Piksel sanat dokuları — kodla üretilir, dışarıdan görsel dosyası gerekmez.
// Her harf bir renktir; '.' boştur.
const P = {
  k: '#1a120a', // dış hat
  h: '#6b4423', // kürk börk
  H: '#8a5a2e',
  s: '#e8b98a', // ten
  e: '#1a120a', // göz
  r: '#a8322a', // kaftan
  R: '#c94a35',
  y: '#e0a83a', // altın kemer
  b: '#3a2a1c', // şalvar
  c: '#5a4030', // çizme
  g: '#8d8d86', // boz kurt
  G: '#b4b2a8',
  w: '#e9e6dc',
  n: '#2a2a2a', // burun
  m: '#d08a4a', // ok/ yay
  v: '#4e7d3a', // yeşil
  V: '#77a64f',
  o: '#3f6b2a',
  t: '#5a3a20', // gövde/odun
  T: '#7a5230',
  x: '#2b2b33', // kara zırh
  X: '#45454f',
  q: '#c8c8d0',
  u: '#7a2020', // kan kırmızı
  U: '#e04a3a',
  z: '#f6d37a',
  p: '#9a7ab8',
  P: '#7a5a98',
  i: '#dfe9f2', // kar beyazı
  I: '#a9c3d8',
  f: '#e0602a', // alev
  F: '#f6b04a',
  a: '#1b1726', // gölge
  A: '#3a2f52',
  j: '#6a4a9a',
  l: '#c9a24a', // tunç
  L: '#8a6a2a',
  d: '#d9b36a', // kum
  D: '#b8893e',
  B: '#3f7fb5', // su
  C: '#7fb8e0',
  E: '#a0703a', // deve
  M: '#5a5f66', // demir
  N: '#9aa0a8',
  O: '#ff9a3a', // kor
};

const TEMUR = [
  '....kkkk....',
  '...khHHhk...',
  '..khHHHHhk..',
  '...kssssk...',
  '...ksesek...',
  '....kssk....',
  '..kkrRRrkk..',
  '.ksrRRRRrsk.',
  '.ksryyyyrsk.',
  '..krRRRRrk..',
  '..krrRRrrk..',
  '...kbbbbk...',
  '...kb..bk...',
  '...kb..bk...',
  '..kcc..cck..',
  '............',
];

const YAVRU = [
  '...........',
  '.kk.....kk.',
  '.kgk...kgk.',
  '.kggkkkggk.',
  'kgGgGGGgGgk',
  'kgGeGGGeGgk',
  '.kgGGnGGgk.',
  '..kgwwwgkk.',
  '..kgggggggk',
  '..kgGkkgGgk',
  '..kk....kk.',
];

const KURT = [
  '..kk.......................',
  '.kgk.kk....................',
  '.kggkgk....................',
  'kgGGggk..............kkk...',
  'kgeGGgkkkkkkkkkkkkkkkgggk..',
  'knGGGggggggggggggggggggGgk.',
  '.kwwGGGGGGGGGGGGGGGGGGGGgk.',
  '..kwgGGGGGGGGGGGGGGGGGGgk..',
  '...kgggGGGGGGGGGGGGGGggk...',
  '....kgggggggggggggggggk....',
  '....kgk.kgk.....kgk.kgk....',
  '....kgk.kgk.....kgk.kgk....',
  '....kkk.kkk.....kkk.kkk....',
];

const ONCU = [
  '....kkkk....',
  '...kxXXxk...',
  '..kxXqqXxk..',
  '...kssssk...',
  '...kueuek...',
  '....kssk....',
  '..kkxXXxkk..',
  '.ksxXXXXxsk.',
  '.ksxuuuuxsk.',
  '..kxXXXXxk..',
  '..kxxXXxxk..',
  '...kxxxxk...',
  '...kx..xk...',
  '...kx..xk...',
  '..kxx..xxk..',
  '............',
];

const ALKARISI = [
  '...kvvvvk...',
  '..kvVVVVvk..',
  '.kvVvssvVvk.',
  '.kvvseesvvk.',
  '.kvvsuusvvk.',
  '.kvvvssvvvk.',
  '.kvkpppppkk.',
  'kvvppPPppvvk',
  'kv.ppPPpp.vk',
  'kv.ppppp..vk',
  '...ppppp....',
  '..ppppppp...',
  '.ppp...ppp..',
  '............',
];

const KARAKUS = [
  'kk..........kk',
  'kxk...kk...kxk',
  'kxXk.kxxk.kXxk',
  '.kxXkxXXxkXxk.',
  '..kxXXeXXXxk..',
  '...kxXXzzXk...',
  '....kxXXXk....',
  '.....kxXxk....',
  '......kzk.....',
  '.....kz.zk....',
];

const IYE = [
  '...oooooo...',
  '..oVVvvVVo..',
  '.oVvVVVVvVo.',
  'oVvVvVVvVvVo',
  '.ooVVvvVVoo.',
  '...kTTTTk...',
  '...kTeTek...',
  '...kTTTTk...',
  '..ktTttTtk..',
  '.kt.kTTk.tk.',
  'kt..kTTk..tk',
  '....kTTk....',
  '...ktTTtk...',
  '..kt.kk.tk..',
];

const TEPEGOZ = [
  '......kkkkkkk......',
  '....kkssssssskk....',
  '...kssswwwwwssk....',
  '..ksswwUUUwwsssk...',
  '..kssswUeUwssssk...',
  '..ksssswwwssssssk..',
  '...ksssssssssssk...',
  '...kssukkkkkussk...',
  '....ksssssssssk....',
  '..kkttttTTTttttkk..',
  '.ksttTTTTTTTTTttsk.',
  'kssttTTTTTTTTTttssk',
  'kss.ktTTTTTTTtk.ssk',
  'kss.kttttttttk..ssk',
  '.kk.ksssk.ksssk..k.',
  '....ksssk.ksssk....',
  '...kksssk.ksssk....',
  '...kkkkk...kkkkk...',
];

const OT = [
  '..v..v..',
  '.vVvvVv.',
  'vVzVVzVv',
  '.vVvvVv.',
  '..vtTv..',
  '...tt...',
];


const OKCU = [
  '....kkkk....',
  '...kxXXxk...',
  '..kxXqqXxk..',
  '...kssssk...',
  '...kueuek.m.',
  '....kssk..m.',
  '..kkxXXxkkm.',
  '.ksxXXXXxsmm',
  '.ksxuuuuxsk.',
  '..kxXXXXxk..',
  '..kxxXXxxk..',
  '...kxxxxk...',
  '...kx..xk...',
  '...kx..xk...',
  '..kxx..xxk..',
  '............',
];

const KARIYESI = [
  '....iiii....',
  '..iiIiiIii..',
  '.iIiiiiiiIi.',
  '.iiiIeeIiii.',
  '.iiIiiiiIii.',
  '..iiiIIiii..',
  '.i.iiiiiii.i',
  'i..iIiiIii..',
  '...iiiiiii..',
  '..iIiiiiIi..',
  '.iiiiIIiiii.',
  'iIii....iiIi',
  '.i........i.',
];

const TULPAR = [
  '.......iii.........',
  '......iiIii..kk....',
  '.....iiIiIikkwwk...',
  '....iiIiIikwwwek...',
  '...iiIiIiikwwwwnk..',
  '....iiiikkwwwk.kk..',
  'kk....kwwwwwwk.....',
  'kwkkkkwwwwwwwk.....',
  '.kwwwwwwwwwwwk.....',
  '..kwwwwwwwwwk......',
  '..kwk.kwk.kwk......',
  '..kwk.kwk.kwk......',
  '..kzk.kzk.kzk......',
];

const SAHMERAN = [
  '...kzzzzk...',
  '..kzssssz...',
  '..kseksek...',
  '..ksssssk...',
  '...kssk.....',
  '..kvsssvk...',
  '.kvVsssVvk..',
  '..kvVVVvk...',
  '...kvVVvk...',
  '....kvVvk...',
  '.....kvVvk..',
  '..kvvvVVvk..',
  '.kvVVVVvvk..',
  'kvVk..kvvk..',
  '.kk.....kk..',
];

const BAHADIR = [
  '.....kkkkkk.....',
  '....kxXqqXxk....',
  '...kxXqqqqXxk...',
  '....kssssssk....',
  '....ksuesuek....',
  '.....kssssk.....',
  '..kkkxXXXXxkkk..',
  '.kqxxXXXXXXxxqk.',
  'kqqxXXlllXXXxqqk',
  'kqqxXXXXXXXXxqqk',
  '.kkxxXXllXXxxkk.',
  '...kxxXXXXxxk...',
  '...kxxk..kxxk...',
  '...kxxk..kxxk...',
  '..kxxxk..kxxxk..',
];

const YELBEGEN = [
  '..kk......kk.....',
  '.kffk....kffk....',
  'kfUefk..kfeUfk...',
  '.kfffk..kfffk....',
  '..kfFfkkfFfk.....',
  '...kfFFFFfk......',
  '..kffFFFFffk.....',
  '.kfffFFFFfffk.kk.',
  'kfffffFFfffffkffk',
  'kff.kffffk..kfffk',
  '.k..kffffk...kk..',
  '....kfk.kfk......',
  '...kkk...kkk.....',
];

const GOLGE = [
  '....aaaa....',
  '..aaAAAAaa..',
  '.aAAAAAAAAa.',
  '.aAUAAAAUAa.',
  '.aAAAAAAAAa.',
  '.aAAjAAjAAa.',
  '..aAAAAAAa..',
  '..aAAAAAAa..',
  '.aaAAAAAAaa.',
  'a.aAAaaAAa.a',
  '..a.aA.a.a..',
  '.....a......',
];

const MUHAFIZ = [
  '....kkkk....',
  '...kaAAak...',
  '..kaAjjAak..',
  '...kssssk...',
  '...kueuek...',
  '....kssk....',
  '..kkaAAakk..',
  '.ksaAAAAask.',
  '.ksajjjjask.',
  '..kaAAAAak..',
  '..kaaAAaak..',
  '...kaaaak...',
  '...ka..ak...',
  '...ka..ak...',
  '..kaa..aak..',
  '............',
];

const KARACOR = [
  '......kkkk......',
  '.....kjzzjk.....',
  '....kjzzzzjk....',
  '....kaaaaaak....',
  '....ksssssk.....',
  '....ksUesUk.....',
  '....kssuusk.....',
  '.....kaaak......',
  '..kkkaAjjAakkk..',
  '.kaaaAAjjAAaaak.',
  'kaAaAAAzzAAAaAak',
  'kaAakAAjjAAkaAak',
  '.kk.kAAAAAAk.kk.',
  '....kaAAAAak....',
  '....kaAk.kAak...',
  '...kaaak.kaaak..',
];

const KEMER = [
  '..llll..',
  '.lLzzLl.',
  'lLzLLzLl',
  '.lLzzLl.',
  '..llll..',
];


const KAYIKCI = [
  '....kkkk....',
  '...kxXXxk...',
  '..kxXXXXxk..',
  '...kssssk...',
  '...kueuek...',
  '....kssk....',
  '..kkxBBxkk..',
  '.ksxBBBBxsk.',
  '.ksxuuuuxskT',
  '..kxBBBBxkT.',
  '..kxxBBxxT..',
  '...kxxxxT...',
  '...kx..Tk...',
  '...kx.T.k...',
  '..kxxT.xxk..',
  '............',
];

const SUIYESI = [
  '...kCCCCk...',
  '..kCBBBBCk..',
  '.kCBssssBCk.',
  '.kBseBBesBk.',
  '.kBssBBssBk.',
  '..kBssssBk..',
  '.kCBBBBBBCk.',
  'kCBBCBBCBBCk',
  'kB.BBCCBB.Bk',
  '.k.BBBBBB.k.',
  '...CBBBBC...',
  '..CBBCCBBC..',
  '.CBC....CBC.',
  'C..........C',
];

const AKTURNA = [
  '.......kk.....',
  '......kuuk....',
  '......kwek....',
  '......kwwkzz..',
  '.......kwk....',
  '.......kwk....',
  '..kkkk.kwk....',
  '.kwwwwkwwwk...',
  'kwwwwwwwwwwk..',
  '.kkwwwwwwwkk..',
  '....kwwwwk....',
  '.....kkkk.....',
  '......k.k.....',
  '......z.z.....',
  '.....zz.zz....',
];

const BATAKCIN = [
  '....oooo....',
  '..ooVVVVoo..',
  '.oVVoVVoVVo.',
  'oVVUVVVVUVVo',
  'oVVVVVVVVVVo',
  'oVVVkkkkVVVo',
  '.oVVVVVVVVo.',
  '..oVVVVVVo..',
  '.ovoVVVVovo.',
  'ov.ovVVvo.vo',
  'o..ov..vo..o',
  '...o....o...',
];

const EVREN = [
  '...........kkkk....',
  '..........kBBBBk...',
  '.........kBCUBBBk..',
  '.........kBBBBBzzk.',
  '..........kBBBBkk..',
  '...kkk....kBBBk....',
  '..kBBBk...kBBBk....',
  '.kBCCBBk.kBBBk.....',
  'kBCBBBBBkBBBBk.....',
  'kBBk.kBBBBBBk......',
  'kBk...kBBBBk.......',
  '.k....kBBBk..kkk...',
  '......kBBBBkkBBBk..',
  '.......kBBBBBBCBk..',
  '........kBBBBBBk...',
  '.........kkkkkk....',
];

const ALBASTI = [
  '...kddddk...',
  '..kddddddk..',
  '.kddsssddk..',
  '.kdsUssUsdk.',
  '.kddssssdk..',
  '..kddsudk...',
  '.kpkddddkpk.',
  'kp.kPPPPk.pk',
  'ks.kPPPPk.sk',
  '...kPPPPk...',
  '..kPPPPPPk..',
  '.kPPk..kPPk.',
  '.kk......kk.',
];

const KUMEJDERI = [
  '............kkk...',
  '...........kdDdk..',
  '..........kdUddzk.',
  '.kk.......kddddk..',
  'kdDk.....kdddk....',
  'kddk....kdDdk.....',
  '.kddk..kdDdk......',
  '..kddkkdDdk.......',
  '...kdddDdk........',
  '....kddddk........',
  '...kddkkddk.......',
  '..kDdk..kddk......',
  '..kkk....kkk......',
];

const AKINCI = [
  '....kkkk....',
  '...kxXXxk...',
  '..kxXqqXxk..',
  '...kssssk...',
  '...kueuek...',
  '....kssk..q.',
  '..kkdDDdkkq.',
  '.ksdDDDDdsq.',
  '.ksduuuudsk.',
  '..kdDDDDdk..',
  '..kddDDddk..',
  '...kbbbbk...',
  '...kb..bk...',
  '...kb..bk...',
  '..kcc..cck..',
  '............',
];

const BOZDOGAN = [
  'k............k',
  'kTk........kTk',
  '.kTk.kkkk.kTk.',
  '..kTkkTTTkkTk.',
  '...kTTTeTTTk..',
  '....kTTzzTk...',
  '.....kTTTk....',
  '......kTk.....',
  '......kzk.....',
  '.....kz.zk....',
];

const SARUCA = [
  '.....kkkkkk.....',
  '....kdzzzzdk....',
  '...kdzlllldzk...',
  '....kssssssk....',
  '....ksuesuek....',
  '....kssbbssk....',
  '..kkkdDDDDdkkk..',
  '.kqddDDDDDDddqk.',
  'kqqdDDlllDDDdqqk',
  'kqqdDDDDDDDDdqqk',
  '.kkddDDllDDddkk.',
  '...kddDDDDddk...',
  '...kbbk..kbbk...',
  '...kbbk..kbbk...',
  '..kcccc..cccck..',
];

const YARASA = [
  'k.....kk.....k',
  'ak...kaak...ka',
  'aak.kaUUak.kaa',
  'aaakaaaaaakaaa',
  '.aaaaAAAAaaaa.',
  '..aa.aAAa.aa..',
  '......aa......',
];

const DEMIRCIN = [
  '....kkkk....',
  '...kMNNMk...',
  '..kMNOONMk..',
  '..kMOMMOMk..',
  '..kMMMMMMk..',
  '...kMkkMk...',
  '.kkMMMMMMkk.',
  'kNMMNMMNMMNk',
  'kM.MMMMMM.Mk',
  'kN.MNNNNM.Nk',
  '...MMMMMM...',
  '..kMMk.kMMk.',
  '..kNNk.kNNk.',
];

const ODIYESI = [
  '.....f......',
  '....fFf.....',
  '...fFOFf....',
  '..fFOOOFf...',
  '..fFOeOeFf..',
  '.fFOOOOOOFf.',
  '.fFOOkkOOFf.',
  'fFOOOOOOOOFf',
  'fFFOOOOOOFFf',
  '.fFFOOOOFFf.',
  '..ffFFFFff..',
  '....ffff....',
];

const KAYAIYESI = [
  '...kkkkkk...',
  '..kNMMMMNk..',
  '.kNMMMMMMNk.',
  '.kMUMMMMUMk.',
  '.kMMMMMMMMk.',
  '.kMMkkkkMMk.',
  'kNMMMMMMMMNk',
  'kMMNMMMMNMMk',
  'kMMMMMMMMMMk',
  '.kMMMkkMMMk.',
  '.kMMk..kMMk.',
  '.kkk....kkk.',
];

const BEKCI = [
  '......kkkkkkk......',
  '.....kMNNNNNMk.....',
  '....kMNOOOOONMk....',
  '....kMNOkkkONMk....',
  '....kMMMMMMMMMk....',
  '...kkkMMMMMMMkkk...',
  '..kNMMMMMMMMMMMNk..',
  '.kNMMMNNNNNNNMMMNk.',
  'kNMMk.kMMOMMk.kMMNk',
  'kMMMk.kMOOOMk.kMMMk',
  'kNNk..kMMOMMk..kNNk',
  '.kk...kMMMMMk...kk.',
  '......kMMkMMk......',
  '.....kMMk.kMMk.....',
  '.....kNNk.kNNk.....',
  '....kkkkk.kkkkk....',
];

const AT = [
  '..........kk..',
  '.........kEEk.',
  '........kEEeEk',
  '........kEEEEn',
  '.kk....kEEEk..',
  'kEEkkkkEEEk...',
  'kEEEEEEEEEk...',
  '.kEEEEEEEEk...',
  '.kEk.kEk.kEk..',
  '.kEk.kEk.kEk..',
  '.kkk.kkk.kkk..',
];

const DEVE = [
  '............kk.',
  '...kk.kk...kEEk',
  '..kEEkEEk..kEek',
  '.kEEEEEEEk.kEk.',
  'kEEEEEEEEEkEEk.',
  'kEEEEEEEEEEEk..',
  '.kEEEEEEEEEk...',
  '..kEk.kEk.kEk..',
  '..kEk.kEk.kEk..',
  '..kkk.kkk.kkk..',
];

const AG = [
  'TkTkTkTk',
  'k.k.k.kk',
  'TkTkTkTk',
  'k.k.k.kk',
  'TkTkTkTk',
];

const YUMURTA = [
  '..kkkk..',
  '.kCBBCk.',
  'kCBCBBBk',
  'kBBBCBBk',
  'kBCBBBCk',
  '.kBBBBk.',
  '..kkkk..',
];

const KORUK = [
  '..kkk...',
  '.kTTTk..',
  'kTTTTTkM',
  'kTTlTTkM',
  'kTTTTTkM',
  '.kTTTk..',
  '..kkk...',
];

const TAMGA = [
  '.kkkkk.',
  'kzlllzk',
  'klzlzlk',
  'kllzllk',
  'klzlzlk',
  'kzlllzk',
  '.kkkkk.',
];


// ---- 1.1: Dede Korkut ve Oğuz yiğitleri ----
const KORKUT = [
  '....kkkk....',
  '...kwwwwk...',
  '..kwiiiiwk..',
  '...kssssk...',
  '...ksesek...',
  '...kwssw.k..',
  '..kwwwwwk.kTk',
  '.kAwwwwwAkTTk',
  '.ksAAwwAAskTk',
  '..kAAyyAAk.k.',
  '..kAAAAAAk...',
  '..kAAAAAAk...',
  '..kAAAAAAk...',
  '..kAAAAAAk...',
  '..kcc..cck...',
  '.............',
];
const KOPUZ = [
  '....kk.',
  '...kTk.',
  '..kTk..',
  '.kTk...',
  'kTTTk..',
  'kTzTk..',
  'kTTTk..',
  '.kkk...',
];
const YAY = [
  '.kk....',
  'kwk....',
  'kw.k...',
  'kw..k..',
  'kw..k..',
  'kw.k...',
  'kwk....',
  '.kk....',
];
// Yiğitler: Temür'ün kalıbı, kendi renkleriyle
const SAKALLI = TEMUR.map((r, i) => (i === 5 ? '...khhhhk...' : r));
const YIGIT_KALIP = {
  basat:  [TEMUR,   { r: '#3f6b2a', R: '#5a8f3a', h: '#c9a24a', H: '#e0c070' }],
  dumrul: [TEMUR,   { r: '#2b2b33', R: '#a8322a', h: '#1a120a', H: '#3a2a1c', y: '#8d8d86' }],
  beyrek: [SAKALLI, { r: '#2f5f8f', R: '#3f7fb5', h: '#b4b2a8', H: '#dfe6ef' }],
  turali: [TEMUR,   { r: '#8a6a2a', R: '#c9a24a', h: '#7a2020', H: '#a8322a' }],
  kazan:  [SAKALLI, { r: '#5a3a80', R: '#7a5a98', h: '#3a2a1c', H: '#6b4423', y: '#f6d37a' }],
};
const BUGRA = DEVE.map((r) => r.replace(/E/g, 'x').replace(/e/g, 'U'));

function piksel(scene, anahtar, harita, olcek, renk = null) {
  const h = harita.length, w = Math.max(...harita.map((r) => r.length));
  const tex = scene.textures.createCanvas(anahtar, w * olcek, h * olcek);
  const ctx = tex.getContext();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = harita[y][x];
      const c = (renk && renk[ch]) || P[ch];
      if (ch === '.' || !c) continue;
      ctx.fillStyle = c;
      ctx.fillRect(x * olcek, y * olcek, olcek, olcek);
    }
  }
  tex.refresh();
}

export function dokulariUret(scene) {
  piksel(scene, 'temur', TEMUR, 3);
  piksel(scene, 'yavru', YAVRU, 3);
  piksel(scene, 'kurt', KURT, 3);
  piksel(scene, 'oncu', ONCU, 3);
  piksel(scene, 'alkarisi', ALKARISI, 3);
  piksel(scene, 'karakus', KARAKUS, 3);
  piksel(scene, 'iye', IYE, 3);
  piksel(scene, 'tepegoz', TEPEGOZ, 3);
  piksel(scene, 'ot', OT, 3);
  // Savaş için büyük sürümler
  piksel(scene, 'b_oncu', ONCU, 7);
  piksel(scene, 'b_alkarisi', ALKARISI, 7);
  piksel(scene, 'b_karakus', KARAKUS, 7);
  piksel(scene, 'b_iye', IYE, 7);
  piksel(scene, 'b_tepegoz', TEPEGOZ, 6);
  piksel(scene, 'b_kurt', KURT, 6);
  piksel(scene, 'b_yavru', YAVRU, 6);
  piksel(scene, 'b_temur', TEMUR, 6);
  for (const [ad, harita] of Object.entries({ okcu: OKCU, kariyesi: KARIYESI, tulpar: TULPAR, sahmeran: SAHMERAN,
    bahadir: BAHADIR, yelbegen: YELBEGEN, golge: GOLGE, muhafiz: MUHAFIZ, karacor: KARACOR,
    kayikci: KAYIKCI, suiyesi: SUIYESI, akturna: AKTURNA, batakcin: BATAKCIN, evren: EVREN,
    albasti: ALBASTI, kumejderi: KUMEJDERI, akinci: AKINCI, bozdogan: BOZDOGAN, saruca: SARUCA,
    yarasa: YARASA, demircin: DEMIRCIN, odiyesi: ODIYESI, kayaiyesi: KAYAIYESI, bekci: BEKCI })) {
    piksel(scene, ad, harita, 3);
    piksel(scene, 'b_' + ad, harita, harita[0].length > 14 ? 6 : 7);
  }
  piksel(scene, 'kemer', KEMER, 3);
  for (const [ad, h] of Object.entries({ at: AT, deve: DEVE, ag: AG, yumurta: YUMURTA, koruk: KORUK, tamga: TAMGA })) piksel(scene, ad, h, 3);
  // Oba halkı (yeni çizimler)
  piksel(scene, 'k_ata', KORKUT, 3, { A: '#2f4f7a', w: '#e9eef6', y: '#c9a24a', T: '#7a5230' });
  piksel(scene, 'k_asci', TEMUR, 3, { r: '#e9e6dc', R: '#f6f2e8', y: '#a8322a', h: '#a8322a', H: '#c94a35' });
  piksel(scene, 'k_coban', TEMUR, 3, { r: '#4e7d3a', R: '#77a64f', h: '#e9e6dc', H: '#f6f2e8', y: '#8a5a2e' });
  piksel(scene, 'k_cocuk', TEMUR, 3, { r: '#c9a24a', R: '#e6c46a', h: '#3a2a1c', H: '#5a4030', y: '#3f7fb5' });
  piksel(scene, 'k_tuccar', TEMUR, 3, { r: '#c9a24a', R: '#e6c46a', h: '#f2eee4', H: '#ffffff', y: '#2f5f8f' });
  piksel(scene, 'k_demirci', TEMUR, 3, { r: '#5c4a3a', R: '#7a644e', h: '#3a3a3a', H: '#5c5a55', y: '#8a5a2e' });
  piksel(scene, 'korkut', KORKUT, 3);
  piksel(scene, 'b_korkut', KORKUT, 6);
  piksel(scene, 'kopuz', KOPUZ, 3);
  piksel(scene, 'yay', YAY, 3);
  for (const [ad, [kalip, renk]] of Object.entries(YIGIT_KALIP)) { piksel(scene, 'y_' + ad, kalip, 3, renk); piksel(scene, 'b_y_' + ad, kalip, 6, renk); }
  piksel(scene, 'b_dumrul', YIGIT_KALIP.dumrul[0], 7, YIGIT_KALIP.dumrul[1]);
  piksel(scene, 'bugra', BUGRA, 3);
  piksel(scene, 'b_bugra', BUGRA, 8);
  // Kaçma alanındaki küçük kurt başı (oyuncunun "kalbi")
  piksel(scene, 'kalp', YAVRU.slice(1, 8).map((s) => s), 2);
  hdKadro(scene);
}

// Yüksek çözünürlüklü kadro (Mr. Anduv! görsel kalite tabanı): aynı anahtar ve aynı mantıksal ölçü, çizim vektörden.
function hdKadro(scene) {
  const b = (anahtar, w, h, kutuW, kutuH, fn) => hdDoku(scene, anahtar, w, h, (g) => { g.scale(w / kutuW, h / kutuH); fn(g); });
  for (const [k, s] of [['temur', 1], ['b_temur', 2]]) b(k, 36 * s, 48 * s, 36, 48, (g) => K.insan(g, K.TEMUR_P));
  for (const [k, s] of [['yavru', 1], ['b_yavru', 2]]) b(k, 33 * s, 33 * s, 33, 33, (g) => K.yavru(g));
  for (const [k, s] of [['kurt', 1], ['b_kurt', 2]]) b(k, 81 * s, 39 * s, 81, 39, (g) => K.kurt(g));
  for (const [k, s] of [['korkut', 1], ['b_korkut', 2]]) b(k, 39 * s, 48 * s, 39, 48, (g) => K.korkut(g));
  b('k_ata', 39, 48, 39, 48, (g) => K.korkut(g, K.ATA_P));
  for (const [k, p] of Object.entries(K.OBA)) b(k, 36, 48, 36, 48, (g) => K.insan(g, p));
  // Düşmanlar ve yaratıklar (A5): küçük doku ×1, savaş boyu eski büyütmeyle (geniş haritalar ×2, ötekiler ×7/3)
  for (const [ad, [w, h]] of Object.entries(BOY)) {
    b(ad, w, h, w, h, DUSMAN[ad]);
    const k = w / 3 > 14 ? 2 : 7 / 3;
    b('b_' + ad, Math.round(w * k), Math.round(h * k), w, h, DUSMAN[ad]);
  }
  // Yiğitler, binekler, eşyalar (A6): eski anahtar ve eski ölçü (küçük ×3 kalıp, savaş ×6/×7/×8)
  for (const [ad, f] of Object.entries(E.YIGIT)) { b('y_' + ad, 36, 48, 36, 48, f); b('b_y_' + ad, 72, 96, 36, 48, f); }
  b('b_dumrul', 84, 112, 36, 48, E.YIGIT.dumrul);
  b('at', 42, 33, 42, 33, (g) => E.at(g));
  b('deve', 45, 30, 45, 30, E.deve);
  b('bugra', 45, 30, 45, 30, E.karaBugra);
  b('b_bugra', 120, 80, 45, 30, E.karaBugra);
  for (const [ad, w, h] of [['kemer', 24, 15], ['ag', 24, 15], ['yumurta', 24, 21], ['koruk', 24, 21], ['tamga', 21, 21], ['kopuz', 21, 24], ['yay', 21, 24], ['kalp', 22, 14]]) b(ad, w, h, w, h, E[ad]);
}

// Savaş ve harita efektleri (Boot.js'in ürettiği dokuların HD karşılığı; aynı anahtar ve ölçü)
export function efektleriUret(scene) {
  for (const [ad, [w, h, f]] of Object.entries(E.EFEKT)) hdDoku(scene, ad, w, h, f);
}
