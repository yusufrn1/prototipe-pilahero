# Daftar uji manual sebelum demo

Jalankan aplikasi sesuai README (`npm run db:naik`, lalu `npm run dev`), seed ulang data demo, dan buka <http://localhost:5173>. Centang setiap butir yang lolos. Tulis nama penguji dan tanggal di bawah.

Penguji: ______________________ Tanggal: ____________

## A. Siswa tanpa kode kelas

- [ ] Halaman pertama meminta jenjang dan tanda pemain. Nama panggilan boleh kosong.
- [ ] Markas menampilkan 4 mini game beserta bintang masing-masing.
- [ ] Arena Pilah SD: 2 tong ("Bisa ditabung" dan "Tidak bisa ditabung"). Jawaban salah memunculkan alasan, lalu kartu itu muncul lagi.
- [ ] Arena Pilah SMP: 5 tong dengan bentuk berbeda.
- [ ] Bekal Bijak: meteran kantong sampah (dan uang kas untuk SMP) bergerak. Bintang mengikuti isi kantong, bukan kecepatan.
- [ ] Bengkel Kreasi SD: mencocokkan barang bekas dengan kreasinya, lalu mengurutkan langkahnya.
- [ ] Bengkel Kreasi SMP: barang B3 (baterai, kaleng cat, botol obat) selalu dijawab "jangan dipakai ulang".
- [ ] Perjalanan Sampah: pesan penutup mengajak ke Bekal Bijak (Kurangi).
- [ ] Meja bank sampah (SMP): memeriksa kesiapan setor sampah (bersih/kering/pipih) tanpa menampilkan berat maupun konversi uang.
- [ ] Hasil sesi minimal 1 bintang. Tidak ada kata "gagal" atau "kalah".
- [ ] Kamus menampilkan kartu yang sudah dikuasai dan tanda "isi masih contoh".

## B. Misi Kelas

- [ ] Kode `ph7b2k` (huruf kecil) diterima dan otomatis menjadi `PH7B2K`.
- [ ] Tanpa mencentang izin orang tua, wali, atau guru, siswa tidak bisa masuk kelas.
- [ ] Kode salah (misalnya `PH0000`) ditolak dengan pesan yang jelas.
- [ ] Setelah satu sesi selesai, muncul "Energi Kelas +1, berapa pun skormu", dan angka di Misi Kelas bertambah.

## C. Offline

- [ ] Buka aplikasi sekali saat online, lalu matikan jaringan (DevTools → Network → Offline, atau mode pesawat di HP).
- [ ] Aplikasi masih terbuka dan game masih bisa dimainkan.
- [ ] Sesi yang selesai saat offline memunculkan "akan dikirim begitu HP dapat sinyal". Markas menampilkan jumlah sesi yang menunggu.
- [ ] Nyalakan jaringan. Antrean terkirim dan Energi Kelas bertambah sesuai jumlahnya, tanpa dobel.

## D. Guru

- [ ] `#/guru`: masuk dengan akun demo dari `apps/api/.env`. Kata sandi salah ditolak.
- [ ] Dasbor menampilkan VII-B dan IV-A. Membuat kelas baru menghasilkan kode 6 huruf.
- [ ] VII-B: "Kartu yang sering salah" tampil (≥ 10 sesi bulan ini).
- [ ] IV-A: statistik kartu **terkunci**, dengan keterangan "muncul setelah 10 sesi".
- [ ] Membuat misi baru: progres misi muncul dan menghitung sesi sesuai game yang dipilih.
- [ ] "Ganti kode" meminta konfirmasi. Setelahnya, kode lama tidak bisa dipakai siswa.
- [ ] Mode Proyektor: daftar level mengikuti jenjang kelas. Tampilannya besar dan dua kolom di laptop. Sesi selesai menambah Energi Kelas.
- [ ] Keluar, lalu buka `#/guru/kelas/...`: diminta masuk lagi.

## E. Aksesibilitas

- [ ] Seluruh game bisa dimainkan hanya dengan papan ketik (Tab, Enter atau Spasi). Fokus selalu terlihat.
- [ ] Setelah menjawab, fokus pindah ke tombol Lanjut. Setelah Lanjut, fokus kembali ke pilihan pertama.
- [ ] Tab pertama di setiap halaman memunculkan "Lompat ke isi".
- [ ] Pembaca layar (NVDA di laptop atau TalkBack di Android) mengumumkan umpan balik "Tepat!" atau "Hampir.".
- [ ] Pada pengaturan warna abu-abu (grayscale), tong tetap bisa dibedakan dari bentuknya.
- [ ] Perbesar teks 200%: tidak ada teks yang terpotong.
- [ ] Tombol Dengar (SD) membacakan soal dalam bahasa Indonesia, kalau HP mendukung.

## F. HP kelas bawah

- [ ] DevTools → mode perangkat 360 × 640, jaringan "Slow 4G", CPU 4× lebih lambat. Halaman pertama tampil kurang dari 5 detik.
- [ ] Tidak ada gulir menyamping di layar 360 px.
- [ ] Coba di satu HP Android sungguhan (catat merek dan tipe): ______________________

## G. Privasi (cek di DevTools → Network)

- [ ] Kiriman `POST /api/v1/sesi` hanya berisi `kodeKelas`, `game`, `jenjang`, `levelId`, `eventId`, `tampil`, `salah`. Tidak ada nama atau skor.
- [ ] Halaman Privasi → "Hapus semua data di HP ini" menghapus profil, bintang, dan antrean.

## Hasil uji otomatis per 15 Desember 2026 (Prototipe 2)

| Pemeriksaan | Hasil |
|---|---|
| `npm run cek-konten` | Lolos (versi 2: 35 kartu, 12 level) |
| `npm run uji` | 13/13 lolos |
| `npm run build` | Lolos (JS ±116 KB gzip, PWA) |

Uji lewat browser oleh asisten AI (lihat [LOG-AI.md](LOG-AI.md)) mencakup bagian A, B, C (offline disimulasikan), D, sebagian E (papan ketik dan fokus), dan F (viewport 375 px). **Belum diuji**: pembaca layar sungguhan, HP Android sungguhan, dan pengguna dari SLB.
