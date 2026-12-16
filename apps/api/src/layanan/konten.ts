/**
 * Menyusun paket konten dari basis data. Disimpan di memori per versi supaya
 * ribuan siswa yang membuka aplikasi tidak membebani basis data.
 */
import { zPaketKonten, type PaketKonten } from '@pilahero/shared';
import { db } from '../db';

let cache: { versi: number; hash: string; paket: PaketKonten } | null = null;

export async function versiTerbaru() {
  return db.paketKonten.findFirst({ orderBy: { versi: 'desc' } });
}

export async function ambilPaket(): Promise<{ hash: string; paket: PaketKonten }> {
  const v = await versiTerbaru();
  if (!v) throw new Error('Paket konten belum ada. Jalankan npm run db:siap');
  if (cache && cache.versi === v.versi && cache.hash === v.hash) return cache;

  const [kategori, kartu, ideKreasi, pilihanBekal, urutanLangkah, level] = await Promise.all([
    db.kategori.findMany({ orderBy: { urutan: 'asc' } }),
    db.kartu.findMany({ where: { aktif: true }, orderBy: { id: 'asc' } }),
    db.ideKreasi.findMany({ orderBy: { id: 'asc' } }),
    db.pilihanBekal.findMany({ orderBy: [{ urutan: 'asc' }] }),
    db.urutanLangkah.findMany({ orderBy: { id: 'asc' } }),
    db.level.findMany({ orderBy: [{ game: 'asc' }, { jenjang: 'asc' }, { nomor: 'asc' }] }),
  ]);

  // Validasi ulang dengan skema bersama, jadi API tidak pernah mengirim konten yang rusak.
  const paket = zPaketKonten.parse({
    versi: v.versi,
    kategori,
    kartu: kartu.map(({ kategoriKode, diperbarui: _d, ...k }) => ({
      ...k,
      kategori: kategoriKode,
    })),
    ideKreasi: ideKreasi.map(({ kartuId, ...i }) => ({ ...i, kartu: kartuId })),
    pilihanBekal: pilihanBekal.map(({ kartuId, urutan: _u, ...p }) => ({ ...p, kartu: kartuId })),
    urutanLangkah,
    level,
  });
  cache = { versi: v.versi, hash: v.hash, paket };
  return cache;
}
