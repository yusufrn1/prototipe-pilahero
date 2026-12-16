/**
 * Aturan bintang. Bintang hanya untuk pemain itu sendiri, disimpan di perangkat,
 * dan tidak pernah dikirim ke server. Tidak ada pengurangan poin.
 */
export type Bintang = 1 | 2 | 3;

/** Dari ketepatan percobaan pertama: ≥90% tiga bintang, ≥70% dua bintang, selesai satu bintang. */
export function bintangKetepatan(percobaan: number, salahPertama: number): Bintang {
  const rasio = percobaan > 0 ? 1 - salahPertama / percobaan : 1;
  if (rasio >= 0.9) return 3;
  if (rasio >= 0.7) return 2;
  return 1;
}

/** Bekal Bijak: kantong sampah tidak penuh dan (untuk SMP) uang kas tidak terlampaui. */
export function bintangMeteran(sampah: number, kantong: number, biaya = 0, kas: number | null = null): Bintang {
  let b: Bintang = sampah > kantong ? 1 : sampah <= Math.ceil(kantong * 0.3) ? 3 : 2;
  if (kas !== null && biaya > kas) b = 1;
  return b;
}

/** Batas sesi agar ada titik berhenti yang jelas (rujukan desain: WF 5 dan PP TUNAS). */
export const BATAS_KARTU_PER_SESI = 10;
/** Statistik kelas baru ditampilkan setelah sekian sesi, agar siswa di kelas kecil tidak bisa ditebak. */
export const AMBANG_ANONIM = 10;
