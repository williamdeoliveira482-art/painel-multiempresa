import { useEffect, useMemo, useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { Plus, Pencil, Trash2, TrendingUp, TrendingDown, Wallet, Calculator } from 'lucide-react';
import { financeiroApi } from '../services/api';
import { useEmpresaFiltro } from '../context/EmpresaContext';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import StatCard from '../components/StatCard';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

const currency = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const emptyForm = { tipo: 'entrada', descricao: '', valor: '', data: '' };

function toMonthKey(dateStr) {
  if (!dateStr) return null;
  if (dateStr.includes('-')) return dateStr.slice(0, 7);
  const parts = dateStr.split('/');
  return parts.length === 3 ? `${parts[2]}-${parts[1].padStart(2, '0')}` : null;
}

export default function Financeiro() {
  const { empresaId } = useEmpresaFiltro();
  const toast = useToast();
  const [lancamentos, setLancamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tipoFiltro, setTipoFiltro] = useState('todos');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    financeiroApi
      .list(empresaId)
      .then(setLancamentos)
      .catch((err) => toast.error(err.response?.data?.error || 'Erro ao carregar financeiro'))
      .finally(() => setLoading(false));
  };

  useEffect(load, [empresaId]); // eslint-disable-line react-hooks/exhaustive-deps

  const filtrados = useMemo(() => {
    if (tipoFiltro === 'todos') return lancamentos;
    return lancamentos.filter((l) => l.tipo?.toLowerCase() === tipoFiltro);
  }, [lancamentos, tipoFiltro]);

  const totals = useMemo(() => {
    const entradas = lancamentos.filter((l) => l.tipo?.toLowerCase() === 'entrada').reduce((s, l) => s + Number(l.valor || 0), 0);
    const saidas = lancamentos.filter((l) => l.tipo?.toLowerCase() === 'saida' || l.tipo?.toLowerCase() === 'saída').reduce((s, l) => s + Number(l.valor || 0), 0);

    const meses = new Set(lancamentos.map((l) => toMonthKey(l.data)).filter(Boolean));
    const mediaMensal = meses.size > 0 ? (entradas - saidas) / meses.size : 0;

    return { entradas, saidas, saldo: entradas - saidas, mediaMensal };
  }, [lancamentos]);

  const chartData = useMemo(() => {
    const porMes = {};
    lancamentos.forEach((l) => {
      const key = toMonthKey(l.data);
      if (!key) return;
      if (!porMes[key]) porMes[key] = { mes: key, entradas: 0, saidas: 0 };
      const tipo = l.tipo?.toLowerCase();
      if (tipo === 'entrada') porMes[key].entradas += Number(l.valor || 0);
      if (tipo === 'saida' || tipo === 'saída') porMes[key].saidas += Number(l.valor || 0);
    });
    return Object.values(porMes).sort((a, b) => a.mes.localeCompare(b.mes));
  }, [lancamentos]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, empresa_id: empresaId || '' });
    setModalOpen(true);
  };

  const openEdit = (item) => {
    setEditing(item);
    setForm({ tipo: item.tipo, descricao: item.descricao, valor: item.valor, data: item.data, empresa_id: item.empresa_id });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.empresa_id) {
      toast.error('Selecione uma empresa no topo da tela antes de lançar (ou informe empresa_id).');
      return;
    }
    setSaving(true);
    try {
      if (editing) {
        await financeiroApi.update(editing.id, form);
        toast.success('Lançamento atualizado.');
      } else {
        await financeiroApi.create(form);
        toast.success('Lançamento criado.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao salvar lançamento');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await financeiroApi.remove(toDelete.id);
      toast.success('Lançamento excluído.');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao excluir lançamento');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Entradas" value={currency(totals.entradas)} icon={TrendingUp} tone="success" />
        <StatCard label="Saídas" value={currency(totals.saidas)} icon={TrendingDown} tone="danger" />
        <StatCard label="Saldo" value={currency(totals.saldo)} icon={Wallet} tone={totals.saldo >= 0 ? 'success' : 'danger'} />
        <StatCard label="Média mensal" value={currency(totals.mediaMensal)} icon={Calculator} />
      </div>

      <div className="bg-surface border border-border rounded-xl p-4 shadow-card">
        <h3 className="text-sm font-semibold text-ink mb-4">Evolução financeira</h3>
        {chartData.length === 0 ? (
          <p className="text-sm text-ink-muted py-10 text-center">Sem lançamentos ainda.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--color-border))" />
              <XAxis dataKey="mes" tick={{ fontSize: 12 }} stroke="rgb(var(--color-ink-muted))" />
              <YAxis tick={{ fontSize: 12 }} stroke="rgb(var(--color-ink-muted))" />
              <Tooltip formatter={(v) => currency(v)} contentStyle={{ background: 'rgb(var(--color-surface))', border: '1px solid rgb(var(--color-border))', borderRadius: 8 }} />
              <Legend />
              <Line type="monotone" dataKey="entradas" name="Entradas" stroke="#0D9488" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="saidas" name="Saídas" stroke="#DC2626" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
        <select value={tipoFiltro} onChange={(e) => setTipoFiltro(e.target.value)} className="input sm:max-w-[180px]">
          <option value="todos">Todos os tipos</option>
          <option value="entrada">Entradas</option>
          <option value="saida">Saídas</option>
        </select>
        <button onClick={openCreate} className="inline-flex items-center gap-2 rounded-lg bg-accent text-white text-sm font-medium px-4 py-2 hover:bg-accent-hover transition-colors">
          <Plus size={16} /> Novo lançamento
        </button>
      </div>

      <div className="bg-surface border border-border rounded-xl shadow-card overflow-hidden">
        {loading ? (
          <Spinner />
        ) : filtrados.length === 0 ? (
          <EmptyState message="Nenhum lançamento encontrado." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-ink-muted border-b border-border">
                  <th className="px-4 py-3 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Descrição</th>
                  <th className="px-4 py-3 font-medium">Valor</th>
                  <th className="px-4 py-3 font-medium">Data</th>
                  <th className="px-4 py-3 font-medium text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtrados.map((l) => (
                  <tr key={l.id} className="border-b border-border last:border-0 hover:bg-canvas/60">
                    <td className="px-4 py-3">
                      <Badge tone={l.tipo?.toLowerCase() === 'entrada' ? 'success' : 'danger'}>{l.tipo}</Badge>
                    </td>
                    <td className="px-4 py-3 text-ink">{l.descricao}</td>
                    <td className="px-4 py-3 text-ink-muted">{currency(Number(l.valor || 0))}</td>
                    <td className="px-4 py-3 text-ink-muted">{l.data}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button onClick={() => openEdit(l)} className="p-1.5 rounded-md text-ink-muted hover:text-accent hover:bg-accent-soft">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => setToDelete(l)} className="p-1.5 rounded-md text-ink-muted hover:text-danger hover:bg-danger/10">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar lançamento' : 'Novo lançamento'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Field label="Empresa (ID)">
            <input required value={form.empresa_id || ''} onChange={(e) => setForm({ ...form, empresa_id: e.target.value })} className="input" placeholder="ID da empresa" />
          </Field>
          <Field label="Tipo">
            <select value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })} className="input">
              <option value="entrada">Entrada</option>
              <option value="saida">Saída</option>
            </select>
          </Field>
          <Field label="Descrição">
            <input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} className="input" />
          </Field>
          <Field label="Valor">
            <input required type="number" step="0.01" value={form.valor} onChange={(e) => setForm({ ...form, valor: e.target.value })} className="input" />
          </Field>
          <Field label="Data">
            <input required type="date" value={form.data} onChange={(e) => setForm({ ...form, data: e.target.value })} className="input" />
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-3 py-1.5 text-sm rounded-lg border border-border text-ink">Cancelar</button>
            <button type="submit" disabled={saving} className="px-3 py-1.5 text-sm rounded-lg bg-accent text-white hover:bg-accent-hover disabled:opacity-60">
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Excluir lançamento"
        description="Tem certeza que deseja excluir este lançamento financeiro? Essa ação não pode ser desfeita."
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
        loading={deleting}
      />
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-ink-muted">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
