// Dede Korkut ve Oğuz yiğitleri (1.1 güncellemesi)
// Hikâyeler Dede Korkut Kitabı'ndaki boylardan sadeleştirilerek yeniden anlatılmıştır.

const DK = 'Dede Korkut';

// Otağ'da ilk karşılaşma: kopuzunu Temür'e emanet eder
export const KORKUT_ILK = [
  { kim: DK, metin: 'Gel beri oğul. Ben Korkut Ata\'yım. Oğuz\'un boyunu boylar, soyunu soylarım.' },
  { kim: DK, metin: 'Yanındaki boz yavrunun gözünde gök yanıyor. Yolun uzun, sözün az olsun, gönlün geniş olsun.' },
  { kim: 'Temür', metin: 'Ağabeyim Ural\'ı arıyorum Ata. Karaçor onu kaçırdı.' },
  { kim: DK, metin: 'Bilirim. Al şu kopuzu. Kılıcın kesemediğini kopuzun teli çözer.' },
  { kim: 'İpucu', metin: 'Dede Korkut\'un kopuzu artık sende! Dövüşte EŞYA menüsünden "Kopuz çal" ile düşmanın öfkesini dindirebilirsin. Her dövüşte bir kez.' },
  { kim: DK, metin: 'Yolda Oğuz\'un yiğitleriyle karşılaşacaksın. Onlara selam söyle, sana yoldaş olurlar. Her konakta ben de gelir, bir boy soylarım.' },
];
export const KORKUT_SONRA = [
  { kim: DK, metin: 'Kara dağlar kararmaz mı, oğul? Kararır. Ama kurt yüzü mübarektir, yolun aydınlık olsun.' },
];

// Bölüm sonlarında soylanan boylar
export const SOYLAMALAR = {
  1: {
    ad: 'Basat\'ın Tepegöz\'ü Öldürdüğü Boy',
    satir: [
      { kim: DK, metin: 'Otur oğul, ateşin başına. Sana ormanda yendiğin devin aslını soylayayım.' },
      { kim: DK, metin: 'Oğuz göçerken bir çoban, pınar başında bir peri kızına rastladı. O birleşmeden Tepegöz doğdu: alnında tek göz, gövdesi dağ gibi.' },
      { kim: DK, metin: 'Tepegöz büyüyünce Oğuz\'a dadandı. Her gün iki adam, beş yüz koyun ister oldu. Ok işlemez, kılıç kesmez derlerdi.' },
      { kim: DK, metin: 'Aslan sütüyle büyümüş Basat çıktı ortaya. Bildi ki devin tek zaafı gözüdür. Kızgın şişi gözüne soktu, sonra devin kendi kılıcıyla işini bitirdi.' },
      { kim: DK, metin: 'Bilesin oğul: en büyük düşmanın bile bir zaafı vardır. Onu görmek için önce bakmayı bilmek gerek.' },
    ],
  },
  2: {
    ad: 'Deli Dumrul Boyu',
    satir: [
      { kim: DK, metin: 'İdil\'in kıyısında gördüğün o kuru köprünün sahibini soylayayım.' },
      { kim: DK, metin: 'Deli Dumrul kuru bir çayın üstüne köprü kurdu. Geçenden otuz üç akçe, geçmeyenden döve döve kırk akçe alırdı.' },
      { kim: DK, metin: 'Bir gün köprünün başında bir yiğit öldü. "Canını Azrail aldı" dediler. Dumrul öfkelendi: "Getirin o Azrail\'i, onunla da cenk edeyim!"' },
      { kim: DK, metin: 'Azrail geldi. Dumrul\'un kolundan güç, gözünden fer gitti. O zaman anladı ki can verenden başkası can alamaz. Diz çöktü, yalvardı.' },
      { kim: DK, metin: 'Canına can bulana bağışlandı dediler. Anası babası kaçtı, karısı canını seve seve verdi. Dumrul ikisi için de yalvardı, ikisi de bağışlandı.' },
      { kim: DK, metin: 'Delilik cesaret değildir oğul. Gerçek yiğit, haddini bildiği gün doğar.' },
    ],
  },
  3: {
    ad: 'Bamsı Beyrek Boyu',
    satir: [
      { kim: DK, metin: 'Ağabeyini dağlarda aradın. Sana bir tutsağın dönüşünü soylayayım.' },
      { kim: DK, metin: 'Bamsı Beyrek düğün gecesi düşmana tutsak düştü. On altı yıl bir kalede kaldı. Oğuz onu öldü sandı.' },
      { kim: DK, metin: 'Sevdiği Banıçiçek\'i başkasına verecekleri gün haber geldi. Beyrek kaleden kaçtı, ozan kılığına girdi, düğüne kopuzuyla girdi.' },
      { kim: DK, metin: 'Kimse tanımadı. Ama Beyrek kendi yayını kurdu, kimsenin çekemediği kirişi çekti. O zaman herkes anladı: Beyrek dönmüştü!' },
      { kim: DK, metin: 'Tutsaklık ne kadar uzun sürerse sürsün oğul, yayını unutmayanı yolu bulur. Ural da seni bekliyor.' },
    ],
  },
  4: {
    ad: 'Kan Turalı Boyu',
    satir: [
      { kim: DK, metin: 'Çölde sana yardım eden o gözü pek yiğidin boyunu soylayayım.' },
      { kim: DK, metin: 'Kan Turalı evlenmek istedi. Kızı isteyenden üç canavarla cenk etmesini istediler: bir kara buğa, bir aslan, bir kara buğra.' },
      { kim: DK, metin: 'Turalı üçünü de yendi: buğayı boynuzundan tutup devirdi, aslanı yumruğuyla yıktı, buğrayı da kendi eliyle alt etti. Selcan Hatun\'u aldı, yola düştü.' },
      { kim: DK, metin: 'Dönüş yolunda Turalı uyurken düşman bastırdı. Selcan Hatun atına bindi, yayını kurdu, Turalı\'yı ok yağmurundan kurtardı.' },
      { kim: DK, metin: 'Turalı önce gururlandı, kızdı. Sonra utandı, sarıldı. Yanındakinin gücünü bilmeyen kendi gücünü de bilmez.' },
      { kim: DK, metin: 'Sen de yalnız değilsin oğul. Yoldaşına güven, o da sana güvensin.' },
    ],
  },
  5: {
    ad: 'Salur Kazan\'ın Evinin Yağmalandığı Boy',
    satir: [
      { kim: DK, metin: 'Ergenekon\'da bulduğun Kazan Bey\'in derdini soylayayım. Senin derdine benzer.' },
      { kim: DK, metin: 'Kazan avdayken düşman obasına baskın yaptı. Evini yağmaladılar, anasını, oğlunu tutsak ettiler.' },
      { kim: DK, metin: 'Kazan yollara düştü. Önüne bir kurt çıktı. Kazan ona dert yandı: "Kurt yüzü mübarektir, bana obamın haberini ver!"' },
      { kim: DK, metin: 'Sonra çobanı Karacık\'ı buldu. Çoban sapanıyla Kazan\'ın yanında savaştı. Birlikte obayı kurtardılar.' },
      { kim: DK, metin: 'Senin de kurdun var oğul. Kazan kurda yalvardı, seninki yanında yürüyor. Ne mutlu sana.' },
    ],
  },
};

