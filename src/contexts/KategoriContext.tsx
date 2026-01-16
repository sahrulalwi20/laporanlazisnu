import { createContext, useContext, ReactNode } from 'react';
import { useCloudKategori, KategoriItem } from '@/hooks/useCloudKategori';

// Re-export for consumers
export type { KategoriItem };

interface KategoriContextType {
  kategoriList: KategoriItem[];
  isLoading: boolean;
  addKategori: (nama: string, jenis: 'penerimaan' | 'penyaluran') => Promise<boolean>;
  updateKategori: (id: string, nama: string, isDefault: boolean) => Promise<boolean>;
  deleteKategori: (id: string, isDefault: boolean) => Promise<boolean>;
  restoreDefault: (id: string) => void;
  getByJenis: (jenis: 'penerimaan' | 'penyaluran') => Array<{ value: string; label: string }>;
  getLabel: (id: string) => string;
  refetch: () => Promise<void>;
}

const KategoriContext = createContext<KategoriContextType | null>(null);

export function KategoriProvider({ children }: { children: ReactNode }) {
  const kategoriData = useCloudKategori();

  return (
    <KategoriContext.Provider value={kategoriData}>
      {children}
    </KategoriContext.Provider>
  );
}

export function useKategori() {
  const context = useContext(KategoriContext);
  if (!context) {
    throw new Error('useKategori must be used within a KategoriProvider');
  }
  return context;
}
