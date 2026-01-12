import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { RingkasanKeuangan, KATEGORI_PENERIMAAN_LABELS, KATEGORI_PENYALURAN_LABELS } from '@/types/lazisnu';
import { formatRupiah } from '@/lib/lazisnu-utils';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';

interface DashboardChartsProps {
  ringkasan: RingkasanKeuangan;
  saldoAwal: number;
}

const PENERIMAAN_COLORS = [
  'hsl(142, 76%, 36%)',  // emerald-600
  'hsl(142, 71%, 45%)',  // emerald-500
  'hsl(142, 69%, 58%)',  // emerald-400
  'hsl(160, 84%, 39%)',  // teal-500
  'hsl(168, 76%, 42%)',  // teal-600
  'hsl(173, 80%, 40%)',  // cyan-500
  'hsl(187, 85%, 43%)',  // cyan-600
  'hsl(174, 60%, 51%)',  // teal-400
];

const PENYALURAN_COLORS = [
  'hsl(38, 92%, 50%)',   // amber-500
  'hsl(45, 93%, 47%)',   // yellow-500
  'hsl(32, 95%, 44%)',   // orange-500
  'hsl(25, 95%, 53%)',   // orange-400
  'hsl(21, 90%, 48%)',   // orange-600
  'hsl(43, 96%, 56%)',   // yellow-400
];

export function DashboardCharts({ ringkasan, saldoAwal }: DashboardChartsProps) {
  const penerimaanBulanIni = ringkasan.totalPenerimaan - saldoAwal;

  const penerimaanData = Object.entries(ringkasan.penerimaanPerKategori)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: KATEGORI_PENERIMAAN_LABELS[key as keyof typeof KATEGORI_PENERIMAAN_LABELS],
      value,
    }));

  const penyaluranData = Object.entries(ringkasan.penyaluranPerKategori)
    .filter(([_, value]) => value > 0)
    .map(([key, value]) => ({
      name: KATEGORI_PENYALURAN_LABELS[key as keyof typeof KATEGORI_PENYALURAN_LABELS],
      value,
    }));

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-popover border rounded-lg shadow-lg px-3 py-2">
          <p className="text-sm font-medium">{payload[0].name}</p>
          <p className="text-sm text-muted-foreground">{formatRupiah(payload[0].value)}</p>
        </div>
      );
    }
    return null;
  };

  const renderCustomLegend = (props: any) => {
    const { payload } = props;
    return (
      <ul className="flex flex-wrap justify-center gap-2 mt-4">
        {payload?.map((entry: any, index: number) => (
          <li key={`item-${index}`} className="flex items-center gap-1.5 text-xs">
            <div 
              className="w-3 h-3 rounded-sm" 
              style={{ backgroundColor: entry.color }}
            />
            <span className="text-muted-foreground">{entry.value}</span>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {/* Penerimaan Chart */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Penerimaan per Kategori</span>
            <span className="text-lg font-bold text-emerald-600">
              {formatRupiah(penerimaanBulanIni)}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {penerimaanData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-muted p-4 mb-4">
                <svg className="h-8 w-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-muted-foreground">Belum ada penerimaan</p>
            </div>
          ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={penerimaanData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {penerimaanData.map((_, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={PENERIMAAN_COLORS[index % PENERIMAAN_COLORS.length]} 
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend content={renderCustomLegend} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Penyaluran Chart */}
      <Card className="shadow-card">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Penyaluran per Kategori</span>
            <span className="text-lg font-bold text-amber-600">
              {formatRupiah(ringkasan.totalPenyaluran)}
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {penyaluranData.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="rounded-full bg-muted p-4 mb-4">
                <svg className="h-8 w-8 text-muted-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-muted-foreground">Belum ada penyaluran</p>
            </div>
          ) : (
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={penyaluranData}
                    cx="50%"
                    cy="45%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {penyaluranData.map((_, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={PENYALURAN_COLORS[index % PENYALURAN_COLORS.length]} 
                      />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend content={renderCustomLegend} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
