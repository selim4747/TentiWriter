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

## Tamamlanan ikinci katman
Günlük kelime hedefi, net günlük kelime, streak göstergesi, Android/iOS yerel hatırlatması, temiz `.txt`, `.docx` ve `.txt` / `.docx` içeren toplu `.zip` dışa aktarımı ve kapatılabilir kural/şablon tabanlı Hafif Yerel Yardımcı uygulamada yer alır.

## Teslim hattı
GitHub Actions, secrets olmadan `pnpm check` doğrulamasını; `EAS_BUILD_ENABLED=true` ve `EXPO_TOKEN` ile `eas.json` preview profilinden APK üretimini destekler.

## Sabit kurallar
- JSON dışa aktarım veya yedek formatı olarak sunulmayacak.
- Dış API, OpenAI, Gemini, Anthropic veya benzeri servisler kullanılmayacak.
- Modüller net arayüzlerle ayrılacak; ortak modeller `lib/writer` altında tutulacak.
- TXT/DOCX çıktıları başlık, etiket, metin ve kanca/not alanlarını okunaklı biçimde içerecek.
