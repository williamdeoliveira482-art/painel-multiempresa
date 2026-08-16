import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Building2, Users, Wallet, Boxes, ShoppingCart,
  Factory, FileBarChart, Settings, ChevronsLeft, ChevronsRight, X,
} from 'lucide-react';

const links = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/empresas', label: 'Empresas', icon: Building2 },
  { to: '/usuarios', label: 'Usuários', icon: Users, soon: true },
  { to: '/financeiro', label: 'Financeiro', icon: Wallet },
  { to: '/estoque', label: 'Estoque', icon: Boxes, soon: true },
  { to: '/vendas', label: 'Vendas', icon: ShoppingCart, soon: true },
  { to: '/producao', label: 'Produção', icon: Factory, soon: true },
  { to: '/relatorios', label: 'Relatórios', icon: FileBarChart, soon: true },
  { to: '/configuracoes', label: 'Configurações', icon: Settings, soon: true },
];

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  return (
    <>
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={onCloseMobile} />
      )}

      <aside
        className={`fixed lg:static z-40 top-0 left-0 h-full bg-surface border-r border-border
          flex flex-col transition-all duration-200
          ${collapsed ? 'lg:w-[76px]' : 'lg:w-64'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          w-64`}
      >
        <div className="flex items-center justify-between h-16 px-4 border-b border-border shrink-0">
          {!collapsed && (
            <span className="font-semibold text-ink tracking-tight">Painel Multiempresa</span>
          )}
          <button
            onClick={onCloseMobile}
            className="lg:hidden text-ink-muted hover:text-ink"
            aria-label="Fechar menu"
          >
            <X size={20} />
          </button>
          <button
            onClick={onToggleCollapse}
            className="hidden lg:flex text-ink-muted hover:text-ink"
            aria-label="Recolher menu"
          >
            {collapsed ? <ChevronsRight size={18} /> : <ChevronsLeft size={18} />}
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-1">
          {links.map(({ to, label, icon: Icon, exact, soon }) => (
            <NavLink
              key={to}
              to={soon ? '#' : to}
              end={exact}
              onClick={(e) => soon && e.preventDefault()}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors
                ${soon ? 'text-ink-muted/50 cursor-not-allowed' : 'text-ink-muted hover:bg-accent-soft hover:text-accent'}
                ${isActive && !soon ? 'bg-accent-soft text-accent font-medium' : ''}`
              }
              title={collapsed ? label : undefined}
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span className="truncate">{label}</span>}
              {!collapsed && soon && (
                <span className="ml-auto text-[10px] uppercase tracking-wide text-ink-muted/60">em breve</span>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
