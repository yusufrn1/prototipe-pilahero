import type { Jenjang } from '@pilahero/shared';

/** Hasil satu tahap. Hanya disimpan di perangkat; ke server hanya daftar kartu tampil/salah. */
export interface HasilTahap {
  percobaan: number;
  salahPertama: number;
  tampil: string[];
  salah: string[];
  /** Kartu yang benar pada percobaan pertama, masuk Album. */
  dikuasai: string[];
  meteran?: { sampah: number; kantong: number; biaya: number; kas: number | null };
}

export interface PropsInteraksi<T> {
  tahap: T;
  jenjang: Jenjang;
  besar?: boolean;
  onSelesai: (h: HasilTahap) => void;
}

export const hasilKosong = (): HasilTahap => ({ percobaan: 0, salahPertama: 0, tampil: [], salah: [], dikuasai: [] });
