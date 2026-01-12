import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { RingkasanKeuangan, KATEGORI_PENERIMAAN_LABELS, KATEGORI_PENYALURAN_LABELS } from '@/types/lazisnu';
import { formatRupiah } from '@/lib/lazisnu-utils';
import { CopyButton } from './CopyButton';

interface LaporanRekapProps {
  ringkasan: RingkasanKeuangan;
  saldoAwal: number;
}

export function LaporanRekap({ ringkasan, saldoAwal }: LaporanRekapProps) {
  const penerimaanBulanIni = ringkasan.totalPenerimaan - saldoAwal;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Saldo Bulan Lalu */}
      <Card className="shadow-card lg:col-span-2">
        <CardHeader className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-t-lg border-b border-blue-200">
          <CardTitle className="text-blue-800">Saldo Bulan Lalu</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableBody>
              <TableRow className="bg-blue-50/50">
                <TableCell className="pl-6 font-medium">Saldo Awal Periode</TableCell>
                <TableCell className="text-right pr-6 font-semibold text-blue-700">
                  <div className="flex items-center justify-end gap-1">
                    {formatRupiah(saldoAwal)}
                    <CopyButton value={saldoAwal} />
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Penerimaan */}
      <Card className="shadow-card">
        <CardHeader className="bg-gradient-to-r from-emerald-50 to-emerald-100 rounded-t-lg border-b border-emerald-200">
          <CardTitle className="text-emerald-800">Penerimaan</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Kategori</TableHead>
                <TableHead className="text-right pr-6">Jumlah</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(KATEGORI_PENERIMAAN_LABELS).map(([key, label]) => {
                const value = ringkasan.penerimaanPerKategori[key as keyof typeof ringkasan.penerimaanPerKategori];
                return (
                  <TableRow key={key}>
                    <TableCell className="pl-6">{label}</TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex items-center justify-end gap-1">
                        {formatRupiah(value)}
                        <CopyButton value={value} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="bg-emerald-50 font-semibold">
                <TableCell className="pl-6">JUMLAH PENERIMAAN</TableCell>
                <TableCell className="text-right pr-6 text-emerald-700">
                  <div className="flex items-center justify-end gap-1">
                    {formatRupiah(penerimaanBulanIni)}
                    <CopyButton value={penerimaanBulanIni} />
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Penyaluran */}
      <Card className="shadow-card">
        <CardHeader className="bg-gradient-to-r from-amber-50 to-amber-100 rounded-t-lg border-b border-amber-200">
          <CardTitle className="text-amber-800">Penyaluran</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-6">Program</TableHead>
                <TableHead className="text-right pr-6">Jumlah</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Object.entries(KATEGORI_PENYALURAN_LABELS).map(([key, label]) => {
                const value = ringkasan.penyaluranPerKategori[key as keyof typeof ringkasan.penyaluranPerKategori];
                return (
                  <TableRow key={key}>
                    <TableCell className="pl-6">{label}</TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex items-center justify-end gap-1">
                        {formatRupiah(value)}
                        <CopyButton value={value} />
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              <TableRow className="bg-amber-50 font-semibold">
                <TableCell className="pl-6">JUMLAH PENYALURAN</TableCell>
                <TableCell className="text-right pr-6 text-amber-700">
                  <div className="flex items-center justify-end gap-1">
                    {formatRupiah(ringkasan.totalPenyaluran)}
                    <CopyButton value={ringkasan.totalPenyaluran} />
                  </div>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Saldo Akhir */}
      <Card className="lg:col-span-2 shadow-card gradient-primary text-primary-foreground">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-primary-foreground/80 text-sm">Saldo Akhir Periode</p>
              <div className="flex items-center gap-2">
                <p className="text-3xl font-bold">{formatRupiah(ringkasan.saldoAkhir)}</p>
                <CopyButton value={ringkasan.saldoAkhir} className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10" />
              </div>
            </div>
            <div className="text-right">
              <p className="text-primary-foreground/80 text-sm">Total Penerimaan Bulan Ini</p>
              <div className="flex items-center justify-end gap-2">
                <p className="text-xl font-semibold">{formatRupiah(penerimaanBulanIni)}</p>
                <CopyButton value={penerimaanBulanIni} className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-primary-foreground/10" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
