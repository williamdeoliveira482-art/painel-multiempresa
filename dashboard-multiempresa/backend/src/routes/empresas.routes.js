const { Router } = require('express');
const { createCrudController } = require('../controllers/crudControllerFactory');

const router = Router();
const controller = createCrudController('Empresas', ['nome', 'cnpj']);

router.get('/', controller.list);
router.get('/:id', controller.getOne);
router.post('/', controller.create);
router.put('/:id', controller.update);
router.delete('/:id', controller.remove);

module.exports = router;
