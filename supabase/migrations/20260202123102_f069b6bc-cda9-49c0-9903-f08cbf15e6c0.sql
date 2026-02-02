-- Add officer/pengurus columns to laporan_bulanan table
ALTER TABLE public.laporan_bulanan 
ADD COLUMN IF NOT EXISTS nama_ketua text,
ADD COLUMN IF NOT EXISTS no_hp_ketua text,
ADD COLUMN IF NOT EXISTS nama_sekretaris text,
ADD COLUMN IF NOT EXISTS nama_manajer_keuangan text;