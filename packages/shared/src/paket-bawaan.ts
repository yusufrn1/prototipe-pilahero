/**
 * Paket konten bawaan, dibaca langsung dari folder content/.
 * - PWA memakainya bila API belum pernah bisa dihubungi (mode offline pertama kali).
 * - Seed basis data memakainya untuk mengisi tabel konten.
 */
import meta from '../../../content/meta.json';
import kategori from '../../../content/kategori.json';
import kartu from '../../../content/kartu.json';
import ideKreasi from '../../../content/ide-kreasi.json';
import pilihanBekal from '../../../content/pilihan-bekal.json';
import urutanLangkah from '../../../content/urutan-langkah.json';
import level from '../../../content/level.json';
import { validasiKonten, type KontenMentah } from './validasi';

export const kontenMentah: KontenMentah = { meta, kategori, kartu, ideKreasi, pilihanBekal, urutanLangkah, level };

export const paketBawaan = validasiKonten(kontenMentah);
