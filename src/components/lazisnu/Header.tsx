import { Building2 } from 'lucide-react';

interface HeaderProps {
  upzisNama: string;
}

export function Header({ upzisNama }: HeaderProps) {
  return (
    <header className="gradient-primary text-primary-foreground">
      <div className="container py-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-accent shadow-lg">
            <Building2 className="h-8 w-8 text-accent-foreground" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">LazisNU Keuangan</h1>
            <p className="text-primary-foreground/80">{upzisNama}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
