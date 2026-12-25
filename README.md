# Log Falı

Hatayı yapıştır, fincanı kapat, kaderine bak: **https://fal.wynfirdolf.com/**

Log Falı, yapıştırdığın hata mesajına kahve falı bakar. Üstte komik bir yorum, altında işine yarayacak gerçek bir ipucu verir.

![Log Falı sonuç ekranı: telveli kahve fincanı, hatanın falı ve altında gerçek ipucu](ekran-goruntusu.png)

## Örnek

Şunu yapıştır:

```
Error: getaddrinfo ENOTFOUND api.example.com
```

Başlık "Fincanında DNS sorunu var" olur. DNS ailesinin üç falından biri çıkar, örneğin:

> Harfler dizilmiş, ardında adres yok. Yine DNS çıktı evladım, bu fincanda hep o çıkar.

Altındaki "Falı bırak, gerçeği söyle" bölümünde de şu yazar:

> Alan adı bir IP adresine çevrilememiş. Önce adın yazımını kontrol et, sonra nslookup ile sorgula; çözülmüyorsa DNS ayarına, VPN'e ve internet bağlantısına bak.

Aynı metin hep aynı falı verir. Kaderle pazarlık olmaz.

## Nasıl açılır?

1. Repoyu bilgisayarına indir.
2. `index.html` dosyasına çift tıkla.

Kurulum ve internet gerekmez. Elinde hata yoksa (ne güzel) "Örnek log koy" düğmesine bas.

Şimdiye kadar yalnızca Chrome'da denendi. Safari, Firefox ve gerçek telefonda denenmedi.

## Tanıdığı hatalar

- Zaman aşımı
- Bağlantı reddi
- DNS / ad çözümleme
- Yetki reddi
- Bulunamadı (dosya ya da sayfa)
- Sunucu hatası
- Bellek yetersizliği
- Disk dolu
- Null / undefined
- Sertifika

Bunların yaygın İngilizce ve Türkçe yazımlarını arar. Hatayı tanımazsa yine fal bakar ama teşhis uydurmaz, "tanıyamadım" der.

## Gizlilik

Log sayfadan çıkmaz: kaydedilmez, bir yere gönderilmez. "Falı kopyala" düğmesi de yalnızca falı ve ipucunu kopyalar, logunu değil.

## Sınırlar

- Yapay zekâ yok, hazır kurallar var. Yanılabilir; ipucunu kesin teşhis değil, başlangıç noktası say.
- Birden çok hata varsa en üstteki satırı seçer. Üstteki önemsiz bir 404, alttaki asıl hatayı gölgeleyebilir.
- 2 milyon karakterden uzun logların yalnızca ilk ve son 1 milyon karakterini tarar. Ortadaki hata kaçabilir.

## Testler

Node.js yalnızca testler için gerekir. Proje klasöründe:

```
node --test
```

## Yapan

[github.com/wynfirdolf](https://github.com/wynfirdolf)

## Lisans

[MIT](LICENSE)
