// 1.1: Dede Korkut ve Oğuz yiğitlerini haritalara yerleştirir.
// Her harita sahnesinin create() işi bittikten sonra çağrılır.
import { D, kaydet } from './state.js';
import { yazi } from './theme.js';
import { SFX } from './ses.js';
import { KORKUT_ILK, KORKUT_SONRA, YIGIT_KARSILASMA as YK, YAY_BULUNDU, YIGITLER } from './data/korkut.js';

// Engellerin dışında, verilen noktaya en yakın boş yeri bulur
function yerBul(s, x, y) {
  const bos = (px, py) => !s.carpar(px, py) && !s.carpar(px - 14, py) && !s.carpar(px + 14, py) && !s.carpar(px, py - 20);
  if (bos(x, y)) return { x, y };
  for (let r = 16; r < 400; r += 16) {
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 8) {
      const px = Math.round(x + Math.cos(a) * r), py = Math.round(y + Math.sin(a) * r);
      if (bos(px, py)) return { x: px, y: py };
    }
  }
  return { x, y };
}

function insan(s, doku, x, y, ad) {
  const p = yerBul(s, x, y);
  const img = s.add.image(p.x, p.y, doku).setOrigin(0.5, 1).setDepth(p.y);
  const et = yazi(s, p.x, p.y - img.height - 6, ad, 11, '#f6d37a').setOrigin(0.5).setDepth(p.y + 1);
  s.tweens.add({ targets: img, y: p.y - 2, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return { img, et, p };
}

function katil(s, id) {
  const d = D();
  d.yigitler = d.yigitler || [];
  if (!d.yigitler.includes(id)) d.yigitler.push(id);
  kaydet();
  SFX.yoldas();
  s.guncelleArayuz?.();
}

const BASLA = { Otag: [240, 900], Orman: [260, 1440], Idil: [260, 1540], Ural: [260, 1540], Kizilkum: [260, 1540], Ergenekon: [260, 1450], Altay: [260, 1450] };
function basla(s) { const [x, y] = BASLA[s.scene.key] || [240, 900]; return { x, y }; }

export function korkutEkle(s) {
  const d = D();
  d.yigitler = d.yigitler || [];
  const has = (id) => d.yigitler.includes(id);
  const b = basla(s);

  if (s.scene.key === 'Otag') {
    const k = insan(s, 'korkut', 340, 560, 'Dede Korkut');
    s.kisi(k.img, () => (d.bayrak.kopuz ? KORKUT_SONRA : KORKUT_ILK), {
      sonra: () => { if (!d.bayrak.kopuz) { d.bayrak.kopuz = true; kaydet(); SFX.kopuzEzgi(); } },
    });
  }

  if (s.scene.key === 'Orman' && !has('basat')) {
    const y = insan(s, 'y_basat', b.x + 110, b.y - 170, 'Basat');
    s.kisi(y.img, YK.basat, { sonra: () => { katil(s, 'basat'); y.img.destroy(); y.et.destroy(); } });
  }

  if (s.scene.key === 'Idil') {
    if (d.yenilenler.includes('idil_dumrul')) {
      if (!d.bayrak.dumrulSoz) {
        d.bayrak.dumrulSoz = true; kaydet();
        s.time.delayedCall(700, () => s.diyalog.goster(YK.dumrulSonra));
      }
    } else {
      const y = insan(s, 'y_dumrul', b.x - 120, b.y - 220, 'Deli Dumrul');
      // kuru çayın üstündeki köprü
      const g = s.add.graphics().setDepth(y.p.y - 40);
      g.fillStyle(0xb8893e, 0.7).fillRect(y.p.x - 70, y.p.y + 6, 140, 16);
      g.fillStyle(0x7a5230);
      for (let i = -60; i <= 54; i += 12) g.fillRect(y.p.x + i, y.p.y + 2, 8, 24);
      s.kisi(y.img, YK.dumrulGiris, { sonra: () => s.dovus('dumrul', 'idil_dumrul') });
    }
  }

  if (s.scene.key === 'Ural' && !has('beyrek')) {
    const y = insan(s, 'y_beyrek', b.x + 120, b.y - 200, 'Bamsı Beyrek');
    // açık kafes
    const g = s.add.graphics().setDepth(y.p.y + 2);
    g.lineStyle(3, 0x5a5f66);
    for (let i = -22; i <= 22; i += 11) g.lineBetween(y.p.x + i, y.p.y - 52, y.p.x + i, y.p.y);
    g.lineBetween(y.p.x - 22, y.p.y - 52, y.p.x + 22, y.p.y - 52);
    const yp = yerBul(s, b.x - 160, b.y - 520);
    s.toplama('beyrekYay', 'Beyrek\'in yayı', [[yp.x, yp.y, 'yay']], () => {
      d.bayrak.yay = true; kaydet();
      s.diyalog.goster(YAY_BULUNDU);
    });
    s.kisi(y.img, () => (d.bayrak.yay ? YK.beyrekSonra : d.bayrak.beyrekKonustu ? YK.beyrekBekle : YK.beyrekIlk), {
      sonra: () => {
        d.bayrak.beyrekKonustu = true; kaydet();
        if (d.bayrak.yay) { katil(s, 'beyrek'); y.img.destroy(); y.et.destroy(); g.destroy(); }
      },
    });
  }

  if (s.scene.key === 'Kizilkum' && !has('turali')) {
    const y = insan(s, 'y_turali', b.x + 120, b.y - 180, 'Kan Turalı');
    if (d.yenilenler.includes('kum_bugra')) {
      s.time.delayedCall(700, () => s.diyalog.goster(YK.turaliSonra, () => { katil(s, 'turali'); y.img.destroy(); y.et.destroy(); }));
    } else {
      const bp = yerBul(s, y.p.x - 70, y.p.y - 40);
      const bugra = s.add.image(bp.x, bp.y, 'bugra').setOrigin(0.5, 1).setDepth(bp.y);
      s.tweens.add({ targets: bugra, x: bp.x + 14, duration: 500, yoyo: true, repeat: -1 });
      s.kisi(y.img, YK.turaliIlk, { sonra: () => s.dovus('bugra', 'kum_bugra') });
    }
  }

  if (s.scene.key === 'Ergenekon' && !has('kazan')) {
    const y = insan(s, 'y_kazan', b.x - 110, b.y - 160, 'Salur Kazan');
    s.kisi(y.img, YK.kazan, { sonra: () => { katil(s, 'kazan'); y.img.destroy(); y.et.destroy(); } });
  }
}

export { YIGITLER };
