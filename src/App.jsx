import { useState, useEffect } from "react";

/* ─── helpers ─────────────────────────────────────────── */
const rp = (v) => "Rp " + Number(v || 0).toLocaleString("id-ID");
const todayStr  = () => new Date().toISOString().split("T")[0];
const monthOf   = (d) => d.slice(0, 7);
const thisMonth = () => new Date().toISOString().slice(0, 7);
const fmtDate   = (s) =>
  new Date(s + "T00:00:00").toLocaleDateString("id-ID", {
    weekday:"short", day:"numeric", month:"short", year:"numeric",
  });
const fmtMonthLabel = (ym) => {
  const [y, m] = ym.split("-");
  return new Date(Number(y), Number(m)-1, 1)
    .toLocaleDateString("id-ID", { month:"long", year:"numeric" });
};

const KEY_RECORDS  = "dak-records-v2";
const KEY_SETTINGS = "dak-settings-v2";

const DEFAULT_SETTINGS = {
  namaDepot   : "Depot Air Saya",
  alamat      : "",
  targetHarian: 350000,
  biayaTetap  : [
    { id:1, nama:"Gaji Pegawai (2 org)", jumlah:3200000 },
    { id:2, nama:"Listrik",              jumlah:600000  },
    { id:3, nama:"Filter & Perawatan",   jumlah:250000  },
    { id:4, nama:"Lain-lain",            jumlah:200000  },
  ],
};

