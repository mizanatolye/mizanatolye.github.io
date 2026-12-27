# Mizan Atölye sitesi
Türkçe, telefon öncelikli mutfak defteri: tarif maliyeti, market fiyat geçmişi, alışveriş, sipariş, kasa, not, deneme.
- Kök klasör GitHub Pages ile yayınlanır (main dalına gönderince site güncellenir). `index.html` arayüz ve hesaplar, elle düzenlenir (paketlenmez).
- `src/baglanti.mjs` Firebase girişi ve veritabanı. Değişince: `npm i && npm run build`.
- `firestore.rules` Firebase konsolunda yayınlanır, GitHub'a gönderince kendiliğinden güncellenmez.  Buradaki YONETICI_EPOSTA yerine konsolda gerçek adres yazılıdır.
- Roller: ekip her şeyi değiştirir; misafir görür, not, puan ve logo oyu bırakır.
- Silme önce çöp kutusuna (`del` alanı). Fiyat geçmişi alışveriş satırlarından ve `prices` kayıtlarından türetilir.
- Eksik fiyat veya ölçü sessizce sıfır sayılmaz, "Maliyet eksik" diye gösterilir. Tahmini ölçüler `est` listesindedir.
- Logo geçici. Kararı ekip birlikte verecek. Renkler: pancar #7d1140, balkabağı #f8b62d.
- Bu depo herkese açıktır: müşteri adı, sipariş, fiyat, e-posta, şifre veya yedek dosyası EKLEME.
- Değişiklikten sonra 375 px genişlikte ve koyu temada kontrol et. Alan adlarını ve kayıt biçimini bozma.