// Finalde ad koyma
export function adKoy(son) {
  const ad = son === 'gizli' ? 'Börü Temür' : son === 'tore' ? 'Töreli Temür' : 'Demir Temür';
  return [
    { kim: DK, metin: 'Oğuz\'da âdettir: yiğit, baş kesmeden, kan dökmeden ya da büyük bir iş görmeden ad almaz.' },
    { kim: DK, metin: 'Sen Altay\'a kadar yürüdün, ağabeyini kurtardın. Ben Korkut Ata, sana adını veriyorum.' },
    { kim: DK, metin: `Bundan böyle senin adın ${ad} olsun! Adını ben verdim, yaşını Tanrı versin.` },
    { kim: 'Temür', metin: 'Sağ ol Korkut Ata. Kopuzun bana yol gösterdi.' },
    { kim: DK, metin: 'Bu boyu da ben düzdüm, ben koştum. Yerli kara dağların yıkılmasın, gölgeli koca ağacın kesilmesin.' },
  ];
}

// Oğuz yiğitleri: haritada karşılaşılır, dövüşte bir kez yardım ederler
export const YIGITLER = {
  basat:  { ad: 'Basat',        aciklama: 'Göze nişan alır' },
  dumrul: { ad: 'Deli Dumrul',  aciklama: 'Ölüme meydan okur' },
  beyrek: { ad: 'Bamsı Beyrek', aciklama: 'Üç ok birden atar' },
  turali: { ad: 'Kan Turalı',   aciklama: 'Sıradaki vuruş iki kat' },
  kazan:  { ad: 'Salur Kazan',  aciklama: 'Gök Öfkesi\'ni doldurur' },
};
export const TUM_YIGITLER = Object.keys(YIGITLER);

