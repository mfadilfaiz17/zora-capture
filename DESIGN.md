# DESIGN - ZORA CAPTURE (Tema 8-bit, All Device)

Panduan desain visual bertema 8-bit untuk ZORA CAPTURE. Berlaku untuk semua perangkat: mobile, tablet, dan desktop. Dokumen ini adalah satu-satunya acuan desain (menggantikan `DESIGN_SYSTEM.md`). Implementasi ada di `diy_photoboth/static/style.css`. Alur pengguna ada di `ARCHITECTURE.md` bagian 9.

> Catatan: token warna di bawah belum dideklarasikan sebagai CSS custom properties di `style.css` (kode masih memakai nilai hex langsung). Migrasi ke `:root { --color-... }` ada di `TODO.md`.

## 1. Prinsip desain

- Identitas arcade 8-bit: latar gelap bergaya CRT, border kotak, shadow tegas tanpa blur, animasi bertahap.
- Mobile-first: rancang mulai dari layar 320px, lalu perluas ke tablet dan desktop.
- Aksesibel: kontras tinggi, `focus-visible` jelas, area sentuh minimal 44px, `aria-live` untuk status.
- Hormati `prefers-reduced-motion`.
- Jangan memakai kontrol pastel atau rounded modern pada alur photobooth utama.
- Label singkat dan berbahasa Inggris karena font pixel berukuran lebar.

## 2. Palet warna

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| `--color-bg` | `#1a1a1a` | Latar halaman dan efek CRT |
| `--color-surface` | `#2b2b2b` | Permukaan utama aplikasi |
| `--color-black` | `#000000` | Border pixel dan shadow tegas |
| `--color-white` | `#ffffff` | Teks utama dan border kontras |
| `--color-gray` | `#c0c0c0` | Permukaan tombol pixel klasik |
| `--color-gray-dark` | `#808080` | Bevel tombol dan border sekunder |
| `--color-blue` | `#185abd` | Kartu informasi dan opsi terpilih |
| `--color-yellow` | `#ffcc00` | Judul, navigasi aktif, penekanan |
| `--color-red` | `#ff0000` | Shadow judul dan error |
| `--color-green` | `#00ff00` | Pesan sukses dan status aktif |
| `--color-magenta` | `#ff00aa` | Aksen khusus landing page |

Aturan kontras:

- Teks isi memakai putih atau hitam pada permukaan yang kontras.
- Kuning hanya untuk penekanan, bukan paragraf panjang.
- Hijau hanya untuk status sukses.

## 3. Tipografi

- Font utama: `Press Start 2P` (Google Fonts), fallback `monospace`.
- `line-height: 1.5-1.8` untuk teks penjelasan; teks tidak boleh bertumpuk pada layar sempit.

| Peran | Desktop | Mobile |
| --- | --- | --- |
| Judul utama | `clamp(28px, 4vw, 48px)` | `clamp(22px, 8vw, 34px)` |
| Judul bagian | `clamp(18px, 2.4vw, 30px)` | `18px-24px` |
| Tombol utama | `12px-16px` | `10px-12px` |
| Tombol utilitas | `9px-12px` | `8px-10px` |
| Status kecil | `8px-12px` | `7px-9px` |

## 4. Spacing dan layout

- Skala spacing: `4px 8px 12px 16px 24px 32px 48px`.
- Gunakan Flexbox (`display: flex`) dan `gap`, bukan margin/padding manual untuk menggeser posisi.
- Padding horizontal utama memakai `clamp()` dan nyaman mulai 320px.
- Gunakan `min-height`, hindari tinggi tetap untuk bagian berisi konten.
- Struktur semantik: `<header>` untuk navigasi dan `<main>` untuk konten.
- Elemen dekoratif (kotak melayang) dibungkus `<div class="decorations">` dengan `position: absolute; z-index: -1;`.

## 5. Breakpoint responsif

Breakpoint yang dipakai di `style.css`: `max-width: 700px` dan `max-width: 420px`.

| Perangkat | Rentang lebar | Perilaku |
| --- | --- | --- |
| Mobile kecil | 320px-420px | Satu kolom, tipografi ringkas, aksi selebar penuh |
| Mobile besar / tablet kecil | 421px-700px | Kontrol boleh membungkus, review satu kolom bila perlu, header ringkas dengan tombol menu |
| Tablet besar / desktop | 701px ke atas | Review dua kolom, kontrol horizontal, navigasi di tengah header |

Persyaratan:

- Tidak boleh ada scroll horizontal.
- Header <= 700px: logo kiri, music picker, tombol menu pojok kanan.
- Navigasi mobile berupa panel vertikal rata kanan dengan link minimal 44px.
- Jangan menyembunyikan aksi penting hanya lewat hover.

## 6. Komponen

### Header

Flex `space-between`: logo kiri, navigasi tengah, tombol MUSIC kanan; `border-bottom` sebagai pemisah. Item aktif: teks kuning dengan shadow merah. Tombol menu mobile memakai `aria-expanded` dan `aria-controls`.

### Tombol pixel

- Sudut kotak, border hitam `4px`, permukaan abu-abu dengan bevel putih/abu gelap.
- Shadow hitam tegas `4px-8px`; state ditekan bergeser sekitar `2px`.
- Teks huruf kapital, `type="button"` eksplisit.
- Hierarki: Primary (kuning/magenta), Secondary (abu-abu klasik), Reset (`RETAKE ALL`), Utility (`BACK`).
- Wajib ada state: hover, active, disabled, `focus-visible`, dan area sentuh minimal 44px.

### Dialog box dan hero

