const express = require('express');
const router = express.Router();
const AdminController = require('../controllers/adminController');
const PlanoController = require('../controllers/planoController');

// Autenticação
router.post('/login', AdminController.login);

// Gestão financeira de alunos
router.get('/alunos', AdminController.listarAlunosAdmin);
router.put('/alunos/:id/pagar', AdminController.registrarPagamento);

// Gestão de preços dos planos
router.get('/planos', PlanoController.listarPlanos);
router.put('/planos/:tipo', PlanoController.atualizarPlano);

module.exports = router;
