import { describe, expect, it } from 'vitest';
import { paketBawaan, kontenMentah } from '../src/paket-bawaan';
import {
  acakBerbiji,
  bintangKetepatan,
  bintangMeteran,
  susunTahap,
  validasiKonten,
  GalatKonten,
  zKirimSesi,
  type PilihSatuSiap,
} from '../src/index';

const lv = (id: string) => paketBawaan.level.find((l) => l.id === id)!;

describe('konten bawaan', () => {
  it('valid dan punya 30 sampai 40 kartu', () => {
    expect(paketBawaan.kartu.length).toBeGreaterThanOrEqual(30);
    expect(paketBawaan.kartu.length).toBeLessThanOrEqual(40);
  });

  it('setiap level bisa disusun dengan berbagai biji acak', () => {
    for (const l of paketBawaan.level) {
      for (let biji = 1; biji <= 20; biji++) {
        for (const t of l.tahap) expect(() => susunTahap(paketBawaan, t, l.jenjang, acakBerbiji(biji))).not.toThrow();
      }
    }
  });

  it('menolak kartu dengan kategori yang tidak ada', () => {
    const rusak = { ...kontenMentah, kartu: [...(kontenMentah.kartu as object[]), { ...(kontenMentah.kartu as object[])[0], id: 'kartu-uji', kategori: 'BS-XXX' }] };
    expect(() => validasiKonten(rusak)).toThrow(GalatKonten);
  });

  it('kartu baru otomatis ikut level tanpa mengubah kode', () => {
    const baru = { ...(kontenMentah.kartu as Record<string, unknown>[])[0], id: 'kardus-mi-uji', nama: 'Kardus mi uji', kesulitan: 1 };
    const paket = validasiKonten({ ...kontenMentah, kartu: [...(kontenMentah.kartu as object[]), baru] });
    const muncul = Array.from({ length: 50 }, (_, i) => susunTahap(paket, lv('pilah-sd-1').tahap[0]!, 'sd', acakBerbiji(i)) as PilihSatuSiap)
      .some((t) => t.butir.some((b) => b.kartuId === 'kardus-mi-uji'));
    expect(muncul).toBe(true);
  });
});

describe('susunTahap', () => {
  it('SD dua tong hanya memakai kartu SD dan jawaban ditabung/tidak', () => {
    const t = susunTahap(paketBawaan, lv('pilah-sd-1').tahap[0]!, 'sd', acakBerbiji(3)) as PilihSatuSiap;
    expect(t.tong.map((x) => x.kode)).toEqual(['ditabung', 'tidak']);
    expect(t.butir).toHaveLength(6);
    for (const b of t.butir) {
      expect(['ditabung', 'tidak']).toContain(b.jawaban);
      expect(paketBawaan.kartu.find((k) => k.id === b.kartuId)!.jenjang).toContain('sd');
    }
  });

  it('SMP kategori memakai lima tong dan tidak ada kartu ganda', () => {
    const t = susunTahap(paketBawaan, lv('pilah-smp-2').tahap[0]!, 'smp', acakBerbiji(9)) as PilihSatuSiap;
    expect(t.tong).toHaveLength(5);
    expect(new Set(t.butir.map((b) => b.kartuId)).size).toBe(t.butir.length);
    expect(t.butir.length).toBeLessThanOrEqual(10);
  });

  it('meja bank sampah selalu mencampur kartu siap dan belum siap', () => {
    for (let biji = 1; biji <= 30; biji++) {
      const t = susunTahap(paketBawaan, lv('daur-smp-1').tahap[0]!, 'smp', acakBerbiji(biji)) as PilihSatuSiap;
      const jawaban = new Set(t.butir.map((b) => b.jawaban));
      expect(jawaban).toEqual(new Set(['terima', 'siapkan']));
    }
  });

  it('barang B3 selalu dijawab jangan dipakai ulang', () => {
    const t = susunTahap(paketBawaan, { ...lv('pakai-smp-1').tahap[0]!, jumlah: 10 } as never, 'smp', acakBerbiji(5)) as PilihSatuSiap;
    for (const b of t.butir) {
      if (paketBawaan.kartu.find((k) => k.id === b.kartuId)!.b3) expect(b.jawaban).toBe('jangan');
    }
  });

  it('setiap ronde Bekal Bijak punya pilihan tanpa sampah', () => {
    const t = susunTahap(paketBawaan, lv('kurangi-smp-1').tahap[0]!, 'smp');
    if (t.interaksi !== 'meteran') throw new Error('salah interaksi');
    for (const r of t.ronde) expect(r.pilihan.some((p) => p.poinSampah === 0 || p.biayaContoh === 0)).toBe(true);
  });
});

describe('skor', () => {
  it('bintang ketepatan', () => {
    expect(bintangKetepatan(10, 0)).toBe(3);
    expect(bintangKetepatan(10, 1)).toBe(3);
    expect(bintangKetepatan(10, 3)).toBe(2);
    expect(bintangKetepatan(10, 4)).toBe(1);
    expect(bintangKetepatan(0, 0)).toBe(3);
  });
  it('bintang meteran', () => {
    expect(bintangMeteran(2, 8)).toBe(3);
    expect(bintangMeteran(5, 8)).toBe(2);
    expect(bintangMeteran(9, 8)).toBe(1);
    expect(bintangMeteran(2, 10, 400000, 300000)).toBe(1);
  });
});

describe('kiriman sesi', () => {
  it('menolak kode kelas dengan huruf ambigu dan menerima kiriman sah', () => {
    const dasar = { game: 'pilah', jenjang: 'sd', levelId: 'pilah-sd-1', eventId: '6f1c1f43-5f0e-4f55-8d43-0a2b7c1d9e11', tampil: ['kulit-pisang'], salah: [] };
    expect(zKirimSesi.safeParse({ ...dasar, kodeKelas: 'ph7b2k' }).success).toBe(true);
    expect(zKirimSesi.safeParse({ ...dasar, kodeKelas: 'PH0B1K' }).success).toBe(false);
  });
  it('tidak menerima field tambahan seperti nama', () => {
    const r = zKirimSesi.safeParse({ kodeKelas: 'PH7B2K', game: 'pilah', jenjang: 'sd', levelId: 'pilah-sd-1', eventId: '6f1c1f43-5f0e-4f55-8d43-0a2b7c1d9e11', tampil: [], salah: [], nama: 'Raka' });
    expect(r.success && 'nama' in r.data).toBe(false);
  });
});
