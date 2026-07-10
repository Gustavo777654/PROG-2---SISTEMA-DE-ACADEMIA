const express = require('express');
const router = express.Router();
const AvaliacaoController = require('../controllers/AvaliacaoController');

// Rota para registar uma nova avaliação (POST)
router.post('/', AvaliacaoController.criarAvaliacao);

// Rota para procurar o histórico de avaliações de um aluno específico (GET)
router.get('/aluno/:alunoId', AvaliacaoController.listarAvaliacoesPorAluno);

module.exports = router;