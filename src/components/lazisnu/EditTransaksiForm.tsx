import { useState, useEffect } from 'react';
import { Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Transaksi, KategoriPenerimaan, KategoriPenyaluran } from '@/types/lazisnu';
import { getKategoriByJenis } from '@/lib/kategori-utils';

interface EditTransaksiFormProps {
  transaksi: Transaksi;
  onEdit: (id: string, updates: Partial<Omit<Transaksi, 'id'>>) => void;
}

export function EditTransaksiForm({ transaksi, onEdit }: EditTransaksiFormProps) {
  const [open, setOpen] = useState(false);
  const [jenis, setJenis] = useState<'penerimaan' | 'penyaluran'>(transaksi.jenis);
  const [tanggal, setTanggal] = useState(
    new Date(transaksi.tanggal).toISOString().split('T')[0]
  );
  const [keterangan, setKeterangan] = useState(transaksi.keterangan);
  const [total, setTotal] = useState(transaksi.total.toString());
  const [kategori, setKategori] = useState<string>(transaksi.kategori);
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

    onEdit(transaksi.id, {
      tanggal: new Date(tanggal),
      keterangan,
      total: parseFloat(total),
      jenis,
      kategori: kategori as KategoriPenerimaan | KategoriPenyaluran,
    });

    setOpen(false);
  };

  const handleJenisChange = (newJenis: 'penerimaan' | 'penyaluran') => {
    setJenis(newJenis);
    // Reset kategori when switching jenis
    if (newJenis !== transaksi.jenis) {
      setKategori('');
    }
    setKategoriOptions(getKategoriByJenis(newJenis));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" className="h-8 w-8 text-primary hover:text-primary">
          <Pencil className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Transaksi</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Tabs value={jenis} onValueChange={(v) => handleJenisChange(v as typeof jenis)}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="penerimaan">Penerimaan</TabsTrigger>
              <TabsTrigger value="penyaluran">Penyaluran</TabsTrigger>
            </TabsList>
          </Tabs>

          <div className="space-y-2">
            <Label htmlFor="tanggal-edit">Tanggal</Label>
            <Input
              id="tanggal-edit"
              type="date"
              value={tanggal}
              onChange={(e) => setTanggal(e.target.value)}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="kategori-edit">Kategori</Label>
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
            <Label htmlFor="keterangan-edit">Keterangan</Label>
            <Input
              id="keterangan-edit"
              value={keterangan}
              onChange={(e) => setKeterangan(e.target.value)}
              placeholder="Contoh: Koinisasi bulan Desember"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="total-edit">Jumlah (Rp)</Label>
            <Input
              id="total-edit"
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
