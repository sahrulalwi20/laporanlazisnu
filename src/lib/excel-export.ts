import * as XLSX from 'xlsx';
import { LaporanBulanan, RingkasanKeuangan, KATEGORI_PENERIMAAN_LABELS, KATEGORI_PENYALURAN_LABELS } from '@/types/lazisnu';
import { getNamaBulan } from '@/lib/lazisnu-utils';

export function exportToExcel(laporan: LaporanBulanan, ringkasan: RingkasanKeuangan) {
  const wb = XLSX.utils.book_new();
  
  // Create worksheet data matching the template format
  const wsData: (string | number)[][] = [];
  
  // Header
  wsData.push(['REKAP LAPORAN KEUANGAN']);
  wsData.push([laporan.upzisNama]);
  wsData.push([`BULAN: ${getNamaBulan(laporan.bulan).toUpperCase()} ${laporan.tahun}`]);
  wsData.push([]); // Empty row
  
  // Penerimaan section
  wsData.push(['PENERIMAAN', 'JUMLAH']);
  wsData.push(['Saldo Bulan Lalu', laporan.saldoAwal]);
  
  // Add each penerimaan category
  Object.entries(KATEGORI_PENERIMAAN_LABELS).forEach(([key, label]) => {
    const value = ringkasan.penerimaanPerKategori[key as keyof typeof ringkasan.penerimaanPerKategori];
    wsData.push([label, value]);
  });
  
  wsData.push(['JUMLAH PENERIMAAN', ringkasan.totalPenerimaan]);
  wsData.push([]); // Empty row
  
  // Penyaluran section
  wsData.push(['PENYALURAN', 'JUMLAH']);
  
  // Add each penyaluran category
  Object.entries(KATEGORI_PENYALURAN_LABELS).forEach(([key, label]) => {
    const value = ringkasan.penyaluranPerKategori[key as keyof typeof ringkasan.penyaluranPerKategori];
    wsData.push([label, value]);
  });
  
  wsData.push(['JUMLAH PENYALURAN', ringkasan.totalPenyaluran]);
  wsData.push([]); // Empty row
  
  // Saldo Akhir
  wsData.push(['JUMLAH SALDO', ringkasan.saldoAkhir]);
  wsData.push([]); // Empty row
  wsData.push([]); // Empty row
  
  // Footer signatures with pengurus names
  const ketua = laporan.pengurus?.ketua || '________________';
  const sekretaris = laporan.pengurus?.sekretaris || '________________';
  const manajerKeuangan = laporan.pengurus?.manajerKeuangan || '________________';
  
  wsData.push(['Mengetahui', '', `Kediri, ${new Date().toLocaleDateString('id-ID')}`]);
  wsData.push([]);
  wsData.push([]);
  wsData.push([]);
  wsData.push([ketua, '', sekretaris, '', manajerKeuangan]);
  wsData.push(['Ketua', '', 'Sekretaris', '', 'Manajer Keuangan']);
  
  // Create worksheet
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  
  // Set column widths
  ws['!cols'] = [
    { wch: 35 }, // Column A - Labels
    { wch: 20 }, // Column B - Values
    { wch: 20 }, // Column C
    { wch: 5 },  // Column D
    { wch: 20 }, // Column E
  ];
  
  // Merge cells for header
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: 1 } }, // Title
    { s: { r: 1, c: 0 }, e: { r: 1, c: 1 } }, // Nama UPZIS
    { s: { r: 2, c: 0 }, e: { r: 2, c: 1 } }, // Bulan
  ];
  
  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan');
  
  // Generate filename
  const filename = `LAP._UPZIS_${laporan.upzisNama.replace(/\s+/g, '_')}_${getNamaBulan(laporan.bulan).toUpperCase()}_${laporan.tahun}.xlsx`;
  
  // Download file
  XLSX.writeFile(wb, filename);
}
