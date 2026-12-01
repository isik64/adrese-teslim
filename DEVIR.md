# Adrese Teslim A.Ş. — Devir Notu

Bu dosya, oyunun geliştirildiği uzun sohbetin özetidir. Yeni bir sohbette bu dosyayı ver; aynı şeyleri baştan anlatman gerekmesin.

Son güncelleme: 30 Kasım 2026, gece (ikinci oturum: çekirdek değişti, bkz. 0. bölüm).

---

## 0. Son oturumda yapılanlar (8. bölümdeki öneri kullanıcı onayıyla kuruldu)

Kullanıcı "akıcılık eksik, oyuna bağlı kalamıyoruz" dedi; 8. bölümdeki öneriyi onayladı, hikâye ve defter kısmını "saçma" buldu ve yerine ne konacağını bize bıraktı. 3B binaları beğendi; ünlü yapıların ve camilerin yakınlaşınca gerçeğini andırmasını istedi.

**Yeni çekirdek döngü** (`src/js/08-filo.js`):
- **Galeri** (yeni alt sekme): motosiklet ₺600, panelvan ₺2.400 (sv. 3), kamyonet ₺7.500 (sv. 5), kamyon ₺22.000 (sv. 8), tır ₺65.000 (sv. 11). Araç ayrı alınır.
- **Kadro**: şoför ayrı işe alınır (A2, B, C, CE ehliyeti, SRC). Kurs: C, CE, SRC gerçek süreyle (3 ila 6 dakika). Araca şoför oturtma diyalogu var.
- **İş panosu**: haritanın altında kaydırılan kartlar. Kart türleri: dağıtım ve toplama (panelvan; şehir içinde 4-7 durak), ilçe dışı (kamyonet), sanayi hattı (kamyon), uzun yol (tır). Kilitli bir üst kademe hep görünür (hedef olsun diye). Rakip bazen panodan iş kapar.
- **Haritadan çıkan seferler**: araç gerçek yoldan bir çıkış kapısına gider (D-100, Sahil yolu, Edirnekapı, Atatürk Köprüsü), kaybolur, gerçek saatle bekler (kamyonet 7-14 dk, kamyon 30-60 dk, tır 2-7 sa), sayfa kapalıyken de ilerler. Dönünce kazanç **depoda tahsilat** bekler; depo işaretine ya da üstteki şeride dokunarak kasaya alınır.
- **Ekspres motorlar** artık başta elle verilir. Ancak "sevk memuru" (₺1.200) tutulunca kendi iş alırlar; eski sevk kuralları onun altında.
- **Kariyer basamakları** hikâyenin yerine geçti: 15 somut basamak (ilk teslimat, ikinci motor, kurye, panelvan, sevk memuru, kamyonet, SRC, kamyon, Gebze, tır, uzun yol). Üst şerit hep sıradakini gösterir, tamamlanınca ödül alınır.
- **Kaldırılanlar (kod duruyor, arayüzden çıktı)**: Telefon sekmesi ve mesajlaşmalı hikâye, İstanbul defteri, sis. Karar kartları 7. basamaktan sonra açılır. Günlük defterin adı "Günlük hedefler" oldu; panelvan ve sefer hedefleri eklendi.

**3B anıtlar** (`src/js/09-anitlar.js`, katman `lmk`): Sultanahmet (altı minare), Ayasofya (pembe gövde, payandalar, alçak kubbe), Süleymaniye, Fatih, Yeni Cami, Şehzade, Beyazıt, Nuruosmaniye, Mihrimah Sultan, Galata Kulesi, Kapalıçarşı (kubbe tarlası), Topkapı (Adalet Kulesi, Babüsselam), Bozdoğan Kemeri (iki katlı kemer), Galata Köprüsü kuleleri, kara surları (kuleli) ve Yedikule. Kubbe, üst üste küçülen halkalarla; minare de gövde, şerefe ve külahla çiziliyor. Konumlar elle girildi; Bozdoğan Kemeri'nin kırılma noktası yol verisindeki alt geçitten çıkarıldı. Üretilen bloklar anıtların yerine girmiyor.

**Kayıt v3.** `S.couriers` artık araç listesi (`vt`, `dr` şoför kimliği, `run` süren iş). Şoförler `S.staff` içinde. Ayrıca `till` (depodaki tahsilat), `car` (kariyer basamağı), `cc` (iş türü sayaçları), `disp` (sevk memuru) alanları var. v2 kayıtlar `migrate3()` ile çevrilir: her kurye bir motor ve bir şoför olur, sevk memuru hazır gelir, geçilmiş basamaklar atlanır. Başsız tarayıcıda denendi.

