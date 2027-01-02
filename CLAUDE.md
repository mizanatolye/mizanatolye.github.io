# Mizan Atölye sitesi
Türkçe, telefon öncelikli mutfak defteri: tarif maliyeti, market fiyat geçmişi, alışveriş, sipariş, kasa, not, deneme.
- Kök klasör GitHub Pages ile yayınlanır (main dalına gönderince site güncellenir). `index.html` arayüz ve hesaplar, elle düzenlenir (paketlenmez).
- `src/baglanti.mjs` Firebase girişi ve veritabanı. Değişince: `npm i && npm run build`.
- `firestore.rules` Firebase konsolunda yayınlanır, GitHub'a gönderince kendiliğinden güncellenmez.  Buradaki YONETICI_EPOSTA yerine konsolda gerçek adres yazılıdır.
- Roller: ekip her şeyi değiştirir; misafir görür, not, puan ve logo oyu bırakır.
- Silme önce çöp kutusuna (`del` alanı). Fiyat geçmişi alışveriş satırlarından ve `prices` kayıtlarından türetilir.
- Eksik fiyat veya ölçü sessizce sıfır sayılmaz, "Maliyet eksik" diye gösterilir. Tahmini ölçüler `est` listesindedir.
- Alışveriş satırında `cat` türdür: `Gıda`, `Ambalaj ve malzeme` (ekranda Ambalaj), `Diğer`. Gıda grubu malzemenin `cat` alanından veya ürün adından bulunur (`ingG`, `guess`), malzemesiz satırda elle seçilen grup `grp` alanındadır. Fiyatlar, Alışveriş’in sekmesidir.
- Finans: Harcamalar `pay` alanından türetilir, iki ortak (`ORTAK`) eşit paylaşır. `settle` kayıtlarında `tur:'odeme'` (from, amount) ortaklar arası ödeme, `tur:'sifir'` o gün dahil hesabın kapanmasıdır, türsüzler eski nottur. `settle/ayar` belgesi elektrik, yakıt gibi genel fiyatları tutar (kural değişikliği gerekmesin diye orada).
- Maliyet hesabı tarifin `mal` alanındadır. Siparişte ürün `rec` ile tarife bağlanır, birim fiyat maliyetin kendisidir, kâr (`kar`) yalnızca elle yazılır.
- Fiş okuma Firebase AI Logic (Gemini, ücretsiz) ile yapılır: `src/baglanti.mjs` içinde `FIS_SITE` reCAPTCHA site anahtarıdır (gizli değil), boşsa düğmeler görünmez. Grup adları iki dosyada aynı olmalı. Okunan fiş yalnızca formu doldurur, kaydı ekip onaylar.
- Logo geçici. Kararı ekip birlikte verecek. Renkler: pancar #7d1140, balkabağı #f8b62d.
- Bu depo herkese açıktır: müşteri adı, sipariş, fiyat, e-posta, şifre veya yedek dosyası EKLEME.
- Değişiklikten sonra 375 px genişlikte ve koyu temada kontrol et. Alan adlarını ve kayıt biçimini bozma.
