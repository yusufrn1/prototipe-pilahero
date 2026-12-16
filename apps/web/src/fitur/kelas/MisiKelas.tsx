/**
 * Masuk kelas dengan kode dari guru, lalu melihat Misi Kelas dan Energi Kelas.
 */
import { useEffect, useState, type FormEvent } from 'react';
import { zKodeKelas } from '@pilahero/shared';
import { useAplikasi } from '../../app/konteks';
import { api, type InfoKelas } from '../../data/api';
import { JudulHalaman } from '../../ui/Ikon';
import { metaGame } from '../games';

export function MisiKelas() {
  const { profil, simpanProfil } = useAplikasi();
  const [info, setInfo] = useState<InfoKelas | null>(null);
  const [galat, setGalat] = useState<string | null>(null);
  const [kode, setKode] = useState('');
  const [izin, setIzin] = useState(false);
  const [memuat, setMemuat] = useState(false);

  useEffect(() => {
    if (!profil?.kodeKelas) return;
    api<InfoKelas>(`/kelas/${profil.kodeKelas}`)
      .then(setInfo)
      .catch((e: Error) => setGalat(e.message));
  }, [profil?.kodeKelas]);

  if (!profil) return null;

  async function masuk(e: FormEvent) {
    e.preventDefault();
    setGalat(null);
    const k = zKodeKelas.safeParse(kode);
    if (!k.success) {
      setGalat('Kode kelas terdiri atas 6 huruf atau angka.');
      return;
    }
    if (!izin) {
      setGalat('Centang dulu bahwa orang tua, wali, atau guru sudah mengizinkan.');
      return;
    }
    setMemuat(true);
    try {
      const data = await api<InfoKelas>(`/kelas/${k.data}`);
      setInfo(data);
      await simpanProfil({ ...profil!, kodeKelas: k.data });
    } catch (err) {
      setGalat((err as Error).message);
    } finally {
      setMemuat(false);
    }
  }

  async function keluar() {
    await simpanProfil({ ...profil!, kodeKelas: null });
    setInfo(null);
    setKode('');
    setIzin(false);
  }

  return (
    <main className="halaman" id="isi">
      <div className="bilah">
        <a className="tombol sekunder kecil" href="#/">Markas</a>
      </div>
      <JudulHalaman>{info ? `Misi Kelas ${info.kelas.nama}` : 'Ikut Misi Kelas'}</JudulHalaman>

      {!profil.kodeKelas && (
        <form onSubmit={masuk} className="rantai" noValidate>
          <p style={{ margin: 0 }}>Minta kode kelas ke gurumu. Kode kelas hanya dipakai untuk menambah Energi Kelas. Namamu tidak dikirim.</p>
          <div>
            <label htmlFor="kode">Kode kelas</label>
            <input
              id="kode"
              type="text"
              inputMode="text"
              autoCapitalize="characters"
              autoComplete="off"
              maxLength={6}
              value={kode}
              onChange={(e) => setKode(e.target.value.toUpperCase())}
              aria-describedby={galat ? 'galat-kode' : undefined}
              aria-invalid={galat ? true : undefined}
              style={{ letterSpacing: '.2em', fontWeight: 800 }}
            />
          </div>
          <label className="kotak-centang">
            <input type="checkbox" checked={izin} onChange={(e) => setIzin(e.target.checked)} />
            <span>Orang tua, wali, atau guru sudah mengizinkan aku ikut Misi Kelas.</span>
          </label>
          {galat && <p id="galat-kode" className="galat-form" role="alert">{galat}</p>}
          <button type="submit" className="tombol penuh" disabled={memuat}>
            {memuat ? 'Memeriksa...' : 'Masuk kelas'}
          </button>
        </form>
      )}

      {profil.kodeKelas && !info && (galat ? <p className="peringatan" role="alert">{galat}</p> : <p className="redup">Memuat Misi Kelas...</p>)}

      {profil.kodeKelas && info && (
        <>
          <p className="redup" style={{ margin: 0 }}>{info.kelas.sekolah}</p>
          <section className="kartu-panel rantai" aria-labelledby="judul-energi">
            <h2 id="judul-energi">Partisipasi edukasi (game)</h2>
            {info.misi ? (
              <>
                <p style={{ margin: 0 }}>
                  <b>{info.misi.judul}</b>
                  {info.misi.game ? ` · ${metaGame(info.misi.game)?.judul ?? info.misi.game}` : ' · semua mini game'}
                </p>
                <div className="meter" aria-hidden="true">
                  <i style={{ width: `${Math.min(100, (info.misi.tercapai / info.misi.targetSesi) * 100)}%`, background: 'var(--teal)' }} />
                </div>
                <div className="baris-nilai">
                  <span>{info.misi.tercapai} dari {info.misi.targetSesi} sesi</span>
                  <span>sampai {new Date(info.misi.selesai).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</span>
                </div>
              </>
            ) : (
              <p style={{ margin: 0 }}>Belum ada misi dari guru.</p>
            )}
            <p style={{ margin: 0 }}>Energi Kelas bulan ini: <b>{info.energiBulanIni} sesi</b>. Setiap sesi selesai menambah 1, berapa pun skornya.</p>
          </section>

          <button type="button" className="tombol sekunder" onClick={keluar}>
            Keluar dari kelas ini
          </button>
        </>
      )}
    </main>
  );
}
