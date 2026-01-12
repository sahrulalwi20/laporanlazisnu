interface HeaderProps {
  upzisNama: string;
}

export function Header({ upzisNama }: HeaderProps) {
  return (
    <header className="gradient-primary text-primary-foreground">
      <div className="container py-6">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white shadow-lg overflow-hidden">
            <img 
              src="/images/logo-lazisnu.png" 
              alt="Logo LazisNU" 
              className="h-12 w-12 object-contain"
            />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Laporan Keuangan LazisNU</h1>
            <p className="text-primary-foreground/80">{upzisNama}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
