# AlcaitHub

Community hub untuk pemain **Alchemia Story**: guide boss, pencari party, daftar item dan drop, serta chat komunitas dalam satu aplikasi web yang bisa dipasang di layar utama HP.

**Web:** https://firdacaptionore-star.github.io/AlcaitHub/

> **Status: Beta.** Fitur terus dikembangkan, jadi beberapa bagian bisa berubah. Daftar versi, tanggal, dan pembaruan terbaru **selalu ada di dalam aplikasi**: buka **Home → Pembaruan**. README ini sengaja tidak mencantumkan nomor versi supaya tidak ketinggalan.

---

## Isi

- [Fitur](#fitur)
- [Peran pengguna](#peran-pengguna)
- [Teknologi](#teknologi)
- [Struktur repo](#struktur-repo)
- [Cara kerja](#cara-kerja)
- [Keamanan dan privasi](#keamanan-dan-privasi)
- [Menjalankan dan men-deploy](#menjalankan-dan-men-deploy)
- [Memasang di HP](#memasang-di-hp)
- [Mengelola isi guide](#mengelola-isi-guide)
- [Kontribusi](#kontribusi)
- [Catatan hak cipta](#catatan-hak-cipta)
- [Kredit](#kredit)

---

## Fitur

### Komunitas
- **Global Chat** dengan Reply, Tag pemain memakai nama in-game (`@nama`), dan kirim file (gambar, PDF, TXT, ZIP, maksimal 5 MB). Pesan dan file terhapus otomatis setelah 24 jam.
- **Komunitas**: ruang chat kecil dengan pemilik dan anggota.
- **Notifikasi** (lonceng) saat kamu ditag, dibalas, atau dipanggil ke party. Notifikasi push tetap masuk saat aplikasi ditutup.
- Titik merah di menu untuk pesan baru, pemisah tanggal, dan penanda "pesan baru".

### Party Finder
- Buat atau cari party lengkap dengan jam run, statistik minimum, dan job yang dicari.
- Minta bergabung, terima atau tolak oleh ketua, chat khusus party.
- Tombol lonceng agar anggota bisa memanggil anggota lain ke party atau run.
- Party hilang otomatis 24 jam setelah dibuat, atau 24 jam tanpa aktivitas.

### Guide
- **Guide Boss**, dikelompokkan per kategori (Boss Rune, High Spirit, Elemental, Boss Area, Lainnya): statistik minimum, komposisi party, equipment, mekanik per fase, dan tugas tiap role.
- **Item & Drop**:
  - Daftar drop per boss (boss besar, boss area, raid lapangan, spirit battle, chronicle) dengan peluang, jumlah, dan tier.
  - **Cari item** dengan nama Inggris atau Jepang, lengkap dengan boss mana yang menjatuhkannya.
  - Info senjata upper spirit, cara kerja rune dan piercing, syarat masuk boss, dan raid boss lapangan.
- Nama item dan map memakai **bahasa Inggris** karena itulah yang dihafal pemain. Penjelasannya dalam bahasa Indonesia. Terjemahan nama yang belum punya versi resmi bersifat tidak resmi.
- **Editor guide** dapat menambah, mengubah, dan menghapus isi langsung dari aplikasi (lihat [Mengelola isi guide](#mengelola-isi-guide)).
- Aplikasi mengingat halaman dan posisi terakhir, jadi tidak kembali ke Home setelah kamu melihat foto atau berpindah aplikasi.

### Akun dan profil
- Login dengan nickname atau email.
- Profil dengan nama in-game, job, level, server, jam bermain, dan foto.

### Aplikasi (PWA)
- Bisa dipasang di layar utama, tampil layar penuh, dan punya splash screen.
- Tampilan Home dengan pilihan game, ikon game, dan daftar pembaruan.

---

## Peran pengguna

| Peran | Bisa apa |
|---|---|
| Pemain | Chat, party, membaca guide, profil sendiri |
| Moderator | Mengelola konten komunitas |
| Editor guide | Menambah dan mengubah isi guide, drop item, dan section teks |
| Developer | Semua di atas, ditambah Developer Console dan pengelolaan teknis |

Peran disimpan di sisi server (metadata akun Supabase) dan diperiksa lagi oleh database, bukan hanya oleh tampilan web.

---

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Frontend | HTML, CSS, JavaScript biasa (tanpa framework dan tanpa build) |
| Hosting | GitHub Pages |
| Backend | [Supabase](https://supabase.com): Auth, Postgres dengan Row Level Security, Realtime, Storage, Edge Functions, pg_cron, pg_net |
| PWA | `manifest.json`, service worker (`sw.js`), Web Push (VAPID) |

---

## Struktur repo

```
AlcaitHub/
├── index.html        Halaman dan markup
├── style.css         Tampilan dan tema
├── app.js            Seluruh logika aplikasi
├── manifest.json     Pengaturan PWA (nama, ikon, warna)
├── sw.js             Service worker (cache cadangan dan notifikasi push)
└── Assets/           Logo, ikon game, ikon PWA, dan video splash
```

Nama folder `Assets` memakai huruf **A besar**. GitHub Pages membedakan huruf besar dan kecil, jadi alamat file harus ditulis persis sama.

Ikon game dibaca dari `Assets/` berdasarkan nama file (misalnya `minecraft-web-icon.webp`). Mengganti gambar cukup dengan mengunggah file dengan nama yang sama.

---

## Cara kerja

- Semua data (akun, chat, party, guide, drop item, notifikasi) ada di Supabase. Web membaca dan menulis lewat API dengan **Row Level Security**, jadi tiap pemain hanya bisa mengubah datanya sendiri.
- Aksi penting (Party Finder, panggilan party, notifikasi) berjalan lewat fungsi database (RPC) dengan pemeriksaan di sisi server.
- Notifikasi dibuat oleh trigger database, lalu dikirim sebagai Web Push oleh Edge Function.
- File chat disimpan di bucket Supabase yang **privat**. Pembersihan berkala (chat, party, file, notifikasi lama) dijalankan oleh `pg_cron`.
- Isi guide (boss, drop, section teks) disimpan di tabel Supabase, bukan di kode, sehingga editor guide bisa memperbaruinya tanpa upload ulang file.
- Daftar pembaruan di Home ditulis di `index.html`. Setiap rilis menambah satu item pembaruan dengan nomor versi dan tanggal.

---

## Keamanan dan privasi

- Repo ini hanya berisi kunci **publishable** Supabase, yang memang dirancang untuk dipakai di browser dan dilindungi Row Level Security.
- **Jangan pernah** memasukkan `service_role` key, password SMTP, kunci VAPID privat, atau rahasia lain ke repo. Jika pernah tertempel di mana pun, segera putar (rotate) kuncinya.
- Halaman memakai Content Security Policy lewat tag `<meta>` di `index.html`. Teks dari pengguna ditampilkan sebagai teks biasa, bukan HTML.
- Website tidak meminta password akun game. Jangan bagikan password atau kunci rahasia kepada siapa pun.
- Email pengguna tidak ditampilkan ke pemain lain.
- Menemukan celah keamanan? Mohon laporkan langsung ke developer, jangan lewat chat publik.

---

## Menjalankan dan men-deploy

Tidak ada langkah build.

1. Upload `index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js`, dan folder `Assets/` ke repo. Untuk update biasa, upload ulang `index.html`, `style.css`, `app.js`, dan `sw.js` sekaligus dalam satu commit.
2. Aktifkan **GitHub Pages** (Settings → Pages → deploy dari branch `main`, folder root).
3. Tunggu sekitar 10 menit sampai situs terbarui.

Untuk mencoba di komputer sendiri, jalankan server statis dari folder repo, misalnya `python3 -m http.server 8000`, lalu buka `http://localhost:8000`. Service worker dan notifikasi push hanya aktif lewat HTTPS.

---

## Memasang di HP

- **Android (Chrome):** buka web, tekan **Install Alcait** di Home, atau menu ⋮ → **Instal aplikasi**.
- **iPhone (Safari):** Bagikan → **Tambah ke Layar Utama** (iOS 16.4 ke atas untuk notifikasi push).
- **Brave Android:** aktifkan *Gunakan layanan Google untuk pesan push* di pengaturan Brave agar notifikasi saat tertutup bisa masuk.

---

## Mengelola isi guide

Untuk akun dengan peran editor guide atau developer:

- **Tambah item:** di tab Item & Drop atau di bagian Drop item tiap boss, tekan **+ Tambah item**. Pilih boss dan tier, tulis satu item per baris (jumlah di belakang nama, misalnya `Magic Coin [Gold] x7`), pilih peluang, lalu simpan. Item yang sudah ada ditandai.
- **Edit dan hapus drop:** tombol Edit dan Hapus ada di tiap item.
- **Edit section teks:** tombol **Edit section** di tab Item & Drop. Format: `# judul kecil`, `- poin`, `| kolom | kolom |` untuk tabel, baris biasa untuk paragraf.
- **Guide boss:** tombol **+ Tambah boss** (dengan kategori) dan **+ Tambah entri**. Boss yang baru punya daftar drop bisa diaktifkan dengan **Mulai isi guide boss ini**.
- Tiap entri menampilkan siapa yang terakhir memperbarui.

Nama developer dan editor guide ditampilkan di footer aplikasi.

---

## Rencana

Rencana yang sedang dikerjakan dan yang akan datang ada di aplikasi: **Home → Akan datang**. Gambaran besarnya:

- Login email lengkap (daftar, tambah email ke akun lama, lupa password).
- Halaman bertema untuk game lain.
- Guide yang terus diperluas oleh para editor.
- Peningkatan stabilitas menuju rilis stabil.

---

## Kontribusi

Saran dan laporan bug dipersilakan lewat Issues di repo ini atau lewat tombol Lapor di dalam aplikasi. Untuk membantu mengisi guide, hubungi developer agar akunmu diberi peran editor guide.

---

## Catatan hak cipta

AlcaitHub adalah proyek komunitas **tidak resmi** dan tidak berafiliasi dengan pengembang atau penerbit game mana pun. Nama dan ikon game (Alchemia Story, Minecraft, Roblox, Monster Hunter) adalah milik pemegang hak masing-masing dan dipakai hanya sebagai rujukan. Informasi guide diterjemahkan dan disusun ulang dari sumber publik komunitas (termasuk wiki berbahasa Jepang dan situs resmi), dan angka bisa berubah setelah patch game.

---

## Kredit

Dikembangkan oleh **Dzed**. Para editor guide tercantum di footer aplikasi.
