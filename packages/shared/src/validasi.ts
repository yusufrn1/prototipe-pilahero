/**
 * Validasi konten: bentuk tiap berkas (Zod) dan pemeriksaan silang antarberkas.
 * Dipakai oleh `npm run cek-konten`, seed basis data, dan paket bawaan PWA.
 */
import { z } from 'zod';
import {
  zIdeKreasi,
  zKartu,
  zKategori,
  zLevel,
  zPilihanBekal,
  zUrutanLangkah,
  type PaketKonten,
} from './skema';
import { acakBerbiji, kartuCalon, susunTahap } from './susun';
import { IKON_TERSEDIA } from './ikon';

export interface KontenMentah {
  meta: unknown;
  kategori: unknown;
  kartu: unknown;
  ideKreasi: unknown;
  pilihanBekal: unknown;
  urutanLangkah: unknown;
  level: unknown;
}

export class GalatKonten extends Error {
  constructor(public masalah: string[]) {
    super(`Konten tidak valid (${masalah.length} masalah):\n- ${masalah.join('\n- ')}`);
  }
}

const zMeta = z.object({ versi: z.number().int().min(1) });

function urai<T>(nama: string, skema: z.ZodType<T>, data: unknown, masalah: string[]): T {
  const hasil = skema.safeParse(data);
  if (hasil.success) return hasil.data;
  for (const isu of hasil.error.issues) {
    let lokasi = isu.path.join('.');
    // Tampilkan id baris agar mudah dicari penulis konten.
    if (Array.isArray(data) && typeof isu.path[0] === 'number') {
      const baris = data[isu.path[0]] as { id?: string; kode?: string } | undefined;
      const id = baris?.id ?? baris?.kode;
      if (id) lokasi = `[${id}]` + (isu.path.length > 1 ? '.' + isu.path.slice(1).join('.') : '');
    }
    masalah.push(`${nama} ${lokasi}: ${isu.message}`);
  }
  return [] as unknown as T;
}

function cekUnik(nama: string, daftar: { id?: string; kode?: string }[], masalah: string[]) {
  const lihat = new Set<string>();
  for (const x of daftar) {
    const id = x.id ?? x.kode ?? '';
    if (lihat.has(id)) masalah.push(`${nama}: id "${id}" dipakai lebih dari sekali`);
    lihat.add(id);
  }
}

