import { Construction } from 'lucide-react';

export default function EmBreve({ modulo }) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-20 gap-3 text-ink-muted">
      <Construction size={32} className="opacity-50" />
      <p className="text-sm">
        O módulo <span className="font-medium text-ink">{modulo}</span> segue a mesma estrutura de Empresas e
        Financeiro — rota no backend + página no frontend. Ainda não foi implementado nesta primeira entrega.
      </p>
    </div>
  );
}
