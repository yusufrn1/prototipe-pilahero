-- CreateEnum
CREATE TYPE "StatusData" AS ENUM ('contoh', 'perlu_cek', 'terverifikasi');

-- CreateEnum
CREATE TYPE "Jenjang" AS ENUM ('sd', 'smp');

-- CreateEnum
CREATE TYPE "PeranStaf" AS ENUM ('guru', 'admin_sekolah', 'admin_dlh');

-- CreateEnum
CREATE TYPE "SumberSesi" AS ENUM ('perangkat', 'proyektor');

-- CreateEnum
CREATE TYPE "SumberSetoran" AS ENUM ('netrash', 'manual', 'contoh');

-- CreateEnum
CREATE TYPE "JenisSekolah" AS ENUM ('umum', 'khusus');

-- CreateTable
CREATE TABLE "kategori" (
    "kode" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "keterangan" TEXT NOT NULL,
    "bentuk" TEXT NOT NULL,
    "warna" TEXT NOT NULL,
    "kelompok_sd" TEXT NOT NULL,
    "bank_sampah" BOOLEAN NOT NULL,
    "harga_contoh_per_kg" INTEGER,
    "urutan" INTEGER NOT NULL,
    "status_data" "StatusData" NOT NULL DEFAULT 'contoh',
    "sumber" TEXT,

    CONSTRAINT "kategori_pkey" PRIMARY KEY ("kode")
);

-- CreateTable
CREATE TABLE "kartu" (
    "id" TEXT NOT NULL,
    "nama" TEXT NOT NULL,
    "gambar" TEXT NOT NULL,
    "alt_text" TEXT NOT NULL,
    "kategori_kode" TEXT,
    "jenjang" "Jenjang"[],
    "kesulitan" SMALLINT NOT NULL,
    "alasan_sd" TEXT NOT NULL,
    "alasan_smp" TEXT,
    "langkah_persiapan" TEXT,
    "siap_setor" BOOLEAN NOT NULL DEFAULT true,
    "catatan_setor" TEXT,
    "pakai_ulang" TEXT,
    "catatan_pakai_ulang" TEXT,
    "b3" BOOLEAN NOT NULL DEFAULT false,
    "jadi_produk" TEXT,
    "jadi_produk_gambar" TEXT,
    "alternatif_kurangi" TEXT,
    "berat_contoh_kg" DECIMAL(6,2),
    "status_data" "StatusData" NOT NULL DEFAULT 'contoh',
    "sumber" TEXT,
    "aktif" BOOLEAN NOT NULL DEFAULT true,
    "diperbarui" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kartu_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ide_kreasi" (
    "id" TEXT NOT NULL,
    "kartu_id" TEXT NOT NULL,
    "hasil" TEXT NOT NULL,
    "gambar_hasil" TEXT NOT NULL,
    "langkah" TEXT[],
    "butuh_dewasa" BOOLEAN NOT NULL,
    "catatan_aman" TEXT,
    "jenjang" "Jenjang"[],
    "status_data" "StatusData" NOT NULL DEFAULT 'contoh',

    CONSTRAINT "ide_kreasi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "pilihan_bekal" (
    "id" TEXT NOT NULL,
    "situasi" TEXT NOT NULL,
    "judul_situasi" TEXT NOT NULL,
    "label" TEXT NOT NULL,
    "gambar" TEXT NOT NULL,
    "poin_sampah" SMALLINT NOT NULL,
    "biaya_contoh" INTEGER NOT NULL,
    "alasan" TEXT NOT NULL,
    "jenjang" "Jenjang"[],
    "kartu_id" TEXT,
    "status_data" "StatusData" NOT NULL DEFAULT 'contoh',
    "urutan" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "pilihan_bekal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "urutan_langkah" (
    "id" TEXT NOT NULL,
    "game" TEXT NOT NULL,
    "judul" TEXT NOT NULL,
    "pertanyaan" TEXT NOT NULL,
    "langkah" TEXT[],
    "tip" TEXT NOT NULL,
    "jenjang" "Jenjang"[],

    CONSTRAINT "urutan_langkah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "level" (
    "id" TEXT NOT NULL,
    "game" TEXT NOT NULL,
    "jenjang" "Jenjang" NOT NULL,
    "nomor" SMALLINT NOT NULL,
    "judul" TEXT NOT NULL,
    "tahap" JSONB NOT NULL,

    CONSTRAINT "level_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "paket_konten" (
    "versi" INTEGER NOT NULL,
    "hash" TEXT NOT NULL,
    "dibuat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "paket_konten_pkey" PRIMARY KEY ("versi")
);

