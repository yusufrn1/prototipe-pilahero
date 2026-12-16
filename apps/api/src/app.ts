import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rutePublik } from './rute/publik';
import { ruteAuth } from './rute/auth';
import { ruteGuru } from './rute/guru';
import { penanganGalat, tidakDitemukan } from './middleware/galat';

export function buatAplikasi() {
  const app = express();
  app.disable('x-powered-by');
  // Di belakang proxy (Vite saat dev, Nginx saat produksi) agar batas laju memakai IP asli.
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(cookieParser());
  // Hanya menerima JSON kecil. Formulir HTML lintas situs tidak bisa mengirim JSON tanpa izin CORS,
  // jadi bersama cookie SameSite=Strict ini menjadi perlindungan CSRF.
  app.use(express.json({ limit: '20kb' }));

  app.get('/api/v1/sehat', (_req, res) => {
    res.json({ ok: true });
  });
  app.use('/api/v1', rutePublik);
  app.use('/api/v1/auth', ruteAuth);
  app.use('/api/v1/guru', ruteGuru);

  app.use(tidakDitemukan);
  app.use(penanganGalat);
  return app;
}
