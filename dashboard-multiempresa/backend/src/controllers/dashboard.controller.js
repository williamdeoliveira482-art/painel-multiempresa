const sheetsService = require('../services/sheetsService');

function toNumber(value) {
  const n = Number(String(value).replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
}

// Espera datas no formato AAAA-MM-DD ou DD/MM/AAAA
function toMonthKey(dateStr) {
  if (!dateStr) return 'sem-data';
  if (dateStr.includes('-')) return dateStr.slice(0, 7); // AAAA-MM
  const parts = dateStr.split('/');
  if (parts.length === 3) return `${parts[2]}-${parts[1].padStart(2, '0')}`;
  return 'sem-data';
}

async function summary(req, res, next) {
  try {
    const [empresas, financeiro] = await Promise.all([
      sheetsService.listAll('Empresas'),
      sheetsService.listAll('Financeiro'),
    ]);

    const filtroEmpresa = req.query.empresa_id;
    const financeiroFiltrado = filtroEmpresa
      ? financeiro.filter((f) => String(f.empresa_id) === String(filtroEmpresa))
      : financeiro;

    const entradas = financeiroFiltrado
      .filter((f) => f.tipo?.toLowerCase() === 'entrada')
      .reduce((sum, f) => sum + toNumber(f.valor), 0);

    const saidas = financeiroFiltrado
      .filter((f) => f.tipo?.toLowerCase() === 'saida' || f.tipo?.toLowerCase() === 'saída')
      .reduce((sum, f) => sum + toNumber(f.valor), 0);

    const empresasAtivas = empresas.filter((e) => e.status?.toLowerCase() === 'ativa').length;
    const empresasInativas = empresas.filter((e) => e.status?.toLowerCase() === 'inativa').length;

    // Evolucao financeira por mes (entradas x saidas)
    const porMes = {};
    financeiroFiltrado.forEach((f) => {
      const key = toMonthKey(f.data);
      if (!porMes[key]) porMes[key] = { mes: key, entradas: 0, saidas: 0 };
      const tipo = f.tipo?.toLowerCase();
      if (tipo === 'entrada') porMes[key].entradas += toNumber(f.valor);
      if (tipo === 'saida' || tipo === 'saída') porMes[key].saidas += toNumber(f.valor);
    });
    const evolucaoFinanceira = Object.values(porMes)
      .filter((item) => item.mes !== 'sem-data')
      .sort((a, b) => a.mes.localeCompare(b.mes))
      .map((item) => ({ ...item, saldo: item.entradas - item.saidas }));

    // Alertas simples
    const alertas = [];
    if (saidas > entradas && entradas > 0) {
      alertas.push({ tipo: 'financeiro', mensagem: 'Saidas estao maiores que entradas no periodo filtrado.' });
    }
    if (empresasInativas > 0) {
      alertas.push({ tipo: 'empresas', mensagem: `${empresasInativas} empresa(s) marcada(s) como inativa(s).` });
    }

    res.json({
      cards: {
        totalEmpresas: empresas.length,
        empresasAtivas,
        empresasInativas,
        entradas,
        saidas,
        saldo: entradas - saidas,
      },
      graficos: {
        empresasPorStatus: [
          { status: 'Ativa', total: empresasAtivas },
          { status: 'Inativa', total: empresasInativas },
        ],
        evolucaoFinanceira,
      },
      alertas,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { summary };
