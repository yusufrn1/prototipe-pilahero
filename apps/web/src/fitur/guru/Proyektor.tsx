/**
 * Mode Proyektor: game yang sama ditampilkan besar di laptop guru.
 * Kelas berdiskusi, guru mengetuk jawaban kelas. Satu sesi proyektor = satu sesi kelas.
 * Jawaban untuk siswa tanpa ponsel dan sekolah yang melarang ponsel di kelas.
 */
import { useEffect, useState } from 'react';
import type { Jenjang } from '@pilahero/shared';
import { useAplikasi } from '../../app/konteks';
import { href, pergi } from '../../app/rute';
import { api } from '../../data/api';
import { Sesi, type RingkasanSesi } from '../../mesin/Sesi';
import { JudulHalaman } from '../../ui/Ikon';
import { GAMES } from '../games';
import type { DetailKelas } from './data';

export function Proyektor({ kelasId, levelId }: { kelasId: string; levelId?: string }) {
  const { paket } = useAplikasi();
  const [kelas, setKelas] = useState<{ nama: string; jenjang: Jenjang } | null>(null);
  const [galat, setGalat] = useState<string | null>(null);

  useEffect(() => {
    api<DetailKelas>(`/guru/kelas/${kelasId}`)
      .then((d) => setKelas({ nama: d.kelas.nama, jenjang: d.kelas.jenjang }))
      .catch((e: Error) => setGalat(e.message));
  }, [kelasId]);

  if (galat) return <main className="halaman" id="isi"><p className="peringatan" role="alert">{galat}</p><a href={href('guru')}>Dasbor</a></main>;
  if (!paket || !kelas) return <main className="halaman" id="isi"><p className="redup">Memuat...</p></main>;

  const level = levelId ? paket.level.find((l) => l.id === levelId) : undefined;
  if (level) {
    const simpan = async (r: RingkasanSesi) => {
      try {
        await api('/guru/proyektor/sesi', {
          isi: {
            kelasId, game: level.game, jenjang: level.jenjang, levelId: level.id, eventId: crypto.randomUUID(),
            tampil: [...new Set(r.tampil)].slice(0, 30), salah: [...new Set(r.salah)].slice(0, 30),
          },
        });
        return `Energi Kelas ${kelas.nama} +1.`;
      } catch (e) {
        return `Sesi belum tercatat: ${(e as Error).message}`;
      }
    };
    return (
      <Sesi
        key={level.id}
        paket={paket}
        level={level}
        jenjang={level.jenjang}
        besar
        simpan={simpan}
        labelKeluar="Pilih level"
        onKeluar={() => pergi(`guru/proyektor/${kelasId}`)}
      />
    );
  }

  const daftar = paket.level.filter((l) => l.jenjang === kelas.jenjang);
  return (
    <main className="halaman lebar" id="isi">
      <div className="bilah">
        <a className="tombol sekunder kecil" href={href(`guru/kelas/${kelasId}`)}>Kembali ke kelas</a>
      </div>
      <JudulHalaman>Mode Proyektor · Kelas {kelas.nama}</JudulHalaman>
      <p className="info" style={{ margin: 0 }}>
        Tampilkan layar ini di proyektor. Untuk tiap kartu, ajak kelas berdiskusi sebentar, lalu ketuk jawaban yang disepakati.
      </p>
      <div className="kisi-dasbor">
        {GAMES.map((g) => (
          <section key={g.kode} className="kartu-panel rantai" aria-labelledby={`p-${g.kode}`}>
            <h2 id={`p-${g.kode}`}>{g.judul} <span className="redup">· {g.r}</span></h2>
            {daftar.filter((l) => l.game === g.kode).map((l) => (
              <a key={l.id} className="pilihan" href={href(`guru/proyektor/${kelasId}/${l.id}`)} style={{ ['--warna' as string]: g.warna }}>
                Level {l.nomor}: {l.judul}
              </a>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
