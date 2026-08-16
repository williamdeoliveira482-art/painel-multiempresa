import { useEffect, useState } from 'react';
import { Menu, Sun, Moon, Building2 } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useEmpresaFiltro } from '../context/EmpresaContext';
import { empresasApi } from '../services/api';

export default function Navbar({ onOpenMobileMenu, title }) {
  const { dark, toggleTheme } = useTheme();
  const { empresaId, setEmpresaId } = useEmpresaFiltro();
  const [empresas, setEmpresas] = useState([]);

  useEffect(() => {
    empresasApi.list().then(setEmpresas).catch(() => setEmpresas([]));
  }, []);

  return (
    <header className="h-16 shrink-0 border-b border-border bg-surface flex items-center gap-3 px-4 lg:px-6">
      <button onClick={onOpenMobileMenu} className="lg:hidden text-ink-muted hover:text-ink" aria-label="Abrir menu">
        <Menu size={22} />
      </button>

      <h1 className="text-lg font-semibold text-ink truncate">{title}</h1>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <div className="hidden sm:flex items-center gap-2 rounded-lg border border-border bg-canvas px-3 py-1.5">
          <Building2 size={16} className="text-ink-muted" />
          <select
            value={empresaId ?? ''}
            onChange={(e) => setEmpresaId(e.target.value || null)}
            className="bg-transparent text-sm text-ink outline-none max-w-[160px]"
          >
            <option value="">Todas as empresas</option>
            {empresas.map((e) => (
              <option key={e.id} value={e.id}>{e.nome}</option>
            ))}
          </select>
        </div>

        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg border border-border text-ink-muted hover:text-ink hover:bg-canvas transition-colors"
          aria-label="Alternar tema"
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