Kotak `READY PLAYER ONE` dengan padding seimbang dan tombol `START` tepat di bawahnya dalam satu kontainer tengah.

### Music picker

Kompak, gaya pixel yang sama dengan kontrol lain, menu terbuka ke bawah dan tetap di dalam viewport. Tiga pilihan lagu plus `MUSIC OFF`. Tutup dengan klik luar atau Escape.

### Monitor kamera

Rasio `4 / 3`, `width: min(78vw, 820px)` di layar besar dan `100%` di mobile, latar hitam, `object-fit: cover`.

### Grid review

Dua kolom di layar lebar, satu kolom bila kartu terlalu sempit. Satu kartu berisi foto (`aspect-ratio: 4 / 3`), label shot, dan tombol retake. Aksi disusun vertikal di layar sempit.

### Panel CHOOSE FRAME

Selalu terlihat setelah collage dibuat. Desktop: collage di kiri, panel di kanan. Mobile: panel di bawah collage. Berisi daftar frame bawaan dan `UPLOAD CUSTOM FRAME` / `APPLY CUSTOM FRAME`. Nama frame terpilih tampil di judul panel. Ukuran frame: 4 foto `1280x960`, 6 foto `1280x1440`.

### Navigasi

- Desktop: link di tengah header, boleh membungkus dengan jarak konsisten.
- Mobile (<= 700px): tombol menu tiga garis di kanan header, minimal 44px, dengan `aria-expanded` dan `aria-controls`.
- Panel navigasi mobile vertikal, rata kanan, link minimal 44px. Tertutup setelah link dipilih.
- Item aktif terlihat jelas di perangkat sentuh, tidak hanya saat hover.
- Ukuran tombol memakai `clamp()` atau `min()`, bukan lebar tetap.

### Pilihan sumber foto (CAMERA / UPLOAD PHOTO)

- Dua tombol pixel dalam satu grup (`role="group"`), status terpilih lewat `aria-pressed` dan warna kuning.
- Area sentuh minimal 44px. Di mobile, tombol berbagi lebar baris.
- Hanya tampil di mode browser. Disembunyikan di mode Flask/OpenCV.
- UPLOAD PHOTO meminta tepat 4 atau 6 foto sesuai mode. Format JPG, PNG, WEBP, maksimal 10 MB per foto. Pesan error singkat lewat status.

### ADJUST foto

- Panel satu foto: kanvas rasio `4 / 3`, lebar `min(78vw, 640px)`, `touch-action: none`.
- Kontrol: drag atau tombol panah, slider zoom 100%-300%, tombol `-` dan `+`, serta `RESET`, `CANCEL`, `DONE`.
- Foto asli disimpan, sehingga penyesuaian berulang tidak menurunkan kualitas.
- Mobile: tombol aksi disusun vertikal, tanpa scroll horizontal.
- Hanya di mode browser. Tombol `ADJUST THIS PHOTO` ada di setiap kartu review.

### Thumbnail dan kategori frame

- Setiap tombol frame menampilkan thumbnail (`aspect-ratio: 4 / 3`) dan nama.
- Kategori bersifat opsional lewat field `category` di `frames.json`. Tombol filter hanya muncul jika ada lebih dari satu kategori.
- Tombol filter memakai `aria-pressed`, minimal 44px.

### SHARE

- Tombol `SHARE` memakai Web Share API dengan file gambar. Disembunyikan jika perangkat tidak mendukung.
- Membatalkan dialog bagikan tidak menampilkan error. `DOWNLOAD` selalu tersedia.

## 7. Efek pixel

- Border tebal tanpa radius, shadow keras tanpa blur.
- `image-rendering: pixelated` untuk aset pixel.
- Efek CRT (scanline) pada latar.

## 8. Animasi dan gerak

- Animasi bertahap bergaya `steps()`, bukan transisi halus.
- Landing dan pulse dinonaktifkan di `@media (prefers-reduced-motion: reduce)`.
- Jangan memulai kamera atau audio tanpa aksi pengguna.

## 9. Aksesibilitas

- Urutan heading semantik; skip link dan landmark `main`.
- `aria-live` untuk countdown, status, dan perubahan review.
- Accessible name untuk kontrol berbasis ikon dan logo.
- Fokus kembali ke trigger setelah menu ditutup.
- Pesan error izin kamera mudah dibaca di mobile.

## 10. Checklist verifikasi all device

- [ ] Mobile sempit (320-390px) tanpa scroll horizontal
- [ ] Mobile besar (421-700px), menu header dan panel navigasi
- [ ] Tablet dan desktop/laptop (701px+), review dua kolom, frame di kanan collage
- [ ] Chrome Android, Safari iOS, Chrome desktop
- [ ] Mode Flask/OpenCV lokal dan mode kamera browser (Netlify HTTPS)
- [ ] Navigasi keyboard dan `focus-visible` pada semua kontrol
- [ ] `prefers-reduced-motion` mematikan animasi

## 11. Aturan pengembangan

Sebelum menambah komponen:

1. Gunakan token warna yang sudah ada.
2. Gunakan pola tombol pixel yang sudah ada.
3. Tentukan perilaku desktop dan mobile.
4. Tambahkan accessible name dan state fokus.
5. Uji mode kamera browser dan Flask/OpenCV.

Interaksi:

- Tutup dropdown saat klik di luar atau menekan Escape.
- Pertahankan fokus keyboard saat membuka menu dan masuk ke review.
- Jangan memulai kamera atau audio tanpa aksi pengguna yang jelas.
- Volume mengikuti sistem operasi/browser; jangan menambah pengaturan volume kedua.
- Jangan menambahkan kontrol pastel atau rounded modern pada alur photobooth utama.
