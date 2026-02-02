import { Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { toast } from 'sonner';

interface CopyButtonProps {
  value: number | string;
  size?: 'sm' | 'default';
  className?: string;
  successMessage?: string;
}

export function CopyButton({ value, size = 'sm', className, successMessage = 'Nilai berhasil disalin' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const textToCopy = value.toString();
    if (!textToCopy) {
      toast.error('Tidak ada nilai untuk disalin');
      return;
    }
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    toast.success(successMessage);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button
      variant="ghost"
      size="icon"
      className={`h-6 w-6 ${className}`}
      onClick={handleCopy}
      title="Salin nilai"
    >
      {copied ? (
        <Check className="h-3 w-3 text-emerald-500" />
      ) : (
        <Copy className="h-3 w-3" />
      )}
    </Button>
  );
}
