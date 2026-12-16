/** Halaman privasi dengan bahasa yang bisa dipahami anak dan orang tua (WF 2). */
import { useState } from 'react';
import { hapus, KUNCI } from '../../data/penyimpanan';
import { JudulHalaman } from '../../ui/Ikon';

export function Privasi() {
  const [terhapus, setTerhapus] = useState(false);
  const [yakin, setYakin] = useState(false);

  async function hapusSemua() {
    await Promise.all(Object.values(KUNCI).map((k) => hapus(k)));
    setTerhapus(true);
    setTimeout(() => location.assign('/'), 1200);
  }

  return (
    <main className="halaman" id="isi">
      <div className="bilah">
        <a className="tombol sekunder kecil" href="#/">Kembali</a>
      </div>
      <JudulHalaman>Privasi di Pilahero</JudulHalaman>
      <section className="kartu-panel">
        <h2>Yang disimpan di HP ini saja</h2>
        <ul>
          <li>Nama panggilan (kalau diisi) dan tanda pemain.</li>
          <li>Bintang dan album kartu.</li>
          <li>Kode kelas yang kamu masukkan.</li>
        </ul>
      </section>
      <section className="kartu-panel">
        <h2>Yang dikirim ke server sekolah</h2>
        <p>Hanya kalau kamu memakai kode kelas: kode kelas, mini game dan level yang selesai, serta kartu mana yang muncul dan mana yang salah. Tanpa nama, tanpa skor, tanpa foto, tanpa lokasi, dan tanpa nomor HP.</p>
        <p>Guru hanya melihat jumlah sesi kelas dan kartu yang sering salah di kelas itu. Angka kartu baru muncul setelah kelas punya 10 sesi, supaya jawaban satu orang tidak bisa ditebak.</p>
      </section>
      <section className="kartu-panel">
        <h2>Yang tidak ada di Pilahero</h2>
        <p>Tidak ada iklan, chat, komentar, peringkat antarsiswa, pelacak pihak ketiga, atau hukuman kalau tidak main setiap hari.</p>
      </section>
      <section className="peringatan">
        <h2>Hapus semua data di HP ini</h2>
        {terhapus ? (
          <p role="status">Data di HP ini sudah dihapus.</p>
        ) : yakin ? (
          <button type="button" className="tombol" onClick={hapusSemua}>Ya, hapus semua data di HP ini</button>
        ) : (
          <button type="button" className="tombol sekunder" onClick={() => setYakin(true)}>Hapus semua data</button>
        )}
      </section>
      <p className="redup">Prototipe mata kuliah Komputer dan Masyarakat, Universitas Pertamina. Bukan rilis publik.</p>
    </main>
  );
}
