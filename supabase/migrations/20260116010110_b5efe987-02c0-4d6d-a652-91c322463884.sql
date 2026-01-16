-- Drop existing permissive policies
DROP POLICY IF EXISTS "Allow public read laporan" ON public.laporan_bulanan;
DROP POLICY IF EXISTS "Allow public insert laporan" ON public.laporan_bulanan;
DROP POLICY IF EXISTS "Allow public update laporan" ON public.laporan_bulanan;
DROP POLICY IF EXISTS "Allow public delete laporan" ON public.laporan_bulanan;

DROP POLICY IF EXISTS "Allow public read transaksi" ON public.transaksi;
DROP POLICY IF EXISTS "Allow public insert transaksi" ON public.transaksi;
DROP POLICY IF EXISTS "Allow public update transaksi" ON public.transaksi;
DROP POLICY IF EXISTS "Allow public delete transaksi" ON public.transaksi;

DROP POLICY IF EXISTS "Allow public read kategori" ON public.kategori_custom;
DROP POLICY IF EXISTS "Allow public insert kategori" ON public.kategori_custom;
DROP POLICY IF EXISTS "Allow public update kategori" ON public.kategori_custom;
DROP POLICY IF EXISTS "Allow public delete kategori" ON public.kategori_custom;

-- Create secure RLS policies for authenticated users only

-- Laporan Bulanan policies
CREATE POLICY "Authenticated users can read laporan" 
ON public.laporan_bulanan FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert laporan" 
ON public.laporan_bulanan FOR INSERT 
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update laporan" 
ON public.laporan_bulanan FOR UPDATE 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can delete laporan" 
ON public.laporan_bulanan FOR DELETE 
TO authenticated
USING (true);

-- Transaksi policies
CREATE POLICY "Authenticated users can read transaksi" 
ON public.transaksi FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert transaksi" 
ON public.transaksi FOR INSERT 
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update transaksi" 
ON public.transaksi FOR UPDATE 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can delete transaksi" 
ON public.transaksi FOR DELETE 
TO authenticated
USING (true);

-- Kategori Custom policies
CREATE POLICY "Authenticated users can read kategori" 
ON public.kategori_custom FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can insert kategori" 
ON public.kategori_custom FOR INSERT 
TO authenticated
WITH CHECK (true);

CREATE POLICY "Authenticated users can update kategori" 
ON public.kategori_custom FOR UPDATE 
TO authenticated
USING (true);

CREATE POLICY "Authenticated users can delete kategori" 
ON public.kategori_custom FOR DELETE 
TO authenticated
USING (true);

-- Fix function search path
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;