**Üçüncü tur (1 Aralık).** Kullanıcı geri bildirimiyle:
- Dokunma hataları: alt panel ve sayfalar her saniye `innerHTML` ile baştan yazılıyordu. Parmağın altındaki düğme değişiyor, kaydırma kayıyordu. Artık `morph()` yalnızca değişen düğümleri güncelliyor. Panel yüksekliği değişince kamera zıplamıyor. 320 ms içindeki ikinci dokunuş yok sayılıyor.
- Şoför renkleri (`DRVCOL`): araç kartının kasası, çip kenarı ve haritadaki rota şoförün renginde. Filo sekmesi araç sınıfına göre gruplu. Motor bakım düğmeleri "Bakım" altında toplandı.
- Fazla kalifiye uyarısı: tır şoförünü panelvana oturtmak istersen esprili bir onay sorusu çıkıyor. Şoför seçme listesi uygunluğa göre sıralı.
- Depo kademeleri = bölümler (`DEPO`, `S.dep`, `S.depJob`): Dükkân, Rampalı depo (kamyonet ve komşu ilçeler; haritada "SEFER BÖLGESİ" olur), Aktarma merkezi (kamyon), Lojistik üssü (tır). İnşaat gerçek süreyle yapılıyor, Şirket sekmesinden başlatılıyor. Araç ve iş kilitleri seviye ile depoya bağlı. Kariyer 18 basamak oldu (`S.cv=2`); eski kayıtlarda geçilmiş basamaklar atlanır, depo da sahip olunan araçlara göre kurulmuş sayılır.
- Büyük araçla küçük iş: istenen sınıftan büyük her araç gönderilebilir. Ama gider artıyor (`costFor`: her büyük kademe için ücretin %14'ü), şehir içinde yavaşlıyor ve kapıda daha uzun bekliyor. İş ekranında "Uygun" ve "Daha büyük araçlar" ayrı listelerde; net kazanç ve gider farkı yazıyor.

**Dördüncü tur.** Ödül hatası: bir önceki turda günlük hedeflerden "own" (mahalle ele geçir) türü yanlışlıkla silinmişti. Kayıtta bu tür kalan oyuncuda `dayReady` her saniye hata veriyor, üst şerit ve ödüller donuyordu. Tür geri kondu. `rollDay` artık her saniye çağrılıyor ve bilinmeyen bir tür görünce günü yeniden kuruyor. Kariyer ödülü Şirket sekmesindeki listeden de alınabiliyor. Çift dokunma koruması yalnızca aynı düğmeye uygulanıyor. Yeni özellik "Özel iş iste": panonun sonunda bir kart; araç sınıfı ve kısa/uzun seçilir, santral 12-22 saniyede %25 fazla ödeyen bir iş bulur. Rakip bu işi kapamaz. Arama ücreti seviyeye bağlı, 150 saniye bekleme süresi var.

**Beşinci tur.** Özel işler süreli: santralde "Rahat süre (+%25)" ya da "Sıkı süre (+%50)" seçilir. Teslim süresi (`j.lim`, `run.dl`) iş gönderilince başlar; gecikirse ücretin üçte biri kesilir. Büyük araçlar için atölye eklendi (`FUP`: motor ayarı, kasa, yakıt; maliyet aracın fiyatına oranla). Kasa ücreti artırır, yakıt paketi gideri düşürür. Şoförün sürat, titizlik ve prim bilgileri araç kartına, kadroya ve adaylara geri döndü. Titizlik büyük araçlarda müşterinin ödemesini ±%10 etkiliyor (`payMul`).

**Altıncı tur.**
- Donma: aday adları 16 kişilik listeden tekrarsız seçiliyordu. Kadro büyüyünce `genCands` sonsuz döngüye giriyordu. Liste 40 ada çıktı, tükenince soyadı harfi ekleniyor, deneme sayısı sınırlı.
- Ana döngü (`frame`) artık bir sonraki kareyi önce istiyor ve hatayı yakalıyor. Saniyelik sistemler ayrı ayrı korunuyor; biri hata verirse oyun durmuyor.
- Haritadaki işarete dokunmak aynı anda harita tıklaması da sayılıyordu; seçip hemen bırakıyordu, iki dokunuş gerekiyordu. Düzeltildi.
- İstanbul sırayla açılıyor (`DISTS`, `S.dist`): rampalı depo yalnızca Bayrampaşa'yı açar. Diğer 5 ilçe sırayla ruhsatla açılır; her ruhsat belli sayıda ilçe seferi ve para ister. Bütün ilçeler açılmadan Aktarma merkezi (şehir dışı) kurulamaz. Kariyer 20 basamak (`S.cv=3`).

**Yedinci tur: bütün İstanbul ve kendi malın.**
- `istanbul.json` (52 KB): 39 ilçenin sadeleştirilmiş sınırı, merkezi, yakası ve komşuları. Üreten betik `tools/istanbul-verisi.py`. Kaynak `istanbul-sdss/istanbul-sdss` deposu (kod Apache-2.0; sınırlar OpenStreetMap kökenli, ODbL atfı oyunda). Boğaz ve deniz bağlantıları elle: Fatih–Beyoğlu, Fatih–Kadıköy (Avrasya), Beşiktaş–Üsküdar, Sarıyer–Beykoz, Adalar–Kartal/Maltepe/Pendik.
- `src/js/10-ilceler.js`: ilçe açmak o ilçeye şube (depo) kurmak demek. Yalnızca sahip olunan bir ilçeye komşu olan açılır. Şube → Depo → Aktarma; maliyet ilçenin ekonomik değeri (`ILV`) ve sahip olunan ilçe sayısıyla artar, inşaat gerçek süreyle. Seviye o ilçeye giden işlerin ücretini (×1 / 1,25 / 1,5) ve stok kapasitesini artırır. Haritada ilçeye dokununca panel açılır.
- Fatih merkez deposu bölümleri: Aktarma merkezi 8 ilçe, Lojistik üssü 18 ilçe ister. Şehir dışı seferler kapı ilçesine bağlı: Tuzla (Gebze, İzmit, Anadolu), Arnavutköy (Hadımköy), Silivri (Çorlu, Edirne).
- Kendi malın (kâr sıçraması): "Mal çek" işi depoya koli getirir (kamyonet 70, kamyon 220, tır 600), ücret yok. Stoktan "Kendi malın" işleri doğar: aracı komisyonu yok, ücret ×2,1. Stok kapasitesi merkez ve ilçe depolarından gelir.
- Uzaktaki seferler haritada kapıdan hedefe kesik çizgi ve üzerinde ilerleyen nokta olarak görünür.
- Donma ve çift dokunma: basınca küçülen düğmeler parmağın altından kayıp dokunuşu kaçırıyordu, kaldırıldı. Basılı kalma bekletmesi en fazla 1,2 sn sürüyor. Araç konumları saniyede 25 kez gönderiliyor.
- Kariyer 26 basamak (`S.cv=4`).

**Sekizinci tur: bütün İstanbul'un ana yol ağı (yol haritasının 1. adımı).**
- Veri kaynağı: `Samet-Batuhan/Trafik_Tahmini_ve_Rota_Planlama_` deposundaki Overpass önbelleği (`cache/*.json`). OpenStreetMap, 4 Ocak 2025, ODbL. Bütün 39 ilçede sokak seviyesinde yol var: 142 bin yol, 800 bin nokta. Fatih'in yolları da baştan bu önbellekten gelmişti. Aynı depoda İBB açık verisi de var: 720 akaryakıt istasyonu, 708 İSPARK otoparkı, Ocak 2024 saatlik trafik hızları (`trafik_veri/ocak.csv`). Bunların lisansı (İBB Açık Veri) kullanmadan önce teyit edilmeli.
- `anayol.json` (1,2 MB): otoyol, ekspres, birinci ve ikinci derece yollar; kavşaktan kavşağa kenarlar, en büyük bağlı bileşen, geometri sadeleştirilmiş. Üreten betik `tools/anayol-verisi.py`.
- `src/js/11-anayol.js`: ayrı bir rota ağı (A*). Fatih'ten çıkan araç kapıdan sonra bu ağda gerçek rotayla hedefe gider, aynı yoldan döner. Konum sefer saatinden hesaplandığı için sayfa kapalıyken de doğru. Haritada rotası şoför renginde kesik çizgi; çipe dokununca araç takip edilir. Dış hedefler (Ankara gibi) ağın ucunda biter.
- Sıradaki adımlar (onaylı): 2) şube kurulan ilçenin sokak dosyası ve üretilmiş binalar, o ilçede panelvan ve motor işi; 3) İBB trafik ve istasyon verisi (lisans teyidiyle); 4) ilçe simge yapıları.

