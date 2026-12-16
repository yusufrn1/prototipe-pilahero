/**
 * Antrean sesi yang belum terkirim. Sesi yang selesai saat offline disimpan di perangkat,
 * lalu dikirim begitu ada sinyal. eventId acak per sesi membuat server bisa menolak kiriman ganda.
 * Isinya hanya kode kelas, level, dan daftar kartu, sesuai zKirimSesi.
 */
import type { KirimSesi } from '@pilahero/shared';
import { api, GalatJaringan } from './api';
import { baca, KUNCI, tulis } from './penyimpanan';

let sedangKirim = false;

export async function jumlahAntrean(): Promise<number> {
  return ((await baca<KirimSesi[]>(KUNCI.antrean)) ?? []).length;
}

export async function tambahKeAntrean(sesi: KirimSesi): Promise<void> {
  const antrean = (await baca<KirimSesi[]>(KUNCI.antrean)) ?? [];
  // Batasi panjang antrean supaya perangkat yang lama offline tidak penuh.
  await tulis(KUNCI.antrean, [...antrean, sesi].slice(-50));
}

/** Mengirim antrean. Mengembalikan jumlah yang masih tertunda. */
export async function kirimAntrean(): Promise<number> {
  if (sedangKirim) return jumlahAntrean();
  sedangKirim = true;
  try {
    const antrean = (await baca<KirimSesi[]>(KUNCI.antrean)) ?? [];
    const sisa: KirimSesi[] = [];
    for (const sesi of antrean) {
      try {
        await api('/sesi', { isi: sesi });
      } catch (e) {
        const status = e instanceof GalatJaringan ? e.status : 0;
        // Simpan untuk dicoba lagi bila jaringan putus, server sibuk, atau batas laju.
        // Galat 4xx lain (mis. kode kelas sudah diganti guru) tidak akan berhasil, jadi dibuang.
        if (status === 0 || status === 429 || status >= 500) sisa.push(sesi);
      }
    }
    await tulis(KUNCI.antrean, sisa);
    return sisa.length;
  } finally {
    sedangKirim = false;
  }
}
