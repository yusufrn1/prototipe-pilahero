import { Component, type ReactNode } from 'react';
import { useAplikasi } from './app/konteks';
import { useRute } from './app/rute';
import { SPRITE } from './ui/sprite';
import { PilihPemain } from './fitur/pemain/PilihPemain';
import { AturPemain } from './fitur/pemain/AturPemain';
import { Markas } from './fitur/markas/Markas';
import { DaftarLevel } from './fitur/markas/DaftarLevel';
import { MainLevel } from './fitur/markas/MainLevel';
import { Kamus } from './fitur/kamus/Kamus';
import { MisiKelas } from './fitur/kelas/MisiKelas';
import { Privasi } from './fitur/privasi/Privasi';
import { HalamanGuru } from './fitur/guru/HalamanGuru';
import { DetailKelas } from './fitur/guru/DetailKelas';
import { Proyektor } from './fitur/guru/Proyektor';

/** Lompat ke isi tanpa mengubah hash (hash dipakai router). */
function LompatKeIsi() {
  return (
    <button
      type="button"
      className="lompat"
      onClick={() => {
        const isi = document.getElementById('isi');
        if (!isi) return;
        isi.setAttribute('tabindex', '-1');
        isi.focus();
      }}
    >
      Lompat ke isi
    </button>
  );
}

function Layar() {
  const { siap, profil } = useAplikasi();
  const [a, b, c, d] = useRute();

  if (!siap) {
    return (
      <main className="halaman" id="isi">
        <p className="redup" role="status">Memuat Pilahero...</p>
      </main>
    );
  }

  switch (a) {
    case undefined:
    case 'markas':
      return profil ? <Markas /> : <PilihPemain />;
    case 'pemain':
      return b === 'ubah' ? <AturPemain /> : <PilihPemain />;
    case 'game':
      return b ? <DaftarLevel key={b} game={b} /> : <Markas />;
    case 'main':
      return b ? <MainLevel key={b} levelId={b} /> : <Markas />;
    case 'kamus':
      return <Kamus />;
    case 'kelas':
      return <MisiKelas />;
    case 'privasi':
      return <Privasi />;
    case 'guru':
      if (b === 'kelas' && c) return <HalamanGuru><DetailKelas key={c} id={c} /></HalamanGuru>;
      if (b === 'proyektor' && c) return <HalamanGuru><Proyektor key={c + (d ?? '')} kelasId={c} levelId={d} /></HalamanGuru>;
      return <HalamanGuru />;
    default:
      return (
        <main className="halaman" id="isi">
          <h1>Halaman tidak ditemukan</h1>
          <a className="tombol" href="#/">Ke Markas</a>
        </main>
      );
  }
}

/** Kalau ada galat tak terduga, tampilkan jalan keluar alih-alih layar putih. Data di HP tetap aman. */
class PenangkapGalat extends Component<{ children: ReactNode }, { galat: boolean }> {
  state = { galat: false };
  static getDerivedStateFromError() {
    return { galat: true };
  }
  render() {
    if (!this.state.galat) return this.props.children;
    return (
      <main className="halaman" id="isi">
        <h1>Ada yang macet</h1>
        <p>Bintang dan albummu tetap tersimpan di HP ini.</p>
        <button type="button" className="tombol" onClick={() => { location.hash = '#/'; location.reload(); }}>
          Muat ulang Pilahero
        </button>
      </main>
    );
  }
}

export function App() {
  return (
    <>
      <div hidden aria-hidden="true" dangerouslySetInnerHTML={{ __html: SPRITE }} />
      <LompatKeIsi />
      <PenangkapGalat>
        <Layar />
      </PenangkapGalat>
    </>
  );
}