**Dokuzuncu tur: sesler.**
- `kasa.mp3`: kullanıcının gönderdiği kasa sesi. Başındaki 0,42 sn sessizlik kırpıldı, ses yükseltildi; 1,25 sn, 20 KB. `payday(n)`: ₺1.000 ve üstü kazançta (teslimat, sefer, tahsilat, günlük hedef, kariyer ödülü) bu çalar, altında hafif bozuk para sesi. Kullanıcı bunu istediği ses olarak verdi; önceki üretilmiş kasa sesini beğenmemişti.
- `src/js/12-arac-sesleri.js`: ekran ortasına yakın en fazla 3 araç; yaklaşırken yükselip incelen, uzaklaşırken kalınlaşıp sönen motor sesi (Doppler). Motor, araba (panelvan, kamyonet) ve dizel (kamyon, tır, takırtı modülasyonuyla) ayrı tını. Depoda yükleme yapan büyük araçta geri vites bipi. Takip edilen araç kısık. Şirket sekmesinde "Araç sesleri" anahtarı (`S.vsnd`). Sesler kodla üretiliyor; geliştiren taraf duyamıyor, yalnızca ölçebiliyor.
- Ayrıca açılış hatası: 6 ilçelik eski sistemden kalan `DISTS` adı, ilerlemiş eski kayıtların çevirisinde duruyordu; ana ekrandaki oyun açılmıyordu. Düzeltildi.

