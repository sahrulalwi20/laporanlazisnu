import { useState, useCallback, useMemo } from 'react';
import { Transaksi, LaporanBulanan, RingkasanKeuangan } from '@/types/lazisnu';
import { hitungRingkasan, generateId } from '@/lib/lazisnu-utils';

const STORAGE_KEY = 'lazisnu_data';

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

function saveToStorage(data: LaporanBulanan) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useLazisnu() {
  const [laporan, setLaporan] = useState<LaporanBulanan>(loadFromStorage);

  const updateLaporan = useCallback((updates: Partial<LaporanBulanan>) => {
    setLaporan((prev) => {
      const newLaporan = { ...prev, ...updates };
      saveToStorage(newLaporan);
      return newLaporan;
    });
  }, []);

  const reloadLaporan = useCallback(() => {
    setLaporan(loadFromStorage());
  }, []);

  const tambahTransaksi = useCallback((transaksi: Omit<Transaksi, 'id'>) => {
    const newTransaksi: Transaksi = {
      ...transaksi,
      id: generateId(),
    };
    
    setLaporan((prev) => {
      const newLaporan = {
        ...prev,
        transaksi: [...prev.transaksi, newTransaksi],
      };
      saveToStorage(newLaporan);
      return newLaporan;
    });
  }, []);

  const hapusTransaksi = useCallback((id: string) => {
    setLaporan((prev) => {
      const newLaporan = {
        ...prev,
        transaksi: prev.transaksi.filter((t) => t.id !== id),
      };
      saveToStorage(newLaporan);
      return newLaporan;
    });
  }, []);

  const editTransaksi = useCallback((id: string, updates: Partial<Omit<Transaksi, 'id'>>) => {
    setLaporan((prev) => {
      const newLaporan = {
        ...prev,
        transaksi: prev.transaksi.map((t) =>
          t.id === id ? { ...t, ...updates } : t
        ),
      };
      saveToStorage(newLaporan);
      return newLaporan;
    });
  }, []);

  const ringkasan: RingkasanKeuangan = useMemo(
    () => hitungRingkasan(laporan.transaksi, laporan.saldoAwal),
    [laporan.transaksi, laporan.saldoAwal]
  );

  const resetData = useCallback(() => {
    const defaultLaporan = getDefaultLaporan();
    setLaporan(defaultLaporan);
    saveToStorage(defaultLaporan);
  }, []);

  return {
    laporan,
    ringkasan,
    updateLaporan,
    reloadLaporan,
    tambahTransaksi,
    hapusTransaksi,
    editTransaksi,
    resetData,
  };
}