-- CreateTable
CREATE TABLE "sekolah" (
    "id" UUID NOT NULL,
    "nama" TEXT NOT NULL,
    "jenis" "JenisSekolah" NOT NULL DEFAULT 'umum',
    "kota" TEXT NOT NULL,
    "aktif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "sekolah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "staf" (
    "id" UUID NOT NULL,
    "sekolah_id" UUID,
    "nama_tampilan" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "hash_sandi" TEXT NOT NULL,
    "peran" "PeranStaf" NOT NULL DEFAULT 'guru',
    "dibuat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "masuk_terakhir" TIMESTAMP(3),

    CONSTRAINT "staf_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesi_login" (
    "id" TEXT NOT NULL,
    "staf_id" UUID NOT NULL,
    "kedaluwarsa" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sesi_login_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "kelas" (
    "id" UUID NOT NULL,
    "sekolah_id" UUID NOT NULL,
    "wali_id" UUID NOT NULL,
    "nama" TEXT NOT NULL,
    "jenjang" "Jenjang" NOT NULL,
    "tahun_ajaran" TEXT NOT NULL,
    "kode_kelas" CHAR(6) NOT NULL,
    "kode_aktif" BOOLEAN NOT NULL DEFAULT true,
    "dibuat" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "kelas_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "misi" (
    "id" UUID NOT NULL,
    "kelas_id" UUID NOT NULL,
    "game" TEXT,
    "judul" TEXT NOT NULL,
    "mulai" DATE NOT NULL,
    "selesai" DATE NOT NULL,
    "target_sesi" INTEGER NOT NULL,

    CONSTRAINT "misi_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sesi_selesai" (
    "id" BIGSERIAL NOT NULL,
    "kelas_id" UUID NOT NULL,
    "game" TEXT NOT NULL,
    "jenjang" "Jenjang" NOT NULL,
    "level_id" TEXT NOT NULL,
    "sumber" "SumberSesi" NOT NULL,
    "tanggal" DATE NOT NULL,
    "event_id" UUID NOT NULL,
    "contoh" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "sesi_selesai_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "statistik_kartu_kelas" (
    "kelas_id" UUID NOT NULL,
    "kartu_id" TEXT NOT NULL,
    "bulan" DATE NOT NULL,
    "tampil" INTEGER NOT NULL DEFAULT 0,
    "salah_pertama" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "statistik_kartu_kelas_pkey" PRIMARY KEY ("kelas_id","kartu_id","bulan")
);

-- CreateTable
CREATE TABLE "setoran_bank_sampah" (
    "id" UUID NOT NULL,
    "kelas_id" UUID NOT NULL,
    "periode" DATE NOT NULL,
    "berat_kg" DECIMAL(8,2) NOT NULL,
    "nilai_rp" INTEGER NOT NULL,
    "sumber" "SumberSetoran" NOT NULL,
    "ref_eksternal" TEXT,
    "disinkron" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "setoran_bank_sampah_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "jejak_audit" (
    "id" BIGSERIAL NOT NULL,
    "staf_id" UUID,
    "aksi" TEXT NOT NULL,
    "objek" TEXT,
    "waktu" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "jejak_audit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "level_game_jenjang_nomor_key" ON "level"("game", "jenjang", "nomor");

-- CreateIndex
CREATE UNIQUE INDEX "staf_email_key" ON "staf"("email");

-- CreateIndex
CREATE INDEX "sesi_login_staf_id_idx" ON "sesi_login"("staf_id");

-- CreateIndex
CREATE UNIQUE INDEX "kelas_kode_kelas_key" ON "kelas"("kode_kelas");

-- CreateIndex
CREATE INDEX "misi_kelas_id_mulai_idx" ON "misi"("kelas_id", "mulai");

-- CreateIndex
CREATE UNIQUE INDEX "sesi_selesai_event_id_key" ON "sesi_selesai"("event_id");

-- CreateIndex
CREATE INDEX "sesi_selesai_kelas_id_tanggal_idx" ON "sesi_selesai"("kelas_id", "tanggal");

-- CreateIndex
CREATE UNIQUE INDEX "setoran_bank_sampah_kelas_id_periode_sumber_key" ON "setoran_bank_sampah"("kelas_id", "periode", "sumber");

-- CreateIndex
CREATE INDEX "jejak_audit_staf_id_waktu_idx" ON "jejak_audit"("staf_id", "waktu");

-- AddForeignKey
ALTER TABLE "kartu" ADD CONSTRAINT "kartu_kategori_kode_fkey" FOREIGN KEY ("kategori_kode") REFERENCES "kategori"("kode") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ide_kreasi" ADD CONSTRAINT "ide_kreasi_kartu_id_fkey" FOREIGN KEY ("kartu_id") REFERENCES "kartu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "pilihan_bekal" ADD CONSTRAINT "pilihan_bekal_kartu_id_fkey" FOREIGN KEY ("kartu_id") REFERENCES "kartu"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "staf" ADD CONSTRAINT "staf_sekolah_id_fkey" FOREIGN KEY ("sekolah_id") REFERENCES "sekolah"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi_login" ADD CONSTRAINT "sesi_login_staf_id_fkey" FOREIGN KEY ("staf_id") REFERENCES "staf"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_sekolah_id_fkey" FOREIGN KEY ("sekolah_id") REFERENCES "sekolah"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "kelas" ADD CONSTRAINT "kelas_wali_id_fkey" FOREIGN KEY ("wali_id") REFERENCES "staf"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "misi" ADD CONSTRAINT "misi_kelas_id_fkey" FOREIGN KEY ("kelas_id") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi_selesai" ADD CONSTRAINT "sesi_selesai_kelas_id_fkey" FOREIGN KEY ("kelas_id") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sesi_selesai" ADD CONSTRAINT "sesi_selesai_level_id_fkey" FOREIGN KEY ("level_id") REFERENCES "level"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "statistik_kartu_kelas" ADD CONSTRAINT "statistik_kartu_kelas_kelas_id_fkey" FOREIGN KEY ("kelas_id") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "statistik_kartu_kelas" ADD CONSTRAINT "statistik_kartu_kelas_kartu_id_fkey" FOREIGN KEY ("kartu_id") REFERENCES "kartu"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "setoran_bank_sampah" ADD CONSTRAINT "setoran_bank_sampah_kelas_id_fkey" FOREIGN KEY ("kelas_id") REFERENCES "kelas"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "jejak_audit" ADD CONSTRAINT "jejak_audit_staf_id_fkey" FOREIGN KEY ("staf_id") REFERENCES "staf"("id") ON DELETE SET NULL ON UPDATE CASCADE;
