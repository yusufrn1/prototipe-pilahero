/**
 * Detail kelas untuk guru: kode kelas, Misi Kelas, kartu yang sering salah (terkunci di bawah 10 sesi),
 * dan pintu ke Mode Proyektor.
 */
import { useEffect, useState, type FormEvent } from 'react';
import type { Game } from '@pilahero/shared';
import { api } from '../../data/api';
import { href } from '../../app/rute';
import { JudulHalaman } from '../../ui/Ikon';
import { GAMES, metaGame } from '../games';
import type { DetailKelas as Detail } from './data';

/** YYYY-MM-DD menurut jam perangkat (bukan UTC), agar tidak mundur sehari sebelum pukul 07.00 WIB. */
const tanggalLokal = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const tgl = (s: string) => new Date(s).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });

export function DetailKelas({ id }: { id: string }) {
  const [d, setD] = useState<Detail | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [pesan, setPesan] = useState<string | null>(null);

  const muat = () => api<Detail>(`/guru/kelas/${id}`).then(setD).catch((e: Error) => setGalat(e.message));
  useEffect(() => {
    void muat();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (galat) {
    return (
      <main className="halaman lebar" id="isi">
        <p className="peringatan" role="alert">{galat}</p>
        <a href={href('guru')}>Kembali ke dasbor</a>
      </main>
    );
  }
  if (!d) return <main className="halaman lebar" id="isi"><p className="redup">Memuat...</p></main>;
  const { kelas, ringkasan: r } = d;
  const maksMinggu = Math.max(1, ...r.mingguan.map((m) => m.jumlah));

  async function gantiKode() {
    if (!confirm('Kode lama langsung tidak berlaku. Siswa perlu memasukkan kode baru. Lanjutkan?')) return;
    await api(`/guru/kelas/${id}/kode-baru`, { isi: {} });
    setPesan('Kode kelas sudah diganti.');
    await muat();
  }

  return (
    <main className="halaman lebar" id="isi">
      <div className="bilah">
        <a className="tombol sekunder kecil" href={href('guru')}>Dasbor</a>
      </div>
      <JudulHalaman>
        Kelas {kelas.nama} <span className="redup">· {kelas.jenjang.toUpperCase()} · {kelas.tahunAjaran}</span>
      </JudulHalaman>
      <div role="status" aria-live="polite">{pesan && <p className="baik">{pesan}</p>}</div>

      <div className="kisi-dasbor">
        <section className="kartu-panel rantai" aria-labelledby="j-kode">
          <h2 id="j-kode">Kode kelas</h2>
          <p className="kode-kelas" style={{ margin: 0 }}>{kelas.kodeKelas}</p>
          <p className="redup" style={{ margin: 0 }}>Tulis di papan atau cetak. Siswa memasukkannya di menu Misi Kelas.</p>
          <div className="kisi">
            <button type="button" className="tombol sekunder kecil" onClick={() => window.print()}>Cetak</button>
            <button type="button" className="tombol sekunder kecil" onClick={gantiKode}>Ganti kode</button>
          </div>
          <a className="tombol" href={href(`guru/proyektor/${kelas.id}`)}>Buka Mode Proyektor</a>
        </section>

        <section className="kartu-panel rantai" aria-labelledby="j-energi">
          <h2 id="j-energi">Energi Kelas bulan ini</h2>
          <p style={{ margin: 0, fontSize: '2rem', fontWeight: 800 }}>{r.sesiBulanIni} sesi</p>
          <p className="redup" style={{ margin: 0 }}>
            {r.perSumber.perangkat ?? 0} dari perangkat siswa, {r.perSumber.proyektor ?? 0} dari Mode Proyektor.
          </p>
          <table>
            <caption className="sr-only">Sesi per mini game bulan ini</caption>
            <tbody>
              {GAMES.map((g) => (
                <tr key={g.kode}>
                  <th scope="row" style={{ background: 'transparent' }}>{g.judul}</th>
                  <td className="angka">{r.perGame[g.kode] ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {r.mingguan.length > 0 && (
            <div className="rantai" aria-label="Sesi per minggu, 6 minggu terakhir" role="group">
              {r.mingguan.map((m) => (
                <div key={m.minggu} className="batang">
                  <span>{tgl(m.minggu)}</span>
                  <span aria-hidden="true"><span className="isi" style={{ display: 'block', width: `${(m.jumlah / maksMinggu) * 100}%` }} /></span>
                  <span className="angka">{m.jumlah}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="kartu-panel rantai" aria-labelledby="j-salah">
          <h2 id="j-salah">Kartu yang sering salah</h2>
          {r.kartuSeringSalah.terkunci ? (
            <p className="info" style={{ margin: 0 }}>
              Statistik muncul setelah {r.kartuSeringSalah.ambang} sesi bulan ini (sekarang {r.kartuSeringSalah.sesi}). Ini menjaga agar jawaban
              satu-dua siswa di kelas kecil tidak bisa ditebak.
            </p>
          ) : r.kartuSeringSalah.daftar.length === 0 ? (
            <p style={{ margin: 0 }}>Belum ada kartu yang sering salah.</p>
          ) : (
            <table>
              <caption className="sr-only">Persentase salah pada percobaan pertama</caption>
              <thead>
                <tr><th scope="col">Kartu</th><th scope="col" className="angka">Salah</th><th scope="col" className="angka">Tampil</th></tr>
              </thead>
              <tbody>
                {r.kartuSeringSalah.daftar.map((k) => (
                  <tr key={k.kartuId}>
                    <td>{k.nama}</td>
                    <td className="angka">{k.persenSalah}%</td>
                    <td className="angka">{k.tampil}×</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <p className="redup" style={{ margin: 0 }}>Bahan ajar untuk dibahas bersama, bukan nilai siswa.</p>
        </section>

        <FormMisi id={id} misi={r.misi} onTersimpan={() => { setPesan('Misi tersimpan.'); void muat(); }} />
      </div>
    </main>
  );
}

function FormMisi({ id, misi, onTersimpan }: { id: string; misi: Detail['ringkasan']['misi']; onTersimpan: () => void }) {
  const hariIni = tanggalLokal(new Date());
  const pekanDepan = tanggalLokal(new Date(Date.now() + 6 * 86_400_000));
  const [judul, setJudul] = useState('');
  const [game, setGame] = useState<Game | ''>('');
  const [mulai, setMulai] = useState(hariIni);
  const [selesai, setSelesai] = useState(pekanDepan);
  const [target, setTarget] = useState(30);
  const [galat, setGalat] = useState<string | null>(null);

  async function simpan(e: FormEvent) {
    e.preventDefault();
    setGalat(null);
    try {
      await api(`/guru/kelas/${id}/misi`, { isi: { judul, game: game || null, mulai, selesai, targetSesi: target } });
      setJudul('');
      onTersimpan();
    } catch (err) {
      setGalat((err as Error).message);
    }
  }

  return (
    <section className="kartu-panel rantai" aria-labelledby="j-misi">
      <h2 id="j-misi">Misi Kelas</h2>
      {misi ? (
        <div className="info">
          <b>{misi.judul}</b> ({misi.game ? metaGame(misi.game)?.judul : 'semua mini game'}), {tgl(misi.mulai)} sampai {tgl(misi.selesai)}
          <div className="meter" aria-hidden="true" style={{ marginTop: 6 }}>
            <i style={{ width: `${Math.min(100, (misi.tercapai / misi.targetSesi) * 100)}%`, background: 'var(--teal)' }} />
          </div>
          <div className="baris-nilai"><span>{misi.tercapai} dari {misi.targetSesi} sesi</span></div>
        </div>
      ) : (
        <p style={{ margin: 0 }}>Belum ada misi aktif.</p>
      )}
      <form onSubmit={simpan} className="rantai">
        <h3 style={{ margin: 0 }}>Atur misi baru</h3>
        <div>
          <label htmlFor="misi-judul">Judul misi</label>
          <input id="misi-judul" type="text" required minLength={3} maxLength={80} placeholder="contoh: Pekan Kantin Bersih" value={judul} onChange={(e) => setJudul(e.target.value)} />
        </div>
        <div>
          <label htmlFor="misi-game">Mini game</label>
          <select id="misi-game" value={game} onChange={(e) => setGame(e.target.value as Game | '')}>
            <option value="">Semua mini game</option>
            {GAMES.map((g) => <option key={g.kode} value={g.kode}>{g.judul}</option>)}
          </select>
        </div>
        <div className="kisi">
          <div>
            <label htmlFor="misi-mulai">Mulai</label>
            <input id="misi-mulai" type="date" required value={mulai} onChange={(e) => setMulai(e.target.value)} />
          </div>
          <div>
            <label htmlFor="misi-selesai">Selesai</label>
            <input id="misi-selesai" type="date" required value={selesai} onChange={(e) => setSelesai(e.target.value)} />
          </div>
        </div>
        <div>
          <label htmlFor="misi-target">Target sesi kelas</label>
          <input id="misi-target" type="number" required min={1} max={1000} value={target} onChange={(e) => setTarget(Number(e.target.value))} />
        </div>
        {galat && <p className="galat-form" role="alert">{galat}</p>}
        <button type="submit" className="tombol">Simpan misi</button>
      </form>
    </section>
  );
}
