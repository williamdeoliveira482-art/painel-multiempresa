const { GoogleSpreadsheet } = require('google-spreadsheet');
const { JWT } = require('google-auth-library');

let cachedDoc = null;

/**
 * Conecta na planilha existente usando uma Service Account.
 * Isso e diferente do OAuth2 usado no n8n: aqui o backend se autentica
 * sozinho (sem tela de login), entao a planilha precisa ser compartilhada
 * manualmente com o e-mail da service account (ver README).
 */
async function getSpreadsheet() {
  if (cachedDoc) return cachedDoc;

  const requiredVars = ['GOOGLE_SHEET_ID', 'GOOGLE_SERVICE_ACCOUNT_EMAIL', 'GOOGLE_PRIVATE_KEY'];
  const missing = requiredVars.filter((key) => !process.env[key]);
  if (missing.length) {
    throw new Error(
      `Variaveis de ambiente ausentes: ${missing.join(', ')}. Confira o arquivo .env (veja .env.example).`
    );
  }

  const jwt = new JWT({
    email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    key: process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  const doc = new GoogleSpreadsheet(process.env.GOOGLE_SHEET_ID, jwt);
  await doc.loadInfo();

  cachedDoc = doc;
  return doc;
}

/**
 * Retorna a aba (sheet) pelo titulo exato (ex: "Empresas", "Financeiro").
 * Lanca um erro claro se a aba nao existir, para facilitar o debug.
 */
async function getSheetByTitle(title) {
  const doc = await getSpreadsheet();
  const sheet = doc.sheetsByTitle[title];
  if (!sheet) {
    const available = Object.keys(doc.sheetsByTitle).join(', ');
    throw new Error(`Aba "${title}" nao encontrada na planilha. Abas disponiveis: ${available}`);
  }
  return sheet;
}

module.exports = { getSpreadsheet, getSheetByTitle };
