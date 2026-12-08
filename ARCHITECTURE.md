# Arsitektur PIXEL CAPTURE

## 1. Gambaran sistem

PIXEL CAPTURE adalah aplikasi photobooth static-first dengan backend Flask/OpenCV opsional.

Aplikasi memiliki dua mode runtime:

### Mode hosting: Netlify/static

- Netlify menyajikan `index.html` dan asset statis.
- Browser meminta akses kamera melalui `navigator.mediaDevices.getUserMedia()`.
- Foto ditangkap ke canvas browser.
- Pembuatan collage dan komposisi frame dilakukan di browser.
- Tidak ada proses Python yang berjalan di Netlify.

### Mode lokal: Flask/OpenCV

- Flask menyajikan halaman dan route asset kompatibel.
- OpenCV membuka kamera komputer.
- `/video_feed` mengirim feed kamera MJPEG.
- `/capture`, `/captured-preview`, `/retake/<index>`, dan `/reset` mengelola sesi capture sementara.
- `/generate/<mode>` membuat collage menggunakan Pillow.

## 2. Struktur folder saat ini

```text
.
├── index.html
├── .gitignore
├── DESIGN.md
├── ARCHITECTURE.md
├── TODO.md
├── README.md
└── diy_photoboth/
    ├── app.py
    ├── requirements.txt
    ├── frames/
    │   ├── frames.json
    │   ├── LupyFrame.png
    │   ├── NailongFrame.png
    │   ├── SpiderFrame.png
    │   ├── SpiderFrame2.png
    │   └── HTTYDragonFrame.png
    └── static/
        ├── style.css
        ├── script.js
        ├── music/
        │   ├── Otherside.mp3
        │   ├── Thief Theme.mp3
        │   └── Ward.mp3
        └── results/
```

Virtual environment lokal `photobooth_env` di-ignore dan tidak boleh masuk ke source deployment.

## 3. Model halaman

Frontend saat ini adalah aplikasi satu halaman berbasis section, bukan SPA framework:

1. Navigasi menampilkan bagian Home, FAQ, Privacy Policy, atau Contact.
2. `START` menyembunyikan panel publik dan menampilkan `#boothApp`.
3. Booth membuka kamera sesuai mode runtime.
4. Pengguna memilih jumlah foto dan timer.
5. Capture menghasilkan empat atau enam foto.
6. Review menampilkan setiap foto dan mendukung retake satu foto atau semua foto.
7. Continue membuat collage dan memuat frame yang sesuai.
8. Panel `CHOOSE FRAME` menampilkan frame folder yang sesuai mode di sisi kanan collage pada desktop.
9. Pada mobile, panel frame ditumpuk di bawah collage agar tetap mudah disentuh.
10. Pemilihan frame bawaan atau upload frame custom menimpa collage.
11. Download menyimpan gambar akhir; Retake memulai sesi baru.

State saat ini disimpan pada variabel JavaScript tingkat modul seperti `cameraStream`, `capturedFrames`, `collageImageUrl`, `retakeIndex`, dan `isCapturing`.

## 4. Bagian frontend

`index.html` berisi:

- Navigasi dan panel informasi.
- Music picker dan elemen audio.
- Kontrol booth.
- Elemen kamera browser dan OpenCV.
- Kartu review.
- Menu pemilihan frame, upload frame custom, download, dan retake.

`diy_photoboth/static/style.css` berisi:

- Tema pixel global.
- Panel landing dan informasi.
- Style tombol dan dropdown.
- Monitor kamera dan grid review.
- Media query desktop/mobile.

`diy_photoboth/static/script.js` berisi:

- Navigasi panel.
- Pemilihan musik.
- Pembukaan dan pembersihan kamera.
- Countdown dan alur capture.
- State review dan retake.
- Pembuatan collage browser.
- Pemuatan frame berdasarkan mode.
- Pembukaan/penutupan menu frame dan komposisi frame bawaan atau custom.

## 5. Route backend

| Route | Method | Fungsi |
| --- | --- | --- |
| `/` | GET | Menampilkan halaman utama |
| `/diy_photoboth/static/<path>` | GET | Menyajikan path asset Netlify secara lokal |
| `/diy_photoboth/frames/<path>` | GET | Menyajikan asset frame secara lokal |
| `/video_feed` | GET | Mengirim stream kamera OpenCV dalam format MJPEG |
| `/capture` | POST | Menambahkan frame OpenCV terbaru |
| `/captured-preview` | GET | Mengembalikan foto sementara sebagai data URL |
| `/retake/<index>` | POST | Mengganti satu foto OpenCV |
| `/reset` | POST | Menghapus sesi capture lokal |
| `/frame-library/<mode>` | GET | Mencari frame sesuai dimensi mode 4 atau 6 foto |
| `/frames/<path>` | GET | Menyajikan file frame |
| `/generate/<mode>` | POST | Membuat dan menyimpan collage |

