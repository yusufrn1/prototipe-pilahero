import { useCallback, useEffect, useState } from 'react';
import { api } from '../../data/api';

export interface ProfilGuru {
  id: string;
  nama: string;
  email: string;
  peran: string;
}

export interface RingkasKelas {
  id: string;
  nama: string;
  jenjang: 'sd' | 'smp';
  sekolah: string;
  kodeKelas: string;
  sesiBulanIni: number;
}

export interface DetailKelas {
  kelas: { id: string; nama: string; jenjang: 'sd' | 'smp'; sekolah: string; kodeKelas: string; tahunAjaran: string };
  ringkasan: {
    bulan: string;
    sesiBulanIni: number;
    perGame: Record<string, number>;
    perSumber: Record<string, number>;
    mingguan: { minggu: string; jumlah: number }[];
    kartuSeringSalah:
      | { terkunci: true; sesi: number; ambang: number }
      | { terkunci: false; daftar: { kartuId: string; nama: string; tampil: number; persenSalah: number }[] };
    misi: { id: string; judul: string; game: string | null; mulai: string; selesai: string; targetSesi: number; tercapai: number } | null;
  };
}

/** Status masuk guru. null = belum masuk, undefined = sedang memeriksa. */
export function useGuru() {
  const [guru, setGuru] = useState<ProfilGuru | null | undefined>(undefined);
  const muat = useCallback(async () => {
    try {
      setGuru(await api<ProfilGuru>('/auth/saya'));
    } catch {
      // 401 (belum masuk) atau server mati: tampilkan formulir masuk.
      setGuru(null);
    }
  }, []);
  useEffect(() => {
    void muat();
  }, [muat]);
  return { guru, setGuru, muat };
}
