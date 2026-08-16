import { Loader2 } from 'lucide-react';

export default function Spinner({ label = 'Carregando...' }) {
  return (
    <div className="flex items-center justify-center gap-2 text-ink-muted py-12 text-sm">
      <Loader2 size={18} className="animate-spin" />
      {label}
    </div>
  );
}
