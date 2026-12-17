# TentiWriter Gereksinimleri

## Ürün amacı
TentiWriter, Android'de çevrimdışı çalışan, çoklu hikâye ve bölüm bölüm yazım odaklı bir yazarlık uygulamasıdır. Kullanıcının metni cihazında kalır; harici yapay zekâ API'si kullanılmaz.

## İlk teslim kapsamı
- Birden fazla hikâye oluşturma, hikâyeye etiket ekleme ve hikâye altında sıralı bölümler yönetme.
- Bölüm başlığı, metni, bölüm etiketleri, karakter etiketleri ve bölüm sonu Kanca / Not alanı.
- Hikâye ve bölüm etiketleri ile karakter etiketlerinin metin içinde aranabilmesi.
- Tüm hikâyeler ve bölümlerde başlık, metin, etiket ve kanca/not araması.
- Seçili bölüm ve hikâye toplamı için anlık kelime sayısı.
- Çevrimdışı kalıcı saklama; ağ çağrısı olmadan temel yazma akışı.

## Sonraki teslim sırası
1. Günlük kelime hedefi, net günlük kelime ve streak göstergesi.
2. Android izinleriyle yerel hatırlatmalar.
3. Temiz `.txt`, `.docx` ve `.txt` / `.docx` içeren toplu `.zip` dışa aktarım.
4. Kapatılabilir, kural ve şablon tabanlı Hafif Yerel Yardımcı.
5. GitHub Actions ile APK derleme hattının secrets olmadan doğrulanabilir, secrets ile yayınlanabilir hale getirilmesi.

## Sabit kurallar
- JSON dışa aktarım veya yedek formatı olarak sunulmayacak.
- Dış API, OpenAI, Gemini, Anthropic veya benzeri servisler kullanılmayacak.
- Modüller net arayüzlerle ayrılacak; ortak modeller `lib/writer` altında tutulacak.
- TXT/DOCX çıktıları başlık, etiket, metin ve kanca/not alanlarını okunaklı biçimde içerecek.
