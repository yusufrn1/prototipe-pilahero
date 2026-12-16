/** Tanggal kalender di zona Asia/Jakarta, disimpan sebagai tengah malam UTC agar cocok dengan kolom DATE. */
export function tanggalJakarta(d = new Date()): Date {
  const teks = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jakarta', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
  return new Date(`${teks}T00:00:00Z`);
}

export function awalBulan(d: Date): Date {
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), 1));
}

export function tambahHari(d: Date, hari: number): Date {
  return new Date(d.getTime() + hari * 86_400_000);
}

export function keTeksTanggal(d: Date): string {
  return d.toISOString().slice(0, 10);
}
