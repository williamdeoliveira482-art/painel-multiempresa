// Middleware central de erros: garante que toda falha (inclusive de conexao
// com o Google Sheets) volte como JSON legivel para o frontend, em vez de
// derrubar o servidor ou devolver HTML de erro do Express.
function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
 console.error('[ERRO]', err.message);
console.error('[DETALHES]', JSON.stringify(err.response?.data || err, null, 2));
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || 'Erro interno no servidor',
  });
}

module.exports = errorHandler;
