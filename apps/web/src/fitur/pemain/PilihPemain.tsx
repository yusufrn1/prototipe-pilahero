/**
 * Pilih atau buat pemain di perangkat ini. Tidak ada akun dan tidak ada data yang dikirim:
 * nama panggilan bersifat opsional dan hanya disimpan di perangkat untuk sapaan,
 * berguna bila satu ponsel dipakai bergantian oleh kakak-adik.
 */
import { useState, type FormEvent } from 'react';
import type { Jenjang } from '@pilahero/shared';
import { useAplikasi } from '../../app/konteks';
import { href, pergi } from '../../app/rute';
import { idBaru } from '../../data/penyimpanan';
import { Avatar, AVATAR, JudulHalaman } from '../../ui/Ikon';

export function PilihPemain() {
  const { daftarProfil, simpanProfil, pilihProfil } = useAplikasi();
  const [buat, setBuat] = useState(daftarProfil.length === 0);
  const [panggilan, setPanggilan] = useState('');
  const [avatar, setAvatar] = useState(0);
  const [jenjang, setJenjang] = useState<Jenjang>('sd');

  async function kirim(e: FormEvent) {
    e.preventDefault();
    const id = idBaru();
    await simpanProfil({
      id,
      panggilan: panggilan.trim().slice(0, 20) || AVATAR[avatar]!.nama,
      avatar,
      jenjang,
      kodeKelas: null,
      bintang: {},
      album: [],
    });
    await pilihProfil(id);
    pergi('');
  }

  return (
    <main className="halaman" id="isi">
      <div className="kartu-sampah" style={{ textAlign: 'left' }}>
        <JudulHalaman>Pilahero</JudulHalaman>
        <p style={{ margin: 0 }}>Game pilah sampah dan 3R. Main sebentar, lalu praktikkan di kelas.</p>
      </div>

      {!buat && (
        <section aria-labelledby="judul-siapa" className="rantai">
          <h2 id="judul-siapa">Siapa yang main?</h2>
          {daftarProfil.map((p) => (
            <button key={p.id} type="button" className="pilihan" onClick={async () => { await pilihProfil(p.id); pergi(''); }}>
              <Avatar nomor={p.avatar} />
              <span>
                {p.panggilan}
                <small>{p.jenjang === 'sd' ? 'SD · Jagoan Cilik' : 'SMP · Pasukan Pilah'}</small>
              </span>
            </button>
          ))}
          <button type="button" className="tombol sekunder" onClick={() => setBuat(true)}>
            Tambah pemain
          </button>
        </section>
      )}

      {buat && (
        <form onSubmit={kirim} className="rantai" aria-labelledby="judul-baru">
          <h2 id="judul-baru">Pemain baru</h2>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 700, marginBottom: 4 }}>Kamu sekolah di</legend>
            <div className="segmen">
              <button type="button" aria-pressed={jenjang === 'sd'} onClick={() => setJenjang('sd')}>SD</button>
              <button type="button" aria-pressed={jenjang === 'smp'} onClick={() => setJenjang('smp')}>SMP</button>
            </div>
          </fieldset>
          <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ fontWeight: 700, marginBottom: 4 }}>Pilih tanda pemain</legend>
            <div className="daftar-avatar">
              {AVATAR.map((a, i) => (
                <button key={a.nama} type="button" className="pilihan" aria-pressed={avatar === i} onClick={() => setAvatar(i)}>
                  <Avatar nomor={i} />
                  <span>{a.nama}</span>
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="panggilan">Nama panggilan (boleh dikosongkan)</label>
            <input id="panggilan" type="text" maxLength={20} autoComplete="off" value={panggilan} onChange={(e) => setPanggilan(e.target.value)} aria-describedby="catatan-panggilan" />
            <p id="catatan-panggilan" className="redup" style={{ marginTop: 4 }}>
              Hanya disimpan di HP ini untuk menyapamu. Tidak dikirim ke internet. Jangan tulis nama lengkap.
            </p>
          </div>
          <button type="submit" className="tombol penuh">Mulai main</button>
          {daftarProfil.length > 0 && (
            <button type="button" className="tombol sekunder" onClick={() => setBuat(false)}>Batal</button>
          )}
        </form>
      )}

      <p className="redup tengah" style={{ marginTop: 'auto' }}>
        <a href={href('privasi')}>Privasi</a> · <a href={href('guru')}>Untuk guru</a>
      </p>
    </main>
  );
}
