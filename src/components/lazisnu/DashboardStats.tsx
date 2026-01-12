import { ArrowDownCircle, ArrowUpCircle, Wallet, TrendingUp, Copy, Check } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { RingkasanKeuangan } from '@/types/lazisnu';
import { formatRupiah } from '@/lib/lazisnu-utils';
import { cn } from '@/lib/utils';
import { useState } from 'react';
import { toast } from 'sonner';
import { LucideIcon } from 'lucide-react';

interface DashboardStatsProps {
  ringkasan: RingkasanKeuangan;
  saldoAwal: number;
}

interface StatCardWithCopyProps {
  title: string;
  value: string;
  rawValue: number;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'primary';
  showCopy?: boolean;
}

const variantStyles = {
  default: 'bg-card',
  success: 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200',
  warning: 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200',
  primary: 'bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20',
};

const iconStyles = {
  default: 'bg-muted text-muted-foreground',
  success: 'bg-emerald-500 text-primary-foreground',
  warning: 'bg-amber-500 text-primary-foreground',
  primary: 'bg-primary text-primary-foreground',
};

function StatCardWithCopy({ title, value, rawValue, icon: Icon, variant = 'default', showCopy = false }: StatCardWithCopyProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const plainNumber = rawValue.toString();
    await navigator.clipboard.writeText(plainNumber);
    setCopied(true);
    toast.success('Nilai berhasil disalin');
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Card className={cn('shadow-card transition-all hover:shadow-card-hover', variantStyles[variant])}>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', iconStyles[variant])}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <div className="flex items-center gap-2">
              <p className="text-xl font-bold truncate">{value}</p>
              {showCopy && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={handleCopy}
                  title="Salin nilai"
                >
                  {copied ? (
                    <Check className="h-3 w-3 text-emerald-500" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export function DashboardStats({ ringkasan, saldoAwal }: DashboardStatsProps) {
  const penerimaanBulanIni = ringkasan.totalPenerimaan - saldoAwal;
  
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCardWithCopy
        title="Saldo Awal"
        value={formatRupiah(saldoAwal)}
        rawValue={saldoAwal}
        icon={Wallet}
        variant="default"
        showCopy={true}
      />
      <StatCardWithCopy
        title="Total Penerimaan"
        value={formatRupiah(penerimaanBulanIni)}
        rawValue={penerimaanBulanIni}
        icon={ArrowDownCircle}
        variant="success"
      />
      <StatCardWithCopy
        title="Total Penyaluran"
        value={formatRupiah(ringkasan.totalPenyaluran)}
        rawValue={ringkasan.totalPenyaluran}
        icon={ArrowUpCircle}
        variant="warning"
      />
      <StatCardWithCopy
        title="Saldo Akhir"
        value={formatRupiah(ringkasan.saldoAkhir)}
        rawValue={ringkasan.saldoAkhir}
        icon={TrendingUp}
        variant="primary"
      />
    </div>
  );
}
