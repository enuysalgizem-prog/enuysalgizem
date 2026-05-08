-- ══════════════════════════════════════════════════════════════
-- ESER ARŞİVİ — Supabase Kurulum SQL
-- Bu dosyayı Supabase Dashboard > SQL Editor'da çalıştırın
-- ══════════════════════════════════════════════════════════════

-- 1. Eserler tablosu
CREATE TABLE IF NOT EXISTS eserler (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ad          TEXT NOT NULL,
  sanatci     TEXT,
  yil         INTEGER,
  teknik      TEXT,
  boyut       TEXT,
  durum       TEXT DEFAULT 'Depoda',
  panel       TEXT,
  slot        INTEGER,
  notlar      TEXT,
  foto_url    TEXT,
  olusturma   TIMESTAMPTZ DEFAULT NOW(),
  guncelleme  TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Güncelleme tarihi otomatik güncellensin
CREATE OR REPLACE FUNCTION guncelleme_zamanini_ayarla()
RETURNS TRIGGER AS $$
BEGIN NEW.guncelleme = NOW(); RETURN NEW; END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER eserler_guncelleme_trigger
  BEFORE UPDATE ON eserler
  FOR EACH ROW EXECUTE FUNCTION guncelleme_zamanini_ayarla();

-- 3. Audit log tablosu (kim ne zaman ne yaptı)
CREATE TABLE IF NOT EXISTS audit_log (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  islem             TEXT NOT NULL,  -- 'ekle', 'guncelle', 'sil'
  eser_id           TEXT,
  eser_adi          TEXT,
  kullanici_email   TEXT,
  tarih             TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Row Level Security — sadece giriş yapmış kullanıcılar erişebilir
ALTER TABLE eserler    ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_log  ENABLE ROW LEVEL SECURITY;

-- Eserler: giriş yapmış herkes okuyabilir ve yazabilir
CREATE POLICY "giris_yapmis_okuyabilir"
  ON eserler FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "giris_yapmis_ekleyebilir"
  ON eserler FOR INSERT WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "giris_yapmis_guncelleyebilir"
  ON eserler FOR UPDATE USING (auth.role() = 'authenticated');

CREATE POLICY "giris_yapmis_silebilir"
  ON eserler FOR DELETE USING (auth.role() = 'authenticated');

-- Audit log: giriş yapmış herkes okuyabilir ve yazabilir
CREATE POLICY "log_okuma"
  ON audit_log FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "log_yazma"
  ON audit_log FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- 5. Fotoğraf storage bucket (Dashboard > Storage > New Bucket ile de yapılabilir)
-- Bucket adı: fotograflar
-- Public: true (resimlerin URL ile görüntülenebilmesi için)

-- ══════════════════════════════════════════════════════════════
-- KURULUM TAMAMLANDI
-- Sonraki adım: Authentication > Users bölümünden kullanıcı ekleyin
-- ══════════════════════════════════════════════════════════════