**Onuncu tur.**
- Sürekli çalan, kodla üretilmiş motor sesi kullanıcıya "kafa şişirici" geldi; kaldırıldı. Sesler artık olaya bağlı ve gerçek kayıt dosyalarından çalıyor (`12-arac-sesleri.js`). Aracı göreve gönderince sınıfına göre `motor.mp3`, `araba.mp3` ya da `dizel.mp3`, ardından `trafik.mp3`. Arada bir (40-110 sn'de) arkadan kısık bir motor sesi. Bu dosyalar henüz yok, kullanıcıdan bekleniyor; yokken sessiz. Geri vites bipi kodla, büyük araç depoda yüklenirken üç kez.
- Esnaf sözleşmeleri ve eski ihaleler kaldırıldı; eski kayıtta ödenen bedel iade ediliyor. Yerine kurumsal sözleşmeler geldi (`13-sozlesme.js`, `S.kont`). Firmalar sahip olunan ilçelerden teklif verir (uydurma adlar): N oyun günü × günde Q sefer, ücret çarpanı, prim, teminat, eksik sefer cezası. Sözleşmeli işler panoya kendiliğinden düşer, rakip kapamaz. Gün sonunda eksik sefer cezası ve itibar kaybı; bitişte prim, teminat iadesi ve itibar. Büyük işler (kamyon/tır ya da değeri yüksek ilçe) ihaleye çıkar: üç teklif, şans fiyat ve itibara bağlı. Aynı anda en fazla 1 + depo seviyesi + şube/6 sözleşme. Alt menüde "İşletmeler" yerine "Sözleşme".

**On birinci tur: şehir trafiği ve ezan (kullanıcının kayıtları).**
- `trafik-ortam.mp3` (30 sn, mono): harita 3B binaların göründüğü yakınlığa (zoom ≥ 14,2) gelince 15-35 sn'de bir, kaydın rastgele bir yerinden 5-9 sn'lik parça. Ezan sırasında susar. Göreve gönderince de kısa bir parça çalar.
- `ezan.mp3` (43 sn): kullanıcının gönderdiği akşam ezanı kaydının ilk 15 ve son 30 saniyesi, arada geçiş, ses dengelendi. Oyun saati 18:00-18:30'da günde bir kez (`S.ezanDay`). Ses yakınlığa göre sürekli değişir: yakında yüksek, tepeden bakarken çok kısık. Kayıt bir TRT yayınından; oyun herkese açık yayınlanacaksa kullanım izni ayrıca düşünülmeli.
- Motor, araba ve dizel kayıtları hâlâ bekleniyor (`motor.mp3`, `araba.mp3`, `dizel.mp3`); yoklar, o yuvalar sessiz.

**Doğrulanmayanlar.** Gerçek telefonda dokunma ve akıcılık denenmedi. Denge (fiyat, süre, ücret) ilk tahmin. Ses değişmedi.

---

## 1. Yeni sohbete yapıştırılacak kısa giriş

> Adrese Teslim A.Ş. adlı mobil lojistik oyunumu geliştirmeye devam edeceğiz. Ekteki DEVIR.md dosyasını baştan sona oku; geçmişi, kararlarımı, kodun yerini ve sıradaki işi orada bulacaksın. Kaynak kod `isik64/adrese-teslim` GitHub deposunda. Önce 7. ve 8. bölümü oku: oyunun çekirdeği hâlâ oturmadı ve yeni özellik eklemeden önce benimle konuşmanı istiyorum.

---

## 2. Oyunun vizyonu (ilk günkü istek)

Mobil odaklı, gerçek dünya haritası üzerinde geçen, sürükleyici bir online lojistik ve ticaret simülasyonu.

**Hikâye akışı.** Oyuncu İstanbul'un merkez bir ilçesinde (Fatih) tek motor kurye olarak başlar. Para kazanır, eleman alır, aktarma ve kargo şirketi olarak dükkânlar açar, İstanbul'un bütün ilçelerine yayılır, sonra Gebze – Kocaeli – Adapazarı sanayi hattını açarak ağır tır filosuna geçer.

**Uzmanlaşma dalları.**
- Hızlı şehir içi ekspres kurye (yemek, tatlı, eczane)
- Soğuk zincir ve gıda dağıtımı
- Şehir içi kargo
- Şehirler arası kargo ve ağır sanayi tır taşımacılığı

**Çift katmanlı oynanış.**
- Aktif: acil paketleri kapma, trafik ve havaya göre rota, anlık fırsat ihaleleri.
- Pasif (Clash of Clans ve Hay Day mantığı): yatmadan önce tırlara uzun gece seferi bağlama, şube yükseltme ve bakım sayaçları, sabah kârı toplama.

**Görsel mimari.** Ana ekran 2D vektör harita (MapLibre GL, OpenStreetMap). İleride araç satın alma ve filo inceleme için Three.js tabanlı 3D garaj ve galeri. Araç masrafları, sigorta, kasko; şoförlerde ehliyet ve SRC, kursa gönderme, rakip firmadan eleman devşirme.

**İlk faz planı.** (1) Harita, rota, tek kurye. (2) Filo, personel, bekleme sayaçları. (3) Harita genişlemesi ve şirket dallanması. (4) 3D garaj. (5) Online çok oyunculu ve canlı ihale borsası.

**Referans.** Kullanıcının gönderdiği örnek oyun ekranları: haritada renkli rota çizgileri ve araç ikonları; dokununca açılan araç kartı (plaka, model, doluluk 45/45 m³, durum "yükleniyor", çıkış → varış, mesafe, kalan süre); garajda 3D araç, yanında yapılandırma paneli (tonaj, dingil, dorse tipi, renk) ve bir personel karakteri. Bu, bir **sevkiyat panosu ve filo yönetimi** oyunudur. Bunu sonradan fark ettik (bkz. 7. bölüm).

---

## 3. Kullanıcının verdiği kararlar ve tercihler

- **Dil:** Türkçe. **Cihaz:** telefon, **dikey ekran**; ekran hiç dönmez.
- **Ad:** "Adrese Teslim A.Ş." (şimdilik). Logo kullanıcıdan geldi, depoda `logo.jpg` ve `icon-*.png`.
- **Önce konuş, sonra kur.** Kullanıcı birkaç kez "konuşalım, önce başlama" dedi. Büyük bir yön değişikliğinde onay almadan kod yazma.
- **Sürüş istemiyor.** Motoru elle sürme fikri reddedildi: "sürüş bu oyuna yakışmaz".
- **Sürekli tıklama istemiyor.** Tek tek sipariş tıklamak sıkıcı bulundu; otomatik sevk bu yüzden geldi.
- **Gece-gündüz oyun saatine göre** olsun (gerçek saate göre değil); yavaş geçişli.
- **Online konusu ertelendi.** Karar: önce tek kişilik çekirdek oturacak; oyuna hâkim olduktan sonra online konuşulacak. Yön olarak "kendi şehrinde tek kişilik, online katmanda eşzamansız gerçek oyuncular" (ihale borsası, lig, başka oyuncuların şirket görüntüleri) önerildi, kullanıcı itiraz etmedi.
- **Görsel kalite:** 2D kalacaksa da 3D'ye yakın olmalı. 3B binaları beğendi. **Camiler ve tarihî yapılar gerçeği andıran 3B olmalı**; şu an yerleri boş.
- **Ses:** Her bildirimin sesi ayrı olmalı. Para gelince **meşhur yazar kasa şıkırtısı** istiyor. İlk iki deneme beğenilmedi ya da henüz onaylanmadı (bkz. 9. bölüm).
- **Üst kutular küçük** olmalı; ince tek satır üst bar buna göre yapıldı.
- **Sözleşme fiyatları** sipariş yoğunluğuna ve kazanca göre dengeli, iyi firmayla anlaşmak zor olmalı.
- **Geri döndüren mekanik** istiyor: "gireyim de şunu kazanayım, akşam yükseltme yaparım". Kendi önerisi: kârlı bölgelere gidip iş bekleme (sıcak bölgeler buradan çıktı).
- **Araçlar kuryeden ayrı satın alınmalı.** Şu an kurye ile motor tek paket; bunu eksik buluyor.

---

## 4. Oyunun yeri ve yayın

| Ne | Nerede |
|---|---|
| Claude sayfası (artifact) | https://claude.ai/artifact/GJh6C2CVfvGf4NC6h7FHjs |
| Artifact slug | `7bf16e15-3c45-4870-b241-f4d38d54ef46` |
| Son artifact sürümü | `1796071586-4771` (yeniden yayınlarken önce güncel sürümü oku) |
| GitHub deposu | https://github.com/isik64/adrese-teslim (herkese açık, dal `main`) |
| Oynanabilir adres | https://isik64.github.io/adrese-teslim/ (GitHub Pages, `main` kökünden) |

**İki yayın birbirinden bağımsız.** Her güncellemede ikisi de güncellenmeli:
1. `python3 build.py` ile `index.html` üretilir.
2. Depoya commit ve push (Pages 10 dakika içinde yansıtır).
3. Artifact'e `index.html` dosyası `patch` modunda yayınlanır.

**Kayıt.**
- Artifact'te ilerleme hesaba bağlı kalıcı depoda tutulur (`db` ve `user` yetenekleri tanımlı; belge yolu `data/users/<id>/save`, alanlar `json` ve `at`). Yerel bellek yedek olarak da yazılır.
- GitHub adresinde yalnızca tarayıcının yerel belleği var (`fatih-ekspres-v2` anahtarı). Tarayıcı verisi silinirse kayıt gider.
- Bir kez veri kaybı yaşandı: sayfa güncellenince tarayıcı belleği boşaldı, kullanıcı iki kuryesini ve kasasını kaybetti. Kalıcı depo bunun üzerine eklendi.

**Ana ekrana ekleme.** `manifest.webmanifest` ve simgeler var; kısayol tam ekran ve dikey açılır. Her açılışta dosyalar yeniden gelir, güncelleme kendiliğinden yansır. Gerçek telefonda denenmedi.

---

## 5. Oyunun şu anki hâli

**Harita.** Fatih'in 57 mahallesi ve gerçek yol ağı. MapLibre GL, eğik kamera. Yol ağı üzerinde tarayıcıda çalışan A* rota hesabı (tek yönler, yol sınıfına göre hız, yoğun saatte tıkanıklık). Fatih dışındaki ilçeler kilitli görünür.

**Kuryeler ve otomatik sevk.** En fazla 4 kurye. Her kuryenin sürati, titizliği, primi, yakıtı ve çantası var. Kural oyuncudan: Dengeli, En yakın, En kârlı; alınacak türler; alım yarıçapı; otomatik yakıt. Duraklar teslim sürelerini bozmayacak sıraya otomatik dizilir.

**Atölye.** Motor, çanta, depo yükseltmeleri gerçek süre alır (20 saniye ile 3 dakika). Kasko ve hasar onarımı var.

**Siparişler.** Yemek, tatlı, eczane, market. Zamanında teslim bahşiş ve yıldız getirir. "Acil" ve altın renkli "fırsat" siparişleri (fırsat elle verilir, 26 saniyede kaybolur).

**Sözleşmeler.** Üç kademe: Esnaf, Tanınmış, Gözde. Fiyat sipariş sıklığı ve ücrete göre hesaplanır. Tanınmış firma puan ve hatasız deneme ister; Gözde firma ayrıca ihale ister. Memnuniyet %25'in altına düşerse firma rakibe gider.

**Rakipler ve mahalleler.** Haliç Kurye (mor, kuzey) ve Yedikule Lojistik (turuncu, güneybatı). Kuryeleri haritada dolaşır, oyuncunun almadığı siparişe koşar. Bir mahallede teslimatların %45'ini geçen şirket orayı boyar; oyuncuya %10 ücret artışı.

**Gece-gündüz.** Bir oyun günü 24 dakika (1 gerçek saniye = 1 oyun dakikası). Harita renkleri ve ışık yavaşça değişir. Talep saate bağlı: sabah market ve pastane, öğlen ve akşam yemek, gece nöbetçi eczane ve gece tarifesi.

**Sıcak bölgeler.** Kapalıçarşı, Eminönü, Sultanahmet, Cerrahpaşa, Fatih Çarşısı, Balat belli saatlerde açılır ve fazla öder. Her gerçek gün bir "günün bölgesi". Kurye bölgeye yerleştirilebilir.

**Karar kartları.** Sekiz olay: kaza, çevirme, zam isteği, fiyat kırma, bakım, yolda kalma, teşekkür mesajı, kaçan müşteri. 45 saniyede seçilmezse son seçenek uygulanır.

**Günlük defter.** Her gerçek gün üç hedef ve giriş serisi.

**Hikâye (5 bölüm).** Dayı Cemal'den kalan dükkân, motor ve defter. Karakterler: Av. Ferda Öz, Hacer Abla, Sahaf Nuri, Terzi Melahat, Balıkçı Aziz, çırak Tuna, Nevzat Karaca (Haliç Kurye'nin sahibi, dayının eski ortağı), Selin Aktan (Yedikule Lojistik), bilinmeyen numara (sonradan muhasebeci İlhan). Sır: 2019'da Balat'ta sigortasız çalıştırılan kurye Sarp'ın (Tuna'nın abisi) kazası; siparişi Nevzat girmiş, masrafı dayı ödemiş, ortaklık böyle bozulmuş. Kalıcı seçimler: Nevzat'la ateşkes ya da meydan okuma; Selin'in ortaklık teklifi; sonda üç kapanış (ödet, ifşa et, affet). Bölümler: Miras, Borç Defteri, Nevzat, Teklif, Balat İşi. Sonda Beyoğlu'na işaret.

