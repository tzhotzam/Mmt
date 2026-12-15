# Parametrik CNC Duvar Paneli

Bir görselden (veya STL modelden) duvarda **üç boyutlu görünen asimetrik panel**
tasarlar ve CNC için hazır **DXF / SVG** çıkarır.

Tamamı tarayıcıda çalışır: sunucu yok, kurulum yok, yüklediğiniz görsel
cihazınızdan hiç çıkmaz. iPhone/iPad dâhil her tarayıcıda açılır.

---

## Ne yapıyor?

Üç farklı üretim yöntemi var:

### 1. Lamel / Dalga modu
Panel, dik (veya yatay) duran ince lamellerden oluşur. Her lamelin ön kenarı
görselin o sütundaki parlaklığına göre kesilir. Lameller aralıklı dizilince
duvarda dalgalı, derinlikli bir yüzey oluşur — piyasada "parametrik dalga
panel" diye satılan iş.

- Lameller arka taraftaki **kızaklara yarım geçme** ile oturur; tutkalsız bile
  kendi kendini taşır.
- Kanal diplerine **köşe payı** açılır; freze ucunun bıraktığı et yüzünden
  geçmenin açık kalmasını engeller (aşağıda).
- Her parça gravürle numaralanır (L1, L2, … / KIZAK 1). Numaralar Plan
  görünümünde her lamelin ucunda da yazar: hangi lamelin nereye geldiği
  kesimden önce görülür.

### 2. Katman / Rölyef modu
Görsel eş-yükselti eğrilerine bölünür, her seviye ayrı bir katman olarak
kesilir ve katmanlar üst üste yapıştırılır. Topografik harita görünümlü,
kademeli bir kabartma çıkar.

- Her katmanın üstüne, bir sonraki katmanın oturacağı sınır **gravürle**
  işaretlenir — hizalama derdi kalmaz.
- Çok küçük adacıklar otomatik elenir, takım çapına göre uyarı verilir.

### 3b. Dilim / Heykel modu (katmanlı heykel)
Kapalı bir 3B model paralel düzlemlerle kesilir; her kesit levhadan çıkar ve
parçalar bir **mile** dizilerek heykel kurulur. Piyasada "sliced sculpture",
"katmanlı heykel" diye geçen iş.

Lamel modundan farkı önemli: orada kesit tek bir yükseklik eğrisiydi (2,5B
kabartma, duvara asılır). Burada modelin **gerçek kesiti** alınır — oturan
bir figürün iki bacağı ayrı ayrı halka olarak çıkar, heykel serbest durur.

- Dilim ekseni seçilebilir: Z (yatay dilimler, üst üste), Y veya X (dikey
  dilimler). Aynı model, eksen değişince bambaşka görünür.
- Kesitte **delik** varsa (kolun altı, halka biçimli gövde) delik olarak
  kesilir, dolu geçilmez.
- **Omurga: yuvarlak mil ya da kare kazık.**
  - *Yuvarlak mil* — ince (Ø8-12), her kesite sığar, ayrı bacak/kol gibi
    dar adalara bile girer. Ama parçalar mil etrafında döner; dönmeyi
    engellemek için iki mil gerekir.
  - *Kare kazık* — tek başına dönmeyi engeller ve çok daha sağlamdır
    (1,2 m heykel iki Ø10 mil üstünde sallanır, 60×60 dikme üstünde durur).
    Bedeli: kalın olduğu için dar kesitlere girmez, milsiz parça sayısı
    artar. Yuvanın köşelerine **kemik payı** açılır — dönen uç keskin iç
    köşe kesemez, pay olmasa kazık yuvaya birkaç mm eksik otururdu.
- **Yeri otomatik seçilir.** "Merkez" diye tek bir doğru nokta yoktur;
  oturan bir figürde kütle merkezi boşluğa düşebilir. Aday noktalar denenir
  ve en çok parçadan geçen seçilir.
- **Sığabilecek en büyük ölçüyü program söyler.** İstediğiniz ölçü sığmazsa
  "en dar kesit en fazla ~X mm taşır" der; verilen sayı denenmiş ve
  çalıştığı doğrulanmıştır. Sığıyorken uyarı çıkmaz, boşluk payı montaj
  kılavuzunda durur.
- Milin geçmediği parçalar (gövdeden kopuk adalar) **sessizce bırakılmaz**:
  sayılır, uyarı verilir, montaj kılavuzunda "bunları komşusuna yapıştır"
  diye yazar.
- Montaj kılavuzu gereken **mil boyunu** hesaplar (yığın + 80 mm bağlantı
  payı) ve boşluklu istifte ara pul gerektiğini söyler.

Ölçü örneği: 1,2 m boyunda bir figür, 18 mm malzeme, boşluksuz istif →
66 dilim. Parça sayısı hızla artar; kalınlığı artırmak ya da heykeli
küçültmek en etkili frendir.

### 3. Poligonal Kabuk modu (metal / kaynak)
Kapalı bir 3B modeli (STL) düz yüzeylerine ayırır. Her yüzey sacdan ayrı bir
parça olarak kesilir, parçalar kenarlarından **kaynakla** birleştirilir —
katlama yok, tırnak yok. Low-poly hayvan/figür heykellerinin yapım yöntemi.

**İki çıktı biçimi var:**

- **Açınım (önerilen)** — Komşu yüzeyler, düzleme serildiğinde üst üste
  binmeyecek öbekler ("yaprak") hâlinde tek parça kesilir. İç kenarlar
  kısmen kesilir, kalan **köprü**ler parçayı bir arada tutar; elle bükülür.
  Abkant gerekmez, açıyı büküm çizgisi tutar. Köprüleri kaynakla doldurup
  taşlayabilir ya da açık bırakabilirsiniz (dekoratif heykellerde yaygın).
  Üç köprü biçimi: **dağıtık** (çizgi boyunca çok sayıda kısa köprü, büküm
  ekseni sabit kalır), **tek** (ortada 2-3 cm'lik tek köprü — bükmesi kolay
  ama uzun kenarda kanatlar burulur) ve **otomatik** (kısa kenarda tek,
  uzunda dağıtık).
  Her büküm çizgisinin yanına kaç dereceye bükeceğiniz gravürlenir.
  *İkosahedron: 20 gevşek parça + 30 kaynak yerine → 1 yaprak + 19 büküm + 11 kaynak.*
- **Gevşek faset** — Her yüzey ayrı parça, tamamı kaynakla birleşir. Basit,
  ama montajda açıyı tutmak tamamen kaynakçıya kalır.

- **Yoğun modeller otomatik sadeleştirilir.** Yapay zekâ ile üretilen ya
  da taranan modeller adında "low poly" yazsa bile ince bölünmüş EĞRİ
  yüzeylerdir. Ölçüldü: 16.126 üçgenli bir Meshy modelinde komşu üçgenlerin
  yalnızca %14'ü düz. Böyle bir ağda birleştirilecek düz yüzey yok; eskiden
  195 yaprak ve 1.439 kaynaklanamaz dikiş çıkıyordu. **Hedef yüzey sayısı**
  (varsayılan 300) modeli kenar çökertme + karesel hata ölçütüyle o sayıya
  indirir; aynı model 300 üçgende 19-22 yaprak, ~175 kaynak verir, biçim
  ortalama %1,2 sapmayla korunur. Zaten düşük poligonlu model dokunulmadan
  geçer.
- **Bozuk modeller onarılır.** Delikli, kenarları üst üste binmiş ya da
  saç teli gibi ince ayrıntıyla dolu bir model yüzeyden sadeleştirilemez:
  97.048 üçgenli bir at modelinde (135 açık kenar, 33 çakışık kenar)
  sadeleştirme saçlara dokunamadı, bütçeyi gövdeden yedi ve heykel dev
  kıymıklara "patladı". **Model onarımı** (varsayılan: Otomatik) böyle bir
  modeli hacim olarak yeniden kurar — içerisi/dışarısı üç eksenden ışınla
  oylanır, delikler kapanır, iç boşluklar dolar, yumuşatmayla ince teller
  erir, kopuk kırıntılar atılır ve yüzey kapalı bir ağ olarak yeniden
  çıkarılır. At bu yoldan 300 yüzeyde 21 yaprak verir, açık kenar sıfır.
  Birkaç kusurlu kenarı olan temiz modellere dokunulmaz (onarım ince
  bacakları da yumuşatabilir); ayrıntı kaybı istemezseniz onarımı kapatın.
  İnce bacaklı figürlerde hedef yüzey sayısını 800-1000'e çıkarmak bacakları
  belirginleştirir.
