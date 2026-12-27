import Phaser from 'phaser';
import { W, H, OFS, RENK, BASLIK, yazi, buton, imza, punto, yanda } from '../theme.js';
import { D, kaydet, dil, SV_CAN } from '../state.js';
import { arkaPlan, canli } from '../arka.js';
import { TEMA, gece } from '../cizim/sahne.js';
import { Diyalog } from '../dialog.js';
import { SFX, muzik } from '../ses.js';
import {
  BUYUME, BOLUM_SONU_TORE, BOLUM_SONU_KILIC,
  BOLUM2_SONU_TORE, BOLUM2_SONU_KILIC, RUYA_ALTAY_ATA,
  BOLUM_IDIL_TORE, BOLUM_IDIL_KILIC, BOLUM_KUM_TORE, BOLUM_KUM_KILIC, ERITME,
} from '../data/diyaloglar.js';
import { YOLDAS_ADI } from '../data/yaratiklar.js';
import { SOYLAMALAR, YIGITLER } from '../data/korkut.js';
import { ipucu, puanSor, paylas, tamSurumEkrani } from '../rehber.js';
import { kilitliMi } from '../tamsurum.js';

// Bölüm sonları: hikâye, ödüller (can, güç) ve sonraki bölgeye geçiş
const BOLUMLER = {
  1: { ad: 'Kayın Ormanı', sonraki: 'Idil', sonrakiAd: 'İdil Kıyısı', maxCan: 36, guc: 1.15, zemin: 0x24170c, gok: 0x0b0f24, tema: 'Orman' },
  2: { ad: 'İdil Kıyısı', sonraki: 'Ural', sonrakiAd: 'Ural Dağları', maxCan: 42, guc: 1.3, zemin: 0x6f8f4a, gok: 0x10233a, tema: 'Idil' },
  3: { ad: 'Ural Dağları', sonraki: 'Kizilkum', sonrakiAd: 'Kızılkum', maxCan: 48, guc: 1.45, zemin: 0xcfdbe6, gok: 0x1c2a3a, tema: 'Ural' },
  4: { ad: 'Kızılkum', sonraki: 'Ergenekon', sonrakiAd: 'Ergenekon', maxCan: 54, guc: 1.6, zemin: 0xd9b36a, gok: 0x3a1c10, tema: 'Kizilkum' },
  5: { ad: 'Ergenekon', sonraki: 'Altay', sonrakiAd: 'Altay Dağları', maxCan: 60, guc: 1.75, zemin: 0x2a2622, gok: 0x0b0f24, tema: 'Ergenekon' },
};

export class BolumSonu extends Phaser.Scene {
  constructor() { super('BolumSonu'); }

  init(data) { this.bolum = data?.bolum || 1; }

  create() {
    SFX.bolumSonu(); muzik('menu');
    this.cameras.main.setScroll(0, -OFS);
    const B = BOLUMLER[this.bolum];
    // Bölgenin gecesinde kamp: bölge manzarası karartılır, ateş yanar, kıvılcım uçar (vektör, A7)
    arkaPlan(this, 'bolum' + this.bolum, { tema: gece(TEMA[B.tema]), ufuk: 392, zemin: 428, tepe: 8, ay: [W - 70, 70, 18], ates: [80, 432], tohum: 20 + this.bolum });
    canli(this, { yildiz: B.tema === 'Ergenekon' ? 0 : 22, yildizAlt: 300, ates: [80, 432, 1], kivilcim: B.tema === 'Ergenekon' ? [0, 380] : null });
    this.temur = this.add.image(140, 430, 'b_temur').setOrigin(0.5, 1).setScale(0.6);
    this.boru = this.add.image(230, 430, D().borubuyudu ? 'b_kurt' : 'b_yavru').setOrigin(0.5, 1)
      .setScale(D().borubuyudu ? 0.75 : 0.7).setFlipX(true);
    if (D().bayrak.akboru) this.boru.setTint(0xf4f8ff);
    this.diyalog = new Diyalog(this);
    this.cameras.main.fadeIn(500);

    if (D().bayrak['bolum' + this.bolum]) return D().bolge === 'BolumSonu' ? this.bitir(0) : this.ozet();

    const b = D().bayrak;
    if (this.bolum === 1) {
      this.diyalog.goster(b.tepegozYol === 'tore' ? BOLUM_SONU_TORE : BOLUM_SONU_KILIC, () => this.buyume());
    } else if (this.bolum === 2) {
      this.diyalog.goster(b.evrenYol === 'tore' ? BOLUM_IDIL_TORE : BOLUM_IDIL_KILIC, () => this.bitir(0));
    } else if (this.bolum === 3) {
      const tore = b.bahadirYol === 'tore';
      this.diyalog.goster(tore ? BOLUM2_SONU_TORE : BOLUM2_SONU_KILIC, () => this.bitir(tore ? 5 : 0));
    } else if (this.bolum === 4) {
      this.diyalog.goster(b.sarucaYol === 'tore' ? BOLUM_KUM_TORE : BOLUM_KUM_KILIC, () => this.bitir(0));
    } else {
      this.cameras.main.flash(1200, 255, 154, 58);
      this.diyalog.goster(ERITME, () => this.diyalog.goster(RUYA_ALTAY_ATA, () => this.bitir(0)));
    }
  }

