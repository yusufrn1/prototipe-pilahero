/**
 * Skema data Pilahero. Satu-satunya acuan bentuk data untuk konten (kartu, level),
 * kiriman sesi dari perangkat, dan paket konten yang dikirim API ke PWA.
 *
 * Aturan privasi yang tercermin di sini:
 * - Tidak ada skema yang memuat identitas siswa (nama, nama panggilan, foto, ID perangkat).
 * - Kiriman sesi hanya berisi kode kelas, level, dan daftar kartu yang tampil/salah.
 */
import { z } from 'zod';

export const JENJANG = ['sd', 'smp'] as const;
export const GAME = ['pilah', 'kurangi', 'pakai', 'daur'] as const;
export const STATUS_DATA = ['contoh', 'perlu_cek', 'terverifikasi'] as const;
export const BENTUK = ['lingkaran', 'kotak', 'segitiga', 'segienam', 'wajik'] as const;

export const zJenjang = z.enum(JENJANG);
export const zGame = z.enum(GAME);
export const zStatusData = z.enum(STATUS_DATA);
const zSlug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'harus huruf kecil, angka, dan tanda hubung');
const zWarna = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'harus kode warna seperti #1d6fd1');
const zDaftarJenjang = z.array(zJenjang).min(1);

export type Jenjang = z.infer<typeof zJenjang>;
export type Game = z.infer<typeof zGame>;
export type StatusData = z.infer<typeof zStatusData>;

/** Kategori bank sampah. Kode mengikuti wireframe kelompok (BS-PET dst.), masih perlu dicek ke kamus mitra. */
export const zKategori = z.object({
  kode: z.string().regex(/^[A-Z]+(-[A-Z]+)*$/),
  nama: z.string().min(2),
  keterangan: z.string(),
  bentuk: z.enum(BENTUK),
  warna: zWarna,
  kelompokSd: z.enum(['ditabung', 'tidak']),
  bankSampah: z.boolean(),
  urutan: z.number().int(),
  statusData: zStatusData,
  sumber: z.string().nullable().default(null),
});
export type Kategori = z.infer<typeof zKategori>;

/** Kartu sampah bersama untuk keempat mini game. */
export const zKartu = z.object({
  id: zSlug,
  nama: z.string().min(2),
  gambar: z.string().min(2),
  altText: z.string().min(2),
  /** null berarti belum punya kategori resmi (mis. kaca); kartu tidak ikut Arena Pilah. */
  kategori: z.string().nullable(),
  jenjang: zDaftarJenjang,
  kesulitan: z.number().int().min(1).max(3),
  alasanSd: z.string().min(4),
  alasanSmp: z.string().nullable().default(null),
  langkahPersiapan: z.string().nullable().default(null),
  /** Apakah kartu dalam kondisi siap diterima meja bank sampah. */
  siapSetor: z.boolean().default(true),
  catatanSetor: z.string().nullable().default(null),
  pakaiUlang: z.enum(['aman', 'dengan_bantuan', 'tidak']).nullable().default(null),
  catatanPakaiUlang: z.string().nullable().default(null),
  b3: z.boolean().default(false),
  jadiProduk: z.string().nullable().default(null),
  jadiProdukGambar: z.string().nullable().default(null),
  alternatifKurangi: z.string().nullable().default(null),
  statusData: zStatusData,
  sumber: z.string().nullable().default(null),
  aktif: z.boolean().default(true),
});
export type Kartu = z.infer<typeof zKartu>;

export const zIdeKreasi = z.object({
  id: zSlug,
  kartu: zSlug,
  hasil: z.string().min(2),
  gambarHasil: z.string().min(2),
  langkah: z.array(z.string().min(3)).min(2).max(6),
  butuhDewasa: z.boolean(),
  catatanAman: z.string().nullable().default(null),
  jenjang: zDaftarJenjang,
  statusData: zStatusData,
});
export type IdeKreasi = z.infer<typeof zIdeKreasi>;

