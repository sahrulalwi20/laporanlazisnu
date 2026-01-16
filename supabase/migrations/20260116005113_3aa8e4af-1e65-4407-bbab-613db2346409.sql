-- Tabel untuk menyimpan laporan bulanan
CREATE TABLE public.laporan_bulanan (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    bulan VARCHAR(7) NOT NULL UNIQUE, -- Format: YYYY-MM
    nama_upzis TEXT,
    nama_ranting TEXT,
    desa TEXT,
    kecamatan TEXT,
    kabupaten TEXT,
    saldo_awal DECIMAL(15,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabel untuk menyimpan transaksi
CREATE TABLE public.transaksi (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    laporan_id UUID REFERENCES public.laporan_bulanan(id) ON DELETE CASCADE NOT NULL,
    tanggal DATE NOT NULL,
    uraian TEXT NOT NULL,
    jenis VARCHAR(20) NOT NULL CHECK (jenis IN ('penerimaan', 'penyaluran')),
    kategori TEXT NOT NULL,
    jumlah DECIMAL(15,2) NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Tabel untuk menyimpan kategori custom
CREATE TABLE public.kategori_custom (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    nama TEXT NOT NULL,
    jenis VARCHAR(20) NOT NULL CHECK (jenis IN ('penerimaan', 'penyaluran')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    UNIQUE(nama, jenis)
);

-- Enable Row Level Security (akses publik karena tanpa login)
ALTER TABLE public.laporan_bulanan ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transaksi ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kategori_custom ENABLE ROW LEVEL SECURITY;

-- Policies untuk akses publik (tanpa autentikasi)
CREATE POLICY "Allow public read laporan" ON public.laporan_bulanan FOR SELECT USING (true);
CREATE POLICY "Allow public insert laporan" ON public.laporan_bulanan FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update laporan" ON public.laporan_bulanan FOR UPDATE USING (true);
CREATE POLICY "Allow public delete laporan" ON public.laporan_bulanan FOR DELETE USING (true);

CREATE POLICY "Allow public read transaksi" ON public.transaksi FOR SELECT USING (true);
CREATE POLICY "Allow public insert transaksi" ON public.transaksi FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update transaksi" ON public.transaksi FOR UPDATE USING (true);
CREATE POLICY "Allow public delete transaksi" ON public.transaksi FOR DELETE USING (true);

CREATE POLICY "Allow public read kategori" ON public.kategori_custom FOR SELECT USING (true);
CREATE POLICY "Allow public insert kategori" ON public.kategori_custom FOR INSERT WITH CHECK (true);
CREATE POLICY "Allow public update kategori" ON public.kategori_custom FOR UPDATE USING (true);
CREATE POLICY "Allow public delete kategori" ON public.kategori_custom FOR DELETE USING (true);

-- Trigger untuk update timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_laporan_updated_at
    BEFORE UPDATE ON public.laporan_bulanan
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_transaksi_updated_at
    BEFORE UPDATE ON public.transaksi
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Index untuk performa query
CREATE INDEX idx_transaksi_laporan ON public.transaksi(laporan_id);
CREATE INDEX idx_transaksi_tanggal ON public.transaksi(tanggal);
CREATE INDEX idx_laporan_bulan ON public.laporan_bulanan(bulan);