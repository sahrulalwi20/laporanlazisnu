import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Transaksi, LaporanBulanan, RingkasanKeuangan, Pengurus } from '@/types/lazisnu';
import { hitungRingkasan } from '@/lib/lazisnu-utils';
import { toast } from 'sonner';

function getMonthKey(bulan: number, tahun: number): string {
  return `${tahun}-${String(bulan).padStart(2, '0')}`;
}

function getDefaultPengurus(): Pengurus {
  return {
    ketua: '',
    noHpKetua: '',
    sekretaris: '',
    manajerKeuangan: '',
  };
}

export function useCloudData() {
  const [isLoading, setIsLoading] = useState(true);
  const [laporan, setLaporan] = useState<LaporanBulanan | null>(null);
  const [availableMonths, setAvailableMonths] = useState<string[]>([]);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return { bulan: now.getMonth() + 1, tahun: now.getFullYear() };
  });

  const monthKey = getMonthKey(currentMonth.bulan, currentMonth.tahun);

  // Fetch available months
  const fetchAvailableMonths = useCallback(async () => {
    const { data, error } = await supabase
      .from('laporan_bulanan')
      .select('bulan')
      .order('bulan', { ascending: true });

    if (error) {
      console.error('Error fetching available months:', error);
      return;
    }

    setAvailableMonths(data?.map((d) => d.bulan) || []);
  }, []);

  // Calculate saldo awal from previous month
  // For January 2026 (awal tahun buku), use manual value from database
  const calculateSaldoAwal = useCallback(async (bulan: number, tahun: number): Promise<number | null> => {
    const currentKey = getMonthKey(bulan, tahun);
    
    // For January 2026 (first fiscal month), return null to use manual value
    if (currentKey === '2026-01') {
      console.log('January 2026 detected - using manual saldo_awal from database');
      return null; // Use whatever is set in database
    }
    
    // Get previous month
    const { data: allMonths } = await supabase
      .from('laporan_bulanan')
      .select('id, bulan, saldo_awal')
      .lt('bulan', currentKey)
      .order('bulan', { ascending: false })
      .limit(1);

    if (!allMonths || allMonths.length === 0) return 0;

    const prevMonth = allMonths[0];
    console.log('Previous month for saldo calculation:', prevMonth.bulan, 'saldo_awal:', prevMonth.saldo_awal);
    
    // Get transactions for previous month
    const { data: transactions } = await supabase
      .from('transaksi')
      .select('jenis, jumlah')
      .eq('laporan_id', prevMonth.id);

    if (!transactions) return Number(prevMonth.saldo_awal) || 0;

    const totalPenerimaan = transactions
      .filter((t) => t.jenis === 'penerimaan')
      .reduce((sum, t) => sum + Number(t.jumlah), 0);
    
    const totalPenyaluran = transactions
      .filter((t) => t.jenis === 'penyaluran')
      .reduce((sum, t) => sum + Number(t.jumlah), 0);

    const calculated = Number(prevMonth.saldo_awal) + totalPenerimaan - totalPenyaluran;
    console.log('Calculated saldo_awal for', currentKey, ':', calculated);
    return calculated;
  }, []);

  // Fetch laporan for current month
  const fetchLaporan = useCallback(async () => {
    setIsLoading(true);

    try {
      // Check if month exists
      let { data: existing } = await supabase
        .from('laporan_bulanan')
        .select('*')
        .eq('bulan', monthKey)
        .maybeSingle();

      // Calculate saldo awal from previous month
      // Returns null for January 2026 (use manual value)
      const calculatedSaldoAwal = await calculateSaldoAwal(currentMonth.bulan, currentMonth.tahun);

      if (!existing) {
        // Create new month record
        const { data: newLaporan, error: createError } = await supabase
          .from('laporan_bulanan')
          .insert({
            bulan: monthKey,
            saldo_awal: calculatedSaldoAwal ?? 0,
          })
          .select()
          .single();

        if (createError) {
          console.error('Error creating laporan:', createError);
          toast.error('Gagal membuat laporan bulan ini');
          setIsLoading(false);
          return;
        }

        existing = newLaporan;
        fetchAvailableMonths();
      } else if (calculatedSaldoAwal !== null) {
        // Update saldo awal only for non-January 2026 months
        if (Number(existing.saldo_awal) !== calculatedSaldoAwal) {
          await supabase
            .from('laporan_bulanan')
            .update({ saldo_awal: calculatedSaldoAwal })
            .eq('id', existing.id);
          existing.saldo_awal = calculatedSaldoAwal;
        }
      }

      // Fetch transactions for this month
      const { data: transactions, error: transError } = await supabase
        .from('transaksi')
        .select('*')
        .eq('laporan_id', existing.id)
        .order('tanggal', { ascending: true });

      if (transError) {
        console.error('Error fetching transactions:', transError);
      }

      const transaksiList: Transaksi[] = (transactions || []).map((t) => ({
        id: t.id,
        tanggal: new Date(t.tanggal),
        keterangan: t.uraian,
        total: Number(t.jumlah),
        jenis: t.jenis as 'penerimaan' | 'penyaluran',
        kategori: t.kategori as any,
      }));

      setLaporan({
        bulan: currentMonth.bulan,
        tahun: currentMonth.tahun,
        saldoAwal: Number(existing.saldo_awal),
        transaksi: transaksiList,
        upzisNama: existing.nama_upzis || 'UPZIS/JPZIS NU CARE LAZISNU',
        namaRanting: existing.nama_ranting || '',
        pengurus: {
          ketua: existing.nama_ketua || '',
          noHpKetua: existing.no_hp_ketua || '',
          sekretaris: existing.nama_sekretaris || '',
          manajerKeuangan: existing.nama_manajer_keuangan || '',
        },
      });
    } catch (error) {
      console.error('Error in fetchLaporan:', error);
      toast.error('Gagal memuat data laporan');
    } finally {
      setIsLoading(false);
    }
  }, [monthKey, currentMonth.bulan, currentMonth.tahun, calculateSaldoAwal, fetchAvailableMonths]);

  // Initial load
  useEffect(() => {
    fetchAvailableMonths();
  }, [fetchAvailableMonths]);

  useEffect(() => {
    fetchLaporan();
  }, [fetchLaporan]);

  // Add transaction
  const tambahTransaksi = useCallback(async (transaksi: Omit<Transaksi, 'id'>) => {
    // Get laporan_id for current month
    const { data: laporanData } = await supabase
      .from('laporan_bulanan')
      .select('id')
      .eq('bulan', monthKey)
      .single();

    if (!laporanData) {
      toast.error('Laporan bulan ini tidak ditemukan');
      return;
    }

    const { error } = await supabase
      .from('transaksi')
      .insert({
        laporan_id: laporanData.id,
        tanggal: transaksi.tanggal.toISOString().split('T')[0],
        uraian: transaksi.keterangan,
        jenis: transaksi.jenis,
        kategori: transaksi.kategori,
        jumlah: transaksi.total,
      });

    if (error) {
      console.error('Error adding transaction:', error);
      toast.error('Gagal menambah transaksi');
      return;
    }

    toast.success('Transaksi berhasil ditambahkan');
    fetchLaporan();
  }, [monthKey, fetchLaporan]);

  // Delete transaction
  const hapusTransaksi = useCallback(async (id: string) => {
    const { error } = await supabase
      .from('transaksi')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting transaction:', error);
      toast.error('Gagal menghapus transaksi');
      return;
    }

    toast.success('Transaksi berhasil dihapus');
    fetchLaporan();
  }, [fetchLaporan]);

  // Edit transaction
  const editTransaksi = useCallback(async (id: string, updates: Partial<Omit<Transaksi, 'id'>>) => {
    const updateData: Record<string, unknown> = {};
    
    if (updates.tanggal) updateData.tanggal = updates.tanggal.toISOString().split('T')[0];
    if (updates.keterangan) updateData.uraian = updates.keterangan;
    if (updates.jenis) updateData.jenis = updates.jenis;
    if (updates.kategori) updateData.kategori = updates.kategori;
    if (updates.total !== undefined) updateData.jumlah = updates.total;

    const { error } = await supabase
      .from('transaksi')
      .update(updateData)
      .eq('id', id);

    if (error) {
      console.error('Error updating transaction:', error);
      toast.error('Gagal mengubah transaksi');
      return;
    }

    toast.success('Transaksi berhasil diubah');
    fetchLaporan();
  }, [fetchLaporan]);

  // Update laporan info
  const updateLaporan = useCallback(async (updates: Partial<LaporanBulanan>) => {
    const updateData: Record<string, unknown> = {};
    
    if (updates.upzisNama) updateData.nama_upzis = updates.upzisNama;

    if (Object.keys(updateData).length > 0) {
      const { error } = await supabase
        .from('laporan_bulanan')
        .update(updateData)
        .eq('bulan', monthKey);

      if (error) {
        console.error('Error updating laporan:', error);
        toast.error('Gagal mengubah laporan');
        return;
      }
    }

    fetchLaporan();
  }, [monthKey, fetchLaporan]);

  // Change month
  const changeMonth = useCallback((bulan: number, tahun: number) => {
    setCurrentMonth({ bulan, tahun });
  }, []);

  // Calculate ringkasan
  const ringkasan: RingkasanKeuangan = laporan
    ? hitungRingkasan(laporan.transaksi, laporan.saldoAwal)
    : {
        totalPenerimaan: 0,
        totalPenyaluran: 0,
        saldoAkhir: 0,
        penerimaanPerKategori: {} as any,
        penyaluranPerKategori: {} as any,
      };

  // Default laporan for loading state
  const defaultLaporan: LaporanBulanan = {
    bulan: currentMonth.bulan,
    tahun: currentMonth.tahun,
    saldoAwal: 0,
    transaksi: [],
    upzisNama: 'UPZIS/JPZIS NU CARE LAZISNU',
    namaRanting: '',
    pengurus: getDefaultPengurus(),
  };

  return {
    laporan: laporan || defaultLaporan,
    ringkasan,
    currentMonth,
    availableMonths,
    isLoading,
    updateLaporan,
    reloadLaporan: fetchLaporan,
    tambahTransaksi,
    hapusTransaksi,
    editTransaksi,
    changeMonth,
  };
}
