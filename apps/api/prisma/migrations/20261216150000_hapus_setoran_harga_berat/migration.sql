-- Prototipe 2: hapus fitur Netrash/rekap timbangan, harga per kg, dan berat contoh.
DROP TABLE IF EXISTS "setoran_bank_sampah";
DROP TYPE IF EXISTS "SumberSetoran";
ALTER TABLE "kategori" DROP COLUMN IF EXISTS "harga_contoh_per_kg";
ALTER TABLE "kartu" DROP COLUMN IF EXISTS "berat_contoh_kg";
