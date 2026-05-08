import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = process.env.REACT_APP_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.REACT_APP_SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ── Auth ──────────────────────────────────────────────────────────────────────
export async function girisYap(email, sifre) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: sifre });
  if (error) throw error;
  return data;
}

export async function cikisYap() {
  await supabase.auth.signOut();
}

export async function mevcutKullanici() {
  const { data: { session } } = await supabase.auth.getSession();
  return session?.user || null;
}

// ── Eserler ───────────────────────────────────────────────────────────────────
export async function eserleriGetir() {
  const { data, error } = await supabase
    .from('eserler')
    .select('*')
    .order('sanatci', { ascending: true });
  if (error) throw error;
  return data;
}

function veriTemizle(eser) {
  const yilSayi  = parseInt(eser.yil);
  const slotSayi = parseInt(eser.slot);
  const temiz = {
    ad:           eser.ad           || null,
    sanatci:      eser.sanatci      || null,
    yil:          isNaN(yilSayi)    ? null : yilSayi,
    teknik:       eser.teknik       || null,
    boyut:        eser.boyut        || null,
    zemin:        eser.zemin        || null,
    durum:        eser.durum        || "Depoda",
    panel:        eser.panel        || null,
    slot:         isNaN(slotSayi)   ? null : slotSayi,
    notlar:       eser.notlar       || null,
    foto_url:     eser.foto_url     || null,
    favori:       eser.favori       || false,
    satis_tarihi: eser.durum === "Satıldı" ? (eser.satis_tarihi || new Date().toISOString().split("T")[0]) : null,
  };
  return temiz;
}

export async function eserEkle(eser) {
  const temiz = veriTemizle(eser);
  const { data, error } = await supabase
    .from('eserler')
    .insert([temiz])
    .select()
    .single();
  if (error) throw error;
  await auditLogYaz('ekle', data.id, data.ad);
  return data;
}

export async function eserGuncelle(id, degisiklikler) {
  const temiz = veriTemizle(degisiklikler);
  const { data, error } = await supabase
    .from('eserler')
    .update(temiz)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  await auditLogYaz('guncelle', id, degisiklikler.ad || id);
  return data;
}

export async function eserSil(id, ad) {
  const { error } = await supabase.from('eserler').delete().eq('id', id);
  if (error) throw error;
  await auditLogYaz('sil', id, ad);
}

// ── Fotoğraf Yükleme ──────────────────────────────────────────────────────────
export async function fotografYukle(dosya, eserId, sanatci, eserAd) {
  const uzanti = dosya.name.split('.').pop().toLowerCase().replace('jpeg','jpg');

  // Türkçe karakterleri ve özel karakterleri temizle
  const temizle = (str) => (str || "")
    .toLocaleLowerCase("tr")
    .replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ş/g,"s")
    .replace(/ı/g,"i").replace(/ö/g,"o").replace(/ç/g,"c")
    .replace(/[^a-z0-9]+/g,"-")
    .replace(/^-+|-+$/g,"")
    .slice(0, 40);

  const sanatciTemiz = temizle(sanatci) || "sanatci";
  const eserTemiz   = temizle(eserAd)  || "eser";
  const dosyaAdi    = `${sanatciTemiz}_${eserTemiz}_${Date.now()}.${uzanti}`;

  const { error } = await supabase.storage
    .from('fotograflar')
    .upload(dosyaAdi, dosya, { upsert: true });
  if (error) throw error;
  const { data } = supabase.storage.from('fotograflar').getPublicUrl(dosyaAdi);
  return data.publicUrl;
}

// ── Audit Log (kim ne yaptı) ──────────────────────────────────────────────────
async function auditLogYaz(islem, eserId, eserAdi) {
  const { data: { session } } = await supabase.auth.getSession();
  const kullanici = session?.user?.email || 'bilinmiyor';
  await supabase.from('audit_log').insert([{
    islem,
    eser_id: eserId,
    eser_adi: eserAdi,
    kullanici_email: kullanici,
    tarih: new Date().toISOString(),
  }]);
}

export async function kullaniciRoluGetir(email) {
  const { data, error } = await supabase
    .from('kullanici_rolleri')
    .select('rol')
    .eq('email', email)
    .single();
  if (error) return 'viewer'; // hata varsa güvenli taraf
  return data?.rol || 'viewer';
}

export async function auditLogGetir() {
  const { data, error } = await supabase
    .from('audit_log')
    .select('*')
    .order('tarih', { ascending: false })
    .limit(100);
  if (error) throw error;
  return data;
}

// ── Sergiler ──────────────────────────────────────────────────────────────────
export async function sergileriGetir() {
  const { data, error } = await supabase
    .from('sergiler')
    .select('*')
    .order('baslangic', { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function sergiEkle(sergi) {
  const { data, error } = await supabase
    .from('sergiler')
    .insert([sergi])
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function sergiGuncelle(id, degisiklikler) {
  const { data, error } = await supabase
    .from('sergiler')
    .update(degisiklikler)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function sergiSil(id) {
  const { error } = await supabase.from('sergiler').delete().eq('id', id);
  if (error) throw error;
}

export async function sergiEserleriniGetir(sergiId) {
  const { data, error } = await supabase
    .from('sergi_eserler')
    .select('eser_id')
    .eq('sergi_id', sergiId);
  if (error) throw error;
  return (data || []).map(x => x.eser_id);
}

export async function sergiEserEkle(sergiId, eserId) {
  const { error } = await supabase
    .from('sergi_eserler')
    .insert([{ sergi_id: sergiId, eser_id: eserId }]);
  if (error && !error.message.includes('unique')) throw error;
}

export async function sergiEserKaldir(sergiId, eserId) {
  const { error } = await supabase
    .from('sergi_eserler')
    .delete()
    .eq('sergi_id', sergiId)
    .eq('eser_id', eserId);
  if (error) throw error;
}

export async function tumSergiEserleriniGetir() {
  const { data, error } = await supabase
    .from('sergi_eserler')
    .select('sergi_id, eser_id');
  if (error) throw error;
  return data || [];
}
