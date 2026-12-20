const express = require('express');
const router = express.Router();
const controller = require('../controllers/vagas-controller');
const { exigirLogin, exigirPapel } = require('../middlewares/autenticacao');

router.get('/', controller.listarVagas);
router.get('/:id', controller.buscarVaga);
router.get('/:id/candidaturas', exigirLogin, exigirPapel('empresa', 'admin'), controller.listarCandidaturasDaVaga);
router.post('/', exigirLogin, exigirPapel('empresa', 'admin'), controller.criarVaga);
router.put('/:id', exigirLogin, exigirPapel('empresa', 'admin'), controller.atualizarVaga);
router.delete('/:id', exigirLogin, exigirPapel('admin'), controller.deletarVaga);

module.exports = router;
