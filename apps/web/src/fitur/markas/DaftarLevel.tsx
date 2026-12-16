/** Daftar level satu mini game untuk jenjang pemain. */
import { useAplikasi } from '../../app/konteks';
import { href } from '../../app/rute';
import { Bintang, Ikon, JudulHalaman } from '../../ui/Ikon';
import { metaGame } from '../games';

export function DaftarLevel({ game }: { game: string }) {
  const { profil, paket } = useAplikasi();
  const meta = metaGame(game);
  if (!profil || !paket || !meta) return null;
  const level = paket.level.filter((l) => l.game === game && l.jenjang === profil.jenjang).sort((a, b) => a.nomor - b.nomor);

  return (
    <main className={`halaman${profil.jenjang === 'smp' ? ' smp' : ''}`} id="isi">
      <div className="bilah">
        <a className="tombol sekunder kecil" href="#/">Markas</a>
      </div>
      <div className="ubin" style={{ background: meta.warna, cursor: 'default' }}>
        <span className="ikon-bulat">
          <Ikon nama={meta.ikon} />
        </span>
        <span>
          <JudulHalaman>{meta.judul}</JudulHalaman>
          <small>{meta.r} · {meta.pelajaran}</small>
        </span>
        <span />
      </div>
      <nav aria-label={`Level ${meta.judul}`} className="rantai">
        {level.map((l) => (
          <a key={l.id} className="pilihan" href={href(`main/${l.id}`)} style={{ ['--warna' as string]: meta.warna }}>
            <span style={{ flex: 1 }}>
              Level {l.nomor}: {l.judul}
              <small>{l.tahap.length > 1 ? `${l.tahap.length} bagian` : 'Sekitar 3 sampai 5 menit'}</small>
            </span>
            <Bintang jumlah={profil.bintang[l.id] ?? 0} />
          </a>
        ))}
        {level.length === 0 && <p className="info">Belum ada level untuk jenjang ini.</p>}
      </nav>
      <p className="redup">Tanpa batas waktu. Kalau salah, kamu selalu dapat alasannya dan kartunya muncul lagi.</p>
    </main>
  );
}
