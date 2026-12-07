// Kurt Yolu: bozkırdan haberler (G109; çekirdek bildirim-ortak.js)
BildirimOrtak.kur({
  urun: 'kurtyolu',
  dil: () => (window.DIL && DIL.kod) || 'tr',
  mesajlar: {
    tr: [
      ['Bozbörü uludu', 'Ötüken yamacından bir uluma geldi. Temür, yoldaşlarını toplayıp yola çıkmaya hazır.'],
      ['Obada ateş yandı', 'Ak saçlı ozan kopuzunu akortladı. Yarım kalan destan seni bekliyor.'],
      ['Kuzeyden kar geliyor', 'Altay geçitleri kapanmadan aşmak gerek. Bozbörü izi buldu.'],
      ['Yoldaşın seslendi', 'Konak yerinde at sürüsü otluyor. Yolun devamı için herkes hazır.'],
      ['Bozkırda iz', 'Rüzgârın taşıdığı izler sınavın yerini gösteriyor. Temür seni bekliyor.'],
      ['Gece nöbeti', 'Ay doğdu, kurt ulumaları yakınlaştı. Obanın korunmaya ihtiyacı var.'],
      ['Göçün vakti', 'Yayla yolu açıldı. Sürüler yola düşmeden destanın bir sayfası daha yazılmalı.']
    ],
    en: [
      ['Bozbörü howled', 'A howl came from the slopes of Ötüken. Temür is gathering his companions to ride out.'],
      ['A fire burns in the camp', 'The old bard has tuned his kopuz. The unfinished epic is waiting for you.'],
      ['Snow from the north', 'The Altai passes must be crossed before they close. Bozbörü has found the trail.'],
      ['Your companion calls', 'The horses graze at the camp. Everyone is ready for the road ahead.'],
      ['Tracks on the steppe', 'The wind-blown tracks point to the next trial. Temür is waiting.'],
      ['Night watch', 'The moon has risen and the wolves are howling closer. The camp needs guarding.'],
      ['Time to move', 'The highland road is open. One more page of the epic before the herds set off.']
    ]
  },
  ayarSatiri: '[data-a="paylas"]',
  silDugmesi: '[data-a="sil"]',
  renk: { zemin: '#1a1814', yazi: '#efe6d2', vurgu: '#c8963e' }
});
if (window.Vitrin) /* Vitrin (P06): Diğer oyunlarımız */ Vitrin.kur({ urun: 'kurtyolu', dil: () => (window.DIL && DIL.kod) || 'tr', ayarSatiri: '[data-a="paylas"]', renk: { zemin: '#1a1814', yazi: '#efe6d2', vurgu: '#c8963e' } });
