# Benotto ID

Benotto’nun QR kod ve NFC ile açılabilen dijital kartvizit platformu. Her kart, ayrı bir JSON dosyasından ortak HTML şablonuyla üretilir. Site ziyaretçinin tarayıcısında JavaScript veya harici kütüphane gerektirmez.

## Yerel ön izleme

Node.js 20 veya üzeri yeterlidir. Paket kurulumu gerekmez.

```sh
npm run dev
```

Tarayıcıda `http://127.0.0.1:4173/osman-tosun` adresini açın. Ana sayfa `/`, 404 ön izlemesi `/olmayan-profil` adresindedir. JSON, şablon veya CSS değişikliklerinden sonra ön izlemeyi yeniden başlatın.

## Osman Tosun profilini güncelleme

`profiles/osman-tosun.json` dosyasını düzenleyin. Yalnızca paylaşımı onaylanmış iş bilgilerini ekleyin. Profil sayfası, fotoğrafı ve VCF dosyası, site yayımlandığında ziyaretçiler tarafından indirilebilir.

| Alan | Kullanım |
| --- | --- |
| `givenName`, `familyName` | Zorunlu ad ve soyad. |
| `title`, `company`, `description` | Unvan, şirket ve kısa profesyonel açıklama. |
| `photo` | Fotoğrafı `assets/photos/` altına yerleştirin ve örneğin `/assets/photos/osman-tosun.webp` yolunu girin. Kare WebP, AVIF, JPEG veya PNG kullanabilirsiniz. |
| `phone`, `whatsapp` | Ülke koduyla başlayan uluslararası numara. Artı işareti ve rakam kullanın. WhatsApp için aynı numara kullanılacaksa her iki alanı da doldurun. |
| `email` | İş e-posta adresi. |
| `links.website`, `links.linkedin`, `links.instagram` | İlgili HTTPS bağlantıları. |
| `links.affiliates` | İsteğe bağlı şirket ve markalar için `{"name":"Şirket adı","url":"https://example.com/"}` nesnelerinden oluşan dizi. |

Bilgisi hazır olmayan alanlara `null` yazın. İletişim seçenekleri veri girildiğinde etkinleşir. Fotoğraf alanı boşken baş harfler görünür. **Rehbere kaydet** her profil için vCard 3.0 dosyası indirir. Dosya yalnızca profilde mevcut olan ad, soyad, şirket, unvan, telefon, e-posta ve kalıcı profil adresini içerir.

## Yeni bir profil ekleme

1. `profiles/osman-tosun.json` dosyasını örneğin `profiles/kisi-2.json` olarak kopyalayın.
2. Ad, soyad ve paylaşılacak alanları değiştirin. Hazır olmayan alanları boş bırakın.
3. `npm run dev` ile ön izlemeyi başlatın ve `http://127.0.0.1:4173/kisi-2` adresini açın. Yeni profil için ortak tasarım dosyalarında değişiklik gerekmez.

JSON dosyasının adı kalıcı adresi belirler. Yalnızca küçük Latin harfleri, rakamlar ve aralarında kısa çizgi kullanın. `assets` ve `404` adresleri ayrılmıştır. QR kod ve NFC etiketi için GitHub Pages dağıtımı doğrulandıktan sonra tam HTTPS profil adresini kullanın. Bilgileri güncellerken dosya adını koruyun. Ana sayfadaki bağlantıyı değiştirmek için `site.json` içindeki `featuredProfile` alanını düzenleyin.

## Dosya yapısı ve barındırma

| Konum | İçerik |
| --- | --- |
| `profiles/` | Kişi başına bir JSON dosyası. |
| `site.json` | Yayın adresi (`url`) ve ana sayfadan açılan profil. |
| `assets/` | Ortak CSS, orijinal SVG logo, yerel yazı tipi ve eklendikçe profil fotoğrafları. |
| `scripts/profiles.mjs` | Profil ve site verisinin okunması ve doğrulanması. |
| `scripts/render.mjs` | Profil, ana sayfa ve 404 için ortak HTML şablonları. |
| `scripts/vcard.mjs` | UTF-8 vCard 3.0 üretimi. |
| `scripts/build.mjs`, `scripts/preview.mjs` | Statik çıktı üretimi ve yerel HTTP ön izleme. |

GitHub’da **Settings → Pages → Build and deployment → Source** altında **GitHub Actions** seçin. Özel organizasyon depolarında Pages için desteklenen bir GitHub planı gerekir. `main` dalına her gönderimde iş akışı Node.js ile `npm run build` çalıştırır ve yalnızca `dist/` dizinini yayımlar. İlk dağıtım veya yeniden deneme için **Actions → GitHub Pages → Run workflow** üzerinden `main` dalını seçebilirsiniz.

İş akışı GitHub Pages’in verdiği yayın adresini derlemeye aktarır. Yerel `npm run build`, bunun için `site.json` içindeki `url` değerini kullanır. Örneğin `https://benotto-tr.github.io/benotto-id` ayarıyla profil adresi `/benotto-id/osman-tosun/` olur. `npm run dev` ile yerel ön izleme `/osman-tosun` adresinden açılır.

Bir yönetim paneli veya veritabanı eklendiğinde veri kaynağı `scripts/profiles.mjs` katmanında değiştirilebilir. Ortak şablon, vCard ve kalıcı URL yapısı aynı veri modeliyle çalışır.

Instrument Serif yazı tipi SIL Open Font License 1.1 ile kullanılır. Lisans metni `assets/fonts/OFL-Instrument-Serif.txt` dosyasındadır.
