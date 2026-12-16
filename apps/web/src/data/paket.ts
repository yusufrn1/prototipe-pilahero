/**
 * Memuat paket konten dengan urutan: simpanan di perangkat → API → paket bawaan.
 * Jadi game tetap bisa dimainkan tanpa sinyal, dan konten baru dari server otomatis masuk
 * saat perangkat kembali online.
 */
import { zPaketKonten, type PaketKonten } from '@pilahero/shared';
import { api } from './api';
import { baca, KUNCI, tulis } from './penyimpanan';

async function ambilDariServer(versiLama: number | null): Promise<PaketKonten | null> {
  try {
    const v = await api<{ versi: number }>('/konten/versi');
    if (versiLama !== null && v.versi === versiLama) return null;
    const paket = zPaketKonten.parse(await api<unknown>('/konten'));
    await tulis(KUNCI.paket, paket);
    return paket;
  } catch {
    return null;
  }
}

export async function muatPaket(onBaru: (p: PaketKonten) => void): Promise<PaketKonten> {
  const tersimpan = await baca<PaketKonten>(KUNCI.paket);
  if (tersimpan) {
    // Tampilkan yang ada dulu, lalu cek pembaruan di latar.
    void ambilDariServer(tersimpan.versi).then((p) => p && onBaru(p));
    return tersimpan;
  }
  const dariServer = await ambilDariServer(null);
  if (dariServer) return dariServer;
  // Belum pernah online: pakai paket bawaan yang ikut di dalam aplikasi (dimuat terpisah agar awal tetap ringan).
  const { paketBawaan } = await import('@pilahero/shared/paket-bawaan');
  return paketBawaan;
}