export const zPilihanBekal = z.object({
  id: zSlug,
  situasi: zSlug,
  judulSituasi: z.string().min(2),
  label: z.string().min(2),
  gambar: z.string().min(2),
  poinSampah: z.number().int().min(0).max(10),
  biayaContoh: z.number().int().nonnegative(),
  alasan: z.string().min(4),
  jenjang: zDaftarJenjang,
  kartu: zSlug.nullable().default(null),
  statusData: zStatusData,
});
export type PilihanBekal = z.infer<typeof zPilihanBekal>;

export const zUrutanLangkah = z.object({
  id: zSlug,
  game: zGame,
  judul: z.string().min(2),
  pertanyaan: z.string().min(4),
  langkah: z.array(z.string().min(3)).min(3).max(7),
  tip: z.string().min(4),
  jenjang: zDaftarJenjang,
});
export type UrutanLangkah = z.infer<typeof zUrutanLangkah>;

/** Tahap level. Level memilih kartu lewat aturan, bukan daftar ID, jadi kartu baru otomatis ikut. */
export const zTahap = z.discriminatedUnion('interaksi', [
  z.object({
    interaksi: z.literal('pilih_satu'),
    mode: z.enum(['sd2', 'kategori', 'pakai_ulang', 'meja_bank']),
    pertanyaan: z.string().min(4),
    jumlah: z.number().int().min(1).max(10),
    kesulitanMin: z.number().int().min(1).max(3).default(1),
    kesulitanMaks: z.number().int().min(1).max(3).default(3),
    kategori: z.array(z.string()).nullable().default(null),
  }),
  z.object({
    interaksi: z.literal('meteran'),
    pertanyaan: z.string().min(4),
    kantong: z.number().int().min(1),
    kas: z.number().int().positive().nullable().default(null),
  }),
  z.object({
    interaksi: z.literal('cocokkan'),
    sumber: z.enum(['ide_kreasi', 'daur_ulang']),
    pertanyaan: z.string().min(4),
    jumlah: z.number().int().min(2).max(5),
  }),
  z.object({
    interaksi: z.literal('urutkan'),
    sumber: z.enum(['urutan', 'ide_kreasi']),
    urutanId: zSlug.nullable().default(null),
    pertanyaan: z.string().nullable().default(null),
  }),
]);
export type Tahap = z.infer<typeof zTahap>;
export type Interaksi = Tahap['interaksi'];

export const zLevel = z.object({
  id: zSlug,
  game: zGame,
  jenjang: zJenjang,
  nomor: z.number().int().min(1),
  judul: z.string().min(2),
  tahap: z.array(zTahap).min(1).max(3),
});
export type Level = z.infer<typeof zLevel>;

export const zPaketKonten = z.object({
  versi: z.number().int().min(1),
  kategori: z.array(zKategori),
  kartu: z.array(zKartu),
  ideKreasi: z.array(zIdeKreasi),
  pilihanBekal: z.array(zPilihanBekal),
  urutanLangkah: z.array(zUrutanLangkah),
  level: z.array(zLevel),
});
export type PaketKonten = z.infer<typeof zPaketKonten>;

/** Kode kelas: 6 karakter tanpa huruf/angka yang mudah tertukar (0/O, 1/I/L). */
export const HURUF_KODE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const zKodeKelas = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{6}$/, 'Kode kelas terdiri atas 6 huruf atau angka');

const zDaftarKartuId = z.array(zSlug).max(30);

/** Kiriman sesi dari perangkat siswa. Tidak ada skor, nama, atau ID perangkat. */
export const zKirimSesi = z.object({
  kodeKelas: zKodeKelas,
  game: zGame,
  jenjang: zJenjang,
  levelId: zSlug,
  /** UUID acak per sesi (bukan per perangkat), untuk mencegah hitung ganda saat kirim ulang. */
  eventId: z.string().uuid(),
  tampil: zDaftarKartuId,
  salah: zDaftarKartuId,
});
export type KirimSesi = z.infer<typeof zKirimSesi>;

/** Sesi dari Mode Proyektor, dikirim guru yang sudah masuk. */
export const zKirimSesiProyektor = zKirimSesi.omit({ kodeKelas: true }).extend({
  kelasId: z.string().uuid(),
});
export type KirimSesiProyektor = z.infer<typeof zKirimSesiProyektor>;
