/**
 * Autentikasi guru dengan cookie sesi httpOnly. Token asli hanya ada di cookie;
 * basis data menyimpan hash SHA-256-nya, jadi kebocoran tabel sesi tidak membuat orang bisa masuk.
 */
import type { NextFunction, Request, Response } from 'express';
import type { Staf } from '@prisma/client';
import { db } from '../db';
import { konfigurasi } from '../konfigurasi';
import { sha256, tokenAcak } from '../layanan/sandi';
import { GalatApi } from './galat';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      staf?: Staf;
    }
  }
}

export async function mulaiSesi(res: Response, stafId: string) {
  const token = tokenAcak();
  const kedaluwarsa = new Date(Date.now() + konfigurasi.lamaSesiJam * 3_600_000);
  await db.sesiLogin.create({ data: { id: sha256(token), stafId, kedaluwarsa } });
  res.cookie(konfigurasi.namaCookie, token, {
    httpOnly: true,
    sameSite: 'strict',
    secure: konfigurasi.produksi,
    expires: kedaluwarsa,
    path: '/api',
  });
}

export async function akhiriSesi(req: Request, res: Response) {
  const token = req.cookies?.[konfigurasi.namaCookie];
  if (token) await db.sesiLogin.deleteMany({ where: { id: sha256(token) } });
  res.clearCookie(konfigurasi.namaCookie, { path: '/api' });
}

export async function wajibGuru(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[konfigurasi.namaCookie];
  if (!token) throw new GalatApi(401, 'Silakan masuk dulu');
  const sesi = await db.sesiLogin.findUnique({ where: { id: sha256(token) }, include: { staf: true } });
  if (!sesi || sesi.kedaluwarsa < new Date()) throw new GalatApi(401, 'Sesi berakhir, silakan masuk lagi');
  req.staf = sesi.staf;
  next();
}

/** Guru hanya boleh mengakses kelas yang ia pegang; admin sekolah boleh semua kelas di sekolahnya. */
export async function ambilKelasMilik(req: Request, kelasId: string) {
  const staf = req.staf!;
  const kelas = await db.kelas.findUnique({ where: { id: kelasId }, include: { sekolah: true } });
  const boleh = kelas && (kelas.waliId === staf.id || (staf.peran === 'admin_sekolah' && kelas.sekolahId === staf.sekolahId));
  // Balas 404 (bukan 403) supaya keberadaan kelas lain tidak terungkap.
  if (!boleh) throw new GalatApi(404, 'Kelas tidak ditemukan');
  return kelas;
}

export async function catatJejak(stafId: string | null, aksi: string, objek?: string) {
  await db.jejakAudit.create({ data: { stafId, aksi, objek } });
}
