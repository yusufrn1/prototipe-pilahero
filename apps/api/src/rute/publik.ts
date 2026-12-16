/**
 * Rute publik yang dipakai perangkat siswa. Tidak ada login siswa:
 * siswa hanya memegang kode kelas, dan server tidak tahu siapa yang bermain.
 */
import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { zKirimSesi, zKodeKelas } from '@pilahero/shared';
import { db } from '../db';
import { ambilPaket } from '../layanan/konten';
import { catatSesi, energiBulanIni } from '../layanan/sesi';
import { misiAktif } from '../layanan/ringkasan';
import { GalatApi } from '../middleware/galat';

export const rutePublik = Router();

// Batas laju per IP. Alamat IP hanya dipakai di memori untuk menghitung, tidak disimpan.
// Satu sekolah biasanya keluar lewat satu IP (NAT), jadi batas per IP dibuat longgar untuk satu kelas penuh.
// Perlindungan utama terhadap penggelembungan ada di batas sesi per kelas per hari.
const batasKelas = rateLimit({ windowMs: 60_000, limit: 150, standardHeaders: 'draft-8', legacyHeaders: false, message: { galat: 'Terlalu banyak percobaan. Tunggu sebentar.' } });
const batasSesi = rateLimit({ windowMs: 60_000, limit: 200, standardHeaders: 'draft-8', legacyHeaders: false, message: { galat: 'Terlalu banyak kiriman. Tunggu sebentar.' } });

rutePublik.get('/konten', async (req, res) => {
  const { hash, paket } = await ambilPaket();
  const etag = `"${hash}"`;
  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', 'public, max-age=300');
  if (req.headers['if-none-match'] === etag) {
    res.status(304).end();
    return;
  }
  res.json(paket);
});

rutePublik.get('/konten/versi', async (_req, res) => {
  const { hash, paket } = await ambilPaket();
  res.json({ versi: paket.versi, hash });
});

async function kelasDariKode(kodeMentah: string) {
  const kode = zKodeKelas.safeParse(kodeMentah);
  if (!kode.success) throw new GalatApi(400, 'Kode kelas terdiri atas 6 huruf atau angka');
  const kelas = await db.kelas.findUnique({ where: { kodeKelas: kode.data }, include: { sekolah: { select: { nama: true } } } });
  if (!kelas || !kelas.kodeAktif) throw new GalatApi(404, 'Kode kelas tidak ditemukan. Cek lagi ke gurumu.');
  return kelas;
}

rutePublik.get('/kelas/:kode', batasKelas, async (req, res) => {
  const kelas = await kelasDariKode(String(req.params.kode));
  res.json({
    kelas: { nama: kelas.nama, jenjang: kelas.jenjang, sekolah: kelas.sekolah.nama },
    energiBulanIni: await energiBulanIni(kelas.id),
    misi: await misiAktif(kelas.id),
  });
});

rutePublik.post('/sesi', batasSesi, async (req, res) => {
  const data = zKirimSesi.parse(req.body);
  const kelas = await kelasDariKode(data.kodeKelas);
  const { duplikat } = await catatSesi({ ...data, kelasId: kelas.id, sumber: 'perangkat' });
  res.status(duplikat ? 200 : 201).json({ diterima: true, duplikat, energiBulanIni: await energiBulanIni(kelas.id) });
});
