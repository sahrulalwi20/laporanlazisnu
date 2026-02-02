import { Link } from 'react-router-dom';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Header } from '@/components/lazisnu/Header';
import { DashboardStats } from '@/components/lazisnu/DashboardStats';
import { DashboardCharts } from '@/components/lazisnu/DashboardCharts';
import { TransaksiForm } from '@/components/lazisnu/TransaksiForm';
import { TransaksiTable } from '@/components/lazisnu/TransaksiTable';
import { LaporanRekap } from '@/components/lazisnu/LaporanRekap';
import { CetakLaporan } from '@/components/lazisnu/CetakLaporan';
import { MonthSelector } from '@/components/lazisnu/MonthSelector';
import { useCloudData } from '@/hooks/useCloudData';
import { getNamaBulan } from '@/lib/lazisnu-utils';
import { LayoutDashboard, FileText, ListTodo, Settings, Loader2, CloudOff, RefreshCw } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

const Index = () => {
  const { 
    laporan, 
    ringkasan, 
    currentMonth,
    availableMonths,
    isLoading,
    reloadLaporan, 
    tambahTransaksi, 
    hapusTransaksi, 
    editTransaksi,
    changeMonth,
  } = useCloudData();

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen gradient-hero">
        <Header upzisNama="UPZIS/JPZIS NU CARE LAZISNU" />
        <main className="container py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
              <p className="text-muted-foreground">Memuat data dari cloud...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-hero">
      <Header upzisNama={laporan.namaRanting ? `${laporan.upzisNama} ${laporan.namaRanting}` : laporan.upzisNama} />
      
      <main className="container py-8">
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground">
                Laporan {getNamaBulan(currentMonth.bulan)} {currentMonth.tahun}
              </h2>
              <p className="text-muted-foreground">Kelola penerimaan dan penyaluran dana</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <TransaksiForm onSubmit={tambahTransaksi} />
              <CetakLaporan laporan={laporan} ringkasan={ringkasan} />
              <Link to="/pengaturan">
                <Button variant="outline" className="gap-2">
                  <Settings className="h-4 w-4" />
                  Pengaturan
                </Button>
              </Link>
            </div>
          </div>
          
          <MonthSelector
            bulan={currentMonth.bulan}
            tahun={currentMonth.tahun}
            availableMonths={availableMonths}
            onChange={changeMonth}
          />
        </div>

        <Tabs defaultValue="dashboard" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="dashboard" className="gap-2">
              <LayoutDashboard className="h-4 w-4" />
              <span className="hidden sm:inline">Dashboard</span>
            </TabsTrigger>
            <TabsTrigger value="transaksi" className="gap-2">
              <ListTodo className="h-4 w-4" />
              <span className="hidden sm:inline">Transaksi</span>
            </TabsTrigger>
            <TabsTrigger value="laporan" className="gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Laporan</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard" className="space-y-6 animate-fade-in">
            <DashboardStats ringkasan={ringkasan} saldoAwal={laporan.saldoAwal} />
            <DashboardCharts ringkasan={ringkasan} saldoAwal={laporan.saldoAwal} />
          </TabsContent>

          <TabsContent value="transaksi" className="animate-fade-in">
            <TransaksiTable transaksi={laporan.transaksi} onHapus={hapusTransaksi} onEdit={editTransaksi} />
          </TabsContent>

          <TabsContent value="laporan" className="animate-fade-in">
            <LaporanRekap ringkasan={ringkasan} saldoAwal={laporan.saldoAwal} />
          </TabsContent>
        </Tabs>
      </main>

      <footer className="border-t bg-card py-6 mt-12">
        <div className="container text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} LazisNU Keuangan • Sistem Rekap Laporan Keuangan</p>
        </div>
      </footer>
    </div>
  );
};

export default Index;
