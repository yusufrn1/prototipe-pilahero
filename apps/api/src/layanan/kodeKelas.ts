import { randomInt } from 'node:crypto';
import { HURUF_KODE } from '@pilahero/shared';
import { db } from '../db';

/** Kode kelas acak 6 karakter. 31^6 ≈ 887 juta kemungkinan, sulit ditebak bila dikombinasikan dengan batas laju. */
export function buatKode(): string {
  let kode = '';
  for (let i = 0; i < 6; i++) kode += HURUF_KODE[randomInt(HURUF_KODE.length)];
  return kode;
}

export async function kodeUnik(): Promise<string> {
  for (let i = 0; i < 10; i++) {
    const kode = buatKode();
    if (!(await db.kelas.findUnique({ where: { kodeKelas: kode }, select: { id: true } }))) return kode;
  }
  throw new Error('Gagal membuat kode kelas unik');
}
