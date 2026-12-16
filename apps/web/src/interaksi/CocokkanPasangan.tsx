/**
 * Komponen "cocokkan pasangan": ketuk satu di kiri, lalu ketuk pasangannya di kanan.
 * Tanpa seret-lepas wajib, sehingga bisa dipakai dengan papan ketik dan oleh siswa dengan hambatan motorik.
 */
import { useMemo, useRef, useState } from 'react';
import { acakUrutan, type CocokkanSiap } from '@pilahero/shared';
import { Ikon } from '../ui/Ikon';
import { TombolDengar } from '../ui/TombolDengar';
import type { PropsInteraksi } from '../mesin/jenis';

export function CocokkanPasangan({ tahap, jenjang, besar, onSelesai }: PropsInteraksi<CocokkanSiap>) {
  const kiri = useMemo(() => acakUrutan(tahap.pasangan, Math.random), [tahap]);
  const kanan = useMemo(() => acakUrutan(tahap.pasangan, Math.random), [tahap]);
  const [aktif, setAktif] = useState<string | null>(null);
  const [selesai, setSelesai] = useState<Set<string>>(new Set());
  const [pesan, setPesan] = useState<{ jenis: 'baik' | 'peringatan' | 'info'; teks: string } | null>(null);
  const hitung = useRef({ percobaan: 0, salah: 0 });
  const salahPada = useRef(new Set<string>());
  const lanjutRef = useRef<HTMLButtonElement>(null);

  function ketukKanan(id: string) {
    if (!aktif) {
      setPesan({ jenis: 'info', teks: 'Ketuk barang di kolom kiri dulu.' });
      return;
    }
    hitung.current.percobaan++;
    if (id === aktif) {
      const p = tahap.pasangan.find((x) => x.id === id)!;
      const baru = new Set(selesai).add(id);
      setSelesai(baru);
      setPesan({ jenis: 'baik', teks: `Cocok! ${p.kiri.nama} bisa jadi ${p.kanan.nama.toLowerCase()}.` });
      if (baru.size === tahap.pasangan.length) setTimeout(() => lanjutRef.current?.focus(), 0);
    } else {
      hitung.current.salah++;
      salahPada.current.add(aktif);
      setPesan({ jenis: 'peringatan', teks: 'Belum cocok. Coba pasangan lain.' });
    }
    setAktif(null);
  }

  const semua = selesai.size === tahap.pasangan.length;

  return (
    <div className="rantai">
      <div className="kemajuan" aria-hidden="true">
        <i style={{ width: `${(selesai.size / tahap.pasangan.length) * 100}%` }} />
      </div>
      <div className="bilah">
        <p className="soal" style={{ flex: 1, margin: 0 }}>{tahap.pertanyaan}</p>
        {jenjang === 'sd' && !besar && <TombolDengar teks={tahap.pertanyaan} />}
      </div>
      <div className="kisi">
        <div className="rantai" role="group" aria-label="Barang bekas">
          {kiri.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pilihan${selesai.has(p.id) ? ' selesai' : ''}`}
              aria-pressed={aktif === p.id}
              disabled={selesai.has(p.id)}
              onClick={() => {
                setAktif(p.id);
                setPesan(null);
              }}
            >
              <Ikon nama={p.kiri.gambar} />
              <span>{p.kiri.nama}</span>
            </button>
          ))}
        </div>
        <div className="rantai" role="group" aria-label="Benda baru">
          {kanan.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`pilihan${selesai.has(p.id) ? ' selesai' : ''}`}
              style={{ ['--warna' as string]: 'var(--teal)' }}
              disabled={selesai.has(p.id)}
              onClick={() => ketukKanan(p.id)}
            >
              <Ikon nama={p.kanan.gambar} />
              <span>{p.kanan.nama}</span>
            </button>
          ))}
        </div>
      </div>
      <div role="status" aria-live="polite">
        {pesan && <div className={pesan.jenis}>{pesan.teks}</div>}
      </div>
      {semua && (
        <button
          ref={lanjutRef}
          type="button"
          className="tombol penuh"
          onClick={() =>
            onSelesai({
              percobaan: tahap.pasangan.length,
              salahPertama: salahPada.current.size,
              tampil: [],
              salah: [],
              dikuasai: tahap.pasangan.filter((p) => p.kartuId && !salahPada.current.has(p.id)).map((p) => p.kartuId!),
            })
          }
        >
          Lanjut
        </button>
      )}
    </div>
  );
}
