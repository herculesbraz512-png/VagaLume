const express = require('express');
const router = express.Router();
const controller = require('../controllers/candidaturas-controller');
const { exigirLogin } = require('../middlewares/autenticacao');

router.get('/', exigirLogin, controller.listarCandidatos);
router.get('/:id/candidaturas', exigirLogin, controller.listarPorCandidato);

module.exports = router;
