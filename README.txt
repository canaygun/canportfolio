ÇALIŞTIRMA
  Klasörde terminal aç:  python3 -m http.server 8000   →  tarayıcıda http://localhost:8000
  (index.html'e çift tıklayarak da açılır ama case study paneli yalnızca bir sunucu üzerinden
   sağdan kayarak açılır; dosya olarak açılırsa normal sayfa geçişine döner.)

NEREDEN DEĞİŞİR
  config.js  → kare dosyaları, scroll↔kare eşleşmeleri (map), intro uzunluğu (introVH),
               4 proje (başlık, etiket, metin, görsel yolu, layout, href), galeri görselleri
  index.html → footer metni ve sosyal linkler (en altta <footer>)
  work-1..4.html → case study içerikleri (Problem / Solution blokları çoğaltılabilir)
  style.css  → renk, tipografi, boşluklar, geçiş süreleri

NOT: Mobil/dikey tablet kadrajı (altta yerleşik → tam ekran) config.js içindeki fit, insetMaxHeight ve portraitCover ile ayarlanır.
     Dikey galeri yelpazesi: gallery.portrait.cards  [x, y, dönüş°].

DİL (EN/TR)
  Varsayılan dil: config.js → lang ('auto' | 'en' | 'tr'). Sağ üstteki buton seçimi hatırlar.
  Proje metinlerinin Türkçesi: config.js → her projenin 'tr' bloğu.  Sabit metinler: index.html ve work-*.html içinde
  <span lang="en">…</span><span lang="tr">…</span> çiftleri olarak durur; birini değiştirirsen diğerini de değiştir.


=== GÜNCELLEME (son sürüm) ===
- frames/ tek klasör: f_000 … f_093.webp (mobil ve masaüstü aynı kareleri kullanır). Kare sayısı değişirse config.js > frames.count.
- Logofolyo: frames/logofolio/l_000…l_120.webp (videodan çıkarıldı). Ayarlar: config.js > logofolio { count, vh (scroll uzunluğu), map, href }.
  !! logofolio.href VE index.html içindeki  .lf-cta a  href'i şimdilik https://be.net/canworks (geçici). Behance logofolyo proje linkini ikisine de yaz.
- Mobil intro: config.js > insetZoom (fotoğraf yakınlığı), insetMaxHeight, portraitCover.
- Footer: ilk buton hello@canaygun.com (mailto).
- Case study sayfaları (work-1…4.html): img/work/<proje>/ altındaki görsellerden üretildi; EN/TR çift dilli. Metni değiştirmek için ilgili work-N.html içindeki <span lang="en"> / <span lang="tr"> çiftlerini düzenle.
- Melluva filmi: media/melluva-film.mp4 (+ melluva-poster.webp).
- Tok durumu "Devam ediyor / Ongoing"; yıl/süre bilgisi eklenmedi.