  buyume() {
    const isik = this.add.rectangle(0, 0, W, H, 0xdff2ff, 1).setOrigin(0).setScrollFactor(0).setAlpha(0);
    this.tweens.add({ targets: this.boru, scale: 1.1, duration: 1200, yoyo: true, repeat: 1 });
    this.tweens.add({ targets: isik, alpha: 0.9, duration: 1400, delay: 1200, yoyo: true, onYoyo: () => {
      this.boru.setTexture('b_kurt').setScale(0.75);
      D().borubuyudu = true;
    } });
    this.time.delayedCall(4200, () => {
      isik.destroy();
      this.diyalog.goster(BUYUME, () => this.bitir(0));
    });
  }

  // 1.1: Dede Korkut gelir, o bölgeye denk düşen boyu soylar
  bitir(ekCan) {
    const d = D(), anahtar = 'soyla' + this.bolum;
    if (d.bayrak[anahtar] || !SOYLAMALAR[this.bolum]) return this.bitirAsil(ekCan);
    const k = this.add.image(-40, 430, 'b_korkut').setOrigin(0.5, 1).setScale(0.6);
    this.tweens.add({ targets: k, x: 40, duration: 1400, ease: 'Sine.out', onComplete: () => {
      SFX.kopuzEzgi();
      const ek = d.bayrak.kopuz ? [] : [
        { kim: 'Dede Korkut', metin: 'Seni Otağ\'da göremedim oğul. Al şu kopuzu, dövüşte öfkeyi dindirir.' },
        { kim: 'İpucu', metin: 'Dede Korkut\'un kopuzu artık sende! Dövüşte EŞYA menüsünden "Kopuz çal" ile düşmanın öfkesini dindirebilirsin.' },
      ];
      const s = SOYLAMALAR[this.bolum];
      this.diyalog.goster([{ kim: '', metin: `Dede Korkut kopuzunu düzdü ve bir boy soyladı: "${s.ad}"` }, ...s.satir, ...ek], () => {
        d.bayrak[anahtar] = true; d.bayrak.kopuz = true; kaydet();
        this.bitirAsil(ekCan);
      });
    } });
  }

  // Ödülleri ver, sonraki bölgeye geçişi kaydet
  bitirAsil(ekCan) {
    const d = D(), b = BOLUMLER[this.bolum];
    d.bayrak['bolum' + this.bolum] = true;
    const kalici = ((d.seviye || 1) - 1) * SV_CAN + (d.gorev?.aglar?.bitti ? 5 : 0) + (d.bayrak.bahadirYol === 'tore' ? 5 : 0);
    d.maxCan = Math.max(d.maxCan, b.maxCan + kalici);
    d.can = d.maxCan;
    d.kimiz = Math.max(d.kimiz, 3) + 1;
    d.guc = Math.max(d.guc || 1, b.guc);
    d.bolge = b.sonraki;
    d.konum = null;
    kaydet();
    this.tweens.add({ targets: this.temur, x: this.boru.x, y: 395, duration: 600, onComplete: () => this.ozet() });
  }

