/** Gerbang guru: formulir masuk atau halaman guru yang diminta. Siswa tidak pernah melewati gerbang ini. */
import type { ReactNode } from 'react';
import { Dasbor } from './Dasbor';
import { MasukGuru } from './MasukGuru';
import { useGuru } from './data';

export function HalamanGuru({ children }: { children?: ReactNode }) {
  const { guru, setGuru } = useGuru();
  if (guru === undefined) return <main className="halaman" id="isi"><p className="redup">Memeriksa sesi guru...</p></main>;
  if (guru === null) return <MasukGuru onMasuk={setGuru} />;
  return <>{children ?? <Dasbor guru={guru} onKeluar={() => setGuru(null)} />}</>;
}
