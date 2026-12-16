# Data contoh yang wajib dicek

Semua isi game di prototipe ini **belum diverifikasi**. Setiap entri di `content/*.json` punya `statusData`:

| Nilai | Arti |
|---|---|
| `contoh` | Dibuat tim sebagai contoh yang masuk akal, tetapi belum dicek ke sumber resmi. |
| `perlu_cek` | Ada keraguan khusus. Lihat kolom `sumber` atau catatan di bawah. |
| `terverifikasi` | Sudah dicek. Tulis sumbernya di kolom `sumber`. |

Jalankan `npm run cek-konten` untuk melihat jumlah entri yang belum terverifikasi. Saat dokumen ini ditulis (8 Desember 2026), angkanya **66 entri**: 35 kartu, 5 kategori, 4 ide kreasi, dan 22 pilihan bekal.

Di aplikasi, kartu yang belum terverifikasi ditandai **"isi masih contoh"** di Kamus. Pada **Prototipe 2**, fitur rekap timbangan tiruan (Netrash), harga per kg, berat contoh, dan konversi sampah ke uang telah dihapus sepenuhnya agar tidak menimbulkan salah tafsir data tiruan.

## 1. Kategori bank sampah (`content/kategori.json`)

| Kode | Nama di game | Yang perlu dicek |
|---|---|---|
| BS-PET | Plastik PET | Kode kategori resmi di bank sampah mitra di Cilegon |
| BS-KRT | Kertas dan kardus | Apakah kertas dan kardus dipisah di bank sampah mitra |
| BS-LGM | Logam | Apakah kaleng aluminium dan besi dipisah |
| BS-MLB | Kemasan berlapis | **Kode ini ditebak** sebagai *multilayer*. Belum pasti ada, dan belum pasti diterima bank sampah mitra. |
| NON | Bukan untuk bank sampah | Pembagian kompos, residu, dan B3 menurut DLH Cilegon |

**Sumber untuk dicek**: kamus kategori bank sampah mitra (Bank Sampah Induk atau unit di Cilegon), DLH Kota Cilegon, dan Forum Bank Sampah.

## 2. Kartu sampah (`content/kartu.json`, 35 kartu)

Semua kartu: nama, kategori, alasan, langkah persiapan, status siap setor, dan boleh dipakai ulang atau tidak.

Kartu `perlu_cek` (12):

| Kartu | Keraguan |
|---|---|
| botol-minyak-goreng | Diterima sebagai PET atau ditolak karena berminyak? |
| bungkus-keripik, sachet-kopi, kotak-susu-uht, bungkus-mi-instan, bungkus-permen | Bergantung pada keberadaan kategori BS-MLB di bank sampah mitra |
| wadah-styrofoam | Ada bank sampah yang menerima, ada yang tidak |
| sedotan-plastik, kresek-kotor | Residu atau masih bisa ditabung? |
| botol-obat-sirup | Cara buang sisa obat yang benar (rujukan Kemenkes atau apotek) |
| kaleng-cat | Penanganan B3 rumah tangga di Cilegon |
| toples-kaca | Sengaja tanpa kategori. Apakah bank sampah mitra menerima kaca? |

## 3. Bekal Bijak (`content/pilihan-bekal.json`, 22 pilihan)

- `biayaContoh` (harga jajan) dan `poinSampah` (jumlah sampah) adalah **perkiraan tim**.
- Harga perlu disesuaikan dengan kantin sekolah mitra. Ini bisa ditanyakan ke guru.
- Anggaran kas kelas SMP (Rp300.000) dan kapasitas kantong (8 atau 10) juga contoh. Keduanya ada di `content/level.json`.

## 4. Bengkel Kreasi dan Perjalanan Sampah

- `content/ide-kreasi.json`: langkah kreasi perlu dicek guru SBdP atau Prakarya, terutama langkah yang memakai alat tajam (`butuhDewasa`).
- `content/urutan-langkah.json`: alur perjalanan botol dan kertas disederhanakan. Cek ke bank sampah mitra atau pengepul, misalnya apakah botol dicacah di bank sampah atau di pabrik.

## 5. Data demo di database

Sekolah "SD-SMP Satu Atap Contoh (fiktif)", kelas VII-B dan IV-A, sesi contoh, dan statistik kartu dibuat oleh `apps/api/prisma/seed.ts`. Semua sesi contoh ditandai `contoh = true` di tabel `sesi_selesai`.

## Cara menandai sudah dicek

1. Ubah `statusData` menjadi `terverifikasi`. Untuk kartu dan kategori, isi juga kolom `sumber` (misalnya "Daftar harga Bank Sampah X, Januari 2027"). Ide kreasi dan pilihan bekal belum punya kolom `sumber`, jadi catat sumbernya di dokumen ini.
2. Naikkan `versi` di `content/meta.json`.
3. Jalankan `npm run cek-konten`, lalu seed ulang.
