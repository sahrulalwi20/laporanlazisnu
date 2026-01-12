import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Transaksi, 
  KATEGORI_PENERIMAAN_LABELS, 
  KATEGORI_PENYALURAN_LABELS 
} from '@/types/lazisnu';
import { formatRupiah, formatDate } from '@/lib/lazisnu-utils';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { EditTransaksiForm } from './EditTransaksiForm';

interface TransaksiTableProps {
  transaksi: Transaksi[];
  onHapus: (id: string) => void;
  onEdit?: (id: string, updates: Partial<Omit<Transaksi, 'id'>>) => void;
}

function getKategoriLabel(kategori: string): string {
  return KATEGORI_PENERIMAAN_LABELS[kategori as keyof typeof KATEGORI_PENERIMAAN_LABELS] 
    || KATEGORI_PENYALURAN_LABELS[kategori as keyof typeof KATEGORI_PENYALURAN_LABELS]
    || kategori;
}

export function TransaksiTable({ transaksi, onHapus, onEdit }: TransaksiTableProps) {
  const sortedTransaksi = [...transaksi].sort(
    (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
  );

  return (
    <Card className="shadow-card">
      <CardHeader>
        <CardTitle>Daftar Transaksi</CardTitle>
      </CardHeader>
      <CardContent>
        {transaksi.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="rounded-full bg-muted p-4 mb-4">
              <svg className="h-8 w-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <p className="text-muted-foreground">Belum ada transaksi</p>
            <p className="text-sm text-muted-foreground">Klik "Tambah Transaksi" untuk memulai</p>
          </div>
        ) : (
          <div className="overflow-x-auto -mx-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="pl-6">Tanggal</TableHead>
                  <TableHead>Keterangan</TableHead>
                  <TableHead>Jenis</TableHead>
                  <TableHead>Kategori</TableHead>
                  <TableHead className="text-right">Jumlah</TableHead>
                  <TableHead className="pr-6 text-right">Aksi</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedTransaksi.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell className="pl-6 whitespace-nowrap">
                      {formatDate(new Date(t.tanggal))}
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate">{t.keterangan}</TableCell>
                    <TableCell>
                      <Badge variant={t.jenis === 'penerimaan' ? 'default' : 'secondary'}>
                        {t.jenis === 'penerimaan' ? 'Masuk' : 'Keluar'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm">{getKategoriLabel(t.kategori)}</TableCell>
                    <TableCell className={`text-right font-medium ${t.jenis === 'penerimaan' ? 'text-emerald-600' : 'text-amber-600'}`}>
                      {t.jenis === 'penerimaan' ? '+' : '-'}{formatRupiah(t.total)}
                    </TableCell>
                    <TableCell className="pr-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {onEdit && (
                          <EditTransaksiForm transaksi={t} onEdit={onEdit} />
                        )}
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Hapus Transaksi?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Transaksi "{t.keterangan}" akan dihapus secara permanen.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Batal</AlertDialogCancel>
                              <AlertDialogAction onClick={() => onHapus(t.id)}>
                                Hapus
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
