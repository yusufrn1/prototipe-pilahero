/** Markas: pintu ke empat mini game, urut menurut tangga 3R dengan Pilah sebagai dasar. */
import { useAplikasi } from '../../app/konteks';
import { href } from '../../app/rute';
import { Avatar, Ikon, JudulHalaman } from '../../ui/Ikon';
import { GAMES } from '../games';

export function Markas() {
  const { profil, paket, tertunda, pilihProfil } = useAplikasi();
  if (!profil || !paket) return null;

  const bintangGame = (game: string) => {
    const level = paket.level.filter((l) => l.game === game && l.jenjang === profil.jenjang);
    const dapat = level.reduce((n, l) => n + (profil.bintang[l.id] ?? 0), 0);
    return { dapat, maks: level.length * 3 };
  };

  return (
    <main className={`halaman${profil.jenjang === 'smp' ? ' smp' : ''}`} id="isi">
      <div className="bilah">
        <Avatar nomor={profil.avatar} />
        <JudulHalaman>Halo, {profil.panggilan}!</JudulHalaman>
        <button type="button" className="tombol sekunder kecil" onClick={() => pilihProfil(null)}>
          Ganti pemain
        </button>
      </div>
      <p className="redup" style={{ margin: 0 }}>
        {profil.jenjang === 'sd' ? 'SD · Jagoan Cilik' : 'SMP · Pasukan Pilah'}. Mulai dari Arena Pilah, lalu coba tangga 3R.
      </p>

      <nav aria-label="Mini game" className="rantai">
        {GAMES.map((g) => {
          const b = bintangGame(g.kode);
          return (
            <a key={g.kode} className="ubin" href={href(`game/${g.kode}`)} style={{ background: g.warna }}>
              <span className="ikon-bulat">
                <Ikon nama={g.ikon} />
              </span>
              <span>
                <b>{g.judul}</b>
                <small>
                  {g.r} · {g.ringkas}
                </small>
              </span>
              <span className="bintang">
                <span aria-hidden="true">★ {b.dapat}/{b.maks}</span>
                <span className="sr-only">, {b.dapat} dari {b.maks} bintang</span>
              </span>
            </a>
          );
        })}
      </nav>

      {profil.kodeKelas ? (
        <a className="pilihan" href={href('kelas')} style={{ ['--warna' as string]: 'var(--teal)' }}>
          <Ikon nama="i-kardus" />
          <span>
            Misi Kelas
            <small>Lihat Energi Kelas dan misi dari guru</small>
          </span>
        </a>
      ) : (
        <div className="info">
          Belum ikut kelas. Kamu tetap bisa main, tapi sesi belum masuk Misi Kelas.{' '}
          <a href={href('kelas')}>Masukkan kode kelas</a>
        </div>
      )}
      {tertunda > 0 && (
        <p className="redup" role="status">
          {tertunda} sesi menunggu sinyal untuk dikirim ke kelas.
        </p>
      )}

      <div className="kisi">
        <a className="tombol sekunder" href={href('kamus')}>Kamus sampah</a>
        <a className="tombol sekunder" href={href('pemain/ubah')}>Atur pemain</a>
      </div>
      <p className="redup tengah" style={{ marginTop: 'auto' }}>
        <a href={href('privasi')}>Privasi</a> · <a href={href('guru')}>Untuk guru</a> · Prototipe terbatas, bukan rilis publik
      </p>
    </main>
  );
}
