const express = require('express');
const router = express.Router();
const controller = require('../controllers/empresas-controller');
const { exigirLogin, exigirPapel } = require('../middlewares/autenticacao');

router.get('/', controller.listarEmpresas);
router.get('/:id', controller.buscarEmpresa);
router.post('/', exigirLogin, exigirPapel('admin'), controller.criarEmpresa);

module.exports = router;
