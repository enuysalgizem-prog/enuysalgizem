# Eser Arşivi — Kurulum Kılavuzu

## Adım 1: Supabase Kurulumu

1. supabase.com'a gidin → "Start your project" → Google ile giriş yapın
2. "New project" → İsim: `eser-arsivi` → Şifre belirleyin → Create
3. Proje açıldıktan sonra sol menüden **SQL Editor** → "New query"
4. `supabase_kurulum.sql` dosyasının tüm içeriğini yapıştırın → **Run**
5. Sol menüden **Storage** → "New bucket" → İsim: `fotograflar` → **Public**: ON → Create
6. Sol menüden **Authentication** → **Users** → "Invite user" ile kendinizi ve abinizi ekleyin

### API Anahtarlarını Alın
Sol menü → **Settings** → **API**:
- **Project URL** → kopyalayın
- **anon public** anahtarı → kopyalayın

---

## Adım 2: GitHub'a Yükleme

1. github.com'da ücretsiz hesap açın
2. "New repository" → İsim: `eser-arsivi` → Private → Create
3. Bilgisayarınıza [GitHub Desktop](https://desktop.github.com) indirin
4. Bu proje klasörünü GitHub Desktop ile repository'ye ekleyin → Publish

---

## Adım 3: Vercel'e Deploy

1. vercel.com'a gidin → GitHub hesabınızla giriş yapın
2. "Add New Project" → GitHub repo'nuzu seçin → Import
3. **Environment Variables** bölümüne şunları ekleyin:
   - `REACT_APP_SUPABASE_URL` → Supabase'den kopyaladığınız URL
   - `REACT_APP_SUPABASE_ANON_KEY` → Supabase'den kopyaladığınız anahtar
4. **Deploy** butonuna basın — 2 dakika içinde hazır!

Vercel size şuna benzer bir URL verir: `eser-arsivi.vercel.app`

---

## Adım 4: İlk Kullanım

1. Uygulamayı açın → Supabase Authentication'da oluşturduğunuz e-posta ve şifrenizle girin
2. Abinizi eklemek için Supabase → Authentication → Users → Invite user

---

## Yedekleme

Supabase otomatik olarak günlük yedek alır (Pro planda 7 gün, free planda 1 gün).
Ek yedek için: Supabase → Database → Backups

## Fiyatlandırma

- **Vercel**: Ücretsiz (sonsuza kadar yeterli)
- **Supabase Free**: 500MB veritabanı, 1GB dosya — başlangıç için yeterli
- **Supabase Pro** (gerektiğinde): Ayda $25 → 100GB dosya, 7 günlük yedek, daha iyi performans

3000 eser × ~1.5MB = ~4.5GB → Pro planına geçmeniz gerekecek.
