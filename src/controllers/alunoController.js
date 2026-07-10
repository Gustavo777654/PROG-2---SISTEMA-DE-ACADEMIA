const db = require('../config/database');
const { 
    CalculadoraDeMensalidade, 
    PlanoMensalStrategy, 
    PlanoTrimestralStrategy, 
    PlanoAnualStrategy 
} = require('../patterns/CalculoPlanoStrategy');

// O SQLite reporta violação de UNIQUE através da mensagem do erro (não de um código fixo como o MySQL)
const isErroCpfDuplicado = (erro) => erro.code === 'ERR_SQLITE_ERROR' && /UNIQUE constraint failed/i.test(erro.message);

// 1. CREATE (Cadastro)
const criarAluno = async (req, res) => {
    try {
        const { nome, cpf, senha, tipoPlano } = req.body;

        if (!nome || !cpf || !tipoPlano) {
            return res.status(400).json({ erro: "Campos obrigatórios em falta: nome, cpf e tipoPlano." });
        }

        // Mantemos a sua lógica de Padrão Strategy
        let estrategia;
        if (tipoPlano === 'mensal') estrategia = new PlanoMensalStrategy();
        else if (tipoPlano === 'trimestral') estrategia = new PlanoTrimestralStrategy();
        else if (tipoPlano === 'anual') estrategia = new PlanoAnualStrategy();
        else return res.status(400).json({ erro: "Plano inválido!" });

        const pool = db.getPool();

        // Regra de negócio centralizada no servidor: o valor base do plano
        // vem sempre do banco de dados, nunca de um valor enviado pelo cliente.
        const [planos] = await pool.query('SELECT valor FROM planos WHERE tipo = ?', [tipoPlano]);
        if (planos.length === 0) {
            return res.status(400).json({ erro: "Plano inválido!" });
        }
        const valorBase = planos[0].valor;

        const calculadora = new CalculadoraDeMensalidade(estrategia);
        const valorComDesconto = calculadora.calcularTotal(valorBase);

        const [resultado] = await pool.query(
            'INSERT INTO alunos (nome, cpf, senha, tipoPlano, valorMensalidade) VALUES (?, ?, ?, ?, ?)',
            [nome, cpf, senha || '123456', tipoPlano, valorComDesconto]
        );

        res.status(201).json({
            mensagem: "Aluno matriculado com sucesso!",
            id_gerado: resultado.insertId,
            valorMensalidade: valorComDesconto
        });
    } catch (erro) {
        // Tratamento simples para CPF duplicado (restrição UNIQUE)
        if (isErroCpfDuplicado(erro)) {
            return res.status(409).json({ erro: "Este CPF já está cadastrado." });
        }
        res.status(500).json({ erro: "Erro ao cadastrar aluno", detalhes: erro.message });
    }
};

// 2. READ ALL (Listagem Geral)
const listarAlunos = async (req, res) => {
    try {
        const pool = db.getPool();
        const [linhas] = await pool.query('SELECT * FROM alunos');
        res.status(200).json(linhas);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao listar alunos" });
    }
};

// 3. READ ONE (Consulta Individual)
const buscarAluno = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = db.getPool();
        const [linhas] = await pool.query('SELECT * FROM alunos WHERE id = ?', [id]);

        if (linhas.length === 0) {
            return res.status(404).json({ erro: "Aluno não encontrado!" });
        }

        res.status(200).json(linhas[0]);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao buscar aluno" });
    }
};

// 4. UPDATE (Atualização)
const atualizarAluno = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, cpf, tipoPlano, senha } = req.body;
        const pool = db.getPool();

        let estrategia;
        if (tipoPlano === 'mensal') estrategia = new PlanoMensalStrategy();
        else if (tipoPlano === 'trimestral') estrategia = new PlanoTrimestralStrategy();
        else if (tipoPlano === 'anual') estrategia = new PlanoAnualStrategy();
        else return res.status(400).json({ erro: "Plano inválido!" });

        // Recalcula a mensalidade a partir do valor base atual do plano (regra centralizada no servidor)
        const [planos] = await pool.query('SELECT valor FROM planos WHERE tipo = ?', [tipoPlano]);
        if (planos.length === 0) {
            return res.status(400).json({ erro: "Plano inválido!" });
        }
        const calculadora = new CalculadoraDeMensalidade(estrategia);
        const valorComDesconto = calculadora.calcularTotal(planos[0].valor);

        const query = senha
            ? 'UPDATE alunos SET nome = ?, cpf = ?, tipoPlano = ?, valorMensalidade = ?, senha = ? WHERE id = ?'
            : 'UPDATE alunos SET nome = ?, cpf = ?, tipoPlano = ?, valorMensalidade = ? WHERE id = ?';
        const params = senha
            ? [nome, cpf, tipoPlano, valorComDesconto, senha, id]
            : [nome, cpf, tipoPlano, valorComDesconto, id];

        const [resultado] = await pool.query(query, params);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: "Aluno não encontrado para atualização!" });
        }

        res.status(200).json({ mensagem: "Dados do aluno atualizados com sucesso!", valorMensalidade: valorComDesconto });
    } catch (erro) {
        if (isErroCpfDuplicado(erro)) {
            return res.status(409).json({ erro: "Este CPF já está cadastrado." });
        }
        res.status(500).json({ erro: "Erro ao atualizar aluno", detalhes: erro.message });
    }
};

// 5. DELETE (Exclusão)
const deletarAluno = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = db.getPool();

        const [resultado] = await pool.query('DELETE FROM alunos WHERE id = ?', [id]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: "Aluno não encontrado para exclusão!" });
        }

        res.status(200).json({ mensagem: "Aluno removido com sucesso!" });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao excluir aluno" });
    }
};

module.exports = { criarAluno, listarAlunos, buscarAluno, atualizarAluno, deletarAluno };