**Telefon.** Hikâye mesajlaşma ekranından akar; cevap seçeneklerle verilir.

**Keşif.** Dükkân çevresi dışındaki mahalleler sisli başlar, ilk teslimatta açılır. "İstanbul defteri": 12 tarihî yapının yakınına ilk teslimatta sayfası açılır, her sayfa bahşişi %2 artırır.

**3B binalar.** Sokak düzenine göre üretilen yaklaşık 18 bin blok. **Gerçek bina verisi değil.** Şirket sekmesinden kapatılabilir.

**Ses.** Kodla üretilen ayrı efektler: tıklama, iş verme, paket alma, yazar kasa, mesaj, uyarı, rakip kapma, yakıt, keşif, bölüm sonu.

**Alt menü.** Harita, Telefon, Filo (içinde "Kuryeler" ve "Sevk kuralları"), İşletmeler, Şirket.

**Sen yokken.** Dönüşte biriken kazanç eklenir (aktif kazancın küçük bir kısmı, en fazla 3 saat).

---

## 6. Kod ve teknik notlar

**Depo düzeni.**

```
index.html              derlenmiş oyun (yayınlanan dosya)
fatih.json              yol ağı, mahalleler, örnek işletmeler (yaklaşık 1 MB)
logo.jpg, icon-*.png, manifest.webmanifest
build.py                src/ parçalarını index.html'e birleştirir
src/head.html           <head> başlangıcı
src/style.css           bütün stil
src/body.html           sayfa iskeleti
src/js/01-sabitler-durum.js   sabitler, ikonlar, kayıt durumu (S), çalışma durumu (G), bulut kaydı
src/js/02-ses.js              ses efektleri
src/js/03-yol-agi.js          yol ağı kurulumu ve A* rota
src/js/04-harita-stili.js     MapLibre stili, katmanlar, motor simgesi
src/js/05-oyun.js             kuryeler, siparişler, sevk, arayüz, ana döngü, başlatma, dokunma işleyicisi
src/js/06-sistemler.js        sözleşmeler, rakipler, pazar payı, gece-gündüz, bölgeler, kartlar, günlük defter, İşletmeler ve Şirket sayfaları
src/js/07-hikaye-kesif.js     hikâye, telefon, sis, İstanbul defteri, bina üretimi
src/js/08-filo.js             araç sınıfları, galeri, şoför ve kurs, iş panosu, haritadan çıkan seferler, tahsilat, kariyer
src/js/09-anitlar.js          3B camiler, kuleler, surlar, kemer (fill-extrusion ile)
tools/serve.js          yerel test sunucusu
tools/test.py           telefon boyutunda başsız tarayıcı testi (yolları ortama göre ayarla)
tools/harita-verisi.py  fatih.json'u üreten betik (kaynak depolar gerekir, başvuru amaçlı)
```

