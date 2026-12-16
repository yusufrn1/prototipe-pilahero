/**
 * Menjalankan satu level untuk siswa, lalu menyimpan hasil:
 * - bintang dan album ke perangkat,
 * - bila punya kode kelas: kiriman sesi (tanpa skor, tanpa nama) ke antrean lalu ke server.
 */
import type { KirimSesi } from '@pilahero/shared';
import { useAplikasi } from '../../app/konteks';
import { pergi } from '../../app/rute';
import { tambahKeAntrean } from '../../data/antrean';
import { Sesi, type RingkasanSesi } from '../../mesin/Sesi';

export function MainLevel({ levelId }: { levelId: string }) {
  const { profil, paket, simpanProfil, sinkron } = useAplikasi();
  if (!profil || !paket) return null;
  const level = paket.level.find((l) => l.id === levelId);
  if (!level) {
    return (
      <main className="halaman" id="isi">
        <p className="peringatan">Level tidak ditemukan.</p>
        <a href="#/">Kembali ke Markas</a>
      </main>
    );
  }

  async function simpan(r: RingkasanSesi): Promise<string | null> {
    const p = profil!;
    await simpanProfil({
      ...p,
      bintang: { ...p.bintang, [level!.id]: Math.max(p.bintang[level!.id] ?? 0, r.bintang) },
      album: [...new Set([...p.album, ...r.dikuasai])],
    });
    if (!p.kodeKelas) return null;
    const kiriman: KirimSesi = {
      kodeKelas: p.kodeKelas,
      game: level!.game,
      jenjang: level!.jenjang,
      levelId: level!.id,
      eventId: crypto.randomUUID(),
      tampil: [...new Set(r.tampil)].slice(0, 30),
      salah: [...new Set(r.salah)].slice(0, 30),
    };
    await tambahKeAntrean(kiriman);
    await sinkron();
    return navigator.onLine
      ? 'Energi Kelas +1, berapa pun skormu.'
      : 'Energi Kelas +1 akan dikirim begitu HP dapat sinyal.';
  }

  return (
    <Sesi
      key={level.id}
      paket={paket}
      level={level}
      jenjang={level.jenjang}
      simpan={simpan}
      onKeluar={() => pergi('')}
      onAjakan={(g) => pergi(`game/${g}`)}
    />
  );
}
