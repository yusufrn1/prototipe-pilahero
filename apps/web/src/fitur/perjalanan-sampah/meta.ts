import type { MetaGame } from '../games';

/**
 * Perjalanan Sampah (Daur Ulang).
 * Pagar desain: pesan penutup SELALU kembali ke Kurangi,
 * supaya anak tidak terdorong membeli minuman kemasan demi memperbanyak setoran.
 */
export const perjalananSampah: MetaGame = {
  kode: 'daur',
  judul: 'Perjalanan Sampah',
  r: 'Daur Ulang',
  ringkas: 'Ikuti sampah dari tong sampai jadi barang baru.',
  warna: '#1d5fb8',
  ikon: 'i-kaos',
  pelajaran: 'Apa yang terjadi setelah sampah disetor, dan kenapa harus disiapkan.',
  penutup: 'Daur ulang itu bagus, tapi lebih baik lagi kalau sampahnya tidak dibuat. Coba Bekal Bijak.',
  ajakan: 'kurangi',
};
