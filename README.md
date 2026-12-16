# Kurt Yolu — Temür ile Bozbörü

<!-- mr-anduv:bas -->
> **Bir yiğit ile kurdunun destanı; vur, bağışla, töreyle konuş. iOS ve Android.**
>
> [App Store](https://apps.apple.com/tr/app/id6824180601) · [Gizlilik](https://emreanduv.github.io/kurt-yolu/gizlilik.html) · [Bütün oyunlarımız](https://emreanduv.github.io/)
>
> Fiyat: 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm), reklamsız. *Bir Mr. Anduv! yapımıdır.*
<!-- mr-anduv:son -->

Bir Mr. Anduv! yapımıdır.

Altınorda diyarından genç Temür ve kurt yoldaşı Bozbörü'nün, kaçırılan ağabeyi Ural'ı kurtarmak için
Altay'ın zirvesine uzanan yolculuğu. Sıra tabanlı merhamet dövüşü + hafif yoldaş toplama.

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
  rehber.js          oyuncu rehberi (ilk karşılaşmada ipucu), Nasıl Oynanır, mola menüsü, Ayarlar: puan ver, paylaş, bize yaz, verilerimi sil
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
    Idil.js          2. bölüm: İdil Kıyısı
    Ural.js          3. bölüm: Ural Dağları
    Kizilkum.js      4. bölüm: Kızılkum
    Ergenekon.js     5. bölüm: Ergenekon
    Altay.js         6. bölüm: Altay ve Karaçor
    Final.js         sonlar ve jenerik
```

## Bölümler

1. **Kayın Ormanı** — Altınorda otağı, kaçan atlar görevi, Alkarısı, Karakuş, Orman İyesi, boss Tepegöz
2. **İdil Kıyısı** — salla nehir geçişi, balıkçının ağları, Evren'in yumurtası, boss Evren
3. **Ural Dağları** — kurt sırtında buz yarıkları, Tulpar, Şahmeran, Kar İyesi, boss Demir Bahadır
4. **Kızılkum** — susuzluk ve kuyular, kayıp develer, Albastı, Kum Ejderi, boss Saruca Bey
5. **Ergenekon** — karanlık mağara, körük parçaları, Altay Ata'nın tamgası, boss Demir Bekçi
6. **Altay** — kutsal pınar ve Akbörü, Yelbegen, Erlik gölgeleri, final Karaçor Han
- **Sonlar** — Töre (Karaçor'u bağışla, en az 10 bağış), Kılıç ve gizli Kılavuz sonu (12 yoldaşın hepsi)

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
- [x] 6 bölüm, 29 yaratık, 12 yoldaş, yan görevler, üç son ve jenerik
- [x] Uygulama ikonu, açılış ekranı, mağaza görselleri
- [x] iOS/Android projeleri ve GitHub derleme akışları
- [ ] Müzik ve ses efektleri (1.1)
