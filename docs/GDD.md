# Kurt Yolu — Oyun Tasarım Belgesi (GDD)

**Version:** 1.0 · **Updated:** 2026-12-06 · [Features](#feature-index) · [Decisions](#decisions) · [Change log](#change-log)

Tek sayfa: oyun bütün olarak. Kurallar önce evrendedir (emreanduv/emreanduv-tamga-yolu `evren/`), bu belge oyuna özgü olanı tutar. Sayılar koddadır; burada yalnız özet.

## Summary
Genç Temür ile kurdu Bozbörü'nün Altay'a uzanan destanı. Her dövüşte vurmak, töreyle konuşmak, kopuz çalmak ya da bağışlamak oyuncunun seçimidir; bağışlanan yaratıklar yoldaş olur. Dede Korkut her bölüm sonunda bir boy soylar.

| | |
|---|---|
| Genre and camera | Hikâyeli RPG, sıra tabanlı dövüş + kaçış mini oyunu |
| Audience | Her yaş, gündelik oyuncu; Türkçe + İngilizce |
| Platforms and input | iOS, Android, (Steam, Quest uygun olanlarda) · Dokunmatik; klasik kumanda; WASD/oklar |
| Session | ~3,5 saat; bölüm 20–40 dk |
| Engine | Phaser 3 + Vite, Capacitor; ayrıca `unity/` ve `unreal/` iskeleti (G115) |
| Scope | Yayında / yayına hazırlanıyor; 1,99 $ (ücretsiz indirme + oyun içinde Tam Sürüm) |
| References | Seçimli dövüşlü RPG'ler (bağışlama), Dede Korkut hikâyeleri |

## Pillars
1. **Kılıç tek yol değil.** Her dövüşte barış seçeneği gerçek ve ödüllü.
2. **Bozbörü büyür.** Yavrudan Akbörü'ye; ilerleme yoldaşta görünür.
3. **Kaynaklı destan.** Boylar ve yaratıklar yazılı kaynaktan; uydurma inanç yok.

## Core loop
```
keşif → dövüş (vur / konuş / kopuz / bağışla) → yoldaş, ganimet → boy dinle → sonraki bölge
```

## Feature index

| Feature | Status | Scope | Summary | Docs |
|---|---|---|---|---|
| Seçimli dövüş | implemented | MVP | Vur, töreyle konuş, kopuz, bağışla | — |
| Kaçış | implemented | MVP | Saldırıda Bozbörü'yü sürükle | — |
| Gök Öfkesi | implemented | MVP | Ortak efsanevi saldırı | — |
| Yoldaşlar | implemented | MVP | 12 yaratık, 5 Oğuz yiğidi | — |
| Üç son | implemented | MVP | Seçimlere göre, biri gizli | — |
| Dil sorusu ve rehber | implemented | MVP | İlk açılışta dil; ilk karşılaşmada ipucu kartı; Nasıl Oynanır (Standart 1-2, 9) | — |
| Puan, paylaş, bize yaz, verilerimi sil | implemented | MVP | Test geri bildirim standardı (Standart 3-6) | — |
| Ses koruyucu, ekran uyanık, kayıt eşitleme, bildirim | implemented | MVP | Ortak çekirdek dosyalar (G75, G84, G90, G109) | — |
| Oyun hissi (his.js) | implemented | later | Yumuşak sarsıntı, vuruş duraklaması (G117) | — |

## Decisions

| ID | Date | Decision | Alternatives considered | Why | Affects |
|---|---|---|---|---|---|
| D-001 | 2026-12-06 | Fiyat: ücretsiz indirme + ilk bölüm sonunda oyun içinde tek seferlik Tam Sürüm 1,99 $ | Peşin ücret; reklam | Önce dene, sonra al; reklamsız kalır (Emre, 17 ve 30 Kas 2026) | Tam Sürüm, mağaza |
| D-002 | 2026-12-06 | Mr. Anduv! evreninde yaşar: Türk / Türk-İslam kaynağı, ortak karakterler, 1923 ve imza | Bağımsız tema | Her ürün ötekinin kapısı (EVREN.md) | İçerik, metin, çizim |
| D-003 | 2026-12-06 | Önce evren ve kurallarımız, sonra yardımcılar (ChatGPT, Gemini, gamedev tarifleri) | — | HUKUK.md 15. madde | Bütün işler |

## Open questions
- **Risks:** Test geri bildirimi gelince bu belgede ilgili satır güncellenir.

## Change log
**1.0 (2026-12-06):** ilk tek sayfalık belge, mağaza metni ve koddan (gamedev game-docs, G118).
