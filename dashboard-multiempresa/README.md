# Painel Multiempresa — Dashboard + API conectados na sua planilha Google Sheets

Este projeto é a primeira entrega do sistema pedido no PDF: **Dashboard**, **Empresas** e **Financeiro**
funcionando de ponta a ponta (Frontend → API → Google Sheets), usando a **mesma planilha que seu bot
n8n/Telegram já usa** — sem precisar mexer no fluxo do n8n.

Os módulos Usuários, Estoque, Vendas, Produção e Relatórios já têm a rota/página criadas como
placeholder, seguindo exatamente o mesmo padrão de Empresas e Financeiro, prontos para você (ou eu,
numa próxima etapa) preencher.

```
dashboard-multiempresa/
├── backend/     # API Node + Express, fala com o Google Sheets
└── frontend/    # React + Vite + Tailwind + Recharts
```

---

## 1. Diferença importante em relação ao n8n

No n8n, cada execução do fluxo abre uma tela de login do Google (OAuth2) na primeira vez e depois
reusa o token salvo na credencial. Para uma **API que roda o tempo todo sem ninguém logado**, isso não
é prático — por isso o backend usa uma **Service Account** (conta de serviço): um "robô" com e-mail
próprio que você autoriza a acessar sua planilha, sem tela de login.

Seu fluxo do n8n continua 100% como está. A Service Account é só mais um "usuário" com quem você
compartilha a mesma planilha.

---

## 2. Criar a Service Account no Google Cloud

Você já tem o projeto `automacao-whatsapp` no Google Cloud (usado para o OAuth2 do n8n). Vamos usar o
mesmo projeto:

1. Acesse https://console.cloud.google.com/ e selecione o projeto **automacao-whatsapp**.
2. No menu, vá em **APIs e serviços → Biblioteca**, procure por **Google Sheets API** e clique em
   **Ativar** (se ainda não estiver ativada).
3. Vá em **APIs e serviços → Credenciais → Criar credenciais → Conta de serviço**.
4. Dê um nome, por exemplo `dashboard-sheets-backend`, e clique em **Concluir** (não precisa dar papéis
   de projeto).
5. Clique na conta de serviço recém-criada → aba **Chaves** → **Adicionar chave → Criar nova chave** →
   formato **JSON** → **Criar**. Um arquivo `.json` será baixado — guarde-o, é sua credencial.
6. Abra esse JSON e anote dois campos: `client_email` e `private_key`.

## 3. Compartilhar a planilha com a Service Account

1. Abra sua planilha Google Sheets (a mesma que o n8n usa).
2. Clique em **Compartilhar**.
3. Cole o `client_email` da Service Account (algo como
   `dashboard-sheets-backend@automacao-whatsapp.iam.gserviceaccount.com`).
4. Dê permissão de **Editor** (o backend precisa gravar, não só ler).
5. Confirme o envio do convite (é normal não chegar e-mail nenhum — contas de serviço não leem e-mail).

## 4. Confirmar os nomes das abas

O backend espera que as abas se chamem exatamente **Empresas** e **Financeiro** (com essa grafia,
maiúscula inicial), e que a primeira linha de cada aba tenha os cabeçalhos das colunas
(`id`, `nome`, `cnpj`, `telefone`, `email`, `status` para Empresas; `id`, `empresa_id`, `tipo`,
`descricao`, `valor`, `data` para Financeiro), igual à estrutura do seu PDF.

---

## 5. Configurar e rodar o backend

```bash
cd backend
npm install
cp .env.example .env
```

Edite o `.env`:

```env
GOOGLE_SHEET_ID=1AbCdEfGhIjKlMnOpQrStUvWxYz...   # trecho da URL da planilha
GOOGLE_SERVICE_ACCOUNT_EMAIL=dashboard-sheets-backend@automacao-whatsapp.iam.gserviceaccount.com
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nMII...\n-----END PRIVATE KEY-----\n"
PORT=3001
CORS_ORIGIN=http://localhost:5173
```

> O `GOOGLE_SHEET_ID` é o trecho da URL entre `/d/` e `/edit`:
> `https://docs.google.com/spreadsheets/d/**ESTE_TRECHO**/edit`
>
> O `GOOGLE_PRIVATE_KEY` vem do JSON baixado no passo 2 — copie o valor de `private_key` exatamente
> como está, incluindo os `\n`.

Rodar em modo desenvolvimento:

```bash
npm run dev
```

A API sobe em `http://localhost:3001`. Teste rapidamente:

```bash
curl http://localhost:3001/api/health
curl http://localhost:3001/api/empresas
```

## 6. Configurar e rodar o frontend

Em outro terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Acesse `http://localhost:5173`. O seletor de empresa no topo, o dashboard, e os módulos Empresas e
Financeiro já devem carregar dados reais da sua planilha.

---

## 7. Erros comuns

| Erro | Causa provável |
|---|---|
| `Variaveis de ambiente ausentes` | Faltou preencher algo no `.env` do backend |
| `Aba "Empresas" nao encontrada` | O nome da aba na planilha está diferente (confira maiúsculas/acentos) |
| `403` ou `The caller does not have permission` | Esqueceu de compartilhar a planilha com o e-mail da Service Account como Editor |
| Frontend mostra "Erro ao carregar..." | Backend não está rodando, ou `VITE_API_URL` no `.env` do frontend está errado |

---

## 8. Próximos passos sugeridos

- Implementar os módulos restantes (Usuários, Estoque, Vendas, Produção) — é copiar o padrão de
  `backend/src/routes/financeiro.routes.js` + `frontend/src/pages/Financeiro.jsx` trocando os campos.
- Autenticação (login com JWT e perfis Administrador/Gerente/Funcionário).
- Tela de importação/relatórios com exportação Excel/CSV/PDF.
- Quando fizer sentido migrar para PostgreSQL, o service `sheetsService.js` pode ser substituído por um
  service equivalente com Prisma sem precisar reescrever controllers/rotas — e aí sim vale migrar o
  n8n junto para falar com a mesma API.
