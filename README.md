# Pide Kalite Kontrol Sistemi

Bu uygulama, pide fotoğraflarını analiz ederek kalite standartlarına uygunluğunu kontrol eden bir AI destekli sistemdir.

## Özellikler

- 📸 Pide fotoğrafı yükleme
- 🤖 OpenAI Vision API ile otomatik pide türü tespiti
- ✅ Kalite standartlarına göre analiz
- 📊 Detaylı sonuç raporu
- 🎨 Modern ve kullanıcı dostu arayüz

## Desteklenen Pide Türleri

- Kıymalı Pide
- Kuşbaşılı Pide
- Tavuklu Pide
- Patatesli Pide
- Peynirli Pide
- Sosisli Pide
- Tahinli Pide
- Lahmacun

## Kurulum

1. **Projeyi klonlayın:**
   ```bash
   git clone <repository-url>
   cd pide-quality-checker
   ```

2. **Bağımlılıkları yükleyin:**
   ```bash
   npm install
   ```

3. **Ortam değişkenlerini ayarlayın:**
   
   `.env.local` dosyası oluşturun ve OpenAI API anahtarınızı ekleyin:
   ```
   OPENAI_API_KEY=your_openai_api_key_here
   ```

4. **Uygulamayı başlatın:**
   ```bash
   npm run dev
   ```

5. **Tarayıcınızda açın:**
   
   [http://localhost:3000](http://localhost:3000) adresine gidin.

## Kullanım

1. Ana sayfada "Pide Fotoğrafı Seçin" butonuna tıklayın
2. Analiz etmek istediğiniz pide fotoğrafını seçin
3. "Kalite Kontrolü Yap" butonuna tıklayın
4. AI analiz sonuçlarını bekleyin
5. Detaylı raporu inceleyin

## Teknolojiler

- **Frontend:** Next.js 14, React, TypeScript, Tailwind CSS
- **Backend:** Next.js API Routes
- **AI:** OpenAI GPT-4 Vision API
- **Styling:** Tailwind CSS

## API Endpoints

### POST /api/analyze

Pide fotoğrafını analiz eder.

**Request:**
- `image`: Multipart form data ile gönderilen pide fotoğrafı

**Response:**
```json
{
  "pideType": "Kıymalı Pide",
  "isQualityOk": true,
  "issues": ["Tespit edilen sorunlar listesi"],
  "confidence": 95,
  "explanation": "Detaylı açıklama"
}
```

## Kalite Standartları

Her pide türü için aşağıdaki kalite kriterleri kontrol edilir:

### Genel Kriterler
- Eksik döşeme
- Eşit döşenmeme (Homojen Dağılım)
- Pide kenar açılması
- Kabarma problemi
- Dilim sayısı
- Boyut problemi
- Pide kenar yanması

### Türe Özel Kriterler
- **Kuşbaşılı Pide:** Domates diriliği, Et oranı miktarı
- **Patatesli Pide:** Patates harcı yanması, Çarliston-soğan yanması
- **Peynirli Pide:** Peynir yanması, Peynir erime problemi
- **Sosisli Pide:** Sosis yoğunluğu, Zeytin yoğunluğu
- **Tahinli Pide:** Harcın yanması

## Geliştirme

```bash
# Geliştirme sunucusunu başlat
npm run dev

# Üretim build'i oluştur
npm run build

# Üretim sunucusunu başlat
npm start

# Linting
npm run lint
```

## Lisans

Bu proje MIT lisansı altında lisanslanmıştır.

## Katkıda Bulunma

1. Fork edin
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'Add some amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request oluşturun

## Destek

Herhangi bir sorun yaşarsanız, lütfen GitHub Issues bölümünde bir konu açın. 