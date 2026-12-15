# AlcaitHub

Community hub untuk pemain **Alchemia Story**: guide boss, pencari party, dan chat komunitas dalam satu aplikasi web yang bisa dipasang di layar utama HP.

> **Status: Beta.** Fitur terus dikembangkan, jadi beberapa bagian bisa berubah atau belum stabil. Masukan dan laporan bug sangat membantu.

Web: https://firdacaptionore-star.github.io/AlcaitHub/

---

## Fitur

**Komunitas**
- **Global Chat** dengan Reply, Tag pemain (`@namaingame`), dan kirim file (gambar, PDF, TXT, ZIP maksimal 5 MB). Pesan dan file terhapus otomatis setelah 24 jam.
- **Komunitas** (ruang chat kecil) dengan anggota dan pemilik.
- **Notifikasi** saat ditag, dibalas, atau dipanggil ke party, termasuk notifikasi push saat aplikasi ditutup.

**Party Finder**
- Buat atau cari party lengkap dengan jam run, statistik minimum, dan job yang dicari.
- Minta gabung, terima atau tolak oleh ketua, chat khusus party, tombol lonceng untuk memanggil anggota.
- Party hilang otomatis 24 jam setelah dibuat, atau saat run selesai.

**Guide**
- Guide boss: Archelon, Buccanner, Baal, Vulkan, serta Titania & Oberon.
- Item dan drop, senjata upper spirit, cara kerja rune, dan raid boss lapangan.
- Developer dan editor guide dapat menambah, mengubah, dan menghapus isi langsung dari aplikasi.

**Akun**
- Login dengan nickname atau email.
- Peran: pemain, moderator, editor guide, developer.
- Profil dengan job, level, server, dan foto.

**Aplikasi**
- PWA: bisa dipasang di layar utama, tampil layar penuh.
- Titik merah di menu untuk pesan baru.

## Teknologi

| Bagian | Yang dipakai |
|---|---|
| Frontend | HTML, CSS, JavaScript biasa (tanpa framework atau build) |
| Hosting | GitHub Pages |
| Backend | [Supabase](https://supabase.com): Auth, Postgres dengan Row Level Security, Realtime, Storage, Edge Functions, pg_cron |
| PWA | `manifest.json` dan service worker (`sw.js`), Web Push (VAPID) |

## Struktur repo

```
AlcaitHub/
├── index.html        Halaman dan markup
├── style.css         Tampilan dan tema
├── app.js            Seluruh logika aplikasi
├── manifest.json     Pengaturan PWA (nama, ikon, warna)
├── sw.js             Service worker (cache cadangan dan notifikasi push)
└── Assets/           Logo, ikon game, dan ikon PWA
```

Nama folder `Assets` memakai huruf A besar. GitHub Pages membedakan huruf besar dan kecil, jadi semua alamat file harus ditulis sama persis.

## Cara kerja singkat

- Semua data (akun, chat, party, guide, notifikasi) ada di Supabase. Web hanya membaca dan menulis lewat API dengan **Row Level Security**, jadi tiap pemain hanya bisa mengubah datanya sendiri.
- Aksi penting di Party Finder dan notifikasi berjalan lewat fungsi database (RPC) dengan pengecekan di sisi server.
- File chat disimpan di bucket Supabase yang **privat** dan dihapus otomatis oleh tugas terjadwal setelah 24 jam.
- Pembersihan berkala (chat kedaluwarsa, party kedaluwarsa, file, notifikasi lama) dijalankan oleh `pg_cron`.

## Keamanan

- Repo ini hanya berisi kunci **publishable** Supabase, yang memang dirancang untuk dipakai di browser dan dilindungi Row Level Security.
- **Jangan pernah** memasukkan `service_role` key, password SMTP, atau kunci rahasia lain ke repo ini. Jika pernah tertempel di mana pun, segera putar (rotate) kuncinya.
- Halaman memakai Content Security Policy lewat tag `<meta>` di `index.html`. Semua teks dari pengguna ditampilkan sebagai teks biasa, bukan HTML.
- Menemukan celah keamanan? Mohon laporkan langsung ke developer, jangan lewat chat publik.

## Menjalankan dan men-deploy

Tidak ada langkah build.

1. Upload `index.html`, `style.css`, `app.js`, `manifest.json`, `sw.js`, dan folder `Assets/` ke repo.
2. Aktifkan **GitHub Pages** (Settings → Pages → deploy dari branch `main`, folder root).
3. Tunggu sekitar 10 menit sampai situs terbarui. Untuk update, upload ulang file yang berubah dan commit.

Untuk mencoba di komputer sendiri, jalankan server statis dari folder repo, misalnya `python3 -m http.server 8000`, lalu buka `http://localhost:8000`. Service worker dan notifikasi push hanya aktif lewat HTTPS.

## Memasang di HP

- **Android (Chrome):** buka web, tekan tombol **Install Alcait** di Home, atau menu ⋮ → **Instal aplikasi**.
- **iPhone (Safari):** Bagikan → **Tambah ke Layar Utama** (iOS 16.4 ke atas untuk notifikasi push).
- **Brave Android:** aktifkan *Gunakan layanan Google untuk pesan push* di pengaturan Brave agar notifikasi saat tertutup bisa masuk.

## Rencana

- Login email lengkap: daftar, tambah email ke akun lama, lupa password.
- Halaman bertema untuk Minecraft, Roblox, dan Monster Hunter.
- Guide tambahan: lebih banyak boss, informasi job, dan referensi permainan.
- Migrasi database ke region Singapura.

## Kontribusi

Saran dan laporan bug dipersilakan lewat Issues di repo ini atau lewat tombol Lapor di dalam aplikasi. Untuk menambah isi guide, hubungi developer agar akunmu diberi peran editor guide.

## Catatan hak cipta

AlcaitHub adalah proyek komunitas **tidak resmi** dan tidak berafiliasi dengan pengembang atau penerbit game mana pun. Nama dan ikon game (Alchemia Story, Minecraft, Roblox, Monster Hunter) adalah milik pemegang hak masing-masing dan dipakai hanya sebagai rujukan. Informasi guide diterjemahkan dan disusun ulang dari sumber publik komunitas.

## Kredit

Dikembangkan oleh **Dzed**.
