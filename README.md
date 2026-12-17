# TentiWriter

Çevrimdışı, çoklu hikâye ve bölüm odaklı Android yazarlık uygulaması.

## İlk sürüm

- Hikâye ve bölüm rafı
- Hikâye/bölüm/karakter etiketleri
- Tüm arşivde arama ve ilgili bölüme tek dokunuşla atlama
- Bölüm sonu Kanca / Not alanı
- Bölüm ve hikâye kelime sayacı
- Günlük hedef ve streak görünümü
- Android/iOS yerel günlük yazma hatırlatıcısı
- Tek bölüm TXT; hikâye TXT/DOCX; arşiv TXT+DOCX ZIP dışa aktarımı
- AsyncStorage ile cihazda kalıcı veri
- Harici yapay zekâ API'si yoktur

## Geliştirme

```bash
pnpm install
pnpm check
pnpm dev
```

## Android APK

`.github/workflows/android-apk.yml`, her `main` gönderiminde tip kontrolünü çalıştırır. APK üretimini etkinleştirmek için GitHub deposunda `EAS_BUILD_ENABLED=true` repository variable ve geçerli `EXPO_TOKEN` secret tanımlanmalıdır. Expo/EAS kimlik bilgileri olmadan güvenli kontrol işi yine çalışır, fakat release APK üretimi başlamaz. `eas.json` içindeki `preview` profili doğrudan APK üretir.

## Veri kuralı

Uygulama iç temsil için JSON kullanır; kullanıcıya dışa aktarım/backup formatı olarak JSON sunmaz. Kullanıcıya sunulan çıktılar temiz TXT, DOCX ve TXT/DOCX içeren ZIP'tir.