- **Perçinli kulakçık (kaynaksız birleşim).** "Birleşim: Perçinli kulakçık"
  seçilince her dikişin bir tarafına 45° pahlı bir kulakçık eklenir;
  kulakçık kertikli çizgiden bükülüp eş parçanın altına girer. Eş parçada
  yuvarlak delik, kulakçıkta oval yuva kesilir, oradan kör (pop) perçin
  atılır — kaynak, taşlama, boya yanığı yok; perçin başları yüzeyde desen
  olur. Delik konumları telafisiz kenarın ortasından simetrik verildiği için
  iki parçada aynı noktaya düşer; oval yuva sac kalınlığından doğan kaymayı
  karşılar. Kulakçık tarafındaki etiket `12·143°` biçimindedir (dikiş no ·
  bükümden sonra kalacak iç açı). Kısa kenara, dar fasete ya da iç açısı
  30°'nin altındaki bıçak sırtı dikişe kulakçık sığmaz; bunlar kaynakta
  kalır ve montaj listesinde işaretlenir. Ölçüldü: 1200 mm'lik bir figürde
  175 dikişin 110'u perçinlendi (139 perçin), 40'ı bıçak sırtıydı.
- **Parça sayısını doğrudan yazın.** "Parça sayısı" alanına 80 yazarsanız
  program yaprakları 80 parça çıkacak biçimde böler; heykelin biçimi
  değişmez, yalnızca kesim yerleri değişir. Yaprak başına faset sınırı
  kesirli dağıtılıp aranır (tam sayı sınırla 62'den 116'ya atlıyordu).
  Gerçek boy atta 47 → 47, 80 → 80, 200 → 200 parça, arama ~0,1 s.
  Faset sayısından fazlası ya da levha/yaprak ölçüsünün izin verdiğinden
  azı istenirse en yakın sonuç verilir ve söylenir.
- **Daha çok / daha küçük parça.** Dört ayar var (1200 mm'lik bir figürde
  ölçüldü, perçinli):
  | Ayar | Değer | Parça | En büyük |
  |---|---|---|---|
  | varsayılan | — | 31 | 847 mm |
  | Yaprak en büyük ölçüsü | 400 mm | 51 | 389 mm |
  | Yaprak başına en çok faset | 6 | 62 | 770 mm |
  | Hedef yüzey sayısı | 1000 | 95 | 520 mm |
  | Açınım kapalı | — | 296 (her faset ayrı) | 324 mm |

  Taşıma, boya kabini ya da elle bükme için ölçü sınırı en doğrudan yoldur;
  kulakçıklar da hesaba katılır. Hedef yüzey sayısı biçimi de değiştirir
  (daha çok ve küçük faset); diğerleri biçime dokunmadan yalnızca kesim
  yerlerini artırır. Her ek kesim, bükümü bir perçinli dikişe çevirir.
- **İğne fasetler komşusuna katılır.** Sadeleştirme iğne gibi ince
  üçgenler bırakabilir; eskiden "en küçük faset" filtresi onları atıyor,
  heykelde DELİK kalıyordu. Artık küçük faset, köşeleri en çok sac
  kalınlığının yarısı kadar oynayacaksa düzlemine en iyi oturduğu komşu
  fasete katılır. Gerçek boy atta (2,5 m, 1000 yüzey) eşsiz dikiş 186 → 7.
- **Gerçek boy örneği — at.** Gövde genişliği gerçek bir atınki kadar
  (~60 cm) olsun diye en uzun kenar 2500 mm: 585 × 2500 × 1986 mm. 1000
  yüzey, 1,5 mm sac, 3000 × 1500 levha, yaprak en çok 1000 mm → 69 yaprak,
  438 perçin, 5 levha, 6,1 m² (~72 kg çelik). Perçinsiz kalan dikişlerin
  çoğu 40 mm'den kısadır; komşu perçinler onları tutar.
- **Küçük aralıklı dilim heykeller (ör. 1/10 araba).** Dilim modunda ince sac
  + boşluk (ör. 2 mm sac, 2 mm aralık) ile kanatlı heykel: model genişlik
  ekseninde (X) dilimlenir, her kanat o genişlikteki yan profildir. Aralıklı
  dizilişte milsiz parça komşuya yapıştırılamaz, havada kalır; bu yüzden
  mil yerleşimi her parçanın bir mil zinciriyle ANA GÖVDEYE bağlanmasını
  arar (açgözlü kapsama + bağlılık), mil heykelin dışına çıktığı yerde
  bölünür ve kılavuz her mil parçasını "D004–D053: 220 mm" diye listeler.
  Gövdeden ayrı duran bölgeler kendi milleriyle alt grup (G1, G2) olur.
  Bozuk model dilimde de onarılır; kesitler 1/5000 toleransla sadeleşir
  (konsept arabada 12 s → 3,9 s). Örnek (Khronos CarConcept, CC-BY 4.0,
  tekerleksiz gövde): 450 mm, 2+2 mm, en küçük ada 400 mm², Ø4 mil otomatik
  → 57 kanat / 78 parça, 7 mil, milsiz parça yok. Tekerlekler krom
  torna/lazer halka olarak ayrı yapılır.
