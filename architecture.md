# TentiWriter Mimari ve Tasarım

## Tasarım seçenekleri
- **Gece Mürekkebi** (0.55): koyu lacivert zemin, sıcak kâğıt panelleri, mercan vurgu ve editoryal tipografi.
- **Arşiv Kartoteki** (0.30): açık krem zemin, indeks kartı blokları ve daktilo ayrıntıları.
- **Kuzey Işığı** (0.15): soğuk mavi-yeşil zemin, cam paneller ve neon vurgular.

Seçilen yön: **Gece Mürekkebi**. Yazma eylemini sakinleştirir, bilgi yoğun ekranlarda vurgu rengiyle yön verir.

## Görsel sistem
- **Design Movement:** modern editoryal uygulama ile analog yazar masası arasında hibrit.
- **Core Principles:** (1) metin her zaman birinci sınıf içerik, (2) güçlü hiyerarşi ve kısa tarama yolları, (3) sıcak not kartlarıyla soğuk çalışma zemini dengesi, (4) tek elle erişilebilir büyük dokunma alanları.
- **Color Philosophy:** gece mavisi odak ve süreklilik; sıcak krem metin alanlarında kâğıt hissi; mercan vurgu aktif yazma ve eylem; adaçayı başarı/ilerleme.
- **Layout Paradigm:** üstte editoryal başlık, aşağı doğru ritmik kart akışı; merkezi dashboard yerine hikâye rafı ve bağlamsal bölüm sayfası.
- **Signature Elements:** mercan sol kenar çizgisi, kâğıt renkli bölüm kartı, küçük daktilo etiketleri.
- **Interaction Philosophy:** her ekranda birincil eylem belirgin; modal formlar kısa; kaydetme açık ve güven verici.
- **Animation:** kartlar hafifçe yukarıdan yerleşir; basma geri bildirimi opacity/scale ile kısa tutulur; yazma akışı için gösterişli animasyon yok.
- **Typography:** ekran başlıklarında serif, yardımcı metinlerde sistem sans; etiketlerde monospaced karakter hissi.
- **Brand Essence:** hikâyelerini dağılmadan büyütmek isteyen yazarlar için çevrimdışı bir yazı masası. Sakin, düzenli, kendine ait.
- **Brand Voice:** net, teşvik edici, gösterişsiz. Örnek: “Sahneyi kaldığın yerden aç.” / “Kancayı bırak, sonraki bölümü yakala.”
- **Wordmark & Logo:** iki üst üste binen sayfa köşesinin arasından çıkan kısa bir kalem çizgisi; küçük ölçekte “TW” monogramına dönüşür.
- **Signature Brand Color:** mercan-kırmızı `#FF775F`.

## Modüler yapı
- `lib/writer/model.ts`: Story, Chapter, AppState, etiket ve istatistik tipleri.
- `lib/writer/storage.ts`: AsyncStorage üzerinde JSON iç temsil; bu format kullanıcıya dışa aktarılmaz.
- `lib/writer/search.ts`: arama indeksleme ve eşleşme sonuçları.
- `lib/writer/format.ts`: ileride TXT/DOCX/ZIP dışa aktarımının tek arayüzü.
- `lib/writer/writer-context.tsx`: ekranlar için tek kalıcı state arayüzü.
- `app/(tabs)/index.tsx`: hikâye kütüphanesi ve günlük yazma özeti.
- `app/(tabs)/search.tsx`: tüm hikâyelerde arama.
- `app/story/[storyId].tsx`: hikâye ve bölüm rafı.
- `app/chapter/[chapterId].tsx`: bölüm editörü.

## Veri ve çalışma zamanı
- Uygulama ilk açılışta örnek bir hikâye ile başlar; sonraki açılışlarda `tentiwriter.state.v1` anahtarından yükler.
- Yazma verisi cihazda tutulur. Harici API veya ağ bağımlılığı yoktur.
- Provider her anlamlı değişikliği AsyncStorage'a yazar ve ekranlar aynı state üzerinden güncellenir.
- Mobil dev runtime sabit Expo/Metro `8081`, API `3000` ile starter sözleşmesine uyar; ilk sürüm temel yazma için API kullanmaz.
