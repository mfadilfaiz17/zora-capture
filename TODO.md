# TODO Refactoring PIXEL CAPTURE

Daftar ini diurutkan berdasarkan risiko dan dampak terhadap pengguna. Perilaku Netlify dan localhost harus tetap dipertahankan selama pengerjaan.

## Prioritas tinggi

- [ ] Pisahkan JavaScript menjadi modul navigation, audio, camera, capture, review, dan frames.
- [ ] Ganti query DOM berulang dan event inline dengan lapisan UI controller kecil.
- [ ] Buat fungsi `resetSession()` untuk mengatur ulang `capturedFrames`, `retakeIndex`, result, menu, kontrol, dan status secara konsisten.
- [ ] Tambahkan error handling eksplisit untuk setiap `fetch()`, termasuk `/reset`, pemuatan frame, preview, dan retake.
- [ ] Buat service kamera Flask dan pindahkan lifecycle OpenCV keluar dari route utama.
- [ ] Ganti `captured_images` global dengan penyimpanan berbasis sesi sebelum server lokal digunakan banyak pengguna.
- [ ] Tambahkan mekanisme pelepasan kamera OpenCV saat aplikasi berhenti.
- [ ] Uji alur lengkap pada Chrome Android, Safari iOS, desktop Chrome, Flask lokal, dan Netlify HTTPS.

## HTML dan aksesibilitas

- [x] Tambahkan skip link dan landmark main yang jelas untuk pengguna keyboard.
- [x] Pastikan urutan heading tetap logis ketika panel dan review berubah.
- [x] Tambahkan `aria-controls` pada trigger dropdown dan `aria-selected` pada opsi listbox.
- [x] Tambahkan dukungan tombol Escape untuk menu musik, jumlah foto, dan timer.
- [x] Kembalikan fokus ke trigger terkait setelah menu ditutup.
- [x] Ganti pembuatan `innerHTML` kartu review dengan pembuatan DOM atau template yang aman.
- [x] Tambahkan pesan `noscript` bahwa capture kamera membutuhkan JavaScript.
- [x] Tambahkan panduan izin kamera untuk mode browser.

## CSS dan penyelarasan sistem desain

- [ ] Pindahkan warna, border, shadow, dan spacing berulang menjadi CSS custom properties sesuai `DESIGN.md`.
- [ ] Gabungkan selector duplikat seperti `.mode-picker-btn` dan `#resultImage`.
- [ ] Ubah komentar pemeliharaan non-Indonesia/non-Inggris menjadi bahasa yang konsisten.
- [ ] Tambahkan `@media (prefers-reduced-motion: reduce)` untuk mematikan animasi landing dan pulse.
- [ ] Tambahkan breakpoint yang mengubah grid review menjadi satu kolom saat kartu terlalu sempit.
- [ ] Pastikan semua tombol memiliki area sentuh minimal 44px.
- [ ] Pastikan semua kontrol interaktif memiliki style `focus-visible`.
- [ ] Kurangi ketergantungan pada ukuran font tetap agar label panjang dapat membungkus.

## Perilaku JavaScript

- [ ] Buat konstanta bernama untuk mode foto, pilihan timer, dan path asset.
- [ ] Ganti update `innerText` status dengan helper status yang juga mengatur `aria-live`.
- [ ] Tambahkan AbortController untuk membatalkan countdown saat pengguna keluar dari booth.
- [ ] Cegah response review atau frame lama mengubah sesi yang baru.
- [ ] Buat interface service collage terpisah untuk browser dan OpenCV.
- [ ] Revoke object URL frame custom saat diganti atau sesi ditutup.
- [ ] Validasi dimensi frame sebelum komposisi frame upload.
- [ ] Tambahkan test otomatis untuk mode, timer, jumlah review, retake satu foto, dan retake semua.

## Python dan backend