export const YIGIT_KARSILASMA = {
  basat: [
    { kim: 'Basat', metin: 'Dur yiğit! Ben Aruz Koca\'nın oğlu Basat\'ım. Tepegöz\'ün izini sürüyorum.' },
    { kim: 'Basat', metin: 'Atalarımız onu bir kez yendi, ama kötülük kökünü salar. Bil ki onun canı gözündedir.' },
    { kim: 'Temür', metin: 'Ben de onun yoluna çıkıyorum. Birlikte gidelim!' },
    { kim: 'Basat', metin: 'Olur. Dövüşte beni çağır, okumu tam gözüne salarım.' },
    { kim: 'İpucu', metin: 'Basat yiğit yoldaşın oldu! Dövüşte EŞYA menüsünden çağırabilirsin.' },
  ],
  dumrulGiris: [
    { kim: 'Deli Dumrul', metin: 'Hey! Benim köprümden geçen otuz üç akçe verir, geçmeyen döve döve kırk akçe verir!' },
    { kim: 'Temür', metin: 'Akçem yok. Ama kuru çaya köprü kurmuşsun, burada su bile yok!' },
    { kim: 'Deli Dumrul', metin: 'Laf mı öğreteceksin bana? Gel bakalım, yiğitliğin ne kadar!' },
  ],
  dumrulSonra: [
    { kim: 'Deli Dumrul', metin: 'Sen deli değilmişsin, yiğitmişsin. Ben deliliği bıraktım, yiğitliğe geçtim.' },
    { kim: 'Deli Dumrul', metin: 'Azrail\'e bile kafa tuttum bir zaman. Senin yanında ölüme bir kez daha meydan okurum!' },
    { kim: 'İpucu', metin: 'Deli Dumrul yiğit yoldaşın oldu! Dövüşte canın tükenirse bir kez seni ayağa kaldırır.' },
  ],
  beyrekIlk: [
    { kim: 'Bamsı Beyrek', metin: 'Yiğit... Ben Bamsı Beyrek. Karaçor\'un adamları beni bu kafeste tuttu.' },
    { kim: 'Bamsı Beyrek', metin: 'Kafes kilitsiz artık, Bahadır\'ın adamları kaçtı. Ama yayımı aldılar. Yaysız Beyrek, kanatsız kuş gibidir.' },
    { kim: 'Bamsı Beyrek', metin: 'Kirişsiz yayım şu karlı yamaçlarda bir yerde olmalı. Bulursan sana borçlu kalırım.' },
  ],
  beyrekBekle: [{ kim: 'Bamsı Beyrek', metin: 'Yayım karlı yamaçta bir yerde olmalı, yiğit.' }],
  beyrekSonra: [
    { kim: 'Bamsı Beyrek', metin: 'İşte yayım! On altı yıl kalede kaldım, bir yayımı unutmadım.' },
    { kim: 'Bamsı Beyrek', metin: 'Ağabeyini kurtarmaya gidiyorsun. Tutsaklığın ne olduğunu bilirim. Seninle geliyorum.' },
    { kim: 'İpucu', metin: 'Bamsı Beyrek yiğit yoldaşın oldu! Dövüşte üç ok birden atar.' },
  ],
  turaliIlk: [
    { kim: 'Kan Turalı', metin: 'Ben Kan Turalı! Bir zaman bir buğa, bir aslan, bir buğra yendim. Ama şu kara buğra başka; Karaçor\'un büyüsüyle kudurmuş, bana yol vermiyor.' },
    { kim: 'Kan Turalı', metin: 'Kumun ortasında köpürüp duruyor, kervanları dağıtıyor. Elini gösterecek misin yiğit?' },
  ],
  turaliSonra: [
    { kim: 'Kan Turalı', metin: 'Buğrayı durdurdun! Bir zaman Selcan\'ım beni kurtardı diye gururuma yediremedim, sonra utandım. Yardım ayıp değil.' },
    { kim: 'Kan Turalı', metin: 'Bundan sonra ben de sana yardım edeyim. Yumruğumu çağır, vuruşun iki kat olsun!' },
    { kim: 'İpucu', metin: 'Kan Turalı yiğit yoldaşın oldu! Çağırınca sıradaki VUR iki kat vurur.' },
  ],
  kazan: [
    { kim: 'Salur Kazan', metin: 'Kimsin sen, karanlıkta kurt ile yürüyen yiğit?' },
    { kim: 'Temür', metin: 'Altınorda\'dan Temür. Bu da Bozbörü.' },
    { kim: 'Salur Kazan', metin: 'Bir zaman obam yağmalandı, ben de bir kurda yalvardım: "Kurt yüzü mübarektir, bana haber ver" dedim.' },
    { kim: 'Salur Kazan', metin: 'Şimdi bir kurt bana geldi. Bu bir işarettir. Kazan Bey senin yanındadır!' },
    { kim: 'İpucu', metin: 'Salur Kazan yiğit yoldaşın oldu! Çağırınca Gök Öfkesi dolar.' },
  ],
};

export const YAY_BULUNDU = [{ kim: 'Temür', metin: 'Bir yay! Kirişi yok ama ağacı ak ve sağlam. Bu Beyrek\'in yayı olmalı.' }];