/* ═══════════════════════════════════════════
   PRINT ENGINE
═══════════════════════════════════════════ */
function doPrint({ records, settings, selectedMonth }) {
  const mon    = records.filter(r => monthOf(r.tanggal) === selectedMonth);
  const sorted = [...mon].sort((a,b)=>a.tanggal.localeCompare(b.tanggal));
  const omset  = mon.reduce((s,r)=>s+r.omset, 0);
  const airBk  = mon.reduce((s,r)=>s+(r.airBaku||0), 0);
  const tetap  = settings.biayaTetap.reduce((s,b)=>s+b.jumlah, 0);
  const biaya  = airBk + tetap;
  const laba   = omset - biaya;
  const rata   = mon.length ? Math.round(omset/mon.length) : 0;
  const margin = omset>0 ? Math.round((laba/omset)*100) : 0;
  const nTarget= mon.filter(r=>r.omset>=settings.targetHarian).length;
  const printed= new Date().toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"});

  const tRows = sorted.map((r,i)=>{
    const st = r.omset>=settings.targetHarian?"Target ✓":r.omset>=250000?"Normal":"Sepi";
    const sc = r.omset>=settings.targetHarian?"#2e7d32":r.omset>=250000?"#e65100":"#c62828";
    return `<tr style="background:${i%2===0?"#fff":"#f7faff"}">
      <td>${i+1}</td><td>${fmtDate(r.tanggal)}</td>
      <td style="text-align:right;font-weight:700">${rp(r.omset)}</td>
      <td style="text-align:right">${r.airBaku>0?rp(r.airBaku):"-"}</td>
      <td style="color:${sc};font-weight:700">${st}</td>
      <td style="color:#888;font-style:italic">${r.catatan||"-"}</td>
    </tr>`;
  }).join("");

  const bRows = [
    {nama:"Air Baku (dari catatan)", jumlah:airBk},
    ...settings.biayaTetap
  ].map(b=>`<tr><td>${b.nama}</td><td style="text-align:right;font-weight:700;color:#e65100">${rp(b.jumlah)}</td></tr>`).join("");

  const maxO = sorted.length ? Math.max(...sorted.map(r=>r.omset)) : 0;
  const minO = sorted.length ? Math.min(...sorted.map(r=>r.omset)) : 0;
  const dayMax = sorted.find(r=>r.omset===maxO);
  const dayMin = sorted.find(r=>r.omset===minO);

  const html = `<!DOCTYPE html><html lang="id"><head>
<meta charset="UTF-8"/><meta name="viewport" content="width=device-width,initial-scale=1"/>
<title>Laporan — ${fmtMonthLabel(selectedMonth)}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:'Nunito','Segoe UI',sans-serif;background:#fff;color:#1a1a2e;padding:28px 36px;font-size:13px}
@media print{body{padding:0}.no-print{display:none!important}.pg{page-break-before:always}}
h2{font-size:13px;font-weight:800;margin-bottom:10px;color:#1565c0}
.hdr{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #1565c0;padding-bottom:14px;margin-bottom:20px}
.logo{display:flex;align-items:center;gap:12px}
.ico{width:48px;height:48px;background:linear-gradient(135deg,#1565c0,#29b6f6);border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px}
.meta{text-align:right;font-size:11px;color:#888;line-height:1.9}
.grid3{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:18px}
.scard{background:#f7faff;border-radius:12px;padding:14px 16px;border-left:4px solid #1565c0}
.scard.g{border-color:#2e7d32}.scard.o{border-color:#e65100}.scard.r{border-color:#c62828}
.sl{font-size:10px;color:#888;font-weight:700;text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px}
.sv{font-size:15px;font-weight:900;color:#1565c0}
.scard.g .sv{color:#2e7d32}.scard.o .sv{color:#e65100}.scard.r .sv{color:#c62828}
.lbox{border-radius:14px;padding:16px 20px;display:flex;justify-content:space-between;align-items:center;margin-bottom:20px}
.lp{background:#e8f5e9;border:2px solid #a5d6a7}.ln{background:#ffebee;border:2px solid #ef9a9a}
.ll{font-size:12px;font-weight:700;margin-bottom:4px}
.lv{font-size:26px;font-weight:900}
.lp .ll,.lp .lv{color:#2e7d32}.ln .ll,.ln .lv{color:#c62828}
.sec{margin-bottom:22px}
table{width:100%;border-collapse:collapse;font-size:12px}
thead th{background:#1565c0;color:#fff;padding:9px 10px;font-weight:700;text-align:left}
.bt thead th{background:#e65100}
tbody td{padding:7px 10px;border-bottom:1px solid #f0f7ff}
tfoot td{border-top:2px solid #1565c0;font-weight:900;padding:10px}
.at{background:#f7faff;border-radius:12px;padding:16px;font-size:12px;line-height:2;border:1px solid #dde8f5}
.ftr{margin-top:24px;border-top:1px solid #dde8f5;padding-top:12px;display:flex;justify-content:space-between;font-size:10px;color:#aaa}
.pbtn{position:fixed;bottom:24px;right:24px;background:linear-gradient(135deg,#1565c0,#1e88e5);color:#fff;border:none;border-radius:50px;padding:14px 26px;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 6px 20px rgba(21,101,192,.3);font-family:inherit}
</style></head><body>
<div class="hdr">
  <div class="logo">
    <div class="ico">💧</div>
    <div>
      <div style="font-size:20px;font-weight:900;color:#1565c0">${settings.namaDepot}</div>
      ${settings.alamat?`<div style="font-size:11px;color:#888;margin-top:2px">${settings.alamat}</div>`:""}
      <div style="font-size:13px;color:#1e88e5;font-weight:700;margin-top:3px">Laporan Keuangan — ${fmtMonthLabel(selectedMonth)}</div>
    </div>
  </div>
  <div class="meta">
    <div><b>Dicetak:</b> ${printed}</div>
    <div><b>Periode:</b> ${fmtMonthLabel(selectedMonth)}</div>
    <div><b>Hari Dicatat:</b> ${mon.length} hari</div>
  </div>
</div>

<div class="grid3">
  <div class="scard"><div class="sl">Total Omset</div><div class="sv">${rp(omset)}</div></div>
  <div class="scard o"><div class="sl">Total Biaya</div><div class="sv">${rp(biaya)}</div></div>
  <div class="scard ${laba>=0?"g":"r"}"><div class="sl">Laba Bersih</div><div class="sv">${rp(laba)}</div></div>
  <div class="scard"><div class="sl">Rata-rata/Hari</div><div class="sv" style="font-size:13px">${rp(rata)}</div></div>
  <div class="scard ${nTarget>mon.length/2?"g":"o"}"><div class="sl">Hari Capai Target</div><div class="sv" style="font-size:13px">${nTarget}/${mon.length} hari</div></div>
  <div class="scard ${margin>=40?"g":margin>=20?"":"r"}"><div class="sl">Margin Laba</div><div class="sv" style="font-size:13px">${margin}%</div></div>
</div>

<div class="lbox ${laba>=0?"lp":"ln"}">
  <div>
    <div class="ll">${laba>=0?"💰 Laba Bersih Bulan Ini":"⚠️ Kondisi Rugi"}</div>
    <div class="lv">${rp(laba)}</div>
    <div style="font-size:11px;margin-top:4px;opacity:.75">${laba>=0?`Margin ${margin}% dari omset ${rp(omset)}`:`Biaya melebihi omset sebesar ${rp(Math.abs(laba))}`}</div>
  </div>
  <div style="font-size:44px">${laba>=0?"📈":"📉"}</div>
</div>

<div class="sec">
  <h2>📋 Detail Transaksi Harian</h2>
  ${mon.length===0
    ? `<div style="text-align:center;padding:30px;color:#aaa;background:#f7faff;border-radius:12px">Tidak ada data untuk bulan ini</div>`
    : `<table><thead><tr><th style="width:28px">No</th><th>Tanggal</th><th style="text-align:right">Omset</th><th style="text-align:right">Air Baku</th><th>Status</th><th>Catatan</th></tr></thead>
       <tbody>${tRows}</tbody>
       <tfoot><tr style="background:#f0f7ff"><td colspan="2">TOTAL (${mon.length} hari)</td><td style="text-align:right;color:#1565c0">${rp(omset)}</td><td style="text-align:right;color:#e65100">${rp(airBk)}</td><td colspan="2" style="font-size:11px;color:#888">Target: ${rp(settings.targetHarian)}/hari</td></tr></tfoot></table>`}
</div>

<div class="sec pg">
  <h2>💸 Rincian Biaya Operasional</h2>
  <table class="bt"><thead><tr><th>Keterangan Biaya</th><th style="text-align:right">Jumlah</th></tr></thead>
  <tbody>${bRows}</tbody>
  <tfoot><tr style="background:#fff3e0"><td style="color:#e65100">TOTAL BIAYA</td><td style="text-align:right;color:#e65100">${rp(biaya)}</td></tr></tfoot></table>
</div>

<div class="sec">
  <h2>📊 Analisis Singkat</h2>
  <div class="at">
    <div>• <b>Omset tertinggi:</b> ${dayMax?`${rp(maxO)} (${fmtDate(dayMax.tanggal)})`:"-"}</div>
    <div>• <b>Omset terendah:</b> ${dayMin?`${rp(minO)} (${fmtDate(dayMin.tanggal)})`:"-"}</div>
    <div>• <b>Rata-rata harian:</b> ${rp(rata)} <span style="color:${rata>=settings.targetHarian?"#2e7d32":"#e65100"}">(${rata>=settings.targetHarian?"✓ melampaui":"↓ di bawah"} target ${rp(settings.targetHarian)})</span></div>
    <div>• <b>Hari capai target:</b> ${nTarget} dari ${mon.length} hari (${mon.length?Math.round(nTarget/mon.length*100):0}%)</div>
    <div>• <b>Proyeksi bulan depan:</b> ${rp(rata*30)} omset / <span style="color:${rata*30-biaya>=0?"#2e7d32":"#c62828"};font-weight:700">${rp(rata*30-biaya)} laba</span></div>
  </div>
</div>

<div class="ftr">
  <div>💧 ${settings.namaDepot} — Laporan Keuangan ${fmtMonthLabel(selectedMonth)}</div>
  <div>Dicetak: ${printed}</div>
</div>

<button class="pbtn no-print" onclick="window.print()">🖨️ Cetak / Simpan PDF</button>
</body></html>`;

  const w = window.open("","_blank");
  if (!w) { alert("Pop-up diblokir browser. Izinkan pop-up lalu coba lagi."); return; }
  w.document.write(html);
  w.document.close();
}

