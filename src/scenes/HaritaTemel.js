import Phaser from 'phaser';
import { dukkanAc } from '../dukkan.js';
import { W, H, RENK, yazi, sigdir, buton, YAN, yanda } from '../theme.js';
import { D, kaydet } from '../state.js';
import { Diyalog } from '../dialog.js';
import { SFX, muzik, sesAcik, sesDegistir, vox } from '../ses.js';
import { korkutEkle } from '../korkutHarita.js';
import { ipucu, mola } from '../rehber.js';

const TEMA = { Otag: 'harita', Orman: 'orman', Idil: 'su', Ural: 'dag', Kizilkum: 'col', Ergenekon: 'magara', Altay: 'altay' };

// Köy ve orman haritalarının ortak tabanı: dokunarak yürüme, Bozbörü'nün takibi,
// engeller, konuşulabilen kişiler ve dokununca dövüş başlatan yaratıklar.
export class HaritaTemel extends Phaser.Scene {
  init() {
    this.gorevler = [];
    this.ekSatir = '';
    this.temurGoster = null;
    this.binekAyar = false;
    this.ziplama = 0;
    this.engeller = [];
    this.kisiler = [];
    this.tetikler = []; this.tetikHazir = false;
    this.events.once('create', () => korkutEkle(this));
  }

  kur({ genislik, yukseklik, baslangic }) {
    this.dunyaW = genislik;
    this.dunyaH = yukseklik;
    this.hedef = null;
    this.kilit = false;

    this.cameras.main.setBounds(0, 0, genislik, yukseklik);

    const k = D().konum && D().bolge === this.scene.key ? D().konum : baslangic;
    this.temur = this.add.image(k.x, k.y, 'temur').setDepth(k.y).setOrigin(0.5, 1);
    const borD = D().borubuyudu ? 'kurt' : 'yavru';
    this.binek = D().borubuyudu && this.binekli !== false;
    this.boru = this.add.image(k.x - 30, k.y + 10, borD).setOrigin(0.5, 1).setDepth(k.y);
    if (D().bayrak.akboru) this.boru.setTint(0xf4f8ff);
    this.cameras.main.startFollow(this.temur, true, 0.12, 0.12);

    this.diyalog = new Diyalog(this);
    this.arayuz();
    muzik(TEMA[this.scene.key] || 'harita');
    this.time.delayedCall(1400, () => vox('basla'));

    this.rehberBekle();
    this.input.on('pointerdown', (p) => this.dokun(p));
    this.input.on('pointermove', (p) => { if (p.isDown && !this.basisYok && !this.kilit && !this.diyalog.acik) this.hedef = { x: p.worldX, y: p.worldY }; });
  }

