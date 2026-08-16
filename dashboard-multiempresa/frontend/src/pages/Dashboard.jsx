import { useEffect, useState } from 'react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, PieChart, Pie, Cell,
} from 'recharts';
import { Building2, Wallet, TrendingDown, TrendingUp, AlertTriangle } from 'lucide-react';
import { dashboardApi } from '../services/api';
import { useEmpresaFiltro } from '../context/EmpresaContext';
import { useToast } from '../context/ToastContext';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';

const currency = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const PIE_COLORS = ['#0D9488', '#DC2626'];

export default function Dashboard() {
  const { empresaId } = useEmpresaFiltro();
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    dashboardApi
      .summary(empresaId)
      .then(setData)
      .catch((err) => toast.error(err.response?.data?.error || 'Erro ao carregar o dashboard'))
      .finally(() => setLoading(false));
  }, [empresaId]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <Spinner label="Carregando dashboard..." />;
  if (!data) return null;

  const { cards, graficos, alertas } = data;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total de empresas" value={cards.totalEmpresas} icon={Building2} />
        <StatCard label="Entradas" value={currency(cards.entradas)} icon={TrendingUp} tone="success" />
        <StatCard label="Saídas" value={currency(cards.saidas)} icon={TrendingDown} tone="danger" />
        <StatCard
          label="Saldo"
          value={currency(cards.saldo)}
          icon={Wallet}
          tone={cards.saldo >= 0 ? 'success' : 'danger'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 bg-surface border border-border rounded-xl p-4 shadow-card">
          <h3 className="text-sm font-semibold text-ink mb-4">Evolução financeira (entradas x saídas)</h3>
          {graficos.evolucaoFinanceira.length === 0 ? (
            <p className="text-sm text-ink-muted py-10 text-center">Sem lançamentos financeiros ainda.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={graficos.evolucaoFinanceira}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-border))" />
                <XAxis dataKey="mes" tick={{ fontSize: 12 }} stroke="rgb(var(--color-ink-muted))" />
                <YAxis tick={{ fontSize: 12 }} stroke="rgb(var(--color-ink-muted))" />
                <Tooltip
                  formatter={(v) => currency(v)}
                  contentStyle={{ background: 'rgb(var(--color-surface))', border: '1px solid rgb(var(--color-border))', borderRadius: 8 }}
                />
                <Legend />
                <Bar dataKey="entradas" name="Entradas" fill="#0D9488" radius={[4, 4, 0, 0]} />
                <Bar dataKey="saidas" name="Saídas" fill="#DC2626" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="bg-surface border border-border rounded-xl p-4 shadow-card">
          <h3 className="text-sm font-semibold text-ink mb-4">Empresas por status</h3>
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={graficos.empresasPorStatus}
                dataKey="total"
                nameKey="status"
                innerRadius={55}
                outerRadius={85}
                paddingAngle={3}
              >
                {graficos.empresasPorStatus.map((entry, i) => (
                  <Cell key={entry.status} fill={PIE_COLORS[i % PIE_COLORS.length]} />
                ))}
              </Pie>
              <Legend />
              <Tooltip contentStyle={{ background: 'rgb(var(--color-surface))', border: '1px solid rgb(var(--color-border))', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-surface border border-border rounded-xl p-4 shadow-card">
        <h3 className="text-sm font-semibold text-ink mb-3">Alertas</h3>
        {alertas.length === 0 ? (
          <p className="text-sm text-ink-muted">Nenhum alerta no momento.</p>
        ) : (
          <ul className="space-y-2">
            {alertas.map((a, i) => (
              <li key={i} className="flex items-center gap-2 text-sm text-ink bg-warning/10 rounded-lg px-3 py-2">
                <AlertTriangle size={16} className="text-warning shrink-0" />
                {a.mensagem}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
