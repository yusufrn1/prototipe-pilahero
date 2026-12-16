/**
 * Mesin sesi: menjalankan tahap-tahap satu level (intro → main → alasan → ulang → hasil).
 * Dipakai oleh siswa di perangkatnya dan oleh guru di Mode Proyektor.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { bintangKetepatan, bintangMeteran, susunTahap, type Bintang as JumlahBintang, type Jenjang, type Level, type PaketKonten } from '@pilahero/shared';
import { PilihSatu } from '../interaksi/PilihSatu';
import { PilihDenganMeteran } from '../interaksi/PilihDenganMeteran';
import { CocokkanPasangan } from '../interaksi/CocokkanPasangan';
import { UrutkanLangkah } from '../interaksi/UrutkanLangkah';
import { metaGame } from '../fitur/games';
import { Bintang, JudulHalaman, rupiah } from '../ui/Ikon';
import { diam } from '../ui/suara';
import type { HasilTahap } from './jenis';

export interface RingkasanSesi {
  bintang: JumlahBintang;
  percobaan: number;
  salahPertama: number;
  tampil: string[];
  salah: string[];
  dikuasai: string[];
  meteran?: HasilTahap['meteran'];
}

interface Props {
  paket: PaketKonten;
  level: Level;
  jenjang: Jenjang;
  besar?: boolean;
  /** Menyimpan hasil; mengembalikan teks status Energi Kelas untuk ditampilkan (atau null). */
  simpan: (r: RingkasanSesi) => Promise<string | null>;
  onKeluar: () => void;
  labelKeluar?: string;
  onAjakan?: (game: string) => void;
}

function gabung(daftar: HasilTahap[]): RingkasanSesi {
  const r: RingkasanSesi = { bintang: 1, percobaan: 0, salahPertama: 0, tampil: [], salah: [], dikuasai: [] };
  for (const h of daftar) {
    r.percobaan += h.percobaan;
    r.salahPertama += h.salahPertama;
    r.tampil.push(...h.tampil);
    r.salah.push(...h.salah);
    r.dikuasai.push(...h.dikuasai);
    if (h.meteran) r.meteran = h.meteran;
  }
  r.bintang = r.meteran
    ? bintangMeteran(r.meteran.sampah, r.meteran.kantong, r.meteran.biaya, r.meteran.kas)
    : bintangKetepatan(r.percobaan, r.salahPertama);
  return r;
}

export function Sesi({ paket, level, jenjang, besar, simpan, onKeluar, labelKeluar = 'Markas', onAjakan }: Props) {
  const [putaran, setPutaran] = useState(0);
  // Paket dibekukan selama sesi, supaya pembaruan konten dari server tidak mengacak soal yang sedang dimainkan.
  const [paketTetap] = useState(paket);
  const tahap = useMemo(() => level.tahap.map((t) => susunTahap(paketTetap, t, jenjang)), [paketTetap, level, jenjang, putaran]);
  const [indeks, setIndeks] = useState(0);
  const hasil = useRef<HasilTahap[]>([]);
  const meta = metaGame(level.game)!;

  useEffect(() => () => diam(), []);

  function tahapSelesai(h: HasilTahap) {
    hasil.current.push(h);
    setIndeks((i) => i + 1);
  }

  function ulangi() {
    hasil.current = [];
    setIndeks(0);
    setPutaran((p) => p + 1);
  }

  const t = tahap[indeks];
  const kunci = `${putaran}-${indeks}`;

  return (
    <main className={`halaman${besar ? ' proyektor' : ''}${jenjang === 'smp' ? ' smp' : ''}`} id="isi">
      <div className="bilah">
        <button type="button" className="tombol sekunder kecil" onClick={onKeluar}>
          {labelKeluar}
        </button>
        <span className="redup" style={{ fontWeight: 800 }}>
          {meta.judul} · {meta.r}
        </span>
      </div>
      {t ? (
        <>
          <JudulHalaman key={kunci + '-j'}>{level.judul}</JudulHalaman>
          {level.tahap.length > 1 && (
            <p className="redup" style={{ margin: 0 }}>
              Bagian {indeks + 1} dari {level.tahap.length}
            </p>
          )}
          {t.interaksi === 'pilih_satu' && <PilihSatu key={kunci} tahap={t} jenjang={jenjang} besar={besar} onSelesai={tahapSelesai} />}
          {t.interaksi === 'meteran' && <PilihDenganMeteran key={kunci} tahap={t} jenjang={jenjang} besar={besar} onSelesai={tahapSelesai} />}
          {t.interaksi === 'cocokkan' && <CocokkanPasangan key={kunci} tahap={t} jenjang={jenjang} besar={besar} onSelesai={tahapSelesai} />}
          {t.interaksi === 'urutkan' && <UrutkanLangkah key={kunci} tahap={t} jenjang={jenjang} besar={besar} onSelesai={tahapSelesai} />}
        </>
      ) : (
        <HasilSesi
          key={putaran}
          ringkasan={gabung(hasil.current)}
          judul={`${level.judul} selesai`}
          penutup={meta.penutup}
          simpan={simpan}
          onUlang={ulangi}
          onKeluar={onKeluar}
          labelKeluar={labelKeluar}
          ajakan={meta.ajakan ? metaGame(meta.ajakan) : undefined}
          onAjakan={onAjakan}
        />
      )}
    </main>
  );
}

