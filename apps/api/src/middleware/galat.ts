import type { ErrorRequestHandler, RequestHandler } from 'express';
import { ZodError } from 'zod';

export class GalatApi extends Error {
  constructor(public status: number, pesan: string) {
    super(pesan);
  }
}

export const tidakDitemukan: RequestHandler = (_req, res) => {
  res.status(404).json({ galat: 'Alamat tidak ditemukan' });
};

export const penanganGalat: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof GalatApi) {
    res.status(err.status).json({ galat: err.message });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({ galat: 'Data tidak valid', rincian: err.issues.map((i) => `${i.path.join('.')}: ${i.message}`) });
    return;
  }
  if (err?.type === 'entity.parse.failed') {
    res.status(400).json({ galat: 'JSON tidak valid' });
    return;
  }
  console.error(err);
  // Jangan bocorkan detail galat internal ke klien.
  res.status(500).json({ galat: 'Terjadi kesalahan di server' });
};
