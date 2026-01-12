import { useState } from 'react';
import { ArrowLeft, Settings, Save, FileText, Users, Tags, Plus, Pencil, Trash2, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Header } from '@/components/lazisnu/Header';
import { LaporanBulanan, KATEGORI_PENERIMAAN_LABELS, KATEGORI_PENYALURAN_LABELS } from '@/types/lazisnu';
import { getNamaBulan } from '@/lib/lazisnu-utils';
import { toast } from 'sonner';

const STORAGE_KEY = 'lazisnu_data';
const KATEGORI_STORAGE_KEY = 'lazisnu_kategori';

interface KategoriCustom {
  id: string;
  nama: string;
  jenis: 'penerimaan' | 'penyaluran';
}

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

function loadKategoriFromStorage(): KategoriCustom[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(KATEGORI_STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return [];
}

function saveKategoriToStorage(data: KategoriCustom[]) {
  localStorage.setItem(KATEGORI_STORAGE_KEY, JSON.stringify(data));
}

const Pengaturan = () => {
  const [laporan, setLaporan] = useState<LaporanBulanan>(loadFromStorage);
  const [kategoriList, setKategoriList] = useState<KategoriCustom[]>(loadKategoriFromStorage);
  
  // Pengaturan Laporan
  const [upzisNama, setUpzisNama] = useState(laporan.upzisNama);
  const [saldoAwal, setSaldoAwal] = useState(laporan.saldoAwal.toString());
  const [bulan, setBulan] = useState(laporan.bulan.toString());
  const [tahun, setTahun] = useState(laporan.tahun.toString());
  
  // Data Pengurus
  const [ketua, setKetua] = useState(laporan.pengurus?.ketua || '');
  const [noHpKetua, setNoHpKetua] = useState(laporan.pengurus?.noHpKetua || '');
  const [sekretaris, setSekretaris] = useState(laporan.pengurus?.sekretaris || '');
  const [manajerKeuangan, setManajerKeuangan] = useState(laporan.pengurus?.manajerKeuangan || '');

  // Kategori Dialog
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingKategori, setEditingKategori] = useState<KategoriCustom | null>(null);
  const [kategoriNama, setKategoriNama] = useState('');
  const [kategoriJenis, setKategoriJenis] = useState<'penerimaan' | 'penyaluran'>('penerimaan');

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - 2 + i);

  const handleSaveLaporan = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedLaporan: LaporanBulanan = {
      ...laporan,
      upzisNama,
      saldoAwal: parseFloat(saldoAwal) || 0,
      bulan: parseInt(bulan),
      tahun: parseInt(tahun),
    };
    
    saveToStorage(updatedLaporan);
    setLaporan(updatedLaporan);
    toast.success('Pengaturan laporan berhasil disimpan');
  };

  const handleSavePengurus = (e: React.FormEvent) => {
    e.preventDefault();
    
    const updatedLaporan: LaporanBulanan = {
      ...laporan,
      pengurus: {
        ketua,
        noHpKetua,
        sekretaris,
        manajerKeuangan,
      },
    };
    
    saveToStorage(updatedLaporan);
    setLaporan(updatedLaporan);
    toast.success('Data pengurus berhasil disimpan');
  };

  const handleOpenAddKategori = (jenis: 'penerimaan' | 'penyaluran') => {
    setEditingKategori(null);
    setKategoriNama('');
    setKategoriJenis(jenis);
    setIsDialogOpen(true);
  };

  const handleOpenEditKategori = (kategori: KategoriCustom) => {
    setEditingKategori(kategori);
    setKategoriNama(kategori.nama);
    setKategoriJenis(kategori.jenis);
    setIsDialogOpen(true);
  };

  const handleSaveKategori = () => {
    if (!kategoriNama.trim()) {
      toast.error('Nama kategori tidak boleh kosong');
      return;
    }

    let updatedList: KategoriCustom[];
    
    if (editingKategori) {
      updatedList = kategoriList.map(k => 
        k.id === editingKategori.id 
          ? { ...k, nama: kategoriNama.trim(), jenis: kategoriJenis }
          : k
      );
      toast.success('Kategori berhasil diperbarui');
    } else {
      const newKategori: KategoriCustom = {
        id: `custom_${Date.now()}`,
        nama: kategoriNama.trim(),
        jenis: kategoriJenis,
      };
      updatedList = [...kategoriList, newKategori];
      toast.success('Kategori berhasil ditambahkan');
    }

    setKategoriList(updatedList);
    saveKategoriToStorage(updatedList);
    setIsDialogOpen(false);
    setKategoriNama('');
    setEditingKategori(null);
  };

  const handleDeleteKategori = (id: string) => {
    const updatedList = kategoriList.filter(k => k.id !== id);
    setKategoriList(updatedList);
    saveKategoriToStorage(updatedList);
    toast.success('Kategori berhasil dihapus');
  };

  const kategoriPenerimaanCustom = kategoriList.filter(k => k.jenis === 'penerimaan');
  const kategoriPenyaluranCustom = kategoriList.filter(k => k.jenis === 'penyaluran');

  // Default categories from types
  const defaultKategoriPenerimaan = Object.entries(KATEGORI_PENERIMAAN_LABELS);
  const defaultKategoriPenyaluran = Object.entries(KATEGORI_PENYALURAN_LABELS);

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
              <p className="text-muted-foreground">Kelola pengaturan laporan, data pengurus, dan kategori transaksi</p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="laporan" className="max-w-3xl">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="laporan" className="gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Pengaturan Laporan</span>
              <span className="sm:hidden">Laporan</span>
            </TabsTrigger>
            <TabsTrigger value="pengurus" className="gap-2">
              <Users className="h-4 w-4" />
              <span className="hidden sm:inline">Data Pengurus</span>
              <span className="sm:hidden">Pengurus</span>
            </TabsTrigger>
            <TabsTrigger value="kategori" className="gap-2">
              <Tags className="h-4 w-4" />
              <span className="hidden sm:inline">Kategori Transaksi</span>
              <span className="sm:hidden">Kategori</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Pengaturan Laporan */}
          <TabsContent value="laporan">
            <form onSubmit={handleSaveLaporan}>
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

                  <div className="flex justify-end pt-4">
                    <Button type="submit" className="gap-2">
                      <Save className="h-4 w-4" />
                      Simpan Pengaturan
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          </TabsContent>

          {/* Tab Data Pengurus */}
          <TabsContent value="pengurus">
            <form onSubmit={handleSavePengurus}>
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

                  <div className="flex justify-end pt-4">
                    <Button type="submit" className="gap-2">
                      <Save className="h-4 w-4" />
                      Simpan Pengurus
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </form>
          </TabsContent>

          {/* Tab Kategori Transaksi */}
          <TabsContent value="kategori">
            <div className="space-y-6">
              {/* Kategori Pemasukan */}
              <Card className="shadow-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-green-600">Kategori Pemasukan</CardTitle>
                      <CardDescription>Kelola kategori untuk transaksi penerimaan</CardDescription>
                    </div>
                    <Button 
                      size="sm" 
                      className="gap-2"
                      onClick={() => handleOpenAddKategori('penerimaan')}
                    >
                      <Plus className="h-4 w-4" />
                      Tambah
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {/* Default categories */}
                    {defaultKategoriPenerimaan.map(([key, label]) => (
                      <div 
                        key={key}
                        className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200"
                      >
                        <span className="font-medium text-green-800">{label}</span>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Lock className="h-4 w-4" />
                          <span className="text-xs">Default</span>
                        </div>
                      </div>
                    ))}
                    
                    {/* Custom categories */}
                    {kategoriPenerimaanCustom.map((kategori) => (
                      <div 
                        key={kategori.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-green-100 border border-green-300"
                      >
                        <span className="font-medium text-green-800">{kategori.nama}</span>
                        <div className="flex gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                            onClick={() => handleOpenEditKategori(kategori)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-100"
                            onClick={() => handleDeleteKategori(kategori.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Kategori Pengeluaran */}
              <Card className="shadow-card">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-red-600">Kategori Pengeluaran</CardTitle>
                      <CardDescription>Kelola kategori untuk transaksi penyaluran</CardDescription>
                    </div>
                    <Button 
                      size="sm" 
                      className="gap-2"
                      onClick={() => handleOpenAddKategori('penyaluran')}
                    >
                      <Plus className="h-4 w-4" />
                      Tambah
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {/* Default categories */}
                    {defaultKategoriPenyaluran.map(([key, label]) => (
                      <div 
                        key={key}
                        className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200"
                      >
                        <span className="font-medium text-red-800">{label}</span>
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Lock className="h-4 w-4" />
                          <span className="text-xs">Default</span>
                        </div>
                      </div>
                    ))}
                    
                    {/* Custom categories */}
                    {kategoriPenyaluranCustom.map((kategori) => (
                      <div 
                        key={kategori.id}
                        className="flex items-center justify-between p-3 rounded-lg bg-red-100 border border-red-300"
                      >
                        <span className="font-medium text-red-800">{kategori.nama}</span>
                        <div className="flex gap-2">
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                            onClick={() => handleOpenEditKategori(kategori)}
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button 
                            variant="ghost" 
                            size="icon"
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-100"
                            onClick={() => handleDeleteKategori(kategori.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Dialog Tambah/Edit Kategori */}
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingKategori ? 'Edit Kategori' : 'Tambah Kategori'}
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="kategoriNama">Nama Kategori</Label>
                <Input
                  id="kategoriNama"
                  value={kategoriNama}
                  onChange={(e) => setKategoriNama(e.target.value)}
                  placeholder="Masukkan nama kategori"
                />
              </div>
              <div className="space-y-2">
                <Label>Jenis Transaksi</Label>
                <Select value={kategoriJenis} onValueChange={(v) => setKategoriJenis(v as 'penerimaan' | 'penyaluran')}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="penerimaan">Pemasukan (Penerimaan)</SelectItem>
                    <SelectItem value="penyaluran">Pengeluaran (Penyaluran)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleSaveKategori}>
                {editingKategori ? 'Simpan Perubahan' : 'Tambah Kategori'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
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
