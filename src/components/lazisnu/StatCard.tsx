import { LucideIcon } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';

interface StatCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'primary';
  className?: string;
}

const variantStyles = {
  default: 'bg-card',
  success: 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200',
  warning: 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200',
  primary: 'bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20',
};

const iconStyles = {
  default: 'bg-muted text-muted-foreground',
  success: 'bg-emerald-500 text-primary-foreground',
  warning: 'bg-amber-500 text-primary-foreground',
  primary: 'bg-primary text-primary-foreground',
};

export function StatCard({ title, value, icon: Icon, variant = 'default', className }: StatCardProps) {
  return (
    <Card className={cn('shadow-card transition-all hover:shadow-card-hover', variantStyles[variant], className)}>
      <CardContent className="p-6">
        <div className="flex items-center gap-4">
          <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl', iconStyles[variant])}>
            <Icon className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-xl font-bold truncate">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
