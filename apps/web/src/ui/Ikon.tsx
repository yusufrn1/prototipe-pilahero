import { useEffect, useRef, type ReactNode } from 'react';

/** Ikon dekoratif dari sprite. Teks alternatif diberikan oleh elemen di sekitarnya. */
export function Ikon({ nama, className }: { nama: string; className?: string }) {
  return (
    <svg className={className} aria-hidden="true" focusable="false">
      <use href={`#${nama}`} />
    </svg>
  );
}

/** Bentuk penanda tong. Tong dibedakan dengan bentuk dan label, bukan warna saja (WCAG 1.4.1). */
export function Bentuk({ bentuk, warna }: { bentuk: string; warna: string }) {
  return (
    <svg aria-hidden="true" focusable="false" style={{ color: warna }}>
      <use href={`#s-${bentuk}`} />
    </svg>
  );
}

export const AVATAR = [
  { nama: 'Lingkaran biru', bentuk: 'lingkaran', warna: '#1d6fd1' },
  { nama: 'Kotak cokelat', bentuk: 'kotak', warna: '#9a5a14' },
  { nama: 'Segitiga abu', bentuk: 'segitiga', warna: '#545d69' },
  { nama: 'Segienam ungu', bentuk: 'segienam', warna: '#7b35a6' },
  { nama: 'Wajik hijau', bentuk: 'wajik', warna: '#2f7a37' },
  { nama: 'Bintang merah', bentuk: 'bintang', warna: '#b8361a' },
];

export function Avatar({ nomor }: { nomor: number }) {
  const a = AVATAR[nomor % AVATAR.length]!;
  return (
    <svg className="avatar" aria-hidden="true" focusable="false" style={{ color: a.warna }}>
      <use href={`#s-${a.bentuk}`} />
    </svg>
  );
}

export function Bintang({ jumlah, maks = 3 }: { jumlah: number; maks?: number }) {
  return (
    <span className="bintang" role="img" aria-label={`${jumlah} dari ${maks} bintang`}>
      {'★'.repeat(jumlah)}
      {'☆'.repeat(Math.max(0, maks - jumlah))}
    </span>
  );
}

/** Judul halaman yang menerima fokus saat layar berganti, supaya pembaca layar tahu konteks baru. */
export function JudulHalaman({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <h1 ref={ref} tabIndex={-1}>
      {children}
    </h1>
  );
}

export const rupiah = (n: number) => 'Rp' + n.toLocaleString('id-ID');

/** "2026-12" → "Desember 2026". */
export const teksBulan = (periode: string) => {
  const [t, b] = periode.split('-').map(Number);
  return t && b ? new Date(t, b - 1, 1).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' }) : periode;
};
