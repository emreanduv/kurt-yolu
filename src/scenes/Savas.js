import Phaser from 'phaser';
import { W, H, OFS, RENK, BASLIK, yazi, buton } from '../theme.js';
import { D, kaydet, svGuc, tecrubeEkle } from '../state.js';
import { YARATIKLAR, YOLDAS_ADI } from '../data/yaratiklar.js';
import { SFX, muzik } from '../ses.js';
import { YIGITLER } from '../data/korkut.js';
import { ipucu, mola } from '../rehber.js';
import { silahCarpani, zirhAzalt, tilsimCarpani, akceOdulu } from '../dukkan.js';

// Sıra tabanlı dövüş: VUR / BAĞIŞLA (bağışla, kaç) / TÖREYLE KONUŞ (gözle + konuşmalar) / EŞYA
// Bağışlanabilir düşmanın adı sararır. Tecrübe ve seviye yalnız düşman yenerek gelir.
// Düşman turunda kaçma mini oyunu, dolunca GÖK ÖFKESİ.
const KUTU = { x: 50, y: 340, w: 260, h: 160 };

export class Savas extends Phaser.Scene {
  constructor(anahtar = 'Savas') { super(anahtar); }

  init(data) {
    this.tur = data.yaratik;
    this.haritaId = data.haritaId;
    this.donus = data.donus;
    this.y = YARATIKLAR[this.tur];
    this.dCan = this.y.can;
    this.ofke = this.y.ofke;
    this.gok = 0;
    this.uyku = false;
    this.kalkan = false;
    this.kullanilan = new Set();
    this.zehir = 0;
    this.asamaUyari = false;
    this.kisa = false;
    this.genis = false;
    this.olumsuz = false;
    this.turaliGuc = false;
    this.kopuzCalindi = false;
    this.durum = 'mesaj';
  }

  create() {
    this.cameras.main.setScroll(0, -OFS);
    this.arkaPlan();
    // Düşman
    this.dusman = this.add.image(W / 2, 250, 'b_' + this.y.doku).setOrigin(0.5, 1);
    if (this.y.boss) this.dusman.y = 262;
    this.tweens.add({ targets: this.dusman, y: this.dusman.y - 6, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    this.adYazi = yazi(this, 16, 14, this.y.ad, 18, '#f3e6c8', { fontFamily: BASLIK, fontStyle: 'bold' });
    this.canBar = this.bar(16, 42, 'Can', 0xb83a2b);
    this.ofkeBar = this.bar(16, 62, 'Öfke', 0xe0602a);

    // Mesaj kutusu
    const mg = this.add.graphics();
    mg.fillStyle(0x1a110a, 0.95).fillRoundedRect(12, 282, W - 24, 104, 10);
    mg.lineStyle(2, RENK.altin).strokeRoundedRect(12, 282, W - 24, 104, 10);
    this.mesajYazi = yazi(this, 26, 294, '', 15, '#f3e6c8', { wordWrap: { width: W - 52 }, lineSpacing: 4 });

    // Oyuncu bilgisi
    this.add.image(28, 418, 'temur').setScale(0.8);
    this.boruIkon = this.add.image(56, 424, D().borubuyudu ? 'kurt' : 'yavru').setScale(D().borubuyudu ? 0.5 : 0.8).setFlipX(true);
    if (D().bayrak.akboru) this.boruIkon.setTint(0xf4f8ff);
    this.oyuncuYazi = yazi(this, 78, 400, '', 15, '#f3e6c8', { fontStyle: 'bold' });
    this.gokBar = this.bar(78, 424, 'Gök', 0x6fa8c9, 200);

    this.menu = this.add.container(0, 0);
    this.altMenu = this.add.container(0, 0);
    this.anaMenu();
    this.guncelle();

    this.kacKatmani = this.add.container(0, 0).setDepth(50).setVisible(false);
    this.maske = this.make.graphics({ add: false });
    this.kacKatmani.setMask(this.maske.createGeometryMask());
    this.mermiler = [];

    // Mola düğmesi (dövüşü durdurur)
    const molaYazi = yazi(this, W - 12, 12, '❚❚', 16, '#e0a83a', { fontStyle: 'bold' }).setOrigin(1, 0).setDepth(90)
      .setInteractive({ useHandCursor: true });
    molaYazi.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); mola(this, () => this.cik('Menu')); });

