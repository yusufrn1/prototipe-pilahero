/**
 * Mencatat satu sesi selesai untuk sebuah kelas.
 * - Tidak menyimpan skor atau daftar salah per sesi. Daftar kartu salah langsung
 *   dijumlahkan ke statistik bulanan kelas lalu dibuang.
 * - event_id unik mencegah sesi yang dikirim ulang (antrean offline) dihitung dua kali.
 */
import { Prisma } from '@prisma/client';
import type { Game, Jenjang } from '@pilahero/shared';
import { db } from '../db';
import { GalatApi } from '../middleware/galat';
import { awalBulan, tanggalJakarta } from './waktu';
import { konfigurasi } from '../konfigurasi';

interface DataSesi {
  kelasId: string;
  game: Game;
  jenjang: Jenjang;
  levelId: string;
  eventId: string;
  tampil: string[];
  salah: string[];
  sumber: 'perangkat' | 'proyektor';
}

export async function catatSesi(d: DataSesi): Promise<{ duplikat: boolean }> {
  const level = await db.level.findUnique({ where: { id: d.levelId } });
  if (!level || level.game !== d.game || level.jenjang !== d.jenjang) throw new GalatApi(400, 'Level tidak dikenal');

  const tanggal = tanggalJakarta();
  const hariIni = await db.sesiSelesai.count({ where: { kelasId: d.kelasId, tanggal } });
  if (hariIni >= konfigurasi.batasSesiKelasPerHari) throw new GalatApi(429, 'Batas sesi kelas hari ini sudah tercapai');

  // Hanya kartu yang benar-benar ada; salah harus bagian dari tampil.
  const unik = [...new Set(d.tampil)];
  const ada = new Set((await db.kartu.findMany({ where: { id: { in: unik } }, select: { id: true } })).map((k) => k.id));
  const tampil = unik.filter((id) => ada.has(id));
  const salah = new Set(d.salah.filter((id) => ada.has(id) && tampil.includes(id)));
  const bulan = awalBulan(tanggal);

  try {
    await db.$transaction(async (tx) => {
      await tx.sesiSelesai.create({
        data: { kelasId: d.kelasId, game: d.game, jenjang: d.jenjang, levelId: d.levelId, eventId: d.eventId, sumber: d.sumber, tanggal },
      });
      for (const kartuId of tampil) {
        const s = salah.has(kartuId) ? 1 : 0;
        await tx.$executeRaw`
          INSERT INTO statistik_kartu_kelas (kelas_id, kartu_id, bulan, tampil, salah_pertama)
          VALUES (${d.kelasId}::uuid, ${kartuId}, ${bulan}::date, 1, ${s})
          ON CONFLICT (kelas_id, kartu_id, bulan)
          DO UPDATE SET tampil = statistik_kartu_kelas.tampil + 1,
                        salah_pertama = statistik_kartu_kelas.salah_pertama + ${s}`;
      }
    });
    return { duplikat: false };
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') return { duplikat: true };
    throw e;
  }
}

export async function energiBulanIni(kelasId: string): Promise<number> {
  const bulan = awalBulan(tanggalJakarta());
  return db.sesiSelesai.count({ where: { kelasId, tanggal: { gte: bulan } } });
}
