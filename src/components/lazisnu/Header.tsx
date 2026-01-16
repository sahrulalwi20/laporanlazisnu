import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { toast } from 'sonner';

interface HeaderProps {
  upzisNama: string;
}

export function Header({ upzisNama }: HeaderProps) {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    toast.success('Berhasil logout');
    navigate('/login');
  };

  return (
    <header className="gradient-primary text-primary-foreground">
      <div className="container py-6">
        <div className="flex items-center justify-between">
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
          
          {user && (
            <div className="flex items-center gap-3">
              <span className="text-sm text-primary-foreground/70 hidden sm:inline">
                {user.email}
              </span>
              <Button 
                variant="secondary" 
                size="sm" 
                onClick={handleLogout}
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Logout</span>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
