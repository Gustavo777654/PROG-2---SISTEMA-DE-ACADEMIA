const express = require('express');
const router = express.Router();
const AlunoPanelController = require('../controllers/alunoPanelController');
const AuthController = require('../controllers/authController');

// Rota de Autenticação / Login
router.post('/login', AuthController.login);

// Rotas de Treino (Carga e Configuração)
router.post('/:aluno_id/treinos', AlunoPanelController.adicionarTreino);
router.get('/:aluno_id/treinos', AlunoPanelController.buscarTreinos);
router.put('/treinos/:treino_id/carga', AlunoPanelController.atualizarCargaTreino);

// Rotas de Histórico Corporal
router.post('/:aluno_id/peso', AlunoPanelController.registrarPeso);
router.get('/:aluno_id/peso', AlunoPanelController.buscarHistoricoPeso);

module.exports = router;