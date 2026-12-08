# Tanean Lanjhang Depth Calculation

Aplikasi web belajar dan analisis **pola tatanan massa** dan **kedalaman ruang** (space syntax) permukiman tradisional Madura *Tanean Lanjhang*. Pendamping aplikasi *Javanese House Depth Calculation* di pindotutuko.id.

Dibuat oleh Pindo Tutuko.

## Fitur
- Denah 2D interaktif: gambar, geser, ubah ukuran, latar jiplak (JPG/PNG/SVG), snap, undo/redo
- Graf akses & justified graph; tabel Depth, TD, MD, RA, D_k, RRA, integrasi, control value, cincin
- Uji pola tatanan massa (8 indikator berbasis literatur) dengan arah utara dapat diatur
- Model 3D & tampak (selatan/utara/timur/barat/atas), tanpa pustaka luar
- Tiga templat: klasik, berhadapan (lahan sempit), keluarga inti
- Tab Belajar (konsep, rumus, glosarium, kuis, cara mengutip, daftar pustaka) dan Riwayat versi
- Simpan proyek JSON (Ctrl+S); ekspor laporan Word (.docx), Excel (.xlsx), PDF, serta CSV dan PNG
- Balon penjelasan istilah dengan rujukan yang dapat diklik (js/glossary.js)
- Buku panduan akademik PDF (Indonesia & Inggris)

## Struktur
```
index.html, style.css, favicon.svg
js/templates.js   fungsi ruang & templat
js/analysis.js    graf akses, ukuran space syntax, uji pola (dapat dipakai di Node)
js/view3d.js      penampil 3D/tampak (canvas)
js/app.js         antarmuka
js/export.js      ekspor DOCX/XLSX/PDF (pustaka di vendor/, dimuat saat dibutuhkan)
js/glossary.js    istilah, balon penjelasan, rujukan
panduan-tanean-lanjeng.pdf / -en.pdf   buku panduan akademik
tools/build_guide.py                   pembangkit PDF panduan (ReportLab)
```

## Pemasangan di pindotutuko.id
Repo: `pindotutuko-hub/tanean`. Salin isi repo ke `wp-content/themes/pindotutuko/assets/apps/tanean-lanjeng/`. Skrip situs (`pt-bridge.js`, `pt-cite.js`, `pt-back.js`) dimuat dari path absolut tema.

## Riwayat versi
- **1.0 (8 Des 2026)** — rilis pertama.

© 2026 Pindo Tutuko. Hak cipta dilindungi. Lihat https://pindotutuko.id/disklamer/
