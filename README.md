# Pilahero

Game edukasi pilah sampah dan 3R untuk siswa SD dan SMP di Kota Cilegon. Prototipe untuk mata kuliah Komputer dan Masyarakat (52407), Universitas Pertamina. Mitra: DLH Kota Cilegon dan sekolah.

> **Status: prototipe untuk demo 7 Januari 2027, bukan rilis publik.** Semua kartu sampah dan pilihan bekal masih **data contoh** yang perlu dicek ke sumber resmi. Daftarnya ada di [docs/DATA-CONTOH.md](docs/DATA-CONTOH.md).

## Isi aplikasi

| Bagian | Untuk siapa | Isi |
|---|---|---|
| Markas | Siswa | Pintu ke empat mini game. Tiap game punya versi SD dan SMP. |
| Arena Pilah | Siswa | Memilah sampah ke tong. SD memakai 2 tong, SMP memakai 5 kategori bank sampah. |
| Bekal Bijak | Siswa | **Kurangi.** Memilih bekal dan jajan dengan sampah paling sedikit (meteran kantong sampah dan uang kas). |
| Bengkel Kreasi | Siswa | **Pakai lagi.** Mencocokkan barang bekas dengan kreasinya, serta menilai mana yang aman dipakai ulang. |
| Perjalanan Sampah | Siswa | **Daur ulang.** Mengurutkan perjalanan sampah dan simulasi meja bank sampah. Pesan penutupnya mengajak kembali ke Kurangi. |
| Kamus dan Album | Siswa | Semua kartu beserta alasannya, dan kartu yang sudah dikuasai. |
| Misi Kelas | Siswa | Masuk dengan kode kelas (opsional) untuk menambah Energi Kelas. |
| Dasbor guru | Guru | Kode kelas, Misi Kelas, dan kartu yang sering salah per kelas. |
| Mode Proyektor | Guru | Game yang sama dalam tampilan besar untuk dimainkan bersama satu kelas. |

## Menjalankan di komputer sendiri

### Yang perlu dipasang

- **Node.js 20 atau lebih baru** (diuji dengan Node 24)
- **Docker Desktop**, untuk database PostgreSQL lokal. Kalau sudah punya PostgreSQL 16 sendiri, Docker boleh dilewati; ubah `DATABASE_URL` di `apps/api/.env`.

### Langkah pertama kali

Jalankan dari folder `pilahero`:

```powershell
npm install
```

```powershell
Copy-Item apps/api/.env.example apps/api/.env
```

Pastikan Docker Desktop sudah berjalan, lalu nyalakan database (PostgreSQL di port **5433**, supaya tidak bentrok dengan PostgreSQL lain):

```powershell
npm run db:naik
```

Buat tabel dan isi data demo:

```powershell
npm run db:siap
```

Nyalakan API (port 3001) dan web (port 5173) sekaligus:

```powershell
npm run dev
```

Buka <http://localhost:5173>.

### Sesudahnya

Cukup jalankan `npm run db:naik` (kalau Docker baru dinyalakan), lalu `npm run dev`. Untuk mengembalikan data demo ke awal, jalankan `npm run db:seed --workspace @pilahero/api`.

### Data demo

| Yang dicoba | Isi |
|---|---|
| Kode kelas SMP | `PH7B2K` (kelas VII-B, 14 sesi contoh, statistik kartu sudah terbuka) |
| Kode kelas SD | `PH4A9M` (kelas IV-A, 6 sesi contoh, statistik kartu masih terkunci) |
| Akun guru | Email dan kata sandi ada di `apps/api/.env` (`SEED_GURU_EMAIL`, `SEED_GURU_SANDI`). Ini akun uji lokal, bukan akun sungguhan. |

Sekolah dan kelas demo bersifat fiktif.

### Perintah lain

| Perintah | Fungsi |
|---|---|
| `npm run cek-konten` | Memeriksa semua file `content/*.json`: skema, rujukan antar-file, dan apakah tiap level bisa disusun |
| `npm run uji` | Menjalankan uji otomatis (Vitest) |
| `npm run cek-tipe` | Pemeriksaan TypeScript untuk semua paket |
| `npm run build` | Build web untuk produksi ke `apps/web/dist` |
| `npm run db:studio --workspace @pilahero/api` | Melihat isi database lewat Prisma Studio |

