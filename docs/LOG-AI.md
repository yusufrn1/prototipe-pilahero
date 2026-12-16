# Log penggunaan AI

Catatan wajib mata kuliah Komputer dan Masyarakat (52407). Isinya: alat AI yang dipakai, perintah yang diberikan, apa yang dihasilkan AI, dan apa yang **masih harus diperiksa manusia**. Tim menambahkan baris baru setiap kali memakai AI lagi.

## Ringkasan

| Tanggal | Alat | Dipakai untuk | Ditinjau oleh |
|---|---|---|---|
| 8 Desember 2026 | Claude Code (model Claude Opus 5.5), aplikasi desktop Claude | Analisis stack, rancangan arsitektur, penulisan seluruh kode prototipe v1, uji di browser, dokumen | Yusuf Rizky Nugroho & Tim Pilahero |
| 15 Desember 2026 | Antigravity (Gemini) | Sinkronisasi Prototipe 2 (hapus Netrash tiruan, timbangan, harga/kg, berat, konversi sampah ke uang), pembaruan log AI, dan perapian format laporan audit etika AI (5 halaman PDF) | Yusuf Rizky Nugroho & Tim Pilahero |

## Sesi 8 Desember 2026

### Perintah dari tim

1. **Perintah utama** (file `PROMPT Implementasi Pilahero.md`): konteks mata kuliah dan mitra, empat mini game SD dan SMP, Misi Kelas, dasbor guru dengan Mode Proyektor, serta 30–40 kartu yang bisa ditambah tanpa mengubah kode. Batasan wajibnya:
   - tanpa data pribadi siswa (UU PDP, UU ITE dan PP TUNAS, UU Perlindungan Anak)
   - memenuhi WCAG, termasuk untuk sekolah khusus
   - jalan di Android kelas bawah dengan jaringan lambat
   - skor tidak mempermalukan anak
   - tidak mendorong membeli minuman kemasan

   AI diminta membuat analisis dan rekomendasi dulu, lalu **menunggu persetujuan** sebelum menulis kode.
2. **Persetujuan**: "Setuju, taruh di …\KomMas". Tim menyetujui rekomendasi stack dan lokasi folder.

### Yang dikerjakan AI

| Tahap | Hasil | Catatan |
|---|---|---|
| Analisis | Perbandingan stack (React + Express + PostgreSQL, Laravel + MySQL, Firebase, dll.) dari sisi tim, biaya, dan skala. Rekomendasi: TypeScript penuh, PWA, PostgreSQL. | Disetujui tim sebelum koding |
| Konten | 35 kartu, 5 kategori, 4 ide kreasi, 22 pilihan bekal, 2 urutan langkah, 12 level | **Semua isi dibuat AI sebagai contoh.** Lihat [DATA-CONTOH.md](DATA-CONTOH.md). |
| Paket bersama | Skema Zod, penyusun soal, aturan bintang, validasi konten, 13 uji otomatis | |
| API | Express + Prisma: konten, kode kelas, sesi, dasbor guru, adaptor Netrash tiruan, seed data demo | |
| Web | React PWA: 4 mini game dengan 4 jenis interaksi, Kamus, Misi Kelas, Privasi, dasbor guru, Mode Proyektor | |
| Uji | `cek-konten`, Vitest, pemeriksaan tipe, build, uji API dengan curl, dan uji alur di browser (semua 12 level, offline, guru, proyektor, viewport HP, papan ketik) | Uji browser dijalankan AI di browser bawaan aplikasi Claude |
| Dokumen | README, ARSITEKTUR, DATA-CONTOH, UJI-MANUAL, log ini | |

### Kesalahan yang ditemukan dan diperbaiki selama sesi

- Satu situasi Bekal SMP tidak punya pilihan tanpa sampah. Ditemukan oleh pemeriksa konten, lalu ditambahkan pilihan "bawa wadah sendiri".
- Vitest 3 punya kerentanan kritis di dependensinya, jadi dinaikkan ke Vitest 5.
- Prisma versi `latest` ternyata versi rilis kandidat, jadi dikunci ke 6.x.
- Halaman Atur Pemain: ganti jenjang lalu Simpan bisa menimpa jenjang dengan nilai lama. Diperbaiki.
- Fokus papan ketik tidak pindah ke tombol Lanjut di beberapa kondisi. Penjadwalan fokus diganti.
- Batas laju per IP terlalu ketat untuk satu kelas yang memakai Wi-Fi sekolah bersama. Batasnya dilonggarkan.
- Isian tanggal misi memakai tanggal UTC. Sebelum pukul 07.00 WIB, tanggalnya mundur sehari. Diganti tanggal lokal.

