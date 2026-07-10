const express = require('express');
const router = express.Router();
const PlanoController = require('../controllers/planoController');

// Rota pública: usada pela tela de cadastro de alunos para saber o valor de cada plano
router.get('/', PlanoController.listarPlanos);

module.exports = router;
