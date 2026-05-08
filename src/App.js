import { useState, useMemo, useRef, useEffect, useCallback } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from "recharts";
import {
  supabase, girisYap, cikisYap, mevcutKullanici,
  eserleriGetir, eserEkle, eserGuncelle, eserSil,
  fotografYukle, auditLogGetir, kullaniciRoluGetir,
  sergileriGetir, sergiEkle, sergiGuncelle, sergiSil,
  sergiEserleriniGetir, sergiEserEkle, sergiEserKaldir, tumSergiEserleriniGetir
} from "./supabase";

const DURUM_RENK = {
  "Depoda":       "#22c55e",
  "Koleksiyonda": "#ef4444",
  "Konsinye":     "#f59e0b",
  "Evde":         "#3b82f6",
  "Atölyede":     "#a78bfa",
};
const DURUM_LIST = ["Depoda", "Konsinye", "Koleksiyonda", "Evde", "Atölyede"];
const KOLON_SLOT_DURUMLAR = ["Depoda", "Konsinye"];
const TEKNIK_LIST = ["Yağlıboya","Suluboya","Akrilik","Karakalem","Pastel","Guaj","Gravür","Litografi","Karışık Teknik","Diğer"];
const ZEMIN_LIST = ["Tuval","Kâğıt","Duralit","Karton","Ahşap","Metal","Diğer"];

const IK = {
  foto:    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M8 5l2-2h4l2 2"/></svg>,
  kisi:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/></svg>,
  takvim:  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>,
  boya:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12c0-5 4-9 9-9s9 4 9 9"/><path d="M12 3v18M3 12h18"/><circle cx="12" cy="12" r="3"/></svg>,
  olcu:    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3l18 18M3 21l18-18"/><path d="M3 12h4M17 12h4M12 3v4M12 17v4"/></svg>,
  resim:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>,
  gorsel:  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>,
  sil:     <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>,
  duzenle: <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
  geri:    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>,
  ileri:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>,
  log:     <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12h6M9 16h4M7 4H4a2 2 0 00-2 2v14a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2h-3"/><rect x="7" y="2" width="10" height="4" rx="1"/></svg>,
  cikis:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>,
  yukle:   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>,
};

function kelimeBasi(str) {
  return str
    .split(" ")
    .map((kelime, i) => {
      if (!kelime) return kelime;
      const ilk = kelime[0].toLocaleUpperCase("tr");
      return ilk + kelime.slice(1);
    })
    .join(" ");
}

function gorselBenzerligi(d1, d2) {
  const B=8, h1=new Float32Array(B*B*B), h2=new Float32Array(B*B*B);
  for(let i=0;i<d1.length;i+=4){h1[Math.floor(d1[i]/(256/B))*B*B+Math.floor(d1[i+1]/(256/B))*B+Math.floor(d1[i+2]/(256/B))]++;}
  for(let i=0;i<d2.length;i+=4){h2[Math.floor(d2[i]/(256/B))*B*B+Math.floor(d2[i+1]/(256/B))*B+Math.floor(d2[i+2]/(256/B))]++;}
  let sum=0,s1=0,s2=0;
  for(let i=0;i<h1.length;i++){s1+=h1[i];s2+=h2[i];}
  for(let i=0;i<h1.length;i++) sum+=Math.sqrt((h1[i]/s1||0)*(h2[i]/s2||0));
  return sum;
}

async function fotografSikistir(dosya, maxKB=400) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(dosya);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const canvas = document.createElement("canvas");
      let w = img.width, h = img.height;
      const maxPx = 1800;
      if (w > maxPx || h > maxPx) {
        if (w > h) { h = Math.round(h * maxPx / w); w = maxPx; }
        else { w = Math.round(w * maxPx / h); h = maxPx; }
      }
      canvas.width = w; canvas.height = h;
      canvas.getContext("2d").drawImage(img, 0, 0, w, h);
      let kalite = 0.85;
      const deneme = () => {
        canvas.toBlob(blob => {
          if (!blob) { resolve(dosya); return; }
          if (blob.size / 1024 <= maxKB || kalite <= 0.4) {
            resolve(new File([blob], dosya.name, { type: "image/jpeg" }));
          } else {
            kalite -= 0.1;
            deneme();
          }
        }, "image/jpeg", kalite);
      };
      deneme();
    };
    img.onerror = () => resolve(dosya);
    img.src = url;
  });
}

function getImgData(src, cb) {
  // Fotoğrafı fetch ile al, blob URL oluştur - CORS sorununu bypass eder
  fetch(src)
    .then(r=>r.blob())
    .then(blob=>{
      const url=URL.createObjectURL(blob);
      const img=new Image();
      img.onload=()=>{
        try{
          const c=document.createElement("canvas");c.width=32;c.height=32;
          const x=c.getContext("2d");x.drawImage(img,0,0,32,32);
          cb(x.getImageData(0,0,32,32).data);
        }catch(e){cb(null);}
        finally{URL.revokeObjectURL(url);}
      };
      img.onerror=()=>{URL.revokeObjectURL(url);cb(null);};
      img.src=url;
    })
    .catch(()=>cb(null));
}

function Badge({ durum }) {
  const c = DURUM_RENK[durum] || "#666666";
  return <span style={{background:c+"22",color:c,border:`1px solid ${c}55`,borderRadius:20,padding:"2px 10px",fontSize:12,fontWeight:600,fontFamily:"inherit",whiteSpace:"nowrap"}}>{durum}</span>;
}

function Yukleniyor({ mesaj="Yükleniyor..." }) {
  return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"60px 20px",color:"#666666",gap:12}}>
      <div style={{width:28,height:28,border:"2px solid #3a3a3a",borderTop:"2px solid #e8e8e8",borderRadius:"50%",animation:"spin 0.8s linear infinite"}}/>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <span style={{fontSize:13}}>{mesaj}</span>
    </div>
  );
}

function LoginEkrani({ onGiris }) {
  const [email,setEmail]=useState("");
  const [sifre,setSifre]=useState("");
  const [hata,setHata]=useState("");
  const [yukleniyor,setYukleniyor]=useState(false);
  const handleGiris=async(e)=>{
    e.preventDefault(); setHata(""); setYukleniyor(true);
    try { await girisYap(email,sifre); onGiris(); }
    catch(err){ setHata("E-posta veya şifre hatalı."); }
    finally { setYukleniyor(false); }
  };
  return (
    <div style={{minHeight:"100vh",background:"#111111",display:"flex",alignItems:"center",justifyContent:"center",padding:20,fontFamily:"Arial, Helvetica, sans-serif"}}>
      <div style={{background:"#1a1a1a",border:"1.5px solid #3a3a3a",borderRadius:16,padding:"36px 28px",width:"100%",maxWidth:360}}>
        <div style={{textAlign:"center",marginBottom:28}}>
          <div style={{fontSize:22,fontWeight:700,color:"#ffffff",marginBottom:6}}>Eser Arşivi</div>
          <div style={{fontSize:13,color:"#666666"}}>Giriş yapın</div>
        </div>
        <form onSubmit={handleGiris}>
          <div style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:5}}>E-posta</label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required
              style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"11px 13px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
          </div>
          <div style={{marginBottom:20}}>
            <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:5}}>Şifre</label>
            <input type="password" value={sifre} onChange={e=>setSifre(e.target.value)} required
              style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"11px 13px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
          </div>
          {hata&&<div style={{background:"#2d1515",border:"1px solid #ef444466",borderRadius:8,padding:"10px 13px",color:"#ef4444",fontSize:13,marginBottom:16}}>{hata}</div>}
          <button type="submit" disabled={yukleniyor} style={{width:"100%",background:"#e8e8e8",border:"none",borderRadius:10,padding:"13px",color:"#111111",fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit",opacity:yukleniyor?0.7:1}}>
            {yukleniyor?"Giriş yapılıyor...":"Giriş Yap"}
          </button>
        </form>
      </div>
    </div>
  );
}

