import { useState, useCallback, useMemo } from 'react';
import { Transaksi, LaporanBulanan, RingkasanKeuangan, DataLazisnu, Pengurus } from '@/types/lazisnu';
import { hitungRingkasan, generateId } from '@/lib/lazisnu-utils';

const STORAGE_KEY = 'lazisnu_data_v2';
const OLD_STORAGE_KEY = 'lazisnu_data';

function getMonthKey(bulan: number, tahun: number): string {
  return `${tahun}-${String(bulan).padStart(2, '0')}`;
}

function parseMonthKey(key: string): { bulan: number; tahun: number } {
  const [tahun, bulan] = key.split('-');
  return { bulan: parseInt(bulan), tahun: parseInt(tahun) };
}

function getDefaultPengurus(): Pengurus {
  return {
    ketua: '',
    noHpKetua: '',
    sekretaris: '',
    manajerKeuangan: '',
  };
}

function migrateOldData(): DataLazisnu | null {
  if (typeof window === 'undefined') return null;
  
  const oldData = localStorage.getItem(OLD_STORAGE_KEY);
  if (!oldData) return null;
  
  try {
    const data = JSON.parse(oldData);
    const monthKey = getMonthKey(data.bulan, data.tahun);
    
    const migratedData: DataLazisnu = {
      laporanBulanan: {
        [monthKey]: {
          bulan: data.bulan,
          tahun: data.tahun,
          saldoAwal: data.saldoAwal || 0,
          transaksi: data.transaksi?.map((t: any) => ({
            ...t,
            tanggal: new Date(t.tanggal),
          })) || [],
          upzisNama: data.upzisNama || 'UPZIS/JPZIS NU CARE LAZISNU',
          namaRanting: data.namaRanting || '',
          pengurus: data.pengurus || getDefaultPengurus(),
        },
      },
      upzisNama: data.upzisNama || 'UPZIS/JPZIS NU CARE LAZISNU',
      pengurus: data.pengurus || getDefaultPengurus(),
    };
    
    // Save migrated data and remove old data
    localStorage.setItem(STORAGE_KEY, JSON.stringify(migratedData));
    localStorage.removeItem(OLD_STORAGE_KEY);
    
    return migratedData;
  } catch {
    return null;
  }
}

function loadFromStorage(): DataLazisnu {
  if (typeof window === 'undefined') {
    return getDefaultData();
  }
  
  // Try new storage first
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const data = JSON.parse(stored);
      // Convert date strings back to Date objects
      Object.keys(data.laporanBulanan).forEach((key) => {
        data.laporanBulanan[key].transaksi = data.laporanBulanan[key].transaksi?.map((t: any) => ({
          ...t,
          tanggal: new Date(t.tanggal),
        })) || [];
      });
      return data;
    } catch {
      return getDefaultData();
    }
  }
  
  // Try migrating old data
  const migratedData = migrateOldData();
  if (migratedData) {
    return migratedData;
  }
  
  return getDefaultData();
}

function getDefaultData(): DataLazisnu {
  return {
    laporanBulanan: {},
    upzisNama: 'UPZIS/JPZIS NU CARE LAZISNU',
    pengurus: getDefaultPengurus(),
  };
}

function saveToStorage(data: DataLazisnu) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

// Calculate saldo awal based on previous months
function calculateSaldoAwal(data: DataLazisnu, bulan: number, tahun: number): number {
  const sortedKeys = Object.keys(data.laporanBulanan).sort();
  const currentKey = getMonthKey(bulan, tahun);
  
  let saldoAwal = 0;
  
  for (const key of sortedKeys) {
    if (key >= currentKey) break;
    
    const laporan = data.laporanBulanan[key];
    const ringkasan = hitungRingkasan(laporan.transaksi, laporan.saldoAwal);
    saldoAwal = ringkasan.saldoAkhir;
  }
  
  return saldoAwal;
}

