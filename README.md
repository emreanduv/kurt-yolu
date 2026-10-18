# Kurt Yolu — Temür ile Bozbörü

Bir Mr. Anduv! yapımıdır.

Altınorda diyarından genç Temür ve kurt yoldaşı Bozbörü'nün, kaçırılan ağabeyi Ural'ı kurtarmak için
Altay'ın zirvesine uzanan yolculuğu. Undertale tarzı dövüş + hafif yoldaş toplama.

## Çalıştırma

```bash
npm install
npm run dev        # tarayıcıda oyna (telefondan da aynı ağdan açılabilir)
npm run build      # dist/ klasörüne derle
```

İlk kez iOS / Android projesi oluşturmak için (yalnızca bir kere):

```bash
npm run build
npx cap add ios
npx cap add android
```

Sonra: `npm run ios` (Xcode açılır) veya `npm run android` (Android Studio açılır).

## Klasör yapısı

```
src/
  main.js            oyun ayarları (360x640 dikey ekran)
  theme.js           renkler, butonlar, "Bir Mr. Anduv! yapımıdır." imzası
  state.js           oyun durumu ve cihazda otomatik kayıt
  sprites.js         piksel sanat karakterler (kodla çizilir)
  dialog.js          dokundukça ilerleyen diyalog kutusu
  data/
    yaratiklar.js    düşmanlar: can, öfke, konuşma seçenekleri, saldırı desenleri, yoldaş yetenekleri
    diyaloglar.js    tüm hikâye metinleri
  scenes/
    Boot.js          dokular
    Menu.js          ana menü
    HaritaTemel.js   haritaların ortak mantığı (dokunarak yürüme, Bozbörü takibi, kişiler)
    Otag.js          Altınorda otağı (başlangıç, Altay Ata, öğretici dövüş)
    Orman.js         Kayın Ormanı (3 yaratık, şifalı ot, Tepegöz)
    Savas.js         dövüş: VUR / BAĞIŞLA / TÖREYLE KONUŞ / EŞYA, kaçma mini oyunu, Gök Öfkesi
    BolumSonu.js     bölüm sonları, ödüller ve sonraki bölgeye geçiş
    Ural.js          2. bölüm: Ural Dağları
    Altay.js         3. bölüm: Altay ve Karaçor
    Final.js         sonlar ve jenerik
```

## Bölümler

1. **Kayın Ormanı** — Altınorda otağı, Altay Ata, Alkarısı, Karakuş, Orman İyesi, boss Tepegöz
2. **Ural Dağları** — kurt sırtında buz yarıkları, Tulpar, Şahmeran, Kar İyesi, boss Demir Bahadır
3. **Altay** — kutsal pınar ve Akbörü, Yelbegen, Erlik gölgeleri, final Karaçor Han
4. **Sonlar** — Töre, Kılıç ve gizli Kılavuz sonu (7 yoldaşın hepsi)

## Mağaza

- Yayın durumu ve güncelleme adımları: `YAYIN-DURUMU.md`
- Mağaza metinleri ve form cevapları: `store/`
- Görseller: `npm run gorseller` (ikon, açılış, öne çıkan görsel) ve `npm run ikonlar` (iOS/Android ikon setleri)
- Ekran görüntüleri: `npx vite preview --port 4174` açıkken `node araclar/ekran-goruntuleri.mjs`
- iOS/Android projelerini sıfırdan kurmak: `bash araclar/yerel-kurulum.sh`

## İlk sürüm (1.0.0) — durum

- [x] Ana menü, kayıt / devam
- [x] Altınorda otağı, Altay Ata, köylüler, öğretici dövüş (Kara Tümen öncüsü)
- [x] Kayın Ormanı: Alkarısı, Karakuş yavrusu, Orman İyesi, öncü
- [x] Bozbörü'nün iz sürmesi ve gizli şifalı ot
- [x] Tepegöz boss'u (iki aşamalı; şifalı otla bağışlanabilir)
- [x] Bozbörü'nün boz kurda dönüşmesi ve bölüm özeti
- [x] 2. bölüm Ural Dağları, 3. bölüm Altay, üç son ve jenerik
- [x] Uygulama ikonu, açılış ekranı, mağaza görselleri
- [x] iOS/Android projeleri ve GitHub derleme akışları
- [ ] Müzik ve ses efektleri (1.1)
