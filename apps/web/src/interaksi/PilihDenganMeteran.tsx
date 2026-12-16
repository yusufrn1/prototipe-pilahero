/**
 * Komponen "pilih dengan meteran" untuk Bekal Bijak.
 * Setiap pilihan mengisi Kantong Sampah Hari Ini (dan untuk SMP juga memakai uang kas).
 * Pagar desain: selalu ada pilihan gratis atau tanpa sampah, dan nada umpan balik tidak menyalahkan.
 */
import { useRef, useState } from 'react';
import type { MeteranSiap, PilihanBekal } from '@pilahero/shared';
import { Ikon, rupiah } from '../ui/Ikon';
import { TombolDengar } from '../ui/TombolDengar';
import type { PropsInteraksi } from '../mesin/jenis';

export function PilihDenganMeteran({ tahap, jenjang, besar, onSelesai }: PropsInteraksi<MeteranSiap>) {
  const [ronde, setRonde] = useState(0);
  const [pilihan, setPilihan] = useState<PilihanBekal | null>(null);
  const [sampah, setSampah] = useState(0);
  const [biaya, setBiaya] = useState(0);
  const tidakTerbaik = useRef(0);
  const lanjutRef = useRef<HTMLButtonElement>(null);
  const opsiPertama = useRef<HTMLButtonElement>(null);

  const r = tahap.ronde[ronde];
  if (!r) return null;
  const terbaik = Math.min(...r.pilihan.map((p) => p.poinSampah));

  function pilih(p: PilihanBekal) {
    if (pilihan) return;
    setPilihan(p);
    setSampah((s) => s + p.poinSampah);
    setBiaya((b) => b + p.biayaContoh);
    if (p.poinSampah > terbaik) tidakTerbaik.current++;
    setTimeout(() => lanjutRef.current?.focus(), 0);
  }

  function lanjut() {
    if (ronde + 1 >= tahap.ronde.length) {
      onSelesai({
        percobaan: tahap.ronde.length,
        salahPertama: tidakTerbaik.current,
        tampil: [],
        salah: [],
        dikuasai: [],
        meteran: { sampah, kantong: tahap.kantong, biaya, kas: tahap.kas },
      });
      return;
    }
    setRonde(ronde + 1);
    setPilihan(null);
    setTimeout(() => opsiPertama.current?.focus(), 0);
  }

  const penuh = sampah > tahap.kantong;
  const lewatKas = tahap.kas !== null && biaya > tahap.kas;

  return (
    <div className="tata-pilih">
      <div className="rantai">
        <div className="kemajuan" aria-hidden="true">
          <i style={{ width: `${(ronde / tahap.ronde.length) * 100}%` }} />
        </div>
        {ronde === 0 && <p className="soal" style={{ margin: 0 }}>{tahap.pertanyaan}</p>}
        <div className="bilah">
          <h2 style={{ flex: 1, margin: 0 }}>
            {r.judul} <span className="redup">({ronde + 1} dari {tahap.ronde.length})</span>
          </h2>
          {jenjang === 'sd' && !besar && <TombolDengar teks={`${r.judul}. ${r.pilihan.map((p) => p.label).join(', atau ')}`} />}
        </div>
        <div className="kisi" role="group" aria-label={`Pilihan untuk ${r.judul}`}>
          {r.pilihan.map((p, i) => (
            <button
              key={p.id}
              ref={i === 0 ? opsiPertama : undefined}
              type="button"
              className={`pilihan kolom${r.pilihan.length % 2 === 1 && i === r.pilihan.length - 1 ? ' penuh-baris' : ''}`}
              aria-pressed={pilihan?.id === p.id}
              aria-disabled={pilihan !== null}
              onClick={() => pilih(p)}
            >
              <Ikon nama={p.gambar} className="besar" />
              <span>
                {p.label}
                {tahap.kas !== null && <small>{p.biayaContoh === 0 ? 'gratis' : rupiah(p.biayaContoh)}</small>}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="rantai">
        <div role="status" aria-live="polite">
          {pilihan && (
            <div className={pilihan.poinSampah === terbaik ? 'baik' : 'info'}>
              <b>{pilihan.poinSampah ? `+${pilihan.poinSampah} sampah.` : 'Tanpa sampah baru.'}</b> {pilihan.alasan}
            </div>
          )}
        </div>
        <div>
          <div className="baris-nilai">
            <span>Kantong sampah hari ini</span>
            <span>
              {sampah} dari {tahap.kantong}
              {penuh ? ', penuh' : ''}
            </span>
          </div>
          <div className="meter" aria-hidden="true">
            <i style={{ width: `${Math.min(100, (sampah / tahap.kantong) * 100)}%`, background: penuh ? 'var(--coral)' : 'var(--teal)' }} />
          </div>
        </div>
        {tahap.kas !== null && (
          <div>
            <div className="baris-nilai">
              <span>Uang kas terpakai</span>
              <span>
                {rupiah(biaya)} dari {rupiah(tahap.kas)}
                {lewatKas ? ', melebihi' : ''}
              </span>
            </div>
            <div className="meter" aria-hidden="true">
              <i style={{ width: `${Math.min(100, (biaya / tahap.kas) * 100)}%`, background: lewatKas ? 'var(--coral)' : '#9a5a14' }} />
            </div>
            <p className="redup" style={{ margin: '4px 0 0' }}>
              Harga <span className="label-contoh">contoh</span>
            </p>
          </div>
        )}
        {pilihan && (
          <button ref={lanjutRef} type="button" className="tombol penuh" onClick={lanjut}>
            Lanjut
          </button>
        )}
      </div>
    </div>
  );
}
