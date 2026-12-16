/**
 * Komponen "urutkan langkah": ketuk langkah berikutnya dari pilihan yang diacak.
 * Dipakai Bengkel Kreasi SD (cara membuat) dan Perjalanan Sampah (perjalanan botol, kertas).
 */
import { useMemo, useRef, useState } from 'react';
import { acakUrutan, type UrutkanSiap } from '@pilahero/shared';
import { TombolDengar } from '../ui/TombolDengar';
import type { PropsInteraksi } from '../mesin/jenis';

export function UrutkanLangkah({ tahap, jenjang, besar, onSelesai }: PropsInteraksi<UrutkanSiap>) {
  const acak = useMemo(() => acakUrutan(tahap.langkah.map((t, i) => ({ t, i })), Math.random), [tahap]);
  const [dapat, setDapat] = useState(0);
  const [pesan, setPesan] = useState<string | null>(null);
  const salahDi = useRef(new Set<number>());
  const wadah = useRef<HTMLDivElement>(null);
  const lanjutRef = useRef<HTMLButtonElement>(null);

  function ketuk(i: number) {
    if (i === dapat) {
      setDapat(dapat + 1);
      setPesan(null);
      setTimeout(() => {
        if (dapat + 1 === tahap.langkah.length) lanjutRef.current?.focus();
        else wadah.current?.querySelector<HTMLButtonElement>('button')?.focus();
      }, 0);
    } else {
      salahDi.current.add(dapat);
      setPesan('Belum. Pikirkan apa yang harus terjadi lebih dulu.');
    }
  }

  const tuntas = dapat === tahap.langkah.length;

  return (
    <div className="rantai">
      <div className="kemajuan" aria-hidden="true">
        <i style={{ width: `${(dapat / tahap.langkah.length) * 100}%` }} />
      </div>
      <div className="bilah">
        <p className="soal" style={{ flex: 1, margin: 0 }}>{tahap.pertanyaan}</p>
        {jenjang === 'sd' && !besar && <TombolDengar teks={tahap.pertanyaan} />}
      </div>
      {dapat > 0 && (
        <ol className="rantai" style={{ listStyle: 'none', padding: 0, margin: 0 }} aria-label="Langkah yang sudah urut">
          {tahap.langkah.slice(0, dapat).map((t, i) => (
            <li key={t} className="langkah-jadi">
              {i + 1}. {t}
            </li>
          ))}
        </ol>
      )}
      {!tuntas && (
        <div ref={wadah} className="rantai" role="group" aria-label={`Pilih langkah ke-${dapat + 1}`}>
          {acak
            .filter((x) => x.i >= dapat)
            .map((x) => (
              <button key={x.i} type="button" className="pilihan" onClick={() => ketuk(x.i)}>
                {x.t}
              </button>
            ))}
        </div>
      )}
      <div role="status" aria-live="polite">
        {pesan && <div className="peringatan">{pesan}</div>}
        {tuntas && <div className="info">{tahap.tip}</div>}
      </div>
      {tuntas && (
        <button
          ref={lanjutRef}
          type="button"
          className="tombol penuh"
          onClick={() =>
            onSelesai({ percobaan: tahap.langkah.length, salahPertama: salahDi.current.size, tampil: [], salah: [], dikuasai: [] })
          }
        >
          Lanjut
        </button>
      )}
    </div>
  );
}
