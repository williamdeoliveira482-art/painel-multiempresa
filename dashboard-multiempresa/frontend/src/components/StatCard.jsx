export default function StatCard({ label, value, icon: Icon, tone = 'default' }) {
  const toneClasses = {
    default: 'text-ink',
    success: 'text-success',
    danger: 'text-danger',
    warning: 'text-warning',
  };

  return (
    <div className="bg-surface border border-border rounded-xl p-4 shadow-card flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="text-xs font-medium text-ink-muted uppercase tracking-wide truncate">{label}</p>
        <p className={`mt-1.5 text-2xl font-semibold ${toneClasses[tone]} truncate`}>{value}</p>
      </div>
      {Icon && (
        <div className="shrink-0 rounded-lg bg-accent-soft p-2 text-accent">
          <Icon size={18} />
        </div>
      )}
    </div>
  );
}