## Menambah kartu sampah

Kartu baru **tidak perlu mengubah kode game**.

1. Tambahkan satu objek ke `content/kartu.json`. Contoh bentuknya ada di kartu yang sudah ada.
2. Pakai ikon yang tersedia di `packages/shared/src/ikon.ts`.
3. Isi `statusData` dengan `contoh` atau `perlu_cek` sampai isinya diverifikasi. Setelah dicek, ganti menjadi `terverifikasi`.
4. Naikkan `versi` di `content/meta.json`.
5. Jalankan `npm run cek-konten`, lalu `npm run db:seed --workspace @pilahero/api`.

Level memilih kartu berdasarkan aturan (kategori, jenjang, tingkat kesulitan), bukan daftar ID, sehingga kartu baru otomatis ikut muncul di level yang cocok.

## Struktur folder

```
pilahero/
├─ content/            Isi game dalam JSON (kartu, kategori, level, dll.). Sumber kebenaran.
├─ packages/shared/    Skema Zod, penyusun soal, aturan bintang, validasi konten, uji
├─ apps/api/           Express + Prisma (PostgreSQL): konten, kode kelas, sesi, dasbor guru
├─ apps/web/           React + Vite (PWA): game siswa, dasbor guru, Mode Proyektor
├─ docs/               Arsitektur, data contoh, log AI, uji manual
└─ docker-compose.yml  PostgreSQL lokal
```

## Privasi singkat

- Siswa **tidak punya akun**. Nama panggilan, tanda pemain, bintang, dan album hanya disimpan di perangkat.
- Kalau siswa memakai kode kelas, yang dikirim hanya: kode kelas, game, level, ID acak sekali pakai, serta kartu yang tampil dan yang salah. Tanpa nama, skor, waktu, foto, atau lokasi.
- Guru hanya melihat angka per kelas. Statistik kartu baru tampil setelah kelas punya minimal 10 sesi dalam bulan itu.

Rinciannya ada di [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md).

## Batasan prototipe

- **Data contoh.** Kartu, kategori bank sampah, dan pilihan bekal belum diverifikasi ([docs/DATA-CONTOH.md](docs/DATA-CONTOH.md)). Fitur integrasi Netrash, rekap timbangan, harga per kg, berat, dan konversi sampah ke uang dihapus pada Prototipe 2 agar fokus pada edukasi pilah sampah dan sinkron dengan ruang lingkup proposal.
- **Akun guru.** Belum ada pendaftaran atau reset kata sandi. Akun dibuat lewat seed.
- **Gambar.** Ikon masih sederhana (SVG buatan sendiri). Belum diuji dengan siswa sekolah khusus maupun pembaca layar sungguhan.
- **Narasi suara.** Memakai suara bawaan browser (Web Speech API). Ketersediaannya tergantung HP.
- **Hosting.** Belum dipasang di server publik. Kalau nanti dipasang, wajib HTTPS (cookie guru memakai `Secure` saat `NODE_ENV=production`).
- **Peringatan `npm audit`.** Tersisa beberapa peringatan pada alat build (Prisma CLI dan workbox-build milik vite-plugin-pwa). Keduanya hanya berjalan di komputer pengembang dan tidak ikut terkirim ke HP siswa. Cek lagi setelah memperbarui dependensi.

## Dokumen lain

- [docs/ARSITEKTUR.md](docs/ARSITEKTUR.md): alur data, keputusan desain, dan alasannya
- [docs/DATA-CONTOH.md](docs/DATA-CONTOH.md): daftar angka dan isi yang masih contoh, beserta sumber untuk mengeceknya
- [docs/UJI-MANUAL.md](docs/UJI-MANUAL.md): daftar uji sebelum demo
- [docs/LOG-AI.md](docs/LOG-AI.md): catatan penggunaan AI (wajib mata kuliah)
