/** Dasbor guru: daftar kelas dan pembuatan kelas baru. */
import { useEffect, useState, type FormEvent } from 'react';
import type { Jenjang } from '@pilahero/shared';
import { api } from '../../data/api';
import { href } from '../../app/rute';
import { JudulHalaman } from '../../ui/Ikon';
import type { ProfilGuru, RingkasKelas } from './data';

export function Dasbor({ guru, onKeluar }: { guru: ProfilGuru; onKeluar: () => void }) {
  const [kelas, setKelas] = useState<RingkasKelas[] | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [nama, setNama] = useState('');
  const [jenjang, setJenjang] = useState<Jenjang>('smp');
  const [tahun, setTahun] = useState('2026/2027');

  const muat = () => api<RingkasKelas[]>('/guru/kelas').then(setKelas).catch((e: Error) => setGalat(e.message));
  useEffect(() => {
    void muat();
  }, []);

  async function buat(e: FormEvent) {
    e.preventDefault();
    setGalat(null);
    try {
      await api('/guru/kelas', { isi: { nama, jenjang, tahunAjaran: tahun } });
      setNama('');
      await muat();
    } catch (err) {
      setGalat((err as Error).message);
    }
  }

  async function keluar() {
    await api('/auth/keluar', { isi: {} }).catch(() => undefined);
    onKeluar();
  }

  return (
    <main className="halaman lebar" id="isi">
      <div className="bilah">
        <JudulHalaman>Dasbor guru</JudulHalaman>
        <span className="redup">{guru.nama}</span>
        <button type="button" className="tombol sekunder kecil" onClick={keluar}>Keluar</button>
      </div>
      <p className="redup" style={{ margin: 0 }}>
        Dasbor hanya menampilkan angka per kelas. Tidak ada nama atau skor siswa, karena memang tidak dikumpulkan.
      </p>

      <section aria-labelledby="judul-kelas" className="rantai">
        <h2 id="judul-kelas">Kelas saya</h2>
        {!kelas && !galat && <p className="redup">Memuat...</p>}
        {kelas && kelas.length === 0 && <p className="info">Belum ada kelas. Buat kelas di bawah.</p>}
        <div className="kisi-dasbor">
          {kelas?.map((k) => (
            <a key={k.id} className="kartu-panel" href={href(`guru/kelas/${k.id}`)} style={{ textDecoration: 'none', color: 'inherit' }}>
              <h3 style={{ margin: 0 }}>
                {k.nama} <span className="redup">· {k.jenjang.toUpperCase()}</span>
              </h3>
              <p className="redup" style={{ margin: '2px 0' }}>{k.sekolah}</p>
              <p style={{ margin: 0 }}>
                Kode <b style={{ letterSpacing: '.15em' }}>{k.kodeKelas}</b> · {k.sesiBulanIni} sesi bulan ini
              </p>
            </a>
          ))}
        </div>
      </section>

      <section aria-labelledby="judul-buat" className="kartu-panel rantai" style={{ maxWidth: 520 }}>
        <h2 id="judul-buat">Buat kelas</h2>
        <form onSubmit={buat} className="rantai">
          <div>
            <label htmlFor="nama-kelas">Nama kelas</label>
            <input id="nama-kelas" type="text" required maxLength={30} placeholder="contoh: VIII-A" value={nama} onChange={(e) => setNama(e.target.value)} />
          </div>
          <div>
            <label htmlFor="jenjang-kelas">Jenjang</label>
            <select id="jenjang-kelas" value={jenjang} onChange={(e) => setJenjang(e.target.value as Jenjang)}>
              <option value="sd">SD</option>
              <option value="smp">SMP</option>
            </select>
          </div>
          <div>
            <label htmlFor="tahun-ajaran">Tahun ajaran</label>
            <input id="tahun-ajaran" type="text" required pattern="\d{4}/\d{4}" value={tahun} onChange={(e) => setTahun(e.target.value)} />
          </div>
          {galat && <p className="galat-form" role="alert">{galat}</p>}
          <button type="submit" className="tombol">Buat kelas dan kode</button>
        </form>
      </section>
    </main>
  );
}