**Derleme.** `python3 build.py`. Dosyalar ad sırasına göre tek betikte birleşir; modül sistemi yok, her şey ortak kapsamda.

**Durum.**
- `S`: kaydedilen her şey. Önemli alanlar: `money, xp, delivered, ontime, scores, t` (oynanan saniye; oyun saati bundan türetilir), `couriers[]` (`spd, care, cut, fuel, up{motor,bag,tank}, auto, job, ins, dmg, post`), `rules`, `contracts{poi: {sat, n, trial}}`, `rct` (rakip sözleşmeleri), `share[mahalle][3]`, `seen[]`, `book{}`, `day`, `streak`, `st` (hikâye: `ch, done, ans, fl, th, un, wait, c`), `gfx`, `last`.
- `G`: kaydedilmeyen çalışma durumu (kuryelerin anlık konumu, açık siparişler, rakip kuryeler, seçimler).
- Kayıt sürümü `v:2`. Eski kayıtlar `loadState` içinde yeni biçime çevrilir. **Kayıt biçimini değiştirirken çeviriyi yazmayı unutma.**

**fatih.json.** `bbox`, `nodes` (bbox'a göre 1e5 ölçekli tamsayılar), `names`, `ways` (`[sınıf, tekyön, adİndeksi, köprü/tünel, düğümler]`), `mah` (mahalle adı, merkez, çokgen), `fatih`, `others` (komşu ilçeler), `addr` (adres düğümleri), `pois` (54 örnek işletme), `fuel`.

**Veri kaynakları ve sınırları.**
- Yollar: başka bir açık GitHub projesinin deposundaki hazır OpenStreetMap kopyasından alındı; güncelliği belli değil. Atıf oyunda duruyor.
- Mahalle sınırları: başka bir açık projeden; **kullanım koşulları doğrulanmadı**. Herkese açık yayından önce bakılmalı.
- İşletme adları ve konumları, rakip firma adları **uydurma**.
- Bina, park, cami verisi yok.
- Geliştirme ortamından OpenStreetMap servislerine doğrudan erişilemedi; GitHub'a erişilebiliyor.

**Artifact kısıtları.** Sayfa yalnızca belirli CDN'lerden betik yükleyebilir (MapLibre jsDelivr'den geliyor), başka sunuculara istek atamaz, uzak görsel yükleyemez. Bu yüzden canlı harita karoları ve dış rota servisi kullanılamıyor; her şey `fatih.json` içinden çalışıyor. Yazı tipleri Google Fonts (Barlow, Barlow Condensed). Harita etiketleri yerel yazı tipiyle çiziliyor.

