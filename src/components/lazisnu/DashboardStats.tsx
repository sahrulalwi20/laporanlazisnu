import { ArrowDownCircle, ArrowUpCircle, Wallet, TrendingUp } from 'lucide-react';
import { StatCard } from './StatCard';
import { RingkasanKeuangan } from '@/types/lazisnu';
import { formatRupiah } from '@/lib/lazisnu-utils';

interface DashboardStatsProps {
  ringkasan: RingkasanKeuangan;
  saldoAwal: number;
}

export function DashboardStats({ ringkasan, saldoAwal }: DashboardStatsProps) {
  const penerimaanBulanIni = ringkasan.totalPenerimaan - saldoAwal;
  
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        title="Saldo Awal"
        value={formatRupiah(saldoAwal)}
        icon={Wallet}
        variant="default"
      />
      <StatCard
        title="Total Penerimaan"
        value={formatRupiah(penerimaanBulanIni)}
        icon={ArrowDownCircle}
        variant="success"
      />
      <StatCard
        title="Total Penyaluran"
        value={formatRupiah(ringkasan.totalPenyaluran)}
        icon={ArrowUpCircle}
        variant="warning"
      />
      <StatCard
        title="Saldo Akhir"
        value={formatRupiah(ringkasan.saldoAkhir)}
        icon={TrendingUp}
        variant="primary"
      />
    </div>
  );
}
