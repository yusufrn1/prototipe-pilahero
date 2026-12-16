/**
 * Ringkasan kelas untuk dasbor guru dan Misi Kelas siswa.
 * Semua angka berupa agregat kelas. Statistik kartu terkunci sampai ada AMBANG_ANONIM sesi
 * dalam bulan itu, supaya jawaban satu-dua siswa di kelas kecil tidak bisa ditebak.
 */
import { AMBANG_ANONIM } from '@pilahero/shared';
import { db } from '../db';
import { awalBulan, keTeksTanggal, tambahHari, tanggalJakarta } from './waktu';

export async function misiAktif(kelasId: string) {
  const hariIni = tanggalJakarta();
  const misi = await db.misi.findFirst({
    where: { kelasId, mulai: { lte: hariIni }, selesai: { gte: hariIni } },
    orderBy: { mulai: 'desc' },
  });
  if (!misi) return null;
  const tercapai = await db.sesiSelesai.count({
    where: { kelasId, tanggal: { gte: misi.mulai, lte: misi.selesai }, ...(misi.game ? { game: misi.game } : {}) },
  });
  return {
    id: misi.id,
    judul: misi.judul,
    game: misi.game,
    mulai: keTeksTanggal(misi.mulai),
    selesai: keTeksTanggal(misi.selesai),
    targetSesi: misi.targetSesi,
    tercapai,
  };
}

export async function ringkasanKelas(kelasId: string) {
  const hariIni = tanggalJakarta();
  const bulan = awalBulan(hariIni);

  const [perGame, perSumber, mingguan] = await Promise.all([
    db.sesiSelesai.groupBy({ by: ['game'], where: { kelasId, tanggal: { gte: bulan } }, _count: { _all: true } }),
    db.sesiSelesai.groupBy({ by: ['sumber'], where: { kelasId, tanggal: { gte: bulan } }, _count: { _all: true } }),
    db.$queryRaw<{ minggu: Date; jumlah: bigint }[]>`
      SELECT date_trunc('week', tanggal)::date AS minggu, count(*) AS jumlah
      FROM sesi_selesai
      WHERE kelas_id = ${kelasId}::uuid AND tanggal >= ${tambahHari(hariIni, -42)}::date
      GROUP BY 1 ORDER BY 1`,
  ]);
  const sesiBulanIni = perGame.reduce((n, g) => n + g._count._all, 0);

  let kartuSeringSalah:
    | { terkunci: true; sesi: number; ambang: number }
    | { terkunci: false; daftar: { kartuId: string; nama: string; tampil: number; persenSalah: number }[] };
  if (sesiBulanIni < AMBANG_ANONIM) {
    kartuSeringSalah = { terkunci: true, sesi: sesiBulanIni, ambang: AMBANG_ANONIM };
  } else {
    const stat = await db.statistikKartuKelas.findMany({
      where: { kelasId, bulan, tampil: { gte: 3 } },
      include: { kartu: { select: { nama: true } } },
    });
    kartuSeringSalah = {
      terkunci: false,
      daftar: stat
        .map((s) => ({ kartuId: s.kartuId, nama: s.kartu.nama, tampil: s.tampil, persenSalah: Math.round((s.salahPertama / s.tampil) * 100) }))
        .filter((s) => s.persenSalah > 0)
        .sort((a, b) => b.persenSalah - a.persenSalah || b.tampil - a.tampil)
        .slice(0, 5),
    };
  }

  return {
    bulan: keTeksTanggal(bulan).slice(0, 7),
    sesiBulanIni,
    perGame: Object.fromEntries(perGame.map((g) => [g.game, g._count._all])),
    perSumber: Object.fromEntries(perSumber.map((s) => [s.sumber, s._count._all])),
    mingguan: mingguan.map((m) => ({ minggu: keTeksTanggal(m.minggu), jumlah: Number(m.jumlah) })),
    kartuSeringSalah,
    misi: await misiAktif(kelasId),
  };
}
