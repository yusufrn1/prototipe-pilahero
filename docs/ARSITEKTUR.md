# Arsitektur dan desain privasi Pilahero

Dokumen ini menjelaskan cara kerja prototipe dan alasan di balik keputusan teknisnya. Bagian yang ditandai **ASUMSI** belum dicek ke mitra atau sumber resmi.

## 1. Gambaran besar

```
HP siswa / laptop guru (browser, PWA)
  │  React + Vite
  │  - konten di-cache di IndexedDB, game tetap jalan tanpa sinyal
  │  - profil pemain, bintang, album: hanya di perangkat
  │  - antrean sesi offline (maks. 50), dikirim ulang saat ada sinyal
  │
  ▼  HTTPS, JSON, /api/v1
API (Node.js + Express + Zod)
  │  - konten publik (ETag, cache 5 menit)
  │  - kode kelas → info kelas, Energi Kelas, misi
  │  - catat sesi (idempoten dengan eventId)
  │  - dasbor guru (cookie sesi httpOnly)
  ▼
PostgreSQL (Prisma)
```

Satu bahasa (TypeScript) di web, API, dan pemeriksa konten. Skema Zod di `packages/shared` dipakai di ketiganya. Data yang ditolak server pasti juga ditolak web, dan sebaliknya.

## 2. Konten sebagai data

- Semua isi game ada di `content/*.json`: kategori, kartu, ide kreasi, pilihan bekal, urutan langkah, dan level.
- Level tidak menyebut ID kartu. Level berisi **aturan**, misalnya "8 kartu SMP, kategori apa saja, kesulitan ≤ 2". Fungsi `susunTahap` di `packages/shared/src/susun.ts` memilih kartu yang cocok setiap kali game dimulai. Akibatnya, kartu baru otomatis muncul tanpa mengubah kode.
- `npm run cek-konten` menolak konten yang rusak sebelum masuk database. Yang diperiksa antara lain: rujukan kategori, ikon yang tidak ada, kartu B3 yang ditandai aman dipakai ulang, situasi Bekal tanpa pilihan gratis atau tanpa sampah, dan level yang tidak punya cukup kartu.
- Seed menyalin konten ke database dan menyimpan versi serta hash-nya. API menyajikan paket konten dengan ETag, jadi HP hanya mengunduh ulang kalau isinya berubah.
- Web menyimpan paket terakhir di IndexedDB. Urutan pemuatan: cache di HP → API → paket bawaan di dalam aplikasi. Kalau server mati, game tetap bisa dimainkan.

## 3. Data apa yang ada di mana

| Data | Di HP siswa | Di server | Alasan |
|---|---|---|---|
| Nama panggilan, tanda pemain | Ya | **Tidak** | Hanya untuk sapaan. Tidak ada gunanya bagi server. |
| Bintang, album kartu | Ya | **Tidak** | Supaya tidak ada peringkat atau perbandingan antarsiswa. |
| Kode kelas | Ya | Ya (milik kelas) | Kode milik kelas, bukan milik siswa. |
| Sesi selesai | Sementara (antrean) | Ya: kelas, game, level, tanggal, eventId | Untuk Energi Kelas. Tanpa jam, tanpa skor, tanpa identitas. |
| Kartu tampil dan salah | Sementara | Hanya **agregat bulanan per kelas** | Bahan ajar untuk guru. Tidak disimpan per sesi. |
| Akun guru | Tidak | Email, nama, hash kata sandi | Guru orang dewasa dan pengelola kelas. |

`eventId` adalah UUID acak yang dibuat baru untuk setiap sesi. Gunanya hanya mencegah sesi tercatat dua kali saat antrean dikirim ulang. ID ini tidak bisa dipakai untuk melacak satu siswa antar-sesi.

### Perlindungan tambahan

- **Ambang anonimitas.** Daftar "kartu yang sering salah" baru tampil setelah kelas punya minimal 10 sesi dalam bulan itu (`AMBANG_ANONIM`). Di kelas kecil, ini mencegah guru menebak jawaban satu atau dua siswa.
- **Batas sesi.** Maksimal 400 sesi per kelas per hari. Tujuannya mencegah Energi Kelas digelembungkan. Ada juga batas laju per alamat IP (150 cek kode dan 200 kiriman sesi per menit). Batas ini sengaja longgar, karena satu sekolah biasanya memakai satu IP bersama. Alamat IP hanya dihitung di memori dan tidak disimpan.
- **Persetujuan.** Kotak "orang tua, wali, atau guru sudah mengizinkan" pada Misi Kelas tidak dicentang dari awal.
- **Hapus data.** Halaman Privasi menyediakan tombol untuk menghapus semua data Pilahero di HP.
- **Guru hanya melihat kelasnya sendiri.** Kelas milik guru lain dijawab 404, bukan 403, supaya keberadaan kelas lain tidak bocor.

### Keamanan akun guru

