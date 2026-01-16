import { useState, useCallback, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { KATEGORI_PENERIMAAN_LABELS, KATEGORI_PENYALURAN_LABELS, KategoriPenerimaan, KategoriPenyaluran } from '@/types/lazisnu';
import { toast } from 'sonner';

export interface KategoriItem {
  id: string;
  nama: string;
  jenis: 'penerimaan' | 'penyaluran';
  isDefault?: boolean;
  isDeleted?: boolean;
}

const LOCAL_DELETED_KEY = 'lazisnu_deleted_default_kategori';

// Get deleted default categories from localStorage
function getDeletedDefaults(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  const stored = localStorage.getItem(LOCAL_DELETED_KEY);
  if (stored) return new Set(JSON.parse(stored));
  return new Set();
}

function saveDeletedDefaults(ids: Set<string>) {
  localStorage.setItem(LOCAL_DELETED_KEY, JSON.stringify([...ids]));
}

export function useCloudKategori() {
  const [kategoriList, setKategoriList] = useState<KategoriItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch categories from database + merge with defaults
  const fetchKategori = useCallback(async () => {
    setIsLoading(true);

    try {
      // Get custom categories from database
      const { data: customKategori, error } = await supabase
        .from('kategori_custom')
        .select('*')
        .order('nama', { ascending: true });

      if (error) {
        console.error('Error fetching kategori:', error);
      }

      const deletedDefaults = getDeletedDefaults();

      // Build default categories
      const defaults: KategoriItem[] = [];
      
      Object.entries(KATEGORI_PENERIMAAN_LABELS).forEach(([key, label]) => {
        if (!deletedDefaults.has(key)) {
          defaults.push({
            id: key,
            nama: label,
            jenis: 'penerimaan',
            isDefault: true,
          });
        }
      });

      Object.entries(KATEGORI_PENYALURAN_LABELS).forEach(([key, label]) => {
        if (!deletedDefaults.has(key)) {
          defaults.push({
            id: key,
            nama: label,
            jenis: 'penyaluran',
            isDefault: true,
          });
        }
      });

      // Merge custom categories
      const custom: KategoriItem[] = (customKategori || []).map((k) => ({
        id: k.id,
        nama: k.nama,
        jenis: k.jenis as 'penerimaan' | 'penyaluran',
        isDefault: false,
      }));

      setKategoriList([...defaults, ...custom]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchKategori();
  }, [fetchKategori]);

  // Add custom category
  const addKategori = useCallback(async (nama: string, jenis: 'penerimaan' | 'penyaluran') => {
    const { error } = await supabase
      .from('kategori_custom')
      .insert({ nama, jenis });

    if (error) {
      if (error.code === '23505') {
        toast.error('Kategori dengan nama ini sudah ada');
      } else {
        console.error('Error adding kategori:', error);
        toast.error('Gagal menambah kategori');
      }
      return false;
    }

    toast.success('Kategori berhasil ditambahkan');
    fetchKategori();
    return true;
  }, [fetchKategori]);

  // Update category
  const updateKategori = useCallback(async (id: string, nama: string, isDefault: boolean) => {
    if (isDefault) {
      // For default categories, we store the override locally
      // This is a simplified approach - for complex needs, could use a separate table
      toast.info('Kategori default tidak bisa diubah namanya');
      return false;
    }

    const { error } = await supabase
      .from('kategori_custom')
      .update({ nama })
      .eq('id', id);

    if (error) {
      console.error('Error updating kategori:', error);
      toast.error('Gagal mengubah kategori');
      return false;
    }

    toast.success('Kategori berhasil diubah');
    fetchKategori();
    return true;
  }, [fetchKategori]);

  // Delete category
  const deleteKategori = useCallback(async (id: string, isDefault: boolean) => {
    if (isDefault) {
      // Mark default as deleted locally
      const deleted = getDeletedDefaults();
      deleted.add(id);
      saveDeletedDefaults(deleted);
      toast.success('Kategori berhasil dihapus');
      fetchKategori();
      return true;
    }

    const { error } = await supabase
      .from('kategori_custom')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('Error deleting kategori:', error);
      toast.error('Gagal menghapus kategori');
      return false;
    }

    toast.success('Kategori berhasil dihapus');
    fetchKategori();
    return true;
  }, [fetchKategori]);

  // Restore deleted default
  const restoreDefault = useCallback((id: string) => {
    const deleted = getDeletedDefaults();
    deleted.delete(id);
    saveDeletedDefaults(deleted);
    fetchKategori();
  }, [fetchKategori]);

  // Get categories by jenis for forms
  const getByJenis = useCallback((jenis: 'penerimaan' | 'penyaluran') => {
    return kategoriList
      .filter((k) => k.jenis === jenis)
      .map((k) => ({ value: k.id, label: k.nama }));
  }, [kategoriList]);

  // Get label for a category id
  const getLabel = useCallback((id: string): string => {
    const found = kategoriList.find((k) => k.id === id);
    if (found) return found.nama;

    // Fallback
    if (id in KATEGORI_PENERIMAAN_LABELS) {
      return KATEGORI_PENERIMAAN_LABELS[id as KategoriPenerimaan];
    }
    if (id in KATEGORI_PENYALURAN_LABELS) {
      return KATEGORI_PENYALURAN_LABELS[id as KategoriPenyaluran];
    }

    return id;
  }, [kategoriList]);

  return {
    kategoriList,
    isLoading,
    addKategori,
    updateKategori,
    deleteKategori,
    restoreDefault,
    getByJenis,
    getLabel,
    refetch: fetchKategori,
  };
}
