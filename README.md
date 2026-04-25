# 💧 Depot Air — Aplikasi Keuangan Harian

Aplikasi pencatatan keuangan depot air minum. Bisa diakses via web, Android, dan iPhone.

---

## 🚀 CARA DEPLOY (Langkah demi Langkah)

### LANGKAH 1 — Install Node.js
Download dari: https://nodejs.org (pilih versi LTS)

---

### LANGKAH 2 — Upload ke GitHub

1. Buat akun di https://github.com (gratis)
2. Klik tombol **"New repository"**
3. Nama repo: `depot-air`
4. Klik **"Create repository"**
5. Upload semua file dari folder ini

**Cara upload file:**
- Di halaman repo baru, klik **"uploading an existing file"**
- Drag & drop semua file dan folder
- Klik **"Commit changes"**

---

### LANGKAH 3 — Deploy ke Vercel (GRATIS)

1. Buka https://vercel.com
2. Klik **"Sign Up"** → pilih **"Continue with GitHub"**
3. Klik **"Add New Project"**
4. Pilih repo `depot-air`
5. Klik **"Deploy"**

✅ Selesai! Dalam 2 menit aplikasi online di link seperti:
`https://depot-air-xxxx.vercel.app`

---

## 📱 INSTALL DI HP (Tanpa App Store)

### Android:
1. Buka link aplikasi di **Chrome**
2. Ketuk menu **⋮** (titik tiga) di kanan atas
3. Pilih **"Tambahkan ke layar utama"** atau **"Install App"**
4. Ketuk **"Install"**
✅ Ikon muncul di home screen, tampil fullscreen seperti aplikasi asli!

### iPhone / iPad:
1. Buka link aplikasi di **Safari** (wajib Safari, bukan Chrome)
2. Ketuk ikon **Share** (kotak dengan panah ke atas) di bawah
3. Pilih **"Add to Home Screen"** / **"Tambahkan ke Layar Utama"**
4. Ketuk **"Add"**
✅ Ikon muncul di home screen!

---

## ✨ FITUR APLIKASI

- ✏️ **Input harian** — catat omset, biaya air baku, catatan
- 📋 **Riwayat** — filter & lihat histori transaksi
- 📊 **Ringkasan** — laba bersih otomatis, kustomisasi biaya
- 🖨️ **Cetak Laporan PDF** — pilih bulan, cetak/simpan PDF
- ⚙️ **Pengaturan** — nama & alamat depot
- 📶 **Offline** — bisa dipakai tanpa internet setelah pertama kali dibuka
- 💾 **Data tersimpan** di HP/laptop masing-masing (privat & aman)

---

## 🛠️ MENJALANKAN DI KOMPUTER LOKAL

```bash
# Install dependencies
npm install

# Jalankan di browser (http://localhost:3000)
npm start

# Build untuk production
npm run build
```

---

## 📞 Struktur File

```
depot-air/
├── public/
│   ├── index.html       ← Halaman utama
│   ├── manifest.json    ← Konfigurasi PWA
│   ├── sw.js            ← Service Worker (offline)
│   ├── icon-192.png     ← Ikon aplikasi
│   └── icon-512.png     ← Ikon aplikasi besar
├── src/
│   ├── index.js         ← Entry point
│   └── App.jsx          ← Kode utama aplikasi
├── package.json         ← Dependencies
├── vercel.json          ← Konfigurasi Vercel
└── README.md            ← Panduan ini
```
