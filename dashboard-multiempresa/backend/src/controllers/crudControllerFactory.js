const sheetsService = require('../services/sheetsService');

/**
 * Gera um controller CRUD completo para uma aba da planilha.
 * requiredFields: usados para validar o payload antes de gravar.
 */
function createCrudController(sheetTitle, requiredFields = []) {
  return {
    async list(req, res, next) {
      try {
        let items = await sheetsService.listAll(sheetTitle);

        // Filtro multiempresa: se empresa_id vier na query, so retorna daquela empresa
        if (req.query.empresa_id) {
          items = items.filter((item) => String(item.empresa_id) === String(req.query.empresa_id));
        }

        res.json(items);
      } catch (err) {
        next(err);
      }
    },

    async getOne(req, res, next) {
      try {
        const found = await sheetsService.findById(sheetTitle, req.params.id);
        if (!found) return res.status(404).json({ error: 'Registro nao encontrado' });
        res.json(found.data);
      } catch (err) {
        next(err);
      }
    },

    async create(req, res, next) {
      try {
        const missing = requiredFields.filter((field) => !req.body[field] && req.body[field] !== 0);
        if (missing.length) {
          return res.status(400).json({ error: `Campos obrigatorios ausentes: ${missing.join(', ')}` });
        }
        const created = await sheetsService.create(sheetTitle, req.body);
        res.status(201).json(created);
      } catch (err) {
        next(err);
      }
    },

    async update(req, res, next) {
      try {
        const updated = await sheetsService.update(sheetTitle, req.params.id, req.body);
        if (!updated) return res.status(404).json({ error: 'Registro nao encontrado' });
        res.json(updated);
      } catch (err) {
        next(err);
      }
    },

    async remove(req, res, next) {
      try {
        const deleted = await sheetsService.remove(sheetTitle, req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Registro nao encontrado' });
        res.status(204).send();
      } catch (err) {
        next(err);
      }
    },
  };
}

module.exports = { createCrudController };