export function validasiKonten(mentah: KontenMentah): PaketKonten {
  const masalah: string[] = [];
  const meta = urai('meta.json', zMeta, mentah.meta, masalah);
  const kategori = urai('kategori.json', z.array(zKategori), mentah.kategori, masalah);
  const kartu = urai('kartu.json', z.array(zKartu), mentah.kartu, masalah);
  const ideKreasi = urai('ide-kreasi.json', z.array(zIdeKreasi), mentah.ideKreasi, masalah);
  const pilihanBekal = urai('pilihan-bekal.json', z.array(zPilihanBekal), mentah.pilihanBekal, masalah);
  const urutanLangkah = urai('urutan-langkah.json', z.array(zUrutanLangkah), mentah.urutanLangkah, masalah);
  const level = urai('level.json', z.array(zLevel), mentah.level, masalah);
  if (masalah.length) throw new GalatKonten(masalah);

  cekUnik('kategori.json', kategori, masalah);
  cekUnik('kartu.json', kartu, masalah);
  cekUnik('ide-kreasi.json', ideKreasi, masalah);
  cekUnik('pilihan-bekal.json', pilihanBekal, masalah);
  cekUnik('urutan-langkah.json', urutanLangkah, masalah);
  cekUnik('level.json', level, masalah);

  const kodeKategori = new Set(kategori.map((k) => k.kode));
  const idKartu = new Set(kartu.map((k) => k.id));
  const idUrutan = new Set(urutanLangkah.map((u) => u.id));

  const ikon = new Set<string>(IKON_TERSEDIA);
  const cekIkon = (lokasi: string, nama: string | null) => {
    if (nama !== null && !ikon.has(nama)) masalah.push(`${lokasi}: ikon "${nama}" tidak ada di daftar IKON_TERSEDIA`);
  };
  for (const k of kartu) {
    cekIkon(`kartu.json [${k.id}].gambar`, k.gambar);
    cekIkon(`kartu.json [${k.id}].jadiProdukGambar`, k.jadiProdukGambar);
  }
  for (const i of ideKreasi) cekIkon(`ide-kreasi.json [${i.id}].gambarHasil`, i.gambarHasil);
  for (const b of pilihanBekal) cekIkon(`pilihan-bekal.json [${b.id}].gambar`, b.gambar);

  for (const k of kartu) {
    if (k.kategori !== null && !kodeKategori.has(k.kategori)) masalah.push(`kartu.json [${k.id}]: kategori "${k.kategori}" tidak ada di kategori.json`);
    if (!k.siapSetor && !k.langkahPersiapan && !k.catatanSetor) masalah.push(`kartu.json [${k.id}]: kartu belum siap setor wajib punya langkahPersiapan atau catatanSetor`);
    if (k.jenjang.includes('smp') && !k.alasanSmp) masalah.push(`kartu.json [${k.id}]: kartu untuk SMP sebaiknya punya alasanSmp`);
    if (k.b3 && k.pakaiUlang !== 'tidak') masalah.push(`kartu.json [${k.id}]: barang B3 harus pakaiUlang "tidak"`);
    if ((k.jadiProduk === null) !== (k.jadiProdukGambar === null)) masalah.push(`kartu.json [${k.id}]: jadiProduk dan jadiProdukGambar harus diisi bersamaan`);
  }
  for (const i of ideKreasi) if (!idKartu.has(i.kartu)) masalah.push(`ide-kreasi.json [${i.id}]: kartu "${i.kartu}" tidak ada`);
  for (const p of pilihanBekal) if (p.kartu && !idKartu.has(p.kartu)) masalah.push(`pilihan-bekal.json [${p.id}]: kartu "${p.kartu}" tidak ada`);

  // Setiap situasi Bekal Bijak harus punya satu pilihan tanpa biaya dan tanpa sampah, atau minimal satu pilihan gratis.
  const perSituasi = new Map<string, typeof pilihanBekal>();
  for (const p of pilihanBekal) perSituasi.set(p.situasi, [...(perSituasi.get(p.situasi) ?? []), p]);
  for (const [s, daftar] of perSituasi) {
    if (daftar.length < 2) masalah.push(`pilihan-bekal.json: situasi "${s}" butuh minimal 2 pilihan`);
    if (!daftar.some((p) => p.poinSampah === 0 || p.biayaContoh === 0)) masalah.push(`pilihan-bekal.json: situasi "${s}" butuh pilihan tanpa sampah atau gratis (pagar desain: jangan menyalahkan keluarga)`);
  }

  const paket: PaketKonten = { versi: meta.versi, kategori, kartu, ideKreasi, pilihanBekal, urutanLangkah, level };

  // Pastikan setiap tahap level benar-benar bisa disusun dari konten yang ada.
  for (const lv of level) {
    lv.tahap.forEach((t, i) => {
      const lokasi = `level.json [${lv.id}].tahap.${i}`;
      if (t.interaksi === 'urutkan' && t.sumber === 'urutan' && (!t.urutanId || !idUrutan.has(t.urutanId))) {
        masalah.push(`${lokasi}: urutanId "${t.urutanId}" tidak ada`);
        return;
      }
      if (t.interaksi === 'pilih_satu' && t.kategori) {
        for (const kode of t.kategori) if (!kodeKategori.has(kode)) masalah.push(`${lokasi}: kategori "${kode}" tidak ada`);
      }
      try {
        const siap = susunTahap(paket, t, lv.jenjang, acakBerbiji(1));
        if (t.interaksi === 'pilih_satu') {
          const tersedia = kartuCalon(paket, t, lv.jenjang).length;
          if (tersedia < Math.min(t.jumlah, 4)) masalah.push(`${lokasi}: hanya ${tersedia} kartu yang cocok, minimal 4`);
          if (t.mode === 'meja_bank' && siap.interaksi === 'pilih_satu' && !siap.butir.some((b) => b.jawaban === 'siapkan')) {
            masalah.push(`${lokasi}: meja bank sampah butuh minimal satu kartu yang belum siap setor`);
          }
        }
        if (siap.interaksi === 'meteran' && siap.ronde.length < 2) masalah.push(`${lokasi}: Bekal Bijak butuh minimal 2 situasi untuk jenjang ${lv.jenjang}`);
        if (siap.interaksi === 'cocokkan' && siap.pasangan.length < (t.interaksi === 'cocokkan' ? t.jumlah : 0)) masalah.push(`${lokasi}: hanya ${siap.pasangan.length} pasangan tersedia`);
      } catch (e) {
        masalah.push(`${lokasi}: ${(e as Error).message}`);
      }
    });
  }

  if (masalah.length) throw new GalatKonten(masalah);
  return paket;
}