### Yang harus diperiksa manusia (AI tidak bisa memastikan)

- [ ] **Semua isi edukasi**: kategori, alasan, harga, berat, dan langkah kreasi. Cek ke DLH Cilegon, bank sampah mitra, dan guru.
- [ ] **Kode kategori BS-MLB**: ditebak AI, belum tentu ada.
- [ ] **Rujukan hukum** di ARSITEKTUR.md: nomor peraturan dan pasalnya perlu dicek ke teks resmi (JDIH). Diskusikan dengan dosen.
- [ ] **Bahasa untuk anak**: baca ulang semua teks bersama guru SD dan SMP. Apakah mudah dipahami dan tidak menggurui?
- [ ] **Aksesibilitas nyata**: uji dengan TalkBack, HP Android kelas bawah sungguhan, dan bila memungkinkan guru SLB.
- [ ] **Keamanan**: kode autentikasi guru ditulis AI. Sebelum dipasang di server publik, minta orang lain meninjaunya.
- [ ] **Analisis dampak** untuk laporan mata kuliah: ditulis tim sendiri, memakai kerangka etika dari materi kuliah. Dokumen teknis ini hanya bahan pendukung.

### Bagian yang sebaiknya direvisi manual oleh tim

- Ikon SVG masih sederhana. Bisa diganti gambar buatan tim atau ilustrasi berlisensi bebas.
- Teks pesan penutup tiap game ada di `apps/web/src/fitur/*/meta.ts`. Sesuaikan dengan gaya bahasa mitra.
- Daftar pilihan Bekal Bijak: sesuaikan dengan jajanan kantin sekolah mitra di Cilegon.

---

## Sesi 15 Desember 2026

- **Alat:** Antigravity (Gemini)
- **Dipakai oleh:** Yusuf Rizky Nugroho (Ketua) bersama Tim Pilahero
- **Perintah (ringkas):** Evaluasi kesiapan prototipe & pembagian tugas kelompok, hapus fitur Netrash/timbangan/harga per kg/berat/konversi sampah ke uang dari kode untuk Prototipe 2 agar sinkron dengan revisi proposal, perbarui `docs/LOG-AI.md`, dan rapikan `laporan audit etika.pdf` ke format 3–5 halaman.
- **Hasil yang dipakai:**
  - Penghapusan adaptor Netrash tiruan (`apps/api/src/netrash/`), model & rute rekap timbangan (`SetoranBankSampah`, `/guru/kelas/:id/setoran/sinkron`), serta tampilan timbangan di Dasbor Guru dan Misi Kelas.
  - Penghapusan kolom `hargaContohPerKg` (kategori), `beratContohKg` (kartu), dan simulasi konversi rupiah/kg pada mini game Meja Bank Sampah (`PilihSatu.tsx`, `Sesi.tsx`), dengan tetap mempertahankan edukasi kesiapan setor sampah.
  - Pembaruan dokumentasi (`README.md`, `docs/DATA-CONTOH.md`, `docs/LOG-AI.md`) dan versi konten ke `v2`.
  - Perapian laporan audit etika AI ke format PDF 5 halaman (melengkapi nama & NIM seluruh anggota, membersihkan placeholder & checklist internal, serta menambahkan catatan tindak lanjut Prototipe 2).
- **Hasil yang dibuang atau diubah:** Fitur simulasi uang kas pada *Bekal Bijak* tetap dipertahankan karena merupakan simulasi anggaran jajan/acara kelas, bukan konversi sampah ke uang.
- **Yang sudah diperiksa manusia:** Verifikasi kesesuaian ruang lingkup dengan keputusan revisi proposal kelompok, pemeriksaan hasil `cek-konten`, `uji`, `cek-tipe`, dan `build`, serta peninjauan akhir isi laporan audit etika AI sebelum pengumpulan.

---

## Template untuk penggunaan AI berikutnya

```
### Sesi <tanggal>
Alat: <nama alat dan model>
Dipakai oleh: <nama>
Perintah (ringkas): ...
Hasil yang dipakai: ...
Hasil yang dibuang atau diubah: ...
Yang sudah diperiksa manusia: ...
```
