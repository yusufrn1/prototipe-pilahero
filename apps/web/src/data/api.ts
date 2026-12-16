/** Pembungkus fetch ke API Pilahero (alamat relatif /api/v1, di-proxy oleh Vite saat dev). */
export class GalatJaringan extends Error {
  constructor(public status: number, pesan: string) {
    super(pesan);
  }
}

export async function api<T>(jalur: string, opsi: { metode?: string; isi?: unknown; sinyal?: AbortSignal } = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/v1${jalur}`, {
      method: opsi.metode ?? (opsi.isi === undefined ? 'GET' : 'POST'),
      headers: opsi.isi === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: opsi.isi === undefined ? undefined : JSON.stringify(opsi.isi),
      credentials: 'same-origin',
      signal: opsi.sinyal,
    });
  } catch {
    throw new GalatJaringan(0, 'Tidak ada sambungan internet atau server belum menyala.');
  }
  const teks = await res.text();
  let data: { galat?: string } | null = null;
  try {
    data = teks ? JSON.parse(teks) : null;
  } catch {
    throw new GalatJaringan(res.status || 502, 'Server belum siap. Coba lagi sebentar.');
  }
  if (!res.ok) throw new GalatJaringan(res.status, data?.galat ?? `Galat ${res.status}`);
  return data as T;
}

export interface InfoKelas {
  kelas: { nama: string; jenjang: 'sd' | 'smp'; sekolah: string };
  energiBulanIni: number;
  misi: { judul: string; game: string | null; mulai: string; selesai: string; targetSesi: number; tercapai: number } | null;
}
