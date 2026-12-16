/**
 * Hash kata sandi dengan scrypt bawaan Node (tanpa pustaka native tambahan).
 * Format tersimpan: scrypt$N$r$p$garam$hash (base64url).
 */
import { randomBytes, scrypt as scryptCb, timingSafeEqual, createHash, type ScryptOptions } from 'node:crypto';

const N = 16384;
const R = 8;
const P = 1;
const PANJANG = 64;

function scrypt(sandi: string, garam: Buffer, opsi: ScryptOptions): Promise<Buffer> {
  return new Promise((ok, gagal) => scryptCb(sandi, garam, PANJANG, opsi, (e, k) => (e ? gagal(e) : ok(k))));
}

export async function hashSandi(sandi: string): Promise<string> {
  const garam = randomBytes(16);
  const kunci = await scrypt(sandi, garam, { N, r: R, p: P, maxmem: 64 * 1024 * 1024 });
  return ['scrypt', N, R, P, garam.toString('base64url'), kunci.toString('base64url')].join('$');
}

export async function cocokSandi(sandi: string, tersimpan: string): Promise<boolean> {
  const [alg, n, r, p, garam, hash] = tersimpan.split('$');
  if (alg !== 'scrypt' || !garam || !hash) return false;
  const kunci = await scrypt(sandi, Buffer.from(garam, 'base64url'), { N: Number(n), r: Number(r), p: Number(p), maxmem: 64 * 1024 * 1024 });
  const harap = Buffer.from(hash, 'base64url');
  return harap.length === kunci.length && timingSafeEqual(harap, kunci);
}

export function tokenAcak(): string {
  return randomBytes(32).toString('base64url');
}

export function sha256(teks: string): string {
  return createHash('sha256').update(teks).digest('hex');
}
