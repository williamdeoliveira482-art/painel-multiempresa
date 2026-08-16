import { createContext, useContext, useState } from 'react';

const EmpresaContext = createContext(null);

// empresaId === null significa "Todas as empresas" (visao de administrador geral)
export function EmpresaProvider({ children }) {
  const [empresaId, setEmpresaId] = useState(null);

  return (
    <EmpresaContext.Provider value={{ empresaId, setEmpresaId }}>
      {children}
    </EmpresaContext.Provider>
  );
}

export function useEmpresaFiltro() {
  const ctx = useContext(EmpresaContext);
  if (!ctx) throw new Error('useEmpresaFiltro deve ser usado dentro de EmpresaProvider');
  return ctx;
}