    muzik(this.y.boss || this.y.final ? 'boss' : 'savas');
    this.cameras.main.fadeIn(300);
    this.mesaj(this.y.giris, () => this.sira());
  }

  arkaPlan() {
    const g = this.add.graphics();
    const renkler = { Orman: [0x1e3318, 0x0e1a0c], Idil: [0x2f5f6e, 0x0e2229], Ural: [0x5d7a94, 0x1c2a3a], Kizilkum: [0xb87a3a, 0x3a2410], Ergenekon: [0x2a2420, 0x0a0806], Altay: [0x2c2440, 0x0d0b14] };
    const [ust, alt] = renkler[this.donus] || [0x2a1d10, 0x120d08];
    const dilim = (640 + 2 * OFS) / 20;
    for (let i = 0; i < 20; i++) {
      const c = Phaser.Display.Color.Interpolate.ColorWithColor(
        Phaser.Display.Color.ValueToColor(ust), Phaser.Display.Color.ValueToColor(alt), 19, i);
      g.fillStyle(Phaser.Display.Color.GetColor(c.r, c.g, c.b)).fillRect(0, -OFS + i * dilim, W, dilim + 1);
    }
    g.fillStyle(0x000000, 0.25).fillEllipse(W / 2, 258, 220, 30);
  }

  bar(x, y, etiket, renk, w = 240) {
    yazi(this, x, y - 2, etiket, 12, '#c9b98f');
    const bx = x + 40;
    const zemin = this.add.rectangle(bx, y, w, 10, 0x000000, 0.6).setOrigin(0, 0).setStrokeStyle(1, 0x6b4423);
    const dolu = this.add.rectangle(bx, y, w, 10, renk).setOrigin(0, 0);
    return { dolu, w };
  }

  barAyarla(b, oran) { this.tweens.add({ targets: b.dolu, width: Math.max(0, Math.min(1, oran)) * b.w, duration: 250 }); }

  guncelle() {
    const d = D();
    this.barAyarla(this.canBar, this.dCan / this.y.can);
    this.barAyarla(this.ofkeBar, this.ofke / 100);
    this.barAyarla(this.gokBar, this.gok / 100);
    this.oyuncuYazi.setText(`Temür & Bozbörü  SV ${d.seviye || 1}  ❤ ${d.can}/${d.maxCan}`);
    this.adYazi?.setColor(this.ofke <= this.y.esik ? '#ffe14d' : '#f3e6c8');   // bağışlanabilir: ad sarı
    this.gokBtn?.setVisible(this.gok >= 100 && this.durum === 'menu');
  }

  // ---- Mesajlar ----
  mesaj(metin, sonra) {
    this.durum = 'mesaj';
    this.menu.setVisible(false); this.altMenu.setVisible(false);
    this.gokBtn?.setVisible(false);
    this.mesajYazi.setText(metin);
    let bitti = false;
    const devam = () => { if (bitti) return; bitti = true; z.remove(); this.input.off('pointerdown', dok); sonra && sonra(); };
    const dok = () => devam();
    const z = this.time.delayedCall(1100 + metin.length * 32, devam);
    this.time.delayedCall(250, () => this.input.on('pointerdown', dok));
  }

  sira() {
    this.durum = 'menu';
    this.mesajYazi.setText(this.ofke <= this.y.esik
      ? `${this.y.ad} artık savaşmak istemiyor gibi. Onu BAĞIŞLAYABİLİRSİN.`
      : 'Ne yapacaksın?');
    this.altMenu.setVisible(false);
    this.menu.setVisible(true);
    this.guncelle();
    ipucu(this, 'savas') || (this.gok >= 100 && ipucu(this, 'gok'));
  }

  anaMenu() {
    const bw = 162, bh = 50;
    this.menu.add([
      buton(this, 96, 488, bw, bh, '⚔ VUR', () => this.vur(), { boyut: 17 }),
      buton(this, 264, 488, bw, bh, '🕊 BAĞIŞLA', () => this.bagisla(), { boyut: 17 }),
      buton(this, 96, 546, bw, bh, '💬 TÖREYLE KONUŞ', () => this.konusMenu(), { boyut: 14 }),
      buton(this, 264, 546, bw, bh, '🎒 EŞYA / YOLDAŞ', () => this.esyaMenu(), { boyut: 14 }),
    ]);
    this.gokBtn = buton(this, W / 2, 606, 330, 46, '✦ GÖK ÖFKESİ ✦', () => this.gokOfkesi(),
      { dolgu: 0x1e3a52, cerceve: 0x9fd0ef, renk: '#dff2ff', boyut: 18 }).setVisible(false);
    this.tweens.add({ targets: this.gokBtn, scale: 1.04, duration: 500, yoyo: true, repeat: -1 });
  }

  // Seçenek listesi: mesaj kutusunun üstüne açılır, 7'den fazlası sayfalanır
  secenekler(liste, sayfa = 0) {
    this.altMenu.removeAll(true);
    const ADET = 7, toplam = Math.ceil(liste.length / ADET);
    const arka = this.add.graphics();
    arka.fillStyle(0x120d08, 1).fillRoundedRect(8, 280, W - 16, 360, 10);
    arka.lineStyle(2, RENK.altin).strokeRoundedRect(8, 280, W - 16, 360, 10);
    this.altMenu.add(arka);
    let y = 304;
    liste.slice(sayfa * ADET, sayfa * ADET + ADET).forEach((s) => {
      const b = buton(this, W / 2, y, 330, 36, s.metin, s.fn, { boyut: s.metin.length > 38 ? 12 : 13 });
      if (s.pasif) b.pasif(true);
      this.altMenu.add(b);
      y += 40;
    });
    this.altMenu.add(buton(this, W / 2, 612, 120, 34, '✕ Kapat', () => this.sira(), { boyut: 13 }));
    if (sayfa > 0) this.altMenu.add(buton(this, 52, 612, 76, 34, '◀︎', () => this.secenekler(liste, sayfa - 1), { boyut: 15 }));
    if (sayfa < toplam - 1) this.altMenu.add(buton(this, W - 52, 612, 76, 34, '▶︎', () => this.secenekler(liste, sayfa + 1), { boyut: 15 }));
    if (toplam > 1) this.altMenu.add(yazi(this, W / 2, 586, `${sayfa + 1}/${toplam}`, 12, '#c9b98f').setOrigin(0.5));
    this.menu.setVisible(false);
    this.gokBtn.setVisible(false);
    this.altMenu.setVisible(true);
    this.durum = 'alt';
  }

  // ---- VUR: zamanlama çubuğu ----
  vur() {
    this.durum = 'vur';
    this.menu.setVisible(false); this.gokBtn.setVisible(false);
    this.mesajYazi.setText('İşaret ortadaki altın bölgeye gelince dokun!');
    const cx = W / 2, y = 520, w = 300;
    const g = this.add.graphics();
    g.fillStyle(0x24170c).fillRoundedRect(cx - w / 2, y - 18, w, 36, 6);
    g.fillStyle(0x6b4423).fillRect(cx - 70, y - 14, 140, 28);
    g.fillStyle(RENK.altin).fillRect(cx - 18, y - 14, 36, 28);
    g.lineStyle(2, RENK.altin).strokeRoundedRect(cx - w / 2, y - 18, w, 36, 6);
    const isaret = this.add.rectangle(cx - w / 2 + 6, y, 6, 44, 0xffffff);
    const hiz = this.y.boss ? 1.25 : 1;
    const tw = this.tweens.add({ targets: isaret, x: cx + w / 2 - 6, duration: 1300 / hiz,   // tek geçiş: dokunmazsan ıska
      onComplete: () => { isaret.x = cx + w; sonuc(); } });
    let bitti = false;
    const sonuc = () => {
      if (bitti) return; bitti = true;
      this.input.off('pointerdown', sonuc);
      tw.stop();
      const fark = Math.abs(isaret.x - cx);
      let hasar = 0, metin;
      const guc = (D().guc || 1) * svGuc() * silahCarpani();
      if (fark <= 18) { hasar = Math.round(8 * guc); metin = 'Tam isabet! Temür\'ün oku hedefi deldi!'; }
      else if (fark <= 70) { hasar = Math.round(5 * guc); metin = 'Kılıç darbesi isabet etti.'; }
      else if (fark <= 140) { hasar = Math.round(2 * guc); metin = 'Sıyırdı...'; }
      else metin = 'Iska!';
      if (hasar && this.turaliGuc) { hasar *= 2; metin += ' Kan Turalı\'nın gücüyle iki kat!'; }
      this.turaliGuc = false;
      if (fark <= 18) SFX.vurTam(); else if (!hasar) SFX.iska();
      this.time.delayedCall(250, () => { g.destroy(); isaret.destroy(); });
      if (hasar) this.vurGoster(hasar);
      this.gok = Math.min(100, this.gok + (hasar ? Math.round((8 + 4) * this.gokCarpan()) : 0));
      this.guncelle();
      this.mesaj(metin + (hasar ? `  (${hasar} hasar)` : ''), () => this.sonrasi());
    };
    this.time.delayedCall(200, () => this.input.on('pointerdown', sonuc));
  }

  gokCarpan() { return (D().bayrak.akboru ? 1.6 : 1) * tilsimCarpani(); }

  vurGoster(hasar, ofkelendir = true) {
    this.dCan = Math.max(0, this.dCan - hasar);
    // Hasar alan düşman öfkelenir
    if (ofkelendir) this.ofke = Math.min(100, this.ofke + 5);
    SFX.vurIsabet();
    this.cameras.main.shake(140, 0.01);
    this.dusman.setTintFill(0xffffff);
    this.time.delayedCall(90, () => this.dusman.clearTint());
    const t = yazi(this, W / 2, 120, '-' + hasar, 28, '#ff6a4a', { fontStyle: 'bold', stroke: '#000', strokeThickness: 4 }).setOrigin(0.5);
    this.tweens.add({ targets: t, y: 80, alpha: 0, duration: 800, onComplete: () => t.destroy() });
    this.guncelle();
  }

  sonrasi() {
    if (this.dCan <= 0) return this.zafer('kilic');
    this.dusmanTuru();
  }

  // ---- BAĞIŞLA ----
  bagisla() {
    const olur = this.ofke <= this.y.esik;
    this.secenekler([
      { metin: olur ? '🕊 Bağışla  (artık savaşmak istemiyor)' : '🕊 Bağışla', fn: () => this.bagislaDene() },
      { metin: this.y.boss || this.y.final ? '🏃 Kaç  (bu dövüşten kaçılmaz)' : '🏃 Kaç', fn: () => this.kacDene() },
    ]);
  }
  kacDene() {
    if (this.y.boss || this.y.final) { SFX.bagisFail(); return this.mesaj('Kaçacak yer yok! Bu dövüşten kaçılmaz.', () => this.dusmanTuru()); }
    if (Math.random() < 0.6) { SFX.konus(); kaydet(); return this.mesaj('Temür ve Bozbörü çalıların arasından sıvıştı.', () => this.cik(this.donus)); }
    SFX.bagisFail();
    this.mesaj(`${this.y.ad} yolu kesti, kaçamadın!`, () => this.dusmanTuru());
  }
  bagislaDene() {
    if (this.ofke <= this.y.esik) return this.zafer('tore');
    SFX.bagisFail();
    this.mesaj(`${this.y.ad} hâlâ öfkeli. Önce TÖREYLE KONUŞ, öfkesini dindir.`, () => this.dusmanTuru());
  }

  // ---- TÖREYLE KONUŞ ----
  konusMenu() {
    this.secenekler([{ metin: '👁 Gözle', fn: () => this.gozle() }, ...this.y.konusma.map((k) => ({ metin: k.metin, fn: () => this.konus(k) }))]);
  }
  gozle() {
    SFX.konus();
    const durum = this.ofke <= this.y.esik ? 'Artık savaşmak istemiyor.' : this.ofke >= 80 ? 'Gözü dönmüş.' : 'Öfkeli ama dinliyor.';
    this.mesaj(`${this.y.ad}: Can ${this.dCan}/${this.y.can} · Vuruş ${this.y.hasar} · Öfke ${this.ofke}. ${durum}`, () => this.dusmanTuru());
  }

  sartSaglandi(sart) {
    const d = D();
    if (sart === 'sifaliOt') return !!d.bayrak.sifaliOt;
    if (sart === 'kemer') return !!d.bayrak.kemer;
    if (sart === 'tore10') return d.tore >= 10;
    if (sart === 'yumurta') return !!d.bayrak.yumurta;
    if (sart === 'kervan') return !!d.bayrak.kervan;
    if (sart === 'tamga') return !!d.bayrak.tamga;
    return false;
  }

  konus(k) {
    if (k.etki === 'ozel') {
      if (!this.sartSaglandi(k.sart)) { SFX.bagisFail(); return this.mesaj(k.olumsuz, () => this.dusmanTuru()); }
      SFX.konus();
      this.ofke = 0;
      this.guncelle();
      return this.mesaj(k.olumlu, () => this.dusmanTuru());
    }
    const taban = this.y.taban || 0;
    if (k.etki < 0) SFX.konus(); else SFX.bagisFail();
    this.ofke = Phaser.Math.Clamp(this.ofke + k.etki, taban, 100);
    this.guncelle();
    let ek = '';
    if (taban && this.ofke === taban && k.etki < 0) ek = this.y.tabanSoz || '';
    this.mesaj(k.cevap + ek, () => this.dusmanTuru());
  }

  // ---- EŞYA / YOLDAŞ ----
  esyaMenu() {
    const d = D();
    const liste = [{
      metin: `Kımız iç (+12 can)  ×${d.kimiz}`, pasif: d.kimiz <= 0 || d.can >= d.maxCan,
      fn: () => { d.kimiz--; this.iyiles(12); this.mesaj('Temür kımızı kana kana içti. Can +12', () => this.dusmanTuru()); },
    }];
    if (d.kurut) liste.push({ metin: `Kurut ye (+25 can)  ×${d.kurut}`, pasif: d.can >= d.maxCan, fn: () => { d.kurut--; this.iyiles(25); this.mesaj('Temür sert kurutu dişledi. Can +25', () => this.dusmanTuru()); } });
    if (d.bal) liste.push({ metin: `Bal şerbeti iç (canı doldurur)  ×${d.bal}`, pasif: d.can >= d.maxCan, fn: () => { d.bal--; this.iyiles(d.maxCan); this.mesaj('Bal şerbeti damarlarına can verdi. Can doldu!', () => this.dusmanTuru()); } });
    if (d.bayrak.kopuz) liste.push({ metin: 'Kopuz çal (öfke −25)', pasif: this.kopuzCalindi, fn: () => this.kopuz() });
    (d.yigitler || []).forEach((id) => {
      liste.push({ metin: `${YIGITLER[id].ad}: ${YIGITLER[id].aciklama}`, pasif: this.kullanilan.has(id), fn: () => this.yigit(id) });
    });
    d.yoldaslar.forEach((id) => {
      const y = YARATIKLAR[id].yoldas;
      liste.push({ metin: `${YOLDAS_ADI[id]}: ${y.aciklama}`, pasif: this.kullanilan.has(id), fn: () => this.yoldas(id, y.yetenek) });
    });
    this.secenekler(liste);
  }

  iyiles(n) { SFX.iyiles(); const d = D(); d.can = Math.min(d.maxCan, d.can + n); this.guncelle(); }

  yoldas(id, yetenek) {
    this.kullanilan.add(id);
    SFX.yoldas();
    const ad = YOLDAS_ADI[id];
    if (yetenek === 'uyut') { this.uyku = true; return this.mesaj(`${ad} bir ninni mırıldandı. ${this.y.ad} uyuklamaya başladı!`, () => this.dusmanTuru()); }
    if (yetenek === 'pence') { this.vurGoster(6); return this.mesaj(`${ad} gökten pençeleriyle daldı! (6 hasar)`, () => this.sonrasi()); }
    if (yetenek === 'sifa') { this.iyiles(10); return this.mesaj(`${ad} yapraklarını savurdu. Can +10`, () => this.dusmanTuru()); }
    if (yetenek === 'arin') { this.iyiles(12); return this.mesaj(`${ad} serin suyuyla yaralarını yıkadı. Can +12`, () => this.dusmanTuru()); }
    if (yetenek === 'hiz') { this.kisa = true; return this.mesaj(`${ad} gökte süzüldü, düşmanın dikkatini dağıttı!`, () => this.dusmanTuru()); }
    if (yetenek === 'kor') { this.uyku = true; return this.mesaj(`${ad} kum savurdu! ${this.y.ad} bir tur göremeyecek.`, () => this.dusmanTuru()); }
    if (yetenek === 'isit') { this.gok = 100; this.guncelle(); return this.mesaj(`${ad} Bozbörü\'nün kürkünde alevlendi. GÖK ÖFKESİ hazır!`, () => this.dusmanTuru()); }
    if (yetenek === 'genis') { this.genis = true; return this.mesaj(`${ad} kanatlarını açtı. Kaçmak için daha çok yerin var!`, () => this.dusmanTuru()); }
    if (yetenek === 'zehir') { this.zehir = 3; return this.mesaj(`${ad}\'ın yılanları ${this.y.ad}\'ı soktu. Üç tur zehirlenecek!`, () => this.dusmanTuru()); }
    if (yetenek === 'alev') { this.vurGoster(Math.round(12 * (D().guc || 1))); return this.mesaj(`${ad} iki başından birden ateş püskürdü!`, () => this.sonrasi()); }
    if (yetenek === 'kalkan') { this.kalkan = true; return this.mesaj(`${ad} önünüze dikildi. Bir saldırıyı karşılayacak!`, () => this.dusmanTuru()); }
  }

  // ---- 1.1: Dede Korkut'un kopuzu ve Oğuz yiğitleri ----
  kopuz() {
    this.kopuzCalindi = true;
    SFX.kopuzEzgi();
    const taban = this.y.taban || 0;
    this.ofke = Math.max(taban, this.ofke - 25);
    this.guncelle();
    this.mesaj(`Temür Dede Korkut'un kopuzunu çaldı. ${this.y.ad} dinledi, öfkesi yatıştı.`, () => this.dusmanTuru());
  }

  yigit(id) {
    this.kullanilan.add(id);
    SFX.yoldas();
    const ad = YIGITLER[id].ad, guc = D().guc || 1;
    if (id === 'basat') {
      const goz = this.tur === 'tepegoz';
      const h = Math.round(10 * guc) * (goz ? 3 : 1);
      this.vurGoster(h);
      return this.mesaj(goz ? `Basat okunu tam Tepegöz'ün gözüne saldı! (${h} hasar)` : `Basat nişan aldı, oku hedefi buldu. (${h} hasar)`, () => this.sonrasi());
    }
    if (id === 'dumrul') { this.olumsuz = true; return this.mesaj(`${ad} topuzunu kaldırdı: "Ölüm bu dövüşte sana yaklaşamaz!"`, () => this.dusmanTuru()); }
    if (id === 'beyrek') {
      const h = Math.round(4 * guc) * 3;
      this.vurGoster(h);
      return this.mesaj(`${ad} kirişsiz yayından üç ok birden saldı! (${h} hasar)`, () => this.sonrasi());
    }
    if (id === 'turali') { this.turaliGuc = true; return this.mesaj(`${ad} yumruklarını sıktı: "Sıradaki vuruşun iki kat olsun!"`, () => this.dusmanTuru()); }
    if (id === 'kazan') {
      this.gok = 100; this.iyiles(8);
      return this.mesaj(`${ad} Bozbörü'ye baktı: "Kurt yüzü mübarektir!" Gök Öfkesi doldu, can +8.`, () => this.dusmanTuru());
    }
  }

  // ---- GÖK ÖFKESİ ----
  gokOfkesi() {
    this.gok = 0;
    SFX.gokOfkesi();
    this.durum = 'mesaj';
    this.menu.setVisible(false); this.gokBtn.setVisible(false);
    const isik = this.add.rectangle(0, 0, W, H, 0x9fd0ef, 1).setOrigin(0).setDepth(80).setScrollFactor(0).setAlpha(0);
    const kurt = this.add.image(-120, 210, 'b_kurt').setDepth(81).setFlipX(true).setTint(D().bayrak.akboru ? 0xffffff : 0xdff2ff);
    this.tweens.add({ targets: isik, alpha: 0.55, duration: 200, yoyo: true, hold: 500 });
    this.tweens.add({ targets: kurt, x: W + 140, duration: 900, ease: 'Quad.in', onComplete: () => {
      kurt.destroy(); isik.destroy();
      const ak = D().bayrak.akboru;
      const h = Math.round((ak ? 28 : 20) * (D().guc || 1));
      this.vurGoster(h);
      this.mesaj(ak ? `GÖK ÖFKESİ! Akbörü gök mavisi bir ışıkla parladı, Temür\'le birlikte daldı! (${h} hasar)`
        : `GÖK ÖFKESİ! Bozbörü gümüş bir ışığa büründü, Temür\'le birlikte saldırdı! (${h} hasar)`, () => this.sonrasi());
    } });
  }

  // ---- DÜŞMAN TURU: kaçma mini oyunu ----
  dusmanTuru() {
    if (this.zehir > 0) {
      this.zehir--;
      this.vurGoster(Math.round(4 * (D().guc || 1)), false);
      if (this.dCan <= 0) return this.mesaj(`Zehir etkisini gösterdi!`, () => this.zafer('kilic'));
    }
    if (this.uyku) { this.uyku = false; return this.mesaj(`${this.y.ad} şaşkın... Saldıramadı.`, () => this.sira()); }
    const sakin = this.ofke <= this.y.esik;
    let sure = sakin ? 2200 : (this.y.boss ? 4600 : 4000);
    if (this.kisa) { this.kisa = false; sure = Math.round(sure / 2); }
    this.kac(sure, sakin);
  }

  kac(sure, sakin) {
    this.durum = 'kac';
    this.menu.setVisible(false); this.altMenu.setVisible(false); this.gokBtn.setVisible(false);
    if (!sakin) SFX.dusmanSaldiri();
    this.mesajYazi.setText(sakin ? `${this.y.ad} isteksizce saldırıyor...` : 'Bozbörü\'yü sürükle, saldırılardan kaç!');
    const k = this.kacKatmani; k.removeAll(true); k.setVisible(true);
    const bw = this.genis ? 330 : KUTU.w, bx = (W - bw) / 2, by = KUTU.y + 100;
    this.maske.clear().fillStyle(0xffffff).fillRect(bx - 2, by - 2, bw + 4, KUTU.h + 4);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.85).fillRect(bx, by, bw, KUTU.h);
    g.lineStyle(3, this.genis ? 0x9fd0ef : 0xffffff).strokeRect(bx, by, bw, KUTU.h);
    k.add(g);
    this.alan = new Phaser.Geom.Rectangle(bx + 8, by + 8, bw - 16, KUTU.h - 16);
    this.kalp = this.add.image(W / 2, KUTU.y + 100 + KUTU.h / 2, 'kalp');
    k.add(this.kalp);
    this.hedefKalp = { x: this.kalp.x, y: this.kalp.y };
    this.dokunulmaz = 0;
    this.mermiler = [];

    this.surukle = (p) => { if (p.isDown) { this.hedefKalp = { x: p.worldX, y: p.worldY - 30 }; } };
    this.input.on('pointermove', this.surukle);
    this.input.on('pointerdown', this.surukle);

    const oran = this.dCan / this.y.can;
    let desenler, faz2 = false;
    const tum = this.y.desen;
    if (this.y.final) {
      // Karaçor: üç aşama
      if (oran > 0.66) desenler = [tum[0], tum[1]].slice(Math.floor(Math.random() * 2)).slice(0, 1);
      else if (oran > 0.33) { desenler = [tum[1], tum[2]]; }
      else { desenler = [tum[2], tum[3], tum[0]]; faz2 = true; }
    } else if (this.y.boss && oran <= 0.5) { desenler = tum; faz2 = true; }
    else desenler = [tum[Math.floor(Math.random() * tum.length)]];
    if (this.y.boss && !this.asamaUyari && faz2) {
      this.asamaUyari = true;
      this.cameras.main.shake(300, 0.015);
      this.mesajYazi.setText(`${this.y.ad} öfkeden kudurdu! Saldırıları hızlandı!`);
    }
    const carpan = (faz2 ? 0.75 : 1) * (sakin ? 2 : 1);
    this.uretenler = desenler.map((d) => this.time.addEvent({ delay: this.aralik(d) * carpan, loop: true, callback: () => this.uret(d) }));
    this.time.delayedCall(sure, () => this.kacBitti());
    ipucu(this, 'kac');
  }

  aralik(d) { return { oklar: 420, yapraklar: 240, kanat: 560, kokler: 620, kaya: 480, goz: 1000, kar: 200, zehir: 650, alev: 520, golge: 1100, zincir: 1400, su: 300, kum: 160, yarasa: 600, kivilcim: 900 }[d] || 500; }

  uret(d) {
    const a = this.alan;
    const ekle = (img, vx, vy, r = 7, extra = {}) => { this.kacKatmani.add(img); this.mermiler.push({ img, vx, vy, r, ...extra }); };
    if (d === 'oklar') {
      const sol = Math.random() < 0.5;
      const y = Phaser.Math.Between(a.y, a.bottom);
      ekle(this.add.image(sol ? a.x - 20 : a.right + 20, y, 'ok').setFlipX(!sol), sol ? 170 : -170, 0, 6);
    } else if (d === 'yapraklar') {
      ekle(this.add.image(Phaser.Math.Between(a.x, a.right), a.y - 10, 'yaprak'), 0, 95, 5, { salin: Math.random() * 6 });
    } else if (d === 'kanat') {
      const sol = Math.random() < 0.5;
      const bx = sol ? a.x : a.right, by = a.y;
      const aci = Phaser.Math.Angle.Between(bx, by, this.kalp.x, this.kalp.y);
      const img = this.add.image(bx, by, 'tuy').setRotation(aci + Math.PI);
      ekle(img, Math.cos(aci) * 190, Math.sin(aci) * 190, 6);
    } else if (d === 'kokler') {
      const x = Phaser.Math.Clamp(this.kalp.x + Phaser.Math.Between(-30, 30), a.x + 8, a.right - 8);
      const uyari = this.add.rectangle(x, a.bottom - 4, 16, 8, 0xe04a3a, 0.8);
      this.kacKatmani.add(uyari);
      this.time.delayedCall(450, () => {
        uyari.destroy();
        if (this.durum !== 'kac') return;
        const kok = this.add.image(x, a.bottom + 60, 'kok').setOrigin(0.5, 1);
        ekle(kok, 0, -260, 7, { kok: true, omur: 900 });
      });
    } else if (d === 'kaya') {
      ekle(this.add.image(Phaser.Math.Between(a.x, a.right), a.y - 14, 'kaya'), Phaser.Math.Between(-20, 20), 150, 11);
    } else if (d === 'kar') {
      ekle(this.add.image(Phaser.Math.Between(a.x - 40, a.right + 40), a.y - 10, 'karT'), Phaser.Math.Between(-60, 60), 115, 5, { donus: 3 });
    } else if (d === 'zehir') {
      const sol = Math.random() < 0.5;
      const taban = Phaser.Math.Between(a.y + 20, a.bottom - 20);
      ekle(this.add.image(sol ? a.x - 16 : a.right + 16, taban, 'zehirT').setFlipX(!sol), sol ? 120 : -120, 0, 6,
        { sinus: { taban, genlik: 22, hiz: 6, t: Math.random() * 6 } });
    } else if (d === 'alev') {
      const bx = Phaser.Math.Between(a.x, a.right);
      const aci = Phaser.Math.Angle.Between(bx, a.y - 10, this.kalp.x, this.kalp.y);
      ekle(this.add.image(bx, a.y - 10, 'alevT'), Math.cos(aci) * 175, Math.sin(aci) * 175, 8);
    } else if (d === 'golge') {
      const kenar = Phaser.Math.Between(0, 3);
      const x = kenar === 0 ? a.x : kenar === 1 ? a.right : Phaser.Math.Between(a.x, a.right);
      const y = kenar === 2 ? a.y : kenar === 3 ? a.bottom : Phaser.Math.Between(a.y, a.bottom);
      ekle(this.add.image(x, y, 'golgeT').setAlpha(0.9), 0, 0, 8, { takip: 75, omur: 2600 });
    } else if (d === 'zincir') {
      const sol = Math.random() < 0.5;
      const bosluk = Phaser.Math.Between(a.y + 25, a.bottom - 25);
      const c = this.add.container(sol ? a.x - 8 : a.right + 8, 0);
      const ust = bosluk - 26 - a.y, alt = a.bottom - (bosluk + 26);
      if (ust > 0) c.add(this.add.rectangle(0, a.y, 8, ust, 0x8d8d86).setOrigin(0.5, 0).setStrokeStyle(1, 0xc8c8d0));
      if (alt > 0) c.add(this.add.rectangle(0, bosluk + 26, 8, alt, 0x8d8d86).setOrigin(0.5, 0).setStrokeStyle(1, 0xc8c8d0));
      ekle(c, sol ? 95 : -95, 0, 0, { zincir: true, bosluk });
    } else if (d === 'su') {
      ekle(this.add.circle(Phaser.Math.Between(a.x, a.right), a.bottom + 10, Phaser.Math.Between(4, 7), 0x7fb8e0).setStrokeStyle(1, 0xdff2ff),
        0, -Phaser.Math.Between(90, 140), 6, { sinus: null, salin: Math.random() * 6 });
    } else if (d === 'kum') {
      const y = Phaser.Math.Between(a.y - 20, a.bottom);
      ekle(this.add.rectangle(a.x - 10, y, 8, 3, 0xd9b36a), 230, Phaser.Math.Between(20, 60), 4);
    } else if (d === 'yarasa') {
      const sol = Math.random() < 0.5;
      const taban = Phaser.Math.Between(a.y + 15, a.bottom - 15);
      ekle(this.add.image(sol ? a.x - 14 : a.right + 14, taban, 'yarasa').setScale(0.6), sol ? 140 : -140, 0, 8,
        { sinus: { taban, genlik: 30, hiz: 10, t: 0 } });
    } else if (d === 'kivilcim') {
      const mx = Phaser.Math.Between(a.x + 30, a.right - 30), my = Phaser.Math.Between(a.y + 20, a.bottom - 20);
      const uyari = this.add.circle(mx, my, 6, 0xff9a3a, 0.8);
      this.kacKatmani.add(uyari);
      this.time.delayedCall(450, () => {
        uyari.destroy();
        if (this.durum !== 'kac') return;
        for (let i = 0; i < 8; i++) {
          const aci = (i / 8) * Math.PI * 2;
          ekle(this.add.circle(mx, my, 4, 0xff9a3a), Math.cos(aci) * 150, Math.sin(aci) * 150, 5);
        }
      });
    } else if (d === 'goz') {
      const y = Phaser.Math.Clamp(this.kalp.y, a.y + 10, a.bottom - 10);
      const uyari = this.add.rectangle(W / 2, y, a.width, 2, 0xe04a3a, 0.9);
      this.kacKatmani.add(uyari);
      this.time.delayedCall(600, () => {
        uyari.destroy();
        if (this.durum !== 'kac') return;
        const isin = this.add.rectangle(W / 2, y, a.width, 14, 0xff5a3a);
        ekle(isin, 0, 0, 0, { isin: true, omur: 320 });
      });
    }
  }

  update(t, dt) {
    if (this.durum !== 'kac' || !this.kalp) return;
    const s = Math.min(1, dt / 1000 * 14);
    this.kalp.x += (Phaser.Math.Clamp(this.hedefKalp.x, this.alan.x, this.alan.right) - this.kalp.x) * s;
    this.kalp.y += (Phaser.Math.Clamp(this.hedefKalp.y, this.alan.y, this.alan.bottom) - this.kalp.y) * s;
    this.dokunulmaz -= dt;
    this.kalp.setAlpha(this.dokunulmaz > 0 ? (Math.floor(t / 80) % 2 ? 0.3 : 1) : 1);

    const sn = dt / 1000;
    for (const m of this.mermiler) {
      if (m.olu) continue;
      m.img.x += m.vx * sn;
      m.img.y += m.vy * sn;
      if (m.donus) m.img.rotation += sn * m.donus;
      if (m.sinus) { m.sinus.t += sn * m.sinus.hiz; m.img.y = m.sinus.taban + Math.sin(m.sinus.t) * m.sinus.genlik; }
      if (m.takip) {
        const aci = Phaser.Math.Angle.Between(m.img.x, m.img.y, this.kalp.x, this.kalp.y);
        m.img.x += Math.cos(aci) * m.takip * sn; m.img.y += Math.sin(aci) * m.takip * sn;
      }
      if (m.salin !== undefined) { m.salin += sn * 4; m.img.x += Math.sin(m.salin) * 1.2; m.img.rotation += sn * 3; }
      if (m.omur !== undefined) { m.omur -= dt; if (m.kok && m.img.y < this.alan.bottom - 10) m.vy = 0; if (m.omur <= 0) { m.olu = true; m.img.destroy(); continue; } }
      if (m.img.y > this.alan.bottom + 60 || (!m.zincir && m.img.y < this.alan.y - 80) || m.img.x < this.alan.x - 60 || m.img.x > this.alan.right + 60) { m.olu = true; m.img.destroy(); continue; }
      if (this.dokunulmaz > 0) continue;
      let vurdu;
      if (m.isin) vurdu = Math.abs(this.kalp.y - m.img.y) < 10;
      else if (m.zincir) vurdu = Math.abs(this.kalp.x - m.img.x) < 9 && Math.abs(this.kalp.y - m.bosluk) > 20;
      else if (m.kok) vurdu = Math.abs(this.kalp.x - m.img.x) < 9 && this.kalp.y > m.img.y - 58;
      else vurdu = Phaser.Math.Distance.Between(this.kalp.x, this.kalp.y, m.img.x, m.img.y) < m.r + 6;
      if (vurdu) { this.isabet(); if (this.durum !== 'kac') return; }
    }
    this.mermiler = this.mermiler.filter((m) => !m.olu);
  }

  isabet() {
    this.dokunulmaz = 850;
    if (this.kalkan) { this.kalkan = false; this.mesajYazi.setText('Tepegöz saldırıyı karşıladı!'); return; }
    SFX.hasarAl();
    const d = D();
    d.can = Math.max(0, d.can - Math.max(1, this.y.hasar - zirhAzalt()));   // zırh hasarı azaltır (en az 1)
    this.gok = Math.min(100, this.gok + Math.round(8 * this.gokCarpan()));
    this.cameras.main.shake(120, 0.012);
    if (d.can <= 0 && this.olumsuz) {
      this.olumsuz = false;
      d.can = Math.ceil(d.maxCan / 2);
      this.mesajYazi.setText('Deli Dumrul ölüme meydan okudu! Temür yeniden ayağa kalktı.');
      SFX.iyiles();
    }
    this.guncelle();
    if (d.can <= 0) this.kacBitti();
  }

  kacBitti() {
    if (this.durum !== 'kac') return;
    this.durum = 'mesaj';
    this.uretenler.forEach((u) => u.remove());
    this.input.off('pointermove', this.surukle);
    this.input.off('pointerdown', this.surukle);
    this.kacKatmani.removeAll(true);
    this.kacKatmani.setVisible(false);
    this.mermiler = [];
    this.kalp = null;
    if (D().can <= 0) return this.yenilgi();
    this.sira();
  }

  // ---- Sonuçlar ----
  zafer(yol) {
    const d = D();
    if (!d.yenilenler.includes(this.haritaId)) d.yenilenler.push(this.haritaId);
    let metin;
    if (yol === 'tore') SFX.zaferTore(); else SFX.zaferKilic();
    if (yol === 'tore') {
      d.tore++;
      metin = this.y.bagisSoz;
      if (this.y.yoldas && !d.yoldaslar.includes(this.tur)) {
        d.yoldaslar.push(this.tur);
        metin += `  ${YOLDAS_ADI[this.tur]} yoldaşın oldu!`;
      }
      this.tweens.add({ targets: this.dusman, alpha: 0.3, duration: 600 });
      if (this.y.yigit && !(d.yigitler || []).includes(this.y.yigit)) (d.yigitler = d.yigitler || []).push(this.y.yigit);
    } else {
      if (this.y.yigit && !(d.yigitler || []).includes(this.y.yigit)) (d.yigitler = d.yigitler || []).push(this.y.yigit);
      d.kilic++;
      const tp = Math.round(this.y.can / 3) + this.y.hasar + (this.y.boss ? 15 : 0) + (this.y.final ? 50 : 0);
      const sv = tecrubeEkle(tp);
      metin = `${this.y.ad} yenildi. ${tp} tecrübe kazandın.` + (sv ? ` Seviye ${d.seviye}! Can +${sv * 4}.` : '');
      this.tweens.add({ targets: this.dusman, alpha: 0, y: this.dusman.y + 20, duration: 600 });
    }
    const akce = akceOdulu(this.y); d.akce = (d.akce || 0) + akce; metin += `  +${akce} akçe.`;
    if (this.y.boss) { d.bayrak[this.tur] = true; d.bayrak[this.tur + 'Yol'] = yol; }
    // Her zaferden sonra biraz toparlan
    d.can = Math.min(d.maxCan, d.can + 4);
    kaydet();
    this.guncelle();
    let sonraki = this.donus, veri;
    const bolumBoss = { tepegoz: 1, evren: 2, bahadir: 3, saruca: 4, bekci: 5 };
    if (bolumBoss[this.tur]) { sonraki = 'BolumSonu'; veri = { bolum: bolumBoss[this.tur] }; }
    else if (this.tur === 'karacor') { sonraki = 'Final'; }
    this.mesaj(metin, () => this.cik(sonraki, veri));
    if (yol === 'tore' && d.yoldaslar.includes(this.tur)) ipucu(this, 'yoldas');
  }

  yenilgi() {
    const d = D();
    SFX.yenilgi();
    d.can = d.maxCan;
    d.konum = null; // bölgenin başına dön
    kaydet();
    this.mesaj('Temür yere yığıldı... Bozbörü onu yakasından tutup güvenli bir yere sürükledi.', () => this.cik(this.donus));
  }

  cik(sahne, veri) {
    this.cameras.main.fadeOut(400);
    this.time.delayedCall(420, () => this.scene.start(sahne, veri));
  }
}