  arayuz() {
    const ust = this.add.container(0, 0).setScrollFactor(0).setDepth(9000);
    const g = this.add.graphics();
    g.fillStyle(0x120d08, 0.75).fillRect(0, 0, W, 40);
    this.canYazi = yazi(this, 12, yanda(11, 8), '', 15, '#f3e6c8', { fontStyle: 'bold' });
    this.bolgeYazi = yazi(this, W - 12, yanda(11, 8), this.bolgeAdi || '', 14, '#e0a83a').setOrigin(1, 0);
    this.gorevYazi = yazi(this, 12, 44, '', 12, '#f6d37a', { backgroundColor: '#120d08bb', padding: { x: 6, y: 3 } });
    const sesYazi = yazi(this, W - 14, 46, sesAcik() ? '♪' : '✕', 18, '#e0a83a', { fontStyle: 'bold', strokeThickness: 7 }).setOrigin(1, 0)
      .setScrollFactor(0).setInteractive({ useHandCursor: true });
    sesYazi.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); this.basisYok = true; sesYazi.setText(sesDegistir() ? '♪' : '✕'); });
    // basisYok: ♪ ya da ❚❚ üstünde başlayan basışta parmak kaysa da Temür yürümez; sonraki dokunuş (dokun) kendisi sıfırlar
    // Mola: Devam, Nasıl Oynanır, Ayarlar, Ana Menü
    const molaYazi = yazi(this, W - 44, 46, '❚❚', 16, '#e0a83a', { fontStyle: 'bold', strokeThickness: 7, padding: { bottom: 4 } }).setOrigin(1, 0)
      .setScrollFactor(0).setInteractive({ useHandCursor: true });
    molaYazi.on('pointerdown', (p, lx, ly, ev) => { ev?.stopPropagation?.(); this.basisYok = true; this.hedef = null; mola(this, () => this.anaMenuyeDon()); });
    ust.add([g, this.canYazi, this.bolgeYazi, this.gorevYazi, sesYazi, molaYazi]);
    this.guncelleArayuz();
  }

  // Rehber: diyalog ve sahne geçişi bitince, bu haritada ilk kez görülecek ipucu
  rehberBekle() {
    const z = this.time.addEvent({ delay: 500, loop: true, callback: () => {
      if (this.kilit || this.diyalog.acik) return;
      z.remove();
      if (!ipucu(this, 'harita') && this.binek) ipucu(this, 'binek');
    } });
  }

  // Telefon çevrildi: harita aynı yerde yeni ölçüyle kurulur (konuşma, dükkân ya da geçiş sürerken beklenir)
  yerindeKur() {
    if (this.kilit || this.diyalog.acik) return;
    this.kilit = true;
    D().bolge = this.scene.key;
    D().konum = { x: this.temur.x, y: this.temur.y };
    this.scene.restart();
  }

  anaMenuyeDon() {
    D().bolge = this.scene.key;
    D().konum = { x: this.temur.x, y: this.temur.y };
    kaydet();
    this.kilit = true;
    this.cameras.main.fadeOut(300);
    this.time.delayedCall(320, () => this.scene.start('Menu'));
  }

  guncelleArayuz() {
    const d = D();
    this.canYazi?.setText(`❤ ${d.can}/${d.maxCan}  Kımız ${d.kimiz}  Akçe ${d.akce || 0}`);
    // yan ekranda küçülmek yerine düğmelerin altına iner
    if (this.bolgeYazi && YAN) this.bolgeYazi.setY(this.bolgeYazi.width > W - 32 - this.canYazi.width ? 74 : 8);
    else if (this.bolgeYazi) sigdir(this.bolgeYazi, W - 32 - this.canYazi.width);   // kese dolunca bölge adıyla çakışmasın
    const satirlar = (this.gorevler || []).filter((g) => !g.kayit.bitti).map((g) => `◆ ${g.ad} ${g.kayit.alinan.length}/${g.toplam}`);
    if (this.ekSatir) satirlar.push(this.ekSatir);
    this.gorevYazi?.setText(satirlar.join('\n')).setVisible(satirlar.length > 0);
  }

  // Yan görev: haritaya dağılmış eşyaları topla. Hepsi toplanınca 'hepsi' çağrılır.
  toplama(id, ad, esyalar, hepsi) {
    const d = D();
    d.gorev = d.gorev || {};
    const kayit = d.gorev[id] || (d.gorev[id] = { alinan: [], bitti: false });
    this.gorevler = this.gorevler || [];
    this.gorevler.push({ ad, kayit, toplam: esyalar.length });
    esyalar.forEach(([x, y, doku], i) => {
      if (kayit.alinan.includes(i)) return;
      const img = this.add.image(x, y, doku).setOrigin(0.5, 1).setDepth(y);
      const p = this.add.image(x, y - img.height - 6, 'parilti').setDepth(y + 1).setScale(0.7);
      this.tweens.add({ targets: p, angle: 90, alpha: 0.4, duration: 700, yoyo: true, repeat: -1 });
      this.tetik(x - 28, y - 44, 56, 64, () => {
        kayit.alinan.push(i);
        img.destroy(); p.destroy();
        const n = kayit.alinan.length;
        if (n >= esyalar.length) {
          SFX.gorevBitti();
          kayit.bitti = true; kaydet(); this.guncelleArayuz();
          hepsi && hepsi();
        } else {
          SFX.esya();
          kaydet(); this.guncelleArayuz();
          this.diyalog.goster([{ kim: '', metin: `${ad}: ${n}/${esyalar.length} bulundu.` }]);
        }
      });
    });
    this.guncelleArayuz();
  }

  engel(x, y, w, h) { this.engeller.push(new Phaser.Geom.Rectangle(x, y, w, h)); }

  kisi(img, satirlar, opts = {}) {
    const o = { img, satirlar, menzil: opts.menzil ?? 46, ...opts };
    this.kisiler.push(o);
    return o;
  }

  /* seyyar tüccar: her bölgede, akçeyle erzak ve teçhizat satar */
  tuccar(x, y) {
    const img = this.add.image(x, y, 'k_tuccar').setOrigin(0.5, 1).setDepth(y);
    yazi(this, x, y - 64, 'Tüccar', 11, '#f6d37a').setOrigin(0.5).setDepth(y + yanda(2, 60));   // yanda yazı büyük: önündeki ağaç örtmesin
    this.kisi(img, [{ kim: 'Seyyar Tüccar', metin: 'Selam yiğit! Yol uzun, kesen dolu mu? Erzak da var, iyi demir de.' }], { sonra: () => dukkanAc(this, this.scene.key) });
  }

  tetik(x, y, w, h, fn) { this.tetikler.push({ r: new Phaser.Geom.Rectangle(x, y, w, h), fn, aktif: true }); }

  dokun(p) {
    // pencereyi kapatan dokunuşun hızlı ikincisi Temür'ü yürütmesin (parmak kaysa da)
    this.basisYok = performance.now() < (this.dokunBekle || 0);
    if (this.basisYok) return;
    if (this.kilit || this.diyalog.acik) return;
    // Bir kişiye mi dokunuldu?
    for (const k of this.kisiler) {
      if (!k.img.active || !k.img.visible) continue;
      const b = k.img.getBounds();
      Phaser.Geom.Rectangle.Inflate(b, 12, 12);
      if (b.contains(p.worldX, p.worldY)) {
        this.hedef = { x: k.img.x, y: k.img.y + 18, kisi: k };
        return;
      }
    }
    this.hedef = { x: p.worldX, y: p.worldY };
  }

  carpar(x, y) {
    if (x < 10 || y < 30 || x > this.dunyaW - 10 || y > this.dunyaH - 4) return true;
    return this.engeller.some((r) => r.contains(x, y));
  }

  konus(k) {
    this.hedef = null;
    const s = typeof k.satirlar === 'function' ? k.satirlar() : k.satirlar;
    this.diyalog.goster(s, () => k.sonra && k.sonra());
  }

  dovus(yaratik, haritaId) {
    this.kilit = true;
    this.hedef = null;
    D().bolge = this.scene.key;
    D().konum = { x: this.temur.x, y: this.temur.y };
    kaydet();
    SFX.savasBasla();
    this.cameras.main.flash(250, 255, 255, 255);
    this.time.delayedCall(260, () => {
      this.scene.start('Savas', { yaratik, haritaId, donus: this.scene.key });
    });
  }

  update(t, dt) {
    if (this.kilit || this.diyalog.acik || !this.hedef) return this.takip(dt);
    const hiz = (this.binek ? 160 : 120) * dt / 1000;
    const dx = this.hedef.x - this.temur.x, dy = this.hedef.y - this.temur.y;
    const mesafe = Math.hypot(dx, dy);
    if (this.hedef.kisi && mesafe < this.hedef.kisi.menzil) return this.konus(this.hedef.kisi);
    if (mesafe < 3) { this.hedef = null; return this.takip(dt); }
    const nx = this.temur.x + (dx / mesafe) * Math.min(hiz, mesafe);
    const ny = this.temur.y + (dy / mesafe) * Math.min(hiz, mesafe);
    if (!this.carpar(nx, ny)) { this.temur.x = nx; this.temur.y = ny; }
    else if (!this.carpar(nx, this.temur.y)) this.temur.x = nx;
    else if (!this.carpar(this.temur.x, ny)) this.temur.y = ny;
    else this.hedef = null;
    this.temur.setFlipX(dx < 0);
    this.temur.setDepth(this.temur.y);
    if (!this.binek) this.temur.y += Math.sin(t / 70) * 0.15;

    // Sahne açıldığında Temür bir tetiğin içindeyse (dövüşten kaçıp dönünce) o tetik, Temür dışarı çıkana kadar bekler
    if (!this.tetikHazir) { this.tetikHazir = true; for (const tk of this.tetikler) if (tk.r.contains(this.temur.x, this.temur.y)) tk.bekle = true; }
    for (const tk of this.tetikler) {
      const icinde = tk.r.contains(this.temur.x, this.temur.y);
      if (!icinde) tk.bekle = false;
      else if (tk.aktif && !tk.bekle) { tk.aktif = false; tk.fn(); }
    }
    this.takip(dt);
  }

  // Buz yarığı gibi engellerin üzerinden kurt sırtında atlama noktası
  atlama(x, y, hx, hy, etiket = '⤴') {
    const isaret = this.add.image(x, y, 'parilti').setDepth(5).setTint(0x9fd0ef);
    this.tweens.add({ targets: isaret, scale: 1.5, duration: 600, yoyo: true, repeat: -1 });
    yazi(this, x, y - 18, etiket, 14, '#dff2ff').setOrigin(0.5).setDepth(5);
    const tk = { r: new Phaser.Geom.Rectangle(x - 22, y - 22, 44, 44), aktif: true };
    tk.fn = () => {
      this.hedef = null;
      if (!this.binek) { this.diyalog.goster([{ kim: 'Temür', metin: 'Bu yarık çok geniş. Yürüyerek geçemem.' }], () => { tk.aktif = true; }); this.temur.y += 30; return; }
      this.kilit = true;
      SFX.atla();
      this.tweens.add({ targets: this.temur, x: hx, y: hy, duration: 650, ease: 'Sine.inOut',
        onUpdate: (tw) => { this.ziplama = Math.sin(tw.progress * Math.PI) * 40; },
        onComplete: () => { this.ziplama = 0; this.kilit = false; this.time.delayedCall(400, () => { tk.aktif = true; }); } });
    };
    this.tetikler.push(tk);
  }

  takip(dt) {
    if (this.binek) {
      // Temür kurdun sırtında: kurt Temür'ün konumunda, Temür onun üstünde
      const z = this.ziplama || 0;
      this.boru.x = this.temur.x; this.boru.y = this.temur.y - z;
      this.boru.setFlipX(!this.temur.flipX);
      this.boru.setDepth(this.temur.y);
      this.temur.setDepth(this.temur.y + 1);
      this.temur.setOrigin(0.5, 1);
      if (!this.binekAyar) { this.binekAyar = true; this.temur.setScale(0.85); }
      this.temurGoster = this.temurGoster || this.add.image(0, 0, 'temur').setOrigin(0.5, 1).setScale(0.85);
      this.temur.setVisible(false);
      this.temurGoster.setPosition(this.temur.x + (this.temur.flipX ? 4 : -4), this.temur.y - 26 - z).setDepth(this.temur.y + 1).setFlipX(this.temur.flipX);
      return;
    }
    // Bozbörü Temür'ün biraz arkasından gelir
    const hx = this.temur.x + (this.temur.flipX ? 26 : -26), hy = this.temur.y + 6;
    const dx = hx - this.boru.x, dy = hy - this.boru.y;
    const m = Math.hypot(dx, dy);
    if (m > 4) {
      const s = Math.min(1, (dt / 1000) * 6);
      this.boru.x += dx * s; this.boru.y += dy * s;
      this.boru.setFlipX(dx < 0 ? false : true);
    }
    this.boru.setDepth(this.boru.y - 1);
  }
}
