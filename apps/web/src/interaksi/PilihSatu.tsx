/**
 * Komponen "pilih satu": satu kartu tampil, pemain memilih satu tong.
 * Dipakai Arena Pilah (SD dan SMP), sortir aman/tidak di Bengkel Kreasi SMP,
 * dan Meja Bank Sampah di Perjalanan Sampah SMP.
 * - Tanpa timer, tanpa pengurangan poin.
 * - Selalu ada alasan, benar atau salah.
 * - Kartu yang salah muncul sekali lagi di akhir tahap.
 */
import { useMemo, useRef, useState } from 'react';
import type { Butir, PilihSatuSiap } from '@pilahero/shared';
import { Bentuk, Ikon } from '../ui/Ikon';
import { TombolDengar } from '../ui/TombolDengar';
import type { PropsInteraksi } from '../mesin/jenis';

interface Antre {
  butir: Butir;
  ulang: boolean;
}

export function PilihSatu({ tahap, jenjang, besar, onSelesai }: PropsInteraksi<PilihSatuSiap>) {
  const [antrean, setAntrean] = useState<Antre[]>(() => tahap.butir.map((butir) => ({ butir, ulang: false })));
  const [posisi, setPosisi] = useState(0);
  const [dipilih, setDipilih] = useState<string | null>(null);
  const [lihatKamus, setLihatKamus] = useState(false);
  const statistik = useRef({ percobaan: 0, salahPertama: 0, salah: [] as string[], dikuasai: [] as string[] });
  const lanjutRef = useRef<HTMLButtonElement>(null);
  const tongPertama = useRef<HTMLButtonElement>(null);

  const sekarang = antrean[posisi];
  const namaTong = useMemo(() => new Map(tahap.tong.map((t) => [t.kode, t.nama])), [tahap.tong]);
  if (!sekarang) return null;
  const { butir, ulang } = sekarang;
  const benar = dipilih === butir.jawaban;

  function pilih(kode: string) {
    if (dipilih) return;
    setDipilih(kode);
    const s = statistik.current;
    const tepat = kode === butir.jawaban;
    if (!ulang) {
      s.percobaan++;
      if (tepat) {
        s.dikuasai.push(butir.kartuId);
      } else {
        s.salahPertama++;
        s.salah.push(butir.kartuId);
        setAntrean((a) => [...a, { butir, ulang: true }]);
      }
    }
    // Pindahkan fokus ke tombol Lanjut setelah umpan balik dirender.
    setTimeout(() => lanjutRef.current?.focus(), 0);
  }

  function lanjut() {
    const s = statistik.current;
    if (posisi + 1 >= antrean.length) {
      onSelesai({
        percobaan: s.percobaan,
        salahPertama: s.salahPertama,
        tampil: tahap.butir.map((b) => b.kartuId),
        salah: s.salah,
        dikuasai: s.dikuasai,
      });
      return;
    }
    setPosisi(posisi + 1);
    setDipilih(null);
    setLihatKamus(false);
    setTimeout(() => tongPertama.current?.focus(), 0);
  }

  const ganjil = tahap.tong.length % 2 === 1;
  const umpan = dipilih
    ? `${benar ? 'Tepat!' : 'Hampir.'} ${benar ? '' : `Jawabannya ${namaTong.get(butir.jawaban)}. `}${butir.alasan}`
    : '';

  return (
    <div className="tata-pilih">
      <div className="rantai">
        <div className="kemajuan" aria-hidden="true">
          <i style={{ width: `${(posisi / antrean.length) * 100}%` }} />
        </div>
        <p className="redup" style={{ margin: 0 }}>
          Kartu {Math.min(posisi + 1, antrean.length)} dari {antrean.length}
        </p>
        <div className="bilah">
          <p className="soal" style={{ flex: 1, margin: 0 }}>{tahap.pertanyaan}</p>
          {jenjang === 'sd' && !besar && <TombolDengar teks={`${tahap.pertanyaan} ${butir.nama}`} />}
        </div>
        <div className="kartu-sampah">
          <Ikon nama={butir.gambar} />
          <b>{butir.nama}</b>
          <span className="sr-only">Gambar: {butir.altText}</span>
          {ulang && <div className="redup">Coba lagi</div>}
        </div>
      </div>

      <div className="rantai">
        <div role="status" aria-live="polite">
          {dipilih && (
            <div className={benar ? 'baik' : 'peringatan'}>
              <b>{benar ? 'Tepat!' : 'Hampir.'}</b> {!benar && <>Jawabannya <b>{namaTong.get(butir.jawaban)}</b>. </>}
              {butir.alasan}
            </div>
          )}
        </div>
        {lihatKamus && !dipilih && (
          <div className="info">
            <b>Kamus tong</b>
            <ul style={{ margin: '6px 0 0', paddingLeft: '1.2em' }}>
              {tahap.tong.map((t) => (
                <li key={t.kode}>
                  <b>{t.nama}</b>: {t.keterangan}
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="kisi" role="group" aria-label="Pilih tong">
          {tahap.tong.map((t, i) => (
            <button
              key={t.kode}
              ref={i === 0 ? tongPertama : undefined}
              type="button"
              className={`pilihan${ganjil && i === tahap.tong.length - 1 ? ' penuh-baris' : ''}`}
              style={{ ['--warna' as string]: t.warna }}
              aria-pressed={dipilih === t.kode}
              aria-disabled={dipilih !== null}
              onClick={() => pilih(t.kode)}
            >
              <Bentuk bentuk={t.bentuk} warna={t.warna} />
              <span>
                {t.nama}
                <small>{t.keterangan}</small>
              </span>
            </button>
          ))}
        </div>
        {dipilih ? (
          <>
            {jenjang === 'sd' && !besar && <TombolDengar teks={umpan} />}
            <button ref={lanjutRef} type="button" className="tombol penuh" onClick={lanjut}>
              Lanjut
            </button>
          </>
        ) : (
          <button type="button" className="tombol sekunder kecil" onClick={() => setLihatKamus((x) => !x)} aria-expanded={lihatKamus}>
            {lihatKamus ? 'Tutup kamus tong' : 'Buka kamus tong'}
          </button>
        )}
      </div>
    </div>
  );
}
