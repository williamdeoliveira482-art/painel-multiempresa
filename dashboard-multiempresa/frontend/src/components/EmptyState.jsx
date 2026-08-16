import { Inbox } from 'lucide-react';

export default function EmptyState({ message = 'Nenhum registro encontrado.' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-14 text-ink-muted">
      <Inbox size={28} className="opacity-50" />
      <p className="text-sm">{message}</p>
    </div>
  );
}
