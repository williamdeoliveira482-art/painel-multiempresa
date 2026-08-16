require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const empresasRoutes = require('./routes/empresas.routes');
const financeiroRoutes = require('./routes/financeiro.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const errorHandler = require('./middlewares/errorHandler');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());
app.use(morgan('dev'));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api/empresas', empresasRoutes);
app.use('/api/financeiro', financeiroRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Placeholders para os proximos modulos (usuarios, estoque, vendas, producao)
// Basta criar um arquivo de rotas igual aos existentes e montar aqui.
app.use('/api/usuarios', (req, res) => res.status(501).json({ error: 'Modulo Usuarios ainda nao implementado' }));
app.use('/api/estoque', (req, res) => res.status(501).json({ error: 'Modulo Estoque ainda nao implementado' }));
app.use('/api/vendas', (req, res) => res.status(501).json({ error: 'Modulo Vendas ainda nao implementado' }));
app.use('/api/producao', (req, res) => res.status(501).json({ error: 'Modulo Producao ainda nao implementado' }));

app.use((req, res) => res.status(404).json({ error: 'Rota nao encontrada' }));
app.use(errorHandler);

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`API rodando em http://localhost:${PORT}`);
});