**Performans kararları.** Harita üstündeki katmanlarda bulanıklık efekti yok. Gece-gündüz geçişinde veri bağımlı boya ifadeleri değiştirilmiyor (yol karolarını yeniden kurdurur). Binalar ışıkla karartılıyor.

**Test yöntemi.** Yerel sunucu ve telefon boyutunda başsız tarayıcı ile ekran görüntüsü. **Gerçek telefonda dokunma, akıcılık ve ses hiç denenmedi**; bunları yalnızca kullanıcı görüyor.

---

## 7. Çözülmemiş asıl sorun

Kullanıcının son değerlendirmesi, kendi sözleriyle:

- "Baya oynadım, dümdüz tıklama, bir 2D harita gezisi."
- "Keyif alamıyorum, harekete macera getirecek iş lazım."
- "Oyunu baya oynadım, hâlâ bir şeyler eksik." Dört seçeneğin hepsini işaretledi: elim boş kalıyor, hedef ve heyecan yok, dünya cansız, büyüme hissi yok.
- "Sürüş değil; sürükleyicilik ve merak."
- "Oyun sanki amacından saptı."
- "Sürükleyiciliği, oyundan çıkamama dozunu veremedik. Şu anki ve önceki oyuna girdiğimde 2-5 dakika oynayıp çıkarım."
- "Araç almıyoruz; kuryeyle birlikte alıyoruz."

