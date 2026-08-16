import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ open, title, description, onConfirm, onCancel, loading }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onCancel} />
      <div className="relative bg-surface border border-border rounded-xl shadow-card w-full max-w-sm p-5">
        <div className="flex items-start gap-3">
          <div className="shrink-0 rounded-full bg-danger/10 p-2 text-danger">
            <AlertTriangle size={20} />
          </div>
          <div>
            <h3 className="font-semibold text-ink">{title}</h3>
            <p className="text-sm text-ink-muted mt-1">{description}</p>
          </div>
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-3 py-1.5 text-sm rounded-lg border border-border text-ink hover:bg-canvas"
          >
            Cancelar
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className="px-3 py-1.5 text-sm rounded-lg bg-danger text-white hover:bg-danger/90 disabled:opacity-60"
          >
            {loading ? 'Excluindo...' : 'Excluir'}
          </button>
        </div>
      </div>
    </div>
  );
}
