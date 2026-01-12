import { useState, useEffect } from 'react';
import { ArrowLeft, Settings, Save } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Header } from '@/components/lazisnu/Header';
import { LaporanBulanan } from '@/types/lazisnu';
import { getNamaBulan } from '@/lib/lazisnu-utils';
import { toast } from 'sonner';

const STORAGE_KEY = 'lazisnu_data';

function getDefaultLaporan(): LaporanBulanan {
  const now = new Date();
  return {
    bulan: now.getMonth() + 1,
    tahun: now.getFullYear(),
    saldoAwal: 0,
    transaksi: [],
    upzisNama: 'UPZIS/JPZIS NU CARE LAZISNU',
    pengurus: {
      ketua: '',
      noHpKetua: '',
      sekretaris: '',
      manajerKeuangan: '',
    },
  };
}

function loadFromStorage(): LaporanBulanan {
  if (typeof window === 'undefined') {
    return getDefaultLaporan();
  }
  
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    const data = JSON.parse(stored);
    return {
      ...data,
      transaksi: data.transaksi?.map((t: any) => ({
        ...t,
        tanggal: new Date(t.tanggal),
      })) || [],
      pengurus: data.pengurus || {
        ketua: '',
        noHpKetua: '',
        sekretaris: '',
        manajerKeuangan: '',
      },
    };
  }
  return getDefaultLaporan();
}

function saveToStorage(data: LaporanBulanan) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const Pengaturan = () => {
  const [laporan, setLaporan] = useState<LaporanBulanan>(loadFromStorage);
  
  const [upzisNama, setUpzisNama] = useState(laporan.upzisNama);
  const [saldoAwal, setSaldoAwal] = useState(laporan.saldoAwal.toString());
  const [bulan, setBulan] = useState(laporan.bulan.toString());
  const [tahun, setTahun] = useState(laporan.tahun.toString());
  const [ketua, setKetua] = useState(laporan.pengurus?.ketua || '');
  const [noHpKetua, setNoHpKetua] = useState(laporan.pengurus?.noHpKetua || '');
  const [sekretaris, setSekretaris] = useState(laporan.pengurus?.sekretaris || '');
  const [manajerKeuangan, setManajerKeuangan] = useState(laporan.pengurus?.manajerKeuangan || '');

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedLaporan: LaporanBulanan = {
      ...laporan,
      upzisNama,
      saldoAwal: parseFloat(saldoAwal) || 0,
      bulan: parseInt(bulan),
      tahun: parseInt(tahun),
      pengurus: {
        ketua,
        noHpKetua,
        sekretaris,
        manajerKeuangan,
      },
    };
    
    saveToStorage(updatedLaporan);
    setLaporan(updatedLaporan);
    toast.success('Pengaturan berhasil disimpan');
  };

  return (
    <div className="min-h-screen gradient-hero">
      <Header upzisNama={laporan.upzisNama} />
      
      <main className="container py-8">
        <div className="mb-6">
          <Link to="/">
            <Button variant="ghost" className="gap-2 mb-4">
              <ArrowLeft className="h-4 w-4" />
              Kembali ke Dashboard
            </Button>
          </Link>
          
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <Settings className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground">Pengaturan</h2>
              <p className="text-muted-foreground">Kelola pengaturan laporan dan data pengurus</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 max-w-2xl">
          {/* Pengaturan Laporan */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Pengaturan Laporan</CardTitle>
              <CardDescription>Atur nama UPZIS/JPZIS, periode laporan, dan saldo awal</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="upzisNama">Nama UPZIS/JPZIS</Label>
                <Input
                  id="upzisNama"
                  value={upzisNama}
                  onChange={(e) => setUpzisNama(e.target.value)}
                  placeholder="UPZIS/JPZIS NU CARE LAZISNU"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bulan">Bulan</Label>
                  <Select value={bulan} onValueChange={setBulan}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from({ length: 12 }, (_, i) => (
                        <SelectItem key={i + 1} value={(i + 1).toString()}>
                          {getNamaBulan(i + 1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="tahun">Tahun</Label>
                  <Select value={tahun} onValueChange={setTahun}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {years.map((y) => (
                        <SelectItem key={y} value={y.toString()}>
                          {y}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="saldoAwal">Saldo Awal (Rp)</Label>
                <Input
                  id="saldoAwal"
                  type="number"
                  value={saldoAwal}
                  onChange={(e) => setSaldoAwal(e.target.value)}
                  placeholder="0"
                  min="0"
                />
              </div>
            </CardContent>
          </Card>

          {/* Data Pengurus */}
          <Card className="shadow-card">
            <CardHeader>
              <CardTitle>Data Pengurus</CardTitle>
              <CardDescription>Atur nama pengurus yang akan ditampilkan di laporan</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="ketua">Nama Ketua</Label>
                  <Input
                    id="ketua"
                    value={ketua}
                    onChange={(e) => setKetua(e.target.value)}
                    placeholder="Nama Ketua"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="noHpKetua">No. HP Ketua</Label>
                  <Input
                    id="noHpKetua"
                    value={noHpKetua}
                    onChange={(e) => setNoHpKetua(e.target.value)}
                    placeholder="08xxxxxxxxxx"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sekretaris">Nama Sekretaris</Label>
                <Input
                  id="sekretaris"
                  value={sekretaris}
                  onChange={(e) => setSekretaris(e.target.value)}
                  placeholder="Nama Sekretaris"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="manajerKeuangan">Nama Manajer Keuangan</Label>
                <Input
                  id="manajerKeuangan"
                  value={manajerKeuangan}
                  onChange={(e) => setManajerKeuangan(e.target.value)}
                  placeholder="Nama Manajer Keuangan"
                />
              </div>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" className="gap-2">
              <Save className="h-4 w-4" />
              Simpan Pengaturan
            </Button>
          </div>
        </form>
      </main>

      <footer className="border-t bg-card py-6 mt-12">
        <div className="container text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} LazisNU Keuangan • Sistem Rekap Laporan Keuangan</p>
        </div>
      </footer>
    </div>
  );
};

export default Pengaturan;
