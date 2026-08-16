const { Router } = require('express');
const { summary } = require('../controllers/dashboard.controller');

const router = Router();
router.get('/summary', summary);

module.exports = router;
