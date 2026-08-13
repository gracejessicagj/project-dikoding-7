# Project: Belajar Penerapan Machine Learning untuk Web (Web AI)
## Pembuat: Grace

**RootFacts Web AI** adalah aplikasi Progressive Web App (PWA) yang mengimplementasikan **TensorFlow.js** untuk klasifikasi citra sayuran berbasis AI langsung di dalam browser tanpa memerlukan server backend terpisah.

---

## 🌟 Fitur & Keunggulan

- **Client-Side AI Inference**: Klasifikasi gambar menggunakan model TensorFlow.js yang dieksekusi secara instan dan efisien pada browser pengguna.
- **PWA Ready**: Dilengkapi dengan `manifest.json` dan `sw.js` (Service Worker) yang mendukung caching aset serta kemampuan dipasang pada layar utama (*Add to Home Screen*).
- **Integrasi Kamera & Galeri**: Pengguna dapat mengambil foto sayuran secara langsung melalui kamera atau mengunggah file citra dari galeri.
- **Live Deployment Netlify**: [https://stellar-kleicha-74453f.netlify.app/](https://stellar-kleicha-74453f.netlify.app/)

---

## 📁 Struktur Proyek

```text
root-facts_grace/
├── assets/
│   ├── css/styles.css        # Styling antarmuka utama PWA
│   ├── icons/                # Favicon & Ikon PWA
│   └── js/                   # Service & handler klasifikasi TensorFlow.js
├── model/
│   ├── metadata.json         # Label & metadataklasifikasi
│   ├── model.json            # Arsitektur model TFJS
│   └── weights.bin           # Bobot ter-quantize model TFJS
├── index.html                # Halaman antarmuka utama
├── manifest.json             # PWA Web App Manifest
├── sw.js                     # Service Worker PWA
├── STUDENT.txt               # Link Deployment Netlify
├── LICENSE                   # Lisensi Open Source (MIT)
└── README.md                 # Dokumentasi Proyek
```

---

## 🚀 Cara Menjalankan Secara Lokal

1. Salin atau *clone* repository ini:
   ```bash
   git clone https://github.com/gracejessicagj/project-dikoding-7.git
   ```
2. Jalankan HTTP server lokal:
   ```bash
   npx serve .
   ```
3. Buka browser dan navigasi ke `http://localhost:3000`.

---

## 📜 Lisensi

Proyek ini dilindungi di bawah lisensi [MIT License](LICENSE).