**Teşhis.** Her "eksik" dendiğinde üstüne yeni bir katman eklendi ve oyun her seferinde başka bir türe kaydı: tıklama oyunu, bekleme oyunu, bölge savaşı, mesajlaşmalı hikâye. İlk vizyondaki omurgaya (araç basamakları, şube, ilçe genişlemesi, tır seferleri, garaj) neredeyse hiç dokunulmadı. Kuryeler kendi kendine çalışan bir arka plana döndü; oyuncuya yapacak iş kalmadı.

---

## 8. Önerilen ama henüz onaylanmamış sıradaki adım

Kullanıcı bu öneriyi gördü, "evet" demeden yeni sohbete geçti. **Kurmadan önce onay al.**

**Çekirdek: sevkiyat panosu ve galeri** (ilk gün gönderilen referans oyunun yaptığı şey).

- **Galeri:** Araç ayrı satın alınır: motor, panelvan, kamyonet, kamyon, tır. Kapasite, hız, yakıt, bakım, fiyat farklı.
- **Şoför:** Ayrı işe alınır, araca oyuncu atar. Tır için SRC gerekir; iyi şoför aracı az yıpratır.
- **İş panosu:** Boyutu, türü, süresi, ücreti farklı işler. Hangi işi hangi araç ve şoförle yapacağına oyuncu karar verir.
- **Kademeli süreler:** Motor işi 30 saniye, panelvan 3-5 dakika, kamyon yarım saat, tır birkaç saat. Araç haritada gerçek yoldan gider; dönünce kasa sesi.
- **Neden tutar:** Elde hep bir iki dakikaya bitecek bir şey olur; dönen araç yeniden yola çıkar, para bir sonraki araca yaklaşır. Çıkarken uzun seferler bağlanır, dönmek için sebep olur.

**Mevcut sistemlerin yeri.** Otomatik kuryeler "ekspres bölümü" olarak arka planda kalır. Hikâye öğretici eşlikçiye küçülür. Mahalle savaşı, kartlar ve sis geri plana çekilir ya da sadeleşir.

**Camiler ve tarihî yapılar (3B).** Elde yalnızca üst üste binen bloklar çizen bir araç var (MapLibre `fill-extrusion`, taban yüksekliğiyle). Bununla kademeli halkalardan kubbe, ince silindir ve külahtan minare, Yedikule'nin kuleleri, Kapalıçarşı'nın kubbeli çatısı, Galata Köprüsü yapılabilir. Sultanahmet altı, Süleymaniye dört minaresiyle tanınır olur; birebir model olmaz, siluet olarak andırır. Yapıların koordinatları `LANDMARKS` dizisinde.

**Daha sonrası için konuşulmuş plan.** Tek harita, üç ölçek: sokak (motorlar tek tek), şehir (şubeler rozet, panelvan hatları), bölge (depolar ve tırlar). Büyüdükçe alt kademe müdüre devredilir. Zincir: tır aktarma merkezine getirir, panelvan şubelere dağıtır, motor kapıya teslim eder. Motor işinde depo yoktur (işletmeden eve); depo kargo kademesinde gelir. "Patron vardiyası" fikri sürüş içerdiği için düştü.

---

## 9. Küçük açık işler

- **Para sesi:** Üçüncü kez yeniden yazıldı (kol sesi, bozuk para şıkırtısı, zil). Kodla üretiliyor ve geliştiren taraf duyamıyor. Kullanıcı beğendiği bir ses dosyası gönderirse doğrudan o kullanılmalı; en sağlam yol bu.
- **Karakter resimleri** basit çizimler; kullanıcı yüz verirse değişir.
- **Denge** hiç ayarlanmadı: fiyatlar, primler, rakip gücü, pay hızı ilk tahmin.
- **Uçtan uca oynanmayanlar:** mahalle ele geçirme, deneme süresini bitirme, ihale kazanma, hikâyeyi normal hızda bitirme. Hikâye yalnızca hızlandırılarak baştan sona geçirildi.
- **Bildirim yok.** Sayfa bildirim gönderemiyor; gerçek uygulama olarak paketlenince gelir.
- **Online** için gerçek bir sunucu ve kullanıcı tarafında bir servis hesabı gerekecek; GitHub Pages yalnızca dosya sunar.

---

## 10. Bu süreçten çıkan çalışma kuralları

1. Büyük yön değişikliğinde önce konuş, onay al, sonra kur.
2. "Eksik" dendiğinde yeni katman ekleme; önce eksik olanın ne olduğunu bul.
3. Her sürümü ilk günkü cümleyle sına: "Tek motorla başla, İstanbul'dan Adapazarı'na uzanan bir lojistik ağı kur."
4. Görülmeyen ve duyulmayan şeyi (ses, gerçek telefon akıcılığı, dokunma) doğrulanmış gibi sunma; açıkça söyle.
5. Kayıt biçimi değişirse eski kayıtları çevir; ilerleme kaybı kullanıcıyı çok üzdü.
6. Her güncellemeyi hem GitHub'a hem artifact'e gönder.
