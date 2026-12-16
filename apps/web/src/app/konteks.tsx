/** Keadaan bersama aplikasi: paket konten, profil pemain di perangkat, dan status antrean. */
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import type { PaketKonten } from '@pilahero/shared';
import { muatPaket } from '../data/paket';
import { baca, KUNCI, tulis, type Profil } from '../data/penyimpanan';
import { jumlahAntrean, kirimAntrean } from '../data/antrean';

interface NilaiAplikasi {
  paket: PaketKonten | null;
  daftarProfil: Profil[];
  profil: Profil | null;
  siap: boolean;
  tertunda: number;
  simpanProfil: (p: Profil) => Promise<void>;
  pilihProfil: (id: string | null) => Promise<void>;
  hapusProfil: (id: string) => Promise<void>;
  sinkron: () => Promise<void>;
}

const Konteks = createContext<NilaiAplikasi | null>(null);

export function PenyediaAplikasi({ children }: { children: ReactNode }) {
  const [paket, setPaket] = useState<PaketKonten | null>(null);
  const [daftarProfil, setDaftar] = useState<Profil[]>([]);
  const [aktif, setAktif] = useState<string | null>(null);
  const [siap, setSiap] = useState(false);
  const [tertunda, setTertunda] = useState(0);

  const sinkron = useCallback(async () => {
    setTertunda(await kirimAntrean());
  }, []);

  useEffect(() => {
    (async () => {
      const [p, daftar, idAktif] = await Promise.all([
        muatPaket(setPaket),
        baca<Profil[]>(KUNCI.profil),
        baca<string>(KUNCI.profilAktif),
      ]);
      setPaket(p);
      setDaftar(daftar ?? []);
      setAktif(idAktif ?? null);
      setTertunda(await jumlahAntrean());
      setSiap(true);
      void sinkron();
    })();
    const online = () => void sinkron();
    window.addEventListener('online', online);
    return () => window.removeEventListener('online', online);
  }, [sinkron]);

  const simpanProfil = useCallback(async (p: Profil) => {
    const daftar = (await baca<Profil[]>(KUNCI.profil)) ?? [];
    const baru = daftar.some((x) => x.id === p.id) ? daftar.map((x) => (x.id === p.id ? p : x)) : [...daftar, p];
    await tulis(KUNCI.profil, baru);
    setDaftar(baru);
  }, []);

  const pilihProfil = useCallback(async (id: string | null) => {
    await tulis(KUNCI.profilAktif, id);
    setAktif(id);
  }, []);

  const hapusProfil = useCallback(async (id: string) => {
    const baru = ((await baca<Profil[]>(KUNCI.profil)) ?? []).filter((x) => x.id !== id);
    await tulis(KUNCI.profil, baru);
    setDaftar(baru);
    if (aktif === id) await pilihProfil(null);
  }, [aktif, pilihProfil]);

  const profil = daftarProfil.find((p) => p.id === aktif) ?? null;

  return (
    <Konteks.Provider value={{ paket, daftarProfil, profil, siap, tertunda, simpanProfil, pilihProfil, hapusProfil, sinkron }}>
      {children}
    </Konteks.Provider>
  );
}

export function useAplikasi(): NilaiAplikasi {
  const k = useContext(Konteks);
  if (!k) throw new Error('useAplikasi harus di dalam PenyediaAplikasi');
  return k;
}