- Kata sandi di-hash dengan scrypt (bawaan Node.js) dan salt acak.
- Token sesi acak 32 byte. Database hanya menyimpan hash SHA-256-nya. Cookie diatur `httpOnly`, `SameSite=Strict`, `path=/api`, berlaku 8 jam, dan `Secure` di produksi.
- Percobaan masuk dibatasi 10 kali per 15 menit. Pesan galat untuk email salah dan sandi salah dibuat sama.
- Helmet untuk header keamanan, batas ukuran body 20 KB, dan jejak audit untuk aksi guru (masuk, buat kelas, ganti kode, buat misi).

## 4. Rujukan hukum (perlu dicek pasalnya)

**ASUMSI**: pemetaan ini dibuat untuk analisis mata kuliah dan belum ditinjau ahli hukum.

| Rujukan | Yang diterapkan di desain |
|---|---|
| UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi | Minimisasi data: siswa tidak memberi data pribadi ke server. Data anak termasuk data spesifik yang perlu persetujuan orang tua atau wali. |
| UU ITE (UU No. 11 Tahun 2008 beserta perubahannya) dan PP TUNAS (PP No. 17 Tahun 2025) | Tanpa iklan, tanpa fitur sosial atau obrolan, tanpa profil publik. Pengaturan bawaan paling privat. |
| UU Perlindungan Anak (UU No. 23 Tahun 2002 beserta perubahannya) | Tidak ada papan peringkat, tidak ada hukuman, dan skor tidak ditampilkan di depan kelas. |

## 5. Keputusan desain yang menyangkut anak

- **Skor tidak mempermalukan.** Bintang 1–3, minimal 1 bintang untuk setiap sesi yang selesai. Tidak ada pengurangan poin. Kartu yang salah muncul lagi dengan alasannya. Energi Kelas bertambah 1 untuk setiap sesi selesai, **berapa pun skornya**.
- **Tidak mendorong beli minuman kemasan.** Energi Kelas dihitung dari sesi belajar, bukan dari jumlah botol. Perjalanan Sampah ditutup dengan ajakan ke Bekal Bijak (Kurangi).
- **Tanpa timer.** Semua interaksi memakai ketukan, tanpa seret-lepas wajib, sehingga bisa dipakai dengan papan ketik, sakelar, atau oleh siswa dengan hambatan motorik.
- **Mode Proyektor.** Untuk sekolah yang melarang HP di kelas atau siswa yang tidak punya HP. Satu sesi proyektor dihitung satu sesi kelas.

## 6. Aksesibilitas (target WCAG 2.2 AA)

- Tong dibedakan dengan **bentuk dan warna** (lingkaran, kotak, segitiga, segienam, wajik), sehingga tetap bisa dibedakan oleh siswa buta warna.
- Umpan balik diumumkan lewat `aria-live`. Fokus pindah ke judul setiap ganti layar, ke tombol Lanjut setelah menjawab, lalu kembali ke pilihan pertama.
- Target sentuh minimal 48 px. Tata letak satu kolom di HP 360 px tanpa gulir menyamping.
- Narasi suara opsional untuk SD (tombol Dengar).
- Menghormati `prefers-reduced-motion`.
- Bahasa halaman `id`. Teks pendek dengan kalimat aktif.

**Belum diuji**: pembaca layar TalkBack di HP Android, dan siswa sekolah khusus (SLB). Keduanya perlu diuji bersama guru pendamping sebelum dipakai luas.

## 7. HP kelas bawah dan jaringan lambat

- Bundle JavaScript sekitar 116 KB (gzip). Tanpa font web, karena memakai font sistem. Ikon berupa satu sprite SVG di dalam bundle, tanpa gambar besar.
- PWA: setelah kunjungan pertama, aplikasi dan konten tersimpan di HP dan bisa dibuka tanpa sinyal.
- Sesi yang selesai saat offline disimpan di antrean, lalu dikirim saat sinyal kembali. Antrean dibatasi 50 sesi supaya penyimpanan HP tidak penuh.
- Satu permintaan per sesi, dengan ukuran kiriman di bawah 2 KB.

## 8. Skala

Perkiraan untuk puluhan sekolah dan ribuan siswa:

- Penulisan terbesar ada di tabel `sesi_selesai`, satu baris kecil per sesi. Contoh: 5.000 siswa × 3 sesi per minggu ≈ 60.000 baris per bulan. Ini ringan untuk PostgreSQL. Indeks `(kelas_id, tanggal)` menjaga dasbor tetap cepat.
- Statistik kartu disimpan sebagai agregat (`statistik_kartu_kelas`, kunci kelas + kartu + bulan). Jumlah barisnya tidak bertambah seiring jumlah sesi.
- Konten publik bisa di-cache CDN (ETag dan `Cache-Control`).
- API tidak menyimpan status (stateless), kecuali sesi guru di database, sehingga bisa dijalankan lebih dari satu instans.

## 9. Keputusan Ruang Lingkup Prototipe 2

Pada Prototipe 2 (15 Desember 2026), integrasi Netrash tiruan, rekap timbangan, harga per kg, berat contoh, dan konversi sampah ke uang dihapus seluruhnya dari aplikasi dan basis data. Tujuannya agar ruang lingkup sinkron dengan revisi proposal serta menghilangkan risiko salah tafsir angka tiruan sebagai capaian atau saldo nyata.