function HasilSesi(props: {
  ringkasan: RingkasanSesi;
  judul: string;
  penutup: string;
  simpan: Props['simpan'];
  onUlang: () => void;
  onKeluar: () => void;
  labelKeluar: string;
  ajakan?: ReturnType<typeof metaGame>;
  onAjakan?: (game: string) => void;
}) {
  const { ringkasan: r } = props;
  const [status, setStatus] = useState<string | null>(null);
  const sudah = useRef(false);

  useEffect(() => {
    if (sudah.current) return;
    sudah.current = true;
    props.simpan(r).then(setStatus);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="rantai">
      <div className="bintang-besar">
        <Bintang jumlah={r.bintang} />
      </div>
      <JudulHalaman>{props.judul}</JudulHalaman>
      {r.meteran ? (
        <>
          <p className="tengah">
            Kantong sampah terisi {r.meteran.sampah} dari {r.meteran.kantong}.
          </p>
          {r.meteran.kas !== null && (
            <p className="tengah">
              Uang kas terpakai {rupiah(r.meteran.biaya)} dari {rupiah(r.meteran.kas)}
              {r.meteran.biaya > r.meteran.kas ? ', melebihi anggaran' : ''}.
            </p>
          )}
          <p className="tengah">
            {r.meteran.sampah > r.meteran.kantong
              ? 'Kantong penuh. Coba lagi dengan lebih banyak pilihan bawa dari rumah.'
              : 'Kantong masih muat. Pilihanmu mengurangi sampah sebelum sempat dibuat.'}
          </p>
        </>
      ) : (
        <p className="tengah">
          {r.percobaan - r.salahPertama} dari {r.percobaan} jawaban tepat di percobaan pertama.
        </p>
      )}
      <div role="status" aria-live="polite">
        {status && <div className="info">{status}</div>}
      </div>
      <div className="baik">{props.penutup}</div>
      <div className="dorong-bawah">
        <button type="button" className="tombol" onClick={props.onUlang}>
          Main lagi
        </button>
        {props.ajakan && props.onAjakan && (
          <button type="button" className="tombol sekunder" onClick={() => props.onAjakan!(props.ajakan!.kode)}>
            Coba {props.ajakan.judul}
          </button>
        )}
        <button type="button" className="tombol sekunder" onClick={props.onKeluar}>
          Kembali ke {props.labelKeluar}
        </button>
      </div>
    </div>
  );
}
