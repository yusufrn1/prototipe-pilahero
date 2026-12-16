import { konfigurasi } from './konfigurasi';
import { buatAplikasi } from './app';
import { db } from './db';

const server = buatAplikasi().listen(konfigurasi.PORT, () => {
  console.log(`API Pilahero berjalan di http://localhost:${konfigurasi.PORT}/api/v1`);
});

async function berhenti() {
  server.close();
  await db.$disconnect();
  process.exit(0);
}
process.on('SIGINT', berhenti);
process.on('SIGTERM', berhenti);
