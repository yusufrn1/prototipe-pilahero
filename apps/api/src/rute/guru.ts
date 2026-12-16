/** Rute dasbor guru. Semua rute di sini wajib masuk (cookie sesi). */
import { Router } from 'express';
import { z } from 'zod';
import { zGame, zJenjang, zKirimSesiProyektor } from '@pilahero/shared';
import { db } from '../db';
import { ambilKelasMilik, catatJejak, wajibGuru } from '../middleware/auth';
import { GalatApi } from '../middleware/galat';
import { kodeUnik } from '../layanan/kodeKelas';
import { ringkasanKelas } from '../layanan/ringkasan';
import { catatSesi, energiBulanIni } from '../layanan/sesi';

export const ruteGuru = Router();
ruteGuru.use(wajibGuru);

ruteGuru.get('/kelas', async (req, res) => {
  const staf = req.staf!;
  const kelas = await db.kelas.findMany({
    where: staf.peran === 'admin_sekolah' ? { sekolahId: staf.sekolahId ?? '' } : { waliId: staf.id },
    include: { sekolah: { select: { nama: true } } },
    orderBy: [{ jenjang: 'asc' }, { nama: 'asc' }],
  });
  res.json(
    await Promise.all(
      kelas.map(async (k) => ({
        id: k.id,
        nama: k.nama,
        jenjang: k.jenjang,
        sekolah: k.sekolah.nama,
        kodeKelas: k.kodeKelas,
        sesiBulanIni: await energiBulanIni(k.id),
      })),
    ),
  );
});

const zKelasBaru = z.object({
  nama: z.string().trim().min(1).max(30),
  jenjang: zJenjang,
  tahunAjaran: z.string().trim().regex(/^\d{4}\/\d{4}$/, 'contoh: 2026/2027'),
});

ruteGuru.post('/kelas', async (req, res) => {
  const staf = req.staf!;
  if (!staf.sekolahId) throw new GalatApi(400, 'Akun ini belum terhubung ke sekolah');
  const data = zKelasBaru.parse(req.body);
  const kelas = await db.kelas.create({ data: { ...data, sekolahId: staf.sekolahId, waliId: staf.id, kodeKelas: await kodeUnik() } });
  await catatJejak(staf.id, 'buat_kelas', kelas.id);
  res.status(201).json({ id: kelas.id, kodeKelas: kelas.kodeKelas });
});

ruteGuru.get('/kelas/:id', async (req, res) => {
  const kelas = await ambilKelasMilik(req, req.params.id);
  res.json({
    kelas: { id: kelas.id, nama: kelas.nama, jenjang: kelas.jenjang, sekolah: kelas.sekolah.nama, kodeKelas: kelas.kodeKelas, tahunAjaran: kelas.tahunAjaran },
    ringkasan: await ringkasanKelas(kelas.id),
  });
});

/** Kode lama langsung tidak berlaku, misalnya bila kode tersebar ke luar kelas. */
ruteGuru.post('/kelas/:id/kode-baru', async (req, res) => {
  const kelas = await ambilKelasMilik(req, req.params.id);
  const baru = await db.kelas.update({ where: { id: kelas.id }, data: { kodeKelas: await kodeUnik() } });
  await catatJejak(req.staf!.id, 'ganti_kode', kelas.id);
  res.json({ kodeKelas: baru.kodeKelas });
});

const zMisi = z
  .object({
    judul: z.string().trim().min(3).max(80),
    game: zGame.nullable(),
    mulai: z.iso.date(),
    selesai: z.iso.date(),
    targetSesi: z.number().int().min(1).max(1000),
  })
  .refine((m) => m.selesai >= m.mulai, { message: 'Tanggal selesai harus setelah tanggal mulai', path: ['selesai'] });

ruteGuru.post('/kelas/:id/misi', async (req, res) => {
  const kelas = await ambilKelasMilik(req, req.params.id);
  const m = zMisi.parse(req.body);
  const misi = await db.misi.create({
    data: { kelasId: kelas.id, judul: m.judul, game: m.game, targetSesi: m.targetSesi, mulai: new Date(`${m.mulai}T00:00:00Z`), selesai: new Date(`${m.selesai}T00:00:00Z`) },
  });
  await catatJejak(req.staf!.id, 'buat_misi', misi.id);
  res.status(201).json({ id: misi.id });
});

/** Sesi dari Mode Proyektor: satu laptop di depan kelas, dihitung sebagai satu sesi kelas. */
ruteGuru.post('/proyektor/sesi', async (req, res) => {
  const data = zKirimSesiProyektor.parse(req.body);
  const kelas = await ambilKelasMilik(req, data.kelasId);
  const { duplikat } = await catatSesi({ ...data, kelasId: kelas.id, sumber: 'proyektor' });
  res.status(duplikat ? 200 : 201).json({ diterima: true, duplikat, energiBulanIni: await energiBulanIni(kelas.id) });
});
