import { Printer, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LaporanBulanan, RingkasanKeuangan, KATEGORI_PENERIMAAN_LABELS, KATEGORI_PENYALURAN_LABELS } from '@/types/lazisnu';
import { formatRupiah, getNamaBulan } from '@/lib/lazisnu-utils';
import { exportToExcel } from '@/lib/excel-export';
import { useEffect, useState } from 'react';

interface CetakLaporanProps {
  laporan: LaporanBulanan;
  ringkasan: RingkasanKeuangan;
}

// Convert image to base64
const imageToBase64 = async (url: string): Promise<string> => {
  try {
    const response = await fetch(url);
    const blob = await response.blob();
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  } catch (error) {
    console.error('Error loading image:', error);
    return '';
  }
};

export function CetakLaporan({ laporan, ringkasan }: CetakLaporanProps) {
  const [logoLazisnu, setLogoLazisnu] = useState<string>('');
  const [logoNu, setLogoNu] = useState<string>('');

  useEffect(() => {
    const loadLogos = async () => {
      const [lazisnu, nu] = await Promise.all([
        imageToBase64('/images/logo-lazisnu.png'),
        imageToBase64('/images/logo-nu.png')
      ]);
      setLogoLazisnu(lazisnu);
      setLogoNu(nu);
    };
    loadLogos();
  }, []);

  const handleExportExcel = () => {
    exportToExcel(laporan, ringkasan);
  };

  const handlePrint = () => {
    const tanggalLaporan = new Date().toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
    
    const ketua = laporan.pengurus?.ketua || '________________';
    const sekretaris = laporan.pengurus?.sekretaris || '________________';
    const manajerKeuangan = laporan.pengurus?.manajerKeuangan || '________________';

    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Laporan LazisNU - ${getNamaBulan(laporan.bulan)} ${laporan.tahun}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Arial', sans-serif; padding: 40px; font-size: 11px; }
          .header { margin-bottom: 25px; }
          .header-content { display: flex; align-items: center; justify-content: space-between; }
          .header-logo { width: 130px; height: auto; max-height: 80px; object-fit: contain; }
          .header-center { text-align: center; flex: 1; }
          .header h1 { font-size: 14px; font-weight: bold; margin-bottom: 4px; }
          .header h2 { font-size: 13px; font-weight: bold; margin-bottom: 4px; color: #1a5f2a; }
          .header p { font-size: 11px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
          th, td { border: 1px solid #000; padding: 6px 8px; text-align: left; }
          th { background-color: #1a5f2a; color: white; font-weight: bold; }
          .text-right { text-align: right; }
          .text-center { text-align: center; }
          .section-header td { background-color: #e8f5e9; color: #000; font-weight: bold; }
          .total-row td { background-color: #d4edda; font-weight: bold; }
          .saldo-row td { background-color: #e8f5e9; color: #000; font-weight: bold; font-size: 12px; }
          .footer { margin-top: 30px; }
          .footer-table { border: none; }
          .footer-table td { border: none; text-align: center; vertical-align: top; padding: 5px 10px; }
          .signature-space { height: 70px; }
          .signature-line { border-bottom: 1px solid #000; display: inline-block; min-width: 150px; margin-bottom: 5px; }
          .role-label { font-weight: bold; text-transform: uppercase; font-size: 10px; }
          @media print { 
            body { padding: 15px; } 
            @page { margin: 1cm; }
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="header-content">
            ${logoLazisnu ? `<img src="${logoLazisnu}" alt="Logo LAZISNU" class="header-logo" />` : '<div style="width:80px"></div>'}
            <div class="header-center">
              <h1>REKAP LAPORAN KEUANGAN</h1>
              <h2>${laporan.upzisNama}</h2>
              <p>BULAN: ${getNamaBulan(laporan.bulan).toUpperCase()} ${laporan.tahun}</p>
            </div>
            ${logoNu ? `<img src="${logoNu}" alt="Logo NU" class="header-logo" />` : '<div style="width:80px"></div>'}
          </div>
        </div>

        <table>
          <tbody>
            <tr class="saldo-row">
              <td>SALDO BULAN LALU</td>
              <td class="text-right">${formatRupiah(laporan.saldoAwal)}</td>
            </tr>
          </tbody>
        </table>

        <table>
          <tbody>
            <tr class="section-header">
              <td colspan="2">PENERIMAAN</td>
            </tr>
            ${Object.entries(KATEGORI_PENERIMAAN_LABELS).map(([key, label]) => `
              <tr>
                <td>${label.toUpperCase()}</td>
                <td class="text-right">${formatRupiah(ringkasan.penerimaanPerKategori[key as keyof typeof ringkasan.penerimaanPerKategori])}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td>JUMLAH PENERIMAAN</td>
              <td class="text-right">${formatRupiah(ringkasan.totalPenerimaan - laporan.saldoAwal)}</td>
            </tr>
          </tbody>
        </table>

        <table>
          <tbody>
            <tr class="section-header">
              <td colspan="2">PENYALURAN</td>
            </tr>
            ${Object.entries(KATEGORI_PENYALURAN_LABELS).map(([key, label]) => `
              <tr>
                <td>${label.toUpperCase()}</td>
                <td class="text-right">${formatRupiah(ringkasan.penyaluranPerKategori[key as keyof typeof ringkasan.penyaluranPerKategori])}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td>JUMLAH PENYALURAN</td>
              <td class="text-right">${formatRupiah(ringkasan.totalPenyaluran)}</td>
            </tr>
          </tbody>
        </table>

        <table>
          <tbody>
            <tr class="saldo-row">
              <td>JUMLAH SALDO</td>
              <td class="text-right">${formatRupiah(ringkasan.saldoAkhir)}</td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <table class="footer-table">
            <tr>
              <td width="33%">Dilaporkan oleh</td>
              <td width="34%">Diketahui oleh</td>
              <td width="33%">Disetujui oleh</td>
            </tr>
            <tr>
              <td>${tanggalLaporan}</td>
              <td>${tanggalLaporan}</td>
              <td>${tanggalLaporan}</td>
            </tr>
            <tr>
              <td colspan="3" class="signature-space"></td>
            </tr>
            <tr>
              <td>
                <div class="signature-line">${manajerKeuangan}</div>
              </td>
              <td>
                <div class="signature-line">${ketua}</div>
              </td>
              <td>
                <div class="signature-line">${sekretaris}</div>
              </td>
            </tr>
            <tr>
              <td class="role-label">MANAGER KEUANGAN</td>
              <td class="role-label">KETUA</td>
              <td class="role-label">SEKRETARIS</td>
            </tr>
          </table>
        </div>
      </body>
      </html>
    `;

    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(printContent);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
      }, 250);
    }
  };

  return (
    <div className="flex gap-2">
      <Button onClick={handleExportExcel} variant="default" className="gap-2 bg-primary hover:bg-primary/90">
        <FileSpreadsheet className="h-4 w-4" />
        Export Excel
      </Button>
      <Button onClick={handlePrint} variant="outline" className="gap-2">
        <Printer className="h-4 w-4" />
        Cetak Laporan
      </Button>
    </div>
  );
}
