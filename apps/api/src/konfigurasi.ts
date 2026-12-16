import { z } from 'zod';

const zEnv = z.object({
  DATABASE_URL: z.string().min(10, 'DATABASE_URL belum diisi. Salin .env.example menjadi .env'),
  PORT: z.coerce.number().int().default(3001),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
});

const hasil = zEnv.safeParse(process.env);
if (!hasil.success) {
  console.error('Konfigurasi .env tidak valid:');
  for (const i of hasil.error.issues) console.error(`  ${i.path.join('.')}: ${i.message}`);
  process.exit(1);
}

export const konfigurasi = {
  ...hasil.data,
  produksi: hasil.data.NODE_ENV === 'production',
  namaCookie: 'pilahero_sesi',
  lamaSesiJam: 8,
  /** Batas sesi per kelas per hari, mencegah Energi Kelas dicurangi dengan skrip. */
  batasSesiKelasPerHari: 400,
};
