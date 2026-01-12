import { Printer, FileSpreadsheet } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LaporanBulanan, RingkasanKeuangan, KATEGORI_PENERIMAAN_LABELS, KATEGORI_PENYALURAN_LABELS } from '@/types/lazisnu';
import { formatRupiah, getNamaBulan } from '@/lib/lazisnu-utils';
import { exportToExcel } from '@/lib/excel-export';

interface CetakLaporanProps {
  laporan: LaporanBulanan;
  ringkasan: RingkasanKeuangan;
}

export function CetakLaporan({ laporan, ringkasan }: CetakLaporanProps) {
  const handleExportExcel = () => {
    exportToExcel(laporan, ringkasan);
  };

  const handlePrint = () => {
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Laporan LazisNU - ${getNamaBulan(laporan.bulan)} ${laporan.tahun}</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: 'Arial', sans-serif; padding: 40px; font-size: 12px; }
          .header { text-align: center; margin-bottom: 30px; }
          .header h1 { font-size: 16px; font-weight: bold; margin-bottom: 5px; }
          .header h2 { font-size: 14px; margin-bottom: 5px; }
          .header p { font-size: 12px; color: #666; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; }
          th, td { border: 1px solid #333; padding: 8px; text-align: left; }
          th { background-color: #f0f0f0; font-weight: bold; }
          .text-right { text-align: right; }
          .section-title { background-color: #e8e8e8; font-weight: bold; }
          .total-row { background-color: #d4edda; font-weight: bold; }
          .total-penyaluran { background-color: #fff3cd; font-weight: bold; }
          .saldo-akhir { background-color: #1a5f2a; color: white; font-weight: bold; font-size: 14px; }
          .footer { margin-top: 40px; display: flex; justify-content: space-between; }
          .footer-col { text-align: center; width: 30%; }
          .footer-col p { margin-bottom: 60px; }
          @media print { body { padding: 20px; } }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>REKAP LAPORAN KEUANGAN</h1>
          <h2>${laporan.upzisNama}</h2>
          <p>BULAN: ${getNamaBulan(laporan.bulan).toUpperCase()} ${laporan.tahun}</p>
        </div>

        <table>
          <thead>
            <tr class="section-title">
              <th colspan="2">PENERIMAAN</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Saldo Bulan Lalu</td>
              <td class="text-right">${formatRupiah(laporan.saldoAwal)}</td>
            </tr>
            ${Object.entries(KATEGORI_PENERIMAAN_LABELS).map(([key, label]) => `
              <tr>
                <td>${label}</td>
                <td class="text-right">${formatRupiah(ringkasan.penerimaanPerKategori[key as keyof typeof ringkasan.penerimaanPerKategori])}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td><strong>JUMLAH PENERIMAAN</strong></td>
              <td class="text-right"><strong>${formatRupiah(ringkasan.totalPenerimaan)}</strong></td>
            </tr>
          </tbody>
        </table>

        <table>
          <thead>
            <tr class="section-title">
              <th colspan="2">PENYALURAN</th>
            </tr>
          </thead>
          <tbody>
            ${Object.entries(KATEGORI_PENYALURAN_LABELS).map(([key, label]) => `
              <tr>
                <td>${label}</td>
                <td class="text-right">${formatRupiah(ringkasan.penyaluranPerKategori[key as keyof typeof ringkasan.penyaluranPerKategori])}</td>
              </tr>
            `).join('')}
            <tr class="total-penyaluran">
              <td><strong>JUMLAH PENYALURAN</strong></td>
              <td class="text-right"><strong>${formatRupiah(ringkasan.totalPenyaluran)}</strong></td>
            </tr>
          </tbody>
        </table>

        <table>
          <tbody>
            <tr class="saldo-akhir">
              <td><strong>JUMLAH SALDO</strong></td>
              <td class="text-right"><strong>${formatRupiah(ringkasan.saldoAkhir)}</strong></td>
            </tr>
          </tbody>
        </table>

        <div class="footer">
          <div class="footer-col">
            <p>Mengetahui</p>
            <p>________________</p>
            <p>Ketua</p>
          </div>
          <div class="footer-col">
            <p>Kediri, ${new Date().toLocaleDateString('id-ID')}</p>
            <p>________________</p>
            <p>Sekretaris</p>
          </div>
          <div class="footer-col">
            <p>&nbsp;</p>
            <p>________________</p>
            <p>Manajer Keuangan</p>
          </div>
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