export function useLazisnu() {
  const [data, setData] = useState<DataLazisnu>(loadFromStorage);
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return { bulan: now.getMonth() + 1, tahun: now.getFullYear() };
  });

  const monthKey = getMonthKey(currentMonth.bulan, currentMonth.tahun);

  // Get or create current month's laporan
  const laporan: LaporanBulanan = useMemo(() => {
    const existing = data.laporanBulanan[monthKey];
    if (existing) {
      // Recalculate saldo awal based on previous months
      const calculatedSaldoAwal = calculateSaldoAwal(data, currentMonth.bulan, currentMonth.tahun);
      return {
        ...existing,
        saldoAwal: calculatedSaldoAwal,
        upzisNama: data.upzisNama,
        namaRanting: existing.namaRanting || '',
        pengurus: data.pengurus,
      };
    }
    
    // Create new laporan for this month
    const saldoAwal = calculateSaldoAwal(data, currentMonth.bulan, currentMonth.tahun);
    return {
      bulan: currentMonth.bulan,
      tahun: currentMonth.tahun,
      saldoAwal,
      transaksi: [],
      upzisNama: data.upzisNama,
      namaRanting: '',
      pengurus: data.pengurus,
    };
  }, [data, monthKey, currentMonth.bulan, currentMonth.tahun]);

  const availableMonths = useMemo(() => {
    return Object.keys(data.laporanBulanan).sort();
  }, [data.laporanBulanan]);

  const updateLaporan = useCallback((updates: Partial<LaporanBulanan>) => {
    setData((prev) => {
      const currentKey = getMonthKey(currentMonth.bulan, currentMonth.tahun);
      const existingLaporan = prev.laporanBulanan[currentKey] || {
        bulan: currentMonth.bulan,
        tahun: currentMonth.tahun,
        saldoAwal: 0,
        transaksi: [],
        upzisNama: prev.upzisNama,
        namaRanting: '',
        pengurus: prev.pengurus,
      };
      
      const newData = {
        ...prev,
        laporanBulanan: {
          ...prev.laporanBulanan,
          [currentKey]: {
            ...existingLaporan,
            ...updates,
          },
        },
        // Also update global settings if they're changed
        upzisNama: updates.upzisNama || prev.upzisNama,
        pengurus: updates.pengurus || prev.pengurus,
      };
      
      saveToStorage(newData);
      return newData;
    });
  }, [currentMonth.bulan, currentMonth.tahun]);

  const reloadLaporan = useCallback(() => {
    setData(loadFromStorage());
  }, []);

  const tambahTransaksi = useCallback((transaksi: Omit<Transaksi, 'id'>) => {
    const newTransaksi: Transaksi = {
      ...transaksi,
      id: generateId(),
    };
    
    setData((prev) => {
      const currentKey = getMonthKey(currentMonth.bulan, currentMonth.tahun);
      const existingLaporan = prev.laporanBulanan[currentKey] || {
        bulan: currentMonth.bulan,
        tahun: currentMonth.tahun,
        saldoAwal: calculateSaldoAwal(prev, currentMonth.bulan, currentMonth.tahun),
        transaksi: [],
        upzisNama: prev.upzisNama,
        namaRanting: '',
        pengurus: prev.pengurus,
      };
      
      const newData = {
        ...prev,
        laporanBulanan: {
          ...prev.laporanBulanan,
          [currentKey]: {
            ...existingLaporan,
            transaksi: [...existingLaporan.transaksi, newTransaksi],
          },
        },
      };
      
      saveToStorage(newData);
      return newData;
    });
  }, [currentMonth.bulan, currentMonth.tahun]);

  const hapusTransaksi = useCallback((id: string) => {
    setData((prev) => {
      const currentKey = getMonthKey(currentMonth.bulan, currentMonth.tahun);
      const existingLaporan = prev.laporanBulanan[currentKey];
      if (!existingLaporan) return prev;
      
      const newData = {
        ...prev,
        laporanBulanan: {
          ...prev.laporanBulanan,
          [currentKey]: {
            ...existingLaporan,
            transaksi: existingLaporan.transaksi.filter((t) => t.id !== id),
          },
        },
      };
      
      saveToStorage(newData);
      return newData;
    });
  }, [currentMonth.bulan, currentMonth.tahun]);

  const editTransaksi = useCallback((id: string, updates: Partial<Omit<Transaksi, 'id'>>) => {
    setData((prev) => {
      const currentKey = getMonthKey(currentMonth.bulan, currentMonth.tahun);
      const existingLaporan = prev.laporanBulanan[currentKey];
      if (!existingLaporan) return prev;
      
      const newData = {
        ...prev,
        laporanBulanan: {
          ...prev.laporanBulanan,
          [currentKey]: {
            ...existingLaporan,
            transaksi: existingLaporan.transaksi.map((t) =>
              t.id === id ? { ...t, ...updates } : t
            ),
          },
        },
      };
      
      saveToStorage(newData);
      return newData;
    });
  }, [currentMonth.bulan, currentMonth.tahun]);

  const ringkasan: RingkasanKeuangan = useMemo(
    () => hitungRingkasan(laporan.transaksi, laporan.saldoAwal),
    [laporan.transaksi, laporan.saldoAwal]
  );

  const resetData = useCallback(() => {
    const defaultData = getDefaultData();
    setData(defaultData);
    saveToStorage(defaultData);
  }, []);

  const changeMonth = useCallback((bulan: number, tahun: number) => {
    setCurrentMonth({ bulan, tahun });
  }, []);

  return {
    laporan,
    ringkasan,
    currentMonth,
    availableMonths,
    updateLaporan,
    reloadLaporan,
    tambahTransaksi,
    hapusTransaksi,
    editTransaksi,
    resetData,
    changeMonth,
  };
}
