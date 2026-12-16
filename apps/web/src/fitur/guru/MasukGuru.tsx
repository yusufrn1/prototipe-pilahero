import { useState, type FormEvent } from 'react';
import { api } from '../../data/api';
import { JudulHalaman } from '../../ui/Ikon';
import type { ProfilGuru } from './data';

export function MasukGuru({ onMasuk }: { onMasuk: (g: ProfilGuru) => void }) {
  const [email, setEmail] = useState('');
  const [sandi, setSandi] = useState('');
  const [galat, setGalat] = useState<string | null>(null);
  const [memuat, setMemuat] = useState(false);

  async function kirim(e: FormEvent) {
    e.preventDefault();
    setGalat(null);
    setMemuat(true);
    try {
      onMasuk(await api<ProfilGuru>('/auth/masuk', { isi: { email, sandi } }));
    } catch (err) {
      setGalat((err as Error).message);
    } finally {
      setMemuat(false);
    }
  }

  return (
    <main className="halaman" id="isi">
      <div className="bilah">
        <a className="tombol sekunder kecil" href="#/">Beranda siswa</a>
      </div>
      <JudulHalaman>Masuk sebagai guru</JudulHalaman>
      <p className="redup">Siswa tidak perlu akun. Akun ini hanya untuk guru pendamping.</p>
      <form onSubmit={kirim} className="rantai">
        <div>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div>
          <label htmlFor="sandi">Kata sandi</label>
          <input id="sandi" type="password" autoComplete="current-password" required minLength={8} value={sandi} onChange={(e) => setSandi(e.target.value)} />
        </div>
        {galat && <p className="galat-form" role="alert">{galat}</p>}
        <button type="submit" className="tombol penuh" disabled={memuat}>
          {memuat ? 'Memeriksa...' : 'Masuk'}
        </button>
      </form>
      <p className="redup">Untuk demo lokal, akun guru contoh dibuat oleh seed. Lihat README.</p>
    </main>
  );
}