/* ═══════════════════════════════════════════
   MAIN APP
═══════════════════════════════════════════ */
export default function App() {
  const [records,  setRecords]  = useState([]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [tab,      setTab]      = useState("beranda");
  const [ready,    setReady]    = useState(false);

  useEffect(()=>{
    try{ const r=localStorage.getItem(KEY_RECORDS);  if(r) setRecords(JSON.parse(r)); }catch{}
    try{ const s=localStorage.getItem(KEY_SETTINGS); if(s) setSettings({...DEFAULT_SETTINGS,...JSON.parse(s)}); }catch{}
    setReady(true);
  },[]);

  const saveRecords  = async(d)=>{ setRecords(d);  try{localStorage.setItem(KEY_RECORDS, JSON.stringify(d));}catch{} };
  const saveSettings = async(d)=>{ setSettings(d); try{await window.storage.set(KEY_SETTINGS,JSON.stringify(d));}catch{} };

  const mon      = records.filter(r=>monthOf(r.tanggal)===thisMonth());
  const totalO   = mon.reduce((s,r)=>s+r.omset,0);
  const totalAir = mon.reduce((s,r)=>s+(r.airBaku||0),0);
  const totalTetap= settings.biayaTetap.reduce((s,b)=>s+b.jumlah,0);
  const totalB   = totalAir+totalTetap;
  const laba     = totalO-totalB;
  const rata     = mon.length ? Math.round(totalO/mon.length) : 0;
  const pct      = Math.min((rata/settings.targetHarian)*100,100);

  if(!ready) return(
    <div style={{minHeight:"100vh",background:"#f0f7ff",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"sans-serif"}}>
      <div style={{textAlign:"center",color:"#1e6bbf"}}><div style={{fontSize:36,marginBottom:8}}>💧</div><div style={{fontSize:14}}>Memuat data…</div></div>
    </div>
  );

  return(
    <div style={{minHeight:"100vh",background:"#f0f7ff",fontFamily:"'Nunito','Segoe UI',sans-serif",maxWidth:480,margin:"0 auto",position:"relative",paddingBottom:80}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700;800;900&display=swap');
        *{box-sizing:border-box;margin:0;padding:0} input,button{font-family:inherit}
        input[type=number]::-webkit-inner-spin-button{-webkit-appearance:none}
        .card{background:#fff;border-radius:18px;box-shadow:0 2px 12px rgba(30,107,191,.08)}
        .fade-in{animation:fu .35s ease both}
        @keyframes fu{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
        .rpl:active{transform:scale(.97);transition:transform .1s}
        ::-webkit-scrollbar{width:4px} ::-webkit-scrollbar-thumb{background:#b3d4f5;border-radius:99px}
        select{-webkit-appearance:none;appearance:none}
      `}</style>

      {/* Header */}
      <div style={{background:"linear-gradient(135deg,#1565c0 0%,#1e88e5 60%,#29b6f6 100%)",padding:"20px 20px 56px",position:"relative",overflow:"hidden"}}>
        {[{w:160,h:160,t:-40,r:-40,o:.08},{w:80,h:80,t:20,r:80,o:.06},{w:60,h:60,b:-10,l:60,o:.06}].map((b,i)=>(
          <div key={i} style={{position:"absolute",width:b.w,height:b.h,top:b.t,right:b.r,bottom:b.b,left:b.l,borderRadius:"50%",background:`rgba(255,255,255,${b.o})`}}/>
        ))}
        <div style={{position:"relative",zIndex:1}}>
          <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4}}>
            <span style={{fontSize:24}}>💧</span>
            <span style={{color:"#fff",fontWeight:900,fontSize:18,letterSpacing:-.3}}>{settings.namaDepot}</span>
          </div>
          <div style={{color:"rgba(255,255,255,.65)",fontSize:12}}>
            {new Date().toLocaleDateString("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric"})}
          </div>
        </div>
      </div>

      {/* Hero cards */}
      <div style={{padding:"0 16px",marginTop:-42,position:"relative",zIndex:2}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:10}}>
          {[
            {label:"Omset Bulan Ini",value:rp(totalO),accent:"#1e88e5",icon:"📈"},
            {label:"Laba Bersih",    value:rp(laba),  accent:laba>=0?"#2e7d32":"#c62828",icon:"💰"},
          ].map(c=>(
            <div key={c.label} className="card fade-in" style={{padding:"14px 16px"}}>
              <div style={{fontSize:20,marginBottom:6}}>{c.icon}</div>
              <div style={{fontSize:10,color:"#888",fontWeight:700,letterSpacing:.5,textTransform:"uppercase",marginBottom:3}}>{c.label}</div>
              <div style={{fontSize:15,fontWeight:800,color:c.accent}}>{c.value}</div>
            </div>
          ))}
        </div>

        <div className="card fade-in" style={{padding:"14px 16px",marginBottom:10}}>
          <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
            <span style={{fontSize:12,fontWeight:700,color:"#444"}}>🎯 Rata-rata vs Target</span>
            <span style={{fontSize:12,fontWeight:800,color:"#1e88e5"}}>{rp(rata)} <span style={{color:"#aaa",fontWeight:400}}>/ {rp(settings.targetHarian)}</span></span>
          </div>
          <div style={{background:"#e3f0fc",borderRadius:99,height:10,overflow:"hidden"}}>
            <div style={{width:`${pct}%`,height:"100%",background:pct>=100?"linear-gradient(90deg,#2e7d32,#43a047)":"linear-gradient(90deg,#1565c0,#29b6f6)",borderRadius:99,transition:"width .6s cubic-bezier(.34,1.56,.64,1)"}}/>
          </div>
          <div style={{fontSize:11,color:"#aaa",marginTop:5}}>
            {pct>=100?"🎉 Target tercapai!": `${Math.round(pct)}% dari target — perlu +${rp(settings.targetHarian-rata)}/hari`}
          </div>
        </div>

        <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,marginBottom:4}}>
          {[
            {label:"Hari Dicatat",value:`${mon.length} hr`,color:"#7b1fa2"},
            {label:"Total Biaya", value:rp(totalB),       color:"#e64a19"},
            {label:"Air Baku/bln",value:rp(totalAir),     color:"#00838f"},
          ].map(s=>(
            <div key={s.label} className="card fade-in" style={{padding:"10px 12px",textAlign:"center"}}>
              <div style={{fontSize:11,color:"#999",marginBottom:3}}>{s.label}</div>
              <div style={{fontSize:12,fontWeight:800,color:s.color}}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tab content */}
      <div style={{padding:"12px 16px 0"}}>
        {tab==="beranda"    && <TabInput     records={records} saveRecords={saveRecords}/>}
        {tab==="riwayat"    && <TabRiwayat   records={records} saveRecords={saveRecords} settings={settings}/>}
        {tab==="ringkasan"  && <TabRingkasan records={records} settings={settings} saveSettings={saveSettings}
            totalO={totalO} totalAir={totalAir} totalTetap={totalTetap} totalB={totalB} laba={laba} rata={rata}/>}
        {tab==="pengaturan" && <TabPengaturan settings={settings} saveSettings={saveSettings}/>}
      </div>

      {/* Bottom nav */}
      <nav style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,background:"#fff",borderTop:"1px solid #e3ecf8",display:"grid",gridTemplateColumns:"repeat(4,1fr)",paddingBottom:"env(safe-area-inset-bottom,0px)",zIndex:100,boxShadow:"0 -4px 20px rgba(30,107,191,.10)"}}>
        {[{id:"beranda",l:"Input",e:"✏️"},{id:"riwayat",l:"Riwayat",e:"📋"},{id:"ringkasan",l:"Ringkasan",e:"📊"},{id:"pengaturan",l:"Pengaturan",e:"⚙️"}].map(n=>(
          <button key={n.id} onClick={()=>setTab(n.id)} className="rpl" style={{display:"flex",flexDirection:"column",alignItems:"center",padding:"10px 0 8px",border:"none",background:"transparent",cursor:"pointer",color:tab===n.id?"#1565c0":"#aaa"}}>
            <span style={{fontSize:20}}>{n.e}</span>
            <span style={{fontSize:10,fontWeight:tab===n.id?800:600,marginTop:2}}>{n.l}</span>
            {tab===n.id&&<div style={{width:18,height:3,background:"#1565c0",borderRadius:99,marginTop:3}}/>}
          </button>
        ))}
      </nav>
    </div>
  );
}

/* ═══════════════════════════════════════════
   TAB INPUT
═══════════════════════════════════════════ */
function TabInput({records,saveRecords}){
  const blank=()=>({tanggal:todayStr(),omset:"",airBaku:"",catatan:""});
  const [form,setForm]=useState(blank());
  const [flash,setFlash]=useState(false);
  const [err,setErr]=useState("");
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));

  const save=()=>{
    if(!form.omset||Number(form.omset)<=0){setErr("Omset harus diisi.");return;}
    setErr("");
    saveRecords([{...form,id:Date.now(),omset:Number(form.omset),airBaku:Number(form.airBaku||0)},...records]);
    setForm(blank());setFlash(true);setTimeout(()=>setFlash(false),2200);
  };

  return(
    <div className="fade-in">
      <div className="card" style={{padding:20}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:18}}>
          <span style={{fontSize:20}}>✏️</span>
          <span style={{fontWeight:800,fontSize:16,color:"#1565c0"}}>Catat Hari Ini</span>
        </div>
        {[
          {label:"Tanggal",key:"tanggal",type:"date"},
          {label:"Omset Hari Ini (Rp) *",key:"omset",type:"number",ph:"Contoh: 300000"},
          {label:"Biaya Air Baku (Rp)",key:"airBaku",type:"number",ph:"Contoh: 57500"},
          {label:"Catatan",key:"catatan",type:"text",ph:"Hari ramai, ada promo…"},
        ].map(f=>(
          <div key={f.key} style={{marginBottom:14}}>
            <label style={{fontSize:12,fontWeight:700,color:"#555",display:"block",marginBottom:5}}>{f.label}</label>
            <input type={f.type} value={form[f.key]} placeholder={f.ph}
              onChange={e=>set(f.key,e.target.value)}
              style={{width:"100%",padding:"12px 14px",borderRadius:12,border:`1.5px solid ${f.key==="omset"&&err?"#e53935":"#dde8f5"}`,fontSize:14,fontWeight:600,color:"#1a1a2e",outline:"none",background:"#f7faff"}}
              onFocus={e=>e.target.style.borderColor="#1e88e5"}
              onBlur={e=>e.target.style.borderColor="#dde8f5"}
            />
          </div>
        ))}
        {err&&<div style={{color:"#e53935",fontSize:12,marginBottom:10,fontWeight:600}}>⚠️ {err}</div>}
        {Number(form.omset)>0&&(
          <div style={{background:"#e8f4fd",borderRadius:12,padding:"10px 14px",marginBottom:14,fontSize:13}}>
            <div style={{fontWeight:700,color:"#1565c0",marginBottom:4}}>Preview:</div>
            <div>💰 Omset: <strong>{rp(form.omset)}</strong></div>
            {Number(form.airBaku)>0&&<div>🚰 Air Baku: <strong>{rp(form.airBaku)}</strong></div>}
          </div>
        )}
        <button onClick={save} className="rpl" style={{width:"100%",padding:14,borderRadius:14,border:"none",background:flash?"linear-gradient(135deg,#2e7d32,#43a047)":"linear-gradient(135deg,#1565c0,#1e88e5)",color:"#fff",fontSize:15,fontWeight:800,cursor:"pointer",boxShadow:"0 4px 16px rgba(30,107,191,.25)"}}>
          {flash?"✅ Tersimpan!":"💾 Simpan Catatan"}
        </button>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   TAB RIWAYAT
═══════════════════════════════════════════ */
function TabRiwayat({records,saveRecords,settings}){
  const [filter,setFilter]=useState("semua");
  const [cd,setCd]=useState(null);

  const shown=records.filter(r=>{
    if(filter==="bulanIni") return monthOf(r.tanggal)===thisMonth();
    if(filter==="target")   return r.omset>=settings.targetHarian;
    if(filter==="sepi")     return r.omset<250000;
    return true;
  });

  const badge=o=>o>=settings.targetHarian?{l:"Target ✓",c:"#2e7d32",bg:"#e8f5e9"}
    :o>=250000?{l:"Normal",c:"#e65100",bg:"#fff3e0"}:{l:"Sepi",c:"#b71c1c",bg:"#ffebee"};

  return(
    <div className="fade-in">
      <div style={{display:"flex",gap:8,marginBottom:12,overflowX:"auto",paddingBottom:4}}>
        {[{id:"semua",l:"Semua"},{id:"bulanIni",l:"Bulan Ini"},{id:"target",l:"≥ Target"},{id:"sepi",l:"Sepi"}].map(f=>(
          <button key={f.id} onClick={()=>setFilter(f.id)} className="rpl" style={{flexShrink:0,padding:"6px 14px",borderRadius:99,border:`1.5px solid ${filter===f.id?"#1e88e5":"#dde8f5"}`,background:filter===f.id?"#1e88e5":"#fff",color:filter===f.id?"#fff":"#666",fontSize:12,fontWeight:700,cursor:"pointer"}}>{f.l}</button>
        ))}
      </div>
      {shown.length===0?(
        <div className="card" style={{padding:40,textAlign:"center",color:"#aaa"}}>
          <div style={{fontSize:40,marginBottom:10}}>📭</div>
          <div style={{fontWeight:700}}>Belum ada data</div>
          <div style={{fontSize:12,marginTop:4}}>Mulai catat dari tab Input</div>
        </div>
      ):(
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          {shown.map(r=>{
            const b=badge(r.omset);
            return(
              <div key={r.id} className="card" style={{padding:"14px 16px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div style={{flex:1}}>
                    <div style={{fontSize:11,color:"#aaa",marginBottom:3}}>{fmtDate(r.tanggal)}</div>
                    <div style={{fontSize:18,fontWeight:800,color:"#1565c0"}}>{rp(r.omset)}</div>
                    {r.airBaku>0&&<div style={{fontSize:11,color:"#888",marginTop:2}}>🚰 Air baku: {rp(r.airBaku)}</div>}
                    {r.catatan&&<div style={{fontSize:11,color:"#999",marginTop:2,fontStyle:"italic"}}>📝 {r.catatan}</div>}
                  </div>
                  <div style={{display:"flex",flexDirection:"column",alignItems:"flex-end",gap:8}}>
                    <span style={{fontSize:10,fontWeight:800,padding:"3px 10px",borderRadius:99,color:b.c,background:b.bg}}>{b.l}</span>
                    {cd===r.id?(
                      <div style={{display:"flex",gap:6}}>
                        <button onClick={()=>{saveRecords(records.filter(x=>x.id!==r.id));setCd(null);}} style={{fontSize:11,padding:"4px 10px",borderRadius:8,background:"#ffebee",color:"#c62828",border:"none",fontWeight:700,cursor:"pointer"}}>Hapus</button>
                        <button onClick={()=>setCd(null)} style={{fontSize:11,padding:"4px 10px",borderRadius:8,background:"#f5f5f5",color:"#666",border:"none",fontWeight:700,cursor:"pointer"}}>Batal</button>
                      </div>
                    ):(
                      <button onClick={()=>setCd(r.id)} style={{fontSize:12,padding:"4px 10px",borderRadius:8,background:"#fff3e0",color:"#e65100",border:"none",cursor:"pointer"}}>🗑️</button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ═══════════════════════════════════════════
   TAB RINGKASAN
═══════════════════════════════════════════ */
function TabRingkasan({records,settings,saveSettings,totalO,totalAir,totalTetap,totalB,laba,rata}){
  const [editMode,setEditMode]=useState(false);
  const [draft,setDraft]=useState(null);
  const [newName,setNewName]=useState("");
  const [newAmt,setNewAmt]=useState("");
  const [addErr,setAddErr]=useState("");
  const [printMonth,setPrintMonth]=useState(thisMonth());
  const [showPrint,setShowPrint]=useState(false);

  const allMonths=[...new Set(records.map(r=>monthOf(r.tanggal)))].sort().reverse();
  if(!allMonths.includes(thisMonth())) allMonths.unshift(thisMonth());

  const startEdit=()=>{setDraft(JSON.parse(JSON.stringify(settings)));setEditMode(true);};
  const cancelEdit=()=>{setEditMode(false);setDraft(null);};
  const saveEdit=()=>{saveSettings(draft);setEditMode(false);setDraft(null);};

  const updItem=(id,f,v)=>setDraft(d=>({...d,biayaTetap:d.biayaTetap.map(b=>b.id===id?{...b,[f]:f==="jumlah"?Number(v):v}:b)}));
  const delItem=(id)=>setDraft(d=>({...d,biayaTetap:d.biayaTetap.filter(b=>b.id!==id)}));
  const addItem=()=>{
    if(!newName.trim()){setAddErr("Nama wajib diisi");return;}
    if(!newAmt||Number(newAmt)<=0){setAddErr("Jumlah harus > 0");return;}
    setAddErr("");
    setDraft(d=>({...d,biayaTetap:[...d.biayaTetap,{id:Date.now(),nama:newName.trim(),jumlah:Number(newAmt)}]}));
    setNewName("");setNewAmt("");
  };

  const cur=editMode?draft:settings;
  const dTetap=editMode?cur.biayaTetap.reduce((s,b)=>s+b.jumlah,0):totalTetap;
  const dBiaya=totalAir+dTetap;
  const dLaba=totalO-dBiaya;
  const mon=records.filter(r=>monthOf(r.tanggal)===thisMonth());

  /* preview stats for print panel */
  const pm=records.filter(r=>monthOf(r.tanggal)===printMonth);
  const pmO=pm.reduce((s,r)=>s+r.omset,0);
  const pmA=pm.reduce((s,r)=>s+(r.airBaku||0),0);
  const pmT=settings.biayaTetap.reduce((s,b)=>s+b.jumlah,0);
  const pmL=pmO-pmA-pmT;

  return(
    <div className="fade-in">
      {/* action buttons */}
      <div style={{display:"flex",gap:8,marginBottom:12}}>
        <button onClick={()=>setShowPrint(v=>!v)} className="rpl" style={{flex:1,padding:"11px 0",borderRadius:12,border:"none",background:showPrint?"linear-gradient(135deg,#1565c0,#1e88e5)":"linear-gradient(135deg,#e3f2fd,#bbdefb)",color:showPrint?"#fff":"#1565c0",fontWeight:800,fontSize:13,cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:6,boxShadow:showPrint?"0 4px 14px rgba(21,101,192,.3)":"none"}}>
          🖨️ Cetak Laporan
        </button>
        {!editMode
          ?<button onClick={startEdit} className="rpl" style={{flex:1,padding:"11px 0",borderRadius:12,border:"none",background:"#e8f4fd",color:"#1565c0",fontWeight:800,fontSize:13,cursor:"pointer"}}>✏️ Kustomisasi</button>
          :<div style={{flex:1,display:"flex",gap:6}}>
            <button onClick={cancelEdit} style={{flex:1,padding:"11px 0",borderRadius:12,border:"none",background:"#f5f5f5",color:"#666",fontWeight:700,fontSize:12,cursor:"pointer"}}>Batal</button>
            <button onClick={saveEdit}   style={{flex:1,padding:"11px 0",borderRadius:12,border:"none",background:"#1565c0",color:"#fff",fontWeight:800,fontSize:12,cursor:"pointer"}}>💾 Simpan</button>
          </div>
        }
      </div>

      {/* ── PRINT PANEL ── */}
      {showPrint&&(
        <div className="card" style={{padding:18,marginBottom:12,border:"2px solid #1e88e5",animation:"fu .25s ease"}}>
          <div style={{fontWeight:800,fontSize:14,color:"#1565c0",marginBottom:14,display:"flex",alignItems:"center",gap:8}}>
            🖨️ Cetak Laporan Keuangan
          </div>

          <label style={{fontSize:12,fontWeight:700,color:"#555",display:"block",marginBottom:6}}>Pilih Periode (Bulan)</label>
          <div style={{position:"relative",marginBottom:14}}>
            <select value={printMonth} onChange={e=>setPrintMonth(e.target.value)} style={{width:"100%",padding:"12px 40px 12px 14px",borderRadius:12,border:"1.5px solid #dde8f5",fontSize:14,fontWeight:700,color:"#1a1a2e",background:"#f7faff",outline:"none",cursor:"pointer"}}>
              {allMonths.map(m=>(
                <option key={m} value={m}>{fmtMonthLabel(m)}{m===thisMonth()?" (Bulan Ini)":""}</option>
              ))}
            </select>
            <span style={{position:"absolute",right:14,top:"50%",transform:"translateY(-50%)",pointerEvents:"none",color:"#1565c0",fontSize:14}}>▾</span>
          </div>

          {/* stats preview */}
          {pm.length>0?(
            <div style={{background:"#f0f7ff",borderRadius:12,padding:"12px 14px",marginBottom:14}}>
              <div style={{fontWeight:800,fontSize:12,color:"#1565c0",marginBottom:10}}>Preview — {fmtMonthLabel(printMonth)}</div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8,textAlign:"center"}}>
                {[
                  {label:"Omset",  v:rp(pmO), c:"#1e88e5"},
                  {label:"Biaya",  v:rp(pmA+pmT),c:"#e65100"},
                  {label:"Laba",   v:rp(pmL), c:pmL>=0?"#2e7d32":"#c62828"},
                ].map(s=>(
                  <div key={s.label}>
                    <div style={{fontSize:10,color:"#999",marginBottom:3}}>{s.label}</div>
                    <div style={{fontWeight:800,color:s.c,fontSize:12}}>{s.v}</div>
                  </div>
                ))}
              </div>
              <div style={{marginTop:8,fontSize:11,color:"#888"}}>{pm.length} hari dicatat</div>
            </div>
          ):(
            <div style={{background:"#fff3e0",borderRadius:12,padding:"10px 14px",marginBottom:14,fontSize:12,color:"#e65100",fontWeight:600}}>
              ⚠️ Belum ada data untuk {fmtMonthLabel(printMonth)}
            </div>
          )}

          <button onClick={()=>doPrint({records,settings,selectedMonth:printMonth})} className="rpl" style={{width:"100%",padding:13,borderRadius:14,border:"none",background:"linear-gradient(135deg,#1565c0,#1e88e5)",color:"#fff",fontSize:14,fontWeight:800,cursor:"pointer",boxShadow:"0 4px 16px rgba(21,101,192,.3)",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>
            🖨️ Buka &amp; Cetak Laporan
          </button>
          <div style={{fontSize:11,color:"#aaa",textAlign:"center",marginTop:8,lineHeight:1.6}}>
            Terbuka di tab baru · Tekan <strong>Ctrl+P</strong> atau tombol <strong>"Cetak / Simpan PDF"</strong>
          </div>
        </div>
      )}

      {/* edit target */}
      {editMode&&(
        <div className="card" style={{padding:16,marginBottom:10,border:"2px dashed #90caf9"}}>
          <div style={{fontWeight:800,fontSize:13,color:"#1565c0",marginBottom:10}}>🎯 Target Harian</div>
          <input type="number" value={draft.targetHarian} onChange={e=>setDraft(d=>({...d,targetHarian:Number(e.target.value)}))}
            style={{width:"100%",padding:"11px 14px",borderRadius:12,border:"1.5px solid #90caf9",fontSize:14,fontWeight:700,color:"#1a1a2e",outline:"none",background:"#f7faff"}}
          />
        </div>
      )}

      {/* pendapatan */}
      <div className="card" style={{padding:18,marginBottom:10}}>
        <div style={{fontWeight:800,fontSize:13,color:"#2e7d32",marginBottom:12}}>📈 Pendapatan Bulan Ini</div>
        {[
          {label:"Total Omset",    val:rp(totalO)},
          {label:"Rata-rata/hari", val:rp(rata)},
          {label:"Proyeksi 30 hr", val:rp(rata*30)},
        ].map(r=>(
          <div key={r.label} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f0f7ff",fontSize:13}}>
            <span style={{color:"#666"}}>{r.label}</span>
            <span style={{fontWeight:800,color:"#1a1a2e"}}>{r.val}</span>
          </div>
        ))}
      </div>

      {/* biaya tetap */}
      <div className="card" style={{padding:18,marginBottom:10,border:editMode?"2px dashed #90caf9":"none"}}>
        <div style={{fontWeight:800,fontSize:13,color:"#e65100",marginBottom:12}}>
          💸 Biaya Tetap Bulanan
          {editMode&&<span style={{fontSize:10,fontWeight:600,color:"#aaa",marginLeft:8}}>(edit langsung)</span>}
        </div>
        <div style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f0f7ff",fontSize:13}}>
          <span style={{color:"#666"}}>🚰 Air Baku (dari catatan)</span>
          <span style={{fontWeight:800,color:"#1a1a2e"}}>{rp(totalAir)}</span>
        </div>
        {cur.biayaTetap.map(b=>(
          <div key={b.id} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"8px 0",borderBottom:"1px solid #f0f7ff"}}>
            {editMode?(
              <>
                <input value={b.nama} onChange={e=>updItem(b.id,"nama",e.target.value)}
                  style={{flex:1,border:"1px solid #dde8f5",borderRadius:8,padding:"5px 10px",fontSize:12,fontWeight:600,color:"#333",marginRight:8}}/>
                <input type="number" value={b.jumlah} onChange={e=>updItem(b.id,"jumlah",e.target.value)}
                  style={{width:110,border:"1px solid #dde8f5",borderRadius:8,padding:"5px 10px",fontSize:12,fontWeight:700,color:"#1565c0",marginRight:8}}/>
                <button onClick={()=>delItem(b.id)} style={{background:"#ffebee",color:"#c62828",border:"none",borderRadius:8,padding:"5px 8px",fontSize:12,cursor:"pointer"}}>✕</button>
              </>
            ):(
              <>
                <span style={{color:"#666",fontSize:13}}>{b.nama}</span>
                <span style={{fontWeight:800,color:"#1a1a2e",fontSize:13}}>{rp(b.jumlah)}</span>
              </>
            )}
          </div>
        ))}
        {editMode&&(
          <div style={{marginTop:12,background:"#f7faff",borderRadius:12,padding:12}}>
            <div style={{fontWeight:700,fontSize:12,color:"#1565c0",marginBottom:8}}>➕ Tambah Biaya</div>
            <input value={newName} onChange={e=>setNewName(e.target.value)} placeholder="Nama biaya"
              style={{width:"100%",padding:"9px 12px",borderRadius:10,border:"1px solid #dde8f5",fontSize:13,marginBottom:6,color:"#333"}}/>
            <input type="number" value={newAmt} onChange={e=>setNewAmt(e.target.value)} placeholder="Jumlah (Rp)"
              style={{width:"100%",padding:"9px 12px",borderRadius:10,border:"1px solid #dde8f5",fontSize:13,marginBottom:6,fontWeight:700,color:"#1565c0"}}/>
            {addErr&&<div style={{color:"#e53935",fontSize:11,marginBottom:6}}>⚠️ {addErr}</div>}
            <button onClick={addItem} className="rpl" style={{width:"100%",padding:"9px",borderRadius:10,border:"none",background:"#1e88e5",color:"#fff",fontWeight:700,fontSize:13,cursor:"pointer"}}>Tambah Item</button>
          </div>
        )}
        <div style={{display:"flex",justifyContent:"space-between",padding:"10px 0 0",marginTop:4,fontSize:13}}>
          <span style={{fontWeight:700,color:"#444"}}>Total Biaya</span>
          <span style={{fontWeight:900,color:"#e65100"}}>{rp(editMode?dBiaya:totalB)}</span>
        </div>
      </div>

      {/* laba bersih */}
      <div className="card" style={{padding:18,marginBottom:10,background:laba>=0?"linear-gradient(135deg,#e8f5e9,#f1f8e9)":"linear-gradient(135deg,#ffebee,#fce4ec)",border:`1.5px solid ${laba>=0?"#a5d6a7":"#ef9a9a"}`}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
          <div>
            <div style={{fontSize:12,fontWeight:700,color:laba>=0?"#2e7d32":"#b71c1c",marginBottom:4}}>{laba>=0?"💰 Laba Bersih":"⚠️ Rugi"}</div>
            <div style={{fontSize:26,fontWeight:900,color:laba>=0?"#2e7d32":"#c62828"}}>{rp(editMode?dLaba:laba)}</div>
          </div>
          <div style={{width:56,height:56,borderRadius:"50%",background:laba>=0?"#c8e6c9":"#ffcdd2",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26}}>
            {laba>=0?"📈":"📉"}
          </div>
        </div>
        <div style={{marginTop:10,fontSize:12,color:laba>=0?"#388e3c":"#c62828"}}>
          {laba>=0?`Margin ${Math.round((laba/(totalO||1))*100)}% dari total omset`:"Perlu evaluasi — biaya melebihi omset bulan ini"}
        </div>
      </div>

      {/* tips */}
      <div className="card" style={{padding:16,background:"#fffde7",border:"1.5px solid #fff176",fontSize:12,lineHeight:1.7,color:"#5d4037",marginBottom:4}}>
        <strong>💡 Tips Bulan Ini:</strong> Target {rp(settings.targetHarian)}/hari.
        {mon.length===0?" Mulai catat hari ini!":rata>=settings.targetHarian?" Bagus — pertahankan!":`Butuh +${rp(settings.targetHarian-rata)}/hari lagi untuk capai target.`}
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════
   TAB PENGATURAN
═══════════════════════════════════════════ */
function TabPengaturan({settings,saveSettings}){
  const [nama,setNama]=useState(settings.namaDepot);
  const [alamat,setAlamat]=useState(settings.alamat||"");
  const [saved,setSaved]=useState(false);

  const save=()=>{
    saveSettings({...settings,namaDepot:nama.trim()||"Depot Air Saya",alamat:alamat.trim()});
    setSaved(true);setTimeout(()=>setSaved(false),2000);
  };

  return(
    <div className="fade-in">
      <div className="card" style={{padding:20,marginBottom:10}}>
        <div style={{fontWeight:800,fontSize:15,color:"#1565c0",marginBottom:16}}>⚙️ Pengaturan Umum</div>
        {[
          {label:"Nama Depot",key:"nama",val:nama,set:setNama,ph:"Contoh: Depot Air Barokah"},
          {label:"Alamat (tampil di laporan)",key:"alamat",val:alamat,set:setAlamat,ph:"Contoh: Jl. Merdeka No.5, Bandung"},
        ].map(f=>(
          <div key={f.key} style={{marginBottom:14}}>
            <label style={{fontSize:12,fontWeight:700,color:"#555",display:"block",marginBottom:6}}>{f.label}</label>
            <input value={f.val} onChange={e=>f.set(e.target.value)} placeholder={f.ph}
              style={{width:"100%",padding:"12px 14px",borderRadius:12,border:"1.5px solid #dde8f5",fontSize:14,fontWeight:600,color:"#1a1a2e",outline:"none",background:"#f7faff"}}
              onFocus={e=>e.target.style.borderColor="#1e88e5"}
              onBlur={e=>e.target.style.borderColor="#dde8f5"}
            />
          </div>
        ))}
        <button onClick={save} className="rpl" style={{width:"100%",padding:13,borderRadius:14,border:"none",background:saved?"linear-gradient(135deg,#2e7d32,#43a047)":"linear-gradient(135deg,#1565c0,#1e88e5)",color:"#fff",fontSize:14,fontWeight:800,cursor:"pointer",boxShadow:"0 4px 16px rgba(30,107,191,.2)"}}>
          {saved?"✅ Tersimpan!":"💾 Simpan Pengaturan"}
        </button>
      </div>

      <div className="card" style={{padding:20,marginBottom:10}}>
        <div style={{fontWeight:800,fontSize:15,color:"#1565c0",marginBottom:10}}>📌 Info Aplikasi</div>
        {[["Versi","1.1.0"],["Platform","Web & Mobile"],["Penyimpanan","Lokal & Privat"],["Fitur Cetak","Laporan PDF per bulan"]].map(([k,v])=>(
          <div key={k} style={{display:"flex",justifyContent:"space-between",padding:"8px 0",borderBottom:"1px solid #f0f7ff",fontSize:13}}>
            <span style={{color:"#888"}}>{k}</span><span style={{fontWeight:700,color:"#333"}}>{v}</span>
          </div>
        ))}
      </div>

      <div className="card" style={{padding:16,fontSize:12,lineHeight:1.9,color:"#666",background:"#f7faff",border:"1.5px solid #dde8f5"}}>
        <strong style={{color:"#1565c0"}}>💧 Cara Pakai:</strong><br/>
        1. <strong>Input</strong> — catat omset setiap hari<br/>
        2. <strong>Riwayat</strong> — lihat & filter histori<br/>
        3. <strong>Ringkasan → Kustomisasi</strong> — atur biaya<br/>
        4. <strong>Ringkasan → Cetak Laporan</strong> — pilih bulan, cetak PDF<br/>
        5. <strong>Pengaturan</strong> — nama & alamat depot
      </div>
    </div>
  );
}