## 6. Aturan asset dan frame

- Frame empat foto harus berukuran `1280x960`.
- Frame enam foto harus berukuran `1280x1440`.
- Netlify menggunakan `frames/frames.json`.
- Flask lokal memeriksa dimensi gambar dan mengembalikan file yang sesuai.
- File musik direferensikan melalui path eksplisit di `script.js`.

Menu frame menggunakan dua sumber:

- Mode static membaca daftar frame dari `diy_photoboth/frames/frames.json`.
- Mode Flask meminta `/frame-library/<mode>` agar backend memfilter frame berdasarkan dimensi.
- Panel `CHOOSE FRAME` selalu terlihat sehingga pilihan frame dapat diakses tanpa dropdown.
- Frame custom dibuat sebagai object URL lokal, dikomposisikan di browser, lalu direvoke saat sesi di-reset atau file diganti.

## 7. State dan lifecycle

Resource kamera harus dihentikan saat keluar dari booth. Mode browser menghentikan media track; mode lokal saat ini dapat mempertahankan kamera OpenCV sampai proses Flask berhenti.

State capture backend saat ini bersifat global pada proses. Ini cukup untuk satu pengguna lokal, tetapi belum cocok untuk banyak pengguna secara bersamaan tanpa isolasi sesi.

## 8. Arsitektur yang direkomendasikan

Untuk pemeliharaan berikutnya, pisahkan tanggung jawab menjadi:

```text
frontend/
  index.html
  styles/
  modules/
    navigation.js
    audio.js
    camera.js
    capture-flow.js
    review.js
    frames.js
backend/
  app.py
  camera_service.py
  collage_service.py
  frame_service.py
```

Pertahankan path static Netlify saat melakukan ekstraksi modul. Netlify tidak boleh bergantung pada Flask.

## 9. Alur pengguna (FLOW)

Dokumen ini mendefinisikan alur pengguna. Fondasi utama tetap alur awal ZORA CAPTURE. Fitur tambahan terinspirasi dari jepreto.com (alur: pilih template -> kamera atau unggah -> edit -> unduh), dibatasi untuk pemakaian online langsung, bukan model bisnis.

### 1. Prinsip

- Alur awal tidak diubah urutannya. Tambahan bersifat opsional dan tidak menambah klik wajib.
- Tanpa login, tanpa pembayaran, tanpa iklan, tanpa server wajib.
- Foto diproses di browser. Mode Flask/OpenCV lokal tetap berjalan seperti sekarang.
- Tema 8-bit dan aturan `DESIGN.md` berlaku untuk semua layar baru.
- Berlaku untuk semua perangkat (mobile, tablet, desktop).

### 2. Alur awal (fondasi, tetap)

```text
LANDING -> START -> BOOTH
  -> pilih jumlah foto (4 / 6)
  -> pilih timer (3 / 5 / 10 detik)
  -> CAPTURE (countdown)
  -> REVIEW (retake satu foto / RETAKE ALL)
  -> CONTINUE (buat collage)
  -> CHOOSE FRAME (frame bawaan / upload frame custom)
  -> DOWNLOAD
  -> RETAKE (sesi baru)
```

### 3. Alur baru (fondasi + tambahan)

Tanda [+] adalah tambahan. Semua tambahan opsional.

```text
LANDING -> START -> BOOTH
  -> pilih jumlah foto (4 / 6)
  -> pilih timer (3 / 5 / 10 detik)
  -> [+] sumber foto: CAMERA (default) atau UPLOAD PHOTO
  -> CAPTURE (countdown) atau pilih file dari perangkat
  -> REVIEW (retake satu foto / RETAKE ALL)
  -> [+] ADJUST per foto (geser dan zoom agar pas di slot)
  -> CONTINUE (buat collage)
  -> CHOOSE FRAME (bawaan / upload custom)
       [+] kategori dan preview cepat sebelum diterapkan
  -> DOWNLOAD
       [+] SHARE (Web Share API di perangkat yang mendukung)
  -> RETAKE (sesi baru)
```

### 4. Tambahan dari referensi Jepreto

