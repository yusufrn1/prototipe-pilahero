/**
 * Jalankan: npm run cek-konten
 * Memeriksa semua berkas di content/ dan mencetak ringkasan, termasuk berapa data yang masih contoh.
 */
import { GalatKonten } from '../src/validasi';

try {
  const { paketBawaan: p } = await import('../src/paket-bawaan');
  const contoh = [...p.kategori, ...p.kartu, ...p.ideKreasi, ...p.pilihanBekal].filter((x) => x.statusData !== 'terverifikasi').length;
  console.log('Konten valid.');
  console.log(`  versi paket      : ${p.versi}`);
  console.log(`  kategori         : ${p.kategori.length}`);
  console.log(`  kartu            : ${p.kartu.length} (aktif ${p.kartu.filter((k) => k.aktif).length})`);
  console.log(`  ide kreasi       : ${p.ideKreasi.length}`);
  console.log(`  pilihan bekal    : ${p.pilihanBekal.length}`);
  console.log(`  urutan langkah   : ${p.urutanLangkah.length}`);
  console.log(`  level            : ${p.level.length}`);
  console.log(`  belum terverifikasi (contoh/perlu cek): ${contoh}`);
} catch (e) {
  if (e instanceof GalatKonten) {
    console.error(e.message);
    process.exit(1);
  }
  throw e;
}