  ozet() {
    const d = D(), b = BOLUMLER[this.bolum];
    this.temur.setPosition(this.boru.x, 395);
    const p = this.add.graphics();
    yazi(this, W / 2, 66, `${this.bolum}. BÖLÜM TAMAMLANDI (${this.bolum}/6)`, 20, '#f6d37a', { fontFamily: BASLIK, fontStyle: 'bold' }).setOrigin(0.5).setFontSize(punto(18));
    yazi(this, W / 2, 96, b.ad, 15, '#c9b98f', { fontStyle: 'italic' }).setOrigin(0.5);
    const yol = d.tore >= d.kilic ? 'Töre yolu' : 'Kılıç yolu';
    // satır satır ve ad ad çevrilir: virgüllü ad listesi sözlükte bütün olarak bulunmaz
    const adlar = (l) => (l.length ? l : ['Yok']).map(dil).join(', ');
    const oz = yazi(this, 40, 122, [
      dil(`Bağışlanan: ${d.tore}   Yenilen: ${d.kilic}`),
      `${dil('Yolun:')} ${dil(yol)}`,
      `${dil('Yoldaşlar:')} ${adlar(d.yoldaslar.map((i) => YOLDAS_ADI[i]))}`,
      `${dil('Yiğitler:')} ${adlar((d.yigitler || []).map((i) => YIGITLER[i].ad))}`,
      dil(`Can: ${d.maxCan}   Güç: ×${d.guc.toFixed(1)}   Akçe: ${d.akce || 0}`),
    ].join('\n'), 15, '#f3e6c8',
      { lineSpacing: 8, wordWrap: { width: W - 80 } });
    // Yoldaş ve yiğit çoğalınca yazı kutudan taşıp sahnenin üstüne düşüyordu: kutu yazının boyuna uzar
    const ky = Math.max(300, oz.y + oz.height + 12 - 40);
    p.fillStyle(0x1a110a, 0.94).fillRoundedRect(20, 40, W - 40, ky, 12);
    p.lineStyle(2, RENK.altin).strokeRoundedRect(20, 40, W - 40, ky, 12);

    buton(this, W / 2, 500, yanda(250, 320), 52, `Devam: ${b.sonrakiAd}`, () => {
      // 1. bölüm sonu: Tam Sürüm (G70) — kibarca, bölüm bittikten sonra
      if (kilitliMi(b.sonraki)) return tamSurumEkrani({ bolumSonu: true, sonra: () => this.scene.start(b.sonraki) });
      this.cameras.main.fadeOut(400);
      this.time.delayedCall(420, () => this.scene.start(b.sonraki));
    }, { boyut: 17 });
    buton(this, W / 2 - yanda(64, 82), 562, yanda(120, 156), 40, 'Ana Menü', () => {
      this.cameras.main.fadeOut(400);
      this.time.delayedCall(420, () => this.scene.start('Menu'));
    }, { boyut: 14 });
    buton(this, W / 2 + yanda(64, 82), 562, yanda(120, 156), 40, '📣 Paylaş', () => paylas(
      `Kurt Yolu'nda ${this.bolum}. bölümü (${b.ad}) bitirdim! ${d.yoldaslar.length} yoldaş, ${yol.toLowerCase()}. Temür ile Bozbörü'nün destanı:`), { boyut: 14 });
    imza(this, 640 + OFS - 18);
    // Olumlu an: ilk kez görülen bölüm sonunda rehber, 1. ve 3. bölümde nazik puan sorusu (yalnız telefonda)
    if (window.BildirimOrtak) (window.BildirimOrtak.basari(), window.Titresim && Titresim.basari());
    this.time.delayedCall(700, () => { if (!ipucu(this, 'bolum') && (this.bolum === 1 || this.bolum === 3)) puanSor('bolum' + this.bolum, this); });
  }
}
