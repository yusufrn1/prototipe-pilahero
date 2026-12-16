/**
 * Seed basis data.
 * 1. Konten (kartu, level, dst.) dari folder content/ setelah divalidasi skema bersama.
 * 2. Data DEMO fiktif: satu sekolah, satu akun guru uji, dua kelas, dan sesi contoh.
 *    Semua sesi demo ditandai contoh = true. Tidak ada data siswa karena memang tidak disimpan.
 * Jalankan: npm run db:seed (aman dijalankan berulang).
 */
import { createHash } from 'node:crypto';
import { PrismaClient, Prisma } from '@prisma/client';
import { acakBerbiji, susunTahap, type PilihSatuSiap } from '@pilahero/shared';
import { kontenMentah, paketBawaan as p } from '@pilahero/shared/paket-bawaan';
import { hashSandi } from '../src/layanan/sandi';
import { awalBulan, tambahHari, tanggalJakarta } from '../src/layanan/waktu';

const db = new PrismaClient();

async function seedKonten() {
  const hash = createHash('sha256').update(JSON.stringify(kontenMentah)).digest('hex').slice(0, 16);
  await db.$transaction(async (tx) => {
    for (const k of p.kategori) await tx.kategori.upsert({ where: { kode: k.kode }, create: k, update: k });

    // Kartu yang dihapus dari berkas dinonaktifkan, bukan dihapus, karena statistik lama masih merujuknya.
    await tx.kartu.updateMany({ where: { id: { notIn: p.kartu.map((k) => k.id) } }, data: { aktif: false } });
    for (const { kategori, ...k } of p.kartu) {
      const data = { ...k, kategoriKode: kategori };
      await tx.kartu.upsert({ where: { id: k.id }, create: data, update: data });
    }

    await tx.ideKreasi.deleteMany({});
    await tx.ideKreasi.createMany({ data: p.ideKreasi.map(({ kartu, ...i }) => ({ ...i, kartuId: kartu })) });
    await tx.pilihanBekal.deleteMany({});
    await tx.pilihanBekal.createMany({ data: p.pilihanBekal.map(({ kartu, ...b }, urutan) => ({ ...b, kartuId: kartu, urutan })) });
    await tx.urutanLangkah.deleteMany({});
    await tx.urutanLangkah.createMany({ data: p.urutanLangkah });

    for (const l of p.level) {
      const data = { ...l, tahap: l.tahap as unknown as Prisma.InputJsonValue };
      await tx.level.upsert({ where: { id: l.id }, create: data, update: data });
    }
    await tx.paketKonten.upsert({ where: { versi: p.versi }, create: { versi: p.versi, hash }, update: { hash } });
  });
  console.log(`Konten v${p.versi}: ${p.kartu.length} kartu, ${p.level.length} level (hash ${hash}).`);
}

async function seedDemo() {
  const email = process.env.SEED_GURU_EMAIL;
  const sandi = process.env.SEED_GURU_SANDI;
  if (!email || !sandi) {
    console.log('SEED_GURU_EMAIL/SEED_GURU_SANDI kosong, data demo dilewati.');
    return;
  }
  const sekolah =
    (await db.sekolah.findFirst({ where: { nama: 'SD-SMP Satu Atap Contoh (fiktif)' } })) ??
    (await db.sekolah.create({ data: { nama: 'SD-SMP Satu Atap Contoh (fiktif)', kota: 'Cilegon', jenis: 'umum' } }));

  const guru = await db.staf.upsert({
    where: { email },
    create: { email, namaTampilan: 'Bu Guru Demo', hashSandi: await hashSandi(sandi), peran: 'guru', sekolahId: sekolah.id },
    update: { hashSandi: await hashSandi(sandi), sekolahId: sekolah.id },
  });

  const kelasDemo = [
    { nama: 'VII-B', jenjang: 'smp' as const, kodeKelas: 'PH7B2K', jumlahSesi: 14 },
    { nama: 'IV-A', jenjang: 'sd' as const, kodeKelas: 'PH4A9M', jumlahSesi: 6 },
  ];
  const hariIni = tanggalJakarta();
  const bulan = awalBulan(hariIni);
  const acak = acakBerbiji(2027);

  for (const kd of kelasDemo) {
    const kelas = await db.kelas.upsert({
      where: { kodeKelas: kd.kodeKelas },
      create: { nama: kd.nama, jenjang: kd.jenjang, kodeKelas: kd.kodeKelas, tahunAjaran: '2026/2027', sekolahId: sekolah.id, waliId: guru.id },
      update: { waliId: guru.id, kodeAktif: true },
    });
    // Ulangi data demo dari awal agar angkanya selalu sama.
    await db.sesiSelesai.deleteMany({ where: { kelasId: kelas.id } });
    await db.statistikKartuKelas.deleteMany({ where: { kelasId: kelas.id } });
    await db.misi.deleteMany({ where: { kelasId: kelas.id } });

    const level = p.level.filter((l) => l.jenjang === kd.jenjang);
    const hariBulanIni = Math.max(1, Math.round((hariIni.getTime() - bulan.getTime()) / 86_400_000) + 1);
    const stat = new Map<string, { tampil: number; salah: number }>();
    for (let i = 0; i < kd.jumlahSesi; i++) {
      const lv = level[Math.floor(acak() * level.length)]!;
      await db.sesiSelesai.create({
        data: {
          kelasId: kelas.id, game: lv.game, jenjang: lv.jenjang, levelId: lv.id,
          sumber: i % 5 === 0 ? 'proyektor' : 'perangkat',
          tanggal: tambahHari(bulan, Math.floor(acak() * hariBulanIni)),
          eventId: crypto.randomUUID(), contoh: true,
        },
      });
      for (const t of lv.tahap) {
        if (t.interaksi !== 'pilih_satu') continue;
        const siap = susunTahap(p, t, lv.jenjang, acak) as PilihSatuSiap;
        for (const b of siap.butir) {
          const kartu = p.kartu.find((k) => k.id === b.kartuId)!;
          const s = stat.get(b.kartuId) ?? { tampil: 0, salah: 0 };
          s.tampil++;
          if (acak() < 0.1 + kartu.kesulitan * 0.15) s.salah++;
          stat.set(b.kartuId, s);
        }
      }
    }
    if (stat.size) {
      await db.statistikKartuKelas.createMany({
        data: [...stat].map(([kartuId, s]) => ({ kelasId: kelas.id, kartuId, bulan, tampil: s.tampil, salahPertama: s.salah })),
      });
    }

    await db.misi.create({
      data: { kelasId: kelas.id, judul: 'Pekan Kantin Bersih', game: null, targetSesi: 30, mulai: bulan, selesai: tambahHari(awalBulan(tambahHari(bulan, 32)), -1) },
    });

    console.log(`Kelas demo ${kd.nama} (${kd.jenjang.toUpperCase()}), kode ${kd.kodeKelas}, ${kd.jumlahSesi} sesi contoh.`);
  }
  console.log(`Akun guru demo: ${email} (kata sandi ada di .env sebagai SEED_GURU_SANDI).`);
}

try {
  await seedKonten();
  await seedDemo();
} finally {
  await db.$disconnect();
}
