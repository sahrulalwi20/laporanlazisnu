import { 
  Transaksi, 
  RingkasanKeuangan, 
  KategoriPenerimaan, 
  KategoriPenyaluran 
} from '@/types/lazisnu';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function getNamaBulan(bulan: number): string {
  const namaBulan = [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ];
  return namaBulan[bulan - 1] || '';
}

export function hitungRingkasan(
  transaksi: Transaksi[], 
  saldoAwal: number
): RingkasanKeuangan {
  const penerimaanPerKategori: Record<KategoriPenerimaan, number> = {
    zakat_perorangan: 0,
    zakat_perusahaan: 0,
    infaq_terikat: 0,
    infaq_tidak_terikat: 0,
    fidyah: 0,
    qurban: 0,
    natura: 0,
    dana_amil: 0,
  };

  const penyaluranPerKategori: Record<KategoriPenyaluran, number> = {
    nu_care_cerdas: 0,
    nu_care_sehat: 0,
    nu_care_berdaya: 0,
    nu_care_damai: 0,
    nu_care_hijau: 0,
    administrasi_operasional: 0,
  };

  let totalPenerimaan = 0;
  let totalPenyaluran = 0;

  transaksi.forEach((t) => {
    if (t.jenis === 'penerimaan') {
      totalPenerimaan += t.total;
      penerimaanPerKategori[t.kategori as KategoriPenerimaan] += t.total;
    } else {
      totalPenyaluran += t.total;
      penyaluranPerKategori[t.kategori as KategoriPenyaluran] += t.total;
    }
  });

  return {
    totalPenerimaan: saldoAwal + totalPenerimaan,
    totalPenyaluran,
    saldoAkhir: saldoAwal + totalPenerimaan - totalPenyaluran,
    penerimaanPerKategori,
    penyaluranPerKategori,
  };
}

export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}
