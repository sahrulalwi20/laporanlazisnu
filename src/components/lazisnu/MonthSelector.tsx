import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { getNamaBulan } from '@/lib/lazisnu-utils';

interface MonthSelectorProps {
  bulan: number;
  tahun: number;
  availableMonths: string[]; // Array of "YYYY-MM" strings
  onChange: (bulan: number, tahun: number) => void;
}

export function MonthSelector({ bulan, tahun, availableMonths, onChange }: MonthSelectorProps) {
  const currentKey = `${tahun}-${String(bulan).padStart(2, '0')}`;
  
  const goToPrevMonth = () => {
    let newBulan = bulan - 1;
    let newTahun = tahun;
    if (newBulan < 1) {
      newBulan = 12;
      newTahun -= 1;
    }
    onChange(newBulan, newTahun);
  };

  const goToNextMonth = () => {
    let newBulan = bulan + 1;
    let newTahun = tahun;
    if (newBulan > 12) {
      newBulan = 1;
      newTahun += 1;
    }
    onChange(newBulan, newTahun);
  };

  const handleSelectChange = (value: string) => {
    const [y, m] = value.split('-');
    onChange(parseInt(m), parseInt(y));
  };

  // Generate list of months (current year and previous year)
  const generateMonthOptions = () => {
    const options: { key: string; label: string }[] = [];
    const currentDate = new Date();
    const currentYear = currentDate.getFullYear();
    
    // Add months from previous year and current year
    for (let y = currentYear - 1; y <= currentYear + 1; y++) {
      for (let m = 1; m <= 12; m++) {
        const key = `${y}-${String(m).padStart(2, '0')}`;
        options.push({
          key,
          label: `${getNamaBulan(m)} ${y}`,
        });
      }
    }
    
    return options;
  };

  const monthOptions = generateMonthOptions();
  const hasData = (key: string) => availableMonths.includes(key);

  return (
    <div className="flex items-center gap-2">
      <Button
        variant="outline"
        size="icon"
        onClick={goToPrevMonth}
        className="h-9 w-9"
      >
        <ChevronLeft className="h-4 w-4" />
      </Button>

      <Select value={currentKey} onValueChange={handleSelectChange}>
        <SelectTrigger className="w-[180px] gap-2">
          <Calendar className="h-4 w-4 text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {monthOptions.map((option) => (
            <SelectItem key={option.key} value={option.key}>
              <span className="flex items-center gap-2">
                {option.label}
                {hasData(option.key) && (
                  <span className="h-2 w-2 rounded-full bg-primary" />
                )}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Button
        variant="outline"
        size="icon"
        onClick={goToNextMonth}
        className="h-9 w-9"
      >
        <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
}
