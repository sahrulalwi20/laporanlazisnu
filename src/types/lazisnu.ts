export type KategoriPenerimaan = 
  | 'zakat_perorangan'
  | 'zakat_perusahaan'
  | 'infaq_terikat'
  | 'infaq_tidak_terikat'
  | 'fidyah'
  | 'qurban'
  | 'natura'
  | 'dana_amil';

export type KategoriPenyaluran =
  | 'nu_care_cerdas'
  | 'nu_care_sehat'
  | 'nu_care_berdaya'
  | 'nu_care_damai'
  | 'nu_care_hijau'
  | 'administrasi_operasional';

export interface Transaksi {
  id: string;
  tanggal: Date;
  keterangan: string;
  total: number;
  jenis: 'penerimaan' | 'penyaluran';
  kategori: KategoriPenerimaan | KategoriPenyaluran;
}

export interface Pengurus {
  ketua: string;
  noHpKetua: string;
  sekretaris: string;
  manajerKeuangan: string;
}

export interface LaporanBulanan {
  bulan: number;
  tahun: number;
  saldoAwal: number;
  transaksi: Transaksi[];
  upzisNama: string;
  namaRanting: string;
  pengurus: Pengurus;
}

export interface DataLazisnu {
  laporanBulanan: Record<string, LaporanBulanan>; // key: "YYYY-MM" format
  upzisNama: string;
  pengurus: Pengurus;
}

export interface RingkasanKeuangan {
  totalPenerimaan: number;
  totalPenyaluran: number;
  saldoAkhir: number;
  penerimaanPerKategori: Record<KategoriPenerimaan, number>;
  penyaluranPerKategori: Record<KategoriPenyaluran, number>;
}

export const KATEGORI_PENERIMAAN_LABELS: Record<KategoriPenerimaan, string> = {
  zakat_perorangan: 'Zakat Perorangan',
  zakat_perusahaan: 'Zakat Perusahaan',
  infaq_terikat: 'Infaq Terikat',
  infaq_tidak_terikat: 'Infaq Tidak Terikat',
  fidyah: 'Fidyah',
  qurban: 'Qurban',
  natura: 'Natura',
  dana_amil: 'Dana Amil',
};

export const KATEGORI_PENYALURAN_LABELS: Record<KategoriPenyaluran, string> = {
  nu_care_cerdas: 'NU CARE-CERDAS',
  nu_care_sehat: 'NU CARE-SEHAT',
  nu_care_berdaya: 'NU CARE-BERDAYA',
  nu_care_damai: 'NU CARE-DAMAI',
  nu_care_hijau: 'NU CARE-HIJAU',
  administrasi_operasional: 'Administrasi & Operasional',
};

export const PERSENTASE_AMIL: Record<KategoriPenerimaan, number> = {
  zakat_perorangan: 87.5,
  zakat_perusahaan: 87.5,
  infaq_terikat: 80,
  infaq_tidak_terikat: 80,
  fidyah: 100,
  qurban: 100,
  natura: 100,
  dana_amil: 100,
};
