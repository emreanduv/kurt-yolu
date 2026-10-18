# Kurt Yolu — Yayın durumu (18 Ekim 2026)

## Hazır olanlar
- Oyun: 3 bölüm (Kayın Ormanı, Ural Dağları, Altay), 14 düşman, 3 boss, 7 yoldaş, 3 son
- Paket kimliği: `com.anduv.kurtyolu` (iOS ve Android)
- İkon, açılış ekranı, Play öne çıkan görsel: `assets/` (yeniden üretmek: `npm run gorseller && npm run ikonlar`)
- Ekran görüntüleri: `store/screenshots/` (Android), `store/screenshots-ios/` (iPhone 6.9", iPad 13")
- Mağaza metinleri: `store/magaza-metinleri.md` · Form cevapları: `store/form-cevaplari.md`
- Gizlilik politikası: `store/gizlilik-politikasi.html` → yayında: https://claude.ai/artifact/Rza8Q7bj4unLh8L4KhZ4EM (Paylaş menüsünden herkese açık yapılmalı)
- GitHub derleme akışları: `.github/workflows/android.yml`, `ios.yml` (Malazgirt ile aynı Apple anahtarı)

## Yükleme (imza) anahtarı — KAYBETME
- Bilgisayar: `imza-anahtari/` (git dışında)
- Alias `kurtyolu`, şifre `imza-anahtari/SIFRE-OKU.txt` içinde
- Google Drive'a yedekle

## Güncelleme çıkarma
1. Değişiklik → GitHub'a gönder.
2. iOS: Actions → "iOS (App Store Connect / TestFlight)" → sürüm adını artır (ör. 1.0.1).
3. Android: Actions → "Android (Google Play paketi)" → `builds` dalındaki imzasız `.aab`'yi imzala:
   `jarsigner -sigalg SHA256withRSA -digestalg SHA-256 -keystore imza-anahtari/kurtyolu-upload.jks paket.aab kurtyolu`
   → Play Console'da yeni sürüm olarak yükle.
