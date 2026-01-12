import * as XLSX from 'xlsx';
import { LaporanBulanan, RingkasanKeuangan, KATEGORI_PENERIMAAN_LABELS, KATEGORI_PENYALURAN_LABELS } from '@/types/lazisnu';
import { getNamaBulan, formatRupiah } from '@/lib/lazisnu-utils';

export async function exportToExcel(laporan: LaporanBulanan, ringkasan: RingkasanKeuangan) {
  try {
    // Fetch the template file
    const response = await fetch('/templates/Template_Laporan.xlsx');
    const arrayBuffer = await response.arrayBuffer();
    const wb = XLSX.read(arrayBuffer, { type: 'array' });
    
    // Get the first worksheet
    const wsName = wb.SheetNames[0];
    const ws = wb.Sheets[wsName];
    
    // Update header cells
    ws['B1'] = { t: 's', v: 'REKAP LAPORAN KEUANGAN' };
    ws['B2'] = { t: 's', v: laporan.upzisNama };
    ws['B3'] = { t: 's', v: `BULAN: ${getNamaBulan(laporan.bulan).toUpperCase()} ${laporan.tahun}` };
    
    // Update Penerimaan values (Column G based on template structure)
    // Saldo Bulan Lalu
    ws['G6'] = { t: 'n', v: laporan.saldoAwal };
    
    // Penerimaan categories
    const penerimaanKeys: (keyof typeof ringkasan.penerimaanPerKategori)[] = [
      'zakat_perorangan',
      'zakat_perusahaan', 
      'infaq_terikat',
      'infaq_tidak_terikat',
      'fidyah',
      'qurban',
      'natura',
      'dana_amil'
    ];
    
    penerimaanKeys.forEach((key, index) => {
      const row = 7 + index;
      ws[`G${row}`] = { t: 'n', v: ringkasan.penerimaanPerKategori[key] };
    });
    
    // Jumlah Penerimaan
    ws['G15'] = { t: 'n', v: ringkasan.totalPenerimaan };
    
    // Update Penyaluran values
    const penyaluranKeys: (keyof typeof ringkasan.penyaluranPerKategori)[] = [
      'nu_care_cerdas',
      'nu_care_sehat',
      'nu_care_berdaya',
      'nu_care_damai',
      'nu_care_hijau',
      'administrasi_operasional'
    ];
    
    penyaluranKeys.forEach((key, index) => {
      const row = 18 + index;
      ws[`G${row}`] = { t: 'n', v: ringkasan.penyaluranPerKategori[key] };
    });
    
    // Jumlah Penyaluran
    ws['G24'] = { t: 'n', v: ringkasan.totalPenyaluran };
    
    // Jumlah Saldo
    ws['G26'] = { t: 'n', v: ringkasan.saldoAkhir };
    
    // Update footer with pengurus names and dates
    const tanggalLaporan = new Date().toLocaleDateString('id-ID', { 
      day: 'numeric', 
      month: 'long', 
      year: 'numeric' 
    });
    
    // Update date cells
    ws['A28'] = { t: 's', v: tanggalLaporan };
    ws['D28'] = { t: 's', v: tanggalLaporan };
    ws['F28'] = { t: 's', v: tanggalLaporan };
    
    // Update pengurus names
    ws['D34'] = { t: 's', v: laporan.pengurus?.manajerKeuangan || '________________' };
    ws['F34'] = { t: 's', v: laporan.pengurus?.ketua || '________________' };
    ws['G34'] = { t: 's', v: laporan.pengurus?.sekretaris || '________________' };
    
    // Generate filename
    const filename = `LAP._UPZIS_${laporan.upzisNama.replace(/\s+/g, '_')}_${getNamaBulan(laporan.bulan).toUpperCase()}_${laporan.tahun}.xlsx`;
    
    // Download file
    XLSX.writeFile(wb, filename);
  } catch (error) {
    console.error('Error exporting to Excel:', error);
    // Fallback to creating new workbook if template fails
    exportToExcelFallback(laporan, ringkasan);
  }
}

