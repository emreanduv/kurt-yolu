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

function piksel(scene, anahtar, harita, olcek) {
  const h = harita.length, w = harita[0].length;
  const tex = scene.textures.createCanvas(anahtar, w * olcek, h * olcek);
  const ctx = tex.getContext();
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = harita[y][x];
      if (ch === '.' || !P[ch]) continue;
      ctx.fillStyle = P[ch];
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
    bahadir: BAHADIR, yelbegen: YELBEGEN, golge: GOLGE, muhafiz: MUHAFIZ, karacor: KARACOR })) {
    piksel(scene, ad, harita, 3);
    piksel(scene, 'b_' + ad, harita, harita[0].length > 14 ? 6 : 7);
  }
  piksel(scene, 'kemer', KEMER, 3);
  // Kaçma alanındaki küçük kurt başı (oyuncunun "kalbi")
  piksel(scene, 'kalp', YAVRU.slice(1, 8).map((s) => s), 2);
}
