import { useState, useEffect } from 'react';
import { ArrowLeft, Settings, Save, FileText, Tags, Plus, Pencil, Trash2, Loader2, Lock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Header } from '@/components/lazisnu/Header';
import { useKategori, KategoriItem } from '@/contexts/KategoriContext';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { CopyButton } from '@/components/lazisnu/CopyButton';

const Pengaturan = () => {
  const { kategoriList, isLoading: kategoriLoading, addKategori, updateKategori, deleteKategori } = useKategori();
  const { updatePassword } = useAuth();
  
  // Pengaturan Laporan from cloud
  const [isLoadingLaporan, setIsLoadingLaporan] = useState(true);
  const [upzisNama, setUpzisNama] = useState('UPZIS/JPZIS NU CARE LAZISNU');
  const [namaRanting, setNamaRanting] = useState('');
  const [desa, setDesa] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [kabupaten, setKabupaten] = useState('');

  // Saldo Awal untuk Januari 2026 (awal tahun buku)
  const [saldoAwal, setSaldoAwal] = useState<number>(0);

  // Pengurus
  const [namaKetua, setNamaKetua] = useState('');
  const [noHpKetua, setNoHpKetua] = useState('');
  const [namaSekretaris, setNamaSekretaris] = useState('');
  const [namaManajerKeuangan, setNamaManajerKeuangan] = useState('');

  // Password change
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  // Kategori Dialog
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingKategori, setEditingKategori] = useState<KategoriItem | null>(null);
  const [kategoriNama, setKategoriNama] = useState('');
  const [kategoriJenis, setKategoriJenis] = useState<'penerimaan' | 'penyaluran'>('penerimaan');
  const [isSaving, setIsSaving] = useState(false);

  // Load current month's laporan data
  useEffect(() => {
    async function loadLaporanData() {
      const now = new Date();
      const currentMonth = now.getMonth() + 1;
      const currentYear = now.getFullYear();
      const monthKey = `${currentYear}-${String(currentMonth).padStart(2, '0')}`;
      
      // Load current month data for general settings
      const { data } = await supabase
        .from('laporan_bulanan')
        .select('*')
        .eq('bulan', monthKey)
        .maybeSingle();

      if (data) {
        setUpzisNama(data.nama_upzis || 'UPZIS/JPZIS NU CARE LAZISNU');
        setNamaRanting(data.nama_ranting || '');
        setDesa(data.desa || '');
        setKecamatan(data.kecamatan || '');
        setKabupaten(data.kabupaten || '');
        setNamaKetua((data as any).nama_ketua || '');
        setNoHpKetua((data as any).no_hp_ketua || '');
        setNamaSekretaris((data as any).nama_sekretaris || '');
        setNamaManajerKeuangan((data as any).nama_manajer_keuangan || '');
      }

      // Always load saldo awal from January 2026 (awal tahun buku)
      const { data: jan2026Data } = await supabase
        .from('laporan_bulanan')
        .select('saldo_awal')
        .eq('bulan', '2026-01')
        .maybeSingle();
      
      if (jan2026Data) {
        setSaldoAwal(Number(jan2026Data.saldo_awal) || 0);
      }

      setIsLoadingLaporan(false);
    }
    
    loadLaporanData();
  }, []);

  const handleSaveLaporan = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    
    try {
      const now = new Date();
      const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      
      // Check if month exists
      const { data: existing } = await supabase
        .from('laporan_bulanan')
        .select('id')
        .eq('bulan', monthKey)
        .maybeSingle();

      // Build update/insert data for current month
      const baseData = {
        nama_upzis: upzisNama,
        nama_ranting: namaRanting,
        desa,
        kecamatan,
        kabupaten,
        nama_ketua: namaKetua,
        no_hp_ketua: noHpKetua,
        nama_sekretaris: namaSekretaris,
        nama_manajer_keuangan: namaManajerKeuangan,
      };

      if (existing) {
        // Update existing
        await supabase
          .from('laporan_bulanan')
          .update(baseData as any)
          .eq('id', existing.id);
      } else {
        // Create new
        await supabase
          .from('laporan_bulanan')
          .insert({
            bulan: monthKey,
            ...baseData,
            saldo_awal: 0,
          } as any);
      }

      // Save saldo awal to January 2026 record
      const { data: jan2026, error: jan2026Error } = await supabase
        .from('laporan_bulanan')
        .select('id')
        .eq('bulan', '2026-01')
        .maybeSingle();

      if (jan2026Error) {
        console.error('Error fetching January 2026:', jan2026Error);
      }

      if (jan2026) {
        const { error: updateError } = await supabase
          .from('laporan_bulanan')
          .update({ saldo_awal: saldoAwal })
          .eq('id', jan2026.id);
        
        if (updateError) {
          console.error('Error updating saldo awal January 2026:', updateError);
          toast.error('Gagal menyimpan saldo awal');
          return;
        }
        console.log('Saldo awal January 2026 updated to:', saldoAwal);
      } else {
        const { error: insertError } = await supabase
          .from('laporan_bulanan')
          .insert({
            bulan: '2026-01',
            saldo_awal: saldoAwal,
          });
        
        if (insertError) {
          console.error('Error creating January 2026:', insertError);
          toast.error('Gagal membuat record Januari 2026');
          return;
        }
        console.log('Created January 2026 with saldo_awal:', saldoAwal);
      }
      
      toast.success('Pengaturan laporan berhasil disimpan');
    } catch (error) {
      console.error('Error saving laporan:', error);
      toast.error('Gagal menyimpan pengaturan');
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword.length < 6) {
      toast.error('Password baru minimal 6 karakter');
      return;
    }
    
    if (newPassword !== confirmPassword) {
      toast.error('Konfirmasi password tidak cocok');
      return;
    }

    setIsChangingPassword(true);
    
    const { error } = await updatePassword(newPassword);
    
    if (error) {
      toast.error('Gagal mengubah password: ' + error.message);
    } else {
      toast.success('Password berhasil diubah');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    }
    
    setIsChangingPassword(false);
  };

  const handleOpenAddKategori = (jenis: 'penerimaan' | 'penyaluran') => {
    setEditingKategori(null);
    setKategoriNama('');
    setKategoriJenis(jenis);
    setIsDialogOpen(true);
  };

  const handleOpenEditKategori = (kategori: KategoriItem) => {
    setEditingKategori(kategori);
    setKategoriNama(kategori.nama);
    setKategoriJenis(kategori.jenis);
    setIsDialogOpen(true);
  };

  const handleSaveKategori = async () => {
    if (!kategoriNama.trim()) {
      toast.error('Nama kategori tidak boleh kosong');
      return;
    }

    setIsSaving(true);
    
    if (editingKategori) {
      await updateKategori(editingKategori.id, kategoriNama.trim(), editingKategori.isDefault || false);
    } else {
      await addKategori(kategoriNama.trim(), kategoriJenis);
    }

    setIsSaving(false);
    setIsDialogOpen(false);
    setKategoriNama('');
    setEditingKategori(null);
  };

  const handleDeleteKategori = async (kategori: KategoriItem) => {
    await deleteKategori(kategori.id, kategori.isDefault || false);
  };

  const kategoriPenerimaan = kategoriList.filter(k => k.jenis === 'penerimaan');
  const kategoriPenyaluran = kategoriList.filter(k => k.jenis === 'penyaluran');

  if (isLoadingLaporan) {
    return (
      <div className="min-h-screen gradient-hero">
        <Header upzisNama="UPZIS/JPZIS NU CARE LAZISNU" />
        <main className="container py-8">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center space-y-4">
              <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
              <p className="text-muted-foreground">Memuat pengaturan...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen gradient-hero">
      <Header upzisNama={upzisNama} />
      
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
              <p className="text-muted-foreground">Kelola pengaturan laporan dan kategori transaksi</p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="laporan" className="max-w-3xl">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="laporan" className="gap-2">
              <FileText className="h-4 w-4" />
              <span className="hidden sm:inline">Laporan</span>
            </TabsTrigger>
            <TabsTrigger value="kategori" className="gap-2">
              <Tags className="h-4 w-4" />
              <span className="hidden sm:inline">Kategori</span>
            </TabsTrigger>
            <TabsTrigger value="keamanan" className="gap-2">
              <Lock className="h-4 w-4" />
              <span className="hidden sm:inline">Keamanan</span>
            </TabsTrigger>
          </TabsList>

          {/* Tab Pengaturan Laporan */}
          <TabsContent value="laporan">
            <form onSubmit={handleSaveLaporan}>
              <Card className="shadow-card">
                <CardHeader>
                  <CardTitle>Pengaturan Laporan</CardTitle>
                  <CardDescription>Atur informasi organisasi yang akan ditampilkan di laporan</CardDescription>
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

                  <div className="space-y-2">
                    <Label htmlFor="namaRanting">Nama Ranting</Label>
                    <Input
                      id="namaRanting"
                      value={namaRanting}
                      onChange={(e) => setNamaRanting(e.target.value)}
                      placeholder="Nama Ranting"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="desa">Desa/Kelurahan</Label>
                      <Input
                        id="desa"
                        value={desa}
                        onChange={(e) => setDesa(e.target.value)}
                        placeholder="Nama Desa"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="kecamatan">Kecamatan</Label>
                      <Input
                        id="kecamatan"
                        value={kecamatan}
                        onChange={(e) => setKecamatan(e.target.value)}
                        placeholder="Nama Kecamatan"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="kabupaten">Kabupaten/Kota</Label>
                      <Input
                        id="kabupaten"
                        value={kabupaten}
                        onChange={(e) => setKabupaten(e.target.value)}
                        placeholder="Nama Kabupaten"
                      />
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-4 text-amber-700">Saldo Awal Tahun 2026</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      Masukkan saldo awal untuk memulai pencatatan keuangan tahun 2026. 
                      Untuk bulan-bulan berikutnya, saldo awal akan dihitung otomatis dari saldo akhir bulan sebelumnya.
                    </p>
                    <div className="space-y-2">
                      <Label htmlFor="saldoAwal">Saldo Awal (Rp)</Label>
                      <div className="flex gap-1">
                        <Input
                          id="saldoAwal"
                          type="number"
                          value={saldoAwal}
                          onChange={(e) => setSaldoAwal(Number(e.target.value) || 0)}
                          placeholder="0"
                          min={0}
                        />
                        <CopyButton value={saldoAwal} successMessage="Saldo awal disalin" />
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t">
                    <h4 className="font-medium mb-4">Data Pengurus</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="namaKetua">Nama Ketua</Label>
                        <div className="flex gap-1">
                          <Input
                            id="namaKetua"
                            value={namaKetua}
                            onChange={(e) => setNamaKetua(e.target.value)}
                            placeholder="Nama Ketua"
                          />
                          <CopyButton value={namaKetua} successMessage="Nama Ketua disalin" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="noHpKetua">No. HP Ketua</Label>
                        <div className="flex gap-1">
                          <Input
                            id="noHpKetua"
                            value={noHpKetua}
                            onChange={(e) => setNoHpKetua(e.target.value)}
                            placeholder="08xxxxxxxxxx"
                          />
                          <CopyButton value={noHpKetua} successMessage="No. HP Ketua disalin" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="namaSekretaris">Nama Sekretaris</Label>
                        <div className="flex gap-1">
                          <Input
                            id="namaSekretaris"
                            value={namaSekretaris}
                            onChange={(e) => setNamaSekretaris(e.target.value)}
                            placeholder="Nama Sekretaris"
                          />
                          <CopyButton value={namaSekretaris} successMessage="Nama Sekretaris disalin" />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="namaManajerKeuangan">Nama Manajer Keuangan</Label>
                        <div className="flex gap-1">
                          <Input
                            id="namaManajerKeuangan"
                            value={namaManajerKeuangan}
                            onChange={(e) => setNamaManajerKeuangan(e.target.value)}
                            placeholder="Nama Manajer Keuangan"
                          />
                          <CopyButton value={namaManajerKeuangan} successMessage="Nama Manajer Keuangan disalin" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button type="submit" className="gap-2" disabled={isSaving}>
                      {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                      Simpan Pengaturan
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
                  {kategoriLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : kategoriPenerimaan.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Belum ada kategori pemasukan. Klik "Tambah" untuk menambahkan.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {kategoriPenerimaan.map((kategori) => (
                        <div 
                          key={kategori.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-green-50 border border-green-200"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-green-800">{kategori.nama}</span>
                            {kategori.isDefault && (
                              <span className="text-xs px-2 py-0.5 bg-green-200 text-green-700 rounded">Default</span>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {!kategori.isDefault && (
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                                onClick={() => handleOpenEditKategori(kategori)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            )}
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-100"
                              onClick={() => handleDeleteKategori(kategori)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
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
                  {kategoriLoading ? (
                    <div className="flex justify-center py-4">
                      <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                    </div>
                  ) : kategoriPenyaluran.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      Belum ada kategori pengeluaran. Klik "Tambah" untuk menambahkan.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {kategoriPenyaluran.map((kategori) => (
                        <div 
                          key={kategori.id}
                          className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-medium text-red-800">{kategori.nama}</span>
                            {kategori.isDefault && (
                              <span className="text-xs px-2 py-0.5 bg-red-200 text-red-700 rounded">Default</span>
                            )}
                          </div>
                          <div className="flex gap-2">
                            {!kategori.isDefault && (
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="h-8 w-8 text-blue-600 hover:text-blue-700 hover:bg-blue-100"
                                onClick={() => handleOpenEditKategori(kategori)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                            )}
                            <Button 
                              variant="ghost" 
                              size="icon"
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-100"
                              onClick={() => handleDeleteKategori(kategori)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab Keamanan */}
          <TabsContent value="keamanan">
            <Card className="shadow-card">
              <CardHeader>
                <CardTitle>Ganti Password</CardTitle>
                <CardDescription>Ubah password akun Anda untuk keamanan</CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleChangePassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="newPassword">Password Baru</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      required
                      minLength={6}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="confirmPassword">Konfirmasi Password Baru</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Ulangi password baru"
                      required
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <Button type="submit" className="gap-2" disabled={isChangingPassword}>
                      {isChangingPassword ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Lock className="h-4 w-4" />
                      )}
                      Ganti Password
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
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
              {!editingKategori && (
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
              )}
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Batal
              </Button>
              <Button onClick={handleSaveKategori} disabled={isSaving}>
                {isSaving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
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
