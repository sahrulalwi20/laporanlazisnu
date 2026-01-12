import { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Transaksi, KategoriPenerimaan, KategoriPenyaluran } from '@/types/lazisnu';
import { getKategoriByJenis } from '@/lib/kategori-utils';

interface TransaksiFormProps {
  onSubmit: (transaksi: Omit<Transaksi, 'id'>) => void;
}

export function TransaksiForm({ onSubmit }: TransaksiFormProps) {
  const [open, setOpen] = useState(false);
  const [jenis, setJenis] = useState<'penerimaan' | 'penyaluran'>('penerimaan');
  const [tanggal, setTanggal] = useState(new Date().toISOString().split('T')[0]);
  const [keterangan, setKeterangan] = useState('');
  const [total, setTotal] = useState('');
  const [kategori, setKategori] = useState<string>('');
  const [kategoriOptions, setKategoriOptions] = useState<Array<{ value: string; label: string }>>([]);

  // Reload categories when dialog opens or jenis changes
  useEffect(() => {
    if (open) {
      setKategoriOptions(getKategoriByJenis(jenis));
    }
  }, [open, jenis]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!kategori || !keterangan || !total) return;

    onSubmit({
      tanggal: new Date(tanggal),
      keterangan,
      total: parseFloat(total),
      jenis,
      kategori: kategori as KategoriPenerimaan | KategoriPenyaluran,
    });

    // Reset form
    setKeterangan('');
    setTotal('');
    setKategori('');
    setOpen(false);
  };

  const handleJenisChange = (newJenis: 'penerimaan' | 'penyaluran') => {
    setJenis(newJenis);
    setKategori('');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="h-4 w-4" />
          Tambah Transaksi
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Tambah Transaksi Baru</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs value={jenis} onValueChange={(v) => handleJenisChange(v as typeof jenis)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="penerimaan">Penerimaan</TabsTrigger>
              <TabsTrigger value="penyaluran">Penyaluran</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="space-y-2">
            <Label htmlFor="tanggal">Tanggal</Label>
            <Input
              id="tanggal"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="kategori">Kategori</Label>
            <Select value={kategori} onValueChange={setKategori} required>
              <SelectTrigger>
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {kategoriOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="keterangan">Keterangan</Label>
            <Input
              id="keterangan"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Contoh: Koinisasi bulan Desember"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="total">Jumlah (Rp)</Label>
            <Input
              id="total"
              type="number"
              value={total}
              onChange={(e) => setTotal(e.target.value)}
              placeholder="0"
              min="0"
              required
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
