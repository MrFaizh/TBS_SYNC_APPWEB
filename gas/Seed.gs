var SEED = {
 "config": {
  "namaKoperasi": "Koperasi Produsen Sawit Makmur Sejahtera",
  "npwpKoperasi": "0912345678901000",
  "hargaPksDefault": 2962,
  "tarifPpn": 0.12,
  "rasioDppNilaiLain": 0.9166666666666666,
  "tarifPph22": 0.0025,
  "tarifPph23": 0.02,
  "tarifPphFinalSewa": 0.1
 },
 "coa": [
  {
   "kode": "1-1100",
   "nama": "Kas & Bank Operasional Koperasi",
   "kelompok": "Aset Lancar",
   "normal": "Debit",
   "posCoretax": "Kas dan Setara Kas"
  },
  {
   "kode": "1-1200",
   "nama": "Piutang Usaha PKS (Penjualan TBS)",
   "kelompok": "Aset Lancar",
   "normal": "Debit",
   "posCoretax": "Piutang Usaha"
  },
  {
   "kode": "1-1410",
   "nama": "PPN Masukan (Dapat Dikreditkan - Kode 04)",
   "kelompok": "Aset Lancar",
   "normal": "Debit",
   "posCoretax": "Pajak Dibayar di Muka"
  },
  {
   "kode": "1-1420",
   "nama": "Uang Muka / Kredit Pajak PPh Pasal 22 (0,25%)",
   "kelompok": "Aset Lancar",
   "normal": "Debit",
   "posCoretax": "Pajak Dibayar di Muka"
  },
  {
   "kode": "1-2100",
   "nama": "Aset Tetap (Bangunan RAM, Jembatan Timbang, Truk)",
   "kelompok": "Aset Tidak Lancar",
   "normal": "Debit",
   "posCoretax": "Aset Tetap Bruto"
  },
  {
   "kode": "1-2200",
   "nama": "Akumulasi Penyusutan Aset Tetap",
   "kelompok": "Aset Tidak Lancar",
   "normal": "Kredit",
   "posCoretax": "Akumulasi Penyusutan"
  },
  {
   "kode": "2-1100",
   "nama": "Hutang Usaha Mitra Kebun & Ongkos Ritasi",
   "kelompok": "Liabilitas Lancar",
   "normal": "Kredit",
   "posCoretax": "Hutang Usaha"
  },
  {
   "kode": "2-1210",
   "nama": "PPN Keluaran (Kode Faktur 04 - DPP Nilai Lain)",
   "kelompok": "Liabilitas Lancar",
   "normal": "Kredit",
   "posCoretax": "Hutang Pajak"
  },
  {
   "kode": "2-1220",
   "nama": "Hutang PPh Pasal 21 / 23 / Final Pasal 4(2)",
   "kelompok": "Liabilitas Lancar",
   "normal": "Kredit",
   "posCoretax": "Hutang Pajak"
  },
  {
   "kode": "2-1300",
   "nama": "Dana-Dana Pembagian SHU Anggota & Pengurus",
   "kelompok": "Liabilitas Lancar",
   "normal": "Kredit",
   "posCoretax": "Liabilitas Jangka Pendek Lain"
  },
  {
   "kode": "3-1100",
   "nama": "Simpanan Pokok & Simpanan Wajib Anggota",
   "kelompok": "Ekuitas",
   "normal": "Kredit",
   "posCoretax": "Modal Disetor / Simpanan"
  },
  {
   "kode": "3-1200",
   "nama": "Cadangan Koperasi & SHU Tahun Berjalan",
   "kelompok": "Ekuitas",
   "normal": "Kredit",
   "posCoretax": "Saldo Laba / SHU"
  },
  {
   "kode": "4-1100",
   "nama": "Penjualan TBS Sawit ke PKS (Bruto Non-PPN)",
   "kelompok": "Pendapatan",
   "normal": "Kredit",
   "posCoretax": "Peredaran Usaha"
  },
  {
   "kode": "5-1100",
   "nama": "Harga Pokok Pembelian TBS Mitra & Petani",
   "kelompok": "Beban Pokok",
   "normal": "Debit",
   "posCoretax": "Harga Pokok Penjualan"
  },
  {
   "kode": "5-1200",
   "nama": "Beban Angkut & Ritasi Armada TBS",
   "kelompok": "Beban Pokok",
   "normal": "Debit",
   "posCoretax": "Harga Pokok Penjualan"
  },
  {
   "kode": "6-1100",
   "nama": "Beban Gaji, Operasional & Penyusutan Aset",
   "kelompok": "Beban Usaha",
   "normal": "Debit",
   "posCoretax": "Beban Usaha"
  }
 ],
 "mitra": [
  {
   "id": "MTR-001",
   "nama": "H. Syamsul Bahri (Agen Kebun)",
   "kategori": "Agen / Toke PKP",
   "npwp": "0823456789012000",
   "statusPkp": "PKP",
   "noHp": "081275112233",
   "bank": "Bank Mandiri",
   "noRek": "1080012345678",
   "lokasi": "Desa Sungai Rumbai, Kec. Kampar Kiri",
   "gps": "0.184210, 101.219450",
   "skemaBayar": "Transfer H+1 Nota PKS",
   "marginRpKg": 115
  },
  {
   "id": "MTR-002",
   "nama": "Kelompok Tani Harapan Jaya (Anggota)",
   "kategori": "Petani Anggota",
   "npwp": "1401051208800002",
   "statusPkp": "Non-PKP",
   "noHp": "081365449900",
   "bank": "BRI",
   "noRek": "005901045678502",
   "lokasi": "Desa Lubuk Agung, Kec. XIII Koto Kampar",
   "gps": "0.312540, 100.784120",
   "skemaBayar": "Transfer H+1 Nota PKS",
   "marginRpKg": 120
  },
  {
   "id": "MTR-003",
   "nama": "CV Agro Sawit Nusantara (Mitra PKP)",
   "kategori": "Agen / Badan PKP",
   "npwp": "0311223344556000",
   "statusPkp": "PKP",
   "noHp": "081176889911",
   "bank": "BNI",
   "noRek": "0234889911",
   "lokasi": "Desa Tapung Hulu, Kec. Tapung",
   "gps": "0.541920, 100.912340",
   "skemaBayar": "Transfer H+1 Nota PKS",
   "marginRpKg": 110
  },
  {
   "id": "MTR-004",
   "nama": "Budi Santoso (Petani Anggota)",
   "kategori": "Petani Anggota",
   "npwp": "1401062205850004",
   "statusPkp": "Non-PKP",
   "noHp": "085271223344",
   "bank": "BRI",
   "noRek": "005901099887531",
   "lokasi": "Desa Muara Takus, Kec. XIII Koto",
   "gps": "0.335100, 100.642800",
   "skemaBayar": "Tunai Ramp",
   "marginRpKg": 125
  }
 ],
 "armada": [
  {
   "kode": "ARM-01",
   "plat": "BM 8821 AU",
   "jenis": "Mitsubishi Canter Dump 8 Ton",
   "kepemilikan": "Milik Koperasi",
   "driverId": "DRV-01",
   "namaSupir": "Dedi Kurniawan",
   "nikSupir": "1401021504880001",
   "noHp": "081268001122",
   "bankSupir": "BRI",
   "rekSupir": "005901077123509",
   "skemaOngkos": "Per_Kg",
   "tarifOngkos": 105,
   "objekPph": "PPh21_Supir"
  },
  {
   "kode": "ARM-02",
   "plat": "BM 9104 QZ",
   "jenis": "Hino Dutro Dump 9 Ton",
   "kepemilikan": "Milik Koperasi",
   "driverId": "DRV-02",
   "namaSupir": "Rudi Hartono",
   "nikSupir": "1401032007900003",
   "noHp": "081371556677",
   "bankSupir": "Bank Mandiri",
   "rekSupir": "1080098765432",
   "skemaOngkos": "Per_Kg",
   "tarifOngkos": 105,
   "objekPph": "PPh21_Supir"
  },
  {
   "kode": "ARM-03",
   "plat": "BM 8450 TP",
   "jenis": "Isuzu Elf NMR 8 Ton (Sewa CV Trans)",
   "kepemilikan": "Sewa Mitra Badan",
   "driverId": "DRV-03",
   "namaSupir": "Hendra Wijaya",
   "nikSupir": "1401041111860002",
   "noHp": "082170334455",
   "bankSupir": "BCA",
   "rekSupir": "8200456123",
   "skemaOngkos": "Per_Ritase",
   "tarifOngkos": 1250000,
   "objekPph": "PPh23_Sewa"
  }
 ],
 "users": [
  {
   "id": "USR-OWNER",
   "username": "owner",
   "nama": "Ir. H. Ahmad Fauzi, M.M.",
   "role": "owner",
   "jabatan": "Ketua Pengurus / Owner Koperasi",
   "driverId": null
  },
  {
   "id": "USR-ADMIN",
   "username": "admin",
   "nama": "Siti Rahmawati, S.Ak.",
   "role": "admin",
   "jabatan": "Admin Supplier & Tax Officer",
   "driverId": null
  },
  {
   "id": "USR-DRV01",
   "username": "dedi.drv",
   "nama": "Dedi Kurniawan",
   "role": "driver",
   "jabatan": "Supir Armada BM 8821 AU (ARM-01)",
   "driverId": "DRV-01"
  },
  {
   "id": "USR-DRV02",
   "username": "rudi.drv",
   "nama": "Rudi Hartono",
   "role": "driver",
   "jabatan": "Supir Armada BM 9104 QZ (ARM-02)",
   "driverId": "DRV-02"
  },
  {
   "id": "USR-DRV03",
   "username": "hendra.drv",
   "nama": "Hendra Wijaya",
   "role": "driver",
   "jabatan": "Supir Armada BM 8450 TP (ARM-03)",
   "driverId": "DRV-03"
  }
 ],
 "ritasi": [
  {
   "noRitasi": "RIT-2026-001",
   "tanggal": "2026-11-24",
   "noSuratJalan": "SJ-KOP-1101",
   "noNotaPks": "WB-PKS-88410",
   "pksTujuan": "PT Sawit Indah Lestari (PKS Kampar)",
   "mitraId": "MTR-001",
   "kodeArmada": "ARM-01",
   "driverId": "DRV-01",
   "grade": "Grade A (Super)",
   "brutoKg": 19450,
   "tarraKg": 5120,
   "potonganPct": 3.5,
   "hargaPks": 2962,
   "fotoNotaUrl": "SIMULATED_NOTA_1",
   "catatanDriver": "Buah segar panen pagi, sortasi air 3.5% sesuai tiket timbang.",
   "statusValidasi": "VALIDATED - SAH BAYAR",
   "validator": "Siti Rahmawati, S.Ak.",
   "tglValidasi": "2026-11-24 16:40",
   "noVoucherSah": "VCH-2026-0001",
   "catatanAdmin": "Tiket timbang PKS cocok dengan rekening koran dan foto nota."
  },
  {
   "noRitasi": "RIT-2026-002",
   "tanggal": "2026-11-25",
   "noSuratJalan": "SJ-KOP-1102",
   "noNotaPks": "WB-PKS-88455",
   "pksTujuan": "PT Sawit Indah Lestari (PKS Kampar)",
   "mitraId": "MTR-002",
   "kodeArmada": "ARM-02",
   "driverId": "DRV-02",
   "grade": "Grade A (Super)",
   "brutoKg": 20120,
   "tarraKg": 5410,
   "potonganPct": 4,
   "hargaPks": 2962,
   "fotoNotaUrl": "SIMULATED_NOTA_2",
   "catatanDriver": "Muatan penuh dari Kelompok Tani Harapan Jaya.",
   "statusValidasi": "VALIDATED - SAH BAYAR",
   "validator": "Siti Rahmawati, S.Ak.",
   "tglValidasi": "2026-11-25 15:20",
   "noVoucherSah": "VCH-2026-0002",
   "catatanAdmin": "Sah dibayar transfer ke rekening BRI Kelompok Tani."
  },
  {
   "noRitasi": "RIT-2026-003",
   "tanggal": "2026-11-26",
   "noSuratJalan": "SJ-KOP-1103",
   "noNotaPks": "WB-PKS-88512",
   "pksTujuan": "PT Agro Palmindo Sejati (PKS Tapung)",
   "mitraId": "MTR-003",
   "kodeArmada": "ARM-03",
   "driverId": "DRV-03",
   "grade": "Grade B",
   "brutoKg": 19800,
   "tarraKg": 5250,
   "potonganPct": 4.5,
   "hargaPks": 2962,
   "fotoNotaUrl": "SIMULATED_NOTA_3",
   "catatanDriver": "Armada sewa CV Trans, nota timbang asli sudah difoto.",
   "statusValidasi": "VALIDATED - SAH BAYAR",
   "validator": "Siti Rahmawati, S.Ak.",
   "tglValidasi": "2026-11-26 17:10",
   "noVoucherSah": "VCH-2026-0003",
   "catatanAdmin": "Valid. Faktur Masukan 04 dari CV Agro & potong PPh 23 2% sewa truk."
  },
  {
   "noRitasi": "RIT-2026-004",
   "tanggal": "2026-11-27",
   "noSuratJalan": "SJ-KOP-1104",
   "noNotaPks": "WB-PKS-88590",
   "pksTujuan": "PT Sawit Indah Lestari (PKS Kampar)",
   "mitraId": "MTR-001",
   "kodeArmada": "ARM-01",
   "driverId": "DRV-01",
   "grade": "Grade A (Super)",
   "brutoKg": 14850,
   "tarraKg": 5120,
   "potonganPct": 3,
   "hargaPks": 2962,
   "fotoNotaUrl": "SIMULATED_NOTA_4",
   "catatanDriver": "Trip pagi selesai timbang pukul 11.15 WIB, mohon verifikasi admin.",
   "statusValidasi": "PENDING VERIFIKASI NOTA",
   "validator": "-",
   "tglValidasi": "-",
   "noVoucherSah": "-",
   "catatanAdmin": "Menunggu verifikasi Admin Officer."
  }
 ],
 "mutasiRekening": [
  {
   "idMutasi": "MUT-2026-001",
   "tanggal": "2026-11-24",
   "bank": "Bank Mandiri Giro Koperasi (108-00-9988771)",
   "jenis": "KREDIT (MASUK)",
   "uraian": "Setoran Simpanan Pokok & Wajib Anggota Awal Bulan",
   "refDokumen": "SIMP-2026-11",
   "nominal": 150000000,
   "statusRekonsiliasi": "RECONCILED"
  },
  {
   "idMutasi": "MUT-2026-002",
   "tanggal": "2026-11-25",
   "bank": "Bank Mandiri Giro Koperasi (108-00-9988771)",
   "jenis": "KREDIT (MASUK)",
   "uraian": "Pencairan Tagihan TBS PT Sawit Indah Lestari (Neto PPh 22 0,25%)",
   "refDokumen": "VCH-2026-0001",
   "nominal": 45410796,
   "statusRekonsiliasi": "RECONCILED"
  },
  {
   "idMutasi": "MUT-2026-003",
   "tanggal": "2026-11-25",
   "bank": "Bank Mandiri Giro Koperasi (108-00-9988771)",
   "jenis": "DEBIT (KELUAR)",
   "uraian": "Transfer Pembayaran TBS H. Syamsul Bahri (Mitra PKP)",
   "refDokumen": "VCH-2026-0001",
   "nominal": 43731775,
   "statusRekonsiliasi": "RECONCILED"
  },
  {
   "idMutasi": "MUT-2026-004",
   "tanggal": "2026-11-25",
   "bank": "Bank Mandiri Giro Koperasi (108-00-9988771)",
   "jenis": "DEBIT (KELUAR)",
   "uraian": "Transfer Ongkos Ritasi Supir Dedi Kurniawan (ARM-01)",
   "refDokumen": "VCH-2026-0001",
   "nominal": 1451940,
   "statusRekonsiliasi": "RECONCILED"
  },
  {
   "idMutasi": "MUT-2026-005",
   "tanggal": "2026-11-26",
   "bank": "Bank Mandiri Giro Koperasi (108-00-9988771)",
   "jenis": "KREDIT (MASUK)",
   "uraian": "Pencairan Tagihan TBS PT Sawit Indah Lestari (RIT-2026-002)",
   "refDokumen": "VCH-2026-0002",
   "nominal": 46348063,
   "statusRekonsiliasi": "RECONCILED"
  },
  {
   "idMutasi": "MUT-2026-006",
   "tanggal": "2026-11-26",
   "bank": "Bank Mandiri Giro Koperasi (108-00-9988771)",
   "jenis": "DEBIT (KELUAR)",
   "uraian": "Transfer Pembayaran TBS Kel. Tani Harapan Jaya (Non-PKP)",
   "refDokumen": "VCH-2026-0002",
   "nominal": 40120756,
   "statusRekonsiliasi": "RECONCILED"
  },
  {
   "idMutasi": "MUT-2026-007",
   "tanggal": "2026-11-27",
   "bank": "Bank Mandiri Giro Koperasi (108-00-9988771)",
   "jenis": "DEBIT (KELUAR)",
   "uraian": "Sewa Lahan Loading RAM & Kantor (Potong PPh Final 4(2) 10%)",
   "refDokumen": "OPX-2026-011",
   "nominal": 4500000,
   "statusRekonsiliasi": "UNMATCHED"
  }
 ],
 "operasionalLain": [
  {
   "noTrx": "OPX-2026-010",
   "tanggal": "2026-11-25",
   "uraian": "Gaji Pengurus & Staf Administrasi Koperasi (Masa Nov 2026)",
   "jenisPajak": "PPh21_TER",
   "nilaiBruto": 12000000,
   "ppnMasukan": 0,
   "potonganPph": 360000,
   "akunBeban": "6-1100"
  },
  {
   "noTrx": "OPX-2026-011",
   "tanggal": "2026-11-27",
   "uraian": "Sewa Lahan Loading RAM & Pos Timbang (Bpk. Darmawan)",
   "jenisPajak": "PPh4_2_Final",
   "nilaiBruto": 5000000,
   "ppnMasukan": 0,
   "potonganPph": 500000,
   "akunBeban": "6-1100"
  },
  {
   "noTrx": "OPX-2026-012",
   "tanggal": "2026-11-27",
   "uraian": "Penyusutan Aset Tetap (Jembatan Timbang, Bangunan RAM & 2 Truk)",
   "jenisPajak": "Non_Objek_Susut",
   "nilaiBruto": 6250000,
   "ppnMasukan": 0,
   "potonganPph": 0,
   "akunBeban": "6-1100"
  }
 ]
};
