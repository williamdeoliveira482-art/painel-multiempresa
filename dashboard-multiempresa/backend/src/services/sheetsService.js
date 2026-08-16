const { getSheetByTitle } = require('../config/sheets');

/**
 * Converte uma linha da lib google-spreadsheet em um objeto simples,
 * usando apenas as colunas definidas no header da aba (passado explicitamente,
 * em vez de acessar propriedades internas da lib que podem mudar de versao para versao).
 */
function rowToObject(row, headerValues) {
  const obj = { _rowNumber: row.rowNumber };
  headerValues.forEach((header) => {
    obj[header] = row.get(header) ?? '';
  });
  return obj;
}

async function listAll(sheetTitle) {
  const sheet = await getSheetByTitle(sheetTitle);
  const rows = await sheet.getRows();
  return rows.map((row) => rowToObject(row, sheet.headerValues));
}

async function findById(sheetTitle, id) {
  const sheet = await getSheetByTitle(sheetTitle);
  const rows = await sheet.getRows();
  const row = rows.find((r) => String(r.get('id')) === String(id));
  return row ? { row, data: rowToObject(row, sheet.headerValues) } : null;
}

async function create(sheetTitle, payload) {
  const sheet = await getSheetByTitle(sheetTitle);
  const rows = await sheet.getRows();

  const maxId = rows.reduce((max, r) => {
    const value = Number(r.get('id'));
    return Number.isFinite(value) && value > max ? value : max;
  }, 0);

  const newRow = { ...payload, id: String(maxId + 1) };
  const created = await sheet.addRow(newRow);
  return rowToObject(created, sheet.headerValues);
}

async function update(sheetTitle, id, payload) {
  const sheet = await getSheetByTitle(sheetTitle);
  const found = await findById(sheetTitle, id);
  if (!found) return null;

  Object.entries(payload).forEach(([key, value]) => {
    if (key === 'id') return; // id nunca muda
    found.row.set(key, value);
  });
  await found.row.save();
  return rowToObject(found.row, sheet.headerValues);
}

async function remove(sheetTitle, id) {
  const found = await findById(sheetTitle, id);
  if (!found) return false;
  await found.row.delete();
  return true;
}

module.exports = { listAll, findById, create, update, remove };