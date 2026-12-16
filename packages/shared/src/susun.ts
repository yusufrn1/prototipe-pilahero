/**
 * Mengubah tahap level (aturan) menjadi soal konkret dari paket konten.
 * Fungsi murni: hasilnya hanya bergantung pada paket, tahap, jenjang, dan fungsi acak,
 * sehingga mudah diuji dan sama persis di web maupun di pemeriksa konten.
 */
import type { Jenjang, Kartu, Kategori, PaketKonten, PilihanBekal, Tahap } from './skema';

export type Acak = () => number;

export interface Tong {
  kode: string;
  nama: string;
  keterangan: string;
  bentuk: Kategori['bentuk'];
  warna: string;
}

export interface Butir {
  kartuId: string;
  nama: string;
  gambar: string;
  altText: string;
  jawaban: string;
  alasan: string;
  statusData: Kartu['statusData'];
}

export interface PilihSatuSiap {
  interaksi: 'pilih_satu';
  mode: 'sd2' | 'kategori' | 'pakai_ulang' | 'meja_bank';
  pertanyaan: string;
  tong: Tong[];
  butir: Butir[];
}

export interface RondeMeteran {
  situasi: string;
  judul: string;
  pilihan: PilihanBekal[];
}

export interface MeteranSiap {
  interaksi: 'meteran';
  pertanyaan: string;
  kantong: number;
  kas: number | null;
  ronde: RondeMeteran[];
}

export interface Pasangan {
  id: string;
  kartuId: string | null;
  kiri: { nama: string; gambar: string };
  kanan: { nama: string; gambar: string };
}

export interface CocokkanSiap {
  interaksi: 'cocokkan';
  pertanyaan: string;
  pasangan: Pasangan[];
}

export interface UrutkanSiap {
  interaksi: 'urutkan';
  pertanyaan: string;
  langkah: string[];
  tip: string;
}

export type TahapSiap = PilihSatuSiap | MeteranSiap | CocokkanSiap | UrutkanSiap;

export const TONG_SD: Record<'ditabung' | 'tidak', Tong> = {
  ditabung: { kode: 'ditabung', nama: 'Bisa ditabung', keterangan: 'ke bank sampah', bentuk: 'lingkaran', warna: '#0f7c8c' },
  tidak: { kode: 'tidak', nama: 'Tidak bisa ditabung', keterangan: 'kompos atau residu', bentuk: 'wajik', warna: '#2f7a37' },
};
export const TONG_PAKAI: Tong[] = [
  { kode: 'aman', nama: 'Aman dipakai ulang', keterangan: 'setelah dicuci', bentuk: 'lingkaran', warna: '#0f7c8c' },
  { kode: 'jangan', nama: 'Jangan dipakai ulang', keterangan: 'serahkan sesuai jenisnya', bentuk: 'wajik', warna: '#c2381a' },
];
export const TONG_MEJA: Tong[] = [
  { kode: 'terima', nama: 'Terima setoran', keterangan: 'sudah bersih dan siap setor', bentuk: 'lingkaran', warna: '#2f7a37' },
  { kode: 'siapkan', nama: 'Siapkan dulu', keterangan: 'kembalikan ke kelas', bentuk: 'wajik', warna: '#c2381a' },
];

export function acakUrutan<T>(daftar: readonly T[], acak: Acak): T[] {
  const b = daftar.slice();
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(acak() * (i + 1));
    [b[i], b[j]] = [b[j]!, b[i]!];
  }
  return b;
}

