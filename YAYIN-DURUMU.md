# Kurt Yolu — Yayın durumu (18 Ekim 2026)

## Hazır olanlar
- Oyun: 6 bölüm (Kayın Ormanı, İdil Kıyısı, Ural Dağları, Kızılkum, Ergenekon, Altay), 25 düşman, 6 boss, 12 yoldaş + 5 Oğuz yiğidi, Dede Korkut boyları, 5 yan görev, 3 son (~3,5 saat)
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

## 18 Ekim 2026 durumu
- App Store: 1.0.0 (build 9) incelemeye gönderildi — "Waiting for Review". Otomatik yayın açık.
- TestFlight: iç grup (emreanduv@hotmail.com) tüm buildlere erişir; dış grup "Mr. Anduv! Testçiler" (4 kişi) build 7 ile beta incelemesinde.
- Google Play: dahili test yayında (1.0.0, sürüm 5), liste "Kurt Yolu Testçiler". Mağaza girişi, içerik derecelendirmesi (PEGI 7) ve beyanlar dolduruldu; Yayın özetinde "9 değişikliği incelemeye gönder" onayı bekliyor.
- Üretime çıkış için kişisel hesap kuralı: 12 test kullanıcısıyla 14 gün kapalı test.
- 1.1 (Dede Korkut ve Oğuz yiğitleri) `surum-1.1` dalında hazır; 1.0 onaylanınca gönderilecek.
- İmzalı Android paketleri: imza-anahtari/kurt-yolu-1.0.0-*.aab (git dışında).

## 4 Kasım 2026: test ekibinin önerileri (1.1.0'a eklendi)
- Rehber: yeni bir şeyle ilk karşılaşınca kısa ipucu kartı (harita, dövüş, kaçış, Gök Öfkesi, yoldaş, bölüm sonu, Bozbörü'nün sırtında); "Anladım" / "Rehberi kapat". Eski kayıtlı oyunculara temel ipuçları gösterilmez.
- Nasıl Oynanır: ana menü, mola menüsü (haritada ve dövüşte ❚❚) ve Ayarlar'dan; "Rehberi baştan göster".
- Ayarlar (ana menü): ses, ★ Puan ver (yalnız telefonda, `@capacitor-community/in-app-review`), 📣 Arkadaşına öner (`@capacitor/share`), Görüş ve öneri → Bize yaz, Verilerimi sil.
- Puan sorusu: 1. ve 3. bölüm sonunda ya da finalde, en çok 2 kez, yalnız telefonda; yenilgide asla.
- Bölüm sonunda ve finalde "📣 Paylaş".
- Gizlilik politikası güncellendi (sahip, veriler, silme talebi, TR + EN): `store/gizlilik-politikasi.html` → yayındaki sayfa da bu metinle güncellenmeli.
- App Store kimliği bilinince `src/rehber.js` içindeki `APP_STORE_ID` doldurulmalı (şimdilik mağaza araması yedek).
- Paket kimliği değişmedi: `com.anduv.kurtyolu`.
