import { 
  KATEGORI_PENERIMAAN_LABELS, 
  KATEGORI_PENYALURAN_LABELS,
  KategoriPenerimaan,
  KategoriPenyaluran 
} from '@/types/lazisnu';

const KATEGORI_STORAGE_KEY = 'lazisnu_kategori';

export interface KategoriItem {
  id: string;
  nama: string;
  jenis: 'penerimaan' | 'penyaluran';
  isDefault?: boolean;
}

// Get default categories from types
function getDefaultKategori(): KategoriItem[] {
  const penerimaan: KategoriItem[] = Object.entries(KATEGORI_PENERIMAAN_LABELS).map(([key, label]) => ({
    id: key,
    nama: label,
    jenis: 'penerimaan' as const,
    isDefault: true,
  }));

  const penyaluran: KategoriItem[] = Object.entries(KATEGORI_PENYALURAN_LABELS).map(([key, label]) => ({
    id: key,
    nama: label,
    jenis: 'penyaluran' as const,
    isDefault: true,
  }));

  return [...penerimaan, ...penyaluran];
}

// Load all categories (default + custom, with overrides applied)
export function loadAllKategori(): KategoriItem[] {
  const defaults = getDefaultKategori();
  const stored = loadKategoriFromStorage();
  
  // Merge: stored categories override defaults by id
  const merged: KategoriItem[] = [];
  const storedIds = new Set(stored.map(k => k.id));
  const deletedIds = loadDeletedKategoriIds();
  
  // Add defaults that aren't deleted and aren't overridden
  defaults.forEach(def => {
    if (deletedIds.has(def.id)) return; // Skip deleted
    
    const override = stored.find(s => s.id === def.id);
    if (override) {
      merged.push({ ...override, isDefault: true });
    } else {
      merged.push(def);
    }
  });
  
  // Add custom categories (those not in defaults)
  stored.forEach(s => {
    const isDefaultId = defaults.some(d => d.id === s.id);
    if (!isDefaultId) {
      merged.push({ ...s, isDefault: false });
    }
  });
  
  return merged;
}

export function loadKategoriFromStorage(): KategoriItem[] {
  if (typeof window === 'undefined') return [];
  const stored = localStorage.getItem(KATEGORI_STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return [];
}

export function saveKategoriToStorage(data: KategoriItem[]) {
  localStorage.setItem(KATEGORI_STORAGE_KEY, JSON.stringify(data));
}

// Track deleted default categories
const DELETED_KATEGORI_KEY = 'lazisnu_kategori_deleted';

export function loadDeletedKategoriIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  const stored = localStorage.getItem(DELETED_KATEGORI_KEY);
  if (stored) {
    return new Set(JSON.parse(stored));
  }
  return new Set();
}

export function saveDeletedKategoriIds(ids: Set<string>) {
  localStorage.setItem(DELETED_KATEGORI_KEY, JSON.stringify([...ids]));
}

export function deleteKategori(id: string, isDefault: boolean) {
  if (isDefault) {
    // For default categories, mark as deleted
    const deletedIds = loadDeletedKategoriIds();
    deletedIds.add(id);
    saveDeletedKategoriIds(deletedIds);
    
    // Also remove any override
    const stored = loadKategoriFromStorage();
    const updated = stored.filter(k => k.id !== id);
    saveKategoriToStorage(updated);
  } else {
    // For custom categories, just remove from storage
    const stored = loadKategoriFromStorage();
    const updated = stored.filter(k => k.id !== id);
    saveKategoriToStorage(updated);
  }
}

export function restoreDefaultKategori(id: string) {
  const deletedIds = loadDeletedKategoriIds();
  deletedIds.delete(id);
  saveDeletedKategoriIds(deletedIds);
}

export function saveOrUpdateKategori(kategori: KategoriItem) {
  const stored = loadKategoriFromStorage();
  const existingIndex = stored.findIndex(k => k.id === kategori.id);
  
  if (existingIndex >= 0) {
    stored[existingIndex] = kategori;
  } else {
    stored.push(kategori);
  }
  
  saveKategoriToStorage(stored);
}

// Get categories for transaction forms
export function getKategoriByJenis(jenis: 'penerimaan' | 'penyaluran'): Array<{ value: string; label: string }> {
  const allKategori = loadAllKategori();
  return allKategori
    .filter(k => k.jenis === jenis)
    .map(k => ({ value: k.id, label: k.nama }));
}

// Get label for a category id
export function getKategoriLabel(id: string): string {
  const allKategori = loadAllKategori();
  const found = allKategori.find(k => k.id === id);
  if (found) return found.nama;
  
  // Fallback to default labels
  if (id in KATEGORI_PENERIMAAN_LABELS) {
    return KATEGORI_PENERIMAAN_LABELS[id as KategoriPenerimaan];
  }
  if (id in KATEGORI_PENYALURAN_LABELS) {
    return KATEGORI_PENYALURAN_LABELS[id as KategoriPenyaluran];
  }
  
  return id;
}