function AuditLogModal({ onClose }) {
  const [loglar,setLoglar]=useState([]);
  const [yukleniyor,setYukleniyor]=useState(true);
  useEffect(()=>{ auditLogGetir().then(d=>{setLoglar(d);setYukleniyor(false);}).catch(()=>setYukleniyor(false)); },[]);
  const islemRenk={ekle:"#22c55e",guncelle:"#f59e0b",sil:"#ef4444"};
  return (
    <div style={{position:"fixed",inset:0,background:"#000c",zIndex:300,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:"#1a1a1a",borderRadius:"20px 20px 0 0",width:"100%",maxWidth:540,maxHeight:"80vh",overflowY:"auto",border:"1.5px solid #3a3a3a",borderBottom:"none",fontFamily:"Arial, Helvetica, sans-serif"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"18px 20px 14px",borderBottom:"1px solid #2a2a2a"}}>
          <span style={{fontSize:16,fontWeight:700,color:"#f0f0f0"}}>İşlem Geçmişi</span>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#666666",fontSize:22,cursor:"pointer"}}>✕</button>
        </div>
        {yukleniyor?<Yukleniyor mesaj="Yükleniyor..."/>:loglar.length===0?(
          <div style={{padding:"40px",textAlign:"center",color:"#666666"}}>Henüz işlem kaydı yok.</div>
        ):loglar.map((l,i)=>(
          <div key={i} style={{display:"flex",gap:12,alignItems:"flex-start",padding:"12px 20px",borderBottom:"1px solid #222222"}}>
            <span style={{background:(islemRenk[l.islem]||"#888")+"22",color:islemRenk[l.islem]||"#888",border:`1px solid ${islemRenk[l.islem]||"#888"}55`,borderRadius:20,padding:"2px 10px",fontSize:11,fontWeight:600,whiteSpace:"nowrap",flexShrink:0}}>
              {l.islem==="ekle"?"Eklendi":l.islem==="guncelle"?"Güncellendi":"Silindi"}
            </span>
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,color:"#f0f0f0",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{l.eser_adi}</div>
              <div style={{fontSize:11,color:"#666666",marginTop:2}}>{l.kullanici_email} · {new Date(l.tarih).toLocaleString("tr-TR")}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SergiEserArama({ resimler, onSec, T, ss }) {
  const [aramaMetni, setAramaMetni] = useState("");
  const [filtreDurum, setFiltreDurum] = useState("");
  const [filtreYil, setFiltreYil] = useState("");
  const [filtreBoyut, setFiltreBoyut] = useState("");
  const [buyukFoto, setBuyukFoto] = useState(null);
  const yillar = useMemo(()=>[...new Set(resimler.map(r=>r.yil).filter(Boolean))].sort((a,b)=>b-a),[resimler]);

  const sonuclar = resimler.filter(r => {
    const q = aramaMetni.toLocaleLowerCase("tr");
    if(q && !(r.sanatci||"").toLocaleLowerCase("tr").includes(q) && !(r.ad||"").toLocaleLowerCase("tr").includes(q) && !(r.notlar||"").toLocaleLowerCase("tr").includes(q)) return false;
    if(filtreDurum && r.durum !== filtreDurum) return false;
    if(filtreYil && String(r.yil) !== filtreYil) return false;
    if(filtreBoyut && !(r.boyut||"").toLocaleLowerCase("tr").includes(filtreBoyut.toLocaleLowerCase("tr"))) return false;
    return true;
  });

  return (
    <div>
      {/* Büyük fotoğraf overlay */}
      {buyukFoto&&(
        <div style={{position:"fixed",inset:0,background:"#000e",zIndex:600,display:"flex",alignItems:"center",justifyContent:"center"}}
          onClick={()=>setBuyukFoto(null)}>
          <button onClick={e=>{e.stopPropagation();setBuyukFoto(null);}} style={{position:"absolute",top:16,right:16,background:"#000000aa",border:"1px solid #ffffff33",borderRadius:10,padding:"8px 14px",color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",zIndex:1}}>✕</button>
          <img src={buyukFoto} alt="" style={{maxWidth:"92vw",maxHeight:"88vh",objectFit:"contain",borderRadius:8}} onClick={e=>e.stopPropagation()}/>
        </div>
      )}

      {/* Arama */}
      <input type="text" placeholder="Sanatçı, eser adı veya notlarda ara..."
        value={aramaMetni} onChange={e=>setAramaMetni(e.target.value)}
        style={{...ss, width:"100%", marginBottom:6}}/>

      {/* Filtreler */}
      <div style={{display:"flex",gap:6,marginBottom:8,flexWrap:"wrap"}}>
        <select value={filtreDurum} onChange={e=>setFiltreDurum(e.target.value)} style={{...ss,flex:1,minWidth:100}}>
          <option value="">Tüm Durumlar</option>
          {DURUM_LIST.map(d=><option key={d}>{d}</option>)}
        </select>
        <select value={filtreYil} onChange={e=>setFiltreYil(e.target.value)} style={{...ss,flex:1,minWidth:80}}>
          <option value="">Tüm Yıllar</option>
          {yillar.map(y=><option key={y} value={y}>{y}</option>)}
        </select>
        <input placeholder="Boyut..." value={filtreBoyut} onChange={e=>setFiltreBoyut(e.target.value)}
          style={{...ss,width:90,flexShrink:0}}/>
        {(aramaMetni||filtreDurum||filtreYil||filtreBoyut)&&(
          <button onClick={()=>{setAramaMetni("");setFiltreDurum("");setFiltreYil("");setFiltreBoyut("");}}
            style={{...ss,color:"#ef4444",border:"1px solid #ef4444",background:"transparent",flexShrink:0}}>✕</button>
        )}
      </div>

      {/* Sonuç sayısı */}
      {(aramaMetni||filtreDurum||filtreYil||filtreBoyut)&&(
        <div style={{fontSize:11,color:T.yazi4,marginBottom:6}}>{sonuclar.length} eser bulundu</div>
      )}

      {/* Liste */}
      <div style={{background:T.bg2,border:`1px solid ${T.border2}`,borderRadius:8,maxHeight:320,overflowY:"auto"}}>
        {sonuclar.length===0?(
          <div style={{padding:"20px",textAlign:"center",color:T.yazi4,fontSize:13}}>
            {(aramaMetni||filtreDurum||filtreYil||filtreBoyut)?"Sonuç bulunamadı":"Filtreleyerek eser arayın"}
          </div>
        ):sonuclar.map(r=>(
          <div key={r.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 12px",borderBottom:`1px solid ${T.border}`}}>
            {/* Fotoğraf — tıklayınca büyür */}
            <div onClick={()=>r.foto_url&&setBuyukFoto(r.foto_url)}
              style={{width:48,height:48,borderRadius:6,overflow:"hidden",background:T.bg3,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",cursor:r.foto_url?"zoom-in":"default"}}>
              {r.foto_url
                ?<img src={r.foto_url} alt={r.ad} style={{width:"100%",height:"100%",objectFit:"cover"}}/>
                :<span style={{opacity:0.3,fontSize:18}}>🖼</span>}
            </div>
            {/* Bilgiler */}
            <div style={{flex:1,minWidth:0}}>
              <div style={{fontSize:13,color:T.yazi,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.sanatci}</div>
              <div style={{fontSize:11,color:T.yazi3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.ad}{r.yil?" · "+r.yil:""}{r.boyut?" · "+r.boyut+" cm":""}</div>
              <div style={{fontSize:10,color:DURUM_RENK[r.durum]||T.yazi4,marginTop:1}}>{r.durum}</div>
            </div>
            {/* Ekle butonu */}
            <button onClick={()=>onSec(r)}
              style={{background:T.buton,border:"none",borderRadius:8,padding:"6px 12px",color:T.butonYazi,fontSize:12,fontWeight:600,cursor:"pointer",fontFamily:"inherit",flexShrink:0}}>
              + Ekle
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function KolonKarti({ panelNo, resimler, onSelect }) {
  return (
    <div onClick={()=>onSelect(panelNo)} style={{background:"#222222",border:"1.5px solid #3a3a3a",borderRadius:14,padding:"16px",cursor:"pointer",transition:"border-color 0.2s, transform 0.15s"}}
      onMouseEnter={e=>{e.currentTarget.style.borderColor="#e8e8e8";e.currentTarget.style.transform="translateY(-2px)";}}
      onMouseLeave={e=>{e.currentTarget.style.borderColor="#3a3a3a";e.currentTarget.style.transform="translateY(0)";}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
        <span style={{fontSize:16,color:"#e8e8e8",fontWeight:700}}>K{panelNo}</span>
        <span style={{fontSize:12,color:"#666666"}}>{resimler.length} eser</span>
      </div>
      <div style={{display:"flex",flexWrap:"wrap",gap:4}}>
        {resimler.map(r=>(
          <div key={r.id} style={{height:20,width:"calc(20% - 4px)",borderRadius:4,background:DURUM_RENK[r.durum]+"88",border:`1px solid ${DURUM_RENK[r.durum]}`}} title={`${r.ad} – ${r.durum}`}/>
        ))}
      </div>
    </div>
  );
}

function ResimForm({ resim, onSave, onClose, resimler=[] }) {
  const sanatcilar = useMemo(()=>[...new Set(resimler.map(r=>r.sanatci).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr')),[resimler]);
  const [form,setForm]=useState(resim||{panel:"",slot:"",ad:"",sanatci:"",yil:"",teknik:"Yağlıboya",boyut:"",zemin:"Tuval",durum:"Depoda",notlar:"",satis_tarihi:"",foto_url:null});
  const [fotoDosya,setFotoDosya]=useState(null);
  const [sanatciOneri,setSanatciOneri]=useState([]);
  const [fotoOnizleme,setFotoOnizleme]=useState(resim?.foto_url||null);
  const [kaydediliyor,setKaydediliyor]=useState(false);
  const [topluDosyalar,setTopluDosyalar]=useState([]);
  const [topluMesaj,setTopluMesaj]=useState("");
  const [topluIndex,setTopluIndex]=useState(0);
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));

  const handlePanelChange=(val)=>{
    setForm(f=>{
      if(!KOLON_SLOT_DURUMLAR.includes(f.durum)) return {...f,panel:val};
      const slots=resimler.filter(r=>String(r.panel)===String(val)&&(!resim||r.id!==resim.id)).map(r=>Number(r.slot)||0);
      return {...f,panel:val,slot:slots.length?Math.max(...slots)+1:1};
    });
  };

  const handleFoto=async(e)=>{
    const dosyalar = Array.from(e.target.files);
    if(!dosyalar.length) return;
    if(dosyalar.length === 1) {
      const f = dosyalar[0];
      setFotoDosya(f);
      const rd=new FileReader(); rd.onload=ev=>setFotoOnizleme(ev.target.result); rd.readAsDataURL(f);
    } else {
      // Toplu yükleme — ilk fotoğrafı önizleme olarak göster
      setFotoDosya(dosyalar[0]);
      setTopluDosyalar(dosyalar);
      const rd=new FileReader(); rd.onload=ev=>setFotoOnizleme(ev.target.result); rd.readAsDataURL(dosyalar[0]);
      setTopluMesaj(`${dosyalar.length} fotoğraf seçildi — her biri için form doldurulacak`);
    }
  };

  const handleKaydet=async()=>{
    setKaydediliyor(true);
    try {
      let foto_url=form.foto_url;
      if(fotoDosya){
        const sikistirilmis = await fotografSikistir(fotoDosya);
        const eserId=resim?.id||`yeni_${Date.now()}`;
        foto_url=await fotografYukle(sikistirilmis, eserId, form.sanatci, form.ad);
      }
      const sonrakiVar = topluDosyalar.length > 1 && topluIndex < topluDosyalar.length - 1;
      await onSave({...form,foto_url}, sonrakiVar);
      // Toplu yükleme: bir sonraki fotoğrafa geç
      if(sonrakiVar) {
        const sonraki = topluIndex + 1;
        setTopluIndex(sonraki);
        setFotoDosya(topluDosyalar[sonraki]);
        const rd=new FileReader(); rd.onload=ev=>setFotoOnizleme(ev.target.result); rd.readAsDataURL(topluDosyalar[sonraki]);
        setTopluMesaj(`${sonraki+1} / ${topluDosyalar.length} fotoğraf — bilgileri doldurun`);
        setForm(f=>({...f,ad:"",notlar:"",yil:"",boyut:""}));
        setKaydediliyor(false);
        return;
      }
    } catch(err){ alert("Kaydetme sırasında hata: "+err.message); }
    finally { setKaydediliyor(false); }
  };

  const kolonSlotGoster=KOLON_SLOT_DURUMLAR.includes(form.durum);

  return (
    <div style={{position:"fixed",inset:0,background:"#000a",zIndex:200,display:"flex",alignItems:"flex-end",justifyContent:"center"}} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:"#1a1a1a",borderRadius:"20px 20px 0 0",width:"100%",maxWidth:540,padding:"24px 20px 32px",maxHeight:"92vh",overflowY:"auto",border:"1.5px solid #3a3a3a",borderBottom:"none",fontFamily:"Arial, Helvetica, sans-serif"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
          <span style={{fontSize:20,color:"#ffffff",fontWeight:700}}>{resim?.id?"Eser Düzenle":"Yeni Eser Ekle"}</span>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#666666",fontSize:22,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Fotoğraf</label>
          <div style={{display:"flex",gap:12,alignItems:"center"}}>
            <div style={{width:72,height:72,borderRadius:8,background:"#2a2a2a",border:"1px solid #3a3a3a",overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              {fotoOnizleme?<img src={fotoOnizleme} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span style={{opacity:0.4}}>{IK.resim}</span>}
            </div>
            <label style={{flex:1,background:"#2a2a2a",border:"1.5px dashed #4a4a4a",borderRadius:8,padding:"14px",textAlign:"center",cursor:"pointer",color:"#888888",fontSize:13,display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
              {IK.yukle} {topluDosyalar.length>1?"Fotoğraf Değiştir":"Fotoğraf Seç / Toplu Yükle"}
              <input type="file" accept="image/*" multiple style={{display:"none"}} onChange={handleFoto}/>
            </label>
          </div>
        </div>
        {topluMesaj&&(
          <div style={{background:"#1e2a1e",border:"1px solid #22c55e44",borderRadius:8,padding:"10px 14px",marginBottom:14,fontSize:13,color:"#22c55e"}}>
            📋 {topluMesaj}
          </div>
        )}
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Durum</label>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {DURUM_LIST.map(d=>(
              <button key={d} onClick={()=>setForm(f=>({...f,durum:d,...(!KOLON_SLOT_DURUMLAR.includes(d)?{panel:"",slot:""}:{}),...(d==="Satıldı"&&!f.satis_tarihi?{satis_tarihi:new Date().toISOString().split("T")[0]}:{})}))} style={{padding:"7px 14px",borderRadius:20,border:`1.5px solid ${DURUM_RENK[d]}`,background:form.durum===d?DURUM_RENK[d]:"transparent",color:form.durum===d?"#fff":DURUM_RENK[d],cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:600,transition:"all 0.15s"}}>{d}</button>
            ))}
          </div>
        </div>
        <div style={{marginBottom:14,position:"relative"}}>
          <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Sanatçı</label>
          <input type="text" value={form.sanatci}
            onChange={e=>{
              const v=kelimeBasi(e.target.value);
              set("sanatci",v);
              if(v.length>=2){
                const oneri=sanatcilar.filter(s=>s.toLocaleLowerCase("tr").includes(v.toLocaleLowerCase("tr"))&&s!==v);
                setSanatciOneri(oneri.slice(0,5));
              } else { setSanatciOneri([]); }
            }}
            onBlur={()=>setTimeout(()=>setSanatciOneri([]),150)}
            style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"10px 12px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
          {sanatciOneri.length>0&&(
            <div style={{position:"absolute",top:"100%",left:0,right:0,background:"#2a2a2a",border:"1px solid #3a3a3a",borderRadius:8,zIndex:10,overflow:"hidden",marginTop:2}}>
              {sanatciOneri.map(s=>(
                <div key={s} onClick={()=>{set("sanatci",s);setSanatciOneri([]);}}
                  style={{padding:"10px 14px",cursor:"pointer",fontSize:14,color:"#f0f0f0",borderBottom:"1px solid #3a3a3a"}}
                  onMouseEnter={e=>e.currentTarget.style.background="#3a3a3a"}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  {s}
                </div>
              ))}
            </div>
          )}
        </div>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Eser Adı</label>
          <input type="text" value={form.ad} onChange={e=>set("ad",kelimeBasi(e.target.value))}
            style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"10px 12px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
        </div>
        {[{label:"Yıl",key:"yil",type:"number"},{label:"Boyut (ör: 60x80)",key:"boyut"}].map(({label,key,type="text"})=>(
          <div key={key} style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>{label}</label>
            <input type={type} value={form[key]} onChange={e=>set(key,e.target.value)}
              style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"10px 12px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
          </div>
        ))}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12,marginBottom:14,visibility:kolonSlotGoster?"visible":"hidden",height:kolonSlotGoster?undefined:0,marginBottom:kolonSlotGoster?14:0,overflow:"hidden"}}>
          <div>
            <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Kolon No</label>
            <input type="text" value={form.panel||""} onChange={e=>handlePanelChange(e.target.value)}
              style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"10px 12px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
          </div>
          <div>
            <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Slot No</label>
            <input type="number" min={1} value={form.slot||""} onChange={e=>set("slot",+e.target.value)}
              style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"10px 12px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
          </div>
        </div>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Teknik</label>
          <select value={form.teknik} onChange={e=>set("teknik",e.target.value)}
            style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"10px 12px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}>
            {TEKNIK_LIST.map(t=><option key={t}>{t}</option>)}
          </select>
        </div>
        <div style={{marginBottom:14}}>
          <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Materyal</label>
          <select value={form.zemin||"Tuval"} onChange={e=>set("zemin",e.target.value)}
            style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"10px 12px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}>
            {ZEMIN_LIST.map(z=><option key={z}>{z}</option>)}
          </select>
        </div>
        {form.durum==="Satıldı"&&(
          <div style={{marginBottom:14}}>
            <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Satış Tarihi</label>
            <input type="date" value={form.satis_tarihi||new Date().toISOString().split("T")[0]} onChange={e=>set("satis_tarihi",e.target.value)}
              style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"10px 12px",paddingRight:40,color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit",appearance:"none",WebkitAppearance:"none"}}/>
          </div>
        )}
        <div style={{marginBottom:22}}>
          <label style={{display:"block",fontSize:12,color:"#888888",marginBottom:4}}>Notlar</label>
          <textarea value={form.notlar} onChange={e=>set("notlar",e.target.value)} rows={3}
            style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:8,padding:"10px 12px",color:"#f0f0f0",fontSize:15,outline:"none",boxSizing:"border-box",fontFamily:"inherit",resize:"vertical"}}/>
        </div>
        <button onClick={handleKaydet} disabled={kaydediliyor} style={{width:"100%",background:"#e8e8e8",border:"none",borderRadius:10,padding:"14px",color:"#111111",fontSize:16,fontWeight:700,cursor:"pointer",fontFamily:"inherit",opacity:kaydediliyor?0.7:1}}>
          {kaydediliyor?"Kaydediliyor...":topluDosyalar.length>1&&topluIndex<topluDosyalar.length-1?`Kaydet ve Sonraki (${topluIndex+1}/${topluDosyalar.length})`:"Kaydet"}
        </button>
      </div>
    </div>
  );
}

function DetailModal({ resim, onClose, onEdit, onDelete, isAdmin=false, onYazdir }) {
  const [fotoTam,setFotoTam]=useState(false);
  const [silOnay,setSilOnay]=useState(false);
  if(!resim) return null;
  return (
    <div style={{position:"fixed",inset:0,background:"#000c",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:16,fontFamily:"Arial, Helvetica, sans-serif"}} onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div style={{background:"#1a1a1a",borderRadius:16,width:"100%",maxWidth:440,border:"1.5px solid #3a3a3a",maxHeight:"92vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",padding:"16px 20px 0"}}>
          <span style={{fontSize:20,color:"#ffffff",fontWeight:700}}>{resim.ad}</span>
          <button onClick={onClose} style={{background:"none",border:"none",color:"#666666",fontSize:22,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{padding:"12px 20px",cursor:resim.foto_url?"zoom-in":"default"}} onClick={()=>resim.foto_url&&setFotoTam(true)}>
          {resim.foto_url?(
            <><img src={resim.foto_url} alt={resim.ad} style={{width:"100%",height:"auto",display:"block",objectFit:"contain",maxHeight:340}}/>
            <div style={{textAlign:"center",fontSize:11,color:"#555555",marginTop:4}}>büyütmek için dokun</div></>
          ):(
            <div style={{background:"#2a2a2a",borderRadius:10,height:130,display:"flex",alignItems:"center",justifyContent:"center",color:"#555555",fontSize:13}}>Fotoğraf eklenmemiş</div>
          )}
        </div>
        <div style={{padding:"0 20px 20px"}}>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:14}}>
            {[...(KOLON_SLOT_DURUMLAR.includes(resim.durum)&&resim.panel?[["Konum",`K${resim.panel} / Slot ${resim.slot}`]]:[]),
              ["Sanatçı",resim.sanatci],["Yıl",resim.yil],["Boyut",resim.boyut],["Teknik",resim.teknik],["Materyal",resim.zemin],...(resim.durum==="Satıldı"&&resim.satis_tarihi?[["Satış Tarihi",new Date(resim.satis_tarihi).toLocaleDateString("tr-TR")]]:[])].map(([k,v])=>(
              <div key={k} style={{background:"#2a2a2a",borderRadius:10,padding:"10px 12px"}}>
                <div style={{fontSize:11,color:"#666666",marginBottom:2}}>{k}</div>
                <div style={{fontSize:14,color:"#f0f0f0",fontWeight:600}}>{v||"—"}</div>
              </div>
            ))}
            <div style={{background:"#2a2a2a",borderRadius:10,padding:"10px 12px"}}>
              <div style={{fontSize:11,color:"#666666",marginBottom:4}}>Durum</div>
              <Badge durum={resim.durum}/>
            </div>
          </div>
          {resim.notlar&&<div style={{background:"#2a2a2a",borderRadius:10,padding:"12px",marginBottom:14,borderLeft:"3px solid #e8e8e8"}}>
            <div style={{fontSize:11,color:"#666666",marginBottom:4}}>Notlar</div>
            <div style={{fontSize:14,color:"#d8d8d8"}}>{resim.notlar}</div>
          </div>}
          <button onClick={()=>onYazdir(resim)} style={{width:"100%",background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:10,padding:11,color:"#e8e8e8",fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:6,marginBottom:10}}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
            PDF / Yazdır
          </button>
          {isAdmin&&(
          <div style={{display:"flex",gap:10}}>
            <button onClick={()=>onEdit(resim)} style={{flex:1,background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:10,padding:12,color:"#e8e8e8",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
              {IK.duzenle} Düzenle</button>
            {silOnay?(
              <div style={{flex:1,display:"flex",gap:6}}>
                <button onClick={()=>onDelete(resim.id,resim.ad)} style={{flex:1,background:"#2d1515",border:"1.5px solid #ef4444",borderRadius:10,padding:12,color:"#ef4444",fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>Evet, Sil</button>
                <button onClick={()=>setSilOnay(false)} style={{flex:1,background:"#2a2a2a",border:"1.5px solid #3a3a3a",borderRadius:10,padding:12,color:"#888888",fontSize:13,cursor:"pointer",fontFamily:"inherit"}}>Vazgeç</button>
              </div>
            ):(
              <button onClick={()=>setSilOnay(true)} style={{flex:1,background:"#2d1515",border:"1.5px solid #ef4444",borderRadius:10,padding:12,color:"#ef4444",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"center",gap:6}}>
                {IK.sil} Sil</button>
            )}
          </div>
          )}
        </div>
      </div>
      {fotoTam&&<div style={{position:"fixed",inset:0,background:"#000f",zIndex:300,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>setFotoTam(false)}>
        <button onClick={e=>{e.stopPropagation();setFotoTam(false);}} style={{position:"absolute",top:16,left:16,background:"#000000aa",border:"1px solid #ffffff33",borderRadius:10,padding:"8px 14px",color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6,zIndex:1}}>{IK.geri} Geri</button>
        <img src={resim.foto_url} alt={resim.ad} style={{maxWidth:"98vw",maxHeight:"98vh",objectFit:"contain"}}/>
      </div>}
    </div>
  );
}

function Album({ resimler, onClose, startIndex=0, onFavoriToggle }) {
  const [idx,setIdx]=useState(startIndex);
  const [fotoTam,setFotoTam]=useState(false);
  const touchX=useRef(null);
  const r=resimler[idx];
  const prev=()=>setIdx(i=>(i-1+resimler.length)%resimler.length);
  const next=()=>setIdx(i=>(i+1)%resimler.length);
  useEffect(()=>{
    const h=e=>{if(e.key==="ArrowLeft")prev();if(e.key==="ArrowRight")next();if(e.key==="Escape")onClose();};
    window.addEventListener("keydown",h); return()=>window.removeEventListener("keydown",h);
  },[]);
  if(!r) return null;
  return (
    <div style={{position:"fixed",inset:0,background:"#0d0d0d",zIndex:300,display:"flex",flexDirection:"column",overflow:"hidden",fontFamily:"Arial, Helvetica, sans-serif"}}
      onTouchStart={e=>{touchX.current=e.touches[0].clientX;}}
      onTouchEnd={e=>{if(touchX.current===null)return;const dx=e.changedTouches[0].clientX-touchX.current;if(dx<-50)next();if(dx>50)prev();touchX.current=null;}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"13px 16px",background:"#111111",borderBottom:"1px solid #2a2a2a",flexShrink:0}}>
        <button onClick={onClose} style={{background:"none",border:"none",color:"#888888",fontSize:22,cursor:"pointer",padding:0}}>✕</button>
        <span style={{fontSize:14,color:"#888888"}}>{idx+1} / {resimler.length}</span>
        <div style={{display:"flex",gap:7,alignItems:"center"}}>
          <button onClick={e=>{e.stopPropagation();onFavoriToggle&&onFavoriToggle(r.id);}} style={{background:"none",border:"none",cursor:"pointer",padding:"2px",fontSize:16,color:r.favori?"#f59e0b":"#888888",display:"flex",alignItems:"center"}}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill={r.favori?"#f59e0b":"none"} stroke={r.favori?"#f59e0b":"#888888"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
          </button>
          <Badge durum={r.durum}/>
          {KOLON_SLOT_DURUMLAR.includes(r.durum)&&r.panel&&(
            <span style={{background:"#2a2a2a",border:"1px solid #3a3a3a",borderRadius:20,padding:"2px 10px",fontSize:12,fontWeight:600,color:"#e8e8e8"}}>K{r.panel}/{r.slot}</span>
          )}
          <button onClick={e=>{e.stopPropagation();const bugun=new Date().toLocaleDateString('tr-TR');const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${r.sanatci||''}</title>\n      <style>html,body{margin:0!important;padding:0!important;}</style><style>*{margin:0;padding:0;box-sizing:border-box;}html,body{font-family:Arial,Helvetica,sans-serif;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact;}@page{size:A4 portrait;margin:0;}.sayfa{width:210mm;height:297mm;overflow:hidden;box-sizing:border-box;}.sayfa+.sayfa{page-break-before:always;}.cerceve{width:100%;height:100%;border:1px solid #333;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;padding:12mm;}.ust-bar{flex-shrink:0;display:flex;justify-content:flex-end;padding-bottom:2.5mm;border-bottom:1px solid #ddd;margin-bottom:2.5mm;}.tarih{font-size:8px;color:#aaa;}.foto-kutu{flex:1;min-height:0;display:flex;align-items:center;justify-content:center;overflow:hidden;background:#f7f7f7;padding:6mm;margin-bottom:0;}.foto{max-width:calc(100% - 12mm);max-height:calc(100% - 12mm);object-fit:contain;display:block;}.foto-yok{color:#bbb;font-size:11px;}.ayrac{height:1px;background:#333;flex-shrink:0;margin:2.5mm 0;}.bilgi-alan{flex-shrink:0;}.satir{display:flex;border-bottom:1px solid #eee;padding:1.5mm 0;font-size:10px;line-height:1.3;}.satir:last-child{border-bottom:none;}.etiket{width:26mm;flex-shrink:0;color:#999;font-size:9px;}.deger{color:#111;}.bold{font-weight:700;}@media print{html,body{width:210mm;}}}html,body{width:210mm;background:#fff;}}</style></head><body><div class="sayfa"><div class="cerceve"><div class="ust-bar"><span class="tarih">${bugun}</span></div><div class="foto-kutu">${r.foto_url?`<img src="${r.foto_url}" alt="" class="foto"/>`:'<div class="foto-yok">Fotoğraf Eklenmemiş</div>'}</div><div class="ayrac"></div><div class="bilgi-alan"><div class="satir"><span class="etiket">Sanatçı</span><span class="deger bold">${r.sanatci||'—'}</span></div><div class="satir"><span class="etiket">Eser Adı</span><span class="deger">${r.ad||'—'}</span></div><div class="satir"><span class="etiket">Durum</span><span class="deger">${r.durum||'—'}</span></div><div class="satir"><span class="etiket">Yıl</span><span class="deger">${r.yil||'—'}</span></div><div class="satir"><span class="etiket">Teknik</span><span class="deger">${r.teknik||'—'}</span></div><div class="satir"><span class="etiket">Materyal</span><span class="deger">${r.zemin||'—'}</span></div><div class="satir"><span class="etiket">Boyut</span><span class="deger">${r.boyut?r.boyut+' cm':'—'}</span></div><div class="satir"><span class="etiket">Notlar</span><span class="deger">${r.notlar||''}</span></div></div></div></div><script>window.onload=()=>{window.print();}<\/script></body></html>`;const w=window.open("","_blank");w.document.write(html);w.document.close();}}
            style={{background:"none",border:"none",color:"#888888",cursor:"pointer",padding:"2px",display:"flex",alignItems:"center"}}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          </button>
        </div>
      </div>
      <div style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:"16px",cursor:r.foto_url?"zoom-in":"default",minHeight:0}} onClick={()=>r.foto_url&&setFotoTam(true)}>
        {r.foto_url?<img src={r.foto_url} alt={r.ad} style={{maxWidth:"100%",maxHeight:"100%",objectFit:"contain"}}/>
          :<div style={{width:180,height:180,background:"#2a2a2a",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",opacity:0.3}}>{IK.resim}</div>}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"0 12px 6px",flexShrink:0,gap:8}}>
        <button onClick={prev} style={{background:"#2a2a2a",border:"1px solid #3a3a3a",borderRadius:10,padding:"10px 18px",color:"#f0f0f0",cursor:"pointer"}}>{IK.geri}</button>
        <button onClick={next} style={{background:"#2a2a2a",border:"1px solid #3a3a3a",borderRadius:10,padding:"10px 18px",color:"#f0f0f0",cursor:"pointer"}}>{IK.ileri}</button>
      </div>
      <div style={{background:"#111111",borderTop:"1px solid #2a2a2a",padding:"14px 16px",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"baseline",gap:8,marginBottom:6,flexWrap:"wrap"}}>
          <span style={{fontSize:17,fontWeight:700,color:"#f0f0f0"}}>{r.sanatci}</span>
          {r.ad&&<span style={{fontSize:13,color:"#888888",fontStyle:"italic"}}>— {r.ad}</span>}
        </div>
        <div style={{display:"flex",flexWrap:"wrap",gap:"4px 14px",fontSize:13,color:"#888888"}}>
          {r.yil&&<span style={{display:"flex",alignItems:"center",gap:3}}>{IK.takvim} {r.yil}</span>}
          <span style={{display:"flex",alignItems:"center",gap:3}}>{IK.boya} {r.teknik}</span>
          {r.boyut&&<span style={{display:"flex",alignItems:"center",gap:3}}>{IK.olcu} {r.boyut} cm</span>}
        </div>
        {r.notlar&&<div style={{fontSize:12,color:"#666666",fontStyle:"italic",marginTop:5}}>"{r.notlar}"</div>}
      </div>
      <div style={{display:"flex",gap:6,overflowX:"auto",padding:"8px 12px 14px",background:"#0d0d0d",flexShrink:0}}>
        {resimler.map((x,i)=>(
          <div key={x.id} onClick={()=>setIdx(i)} style={{width:50,height:50,borderRadius:6,flexShrink:0,cursor:"pointer",border:`2px solid ${i===idx?"#ffffff":"transparent"}`,overflow:"hidden",background:"#2a2a2a",display:"flex",alignItems:"center",justifyContent:"center"}}>
            {x.foto_url?<img src={x.foto_url} alt={x.ad} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span style={{opacity:0.4,fontSize:14}}>{IK.resim}</span>}
          </div>
        ))}
      </div>
      {fotoTam&&r.foto_url&&<div style={{position:"fixed",inset:0,background:"#000f",zIndex:400,display:"flex",alignItems:"center",justifyContent:"center"}} onClick={()=>setFotoTam(false)}>
        <button onClick={e=>{e.stopPropagation();setFotoTam(false);}} style={{position:"absolute",top:16,left:16,background:"#000000aa",border:"1px solid #ffffff33",borderRadius:10,padding:"8px 14px",color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",fontFamily:"inherit",display:"flex",alignItems:"center",gap:6,zIndex:1}}>{IK.geri} Geri</button>
        <img src={r.foto_url} alt={r.ad} style={{maxWidth:"98vw",maxHeight:"98vh",objectFit:"contain"}}/>
      </div>}
    </div>
  );
}

export default function App() {
  const [kullanici,setKullanici]=useState(null);
  const [authKontrol,setAuthKontrol]=useState(true);
  const [rol,setRol]=useState('viewer');
  const [tema,setTema]=useState(()=>localStorage.getItem('tema')||'karanlik');
  const [resimler,setResimler]=useState([]);
  const [veriYukleniyor,setVeriYukleniyor]=useState(false);
  const [view,setView]=useState("liste");
  const [search,setSearch]=useState("");
  const [filterDurum,setFilterDurum]=useState("");
  const [filterPanel,setFilterPanel]=useState("");
  const [filterTeknik,setFilterTeknik]=useState("");
  const [filterBoyut,setFilterBoyut]=useState("");
  const [filterYil,setFilterYil]=useState("");
  const [filterZemin,setFilterZemin]=useState("");
  const [filterFavori,setFilterFavori]=useState(false);
  const [siralama,setSiralama]=useState('sanatci_az');
  const [formOpen,setFormOpen]=useState(false);
  const [editingResim,setEditingResim]=useState(null);
  const [detailResim,setDetailResim]=useState(null);
  const [albumStart,setAlbumStart]=useState(0);
  const [albumAcik,setAlbumAcik]=useState(false);
  const [logAcik,setLogAcik]=useState(false);
  const [gorselSrc,setGorselSrc]=useState(null);
  const [gelismisAcik,setGelismisAcik]=useState(false);
  const [gelismis,setGelismis]=useState({yilMin:"",yilMax:"",boyutMin:"",boyutMax:"",durumlar:[],teknikler:[],materyaller:[]});
  const [gorselSonuc,setGorselSonuc]=useState(null);
  const [gorselIslem,setGorselIslem]=useState(false);
  const [menuAcik,setMenuAcik]=useState(false);
  const [istatistikAcik,setIstatistikAcik]=useState(false);
  const [sergilerAcik,setSergilerAcik]=useState(false);
  const [sergiler,setSergiler]=useState([]);
  const [sergiEserMap,setSergiEserMap]=useState({});
  const [sergiFormAcik,setSergiFormAcik]=useState(false);
  const [editingSergi,setEditingSergi]=useState(null);
  const [aktifSergi,setAktifSergi]=useState(null);
  const [buyukSergiFoto,setBuyukSergiFoto]=useState(null);
  const [aramaAcik,setAramaAcik]=useState(false);
  const [sonAramalar,setSonAramalar]=useState(()=>{try{return JSON.parse(localStorage.getItem('sonAramalar')||'[]')}catch{return []}});

  useEffect(()=>{
    mevcutKullanici().then(k=>{
      setKullanici(k);
      setAuthKontrol(false);
      if(k) kullaniciRoluGetir(k.email).then(setRol);
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_e,session)=>{
      const u=session?.user||null;
      setKullanici(u);
      if(u) kullaniciRoluGetir(u.email).then(setRol);
      else setRol('viewer');
    });
    return()=>subscription.unsubscribe();
  },[]);

  useEffect(()=>{
    if(!kullanici) return;
    setVeriYukleniyor(true);
    eserleriGetir().then(d=>{setResimler(d);setVeriYukleniyor(false);}).catch(()=>setVeriYukleniyor(false));
    sergileriGetir().then(setSergiler).catch(()=>{});
    tumSergiEserleriniGetir().then(d=>{
      const map={};
      d.forEach(({sergi_id,eser_id})=>{
        if(!map[sergi_id]) map[sergi_id]=[];
        map[sergi_id].push(eser_id);
      });
      setSergiEserMap(map);
    }).catch(()=>{});
  },[kullanici]);

  const paneller=useMemo(()=>[...new Set(resimler.filter(r=>KOLON_SLOT_DURUMLAR.includes(r.durum)).map(r=>r.panel))].sort((a,b)=>String(a).localeCompare(String(b))),[resimler]);
  const yillar=useMemo(()=>[...new Set(resimler.map(r=>r.yil).filter(Boolean))].sort((a,b)=>a-b),[resimler]);

  const filtered=useMemo(()=>{
    if(gorselSonuc) return gorselSonuc;
    const sirala=(arr)=>{
      switch(siralama){
        case 'sanatci_az': return [...arr].sort((a,b)=>{const s=(a.sanatci||"").localeCompare(b.sanatci||"","tr");return s!==0?s:(a.ad||"").localeCompare(b.ad||"","tr");});
        case 'sanatci_za': return [...arr].sort((a,b)=>{const s=(b.sanatci||"").localeCompare(a.sanatci||"","tr");return s!==0?s:(b.ad||"").localeCompare(a.ad||"","tr");});
        case 'ad_az':      return [...arr].sort((a,b)=>(a.ad||"").localeCompare(b.ad||"","tr"));
        case 'yil_eski':   return [...arr].sort((a,b)=>(a.yil||0)-(b.yil||0));
        case 'yil_yeni':   return [...arr].sort((a,b)=>(b.yil||0)-(a.yil||0));
        case 'son_eklenen':return [...arr].sort((a,b)=>new Date(b.olusturma||0)-new Date(a.olusturma||0));
        case 'son_guncellenen':return [...arr].sort((a,b)=>new Date(b.guncelleme||0)-new Date(a.guncelleme||0));
        default: return arr;
      }
    };
    return sirala([...resimler].filter(r=>{
      const q=search.toLocaleLowerCase("tr");
      if(q&&!(r.ad||"").toLocaleLowerCase("tr").includes(q)&&!(r.sanatci||"").toLocaleLowerCase("tr").includes(q)&&!(r.notlar||"").toLocaleLowerCase("tr").includes(q)) return false;
      if(filterDurum&&r.durum!==filterDurum) return false;
      if(filterPanel&&String(r.panel)!==filterPanel) return false;
      if(filterTeknik&&r.teknik!==filterTeknik) return false;
      if(filterBoyut&&!(r.boyut||"").toLocaleLowerCase("tr").includes(filterBoyut.toLocaleLowerCase("tr"))) return false;
      if(filterYil&&Number(r.yil)!==Number(filterYil)) return false;
      if(filterZemin&&r.zemin!==filterZemin) return false;
      if(filterFavori&&!r.favori) return false;
      if(gelismis.yilMin&&Number(r.yil)<Number(gelismis.yilMin)) return false;
      if(gelismis.yilMax&&Number(r.yil)>Number(gelismis.yilMax)) return false;
      if(gelismis.durumlar.length>0&&!gelismis.durumlar.includes(r.durum)) return false;
      if(gelismis.teknikler.length>0&&!gelismis.teknikler.includes(r.teknik)) return false;
      if(gelismis.materyaller.length>0&&!gelismis.materyaller.includes(r.zemin)) return false;
      return true;
    }));
  },[resimler,search,filterDurum,filterPanel,filterTeknik,filterBoyut,filterYil,filterZemin,filterFavori,gelismis,siralama,gorselSonuc]);

  const stats=useMemo(()=>({
    toplam:resimler.length,
    depoda:resimler.filter(r=>r.durum==="Depoda").length,
    konsinye:resimler.filter(r=>r.durum==="Konsinye").length,
    satildi:resimler.filter(r=>r.durum==="Satıldı").length,
  }),[resimler]);

  const handleSave=async(form, devamEdiyor=false)=>{
    if(form.id){const g=await eserGuncelle(form.id,form);setResimler(r=>r.map(x=>x.id===form.id?g:x));}
    else{const y=await eserEkle(form);setResimler(r=>[...r,y]);}
    if(!devamEdiyor){setFormOpen(false);setEditingResim(null);}
  };

  const handleDelete=async(id,ad)=>{
    await eserSil(id,ad);setResimler(r=>r.filter(x=>x.id!==id));setDetailResim(null);
  };

  const handleGorselAra=useCallback(src=>{
    setGorselIslem(true);setGorselSonuc(null);
    try {
      getImgData(src,qd=>{
        if(!qd){setGorselIslem(false);return;}
        const hedefler=resimler.filter(r=>r.foto_url);
        if(!hedefler.length){setGorselSonuc([]);setGorselIslem(false);return;}
        const skorlar=[];let kalan=hedefler.length;
        hedefler.forEach(r=>{
          try {
            getImgData(r.foto_url,rd=>{
              try {
                if(rd)skorlar.push({...r,_skor:gorselBenzerligi(qd,rd)});
              } catch(e){}
              if(--kalan===0){skorlar.sort((a,b)=>b._skor-a._skor);setGorselSonuc(skorlar.slice(0,5));setGorselIslem(false);}
            });
          } catch(e){ if(--kalan===0){skorlar.sort((a,b)=>b._skor-a._skor);setGorselSonuc(skorlar.slice(0,5));setGorselIslem(false);} }
        });
      });
    } catch(e){ setGorselIslem(false); setGorselSonuc([]); }
  },[resimler]);

  const gorselTemizle=()=>{setGorselSrc(null);setGorselSonuc(null);};

  const csvIndir=()=>{
    const basliklar=["ID","Eser Adı","Sanatçı","Yıl","Teknik","Materyal","Boyut","Durum","Kolon","Slot","Satış Tarihi","Notlar"];
    const satirlar=resimler.map(r=>[
      r.id, r.ad||"", r.sanatci||"", r.yil||"", r.teknik||"", r.zemin||"",
      r.boyut||"", r.durum||"", r.panel||"", r.slot||"",
      r.satis_tarihi?new Date(r.satis_tarihi).toLocaleDateString("tr-TR"):"",
      (r.notlar||"").replace(/"/g,'""')
    ].map(v=>`"${v}"`).join(","));
    const csv="﻿"+[basliklar.join(","),...satirlar].join("\n");
    const blob=new Blob([csv],{type:"text/csv;charset=utf-8;"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");
    a.href=url; a.download=`eser-arsivi-${new Date().toLocaleDateString("tr-TR").replace(/\./g,"-")}.csv`;
    a.click(); URL.revokeObjectURL(url);
  };


  const yazdirTek=(resim)=>{
    const bugun=new Date().toLocaleDateString('tr-TR');
    const konum=KOLON_SLOT_DURUMLAR.includes(resim.durum)&&resim.panel?'K'+resim.panel+' / Slot '+resim.slot:'';
    const satisTarihi=resim.satis_tarihi?new Date(resim.satis_tarihi).toLocaleDateString('tr-TR'):'';
    const css='*{margin:0;padding:0;box-sizing:border-box;}@page{size:A4 portrait;margin:0;}html,body{font-family:Arial,Helvetica,sans-serif;background:#fff;width:210mm;}.sayfa{width:210mm;height:297mm;padding:42px 14px;overflow:hidden;}.sayfa+.sayfa{page-break-before:always;}.cerceve{width:100%;height:100%;border:1.5px solid #222;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;}.foto-alan{flex:1;min-height:0;background:#eeeeee;display:flex;align-items:center;justify-content:center;overflow:hidden;margin:10px 10px 0 10px;box-sizing:border-box;}.foto{max-width:100%;max-height:100%;object-fit:contain;display:block;}.bilgi{flex-shrink:0;max-height:38%;overflow:hidden;padding:6px 10px 8px 10px;border-top:1px solid #ccc;margin-top:6px;box-sizing:border-box;}.satir{display:flex;padding:1px 0;font-size:11px;line-height:1.35;}.et{width:28mm;flex-shrink:0;color:#555;}.dg{color:#111;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.bold{font-weight:700;}';
    const body='<div class="sayfa"><div class="cerceve">'
      +'<div class="foto-alan">'+(resim.foto_url?'<img src="'+resim.foto_url+'" alt="" class="foto"/>':'')+'</div>'
      +'<div class="bilgi">'
      +'<div class="satir"><span class="et">Sanatçı</span><span class="dg bold">'+(resim.sanatci||'')+'</span></div>'
      +'<div class="satir"><span class="et">Eser Adı</span><span class="dg">'+(resim.ad||'')+'</span></div>'
      +'<div class="satir"><span class="et">Durum</span><span class="dg">'+(resim.durum||'')+'</span></div>'
      +'<div class="satir"><span class="et">Yıl</span><span class="dg">'+(resim.yil||'')+'</span></div>'
      +'<div class="satir"><span class="et">Teknik</span><span class="dg">'+(resim.teknik||'')+'</span></div>'
      +'<div class="satir"><span class="et">Materyal</span><span class="dg">'+(resim.zemin||'')+'</span></div>'
      +'<div class="satir"><span class="et">Boyut</span><span class="dg">'+(resim.boyut?resim.boyut+' cm':'')+'</span></div>'
      +(konum?'<div class="satir"><span class="et">Konum</span><span class="dg">'+konum+'</span></div>':'')
      +(satisTarihi?'<div class="satir"><span class="et">Satış Tarihi</span><span class="dg">'+satisTarihi+'</span></div>':'')
      +'<div class="satir"><span class="et">Notlar</span><span class="dg">'+(resim.notlar||'')+'</span></div>'
      +'</div></div></div>';
    const html='<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+css+'</style></head><body>'+body+'<script>window.onload=function(){window.print();};<\/script></body></html>';
    const w=window.open("","_blank");
    if(w){w.document.write(html);w.document.close();}
  };

  const yazdir=()=>{
    const bugun2 = new Date().toLocaleDateString('tr-TR');
    const CSS2 = '*{margin:0;padding:0;box-sizing:border-box;}@page{size:A4 portrait;margin:0;}html,body{font-family:Arial,Helvetica,sans-serif;background:#fff;width:210mm;}.sayfa{width:210mm;height:297mm;padding:42px 14px;overflow:hidden;}.sayfa+.sayfa{page-break-before:always;}.cerceve{width:100%;height:100%;border:1.5px solid #222;display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box;}.foto-alan{flex:1;min-height:0;background:#eeeeee;display:flex;align-items:center;justify-content:center;overflow:hidden;margin:10px 10px 0 10px;box-sizing:border-box;}.foto{max-width:100%;max-height:100%;object-fit:contain;display:block;}.bilgi{flex-shrink:0;max-height:38%;overflow:hidden;padding:6px 10px 8px 10px;border-top:1px solid #ccc;margin-top:6px;box-sizing:border-box;}.satir{display:flex;padding:1px 0;font-size:11px;line-height:1.35;}.et{width:28mm;flex-shrink:0;color:#555;}.dg{color:#111;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.bold{font-weight:700;}';
    const kartlar = filtered.map(r => {
      const konum2 = KOLON_SLOT_DURUMLAR.includes(r.durum)&&r.panel ? 'K'+r.panel+' / Slot '+r.slot : '';
      const satis2 = r.satis_tarihi ? new Date(r.satis_tarihi).toLocaleDateString('tr-TR') : '';
      return '<div class="sayfa"><div class="cerceve">'
        + '<div class="foto-alan">' + (r.foto_url ? '<img src="'+r.foto_url+'" alt="" class="foto"/>' : '') + '</div>'
        + '<div class="bilgi">'
        + '<div class="satir"><span class="et">Sanatçı</span><span class="dg bold">'+(r.sanatci||'')+'</span></div>'
        + '<div class="satir"><span class="et">Eser Adı</span><span class="dg">'+(r.ad||'')+'</span></div>'
        + '<div class="satir"><span class="et">Durum</span><span class="dg">'+(r.durum||'')+'</span></div>'
        + '<div class="satir"><span class="et">Yıl</span><span class="dg">'+(r.yil||'')+'</span></div>'
        + '<div class="satir"><span class="et">Teknik</span><span class="dg">'+(r.teknik||'')+'</span></div>'
        + '<div class="satir"><span class="et">Materyal</span><span class="dg">'+(r.zemin||'')+'</span></div>'
        + '<div class="satir"><span class="et">Boyut</span><span class="dg">'+(r.boyut ? r.boyut+' cm' : '')+'</span></div>'
        + (konum2 ? '<div class="satir"><span class="et">Konum</span><span class="dg">'+konum2+'</span></div>' : '')
        + (satis2 ? '<div class="satir"><span class="et">Satış Tarihi</span><span class="dg">'+satis2+'</span></div>' : '')
        + '<div class="satir"><span class="et">Notlar</span><span class="dg">'+(r.notlar||'')+'</span></div>'
        + '</div></div></div>';
    }).join('');
    const html2 = '<!DOCTYPE html><html><head><meta charset="utf-8"><style>'+CSS2+'</style></head><body>'+kartlar+'<script>window.onload=function(){window.print();};<\/script></body></html>';
    const w2 = window.open("","_blank");
    if(w2){ w2.document.write(html2); w2.document.close(); }
  };

  const handleSearch=(val)=>{
    setSearch(val);
    gorselTemizle();
    if(val.length>=2){
      setSonAramalar(prev=>{
        const yeni=[val,...prev.filter(s=>s!==val)].slice(0,6);
        localStorage.setItem('sonAramalar',JSON.stringify(yeni));
        return yeni;
      });
    }
  };

  const isAdmin = rol === 'admin';

  // İstatistik verileri
  const istatistikData = useMemo(()=>{
    const durumSay = DURUM_LIST.map(d=>({name:d, sayi:resimler.filter(r=>r.durum===d).length, renk:DURUM_RENK[d]}));
    
    const teknikSay = TEKNIK_LIST.map(t=>({name:t, sayi:resimler.filter(r=>r.teknik===t).length})).filter(x=>x.sayi>0).sort((a,b)=>b.sayi-a.sayi);
    
    const materyalSay = ZEMIN_LIST.map(z=>({name:z, sayi:resimler.filter(r=>r.zemin===z).length})).filter(x=>x.sayi>0).sort((a,b)=>b.sayi-a.sayi);
    
    const sanatciSay = Object.entries(resimler.reduce((acc,r)=>{
      if(r.sanatci){acc[r.sanatci]=(acc[r.sanatci]||0)+1;}
      return acc;
    },{})).map(([name,sayi])=>({name,sayi})).sort((a,b)=>b.sayi-a.sayi).slice(0,10);

    // Aylık ekleme
    const aylik = {};
    resimler.forEach(r=>{
      if(r.olusturma){
        const tarih=new Date(r.olusturma);
        const anahtar=`${tarih.getFullYear()}-${String(tarih.getMonth()+1).padStart(2,'0')}`;
        aylik[anahtar]=(aylik[anahtar]||0)+1;
      }
    });
    const aylikArr = Object.entries(aylik).sort().slice(-12).map(([ay,sayi])=>({
      name:ay.replace(/(\d{4})-(\d{2})/,(_,y,m)=>{const aylar=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];return aylar[parseInt(m)-1]+' '+y.slice(2);}),
      sayi
    }));

    // Satılan aylık
    const satisAylik = {};
    resimler.filter(r=>r.satis_tarihi).forEach(r=>{
      const tarih=new Date(r.satis_tarihi);
      const anahtar=`${tarih.getFullYear()}-${String(tarih.getMonth()+1).padStart(2,'0')}`;
      satisAylik[anahtar]=(satisAylik[anahtar]||0)+1;
    });
    const satisAylikArr = Object.entries(satisAylik).sort().slice(-12).map(([ay,sayi])=>({
      name:ay.replace(/(\d{4})-(\d{2})/,(_,y,m)=>{const aylar=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];return aylar[parseInt(m)-1]+' '+y.slice(2);}),
      sayi
    }));

    // Koleksiyon değer grafiği (yıla göre)
    const yilDeger = {};
    resimler.forEach(r=>{
      if(r.yil&&r.deger){
        yilDeger[r.yil]=(yilDeger[r.yil]||0)+Number(r.deger);
      }
    });
    const yilDegerArr = Object.entries(yilDeger).sort().map(([yil,deger])=>({name:yil,deger}));

    const toplamDeger = resimler.reduce((t,r)=>t+(Number(r.deger)||0),0);

    // Kolon doluluk oranı
    const kolonDoluluk = [...new Set(resimler.filter(r=>KOLON_SLOT_DURUMLAR.includes(r.durum)&&r.panel).map(r=>r.panel))]
      .sort((a,b)=>String(a).localeCompare(String(b)))
      .map(panel=>{
        const eserler=resimler.filter(r=>r.panel===panel&&KOLON_SLOT_DURUMLAR.includes(r.durum));
        return {name:`K${panel}`, dolu:eserler.length};
      });

    // Eksik bilgi raporu
    const eksikBilgi = {
      foto: resimler.filter(r=>!r.foto_url),
      yil: resimler.filter(r=>!r.yil),
      boyut: resimler.filter(r=>!r.boyut),
      teknik: resimler.filter(r=>!r.teknik),
      sanatci: resimler.filter(r=>!r.sanatci),
    };

    // Boyut analizi
    const boyutlar = resimler.filter(r=>r.boyut).map(r=>{
      const m=r.boyut.match(/(\d+)[xX](\d+)/);
      if(!m) return null;
      const w=parseInt(m[1]), h=parseInt(m[2]);
      return {id:r.id, ad:r.ad, sanatci:r.sanatci, boyut:r.boyut, alan:w*h, en:w, boy:h};
    }).filter(Boolean).sort((a,b)=>b.alan-a.alan);
    const enBuyuk = boyutlar.slice(0,5);
    const enKucuk = [...boyutlar].sort((a,b)=>a.alan-b.alan).slice(0,5);
    const ortalamaEn = boyutlar.length ? Math.round(boyutlar.reduce((t,b)=>t+b.en,0)/boyutlar.length) : 0;
    const ortalamaBoy = boyutlar.length ? Math.round(boyutlar.reduce((t,b)=>t+b.boy,0)/boyutlar.length) : 0;

    return {durumSay,teknikSay,materyalSay,sanatciSay,aylikArr,satisAylikArr,yilDegerArr,toplamDeger,kolonDoluluk,eksikBilgi,enBuyuk,enKucuk,ortalamaEn,ortalamaBoy,boyutSayisi:boyutlar.length};
  },[resimler]);

  const T = tema === 'karanlik' ? {
    bg:"#111111", bg2:"#1a1a1a", bg3:"#222222", bg4:"#2a2a2a",
    border:"#2a2a2a", border2:"#3a3a3a", border3:"#4a4a4a",
    yazi:"#f0f0f0", yazi2:"#e8e8e8", yazi3:"#888888", yazi4:"#666666", yazi5:"#555555",
    buton:"#e8e8e8", butonYazi:"#111111",
  } : {
    bg:"#f5f5f5", bg2:"#ffffff", bg3:"#eeeeee", bg4:"#e8e8e8",
    border:"#e0e0e0", border2:"#d0d0d0", border3:"#c0c0c0",
    yazi:"#111111", yazi2:"#222222", yazi3:"#666666", yazi4:"#888888", yazi5:"#999999",
    buton:"#222222", butonYazi:"#ffffff",
  };

  const ss={background:T.bg4,border:`1.5px solid ${T.border2}`,borderRadius:8,padding:"8px 10px",color:T.yazi,fontSize:13,outline:"none",fontFamily:"inherit",cursor:"pointer",height:36,boxSizing:"border-box"};

  if(authKontrol) return <Yukleniyor mesaj="Kontrol ediliyor..."/>;
  if(!kullanici) return <LoginEkrani onGiris={()=>mevcutKullanici().then(setKullanici)}/>;

  return (
    <div style={{minHeight:"100vh",background:T.bg,color:T.yazi,fontFamily:"Arial, Helvetica, sans-serif",overflowX:"hidden"}}>
      <style>{`
        .ic{max-width:1400px;margin:0 auto;}
        body{overflow-x:hidden;}
        .liste-grid{display:grid;grid-template-columns:1fr;gap:9px;}
        .album-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;}
        .kolon-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:12px;}
        .masonry{columns:3;column-gap:8px;}
        .masonry-item{break-inside:avoid;margin-bottom:8px;}
        @media(max-width:767px){.masonry{columns:2;}}
        @media(min-width:1100px){.masonry{columns:5;}}
        .stat-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:7px;margin-bottom:12px;}
        @media(min-width:768px){
          .liste-grid{grid-template-columns:repeat(2,1fr);}
          .album-grid{grid-template-columns:repeat(4,1fr);}
          .kolon-grid{grid-template-columns:repeat(3,1fr);}
        }
        @media(min-width:1100px){
          .liste-grid{grid-template-columns:repeat(3,1fr);}
          .album-grid{grid-template-columns:repeat(6,1fr);}
          .kolon-grid{grid-template-columns:repeat(4,1fr);}
        }
      `}</style>

      <div style={{background:T.bg2,borderBottom:`1px solid ${T.border}`,position:"sticky",top:0,zIndex:10,width:"100%",transition:"all 0.3s"}}>
        <div className="ic" style={{padding:"16px 16px 12px"}}>

          {/* Üst bar */}
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              {/* Hamburger menü */}
              <button onClick={()=>setMenuAcik(true)} style={{background:"none",border:"none",cursor:"pointer",padding:"4px",display:"flex",flexDirection:"column",gap:5,color:T.yazi}}>
                <span style={{display:"block",width:22,height:2,background:T.yazi,borderRadius:2}}/>
                <span style={{display:"block",width:22,height:2,background:T.yazi,borderRadius:2}}/>
                <span style={{display:"block",width:22,height:2,background:T.yazi,borderRadius:2}}/>
              </button>
              <div style={{cursor:"default"}}>
                <div style={{fontSize:20,color:T.yazi,fontWeight:700}}>Eser Arşivi</div>
                <div style={{fontSize:11,color:T.yazi3}}>Depo Yönetim Sistemi</div>
              </div>
            </div>
            <div style={{display:"flex",gap:6,alignItems:"center"}}>

              <button onClick={yazdir} title="Yazdır / PDF" style={{background:T.bg4,border:`1px solid ${T.border2}`,borderRadius:10,padding:"9px 14px",color:T.yazi3,cursor:"pointer",display:"flex",alignItems:"center",gap:5,fontSize:13,fontWeight:600,height:36,boxSizing:"border-box"}}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                <span style={{color:"#e8a020",fontWeight:700,fontSize:15}}>{filtered.length}</span>
              </button>
              {isAdmin&&<button onClick={()=>{setEditingResim(null);setFormOpen(true);}} style={{background:T.buton,border:"none",borderRadius:10,padding:"9px 14px",color:T.butonYazi,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",height:36,boxSizing:"border-box",display:"flex",alignItems:"center"}}>+ Ekle</button>}
            </div>
          </div>



          {/* Arama alanı — arama ikonu açıkken veya normal modda */}
          {(
            <div style={{marginTop:0,position:"relative"}}>
              <input placeholder="Sanatçı, eser veya notlarda ara..."
                value={search}
                onChange={e=>handleSearch(e.target.value)}
                onFocus={()=>setAramaAcik(true)}
                onBlur={()=>setTimeout(()=>setAramaAcik(false),200)}
                autoFocus={false}
                style={{width:"100%",background:T.bg4,border:`1.5px solid ${T.border2}`,borderRadius:10,padding:"9px 14px",color:T.yazi,fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
              {/* Son aramalar dropdown */}
              {aramaAcik&&!search&&sonAramalar.length>0&&(
                <div style={{position:"absolute",top:"100%",left:0,right:0,background:T.bg2,border:`1px solid ${T.border2}`,borderRadius:10,zIndex:20,overflow:"hidden",marginTop:4,boxShadow:"0 4px 20px #0004"}}>
                  <div style={{padding:"8px 14px 4px",fontSize:11,color:T.yazi4}}>Son Aramalar</div>
                  {sonAramalar.map((s,i)=>(
                    <div key={i} onClick={()=>{setSearch(s);setAramaAcik(false);}}
                      style={{padding:"10px 14px",cursor:"pointer",fontSize:14,color:T.yazi,display:"flex",alignItems:"center",gap:8,borderTop:`1px solid ${T.border}`}}
                      onMouseEnter={e=>e.currentTarget.style.background=T.bg3}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg>
                      {s}
                    </div>
                  ))}
                  <div onClick={()=>{setSonAramalar([]);localStorage.removeItem('sonAramalar');}}
                    style={{padding:"8px 14px",cursor:"pointer",fontSize:12,color:T.yazi4,borderTop:`1px solid ${T.border}`,textAlign:"center"}}
                    onMouseEnter={e=>e.currentTarget.style.color=T.yazi}
                    onMouseLeave={e=>e.currentTarget.style.color=T.yazi4}>
                    Geçmişi Temizle
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Görsel arama + filtreler — küçük modda gizle */}
          <>
              <div style={{display:"flex",gap:7,overflowX:"auto",paddingBottom:6,marginTop:10}}>
                {gorselSrc?(
                  <button onClick={gorselTemizle} style={{...ss,background:T.buton,color:T.butonYazi,display:"flex",alignItems:"center",gap:5,whiteSpace:"nowrap",flexShrink:0}}>
                    <img src={gorselSrc} alt="" style={{width:18,height:18,borderRadius:3,objectFit:"cover"}}/>
                    {gorselIslem?"Aranıyor...":"Görsel ✕"}
                  </button>
                ):(
                  <label style={{...ss,display:"flex",alignItems:"center",gap:5,cursor:"pointer",whiteSpace:"nowrap",flexShrink:0}}>
                    {IK.gorsel} Görsel Ara
                    <input type="file" accept="image/*" style={{display:"none"}} onChange={e=>{
                      const f=e.target.files[0];if(!f)return;
                      const rd=new FileReader();rd.onload=ev=>{setGorselSrc(ev.target.result);handleGorselAra(ev.target.result);};rd.readAsDataURL(f);
                    }}/>
                  </label>
                )}
                <select value={siralama} onChange={e=>setSiralama(e.target.value)} style={{...ss,minWidth:130}}>
                  <option value="sanatci_az">Sanatçı A→Z</option>
                  <option value="sanatci_za">Sanatçı Z→A</option>
                  <option value="ad_az">Eser Adı A→Z</option>
                  <option value="yil_eski">Eskiden Yeniye</option>
                  <option value="yil_yeni">Yeniden Eskiye</option>
                  <option value="son_eklenen">Son Eklenen</option>
                  <option value="son_guncellenen">Son Güncellenen</option>
                </select>
                <select value={filterDurum} onChange={e=>setFilterDurum(e.target.value)} style={ss}>
                  <option value="">Tüm Durumlar</option>
                  {DURUM_LIST.map(d=><option key={d}>{d}</option>)}
                </select>
                <input placeholder="Boyut..." value={filterBoyut} onChange={e=>setFilterBoyut(e.target.value)} style={{...ss,width:90,flexShrink:0}}/>
                <select value={filterTeknik} onChange={e=>setFilterTeknik(e.target.value)} style={ss}>
                  <option value="">Tüm Teknikler</option>
                  {TEKNIK_LIST.map(t=><option key={t}>{t}</option>)}
                </select>
                <select value={filterZemin} onChange={e=>setFilterZemin(e.target.value)} style={ss}>
                  <option value="">Tüm Materyaller</option>
                  {ZEMIN_LIST.map(z=><option key={z}>{z}</option>)}
                </select>
                <select value={filterYil} onChange={e=>setFilterYil(e.target.value)} style={ss}>
                  <option value="">Tüm Yıllar</option>
                  {yillar.map(y=><option key={y} value={y}>{y}</option>)}
                </select>
                <select value={filterPanel} onChange={e=>setFilterPanel(e.target.value)} style={ss}>
                  <option value="">Tüm Kolonlar</option>
                  {paneller.map(p=><option key={p} value={p}>K{p}</option>)}
                </select>
                <button onClick={()=>setFilterFavori(f=>!f)} style={{...ss,background:filterFavori?"#f59e0b":T.bg4,border:`1px solid ${filterFavori?"#f59e0b":T.border2}`,color:filterFavori?"#111111":T.yazi3,whiteSpace:"nowrap",display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill={filterFavori?"#111111":"none"} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  Favoriler
                </button>
                <button onClick={()=>setGelismisAcik(true)} style={{...ss,background:gelismis.yilMin||gelismis.yilMax||gelismis.durumlar.length||gelismis.teknikler.length||gelismis.materyaller.length?T.buton:T.bg4,color:gelismis.yilMin||gelismis.yilMax||gelismis.durumlar.length||gelismis.teknikler.length||gelismis.materyaller.length?T.butonYazi:T.yazi3,whiteSpace:"nowrap",display:"flex",alignItems:"center",justifyContent:"center",gap:5}}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="4" y1="6" x2="20" y2="6"/><line x1="8" y1="12" x2="20" y2="12"/><line x1="12" y1="18" x2="20" y2="18"/><circle cx="2" cy="6" r="1" fill="currentColor"/><circle cx="6" cy="12" r="1" fill="currentColor"/><circle cx="10" cy="18" r="1" fill="currentColor"/></svg>
                  Gelişmiş
                </button>
              </div>
              {(filterDurum||filterPanel||filterTeknik||filterYil||filterBoyut||filterZemin||filterFavori||gelismis.yilMin||gelismis.yilMax||gelismis.durumlar.length>0||gelismis.teknikler.length>0)&&(
                  <button onClick={()=>{setFilterDurum("");setFilterPanel("");setFilterTeknik("");setFilterYil("");setFilterBoyut("");setFilterZemin("");setFilterFavori(false);setGelismis({yilMin:"",yilMax:"",boyutMin:"",boyutMax:"",durumlar:[],teknikler:[],materyaller:[]});}}
                  style={{marginTop:6,background:"#2d1515",border:"1px solid #ef4444",borderRadius:8,padding:"6px 14px",color:"#ef4444",fontSize:12,cursor:"pointer",fontFamily:"inherit",fontWeight:600}}>
                  ✕ Filtreleri Temizle
                </button>
              )}
            </>
        </div>
      </div>

      <div className="ic" style={{padding:"12px 16px 32px"}}>
        <div style={{display:"flex",margin:"12px 0",background:T.bg2,borderRadius:10,padding:4,border:`1px solid ${T.border}`}}>
          {[["liste","Liste"],["album","Albüm"],["panel","Kolon"]].map(([v,l])=>(
            <button key={v} onClick={()=>setView(v)} style={{flex:1,padding:"8px",borderRadius:8,border:"none",background:view===v?T.buton:"transparent",color:view===v?T.butonYazi:T.yazi3,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit",transition:"all 0.2s"}}>{l}</button>
          ))}
        </div>

        {veriYukleniyor&&<Yukleniyor mesaj="Eserler yükleniyor..."/>}

        {!veriYukleniyor&&view==="panel"&&(
          <div>
            <div style={{fontSize:12,color:"#666666",marginBottom:12}}>{paneller.length} kolon</div>
            <div className="kolon-grid">
              {paneller.map(p=>(
                <KolonKarti key={p} panelNo={p}
                  resimler={resimler.filter(r=>r.panel===p&&KOLON_SLOT_DURUMLAR.includes(r.durum))}
                  onSelect={pNo=>{setFilterPanel(pNo.toString());setView("liste");}}/>
              ))}
            </div>
          </div>
        )}

        {!veriYukleniyor&&view==="album"&&(
          <div>
            <div style={{fontSize:12,color:T.yazi3,marginBottom:12}}>{filtered.length} eser</div>
            <div className="masonry">
              {filtered.map((r,i)=>(
                <div key={r.id} className="masonry-item" onClick={()=>{setAlbumStart(i);setAlbumAcik(true);}}
                  style={{borderRadius:8,overflow:"hidden",cursor:"pointer",background:T.bg3,border:`1px solid ${T.border}`,position:"relative"}}>
                  {r.foto_url
                    ?<img src={r.foto_url} alt={r.ad} style={{width:"100%",display:"block",objectFit:"cover"}}/>
                    :<div style={{aspectRatio:"1",display:"flex",alignItems:"center",justifyContent:"center",opacity:0.3}}>{IK.resim}</div>}
                  <div style={{position:"absolute",bottom:0,left:0,right:0,background:"linear-gradient(transparent,#000c)",padding:"20px 8px 6px"}}>
                    <div style={{fontSize:11,color:"#fff",fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.sanatci}</div>
                    {r.durum!=="Depoda"&&<Badge durum={r.durum}/>}
                  </div>
                  {r.favori&&<div style={{position:"absolute",top:7,right:7}}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                  </div>}
                </div>
              ))}
            </div>
          </div>
        )}

        {!veriYukleniyor&&view==="liste"&&(
          <div>
            <div style={{fontSize:12,color:"#666666",marginBottom:10}}>
              {gorselSonuc&&"Görsel benzerlik — "}{filtered.length} eser
            </div>
            {filtered.length===0?(
              <div style={{textAlign:"center",padding:"48px 0",color:"#555555"}}>
                <div style={{marginBottom:12,opacity:0.3}}>{IK.resim}</div>
                <div>Sonuç bulunamadı</div>
              </div>
            ):(
              <div className="liste-grid">
                {filtered.map(r=>(
                  <div key={r.id} onClick={()=>setDetailResim(r)} style={{background:T.bg3,border:`1.5px solid ${T.border2}`,borderRadius:12,padding:"12px",cursor:"pointer",borderLeft:`3px solid ${DURUM_RENK[r.durum]||"#666666"}`,display:"flex",gap:12,alignItems:"flex-start",transition:"border-color 0.15s"}}
                    onMouseEnter={e=>e.currentTarget.style.borderColor=T.yazi2}
                    onMouseLeave={e=>{e.currentTarget.style.borderTopColor=T.border2;e.currentTarget.style.borderRightColor=T.border2;e.currentTarget.style.borderBottomColor=T.border2;e.currentTarget.style.borderLeftColor=DURUM_RENK[r.durum]||"#666666";}}>
                    <div style={{width:64,height:64,borderRadius:8,flexShrink:0,background:T.bg4,border:`1px solid ${T.border2}`,overflow:"hidden",display:"flex",alignItems:"center",justifyContent:"center"}}>
                      {r.foto_url?<img src={r.foto_url} alt={r.ad} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span style={{opacity:0.4}}>{IK.resim}</span>}
                    </div>
                    <div style={{flex:1,minWidth:0,overflow:"hidden"}}>
                      {/* Satır 1: sanatçı + favori */}
                      <div style={{display:"flex",alignItems:"flex-start",gap:4,marginBottom:2}}>
                        <div style={{flex:1,minWidth:0}}>
                          <span style={{fontSize:14,color:T.yazi,fontWeight:700,display:"block",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.sanatci}</span>
                        </div>
                        {isAdmin&&<button onClick={e=>{e.stopPropagation();const yeni={...r,favori:!r.favori};eserGuncelle(r.id,yeni).then(()=>setResimler(rs=>rs.map(x=>x.id===r.id?{...x,favori:!x.favori}:x)));}} style={{background:"none",border:"none",cursor:"pointer",padding:"1px",flexShrink:0,display:"flex",alignItems:"center"}}>
                          <svg width="14" height="14" viewBox="0 0 24 24" fill={r.favori?"#f59e0b":"none"} stroke={r.favori?"#f59e0b":T.yazi4} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>
                        </button>}
                      </div>
                      {/* Satır 2: eser adı */}
                      {r.ad&&<div style={{fontSize:11,color:T.yazi3,marginBottom:3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>— {r.ad}</div>}
                      {/* Satır 3: yıl, teknik, boyut + durum rozeti */}
                      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:4,flexWrap:"nowrap"}}>
                        <div style={{fontSize:11,color:T.yazi3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",flex:1,minWidth:0}}>
                          {[r.yil,r.teknik,r.boyut].filter(Boolean).join(", ")}
                        </div>
                        <div style={{display:"flex",gap:5,alignItems:"center",flexShrink:0}}>
                          <Badge durum={r.durum}/>
                          {KOLON_SLOT_DURUMLAR.includes(r.durum)&&r.panel&&(
                            <span style={{background:T.bg4,border:`1px solid ${T.border2}`,borderRadius:20,padding:"2px 8px",fontSize:11,color:T.yazi2,whiteSpace:"nowrap"}}>K{r.panel}/{r.slot}</span>
                          )}
                        </div>
                      </div>
                      {/* Satır 4: notlar */}
                      {r.notlar&&<div style={{marginTop:3,fontSize:11,color:T.yazi4,fontStyle:"italic",overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>"{r.notlar}"</div>}
                      {gorselSonuc&&<div style={{marginTop:3,fontSize:11,color:"#aaaaaa"}}>Benzerlik: %{Math.round((r._skor||0)*100)}</div>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ── Yan Menü (Drawer) ── */}
      {menuAcik&&(
        <>
          {/* Overlay */}
          <div onClick={()=>setMenuAcik(false)} style={{position:"fixed",inset:0,background:"#0007",zIndex:400}}/>
          {/* Panel */}
          <div style={{position:"fixed",top:0,left:0,bottom:0,width:280,background:T.bg2,zIndex:401,display:"flex",flexDirection:"column",boxShadow:"4px 0 24px #0005",fontFamily:"Arial, Helvetica, sans-serif"}}>
            {/* Menü başlık */}
            <div style={{padding:"20px 20px 16px",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
              <div>
                <div style={{fontSize:18,fontWeight:700,color:T.yazi}}>Eser Arşivi</div>
                <div style={{fontSize:11,color:T.yazi3,marginTop:2}}>{kullanici?.email}</div>
              </div>
              <button onClick={()=>setMenuAcik(false)} style={{background:"none",border:"none",color:T.yazi3,fontSize:22,cursor:"pointer"}}>✕</button>
            </div>

            {/* Menü öğeleri */}
            <div style={{flex:1,overflowY:"auto",padding:"12px 0"}}>

              {/* İstatistikler */}
              <div onClick={()=>{setIstatistikAcik(true);setMenuAcik(false);}}
                style={{display:"flex",alignItems:"center",gap:14,padding:"13px 20px",cursor:"pointer",borderBottom:`1px solid ${T.border}`}}
                onMouseEnter={e=>e.currentTarget.style.background=T.bg3}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={T.yazi3} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
                <div>
                  <div style={{fontSize:14,color:T.yazi,fontWeight:600}}>İstatistik & Raporlar</div>
                  <div style={{fontSize:11,color:T.yazi3}}>Koleksiyon analizi</div>
                </div>
              </div>

              {/* Tema */}
              <div onClick={()=>{const t=tema==="karanlik"?"aydinlik":"karanlik";setTema(t);localStorage.setItem("tema",t);}}
                style={{display:"flex",alignItems:"center",gap:14,padding:"13px 20px",cursor:"pointer",borderBottom:`1px solid ${T.border}`}}
                onMouseEnter={e=>e.currentTarget.style.background=T.bg3}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <span style={{display:"flex",alignItems:"center",color:T.yazi3}}>{tema==="karanlik"?(<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>):(<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1111.21 3a7 7 0 009.79 9.79z"/></svg>)}</span>
                <div>
                  <div style={{fontSize:14,color:T.yazi,fontWeight:600}}>{tema==="karanlik"?"Aydınlık Mod":"Karanlık Mod"}</div>
                  <div style={{fontSize:11,color:T.yazi3}}>Tema değiştir</div>
                </div>
              </div>

              {/* CSV İndir */}
              <div onClick={()=>{csvIndir();setMenuAcik(false);}}
                style={{display:"flex",alignItems:"center",gap:14,padding:"13px 20px",cursor:"pointer",borderBottom:`1px solid ${T.border}`}}
                onMouseEnter={e=>e.currentTarget.style.background=T.bg3}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={T.yazi3} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>
                <div>
                  <div style={{fontSize:14,color:T.yazi,fontWeight:600}}>CSV İndir</div>
                  <div style={{fontSize:11,color:T.yazi3}}>Tüm eserleri dışa aktar</div>
                </div>
              </div>


              {/* İşlem Geçmişi — sadece admin */}
              {isAdmin&&(
                <div onClick={()=>{setLogAcik(true);setMenuAcik(false);}}
                  style={{display:"flex",alignItems:"center",gap:14,padding:"13px 20px",cursor:"pointer",borderBottom:`1px solid ${T.border}`}}
                  onMouseEnter={e=>e.currentTarget.style.background=T.bg3}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={T.yazi3} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 12h6M9 16h4M7 4H4a2 2 0 00-2 2v14a2 2 0 002 2h16a2 2 0 002-2V6a2 2 0 00-2-2h-3"/><rect x="7" y="2" width="10" height="4" rx="1"/></svg>
                  <div>
                    <div style={{fontSize:14,color:T.yazi,fontWeight:600}}>İşlem Geçmişi</div>
                    <div style={{fontSize:11,color:T.yazi3}}>Kim ne yaptı</div>
                  </div>
                </div>
              )}

              {/* Sergiler */}
              <div onClick={()=>{setSergilerAcik(true);setMenuAcik(false);}}
                style={{display:"flex",alignItems:"center",gap:14,padding:"13px 20px",cursor:"pointer",borderBottom:`1px solid ${T.border}`}}
                onMouseEnter={e=>e.currentTarget.style.background=T.bg3}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={T.yazi3} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                <div>
                  <div style={{fontSize:14,color:T.yazi,fontWeight:600}}>Sergiler</div>
                  <div style={{fontSize:11,color:T.yazi3}}>Sergi yönetimi</div>
                </div>
              </div>
            </div>

            {/* Çıkış — altta */}
            <div onClick={cikisYap} style={{display:"flex",alignItems:"center",gap:14,padding:"16px 20px",cursor:"pointer",borderTop:`1px solid ${T.border}`}}
              onMouseEnter={e=>e.currentTarget.style.background=T.bg3}
              onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4M16 17l5-5-5-5M21 12H9"/></svg>
              <div style={{fontSize:14,color:"#ef4444",fontWeight:600}}>Çıkış Yap</div>
            </div>
          </div>
        </>
      )}

      {/* Sergi büyük fotoğraf overlay */}
      {buyukSergiFoto&&(
        <div style={{position:"fixed",inset:0,background:"#000e",zIndex:600,display:"flex",alignItems:"center",justifyContent:"center"}}
          onClick={()=>setBuyukSergiFoto(null)}>
          <button onClick={e=>{e.stopPropagation();setBuyukSergiFoto(null);}} style={{position:"absolute",top:16,right:16,background:"#000000aa",border:"1px solid #ffffff33",borderRadius:10,padding:"8px 14px",color:"#fff",fontSize:14,fontWeight:600,cursor:"pointer",zIndex:1}}>✕</button>
          <img src={buyukSergiFoto} alt="" style={{maxWidth:"92vw",maxHeight:"88vh",objectFit:"contain",borderRadius:8}} onClick={e=>e.stopPropagation()}/>
        </div>
      )}

      {/* ── Sergiler Modal ── */}
      {sergilerAcik&&(
        <div style={{position:"fixed",inset:0,background:"#000c",zIndex:400,display:"flex",alignItems:"stretch",justifyContent:"flex-end",fontFamily:"Arial, Helvetica, sans-serif"}}>
          <div style={{background:T.bg,width:"100%",maxWidth:640,overflowY:"auto",boxShadow:"-4px 0 24px #0006",display:"flex",flexDirection:"column"}}>

            {/* Başlık */}
            <div style={{padding:"20px 24px 16px",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:T.bg,zIndex:1}}>
              <div style={{fontSize:20,fontWeight:700,color:T.yazi}}>Sergiler</div>
              <div style={{display:"flex",gap:8}}>
                {isAdmin&&<button onClick={()=>{setEditingSergi(null);setSergiFormAcik(true);}} style={{background:T.buton,border:"none",borderRadius:10,padding:"8px 16px",color:T.butonYazi,fontSize:13,fontWeight:600,cursor:"pointer",fontFamily:"inherit"}}>+ Yeni Sergi</button>}
                <button onClick={()=>{setSergilerAcik(false);setAktifSergi(null);}} style={{background:"none",border:"none",color:T.yazi3,fontSize:24,cursor:"pointer"}}>✕</button>
              </div>
            </div>

            <div style={{padding:"16px 24px",flex:1}}>
              {sergiler.length===0?(
                <div style={{textAlign:"center",padding:"60px 0",color:T.yazi4}}>
                  <div style={{fontSize:40,marginBottom:12,opacity:0.3}}>🖼</div>
                  <div>Henüz sergi eklenmemiş</div>
                  {isAdmin&&<div style={{fontSize:12,marginTop:8,color:T.yazi4}}>+ Yeni Sergi butonuyla başlayın</div>}
                </div>
              ):sergiler.map(s=>{
                const eserSayisi=(sergiEserMap[s.id]||[]).length;
                const acik = aktifSergi===s.id;
                const sergiResimler = (sergiEserMap[s.id]||[]).map(eid=>resimler.find(r=>r.id===eid)).filter(Boolean);
                return (
                  <div key={s.id} style={{background:T.bg2,borderRadius:12,border:`1px solid ${T.border}`,marginBottom:12,overflow:"hidden"}}>
                    {/* Sergi başlık */}
                    <div onClick={()=>setAktifSergi(acik?null:s.id)} style={{padding:"12px 16px",cursor:"pointer"}}
                      onMouseEnter={e=>e.currentTarget.style.background=T.bg3}
                      onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                      {/* Satır 1: Sergi ismi */}
                      <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:3}}>{s.ad}</div>
                      {/* Satır 2: Mekan + Tarih (kısa yıl) */}
                      <div style={{fontSize:12,color:T.yazi3,marginBottom:6,display:"flex",gap:10,flexWrap:"wrap"}}>
                        {s.mekan&&<span>📍 {s.mekan}</span>}
                        {s.baslangic&&<span>📅 {new Date(s.baslangic).toLocaleDateString("tr-TR").replace(/\/\d{2}(\d{2})$/,"/$1")}{s.bitis?" — "+new Date(s.bitis).toLocaleDateString("tr-TR").replace(/\/\d{2}(\d{2})$/,"/$1"):""}</span>}
                      </div>
                      {/* Satır 3: Eser sayısı + butonlar */}
                      <div style={{display:"flex",alignItems:"center",gap:6}} onClick={e=>e.stopPropagation()}>
                        <span style={{fontSize:12,color:T.yazi2,fontWeight:600,flex:1}}>{eserSayisi} eser</span>
                        {/* Print */}
                        <button onClick={e=>{e.stopPropagation();
                          const tarihStr = s.baslangic ? new Date(s.baslangic).toLocaleDateString("tr-TR")+(s.bitis?" — "+new Date(s.bitis).toLocaleDateString("tr-TR"):"") : "";
                          let html='<!DOCTYPE html><html><head><meta charset="utf-8"><style>'
                            +'*{margin:0;padding:0;box-sizing:border-box;}@page{size:A4 portrait;margin:0;}html,body{font-family:Arial,Helvetica,sans-serif;background:#fff;width:210mm;}'
                            +'.sayfa{width:210mm;padding:12mm 14mm;}.sayfa+.sayfa{page-break-before:always;}'
                            +'.baslik-alan{border-bottom:2px solid #111;padding-bottom:7px;margin-bottom:10px;}'
                            +'.baslik-satir{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:3px;}'
                            +'.form-baslik{font-size:17px;font-weight:700;color:#111;letter-spacing:0.5px;}'
                            +'.toplam{font-size:17px;font-weight:700;color:#111;}'
                            +'.sergi-ad{font-size:12px;font-weight:700;color:#333;margin-bottom:2px;}'
                            +'.sergi-meta{font-size:10px;color:#888;display:flex;gap:16px;flex-wrap:wrap;}'
                            +'.liste{display:flex;flex-direction:column;gap:8px;}'
                            +'.kunye{display:flex;gap:12px;padding:8px 0;border-bottom:1px solid #e8e8e8;align-items:flex-start;}'
                            +'.kunye:last-child{border-bottom:none;}'
                            +'.foto-kutu{width:135px;height:135px;flex-shrink:0;background:#f0f0f0;border-radius:4px;display:flex;align-items:center;justify-content:center;overflow:hidden;}'
                            +'.foto{width:100%;height:100%;object-fit:contain;display:block;}'
                            +'.foto-yok{font-size:9px;color:#aaa;text-align:center;padding:4px;}'
                            +'.bilgi{flex:1;min-width:0;padding-top:4px;}'
                            +'.satir{display:flex;font-size:10px;line-height:1.6;}'
                            +'.et{width:22mm;flex-shrink:0;color:#999;}'
                            +'.dg{color:#111;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}'
                            +'.bold{font-weight:700;font-size:11px;}'
                            +'</style></head><body>';
                          const gruplar=[];
                          for(let i=0;i<sergiResimler.length;i+=6) gruplar.push(sergiResimler.slice(i,i+6));
                          gruplar.forEach((grup,gi)=>{
                            html+='<div class="sayfa">';
                            if(gi===0){
                              html+='<div class="baslik-alan">'
                                +'<div class="baslik-satir"><div class="form-baslik">ESER TESLİM FORMU</div><div class="toplam">Toplam: '+sergiResimler.length+' eser</div></div>'
                                +'<div class="sergi-ad">'+s.ad+'</div>'
                                +'<div class="sergi-meta">'+(s.mekan?'<span>📍 '+s.mekan+'</span>':'')+(tarihStr?'<span>📅 '+tarihStr+'</span>':'')+(s.notlar?'<span>'+s.notlar+'</span>':'')+'</div></div>';
                            } else {
                              html+='<div class="baslik-alan"><div class="baslik-satir"><div class="form-baslik">ESER TESLİM FORMU</div><div class="toplam">Toplam: '+sergiResimler.length+' eser</div></div><div class="sergi-ad">'+s.ad+' (devam)</div></div>';
                            }
                            html+='<div class="liste">'+grup.map(r=>'<div class="kunye">'
                              +'<div class="foto-kutu">'+(r.foto_url?'<img src="'+r.foto_url+'" alt="" class="foto"/>':'<div class="foto-yok">Görsel<br/>Yok</div>')+'</div>'
                              +'<div class="bilgi">'
                              +'<div class="satir"><span class="et">Sanatçı</span><span class="dg bold">'+(r.sanatci||'')+'</span></div>'
                              +'<div class="satir"><span class="et">Eser Adı</span><span class="dg">'+(r.ad||'')+'</span></div>'
                              +'<div class="satir"><span class="et">Yıl</span><span class="dg">'+(r.yil||'')+'</span></div>'
                              +'<div class="satir"><span class="et">Teknik</span><span class="dg">'+(r.teknik||'')+'</span></div>'
                              +'<div class="satir"><span class="et">Materyal</span><span class="dg">'+(r.zemin||'')+'</span></div>'
                              +'<div class="satir"><span class="et">Boyut</span><span class="dg">'+(r.boyut?r.boyut+' cm':'')+'</span></div>'
                              +'<div class="satir"><span class="et">Durum</span><span class="dg">'+(r.durum||'')+'</span></div>'
                              +'</div></div>').join('')+'</div>';
                            html+='</div>';
                          });
                          html+='<script>window.onload=function(){window.print();};<\/script></body></html>';
                          const w=window.open("","_blank");
                          if(w){w.document.write(html);w.document.close();}
                        }} style={{background:"none",border:`1px solid ${T.border2}`,borderRadius:8,padding:"5px 8px",color:T.yazi3,cursor:"pointer",display:"flex",alignItems:"center"}} title="Eser Teslim Formu">
                          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
                        </button>
                        {isAdmin&&<button onClick={e=>{e.stopPropagation();setEditingSergi(s);setSergiFormAcik(true);}} style={{background:"none",border:"none",color:T.yazi3,cursor:"pointer",padding:4}}>
                          {IK.duzenle}
                        </button>}
                        {isAdmin&&<button onClick={e=>{e.stopPropagation();if(window.confirm(s.ad+" silinsin mi?")){sergiSil(s.id).then(()=>{setSergiler(sg=>sg.filter(x=>x.id!==s.id));setSergiEserMap(m=>{const n={...m};delete n[s.id];return n;});});}}} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",padding:4}}>
                          {IK.sil}
                        </button>}
                        <span onClick={e=>{e.stopPropagation();setAktifSergi(acik?null:s.id);}} style={{color:T.yazi3,fontSize:14,cursor:"pointer",padding:4}}>{acik?"▲":"▼"}</span>
                      </div>
                    </div>

                    {/* Sergi detay — açıksa */}
                    {acik&&(
                      <div style={{borderTop:`1px solid ${T.border}`,padding:"12px 16px"}}>
                        {s.notlar&&<div style={{fontSize:12,color:T.yazi3,marginBottom:12,fontStyle:"italic"}}>"{s.notlar}"</div>}

                        {/* Eser listesi */}
                        {sergiResimler.length>0&&(
                          <div style={{marginBottom:12}}>
                            <div style={{fontSize:12,color:T.yazi3,marginBottom:8,fontWeight:600}}>Sergideki Eserler ({sergiResimler.length})</div>
                            {sergiResimler.map(r=>(
                              <div key={r.id} style={{display:"flex",alignItems:"flex-start",gap:10,padding:"8px 0",borderBottom:`1px solid ${T.border}`}}>
                                {/* Fotoğraf — tıklayınca büyür */}
                                <div onClick={()=>r.foto_url&&setBuyukSergiFoto(r.foto_url)}
                                  style={{width:56,height:56,borderRadius:6,overflow:"hidden",background:T.bg3,flexShrink:0,display:"flex",alignItems:"center",justifyContent:"center",cursor:r.foto_url?"zoom-in":"default"}}>
                                  {r.foto_url?<img src={r.foto_url} alt={r.ad} style={{width:"100%",height:"100%",objectFit:"cover"}}/>:<span style={{opacity:0.4,fontSize:14}}>{IK.resim}</span>}
                                </div>
                                {/* Bilgiler — max yükseklik foto ile aynı */}
                                <div style={{flex:1,minWidth:0,maxHeight:56,overflow:"hidden",display:"flex",flexDirection:"column",justifyContent:"space-between"}}>
                                  <div style={{fontSize:13,color:T.yazi,fontWeight:600,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{r.sanatci}</div>
                                  <div style={{fontSize:11,color:T.yazi3,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}}>{[r.ad,r.yil,r.boyut?r.boyut+" cm":null].filter(Boolean).join(" · ")}</div>
                                  <div><Badge durum={r.durum}/></div>
                                </div>
                                {isAdmin&&<button onClick={()=>sergiEserKaldir(s.id,r.id).then(()=>setSergiEserMap(m=>({...m,[s.id]:(m[s.id]||[]).filter(id=>id!==r.id)})))} style={{background:"none",border:"none",color:"#ef4444",cursor:"pointer",padding:4,flexShrink:0,alignSelf:"center"}}>
                                  {IK.sil}
                                </button>}
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Eser ekle — arama + önizleme */}
                        {isAdmin&&(
                          <div>
                            <div style={{fontSize:12,color:T.yazi3,marginBottom:6,fontWeight:600}}>Eser Ekle</div>
                            <SergiEserArama
                              resimler={resimler.filter(r=>!(sergiEserMap[s.id]||[]).includes(r.id))}
                              onSec={r=>sergiEserEkle(s.id,r.id).then(()=>setSergiEserMap(m=>({...m,[s.id]:[...(m[s.id]||[]),r.id]})))}
                              T={T} ss={ss}
                            />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Sergi Form Modal ── */}
      {sergiFormAcik&&(
        <div style={{position:"fixed",inset:0,background:"#000b",zIndex:500,display:"flex",alignItems:"center",justifyContent:"center",padding:16,fontFamily:"Arial, Helvetica, sans-serif"}} onClick={e=>e.target===e.currentTarget&&setSergiFormAcik(false)}>
          <div style={{background:T.bg2,borderRadius:16,width:"100%",maxWidth:480,padding:"24px 20px 28px",border:`1.5px solid ${T.border2}`}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <span style={{fontSize:18,color:T.yazi,fontWeight:700}}>{editingSergi?"Sergi Düzenle":"Yeni Sergi"}</span>
              <button onClick={()=>setSergiFormAcik(false)} style={{background:"none",border:"none",color:T.yazi3,fontSize:22,cursor:"pointer"}}>✕</button>
            </div>
            {[{label:"Sergi Adı *",key:"ad"},{label:"Mekan",key:"mekan"}].map(({label,key})=>(
              <div key={key} style={{marginBottom:14}}>
                <label style={{display:"block",fontSize:12,color:T.yazi3,marginBottom:4}}>{label}</label>
                <input type="text" defaultValue={editingSergi?.[key]||""} id={"sf_"+key}
                  style={{width:"100%",background:T.bg4,border:`1.5px solid ${T.border2}`,borderRadius:8,padding:"10px 12px",color:T.yazi,fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit"}}/>
              </div>
            ))}
            <div style={{display:"flex",gap:12,marginBottom:14}}>
              {[{label:"Başlangıç",key:"baslangic"},{label:"Bitiş",key:"bitis"}].map(({label,key})=>(
                <div key={key} style={{flex:1,minWidth:0}}>
                  <label style={{display:"block",fontSize:12,color:T.yazi3,marginBottom:4}}>{label}</label>
                  <input type="date" defaultValue={editingSergi?.[key]||""} id={"sf_"+key}
                    style={{width:"100%",background:T.bg4,border:`1.5px solid ${T.border2}`,borderRadius:8,padding:"10px 6px",color:T.yazi,fontSize:12,outline:"none",boxSizing:"border-box",fontFamily:"inherit",appearance:"none",WebkitAppearance:"none"}}/>
                </div>
              ))}
            </div>
            <div style={{marginBottom:20}}>
              <label style={{display:"block",fontSize:12,color:T.yazi3,marginBottom:4}}>Notlar</label>
              <textarea defaultValue={editingSergi?.notlar||""} id="sf_notlar" rows={3}
                style={{width:"100%",background:T.bg4,border:`1.5px solid ${T.border2}`,borderRadius:8,padding:"10px 12px",color:T.yazi,fontSize:14,outline:"none",boxSizing:"border-box",fontFamily:"inherit",resize:"vertical"}}/>
            </div>
            <button onClick={()=>{
              const ad=document.getElementById("sf_ad").value.trim();
              if(!ad) return alert("Sergi adı gerekli");
              const veri={
                ad,
                mekan:document.getElementById("sf_mekan").value.trim()||null,
                baslangic:document.getElementById("sf_baslangic").value||null,
                bitis:document.getElementById("sf_bitis").value||null,
                notlar:document.getElementById("sf_notlar").value.trim()||null,
              };
              if(editingSergi){
                sergiGuncelle(editingSergi.id,veri).then(g=>{setSergiler(sg=>sg.map(x=>x.id===g.id?g:x));setSergiFormAcik(false);setEditingSergi(null);});
              } else {
                sergiEkle(veri).then(g=>{setSergiler(sg=>[g,...sg]);setSergiFormAcik(false);});
              }
            }} style={{width:"100%",background:T.buton,border:"none",borderRadius:10,padding:13,color:T.butonYazi,fontSize:15,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
              {editingSergi?"Güncelle":"Oluştur"}
            </button>
          </div>
        </div>
      )}

      {/* ── İstatistik & Raporlar Modal ── */}
      {istatistikAcik&&(
        <div style={{position:"fixed",inset:0,background:"#000c",zIndex:400,display:"flex",alignItems:"stretch",justifyContent:"flex-end",fontFamily:"Arial, Helvetica, sans-serif"}}>
          <div style={{background:T.bg,width:"100%",maxWidth:720,overflowY:"auto",boxShadow:"-4px 0 24px #0006"}}>
            {/* Başlık */}
            <div style={{padding:"20px 24px 16px",borderBottom:`1px solid ${T.border}`,display:"flex",justifyContent:"space-between",alignItems:"center",position:"sticky",top:0,background:T.bg,zIndex:1}}>
              <div style={{fontSize:20,fontWeight:700,color:T.yazi}}>İstatistik & Raporlar</div>
              <button onClick={()=>setIstatistikAcik(false)} style={{background:"none",border:"none",color:T.yazi3,fontSize:24,cursor:"pointer"}}>✕</button>
            </div>

            <div style={{padding:"20px 24px"}}>

              {/* Özet kartlar */}
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:28}}>
                <div style={{background:T.bg2,borderRadius:12,padding:"14px 12px",textAlign:"center",border:`1px solid ${T.border}`,borderTop:"3px solid #e8e8e8",gridColumn:"1/-1"}}>
                  <div style={{fontSize:28,fontWeight:700,color:T.yazi}}>{resimler.length}</div>
                  <div style={{fontSize:12,color:T.yazi3,marginTop:2}}>Toplam Eser</div>
                </div>
                {istatistikData.durumSay.map(d=>(
                  <div key={d.name} style={{background:T.bg2,borderRadius:12,padding:"14px 12px",textAlign:"center",border:`1px solid ${T.border}`,borderTop:`3px solid ${d.renk}`}}>
                    <div style={{fontSize:24,fontWeight:700,color:d.renk}}>{d.sayi}</div>
                    <div style={{fontSize:12,color:T.yazi3,marginTop:2}}>{d.name}</div>
                  </div>
                ))}
                {istatistikData.toplamDeger>0&&(
                  <div style={{background:T.bg2,borderRadius:12,padding:"14px 12px",textAlign:"center",border:`1px solid ${T.border}`,borderTop:"3px solid #c8a96e"}}>
                    <div style={{fontSize:18,fontWeight:700,color:"#c8a96e"}}>{istatistikData.toplamDeger.toLocaleString("tr-TR")}₺</div>
                    <div style={{fontSize:12,color:T.yazi3,marginTop:2}}>Toplam Değer</div>
                  </div>
                )}
              </div>

              {/* Aylık ekleme grafiği */}
              {istatistikData.aylikArr.length>0&&(
                <div style={{marginBottom:28}}>
                  <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:12}}>Aylık Ekleme</div>
                  <div style={{background:T.bg2,borderRadius:12,padding:"16px",border:`1px solid ${T.border}`}}>
                    <ResponsiveContainer width="100%" height={180}>
                      <BarChart data={istatistikData.aylikArr} margin={{top:0,right:0,left:-20,bottom:0}}>
                        <XAxis dataKey="name" tick={{fontSize:10,fill:T.yazi3}} tickLine={false} axisLine={false}/>
                        <YAxis tick={{fontSize:10,fill:T.yazi3}} tickLine={false} axisLine={false} allowDecimals={false}/>
                        <Tooltip contentStyle={{background:T.bg3,border:`1px solid ${T.border2}`,borderRadius:8,color:T.yazi,fontSize:12}}/>
                        <Bar dataKey="sayi" name="Eser" fill="#3b82f6" radius={[4,4,0,0]}/>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Sanatçı bazlı rapor */}
              {istatistikData.sanatciSay.length>0&&(
                <div style={{marginBottom:28}}>
                  <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:12}}>En Çok Eserli Sanatçılar (İlk 10)</div>
                  <div style={{background:T.bg2,borderRadius:12,padding:"16px",border:`1px solid ${T.border}`}}>
                    <ResponsiveContainer width="100%" height={220}>
                      <BarChart data={istatistikData.sanatciSay} layout="vertical" margin={{top:0,right:16,left:0,bottom:0}}>
                        <XAxis type="number" tick={{fontSize:10,fill:T.yazi3}} tickLine={false} axisLine={false} allowDecimals={false}/>
                        <YAxis type="category" dataKey="name" tick={{fontSize:11,fill:T.yazi}} tickLine={false} axisLine={false} width={110}/>
                        <Tooltip contentStyle={{background:T.bg3,border:`1px solid ${T.border2}`,borderRadius:8,color:T.yazi,fontSize:12}}/>
                        <Bar dataKey="sayi" name="Eser" fill="#8b5cf6" radius={[0,4,4,0]}/>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Teknik dağılımı */}
              {istatistikData.teknikSay.length>0&&(
                <div style={{marginBottom:28}}>
                  <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:12}}>Teknik Dağılımı</div>
                  <div style={{background:T.bg2,borderRadius:12,padding:"16px",border:`1px solid ${T.border}`}}>
                    {istatistikData.teknikSay.map(t=>(
                      <div key={t.name} style={{marginBottom:10}}>
                        <div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:T.yazi,marginBottom:4}}>
                          <span>{t.name}</span>
                          <span style={{color:T.yazi3}}>{t.sayi} eser ({Math.round(t.sayi/resimler.length*100)}%)</span>
                        </div>
                        <div style={{background:T.bg3,borderRadius:4,height:8,overflow:"hidden"}}>
                          <div style={{background:"#3b82f6",height:"100%",borderRadius:4,width:`${Math.round(t.sayi/resimler.length*100)}%`,transition:"width 0.5s"}}/>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Materyal dağılımı */}
              {istatistikData.materyalSay.length>0&&(
                <div style={{marginBottom:28}}>
                  <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:12}}>Materyal Dağılımı</div>
                  <div style={{background:T.bg2,borderRadius:12,padding:"16px",border:`1px solid ${T.border}`}}>
                    {istatistikData.materyalSay.map((m,i)=>{
                      const renkler=["#f59e0b","#22c55e","#3b82f6","#ec4899","#a78bfa","#ef4444","#6b7280"];
                      return (
                        <div key={m.name} style={{marginBottom:10}}>
                          <div style={{display:"flex",justifyContent:"space-between",fontSize:13,color:T.yazi,marginBottom:4}}>
                            <span>{m.name}</span>
                            <span style={{color:T.yazi3}}>{m.sayi} eser ({Math.round(m.sayi/resimler.length*100)}%)</span>
                          </div>
                          <div style={{background:T.bg3,borderRadius:4,height:8,overflow:"hidden"}}>
                            <div style={{background:renkler[i%renkler.length],height:"100%",borderRadius:4,width:`${Math.round(m.sayi/resimler.length*100)}%`,transition:"width 0.5s"}}/>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Koleksiyon değer grafiği */}
              {istatistikData.yilDegerArr.length>0&&(
                <div style={{marginBottom:28}}>
                  <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:12}}>Koleksiyon Değeri (Yıla Göre)</div>
                  <div style={{background:T.bg2,borderRadius:12,padding:"16px",border:`1px solid ${T.border}`}}>
                    <ResponsiveContainer width="100%" height={180}>
                      <LineChart data={istatistikData.yilDegerArr} margin={{top:0,right:0,left:-10,bottom:0}}>
                        <XAxis dataKey="name" tick={{fontSize:10,fill:T.yazi3}} tickLine={false} axisLine={false}/>
                        <YAxis tick={{fontSize:10,fill:T.yazi3}} tickLine={false} axisLine={false}/>
                        <Tooltip contentStyle={{background:T.bg3,border:`1px solid ${T.border2}`,borderRadius:8,color:T.yazi,fontSize:12}} formatter={v=>[v.toLocaleString("tr-TR")+"₺","Değer"]}/>
                        <Line type="monotone" dataKey="deger" stroke="#f59e0b" strokeWidth={2} dot={{fill:"#f59e0b",r:3}}/>
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Satış raporu */}
              {istatistikData.satisAylikArr.length>0&&(
                <div style={{marginBottom:28}}>
                  <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:12}}>Aylık Satış</div>
                  <div style={{background:T.bg2,borderRadius:12,padding:"16px",border:`1px solid ${T.border}`}}>
                    <ResponsiveContainer width="100%" height={160}>
                      <BarChart data={istatistikData.satisAylikArr} margin={{top:0,right:0,left:-20,bottom:0}}>
                        <XAxis dataKey="name" tick={{fontSize:10,fill:T.yazi3}} tickLine={false} axisLine={false}/>
                        <YAxis tick={{fontSize:10,fill:T.yazi3}} tickLine={false} axisLine={false} allowDecimals={false}/>
                        <Tooltip contentStyle={{background:T.bg3,border:`1px solid ${T.border2}`,borderRadius:8,color:T.yazi,fontSize:12}}/>
                        <Bar dataKey="sayi" name="Satış" fill="#22c55e" radius={[4,4,0,0]}/>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Kolon Doluluk */}
              {istatistikData.kolonDoluluk.length>0&&(
                <div style={{marginBottom:28}}>
                  <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:12}}>Kolon Doluluk</div>
                  <div style={{background:T.bg2,borderRadius:12,padding:"16px",border:`1px solid ${T.border}`}}>
                    <ResponsiveContainer width="100%" height={Math.max(160,istatistikData.kolonDoluluk.length*32)}>
                      <BarChart data={istatistikData.kolonDoluluk} layout="vertical" margin={{top:0,right:16,left:0,bottom:0}}>
                        <XAxis type="number" tick={{fontSize:10,fill:T.yazi3}} tickLine={false} axisLine={false} allowDecimals={false}/>
                        <YAxis type="category" dataKey="name" tick={{fontSize:11,fill:T.yazi}} tickLine={false} axisLine={false} width={40}/>
                        <Tooltip contentStyle={{background:T.bg3,border:`1px solid ${T.border2}`,borderRadius:8,color:T.yazi,fontSize:12}}/>
                        <Bar dataKey="dolu" name="Eser" fill="#3b82f6" radius={[0,4,4,0]}/>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              )}

              {/* Boyut Analizi */}
              {istatistikData.boyutSayisi>0&&(
                <div style={{marginBottom:28}}>
                  <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:12}}>Boyut Analizi</div>
                  <div style={{background:T.bg2,borderRadius:12,padding:"16px",border:`1px solid ${T.border}`}}>
                    <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
                      <div style={{background:T.bg3,borderRadius:10,padding:"12px",textAlign:"center"}}>
                        <div style={{fontSize:11,color:T.yazi3,marginBottom:4}}>Ortalama En</div>
                        <div style={{fontSize:20,fontWeight:700,color:T.yazi}}>{istatistikData.ortalamaEn} cm</div>
                      </div>
                      <div style={{background:T.bg3,borderRadius:10,padding:"12px",textAlign:"center"}}>
                        <div style={{fontSize:11,color:T.yazi3,marginBottom:4}}>Ortalama Boy</div>
                        <div style={{fontSize:20,fontWeight:700,color:T.yazi}}>{istatistikData.ortalamaBoy} cm</div>
                      </div>
                    </div>
                    <div style={{marginBottom:12}}>
                      <div style={{fontSize:12,color:T.yazi3,marginBottom:8,fontWeight:600}}>En Büyük 5 Eser</div>
                      {istatistikData.enBuyuk.map((b,i)=>(
                        <div key={b.id} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${T.border}`,fontSize:13}}>
                          <span style={{color:T.yazi,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:"70%"}}>{b.sanatci} — {b.ad}</span>
                          <span style={{color:T.yazi3,flexShrink:0,marginLeft:8}}>{b.boyut} cm</span>
                        </div>
                      ))}
                    </div>
                    <div>
                      <div style={{fontSize:12,color:T.yazi3,marginBottom:8,fontWeight:600}}>En Küçük 5 Eser</div>
                      {istatistikData.enKucuk.map((b,i)=>(
                        <div key={b.id} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:`1px solid ${T.border}`,fontSize:13}}>
                          <span style={{color:T.yazi,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap",maxWidth:"70%"}}>{b.sanatci} — {b.ad}</span>
                          <span style={{color:T.yazi3,flexShrink:0,marginLeft:8}}>{b.boyut} cm</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Eksik Bilgi Raporu */}
              <div style={{marginBottom:16}}>
                <div style={{fontSize:15,fontWeight:700,color:T.yazi,marginBottom:12}}>Eksik Bilgi Raporu</div>
                <div style={{background:T.bg2,borderRadius:12,padding:"16px",border:`1px solid ${T.border}`}}>
                  {[
                    ["Fotoğrafı olmayan",istatistikData.eksikBilgi.foto,"#ef4444"],
                    ["Yılı girilmemiş",istatistikData.eksikBilgi.yil,"#f59e0b"],
                    ["Boyutu girilmemiş",istatistikData.eksikBilgi.boyut,"#f59e0b"],
                    ["Tekniği girilmemiş",istatistikData.eksikBilgi.teknik,"#888888"],
                    ["Sanatçısı girilmemiş",istatistikData.eksikBilgi.sanatci,"#ef4444"],
                  ].map(([etiket,liste,renk])=>(
                    <div key={etiket} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 0",borderBottom:`1px solid ${T.border}`}}>
                      <span style={{fontSize:13,color:T.yazi}}>{etiket}</span>
                      <span style={{fontSize:13,fontWeight:700,color:liste.length===0?"#22c55e":renk,minWidth:60,textAlign:"right"}}>
                        {liste.length===0?"✓ Tamam":`${liste.length} eser`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        </div>
      )}

      {gelismisAcik&&(
        <div style={{position:"fixed",inset:0,background:"#000b",zIndex:200,display:"flex",alignItems:"center",justifyContent:"center",padding:16}} onClick={e=>e.target===e.currentTarget&&setGelismisAcik(false)}>
          <div style={{background:T.bg2,borderRadius:16,width:"100%",maxWidth:540,padding:"24px 20px 28px",maxHeight:"88vh",overflowY:"auto",border:`1.5px solid ${T.border2}`,fontFamily:"Arial, Helvetica, sans-serif"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:20}}>
              <span style={{fontSize:18,color:T.yazi,fontWeight:700}}>Gelişmiş Arama</span>
              <button onClick={()=>setGelismisAcik(false)} style={{background:"none",border:"none",color:T.yazi3,fontSize:22,cursor:"pointer"}}>✕</button>
            </div>
            <div style={{marginBottom:16}}>
              <label style={{display:"block",fontSize:12,color:T.yazi3,marginBottom:6}}>Yıl Aralığı</label>
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <input type="number" placeholder="1900" value={gelismis.yilMin} onChange={e=>setGelismis(g=>({...g,yilMin:e.target.value}))}
                  style={{flex:1,background:T.bg4,border:`1.5px solid ${T.border2}`,borderRadius:8,padding:"9px 12px",color:T.yazi,fontSize:14,outline:"none",fontFamily:"inherit"}}/>
                <span style={{color:T.yazi3}}>—</span>
                <input type="number" placeholder="2024" value={gelismis.yilMax} onChange={e=>setGelismis(g=>({...g,yilMax:e.target.value}))}
                  style={{flex:1,background:T.bg4,border:`1.5px solid ${T.border2}`,borderRadius:8,padding:"9px 12px",color:T.yazi,fontSize:14,outline:"none",fontFamily:"inherit"}}/>
              </div>
            </div>
            <div style={{marginBottom:16}}>
              <label style={{display:"block",fontSize:12,color:T.yazi3,marginBottom:6}}>Durum (birden fazla seçilebilir)</label>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {DURUM_LIST.map(d=>(
                  <button key={d} onClick={()=>setGelismis(g=>({...g,durumlar:g.durumlar.includes(d)?g.durumlar.filter(x=>x!==d):[...g.durumlar,d]}))}
                    style={{padding:"6px 14px",borderRadius:20,border:`1.5px solid ${DURUM_RENK[d]}`,
                      background:gelismis.durumlar.includes(d)?DURUM_RENK[d]:"transparent",
                      color:gelismis.durumlar.includes(d)?"#fff":DURUM_RENK[d],
                      cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:600}}>{d}</button>
                ))}
              </div>
            </div>
            <div style={{marginBottom:24}}>
              <label style={{display:"block",fontSize:12,color:T.yazi3,marginBottom:6}}>Teknik (birden fazla seçilebilir)</label>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {TEKNIK_LIST.map(t=>(
                  <button key={t} onClick={()=>setGelismis(g=>({...g,teknikler:g.teknikler.includes(t)?g.teknikler.filter(x=>x!==t):[...g.teknikler,t]}))}
                    style={{padding:"6px 14px",borderRadius:20,border:`1.5px solid ${T.border2}`,
                      background:gelismis.teknikler.includes(t)?T.buton:"transparent",
                      color:gelismis.teknikler.includes(t)?T.butonYazi:T.yazi,
                      cursor:"pointer",fontSize:12,fontFamily:"inherit"}}>{t}</button>
                ))}
              </div>
            </div>
            <div style={{marginBottom:24}}>
              <label style={{display:"block",fontSize:12,color:T.yazi3,marginBottom:6}}>Materyal (birden fazla seçilebilir)</label>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {ZEMIN_LIST.map(z=>(
                  <button key={z} onClick={()=>setGelismis(g=>({...g,materyaller:g.materyaller.includes(z)?g.materyaller.filter(x=>x!==z):[...g.materyaller,z]}))}
                    style={{padding:"6px 14px",borderRadius:20,border:`1.5px solid ${T.border2}`,
                      background:gelismis.materyaller.includes(z)?T.buton:"transparent",
                      color:gelismis.materyaller.includes(z)?T.butonYazi:T.yazi,
                      cursor:"pointer",fontSize:12,fontFamily:"inherit"}}>{z}</button>
                ))}
              </div>
            </div>
            <div style={{display:"flex",gap:10}}>
              <button onClick={()=>{setGelismis({yilMin:"",yilMax:"",boyutMin:"",boyutMax:"",durumlar:[],teknikler:[],materyaller:[]});}}
                style={{flex:1,background:T.bg4,border:`1.5px solid ${T.border2}`,borderRadius:10,padding:12,color:T.yazi3,fontSize:14,cursor:"pointer",fontFamily:"inherit"}}>
                Temizle
              </button>
              <button onClick={()=>setGelismisAcik(false)}
                style={{flex:2,background:T.buton,border:"none",borderRadius:10,padding:12,color:T.butonYazi,fontSize:14,fontWeight:700,cursor:"pointer",fontFamily:"inherit"}}>
                Uygula ({filtered.length} eser)
              </button>
            </div>
          </div>
        </div>
      )}
      {albumAcik&&<Album resimler={filtered} startIndex={albumStart} onClose={()=>setAlbumAcik(false)} onFavoriToggle={id=>{const r=resimler.find(x=>x.id===id);if(r)eserGuncelle(id,{...r,favori:!r.favori}).then(()=>setResimler(rs=>rs.map(x=>x.id===id?{...x,favori:!x.favori}:x)));}}/>}
      {logAcik&&<AuditLogModal onClose={()=>setLogAcik(false)}/>}
      {formOpen&&<ResimForm resim={editingResim} onSave={handleSave} resimler={resimler} onClose={()=>{setFormOpen(false);setEditingResim(null);}}/>}
      {detailResim&&<DetailModal resim={detailResim} onClose={()=>setDetailResim(null)} onEdit={r=>{setEditingResim(r);setDetailResim(null);setFormOpen(true);}} onDelete={handleDelete} isAdmin={isAdmin} onYazdir={yazdirTek}/>}
    </div>
  );
}
