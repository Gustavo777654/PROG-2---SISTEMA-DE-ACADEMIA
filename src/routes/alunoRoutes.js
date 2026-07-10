const express = require('express');
const router = express.Router();
const AlunoController = require('../controllers/alunoController');

router.post('/', AlunoController.criarAluno);
router.get('/', AlunoController.listarAlunos);

// Novas rotas do CRUD
router.get('/:id', AlunoController.buscarAluno);
router.put('/:id', AlunoController.atualizarAluno);
router.delete('/:id', AlunoController.deletarAluno);

module.exports = router;