// Fallback function if template loading fails
function exportToExcelFallback(laporan: LaporanBulanan, ringkasan: RingkasanKeuangan) {
  const wb = XLSX.utils.book_new();
  
  const wsData: (string | number)[][] = [];
  
  // Header
  wsData.push(['', 'REKAP LAPORAN KEUANGAN']);
  wsData.push(['', laporan.upzisNama]);
  wsData.push(['', `BULAN: ${getNamaBulan(laporan.bulan).toUpperCase()} ${laporan.tahun}`]);
  wsData.push([]);
  
  // Penerimaan section
  wsData.push(['', 'PENERIMAAN', '', '', '', '', 'JUMLAH']);
  wsData.push(['', 'Saldo Bulan Lalu', '', '', '', '', laporan.saldoAwal]);
  
  Object.entries(KATEGORI_PENERIMAAN_LABELS).forEach(([key, label]) => {
    const value = ringkasan.penerimaanPerKategori[key as keyof typeof ringkasan.penerimaanPerKategori];
    wsData.push(['', label.toUpperCase(), '', '', '', '', value]);
  });
  
  wsData.push(['', 'JUMLAH PENERIMAAN', '', '', '', '', ringkasan.totalPenerimaan]);
  wsData.push([]);
  
  // Penyaluran section
  wsData.push(['', 'PENYALURAN', '', '', '', '', 'JUMLAH']);
  
  Object.entries(KATEGORI_PENYALURAN_LABELS).forEach(([key, label]) => {
    const value = ringkasan.penyaluranPerKategori[key as keyof typeof ringkasan.penyaluranPerKategori];
    wsData.push(['', label.toUpperCase(), '', '', '', '', value]);
  });
  
  wsData.push(['', 'JUMLAH PENYALURAN', '', '', '', '', ringkasan.totalPenyaluran]);
  wsData.push([]);
  
  // Saldo Akhir
  wsData.push(['', 'JUMLAH SALDO', '', '', '', '', ringkasan.saldoAkhir]);
  wsData.push([]);
  wsData.push([]);
  
  // Footer signatures
  const tanggalLaporan = new Date().toLocaleDateString('id-ID', { 
    day: 'numeric', 
    month: 'long', 
    year: 'numeric' 
  });
  
  const ketua = laporan.pengurus?.ketua || '________________';
  const sekretaris = laporan.pengurus?.sekretaris || '________________';
  const manajerKeuangan = laporan.pengurus?.manajerKeuangan || '________________';
  
  wsData.push(['Diterima oleh', '', '', 'Dilaporkan oleh', '', 'Disetujui oleh']);
  wsData.push([tanggalLaporan, '', '', tanggalLaporan, '', tanggalLaporan]);
  wsData.push([]);
  wsData.push([]);
  wsData.push([]);
  wsData.push([]);
  wsData.push([]);
  wsData.push(['', '', '', manajerKeuangan, '', ketua, sekretaris]);
  wsData.push(['', '', '', 'MANAGER KEUANGAN', '', 'KETUA', 'SEKRETARIS']);
  
  const ws = XLSX.utils.aoa_to_sheet(wsData);
  
  ws['!cols'] = [
    { wch: 15 },
    { wch: 30 },
    { wch: 5 },
    { wch: 20 },
    { wch: 5 },
    { wch: 20 },
    { wch: 20 },
  ];
  
  XLSX.utils.book_append_sheet(wb, ws, 'Laporan');
  
  const filename = `LAP._UPZIS_${laporan.upzisNama.replace(/\s+/g, '_')}_${getNamaBulan(laporan.bulan).toUpperCase()}_${laporan.tahun}.xlsx`;
  
  XLSX.writeFile(wb, filename);
}
