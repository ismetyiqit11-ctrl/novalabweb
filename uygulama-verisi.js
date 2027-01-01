// Uygulama sayfalarının içeriği. Panelde kaydedilen değerler (site_settings.data.apps) bunların üzerine yazılır.
window.NOVA_APPS = [
  {
    id: "novacad", indir: { dosya: "indir/NovaCAD.apk", surum: "6.4", android: "10" }, ad: "NovaCAD", ikon: "assets/site/novacad.svg",
    baslik: "Parçanı telefonda çiz, yazıcıda bas",
    yazi: "3D yazıcı için parça tasarlama uygulaması. Bilgisayar başına geçmeden çizer, 3D görür ve STL alırsın.",
    gorseller: [{ src: "assets/site/novacad-cizim.webp", alt: "60 mm ölçülü köşebent parçası", genis: true }],
    reklamlar: [{ src: "assets/site/reklam-novacad.mp4", kapak: "assets/site/reklam-novacad.webp" }, { src: "assets/site/tanitim-novacad.mp4", kapak: "assets/site/tanitim-novacad.webp" }],
    videolar: [
      { ad: "Kalemlik yapımı", src: "assets/site/novacad-kullanim-1.mp4", kapak: "assets/site/novacad-kullanim-1.webp" },
      { ad: "Delik ve vida yuvası", src: "assets/site/novacad-kullanim-2.mp4", kapak: "assets/site/novacad-kullanim-2.webp" },
      { ad: "Kendi çizimin", src: "assets/site/novacad-kullanim-3.mp4", kapak: "assets/site/novacad-kullanim-3.webp" },
      { ad: "Yazı ve logo", src: "assets/site/novacad-kullanim-4.mp4", kapak: "assets/site/novacad-kullanim-4.webp" },
      { ad: "Ölçü alma", src: "assets/site/novacad-kullanim-5.mp4", kapak: "assets/site/novacad-kullanim-5.webp" },
      { ad: "Kamerayla tarama", src: "assets/site/novacad-kullanim-6.mp4", kapak: "assets/site/novacad-kullanim-6.webp" }
    ],
    adimlar: [["Şekli seç", "Hazır bir şekil ekle ya da kendin çiz."], ["Ölçüsünü yaz", "En, boy ve yüksekliği milimetre olarak gir."], ["Şekil ver", "Köşeleri yuvarla, içini boşalt, delik aç."], ["STL al", "Kaydet, dilimleyicide aç ve bas."]],
    ozellikler: [["Hazır şekil ve çizim", "Çizgi, daire, yay ve eğriyle kendi parçanı çizersin."], ["Delik ve vida yuvası", "M3'ten M16'ya hazır ölçüler, havşa başı dahil."], ["Yazı ve logo", "Kabartma ya da oyma olarak yüzeye yerleşir."], ["Ölçü alma", "Mesafe, çap ve açıyı modelin üstünde görürsün."], ["Kamerayla tarama", "Düz ya da hacimli parçayı telefonunla modele çevirirsin."], ["SVG ve STL", "Hazır dosyanı eklersin, parçanı STL olarak alırsın."]],
    lisans: "Çizim, tarama ve ölçme ücretsizdir. STL almak ve projeyi dosyaya kaydetmek için anahtar gerekir. Bir anahtar bir telefonda çalışır.",
    aylik: "249", yillik: "999"
  },
  {
    id: "novasvg", indir: { dosya: "indir/NovaSVG.apk", surum: "1.2", android: "7" }, ad: "NovaSVG", ikon: "assets/site/novasvg.svg",
    baslik: "Logonun resmi yeter, çizime çevirir",
    yazi: "Elindeki logo resmini temiz bir SVG çizimine dönüştürür. 3D tasarımına ekler, istediğin ölçüde basarsın.",
    gorseller: [{ src: "assets/site/novasvg-cizim.webp", alt: "Bulanık resimden net SVG çizimine dönüşüm", genis: true }],
    reklamlar: [{ src: "assets/site/tanitim-novasvg.mp4", kapak: "assets/site/tanitim-novasvg.webp" }],
    videolar: [
      { ad: "Logoyu çevirme", src: "assets/site/novasvg-kullanim-1.mp4", kapak: "assets/site/novasvg-kullanim-1.webp" },
      { ad: "Kâğıttaki logo", src: "assets/site/novasvg-kullanim-2.mp4", kapak: "assets/site/novasvg-kullanim-2.webp" },
      { ad: "Renkli logo ve ölçü", src: "assets/site/novasvg-kullanim-3.mp4", kapak: "assets/site/novasvg-kullanim-3.webp" }
    ],
    adimlar: [["Resmi seç", "Galerinden logonun resmini aç."], ["Kırp", "Yalnızca logoyu çerçeveye al."], ["Ölçüyü yaz", "Genişliği milimetre olarak gir."], ["SVG kaydet", "Dosyanı sakla ya da paylaş."]],
    ozellikler: [["Tek renk çevirme", "Kabartma ve anahtarlık için sade çizim."], ["Renkli çevirme", "Her renk ayrı katman olur, istemediğini çıkarırsın."], ["Gerçek ölçü", "Logonun genişliğini mm olarak verirsin."], ["Kâğıttan logo", "Fotoğrafını çek, kırp, çizime çevir."], ["İnce ayar", "Yumuşatma ve leke temizleme senin elinde."], ["Resmin sende kalır", "Çevirme telefonunda yapılır."]],
    lisans: "Resmi açıp sonucu görmek ücretsizdir. SVG kaydetmek ve paylaşmak için anahtar gerekir. Bir anahtar bir telefonda çalışır.",
    aylik: "99", yillik: "399"
  },
  {
    id: "nova-hesaplayici", indir: { dosya: "indir/NovaHesaplayici.apk", surum: "1.5", android: "7" }, ad: "Nova Hesaplayıcı", ikon: "assets/site/hesaplayici.svg",
    baslik: "Bu baskıyı kaça satmalısın?",
    yazi: "Filamentten işçiliğe bütün giderleri hesaplar, kârını ekler ve satış fiyatını söyler.",
    gorseller: [{ src: "assets/site/hesaplayici-1.webp", alt: "Bir adedin maliyetini kalem kalem gösteren ekran" }, { src: "assets/site/hesaplayici-2.webp", alt: "Kâr oranı ve fiyat ekranı" }],
    reklamlar: [{ src: "assets/site/reklam-hesaplayici.mp4", kapak: "assets/site/reklam-hesaplayici.webp" }],
    videolar: [
      { ad: "Maliyet ve fiyat", src: "assets/site/hesaplayici-kullanim-1.mp4", kapak: "assets/site/hesaplayici-kullanim-1.webp" },
      { ad: "Teklif hazırlama", src: "assets/site/hesaplayici-kullanim-2.mp4", kapak: "assets/site/hesaplayici-kullanim-2.webp" },
      { ad: "İş, stok ve kazanç", src: "assets/site/hesaplayici-kullanim-3.mp4", kapak: "assets/site/hesaplayici-kullanim-3.webp" }
    ],
    adimlar: [["Gramı ve süreyi gir", "İkisini de dilimleyici programından al."], ["Maliyeti gör", "Her kalem ayrı bir katman olarak görünür."], ["Kârını seç", "Hazır oranlardan seç ya da kendin yaz."], ["Teklifi gönder", "Logolu teklifi müşterine ilet."]],
    ozellikler: [["Gerçek maliyet", "Filament, elektrik, yıpranma, fire, işçilik ve paket."], ["Kâr ve indirim", "Oranı değiştir, fiyat anında güncellenir."], ["Logolu teklif", "Görsel olarak hazırlanır, WhatsApp'tan gider."], ["İş takibi", "Tekliften teslimata kadar her işin durumu."], ["Filament stoğu", "Elinde kaç gram kaldığını görürsün."], ["Özet", "İşlerinin toplamı tek ekranda."]],
    lisans: "Hesaplama ücretsizdir. Kaydetmek ve teklif paylaşmak için anahtar gerekir. Bir anahtar bir telefonda çalışır.",
    aylik: "129", yillik: "499"
  },
  {
    id: "mypos", indir: { dosya: "https://raw.githubusercontent.com/ismetyiqit11-ctrl/mypos-guncelleme/main/MyPOS.apk", surum: "4.2", android: "7", bilgi: "https://raw.githubusercontent.com/ismetyiqit11-ctrl/mypos-guncelleme/main/version.json",
      son: "MyPOS hesabını aç, 5 müşteriye kadar ücretsiz kullan. Anahtarını alınca Ayarlar bölümündeki Lisans'a yapıştır." }, ad: "MyPOS", ikon: "assets/site/mypos.png", mor: true,
    baslik: "Veresiye defterin artık cebinde",
    yazi: "Müşteri borçlarını, tahsilatı, ürünleri ve stoğu telefondan ve bilgisayardan takip edersin.",
    gorseller: [{ src: "assets/site/mypos-1.webp", alt: "Örnek müşteri listesi ve borçları" }, { src: "assets/site/mypos-2.webp", alt: "Bir müşterinin borcu ve hareketleri" }],
    reklamlar: [{ src: "assets/site/reklam-mypos.mp4", kapak: "assets/site/reklam-mypos.webp" }],
    videolar: [
      { ad: "Başlangıç ve müşteri ekleme", src: "assets/site/mypos-kullanim-1.mp4", kapak: "assets/site/mypos-kullanim-1.webp" },
      { ad: "Satış, borç ve ödeme", src: "assets/site/mypos-kullanim-2.mp4", kapak: "assets/site/mypos-kullanim-2.webp" },
      { ad: "Fiş, rapor ve yedek", src: "assets/site/mypos-kullanim-3.mp4", kapak: "assets/site/mypos-kullanim-3.webp" }
    ],
    adimlar: [["Müşterini ekle", "Adını ve telefonunu yaz."], ["Satış gir", "Ürünleri seç, tutar borca eklensin."], ["Ödeme al", "Kalan borç hemen güncellenir."], ["Fişi paylaş", "Fişi PDF olarak ya da bakiyeyi WhatsApp'tan gönder."]],
    ozellikler: [["Borç takibi", "Kim ne kadar borçlu, tek listede."], ["Ürün ve stok", "Fiyat, kategori ve kalan adet."], ["A4 rapor", "Seçtiğin tarih aralığının bütün hareketleri."], ["Borç hatırlatma", "Geciken müşterileri sana bildirir."], ["Bilgisayardan kullanım", "Aynı hesapla web sürümünü açarsın."], ["Excel yedeği", "Verilerini indirir, geri yüklersin."]],
    lisans: "5 müşteriye kadar ücretsizdir. Daha fazlası için anahtar gerekir. Anahtar MyPOS hesabına bağlanır, telefonda da bilgisayarda da çalışır.",
    aylik: "249", yillik: "999"
  }
];

// Üç Nova uygulamasını birlikte satan paket. Panelden değişir (site_settings.data.paket).
window.NOVA_PAKET = { ad: "Nova Paket", yillik: "1.499", yazi: "NovaCAD, NovaSVG ve Nova Hesaplayıcı bir arada.", uygulamalar: ["novacad", "novasvg", "nova-hesaplayici"] };

// Panelde kaydedilenleri hazır içerikle birleştirir; panelden eklenen yeni uygulamalar sona gelir.
window.novaUygulamalar = (data, gizliler) => {
  const k = data?.apps || {}, var_ = new Set(window.NOVA_APPS.map(a => a.id));
  return [...window.NOVA_APPS.map(a => ({ ...a, ...k[a.id] })), ...Object.values(k).filter(a => a.id && a.ad && !var_.has(a.id)).map(a => ({ ...a, yeni: true }))].filter(a => gizliler || !a.gizli);
};