/** Fungsi acak berbiji (mulberry32) untuk uji dan pemeriksa konten. */
export function acakBerbiji(biji: number): Acak {
  let a = biji >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const untukJenjang = (jenjang: Jenjang) => (x: { jenjang: readonly Jenjang[] }) => x.jenjang.includes(jenjang);

export function alasanKartu(k: Kartu, jenjang: Jenjang): string {
  return jenjang === 'sd' ? k.alasanSd : k.alasanSmp ?? k.alasanSd;
}

/** Kartu yang memenuhi syarat sebuah tahap pilih_satu, sebelum diacak dan dipotong. */
export function kartuCalon(paket: PaketKonten, tahap: Extract<Tahap, { interaksi: 'pilih_satu' }>, jenjang: Jenjang): Kartu[] {
  const kat = new Map(paket.kategori.map((k) => [k.kode, k]));
  return paket.kartu.filter((k) => {
    if (!k.aktif || !k.jenjang.includes(jenjang)) return false;
    if (k.kesulitan < tahap.kesulitanMin || k.kesulitan > tahap.kesulitanMaks) return false;
    if (tahap.kategori && (!k.kategori || !tahap.kategori.includes(k.kategori))) return false;
    switch (tahap.mode) {
      case 'sd2':
      case 'kategori':
        return k.kategori !== null && kat.has(k.kategori);
      case 'pakai_ulang':
        return k.pakaiUlang !== null;
      case 'meja_bank':
        return k.kategori !== null && kat.get(k.kategori)?.bankSampah === true;
    }
  });
}

function susunPilihSatu(paket: PaketKonten, tahap: Extract<Tahap, { interaksi: 'pilih_satu' }>, jenjang: Jenjang, acak: Acak): PilihSatuSiap {
  const kat = new Map(paket.kategori.map((k) => [k.kode, k]));
  let calon = acakUrutan(kartuCalon(paket, tahap, jenjang), acak);

  // Meja bank sampah perlu campuran kartu siap dan belum siap agar ada keputusan nyata.
  if (tahap.mode === 'meja_bank') {
    const siap = calon.filter((k) => k.siapSetor);
    const belum = calon.filter((k) => !k.siapSetor);
    const separuh = Math.ceil(tahap.jumlah / 2);
    const ambilBelum = belum.slice(0, Math.min(belum.length, tahap.jumlah - Math.min(siap.length, separuh)));
    calon = acakUrutan([...siap.slice(0, tahap.jumlah - ambilBelum.length), ...ambilBelum], acak);
  }
  const dipilih = calon.slice(0, tahap.jumlah);

  let tong: Tong[];
  const jawab = (k: Kartu): { jawaban: string; alasan: string } => {
    switch (tahap.mode) {
      case 'sd2':
        return { jawaban: kat.get(k.kategori!)!.kelompokSd, alasan: alasanKartu(k, jenjang) };
      case 'kategori':
        return { jawaban: k.kategori!, alasan: alasanKartu(k, jenjang) };
      case 'pakai_ulang':
        return {
          jawaban: k.pakaiUlang === 'tidak' ? 'jangan' : 'aman',
          alasan: k.catatanPakaiUlang ?? alasanKartu(k, jenjang),
        };
      case 'meja_bank':
        return {
          jawaban: k.siapSetor ? 'terima' : 'siapkan',
          alasan: k.catatanSetor ?? k.langkahPersiapan ?? alasanKartu(k, jenjang),
        };
    }
  };
  switch (tahap.mode) {
    case 'sd2':
      tong = [TONG_SD.ditabung, TONG_SD.tidak];
      break;
    case 'kategori':
      tong = paket.kategori
        .slice()
        .sort((a, b) => a.urutan - b.urutan)
        .map((k) => ({ kode: k.kode, nama: k.nama, keterangan: k.keterangan, bentuk: k.bentuk, warna: k.warna }));
      break;
    case 'pakai_ulang':
      tong = TONG_PAKAI;
      break;
    case 'meja_bank':
      tong = TONG_MEJA;
      break;
  }

  return {
    interaksi: 'pilih_satu',
    mode: tahap.mode,
    pertanyaan: tahap.pertanyaan,
    tong,
    butir: dipilih.map((k) => ({
      kartuId: k.id,
      nama: k.nama,
      gambar: k.gambar,
      altText: k.altText,
      ...jawab(k),
      statusData: k.statusData,
    })),
  };
}

function susunMeteran(paket: PaketKonten, tahap: Extract<Tahap, { interaksi: 'meteran' }>, jenjang: Jenjang, acak: Acak): MeteranSiap {
  const ronde = new Map<string, RondeMeteran>();
  for (const p of paket.pilihanBekal.filter(untukJenjang(jenjang))) {
    const r = ronde.get(p.situasi) ?? { situasi: p.situasi, judul: p.judulSituasi, pilihan: [] };
    r.pilihan.push(p);
    ronde.set(p.situasi, r);
  }
  return {
    interaksi: 'meteran',
    pertanyaan: tahap.pertanyaan,
    kantong: tahap.kantong,
    kas: tahap.kas,
    ronde: [...ronde.values()].filter((r) => r.pilihan.length >= 2).map((r) => ({ ...r, pilihan: acakUrutan(r.pilihan, acak) })),
  };
}

function susunCocokkan(paket: PaketKonten, tahap: Extract<Tahap, { interaksi: 'cocokkan' }>, jenjang: Jenjang, acak: Acak): CocokkanSiap {
  const kartu = new Map(paket.kartu.map((k) => [k.id, k]));
  const pasangan: Pasangan[] = [];
  const kiriDipakai = new Set<string>();
  const kananDipakai = new Set<string>();
  const tambah = (p: Pasangan) => {
    // Hindari pasangan ganda yang membuat jawaban ambigu.
    if (kiriDipakai.has(p.kiri.nama) || kananDipakai.has(p.kanan.nama)) return;
    kiriDipakai.add(p.kiri.nama);
    kananDipakai.add(p.kanan.nama);
    pasangan.push(p);
  };
  if (tahap.sumber === 'ide_kreasi') {
    for (const ide of acakUrutan(paket.ideKreasi.filter(untukJenjang(jenjang)), acak)) {
      const k = kartu.get(ide.kartu);
      if (!k || !k.aktif) continue;
      tambah({ id: ide.id, kartuId: k.id, kiri: { nama: k.nama, gambar: k.gambar }, kanan: { nama: ide.hasil, gambar: ide.gambarHasil } });
    }
  } else {
    for (const k of acakUrutan(paket.kartu.filter((k) => k.aktif && k.jenjang.includes(jenjang) && k.jadiProduk && k.jadiProdukGambar), acak)) {
      tambah({ id: k.id, kartuId: k.id, kiri: { nama: k.nama, gambar: k.gambar }, kanan: { nama: k.jadiProduk!, gambar: k.jadiProdukGambar! } });
    }
  }
  return { interaksi: 'cocokkan', pertanyaan: tahap.pertanyaan, pasangan: pasangan.slice(0, tahap.jumlah) };
}

function susunUrutkan(paket: PaketKonten, tahap: Extract<Tahap, { interaksi: 'urutkan' }>, jenjang: Jenjang, acak: Acak): UrutkanSiap {
  if (tahap.sumber === 'urutan') {
    const u = paket.urutanLangkah.find((x) => x.id === tahap.urutanId);
    if (!u) throw new Error(`Urutan langkah "${tahap.urutanId}" tidak ditemukan`);
    return { interaksi: 'urutkan', pertanyaan: tahap.pertanyaan ?? u.pertanyaan, langkah: u.langkah, tip: u.tip };
  }
  const kartu = new Map(paket.kartu.map((k) => [k.id, k]));
  const ide = acakUrutan(paket.ideKreasi.filter((i) => i.jenjang.includes(jenjang) && i.langkah.length >= 3), acak)[0];
  if (!ide) throw new Error('Tidak ada ide kreasi dengan minimal 3 langkah untuk jenjang ini');
  const asal = kartu.get(ide.kartu)?.nama.toLowerCase() ?? 'barang bekas';
  return {
    interaksi: 'urutkan',
    pertanyaan: tahap.pertanyaan ?? `Urutkan cara membuat ${ide.hasil.toLowerCase()} dari ${asal}. Ketuk langkah pertama dulu.`,
    langkah: ide.langkah,
    tip: ide.catatanAman ?? (ide.butuhDewasa ? 'Langkah memotong atau melubangi selalu dengan bantuan orang dewasa.' : 'Cuci dan keringkan barang bekas sebelum dipakai.'),
  };
}

export function susunTahap(paket: PaketKonten, tahap: Tahap, jenjang: Jenjang, acak: Acak = Math.random): TahapSiap {
  switch (tahap.interaksi) {
    case 'pilih_satu':
      return susunPilihSatu(paket, tahap, jenjang, acak);
    case 'meteran':
      return susunMeteran(paket, tahap, jenjang, acak);
    case 'cocokkan':
      return susunCocokkan(paket, tahap, jenjang, acak);
    case 'urutkan':
      return susunUrutkan(paket, tahap, jenjang, acak);
  }
}
