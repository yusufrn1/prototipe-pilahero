/**
 * Kamus sampah sekaligus Album. Semua kartu bisa dibaca kapan saja tanpa hukuman;
 * kartu yang pernah dijawab benar pada percobaan pertama diberi tanda "Dikuasai".
 */
import { useState } from 'react';
import { alasanKartu } from '@pilahero/shared';
import { useAplikasi } from '../../app/konteks';
import { Bentuk, Ikon, JudulHalaman } from '../../ui/Ikon';

export function Kamus() {
  const { profil, paket } = useAplikasi();
  const [cari, setCari] = useState('');
  if (!profil || !paket) return null;

  const album = new Set(profil.album);
  const kartu = paket.kartu.filter(
    (k) => k.jenjang.includes(profil.jenjang) && k.nama.toLowerCase().includes(cari.trim().toLowerCase()),
  );
  const kelompok = [
    ...paket.kategori.map((kat) => ({ kode: kat.kode, nama: kat.nama, bentuk: kat.bentuk, warna: kat.warna, kartu: kartu.filter((k) => k.kategori === kat.kode) })),
    { kode: 'lain', nama: 'Belum ada kategori', bentuk: 'kotak', warna: '#5a4d5c', kartu: kartu.filter((k) => k.kategori === null) },
  ].filter((g) => g.kartu.length > 0);

  return (
    <main className="halaman" id="isi">
      <div className="bilah">
        <a className="tombol sekunder kecil" href="#/">Markas</a>
      </div>
      <JudulHalaman>Kamus sampah</JudulHalaman>
      <p className="redup" style={{ margin: 0 }}>
        {profil.album.length} kartu sudah kamu kuasai. Buka kamus kapan saja, tidak ada hukuman.
      </p>
      <div>
        <label htmlFor="cari-kartu">Cari sampah</label>
        <input id="cari-kartu" type="text" value={cari} onChange={(e) => setCari(e.target.value)} />
      </div>
      {kelompok.map((g) => (
        <section key={g.kode} aria-labelledby={`kat-${g.kode}`} className="rantai">
          <h2 id={`kat-${g.kode}`} className="bilah" style={{ margin: '8px 0 0' }}>
            <span style={{ width: 26, height: 26, display: 'inline-flex' }}>
              <Bentuk bentuk={g.bentuk} warna={g.warna} />
            </span>
            {g.nama}
          </h2>
          {g.kartu.map((k) => (
            <article key={k.id} className="kartu-panel bilah" style={{ alignItems: 'flex-start' }}>
              <span style={{ width: 52, height: 52, flex: 'none', display: 'inline-flex' }}>
                <Ikon nama={k.gambar} />
              </span>
              <div style={{ flex: 1 }}>
                <h3 style={{ margin: 0 }}>
                  {k.nama} {album.has(k.id) && <span className="label-contoh" style={{ color: 'var(--green)', background: 'var(--green-soft)' }}>Dikuasai</span>}
                </h3>
                <p style={{ margin: '2px 0' }}>{alasanKartu(k, profil.jenjang)}</p>
                {k.alternatifKurangi && <p className="redup" style={{ margin: 0 }}>Kurangi: {k.alternatifKurangi}</p>}
                {k.statusData !== 'terverifikasi' && <span className="label-contoh">isi masih {k.statusData === 'contoh' ? 'contoh' : 'perlu dicek'}</span>}
              </div>
            </article>
          ))}
        </section>
      ))}
      {kelompok.length === 0 && <p className="info">Tidak ada kartu yang cocok.</p>}
    </main>
  );
}
