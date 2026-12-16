/**
 * Penyimpanan di perangkat (IndexedDB). Profil pemain, bintang, dan album HANYA ada di sini,
 * tidak pernah dikirim ke server. Kalau IndexedDB tidak tersedia (mode privat), data disimpan
 * di memori selama halaman terbuka.
 */
import { createStore, del, get, set } from 'idb-keyval';
import type { Jenjang } from '@pilahero/shared';

export interface Profil {
  id: string;
  /** Nama panggilan opsional, hanya untuk sapaan di perangkat ini. */
  panggilan: string;
  avatar: number;
  jenjang: Jenjang;
  kodeKelas: string | null;
  bintang: Record<string, number>;
  album: string[];
}

let toko: ReturnType<typeof createStore> | null = null;
const cadangan = new Map<string, unknown>();
try {
  toko = createStore('pilahero', 'data');
} catch {
  toko = null;
}

export async function baca<T>(kunci: string): Promise<T | undefined> {
  if (toko) {
    try {
      return await get<T>(kunci, toko);
    } catch {
      toko = null;
    }
  }
  return cadangan.get(kunci) as T | undefined;
}

export async function tulis<T>(kunci: string, nilai: T): Promise<void> {
  cadangan.set(kunci, nilai);
  if (toko) {
    try {
      await set(kunci, nilai, toko);
    } catch {
      toko = null;
    }
  }
}

export async function hapus(kunci: string): Promise<void> {
  cadangan.delete(kunci);
  if (toko) {
    try {
      await del(kunci, toko);
    } catch {
      /* abaikan */
    }
  }
}

export const KUNCI = {
  profil: 'profil',
  profilAktif: 'profil-aktif',
  paket: 'paket-konten',
  antrean: 'antrean-sesi',
} as const;

export function idBaru(): string {
  return crypto.randomUUID();
}
