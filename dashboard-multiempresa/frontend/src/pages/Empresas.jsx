import { useEffect, useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { empresasApi } from '../services/api';
import { useToast } from '../context/ToastContext';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import Badge from '../components/Badge';
import Spinner from '../components/Spinner';
import EmptyState from '../components/EmptyState';

const emptyForm = { nome: '', cnpj: '', telefone: '', email: '', status: 'Ativa' };

export default function Empresas() {
  const toast = useToast();
  const [empresas, setEmpresas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => {
    setLoading(true);
    empresasApi
      .list()
      .then(setEmpresas)
      .catch((err) => toast.error(err.response?.data?.error || 'Erro ao carregar empresas'))
      .finally(() => setLoading(false));
  };

  useEffect(load, []); // eslint-disable-line react-hooks/exhaustive-deps

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return empresas;
    return empresas.filter((e) =>
      [e.nome, e.cnpj, e.email].some((v) => v?.toLowerCase().includes(term))
    );
  }, [empresas, search]);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setModalOpen(true);
  };

  const openEdit = (empresa) => {
    setEditing(empresa);
    setForm({ nome: empresa.nome, cnpj: empresa.cnpj, telefone: empresa.telefone, email: empresa.email, status: empresa.status });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (editing) {
        await empresasApi.update(editing.id, form);
        toast.success('Empresa atualizada com sucesso.');
      } else {
        await empresasApi.create(form);
        toast.success('Empresa cadastrada com sucesso.');
      }
      setModalOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao salvar empresa');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await empresasApi.remove(toDelete.id);
      toast.success('Empresa excluída.');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Erro ao excluir empresa');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, CNPJ ou e-mail"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-border bg-surface text-ink outline-none focus:ring-2 focus:ring-accent/40"
          />
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-accent text-white text-sm font-medium px-4 py-2 hover:bg-accent-hover transition-colors"
        >
          <Plus size={16} /> Nova empresa
        </button>
      </div>

      <div className="bg-surface border border-border rounded-xl shadow-card overflow-hidden">
        {loading ? (
          <Spinner />
        ) : filtered.length === 0 ? (
          <EmptyState message="Nenhuma empresa encontrada." />
        ) : (
          <>
            {/* Tabela em telas maiores */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-ink-muted border-b border-border">
                    <th className="px-4 py-3 font-medium">Nome</th>
                    <th className="px-4 py-3 font-medium">CNPJ</th>
                    <th className="px-4 py-3 font-medium">Telefone</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((e) => (
                    <tr key={e.id} className="border-b border-border last:border-0 hover:bg-canvas/60">
                      <td className="px-4 py-3 text-ink font-medium">{e.nome}</td>
                      <td className="px-4 py-3 text-ink-muted">{e.cnpj}</td>
                      <td className="px-4 py-3 text-ink-muted">{e.telefone}</td>
                      <td className="px-4 py-3 text-ink-muted">{e.email}</td>
                      <td className="px-4 py-3">
                        <Badge tone={e.status?.toLowerCase() === 'ativa' ? 'success' : 'neutral'}>{e.status}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <button onClick={() => openEdit(e)} className="p-1.5 rounded-md text-ink-muted hover:text-accent hover:bg-accent-soft">
                            <Pencil size={16} />
                          </button>
                          <button onClick={() => setToDelete(e)} className="p-1.5 rounded-md text-ink-muted hover:text-danger hover:bg-danger/10">
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Cartões em telas pequenas */}
            <div className="md:hidden divide-y divide-border">
              {filtered.map((e) => (
                <div key={e.id} className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <p className="font-medium text-ink">{e.nome}</p>
                    <Badge tone={e.status?.toLowerCase() === 'ativa' ? 'success' : 'neutral'}>{e.status}</Badge>
                  </div>
                  <p className="text-xs text-ink-muted">{e.cnpj}</p>
                  <p className="text-xs text-ink-muted">{e.telefone} · {e.email}</p>
                  <div className="flex gap-2 pt-1">
                    <button onClick={() => openEdit(e)} className="text-xs px-2 py-1 rounded-md border border-border text-ink">Editar</button>
                    <button onClick={() => setToDelete(e)} className="text-xs px-2 py-1 rounded-md border border-danger/30 text-danger">Excluir</button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Editar empresa' : 'Nova empresa'}>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Field label="Nome">
            <input required value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} className="input" />
          </Field>
          <Field label="CNPJ">
            <input required value={form.cnpj} onChange={(e) => setForm({ ...form, cnpj: e.target.value })} className="input" />
          </Field>
          <Field label="Telefone">
            <input value={form.telefone} onChange={(e) => setForm({ ...form, telefone: e.target.value })} className="input" />
          </Field>
          <Field label="Email">
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" />
          </Field>
          <Field label="Status">
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input">
              <option value="Ativa">Ativa</option>
              <option value="Inativa">Inativa</option>
            </select>
          </Field>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-3 py-1.5 text-sm rounded-lg border border-border text-ink">
              Cancelar
            </button>
            <button type="submit" disabled={saving} className="px-3 py-1.5 text-sm rounded-lg bg-accent text-white hover:bg-accent-hover disabled:opacity-60">
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!toDelete}
        title="Excluir empresa"
        description={`Tem certeza que deseja excluir "${toDelete?.nome}"? Essa ação não pode ser desfeita.`}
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
