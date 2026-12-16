import { bicara, suaraTersedia } from './suara';

export function TombolDengar({ teks }: { teks: string }) {
  if (!suaraTersedia) return null;
  return (
    <button type="button" className="tombol sekunder kecil" onClick={() => bicara(teks)} aria-label={`Dengarkan: ${teks}`}>
      Dengar
    </button>
  );
}
