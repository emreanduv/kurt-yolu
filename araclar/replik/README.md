# Temür'ün replikleri (G127)

- Araç: ElevenLabs Text to Speech, ses "Emre Anduv" (geliştiricinin kendi ses klonu), model Eleven v4. Tarih: 15 Aralık 2026.
- İstem: sekiz kısa replik, aralarında `[long pause]`, her birinin başında duygu etiketi (`[determined]`, `[shouting]`, `[triumphant]`, `[warm]`, `[proud]`, `[cheerful]`, `[encouraging]`). Marka adı söylenmez.
- Bölme: `python3 araclar/replik/bol.py <kayit.mp3> <tr|en> public/sesler` (sessizlik −38 dB / 0,45 sn, tam yedi boşluk; loudnorm −16 LUFS, AAC 96k mono). Denetim: faster-whisper ile dökümü okunup metinle karşılaştırıldı.

| ad | ne zaman | TR | EN |
|---|---|---|---|
| basla | haritaya girince | Bozbörü, yol göster! Destan bizi bekliyor. | Bozboru, lead the way! The legend is waiting. |
| hucum | dövüş başlarken | Kılıçlar çekildi! Yere sağlam bas! | Blades out! Stand your ground! |
| zafer | dövüş kazanılınca | Kazandık! Bozkır bizimle. | We won! The steppe is with us. |
| yoldas | yeni yoldaş | Hoş geldin yoldaş, birlikte daha güçlüyüz. | Welcome, companion. Together we are stronger. |
| ofke | Gök Öfkesi | Şimdi! Bütün gücümüzle! | Now! With all our strength! |
| bolum | bölüm sonu | Bir yurt daha geride kaldı. Yola devam! | Another homeland behind us. Onward! |
| ganimet | eşya bulununca | Bu da yolumuza bereket. | A blessing for the road. |
| iyiles | iyileşince | Yaralar kapandı, ayağa kalk! | Your wounds have closed. Get up! |

Oyunda: `src/ses.js` → `vox()`; iki replik arası ≥6 sn, aynı replik ≥90 sn arayla, çalarken müzik kısılır; Ayarlar → Konuşmalar.
