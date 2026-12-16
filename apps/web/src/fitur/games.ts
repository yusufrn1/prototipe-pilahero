import type { Game } from '@pilahero/shared';
import { arenaPilah } from './arena-pilah/meta';
import { bekalBijak } from './bekal-bijak/meta';
import { bengkelKreasi } from './bengkel-kreasi/meta';
import { perjalananSampah } from './perjalanan-sampah/meta';

export interface MetaGame {
  kode: Game;
  judul: string;
  r: string;
  ringkas: string;
  warna: string;
  ikon: string;
  pelajaran: string;
  /** Pesan setelah sesi selesai. */
  penutup: string;
  /** Game yang diajak dimainkan setelahnya. */
  ajakan?: Game;
}

/** Urutan di Markas: Pilah sebagai dasar, lalu tangga 3R. */
export const GAMES: MetaGame[] = [arenaPilah, bekalBijak, bengkelKreasi, perjalananSampah];
export const metaGame = (kode: string) => GAMES.find((g) => g.kode === kode);