- [ ] Validasi parameter route `mode` sebelum memanggil `int(mode)`.
- [ ] Gunakan bentuk JSON error dan HTTP status yang konsisten pada semua route API.
- [ ] Tambahkan validasi sesi agar retake tidak dapat menargetkan capture invalid atau kedaluwarsa.
- [ ] Pindahkan koordinat penempatan collage ke dictionary konfigurasi mode.
- [ ] Pertahankan import eksplisit di route code.
- [ ] Tambahkan logging terstruktur untuk kamera, pembacaan frame, encoding, dan penyimpanan gambar.
- [ ] Tambahkan test untuk dimensi collage mode 4, mode 6, dan jumlah foto invalid.
- [ ] Tambahkan batas upload dan validasi gambar untuk alur upload frame server-side di masa depan.

## Penambahan menu untuk pemilihan frame

- [x] Pada bagian pemilihan frame tambahkan menu piih frame.
- [x] Posisi pilh frame pindahkan disamping kanan(jika menggunakan desktop/laptop/pc).
- [x] Buat pemindahan frame ini berjalan di all device menyesuaikan dan responsiv.
- [x] Jalankan validasi all browser.
- [x] Update jenis bentuk menu jangan dropdown melainkan menu yang sudah tertera saja posisi tetap samping
- [x] Update Architecture.md, Design_system.md dan Readme.md.

## Refactor Tata Letak Halaman Utama (index.html & CSS)
Tolong perbaiki `index.html` dan CSS terkait agar sesuai dengan standar tata letak modern tanpa menghilangkan tema 8-bit.
- [x] **Header:** Gunakan `display: flex; justify-content: space-between;`. Sejajarkan Logo di kiri, Navigasi di tengah, dan tombol 'MUSIC OFF' di kanan. Ganti garis batas manual dengan `border-bottom`.
- [x] **Hero Section:** Bungkus dengan tag `<main>` dan gunakan Flexbox untuk merapikan jarak (gap) antara teks 'EST 198X', Judul Utama, dan teks di bawahnya.
- [x] **Dialog Box & Tombol:** Pastikan kotak 'READY PLAYER ONE' punya padding yang seimbang dan tombol 'START' berada tepat di bawahnya dalam satu kontainer tengah.
- [x] **Elemen Dekoratif (Kotak melayang):** Masukkan kotak hijau dan ungu ke dalam `<div class="decorations">`. Atur posisinya menjadi `position: absolute;` dan `z-index: -1;` agar tidak merusak tata letak utama.

## Penambahan fitur live foto

- [ ] Pada bagian pengambilan foto diambil dengan live foto atau foto gerak.
- [ ] Pada bagian review foto foto awal dalam keadaan live namun ada tombol switch memilih foto live atau foto biasa.
- [ ] Jika foto berbentuk live berarti simpan dalam .mp4 atau video jika keadaan foto simpan dengan format foto .jpg / .png.
- [ ] Buat update ini berjalan di all device menyesuaikan dan responsiv.

## Branding dan aset

- [x] Tambahkan logo PIXEL CAPTURE transparan di pojok kiri atas.
- [x] Pastikan logo responsif dan memiliki accessible name.


--------------------------------------------------------------------------------------------------------------
## Deployment dan asset

- [ ] Tambahkan konfigurasi Netlify hanya jika redirect atau header memang diperlukan.
- [ ] Pastikan semua MP3 dan frame ikut dilacak dan masuk deployment Netlify.
- [ ] Pertimbangkan mengganti nama file musik tanpa spasi dan memusatkan metadata dalam manifest JSON.
- [ ] Tambahkan cache header untuk asset frame, musik, dan stylesheet yang immutable.
- [ ] Pertahankan hasil generate `static/results/` di luar version control sesuai `.gitignore`.

## Quality dan dokumentasi

- [ ] Tambahkan checklist smoke test browser ke README.
- [ ] Tambahkan screenshot atau demo GIF setelah UI stabil.
- [ ] Dokumentasikan syarat izin kamera dan HTTPS di FAQ serta README.
- [ ] Jalankan validasi HTML, CSS lint, JavaScript lint, dan Python test dalam CI.
- [ ] Perbarui `ARCHITECTURE.md` setiap kali pembagian frontend/backend berubah.