- **Kızak (alttan geçmeli taşıyıcı) — milsiz kanat heykel.** Aralıklı X/Y
  dilimde "Taşıyıcı: Otomatik" kanatların altına, dilim yönüne dik kızaklar
  koyar: kızakta her kanat için üstten yuva, kanatta alttan çentik (yarım
  geçme, 0,2 mm pay). Aralığı yuvalar belirler, ara boru/pul gerekmez;
  kızaklar aynı sacdan kesilir (K1, K2 ...; her 5. yuvaya kanat numarası
  kazınır).
  - Kızağın alt kenarı kanat diplerini izler: gövdenin kavisli altına
    yapışık sabit yükseklikte bir şerittir, yandan görünmez. Komşu iki kanat
    dibi arasında 2 × geçme yüksekliğinden büyük sıçrama (tekerlek kemeri)
    kızağı keser — kızak kemere tırmanmaz.
  - "Kızak sayısı" 0 (otomatik): önce en çok kanadı tutan iki kızak, sonra
    tutulmayan parça kaldıkça (en çok 6) tutulan bir kanattan da geçen yeni
    kızak eklenir.
  - Kızağa ulaşmayan kopuk ada, aynı dilimde tutulan bir parçaya en çok
    max(12 mm, boyun %3'ü) uzaksa kanat kalınlığının iki katı genişlikte bir
    **köprüyle** ona bağlanır; tek parça kesilir.
  - Mil yalnızca bunlardan sonra hâlâ boşta parça varsa açılır. Kızak
    geçmesi dönmeyi de engellediği için "ikinci mil" aranmaz.
  Konsept araba (450 mm, 2+2 mm): 3 kızak (50, 57, 54 kanat), 8-12 köprü,
  **0 mil**, 73 parça, uyarı yok. Seçenekler: Otomatik / Kızak + mil /
  Yalnız kızak / Yalnız mil. Aralıklı dizilişte milsiz parça kalırsa uyarı,
  hepsinin tutulduğu en büyük mil çapını deneyip yazar.
- **Dik eksen.** Birçok program modeli "Y yukarı" kaydeder; bizim program Z'yi
  yukarı sayar ve böyle bir model önizlemede yan yatık görünür (şaha kalkmış
  at yerde yatıyordu). Gelişmiş ayarlarda "Dik eksen: Y yukarı" seçin.
  Parçalar değişmez; önizleme, ölçüler ve montaj kılavuzu doğru olur.
- **Örnek teslim — şaha kalkmış at, 2,5 m.** 800 yüzey (bacaklar okunur,
  fasetler iri), yüzey birleştirme 1° (daha fazlası faset düzlüğünü sac
  kalınlığının üstüne çıkarıyor), 1,5 mm sac, 3000×1500 levha, yaprak en çok
  1000 mm, perçinli kulakçık 15 mm, Ø4 perçin: 50 yaprak, 398 perçin, 4 levha,
  6 m², ~71 kg, sıfır uyarı. Kılavuz iç iskelet önerir (taban levhası +
  ayaklardan gövdeye boru omurga).
- **Köşe delikleri.** Yaprağın içinde büküm hatlarının buluştuğu her noktaya
  küçük bir delik (iki sac kalınlığı, 3-8 mm) açılır; sac orada her yönden
  bükülmeye zorlandığı için yırtılır ya da kabarır, delik bunu önler.
- **Bükülemeyecek kenar büküm olmaz.** Düzden 150°'den fazla sapan (iç açısı
  30°'nin altında) kenarlar açınıma katılmaz, kaynak dikişi kalır.
- **Görselden de çalışır.** 3B model yoksa görsel, kapalı bir kabartma
  hacmine çevrilir: ön yüz düşük poligonlu, arka düz, yanlar etek. Bu duvara
  asılan bir **kabartmadır** — tek fotoğrafta arka taraf yoktur, olmayan
  bilgi uydurulmaz; serbest duran heykel için 3B model gerekir. "Kabartma
  poligon sayısı" düşükse biçim soyutlaşır (logo harfleri okunmaz), yüksekse
  parça sayısı artar.
- Low-poly modellerde her görünen yüzey birden çok üçgene bölünmüştür;
  bunlar **geri birleştirilir**, böylece düz bir yüzeyin ortasından gereksiz
  kaynak çekilmez. (Küp = 12 üçgen → 6 kare parça.)
- Her parçaya kendi numarası, her kaynak dikişine ortak numara gravürlenir.
  Aynı numaralı iki kenarı karşı karşıya getirip puntalarsınız.
- **Kalınlık telafisi**: dış yüzey modellendiyse parçalar orta yüzey
  ölçüsüne çekilir — her kenar (t/2)·cot(θ/2) kadar. 100 mm dış ölçülü bir
  küp, 4 mm sacdan 96×96 plakalarla yapılır.
- Montaj kılavuzu her dikişin uzunluğunu, iç açısını ve dışbükey/içbükey
  olduğunu listeler.

---

## Dolap tasarım (`dolap/`)

Aynı uygulamanın içinde ikinci bir program: mutfak ve mobilya dolabı
tasarlar. Üst çubuktaki **Dolap tasarım →** bağlantısıyla (masaüstünde
*Program* menüsü, `Ctrl+2`) açılır.

Ekran dört adımdır; 3B önizleme hep açık, sağda aynı anda tek adım görünür:
**1 Ölçü** (iş adı, müşteri, duvar ve engeller) · **2 Dolaplar** (kartlar,
seçili dolabın ayarları, kütüphane, toplu değişiklik) · **3 Malzeme** (renk,
kapak modeli, kulp, ray) · **4 Çıktı** (Üretime gönder, teklif, kesim
listesi, etiket, montaj föyü). **⚙ Ayarlar** atölyenindir: kalınlıklar,
levha ve bant, CNC makinesi ve takımlar, etiket, fiyatlar. Bir kere yapılır,
bu cihazda saklanır, yeni işe uygulanır; dosyadan açılan işte makine ayarı
atölyeninki kalır. Uzun açıklama yazıları Ayarlar'dan açılır.
**Üretime gönder** tek .zip verir: kesim listesi (CSV), levha levha DXF,
G-code (ön yüz programı `_1_ON_YUZ`, sonra `_2`), delik makinesi için parça
parça DXF ve okuma notu.

- **Mekân:** düz ya da L mutfak; duvar uzunlukları, tavan, kolon, pencere,
  kapı ve tesisat yerleri. Dolaplar engellere çarpmadan dizilir (pencere üst
  sırayı, kolon ve kapı iki sırayı iter). Kolonda "önüne dolap" seçilirse
  dolabın derinliği kolon kadar kısalır. Duvardan / tavandan taşma uyarılır,
  kalan boşluklar dolgu ya da dolap önerisiyle not edilir.
- **Kolon kertme:** her kolon için önüne gelen dolap "atlasın", "kertilsin"
  ya da "önüne geçsin" seçilir. Kertmede kolonun içine giren yan, tabla,
  raf, kuşak ve arkalık oyulur, kısalır ya da bölünür; oyuktaki delikler
  silinir. Oyuk DXF / G-code konturunda, levha planında, 3B'de ve tezgâhta
  görünür. Önüne geçen dolap kolon derinliği kadar öne kayar.
- **Duvara sığdırma:** kütüphanede duvara sığmayan genişlikler kapalıdır,
  kalan yer yazılır; taşan modül için "Sığdır", "B · sol duvara taşı",
  "Kaldır" düğmeleri.
- **Köşe dolap (kör köşe):** L mutfakta A duvarının köşedeki alt / üst
  dolabı. B duvarı bu dolabın önünden başlar; kör kısım B dolaplarının
  derinliği + kapak + 50 mm dolgudan hesaplanır, önüne sabit kör panel gelir.
- **Ara bölme:** alt ve üst dolapta 1–3 dikme; her bölüm raf + kapak ya da
  çekmece. Dikmeler konfirmatla bağlanır, raf pimleri dikmede boydan geçer.
- **Cihaz yerleri:** tezgâh altı ankastre fırın + ocak, fırın kolonu
  (fırın + mikrodalga nişi), buzdolabı yeri + üstte köprü dolap, davlumbaz
  yeri + üstte kısa dolap.
- **Teknik çizim:** duvar duvar ölçülü önden görünüş (SVG, yazdır / PDF);
  modül numaraları, kapak açılış yönleri, ölçü zincirleri, kotlar.
  Parça etiketleri A4'e yazdırılır.
- **Modüller:** alt (tezgâh altı), üst (duvar) ve boy dolap. Genişlik,
  yükseklik, derinlik; tek / çift kapak, çekmeceli ya da açık raf; raf
  sayısı; boy dolapta sabit raf ve iki kat kapak. Modüller duvar boyunca
  sırayla dizilir. Boy dolap alt ve üst sırayı birlikte iter.
- **3B önizleme:** kapaklar menteşesinden döner, çekmeceler kayar. Bir
  modüle tıklayınca seçilir.
- **Kesim listesi:** modül modül ya da toplu. Ölçüler kesim ölçüsüdür (bant
  düşülmüş). Bant sütunu kaç uzun / kısa kenarın bantlanacağını söyler.
  Excel'in Türkçe ayarında doğrudan açılan CSV verir.
- **Levha yerleşimi:** dikdörtgenlere özel MaxRects yerleşimi. Gövde, kapak
  ve arkalık ayrı levhalara dizilir. Damar yönü istenirse parçalar döndürülmez.
- **CNC delikleri:** minifix (kam + cıvata), kavela, konfirmat, 35'lik
  menteşe çanağı ve taban delikleri, raf pimi, kulp. DXF'te her çap/derinlik
  ayrı katmandır (`DELIK_D35_Z13`, `DELIK_D5_GECER` …), CAM'de katmana işlem
  atanır. Kenardan delinecek yerler `KENAR_DELIK` katmanında işaretlidir;
  3 eksende delinmez. Parçalar delinen yüzü yukarı bakacak şekilde
  çizilir, bu yüzden sol ve sağ yan birbirinin aynasıdır.
- **Camlı kapak:** MDF çerçeve + cam (CNC pencereyi boydan keser, arka yüze
  cam lambası oyar: DXF'te `CEP_Z8`) ya da hazır alüminyum çerçeveli kapak.
  Cam ölçüleri ve alüminyum kapaklar ayrı sipariş listesinde çıkar. Boy
  dolapta yalnız üst kapaklar camlanır (vitrin).
- **Alt dolap türleri:** evye dolabı (raf ve arkalık yok, alüminyum tepsi
  hırdavata eklenir), ankastre bulaşık makinesi (yalnız ön panel ve baza
  kesilir, panel 3B'de öne devrilir), solo bulaşık ve çamaşır makinesi
  boşluğu (kesim yok, tezgâh üstten geçer).
- **Renk kartelası:** Kastamonu Entegre'nin 314 dekoru firmanın ürün
  kataloğundan çıkarıldı (Vision düz / ahşap / fantazi, Evogloss parlak /
  soft mat, Glossmax, Glossmax Pro, Mattplus; tezgâh için Neotop ve
  Technotop). Her dekorun numune dokusu `dolap/assets/kastamonu-dekor.jpg`
  içinde; kartelada ve 3B'de gerçek ahşap / mermer görünür. AGT adları bayi
  listelerinden. Kod ya da adla arama, seri seçimi, "bu projede
  kullanılanlar". "Kendi rengini ekle": marka, kod, ad, renk ya da numune
  fotoğrafı; bilgisayarda saklanır, proje dosyasına da girer. Tüm
  kapaklara, tek modüle, gövdeye ya da tezgâha uygulanır; farklı renkteki
  kapaklar ayrı levhaya dizilir.
- **Kulp modelleri:** çubuk (96–448 mm delik aralığı), düğme, profil, gola
  kanal, bas-aç, kulpsuz; inox, mat siyah, altın, bronz, beyaz. Delikler
  DXF / G-code'a, metre ya da adet hırdavata, kulp 3B'ye ve teknik çizime
  girer. Modül başına ayrı kulp seçilebilir.
- **Kapak modelleri:** düz, çerçeveli (shaker), klasik (profilli; uzun
  kapakta iki panel), hatlı, yatay çizgili, dikey lamel. Desen ön yüze
  frezelenir: her levhaya ayrıca **ön yüz G-code'u ve DXF'i** çıkar (levha
  boyuna ters çevrilmiş, Y aynalı). Önce ön yüz programı çalışır, levha
  çevrilir, sonra delik ve kesim. Cep en büyük frezeyle, V kanal "V freze",
  klasik profil "Kapak profil bıçağı" takımıyla açılır (takım listesinde
  tür seçilir). 3B'de gerçek oyuk, teknik çizimde çizgi, maliyette m² fiyatı.
  Camlı kapak düz kalır; modül başına ayrı model seçilebilir.
- **Müşteri ekranı — ayrı uygulama (`dolap/tasarla.html`):** telefonda adım
  adım kapak modeli, kapak rengi (tümü ya da alt / üst / boy ayrı), gövde,
  tezgâh ve kulp seçilir; 3B anında değişir, kapaklar açılıp kapanır, tahmini
  fiyat altta (gizlenebilir). **Gönder** tasarımı sıkıştırılmış bir bağlantıya
  koyar (WhatsApp vb.); bağlantıyı açan kişinin cihazında programın kaydına
  dokunulmaz, "Programda aç" ile aktarılır. Kendi manifesti ve simgesiyle
  "Mutfağını Tasarla" adıyla ayrı kurulur; üretim programı da "Dolap Tasarım"
  adıyla ayrı kurulur.
- **Modül kütüphanesi:** alt / üst / boy için standart genişlikte hazır
  modüller (30'luk, 45'lik, 60'lık, 80'lik, 90'lık…): kapaklı, çekmeceli,
  raf + çekmece, evye, fırın, kör köşe, vitrin, açık raf, davlumbaz, kiler,
  fırın kolonu, buzdolabı, dolgu. Kendi modüllerinizi "Benim" sekmesine
  kaydedersiniz. Duvarda boşluk kalırsa "Doldur" en uygun standart
  modülleri (60 + 45 + dolgu gibi) ekler.
- **G-code:** levha başına doğrudan makine programı. NcStudio, Syntec,
  Mach3, GRBL, Fanuc. Önce delikler (matkap), sonra menteşe / minifix
  cepleri (frezeyle helisel), cam lambası, pencere, en son küçükten büyüğe
  parça kesimi (takım telafili, rampalı giriş, kademeli paso, küçük parçaya
  köprü). Tek iş milli makinede takım değişiminde M0 ile durur; ATC'de T M6.
- **Ebatlama:** daire testere / ebatlama makinesi için 3 aşamalı giyotin
  kesim planı ve adım adım kesim sırası (boyuna şerit → enine → parça).
- **Artık stoğu:** önceki işlerden kalan levha parçaları aynı malzeme ve
  renkte tam levhadan önce kullanılır, maliyete girmez; işin artıkları tek
  tuşla stoğa eklenir.
- **Etiket ve teklif:** barkodlu (Code 39) parça etiketleri; işçilik, kâr ve
  KDV ile müşteri teklifi (önden görünüş ve modül listesiyle yazdırılır).
- **Çok daire ve proje birleştirme:** "Adet" ile aynı projeden 25 daire gibi
  işler tek kesim planında dizilir; kesim listesi, levha, hırdavat, maliyet,
  etiket adetle çıkar. Başka projeler (.json) aynı kesim planına eklenir,
  parça numaraları P2·M1-01 gibi ayrılır.
- **Banyo, vestiyer, gardırop, TV:** kütüphanede ayrı sekmeler: lavabo ve
  asma lavabo, ayna dolabı, ayakkabılık, askılı boy / portmanto, askılı ve
  raflı gardırop, şifonyer, TV alt dolabı, asma TV dolabı, TV rafı. Duvara
  asma kotu, üst tabla (kuşak yerine), tezgâhsız, askı borusu seçenekleri.
- **Detaylı maliyet:** tutkal (g), %10 fireli montaj vidası, kapak lake /
  membran fasonu (m²), dışarıda ebatlama / CNC (levha başı); modül başına
  fiyat. Kesim listesi PDF, iç maliyet raporu PDF, modül fiyatlı ve 3B
  görselli müşteri teklifi.
- **Görsel al:** 3B görünümden 2400 × 1350 JPEG (müşteriye gönderilecek).
- **Geri al / yinele:** Ctrl+Z, Ctrl+Y.
- **Çekmece ray sistemleri:** teleskopik bilyalı, alttan gizli (Tandem /
  Quadro), Blum Tandembox, Legrabox, Samet AlphaBox. Kutu kesim ölçüleri
  rayın formülüyle çıkar (metal yanlı sistemlerde yan kesilmez, taban ve
  arka kesilir). Ray vida delikleri önden 37 mm, 32'lik sistemde CNC'de
  delinir. Proje ve modül bazında seçilir.
- **Yüzey işlemleri:** davlumbaz tablasına baca deliği, üst dolap altına LED
  kanalı (ön yüz programında, ters yüz), kablo deliği, tesisat / priz
  önündeki arkalığın otomatik oyulması.
- **Taç ve ışık bandı:** üst ve boy dolapların üstüne taç, üst dolap altına
  ışık bandı; kapak malzemesinden kesilir.
- **Etiketler:** A4 (3 × 8) ya da etiket yazıcısı (100 × 50 rulo); QR kod,
  barkod ya da ikisi; parça şeması (delik yerleri), "önce ön yüz programı"
  uyarısı.
- **Montaj föyü:** her modül bir sayfa: önden / yandan parça numaralı şema,
  parça tablosu, modülün hırdavatı, adım adım montaj sırası. Arkasından
  **delik yerleri** sayfası: delikli her parça düz çizilir (aynı ölçekte),
  minifix, kavela, menteşe kabı (Ø35) ve tabanı, ray, raf pimi, kulp
  delikleri ayrı işaretle; ölçüler parçanın sol alt köşesinden.
- **Toplu değişiklik:** bütün / alt / üst / boy dolaplara ya da bir duvara
  kapak modeli, kulp, renk, ray, cam, derinlik, yükseklik tek seferde.
- **Parça parça DXF (.zip):** her parça ayrı dosya (delik makinesi / CAD),
  kenar delikleri KENAR_D…_Z… katmanında, ön yüz işi ayrı dosyada; parça
  listesi CSV.
- **3B DXF ve X-Ray:** 3B görünüm modül katmanlı 3DFACE olarak DXF'e
  (AutoCAD, SketchUp); X-Ray gövdeyi saydam yapar, delikleri gösterir.
- **Çift sefer kesim:** önce bütün parçalar alttan ince kabuk bırakılarak,
  sonra tek turda kabuk alınır. Vakum küçük parçaları sonuna kadar tutar,
  köprü gerekmez.
- **Hırdavat ve maliyet:** minifix, menteşe, ray, kulp, ayak adetleri;
  levha ve bant fiyatından kaba maliyet.

Delik ölçüleri `dolap/js/model.js` içindeki `HIRDAVAT` tablosundadır.
Kullandığınız markanın kataloğuna göre değiştirin.

### Yedekleme

**Ayarlar › Yedekleme** (kapıda: *Ölçü, kesim ve fiyat* penceresinin
altında) bu cihazdaki bütün kayıtları tek dosyaya indirir:
`mmt-yedek-YYYY-AA-GG.json`.

- **İçinde:** açık dolap işi, kayıtlı modüller, kendi renkleriniz ve
  malzemeleriniz, artık levha stoğu, atölye ayarları (fiyat, CNC, levha,
  bant), kapı tasarımı ve iş emri satırları, duvar paneli ayarları.
- **İçinde değil:** Meshy API anahtarı (gizli) ve ekran tercihleri.
- **Yedek yükle:** dosyayı seçince bölümler sayılarıyla listelenir.
  İstenenler işaretlenir, sonra yöntem seçilir:
  - *Birleştir:* modül, renk ve artık listelerine eklenir. Aynı kayıt
    varsa yedekteki geçerli olur. Ayarlar alan alan güncellenir.
  - *Değiştir:* seçilen bölümler bütünüyle yedektekiyle değişir.
- Yüklemeden önce şimdiki verilerin yedeği de iner
  (`mmt-yedek-onceki-…`). Bu kutu varsayılan açıktır.
- Eski "Kaydet" dosyası (`.dolap.json`) da yüklenebilir. Ondan yalnız açık
  iş gelir.

Biçim (`dolap/js/yedek.js`):

```json
{ "tur": "mmt-yedek", "surum": 1, "tarih": "…", "uygulamaSurum": "…",
  "bolumler": { "dolapProje": {}, "modullerim": [], "renklerim": [] } }
```

Değerler açık JSON'dur ve ölçüler mm'dir, böylece başka bir program da
okuyabilir. Tanınmayan bölümler uyarıyla atlanır.

## Kapı Tasarla (`kapi/`)

Ayrı kurulan iç kapı uygulaması. Telefonda adım adım:

- **Model:** düz, tek panel (shaker), klasik 2 / 3 panel, dört kare, hatlı,
  yatay / dikey çizgili, üst camlı, cam şeritli (cam kol tarafında).
- **Yüzey:** mat ve parlak lake, soft touch (aytaşı, vizon, kaya gri,
  antrasit…), renkli lake, ahşap desen.
- **Pervaz:** düz, pahlı, basamaklı, klasik profil; 70–100 mm; iki yüz.
- **Menteşe:** yaprak ya da gizli; **kol:** düz, kare rozet, ince, kavisli,
  topuz; **kilit:** manyetik, WC (dışta gösterge, içte mandal), silindirli;
  metal rengi mat siyah, saten nikel, krom, altın, bronz.
- **Ölçü:** **net ölçü** (en × boy × der) yazılır, gerisini program düşer;
  istenirse doğrudan kanat ölçüsü de yazılır. Menteşe tarafı (sağ / sol),
  dolu / camlı, adet.

**Net ölçüden üretim ölçüsü** (atölyenin Excel iş emrindeki formüller; Excel
cm ile çalışır, program içeride mm; ölçüler ekranda ve iş emrinde cm ya da mm
gösterilir; paylar ☰ → Ölçü payları'ndan değişir):

| Ölçü | Formül (varsayılan pay) | 90 × 210 cm için |
|---|---|---|
| Kasa üst | net en − 3 cm | 87 (1 adet) |
| Kasa boy | net boy − 2 cm | 208 (2 adet) |
| Kanat net | kasa üst − 7 cm × kasa boy − 5 cm | 80 × 203 |
| Kanat ebatlama | kanat − 0,2 cm | 79,8 × 202,8 |
| Kanat kaba | kanat + 1,3 cm | 81,3 × 204,3 |
| Pervaz boy | kasa iç yüksekliği (kasa boy − 3,5) + pervaz eni (dıştan) | 212,5 (4 adet) |
| Pervaz üst | kasa iç genişliği (kasa üst − 2 × 3,5, içten) | 80 (2 adet) |

**İş emri:** ölçü adımında birden çok satır (her satır bir ölçü, yön, dolu /
camlı, adet; model ve renk ortak). **İş emri yazdır** Excel'deki düzende A4
yatay sayfa verir (müşteri, adres, proje no, teslim, kanat / pervaz / kasa
modeli, renk, conta; satır satır net, kaba, ebatlama, kanat net, kasa, pervaz;
sağ / sol toplamı, notlar, dolu / camlı iş tutarı, onay); **Excel CSV** aynı
tabloyu verir. Dolu / camlı birim fiyat girilirse o, girilmezse hesaplanan
fiyat kullanılır. Eski kayıtlar kanat ölçüsüyle açılır.

3B'de kapı kasası, iki yüzde pervaz, iki yüzü desenli kanat, menteşe, kol ve
kilit görünür; kapı açılıp kapanır. Fiyat altta (gizlenebilir); **Gönder**
tasarımı bağlantıya koyar. ☰ penceresinde fiyat dökümü, kesim listesi (kanat,
kasa, pervaz gönyeli, cam), hırdavat, kanat **desen G-code / DXF** (iki yüze
aynı program) ve **kesim + cam yeri G-code / DXF**, fiyat ayarları ve yazdırma
var. CNC çıktısı dolap programının G-code / DXF motorunu kullanır.

## Windows uygulaması

Aynı program Electron penceresinde masaüstü uygulaması olarak da çalışır
(`desktop/`). Web sürümünden farkları:

- **Yapay zekâ derinliği çok çekirdekte çalışır.** GitHub Pages çapraz köken
  yalıtımı (COOP/COEP) vermediği için web sürümü tek çekirdektedir; masaüstünde
  dosyaları program kendisi sunar ve başlıkları verir. Ölçüldü (12 çekirdek):
  ~8 sn → **~1,6 sn**.
- DXF/SVG/CSV indirilince **"Farklı kaydet"** açılır, son klasör hatırlanır.
- STL/OBJ dosyası Explorer'da **çift tıklanınca** programda açılır (kurulumda
  dosya ilişkilendirmesi yapılır); Dosya → Aç… (Ctrl+O) görsel de açar.
- İnternet gerekmez; model ve çalıştırıcı kurulumun içindedir.

```
npm install                       # ilk kez
node node_modules/electron/install.js   # npm 11 kurulum betiğini atladıysa
npm start                         # geliştirirken aç
npm run dist                      # dist/ altına kurulum + taşınabilir .exe
```

**Mac:** GitHub Actions (`.github/workflows/mac.yml`) her güncellemede
Apple Silicon ve Intel için `.dmg` üretir ve "mac-son" sürümüne koyar.
macOS 12 (Monterey) ve üstünde çalışır: Electron 44 macOS 13 istediği için
Mac paketi Electron 43 ile yapılır.
İmzasızdır: ilk açılışta uygulamaya sağ tıklayıp **Aç** deyin (ya da Sistem
Ayarları → Gizlilik ve Güvenlik → "Yine de aç").

Çıktılar: `dist/CNC Panel Setup 1.0.0.exe` (kurulum) ve
`dist/CNC-Panel-1.0.0-tasinabilir.exe` (kurulumsuz). İmzasızdır; ilk açılışta
Windows SmartScreen "Ek bilgi → Yine de çalıştır" ister.

## Nasıl kullanılır

1. **Kaynak seç** — Görsel yükleyin, telefonla fotoğraf çekin, 3B model
   (STL/OBJ) atın veya hazır desenlerden birini kullanın.

   **Hazır desenler** kodla üretilir, dosya olarak saklanmaz: Dalga, Su
   halkaları, Topografya, Kumul, Voronoi, Dağ silüeti, Moiré ve Akustik
   difüzör. Her birinin ölçek, açı ve yoğunluk ayarı var.

   **Dalga deseni tohumdan kurulur, sadece kaydırılmaz.** Katman sayısı, her
   katmanın biçimi (sinüs / üçgen / sırt / testere), açısı, frekansı, nasıl
   birleştikleri ve alan bükülmesi tohumdan türetilir — aynı ayarlarla bile
   her tohum başka bir desen verir.

   **Tohum** alanına isim, tarih, ne yazılırsa yazılsın ondan türetilir:
   aynı metin hep aynı deseni verir, bir harf değişse bile desen tamamen
   değişir. "Bu panel sizin isminizden üretildi" diyebilmek ve altı ay sonra
   aynı paneli yeniden üretebilmek için.

   **Desen kodu** (`DALGA.50.10.50.F2N1KO`) tüm ayarları tek satırda taşır.
   Kopyalayıp saklayın veya yapıştırıp aynı deseni geri getirin.

   Hazır desenler yalnızca Lamel ve Katman modlarında çalışır; Poligonal
   Kabuk kapalı bir 3B model ister ve o modda desen alanları kapanır. İnternetten hazır model
   indirip gömmek yerine bu yol seçildi: indirilebilir olmak ticari kullanım
   hakkı vermez (çoğu ücretsiz model CC-BY-NC lisanslıdır) ve üretilen
   desende lisans sorunu olmaz, dosya boyutu da sıfırdır.
2. **Kabartma yönünü kontrol edin** — Görsel yüklendiğinde otomatik seçilir:
   zemin konudan açıksa (beyaz fonda logo, silüet, ürün fotoğrafı) "koyu
   alanlar", aksi hâlde "açık alanlar" öne çıkar. Konu panele gömülüyorsa
   diğer seçeneğe dokunun.
3. **Görseli ayarlayın** — Yumuşatma (mm) gürültüyü siler, **Netlik** yerel
   kontrastı yükseltip biçimleri belirginleştirir, kontrast derinlik farkını
   açar.

   **Netlik hakkında bilinmesi gereken:** lamel modunda panelin yatay
   çözünürlüğü lamel sayısı kadardır. 900 mm panel + 18 mm malzeme + 6 mm
   boşluk = 37 lamel, yani *37 piksel genişliğinde bir ekran*. Kaç
   megapiksellik görsel yüklenirse yüklensin bu sınır değişmez. Daha net
   sonuç için sırasıyla: malzemeyi inceltin ve boşluğu daraltın (12+4 mm
   → 56 lamel), paneli büyütün, ince ayrıntının lamel BOYUNCA uzandığı bir
   yön seçin (o yönde çözünürlük çok daha yüksektir), yüksek kontrastlı bir
   görsel kullanın. Her iki yönde de ayrıntı gerekiyorsa Katman modu daha
   uygundur; orada çözünürlük her yönde eşittir. **Poligon yoğunluğu** yüzeyi
   düz üçgen fasetlere böler (low-poly görünüm); "Düz yüzeyler" her faseti
   tek yüksekliğe sabitleyip kademeli, papercraft benzeri bir yüzey verir.
4. **Ölçüleri girin** — Panel eni/boyu, malzeme kalınlığı (12 mm, 18 mm…),
   lameller arası boşluk, kabartma derinliği.
5. **Levhayı tanımlayın** — Hazır ölçülerden seçin (MDF 210×280, kontrplak
   244×122 …) veya özel ölçü girin. Program levhayı hem dik hem yatay deneyip
   az levha kullanan yerleşimi seçer. Takım çapı ve parça arası payı da burada.

   Levha ölçüsü panelin en büyük boyutunu sınırlar: 2440'lık kontrplakta
   2,6 m'lik lamel kesilemez, 210×280 MDF'de rahat sığar.
6. **İndirin** — DXF, SVG, kesim listesi (CSV) ve montaj kılavuzu (TXT).

Girdiğiniz ayarlar tarayıcıda saklanır; her açılışta yeniden girmeniz
gerekmez. "Ayarları sıfırla" varsayılanlara döndürür.

### Logolu panelde arka plan neden düz çıkar? (Desen payı)
Logo ya da ürün fotoğrafı düz bir zemin üzerinde gelir. Düz zemin = sabit
yükseklik = hiç kesilmemiş düz çıta. SAPCI logosunda **66 lamelin 17'si**
böyleydi: panel "lamel paneli" gibi değil, ortasında kabartma olan düz bir
levha gibi duruyordu.

**Desen payı** kaydırıcısı bunu çözer: hazır desen, görselin yerine geçmez,
*altına taşıyıcı dalga* olarak girer.

```
çıktı = görsel·(1−k) + desen·k
```

Zeminde görsel sabit olduğu için geriye desen kalır — panelin her yeri
dalgalanır. Konunun olduğu yerde görsel deseni yukarı iter, yani logo
dalganın üstünde kabartma olarak durur.

| desen payı | düz lamel | ortalama dalgalanma |
|---|---|---|
| 0 | 17 / 66 | 29,9 mm |
| 0,20 | 2 / 66 | 27,7 mm |
| **0,35** | **0 / 66** | 24,5 mm |
| 0,60 | 0 / 66 | 21,3 mm |

0,2–0,35 arası iyi sonuç verir: düz çıta kalmaz, logo hâlâ baskın. Payı
fazla açarsanız desen logonun önüne geçer.

Yumuşatma kararı karışıma değil **yüklenen içeriğe** göre verilir: fotoğrafta
gren vardır, altına desen eklenmesi bunu değiştirmez.

### Logo ve yazı lamel panelde çıkar mı?
Çıkar — **yeter ki panel yeterince büyük olsun.** Belirleyici olan kaynağın
türü değil, harf gövdesinin kaç lamel genişliğine düştüğüdür.

Lamel modunun yatayda çözünürlüğü lamel sayısıdır: 24 mm adımda 882 mm'lik
panel yatayda 37 "piksel" demektir. Aynı logo, aynı adım, farklı panel
genişliklerinde (üretilen planlara bakılarak):

| panel | adımdan ince değişim | sonuç |
|---|---|---|
| 882 mm | %40 | yazı parazite dönüyor |
| 1100 mm | %34 | "SAPCI" okunuyor, alt satır bulanık |
| 1300 mm | %31 | temiz |
| 1600 mm | %29 | alt satırdaki küçük punto da okunuyor |

Yani 882 mm'de olmayan iş, 1600 mm'de **18 mm lamelle bile** oluyor. Lamel
adımını küçültmek (12 mm lamel + 4 mm boşluk = 16 mm adım) aynı etkiyi daha
küçük panelde verir.

Yazılım bunu kendisi ölçer: sığmıyorsa uyarır ve **gereken panel genişliğini
söyler**. Sessizce kötü bir panel üretmez.

Yine de küçük ölçüde bir tabela gerekiyorsa **Katman / Rölyef** modu ya da
düz siluet kesimi daha temiz durur. Küçük punto hiçbir panel ölçüsünde
lamele sığmayabilir — kaynağı sadeleştirmek (alt satırı atmak) çoğu zaman
en iyi çözümdür.

Kaynak türü yalnızca **yumuşatmayı** etkiler: fotoğrafta gren vardır,
silinmesi gerekir; logo ve desende keskin kenar kasıtlıdır, dokunulmaz.

### Fotoğraflarda yumuşatma neden otomatik?
Panelin **lameller arası** çözünürlüğü lamel adımıdır (kalınlık + boşluk).
24 mm adımda 900 mm'lik panel yatayda yalnızca 37 "piksel" demektir. Lamel
**boyunca** ise çözünürlük 1,5 mm'dir. Haritada adımdan ince ayrıntı
bırakılırsa bu ayrıntı yatayda temsil edilemez ama dikeyde aynen kesilir:
komşu lameller birbirinden bağımsız zıplar, yüzey kadife/parazit gibi çıkar.
Fotoğraf greni ve JPEG dokusu tam olarak bu ölçektedir.

Bu yüzden lamel modunda fotoğraf yüklendiğinde yumuşatma **adım/3**, netlik
yarıçapı **adım/2** olarak kendiliğinden ayarlanır. Değer kaydırıcıda
görünür; "Otomatik yumuşatma"yı kapatıp elle de verebilirsiniz.

Kodla üretilen **desenlere uygulanmaz** — onlarda gren yoktur ve ince
ayrıntı kasıtlıdır.

Ölçüm (iki sentetik gürültülü fotoğraf; hakem = temiz görselin her lamelin
gerçek ayak izi üzerindeki ortalaması):

| ayar | biçim hatası | profil zıplaması |
|---|---|---|
| eski sürüm (320 ızgara) | 0,31 mm | 832 |
| 3 mm sabit | 0,41 mm | 2191 |
| **adım/3 (seçilen)** | **0,28 mm** | **929** |

### Yüz ve hayvan fotoğrafı: yapay zekâ derinliği
"Fotoğraf nasıl okunsun?" → **🤖 Yapay zekâ derinliği**. Parlaklık derinlik
değildir: yüz fotoğrafında saç koyu, gölge koyu, ışık alan yanak parlak
çıkar; lamel paneli yüzü değil ışığı keser. Bu seçenek fotoğraftan göreli
derinliği tahmin eden bir sinir ağı çalıştırır — burun öne, göz çukuru
geriye gelir. Model: **Depth Anything V2 Small** (Apache-2.0), ağırlıkları
8 bit saklanmış (99 → 25,6 MB, çıktı farkı %0,3); çalıştırıcı
onnxruntime-web (MIT). İkisi depoda durur, ilk kullanımda bir kez iner
(~40 MB), sonra internetsiz çalışır. **Fotoğraf cihazdan çıkmaz.**

- Konu zeminden kendiliğinden ayrılır (Otsu eşiği, yumuşak geçiş): duvar,
  oda derinliği panele eğim olarak girmez. "Hazır desenler"den dalga seçince
  yüz dalganın üstünde kabartma olur (desen payı 0,3 kendiliğinden açılır;
  saf desene yalnız "Hazır desen" düğmesi geçer).
- Ölçüm (taranmış insan başı, gerçek derinlik haritasıyla; ölçek+kaydırma
  uydurulmuş ortalama hata / derinlik aralığı): önden parlaklık %13,3 →
  yapay zekâ %9,3; 30° yandan %16,3 → %8,6.
- Süre: masaüstünde ~8 sn, telefonda 10-30 sn (tek çekirdek; GitHub Pages
  çok çekirdeğe izin vermiyor).

### İnternetten bulunan panel fotoğrafı
"3d parametric wooden wall panel face" diye bulunan görsel yüz fotoğrafı
değil, **yapılmış bir panelin fotoğrafıdır**. Eskiden yapay zekâ derinliği
yüzü görse de zemin ayırma kameraya en yakın şeyi (yer, saksı) konu sanıp
paneli siliyordu; yandan çekimde duvarın eğimi de derinliği yiyordu.

**Panel fotoğrafını tanı** (varsayılan açık) bunu çözer (`js/panelfoto.js`):
lamel çizgilerinin dokusundan panel odadan ayrılır, dört kenarına doğru
uydurulup perspektif düzeltilir, derinlikten arka düzlem çıkarılır, kalan
lamel izi bir lamel adımı genişliğinde silinir. Lamel yönü fotoğraftakine
ayarlanır ve fotoğraftaki lamel sayısı söylenir. Desen payı sıfırlanır:
fotoğraftaki panelin kendi dalgası kullanılır.

Altı örnekte denendi: önden ve ~30° yandan çekimlerde (yüz, gövde, dalgalı
zemin) yüz net çıkar; 2000 px'lik gerçek fotoğrafta 85 lamel doğru sayıldı.
**Neredeyse tam yandan** çekilmiş fotoğrafta yüzün önü görünmediği için
olmaz; serbest duran kafa heykelinin fotoğrafı da zayıf sonuç verir.

### Parametrik yüz paneli (lamel + yapay zekâ)
Duvardan dalgaların içinden çıkan yüz (parametric_art_wood tarzı). Kısayol:
**⚡ Yüz paneli ayarlarını uygula** düğmesi aşağıdakilerin hepsini tek
dokunuşta yapar (elle girildiğinde biri atlanıyor, dalga yüzü yutuyordu):

1. Lamel modu, panel eni 1000, kalınlık 10, boşluk 5, taban 60, kabartma 240
   (duvardan 30 cm), 3 kızak.
2. Yüz fotoğrafı → **🤖 Yapay zekâ derinliği**.
3. Hazır desenler → **Akış (yüz paneli)**, desen payı 0,5, **konu etrafında
   boşluk** 0,15, ölçek 0,2. Fotoğraf baş ve boyuna kırpılmış, yüz 3/4 dönük
   olursa en iyisi.

- *Akış* deseni lamel boyunca 1-6 tam S dalgası çizer, komşu lamelde yavaşça
  kayar. (Dalga deseni tohumdan rastgele kurulduğu için bazı tohumlarda tek
  bir tümsek veriyordu.)
- Yapay zekâ kaynağında desen yüzün ALTINDA kalır: `max(yüz, desen·k)`, yüz
  dalga ortasının üstünden başlar. Doğrusal karışımda dalga yüzün ortasından
  geçip burnu dudağı eğiyordu.
- *Konu etrafında boşluk* görseli zeminle büyütür, yüz ortada küçülür;
  görsel kenarına değen boyun/saç orada uçurumla kesilmesin diye kenara
  doğru zemine söner.
- Dilim / Heykel modu da görselden çalışır: yükseklik haritası doğrudan
  katmanlara bölünür (yatay katmanlı yüz maskesi + hat ve oluk kazınmış arka
  pano). Serbest duran heykel için yine 3B model gerekir.

### Logo ile dalga: üstünde, yedirilmiş, oyulmuş
Hazır desenler → **Logo / konu ile dalga**:

- **Dalgaya yedirilmiş** (logoda otomatik): `dalga·k + (1−k)·logo` — logo
  dalgayla birlikte kıvrılan bir kabartmadır; harfler dalganın tepesinde
  yükselir, çukurunda iner. "Üstünde" kipinde logo düz bir blok gibi
  duruyor, I harfinin bittiği yerde dalga birden başlıyordu.
- **Dalganın üstünde** (yapay zekâ yüzünde otomatik): `max(konu, dalga·k)` —
  konu düz ve en önde, dalga altında kalır.
- **Dalgaya oyulmuş**: logo dalgalı yüzeye çukur olarak kazınır.

Desen payı (k) dalganın, 1−k logonun yüksekliğidir: 0,6 → dalga 60 mm,
logo kabartması 40 mm (kabartma derinliği 100 mm iken). "Koyu alanlar öne"
seçiliyken bileşim ters uzayda yapılır, sonra geri çevrilir.

### Yazıdan / fotoğraftan 3B model (Meshy)
Kaynak bölümündeki **🤖 Yazıdan / fotoğraftan 3B model (Meshy)**: yazı
("roaring lion head, sculpture") ya da yüklü fotoğraf Meshy'ye gönderilir,
her yanı olan bir model üretilir ve program onu doğrudan yükler (Dilim,
Poligonal, Lamel — hepsi). Yapay zekâ derinliği yalnız kabartma verir;
serbest duran heykel için bu yol gerekir.

- Meshy hesabı ve API anahtarı gerekir (API Console). Anahtar yalnız
  cihazda (localStorage) durur; ayar dosyasına ve ayar belleğine yazılmaz
  (`data-gizli`), kodda yoktur.
- Kredi tasarrufu: yazıdan üretimde yalnız *önizleme* (dokusuz ağ),
  fotoğraftan üretimde doku kapalı — CNC'ye yalnız biçim gerekir.
- Meshy modelleri Y-yukarı gelir; Dilim ve Poligonal'in dik ekseni
  kendiliğinden Y'ye çekilir.
- Tarayıcı Meshy'ye doğrudan bağlanamazsa (CORS) açık uyarı verilir; o
  durumda model meshy.ai'den OBJ olarak indirilip "3B model" ile yüklenir.

### Fotoğrafta olmayan derinliği vermek
Düz bir fotoğrafta derinlik bilgisi yoktur — parlaklık, ışığın nereye
vurduğunu anlatır, neyin önde olduğunu değil. Bu yüzden fotoğraflar çoğu
zaman "çamurlu" kabartma verir. İki çözüm var:

- **Silüet şişirme** — Konu zeminden ayrılır ve her noktanın kenara uzaklığı
  yükseklik olarak kullanılır. Gövdenin ortası öne çıkar, kenarlara doğru
  iner; madalyon mantığı. Silüeti belirgin konularda (logo, hayvan, figür)
  çok iyi sonuç verir. *Yuvarlaklık* koni ile kubbe arasında geçiş yapar.
- **Derinlik çizimi** — "Çizim" sekmesinde parmakla boyarsınız: gövdenin
  ortasını yükseltir, kolu geri alırsınız. Fırça yükseltir, alçaltır veya
  yumuşatır; mavi öne çıkan, kırmızı geri giden alanı gösterir. Çizilen
  katman fotoğraftan gelen dokunun üstüne EKLENİR, onu silmez.

Gerçek derinlik gerekiyorsa telefonla tarama uygulaması (Polycam,
Scaniverse) ile model çıkarıp yükleyin — o zaman yükseklik tahmin değil
ölçümdür. **STL ve OBJ** desteklenir; biçim dosya içeriğinden anlaşılır,
uzantı yanlış olsa da okunur.

**Bakış yönü önemlidir.** Model tek yönden taranıp kabartmaya çevrilir.
Ayakta duran bir figüre tepeden bakılırsa yalnızca omuz üstü görünür ve
panel neredeyse düz çıkar. "Modele bakış yönü" varsayılan olarak
otomatiktir ve modelin **en ince olduğu ekseni** seçer — nesneler hemen
her zaman önden arkaya incedir. Sonuç beklediğiniz gibi değilse önden /
yandan / tepeden arasında elle geçiş yapın. 3B model seçicisinde `accept` filtresi
bilinçli olarak yoktur: iOS tanımadığı uzantıları soluklaştırıp
seçilemez yapıyor.

Önizlemede beş sekme var: **3B** (duvardaki hâli, parmakla döndürülür),
**Plan** (önden görünüm), **Levha** (kesim yerleşimi — dokunarak levhalar
arasında geçilir), **Kaynak** (işlenmiş yükseklik haritası), **Çizim** (derinlik boyama).

### Bilgisayara uygulama gibi kurmak
Ayrı bir program indirmeye gerek yok — site zaten kurulabilir bir uygulama
(PWA). Windows'ta Chrome veya Edge ile açın, adres çubuğunun sağındaki
**kurulum simgesine** (ekran + aşağı ok) tıklayın, ya da menüden
*Uygulamalar → Bu siteyi uygulama olarak yükle*. Sonrasında:

- Başlat menüsünde kendi simgesiyle durur, tarayıcı sekmesi olmadan açılır.
- Tamamen çevrimdışı çalışır — 3B önizleme dahil (three.js depoda,
  `vendor/three`, MIT lisanslı). Bir kez açıldıktan sonra atölyedeki
  bilgisayarın internete bağlı olması gerekmez.
- Eski bilgisayarda da 3B açılır: three.js r169 WebGL 2 ister; WebGL 2
  olmayan makinede (Windows 7, eski ekran kartı) sayfa açılırken WebGL 1'i
  destekleyen son sürüm r162 (`vendor/three-webgl1`) seçilir. 3B hiç
  açılamazsa ekranda sebebi ve donanım hızlandırma ayarı yazar.
- İndirilen DXF dosyaları doğrudan bilgisayarın indirme klasörüne düşer;
  telefondan aktarma derdi kalmaz.

Tezgâhın yanındaki bilgisayarda kullanmak için doğru yol budur. Gerçek bir
`.exe` gerekiyorsa (kurulum dosyası, dosya ilişkilendirme) Tauri ile
paketlenebilir — ama çoğu durumda gereksizdir.

### Telefona uygulama gibi kurmak
Safari'de sayfayı açın → Paylaş → **Ana Ekrana Ekle**. Tam ekran açılır ve
3B önizleme dahil çevrimdışı çalışır.

Üç ayrı uygulama vardır; her biri kendi adresinden ayrı kurulur:

| Uygulama | Adres | Kimin için |
| --- | --- | --- |
| CNC Panel | `/` | duvar paneli |
| Dolap Tasarım | `/dolap/` | atölye: kesim, CNC, maliyet |
| Mutfağını Tasarla | `/dolap/tasarla.html` | müşteri: model, renk, kulp |
| Kapı Tasarla | `/kapi/` | iç kapı: müşteri seçer, atölye keser |

---

## CNC notları

- DXF dosyaları **R12 ASCII**, birim **milimetre**. En eski CAM yazılımları
  bile sorunsuz okur.
- Katmanlar:
  - `KESIM` — malzemeyi tam kesin (kalınlık + ~1 mm dalma).
  - `GRAVUR` — 1–2 mm yüzeysel dalma: parça numaraları ve hizalama çizgileri.
    Numaralar DXF/SVG'ye yazı (TEXT) olarak değil, **tek çizgili harflerle**
    çizgi olarak yazılır: CAM programlarının çoğu TEXT'i takım yoluna
    çeviremez, parçalar numarasız çıkıyordu. Freze/lazer harfin üstünden
    tek geçişte geçer (Türkçe harfler dâhil).
  - `BUKUM` — büküm izi. Kesmeyin, işlemeyin; nereden büküleceğini gösterir.
  - `LEVHA` — sadece referans çerçevesi, işlemeyin.
- **Kerf telafisi**: Yazılım varsayılan olarak *nominal* konturu verir. CAM
  tarafında takım telafisi (dışa/içe ofset) uygularsanız "Ofset" alanını 0
  bırakın. CAM'iniz telafi yapmıyorsa "Ofset" alanına takım yarıçapını girin.
- **Geçme boşluğu**: Kontrplakta 0,15–0,25 mm iyi sonuç verir. MDF'de 0,1 mm
  yeterli. Nominal kalınlık ile gerçek kalınlık çoğu zaman tutmaz —
  kanalları açmadan önce levhanızı kumpasla ölçün.
- **Köşe payı (kemik / T payı)**: Dönen bir uç keskin iç köşe kesemez; kanal
  dibinde kendi yarıçapı kadar et bırakır. 6 mm'lik uçta bu 3 mm'dir ve
  geçme o kadar açık kalır. Yazılım bu köşeleri "Takım çapı" alanına göre
  otomatik açar:
  - **Kemik (dogbone)**: pay köşegen doğrultuda alınır. En az malzeme götüren
    biçim; lamellerde bu kullanılır.
  - **T payı (T-bone)**: köşenin bir yanındaki et inceyse — kızak dişleri
    gibi — kemik payı dişi iki yandan yiyip koparırdı. T payı bütün eti tek
    yönde, kalın tarafta alır. Kızaklarda genellikle bu seçilir.

  Hangisinin kullanıldığı köşe köşe, dişin genişliğine bakılarak seçilir;
  montaj kılavuzu dosyası sayıları yazar. Uç kanala hiç sığmıyorsa o köşe
  **olduğu gibi bırakılır ve uyarı verilir** — sessizce küçültmek, oturmayan
  bir geçme üretmekten kötüdür.

  Payı kapatabilirsiniz; o zaman köşeleri tezgâhta elle temizlemeniz gerekir.
  **Girdiğiniz takım çapının tezgâhtaki uçla aynı olması şart** — pay ona göre
  ölçülür.
- **Dış köşe yuvarlatma**: İşlevsel değil. Keskin dış köşeler MDF'de kıymık
  yapar ve taşımada zarar görür; 2–3 mm yuvarlatma bunu keser.
- Parçalar levhada ayrı ayrı yerleştirilir, ortak kenar kullanılmaz; bu yüzden
  lameller arası boşluğun takım çapından küçük olması sorun değildir.

---

## Yayınlama

Depo herhangi bir derleme adımı istemez — düz statik dosyalar.

**GitHub Pages:** depo ayarlarında *Settings → Pages → Source: GitHub Actions*
seçin. `.github/workflows/pages.yml` bu daldaki her push'ta siteyi yayınlar.
Adres `https://<kullanıcı>.github.io/<depo>/` olur.

**Yerelde çalıştırmak** (ES modülleri `file://` üzerinden çalışmaz):

```bash
python3 -m http.server 8000
# tarayıcıda: http://localhost:8000
```

---

## Testler

```bash
node tests/pipeline.test.mjs
node tests/dolap.test.mjs
node tests/kapi.test.mjs
```

Geometri, marching squares, her iki üretim modu, levha yerleşimi (çakışma ve
taşma kontrolü dâhil), DXF/SVG yapısı ve STL okuma test edilir. Tarayıcı
gerekmez.

---

## Mimari

```
index.html            arayüz
app.css               stiller (mobil öncelikli, karanlık tema)
js/
  main.js             akış: girdi → harita → parça → önizleme → dışa aktarma
  heightmap.js        görsel → 0..1 yükseklik haritası, filtreler
  stl.js              STL okuma + tepeden z-buffer taraması
  facet.js            poligonal (low-poly) yüzey — kaydırılmış üçgen ağ
  patterns.js         kodla üretilen hazır desenler (8 adet, tohumlu)
  relief.js           silüet şişirme: Otsu eşik, Öklid uzaklık dönüşümü
  paint.js            elle derinlik boyama — fırça, yumuşatma, katman birleştirme
  marchingsquares.js  eş-yükselti halkaları (eyer çözümü dâhil)
  geom.js             alan, yön, sadeleştirme, ofset, delik sınıflandırma
  corners.js          köşe payı: kemik / T payı, dış köşe yuvarlatma
  modes/ribs.js       lamel + kızak üretimi
  modes/contour.js    katman üretimi
  modes/facets.js     poligonal kabuk: faset parçaları + kaynak dikişleri
  modes/slices.js     dilimli heykel: kesit parçaları + mil delikleri
  rails.js            kızak: kanatları alttan tutan yarım geçmeli taşıyıcı
  bridge.js           köprü: aynı dilimde yakın iki adayı tek parça yapar
  strokefont.js       tek çizgili yazı: gravür numaralarını çizgiye çevirir
  depth.js            yapay zekâ derinliği: fotoğraftan yükseklik haritası (models/, vendor/ort/)
  heightslice.js      görselden dilim: yükseklik haritasından katman + arka pano
  meshy.js            Meshy API: yazıdan / fotoğraftan 3B model (anahtar cihazda)
  slice.js            3B modeli düzlemlerle kesme, parçaları halkaya dikme
  decimate.js         ağ sadeleştirme: kenar çökertme + karesel hata ölçütü
  remesh.js           bozuk modeli hacimden yeniden kurma (voksel + marching tetrahedra)
  joints.js           perçinli kulakçık ve köşe delikleri
  relief3d.js         yükseklik haritasından kapalı kabartma hacmi
  mesh.js             köşe kaynaklama, eş düzlem birleştirme, dihedral açı
  unfold.js           açınım: çakışmasız öbekleme, sınır izi, kertik, büküm payı
  nest.js             levha yerleşimi
  cutlist.js          kesim listesi, malzeme özeti, montaj kılavuzu
  export/dxf.js       R12 DXF yazıcı
  export/svg.js       mm ölçekli SVG yazıcı
  preview2d.js        plan / levha / kaynak önizlemeleri (canvas)
  preview3d.js        three.js ile 3B önizleme
dolap/                dolap tasarım programı
  index.html, dolap.css
  js/model.js         proje, varsayılanlar, hırdavat ölçüleri, doğrulama
  js/mekan.js         duvarlar, engeller, L köşe, boşluk / taşma notları
  js/teknik.js        ölçülü önden görünüş (SVG), barkodlu etiket, teklif
  js/gcode.js         levhadan G-code (post işlemciler, takım listesi)
  js/katalog.js       modül kütüphanesi ve boşluk doldurma
  js/kertme.js        kolon kertmesi: parça oyma / kısaltma / bölme, kontur
  js/uretim.js        üretim işi: proje × adet + eklenen projeler
  js/kastamonu.js     Kastamonu dekor listesi (katalogdan, karo numaralı)
  js/kulplar.js       kulp modelleri, renkleri, hırdavat adı
  js/kapaklar.js      kapak modelleri (ön yüz deseni → freze, 3B, çizim)
  js/tasarla.js       müşteri ekranı (ayrı uygulama: tasarla.html)
kapi/                 Kapı Tasarla (ayrı uygulama)
  js/kapiModel.js     modeller, renk, pervaz, aksesuar; ölçü, kesim, fiyat, kanat parçası
  js/kapi3d.js        3B: duvar, kasa, pervaz, desenli kanat, menteşe, kol, kilit
  js/kapi.js          arayüz: adımlar, bağlantı, detay penceresi (CNC çıktısı)
  js/isEmri.js        iş emri: A4 yatay yazdırma sayfası ve Excel CSV
  js/renkler.js       renk kataloğu (Kastamonu Entegre dekorları + genel)
  js/govde.js         modül → parçalar: ölçü, bant, delik, 3B kutu
  js/yerlesim.js      dikdörtgen levha yerleşimi (MaxRects)
  js/kesim.js         kesim listesi, CSV, levha planı, hırdavat, maliyet
  js/dxf.js           delikli R12 DXF (katman = çap + derinlik)
  js/cizim2d.js       parça ve levha çizimi (canvas)
  js/onizleme3d.js    three.js önizleme: açılan kapak, kayan çekmece
  js/ana.js           arayüz
tests/                tarayıcısız doğrulama (pipeline + dolap)
```

Üretim modülleri tarayıcıya bağımlı değildir; Node'dan doğrudan çağrılabilir.

Sıradaki geliştirmeler için [docs/ROADMAP.md](docs/ROADMAP.md).
