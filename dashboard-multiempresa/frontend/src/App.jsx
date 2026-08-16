import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { EmpresaProvider } from './context/EmpresaContext';
import { ToastProvider } from './context/ToastContext';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Empresas from './pages/Empresas';
import Financeiro from './pages/Financeiro';
import EmBreve from './pages/EmBreve';

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <EmpresaProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<Layout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/empresas" element={<Empresas />} />
                <Route path="/financeiro" element={<Financeiro />} />
                <Route path="/usuarios" element={<EmBreve modulo="Usuários" />} />
                <Route path="/estoque" element={<EmBreve modulo="Estoque" />} />
                <Route path="/vendas" element={<EmBreve modulo="Vendas" />} />
                <Route path="/producao" element={<EmBreve modulo="Produção" />} />
                <Route path="/relatorios" element={<EmBreve modulo="Relatórios" />} />
                <Route path="/configuracoes" element={<EmBreve modulo="Configurações" />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </EmpresaProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
