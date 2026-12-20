const express = require('express');
const router = express.Router();
const controller = require('../controllers/candidaturas-controller');
const { exigirLogin, exigirPapel } = require('../middlewares/autenticacao');

router.get('/', exigirLogin, controller.listarMinhasCandidaturas);
router.post('/', exigirLogin, exigirPapel('candidato'), controller.candidatarSe);
router.patch('/:id/status', exigirLogin, exigirPapel('empresa', 'admin'), controller.atualizarStatus);
router.delete('/:id', exigirLogin, exigirPapel('candidato', 'admin'), controller.cancelarCandidatura);

module.exports = router;
