/** Atur pemain aktif: ganti jenjang, ganti nama panggilan, atau hapus data pemain dari perangkat. */
import { useState } from 'react';
import { useAplikasi } from '../../app/konteks';
import { pergi } from '../../app/rute';
import { AVATAR, JudulHalaman } from '../../ui/Ikon';

export function AturPemain() {
  const { profil, simpanProfil, hapusProfil } = useAplikasi();
  const [panggilan, setPanggilan] = useState(profil?.panggilan ?? '');
  const [jenjang, setJenjang] = useState(profil?.jenjang ?? 'sd');
  const [yakin, setYakin] = useState(false);
  if (!profil) return null;

  return (
    <main className="halaman" id="isi">
      <div className="bilah">
        <a className="tombol sekunder kecil" href="#/">Markas</a>
      </div>
      <JudulHalaman>Atur pemain</JudulHalaman>
      <div>
        <label htmlFor="ubah-panggilan">Nama panggilan</label>
        <input id="ubah-panggilan" type="text" autoComplete="off" maxLength={20} value={panggilan} onChange={(e) => setPanggilan(e.target.value)} />
      </div>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 700, marginBottom: 4 }}>Jenjang</legend>
        <div className="segmen">
          <button type="button" aria-pressed={jenjang === 'sd'} onClick={() => setJenjang('sd')}>SD</button>
          <button type="button" aria-pressed={jenjang === 'smp'} onClick={() => setJenjang('smp')}>SMP</button>
        </div>
      </fieldset>
      <button type="button" className="tombol" onClick={async () => { await simpanProfil({ ...profil, jenjang, panggilan: panggilan.trim().slice(0, 20) || AVATAR[profil.avatar]!.nama }); pergi(''); }}>
        Simpan
      </button>
      <div className="peringatan">
        <h2>Hapus pemain ini</h2>
        <p>Bintang dan album pemain ini akan hilang dari HP ini. Data kelas di server tidak terpengaruh karena server tidak tahu siapa kamu.</p>
        {yakin ? (
          <button type="button" className="tombol" onClick={async () => { await hapusProfil(profil.id); pergi(''); }}>
            Ya, hapus sekarang
          </button>
        ) : (
          <button type="button" className="tombol sekunder" onClick={() => setYakin(true)}>
            Hapus pemain
          </button>
        )}
      </div>
    </main>
  );
}