| Fitur Jepreto | Tambahan di ZORA CAPTURE | Status |
| --- | --- | --- |
| Kamera atau unggah | Opsi `UPLOAD PHOTO` selain kamera. Foto upload masuk ke slot yang sama dengan hasil capture. | Ditambah |
| Edit posisi foto di frame | Langkah `ADJUST`: geser dan zoom per foto sebelum collage dibuat. | Ditambah |
| Katalog template | Daftar frame diberi kategori dan preview. Sumber tetap `frames.json` (static) dan `/frame-library/<mode>` (Flask). | Ditambah |
| Template PNG transparan buatan sendiri | Sudah ada: `UPLOAD CUSTOM FRAME`. Tambah validasi dimensi dan panduan ukuran 1280x960 / 1280x1440. | Disempurnakan |
| Unduh hasil kualitas tinggi | Sudah ada. Pertahankan resolusi penuh. | Tetap |
| Siap dibagikan | Tombol `SHARE` memakai `navigator.share` bila ada, jika tidak ada tombol disembunyikan. Tombol `DOWNLOAD` tetap. | Ditambah |
| Tanpa iklan, template gratis | Sesuai prinsip proyek. | Tetap |

### 5. Di luar cakupan (sengaja tidak diambil)

Bagian komersial dan akun dari Jepreto tidak dibuat:

- Software booth berbayar, pricing, QRIS, voucher, laporan penjualan.
- Login, dashboard operator, dashboard kreator.
- Marketplace kreator, peringkat kreator, template publik/private per akun.
- Galeri online yang menyimpan foto pengguna di server.

Catatan: fitur live foto di `TODO.md` adalah pekerjaan terpisah dan tidak dibahas di dokumen ini.

### 6. Perilaku per mode runtime

| Fitur | Browser (Netlify HTTPS) | Flask/OpenCV lokal |
| --- | --- | --- |
| CAMERA | `getUserMedia` ke canvas | `/video_feed` dan `/capture` |
| UPLOAD PHOTO | `<input type="file">`, dibaca di browser | Sama, diproses di browser agar tidak perlu route baru |
| ADJUST | Canvas di browser | Canvas di browser |
| Collage | Canvas di browser | `/generate/<mode>` (Pillow) atau canvas |
| SHARE | `navigator.share` | `navigator.share` |

Untuk mode Flask, hasil ADJUST harus ikut dikirim ke collage. Keputusan teknis ini dibahas sebelum implementasi.

### 7. Aturan UI untuk langkah baru

- Pilihan sumber foto: dua tombol pixel, `CAMERA` dan `UPLOAD PHOTO`, area sentuh minimal 44px.
- ADJUST: satu foto per tampilan, kontrol geser dan zoom dengan tombol `+` / `-` dan drag. Tombol `RESET` dan `DONE`.
- Pada mobile, kontrol ADJUST disusun vertikal. Tidak ada scroll horizontal.
- Semua status memakai `aria-live`. Semua kontrol punya `focus-visible`.
- Foto upload divalidasi: hanya JPG/PNG/WEBP, ukuran dibatasi, pesan error singkat.

### 8. Privasi

- Foto kamera dan upload tidak dikirim ke server di mode browser.
- Update teks Privacy Policy dan FAQ di `index.html` jika `UPLOAD PHOTO` ditambahkan.

### 9. Tahap pengerjaan yang disarankan

1. Tahap 1: `UPLOAD PHOTO` (sumber foto), termasuk validasi file.
2. Tahap 2: `ADJUST` per foto.
3. Tahap 3: kategori dan preview frame.
4. Tahap 4: tombol `SHARE`.
5. Tahap 5: update `README.md`, `ARCHITECTURE.md`, `DESIGN.md`, dan `TODO.md`.

Setiap tahap diuji pada mode browser dan Flask, 4 foto dan 6 foto, mobile dan desktop.

### 10. Kriteria selesai

- [ ] Alur awal tetap berjalan tanpa langkah wajib baru.
- [ ] Pengguna dapat memakai UPLOAD PHOTO tanpa kamera.
- [ ] ADJUST mengubah hasil collage sesuai posisi dan zoom.
- [ ] Frame dapat dipilih per kategori dan tetap sesuai mode 4 / 6 foto.
- [ ] SHARE muncul hanya jika didukung perangkat.
- [ ] Tidak ada login, pembayaran, atau iklan.
- [ ] Tidak ada scroll horizontal pada 320px sampai desktop.
- [ ] `node --check diy_photoboth/static/script.js` dan `git diff --check` lolos.
