import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import { z } from 'zod';
import { db } from '../db';
import { cocokSandi } from '../layanan/sandi';
import { akhiriSesi, catatJejak, mulaiSesi, wajibGuru } from '../middleware/auth';
import { GalatApi } from '../middleware/galat';

export const ruteAuth = Router();

const batasMasuk = rateLimit({ windowMs: 15 * 60_000, limit: 10, standardHeaders: 'draft-8', legacyHeaders: false, message: { galat: 'Terlalu banyak percobaan masuk. Coba lagi 15 menit lagi.' } });

const zMasuk = z.object({ email: z.string().trim().toLowerCase().email(), sandi: z.string().min(8).max(200) });

const profil = (s: { id: string; namaTampilan: string; email: string; peran: string }) => ({ id: s.id, nama: s.namaTampilan, email: s.email, peran: s.peran });

ruteAuth.post('/masuk', batasMasuk, async (req, res) => {
  const { email, sandi } = zMasuk.parse(req.body);
  const staf = await db.staf.findUnique({ where: { email } });
  // Pesan sama untuk email salah atau sandi salah, agar daftar email guru tidak bisa ditebak.
  if (!staf || !(await cocokSandi(sandi, staf.hashSandi))) {
    await catatJejak(null, 'masuk_gagal');
    throw new GalatApi(401, 'Email atau kata sandi salah');
  }
  await mulaiSesi(res, staf.id);
  await db.staf.update({ where: { id: staf.id }, data: { masukTerakhir: new Date() } });
  await catatJejak(staf.id, 'masuk');
  res.json(profil(staf));
});

ruteAuth.post('/keluar', async (req, res) => {
  await akhiriSesi(req, res);
  res.json({ keluar: true });
});

ruteAuth.get('/saya', wajibGuru, async (req, res) => {
  res.json(profil(req.staf!));
});
