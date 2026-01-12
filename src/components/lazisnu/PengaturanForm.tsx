import { Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { LaporanBulanan } from '@/types/lazisnu';
import { getNamaBulan } from '@/lib/lazisnu-utils';
import { useState } from 'react';

interface PengaturanFormProps {
  laporan: LaporanBulanan;
  onUpdate: (updates: Partial<LaporanBulanan>) => void;
}

export function PengaturanForm({ laporan, onUpdate }: PengaturanFormProps) {
  const [open, setOpen] = useState(false);
  const [upzisNama, setUpzisNama] = useState(laporan.upzisNama);
  const [saldoAwal, setSaldoAwal] = useState(laporan.saldoAwal.toString());
  const [bulan, setBulan] = useState(laporan.bulan.toString());
  const [tahun, setTahun] = useState(laporan.tahun.toString());

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdate({
      upzisNama,
      saldoAwal: parseFloat(saldoAwal) || 0,
      bulan: parseInt(bulan),
      tahun: parseInt(tahun),
    });
    setOpen(false);
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2">
          <Settings className="h-4 w-4" />
          Pengaturan
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Pengaturan Laporan</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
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

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Batal
            </Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
