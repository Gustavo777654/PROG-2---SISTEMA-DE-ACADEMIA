const db = require('../config/database');

// CREATE: Registra uma nova avaliação física para um aluno
const criarAvaliacao = async (req, res) => {
    try {
        const { alunoId, peso, altura, percentualGordura, medidas } = req.body;

        if (!alunoId || !peso || !altura) {
            return res.status(400).json({ erro: "Campos obrigatórios em falta: alunoId, peso e altura." });
        }

        const pool = db.getPool();
        const [resultado] = await pool.query(
            'INSERT INTO avaliacoes_fisicas (aluno_id, peso, altura, percentual_gordura, medidas) VALUES (?, ?, ?, ?, ?)',
            [alunoId, peso, altura, percentualGordura || null, JSON.stringify(medidas || {})]
        );

        res.status(201).json({
            mensagem: "Avaliação física registada com sucesso!",
            id_gerado: resultado.insertId
        });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao registar avaliação física", detalhes: erro.message });
    }
};

// READ: Lista o histórico de avaliações físicas de um aluno específico
const listarAvaliacoesPorAluno = async (req, res) => {
    try {
        const { alunoId } = req.params;
        const pool = db.getPool();
        const [linhas] = await pool.query(
            'SELECT * FROM avaliacoes_fisicas WHERE aluno_id = ? ORDER BY data_avaliacao DESC',
            [alunoId]
        );

        res.status(200).json(linhas);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao buscar avaliações físicas", detalhes: erro.message });
    }
};

module.exports = { criarAvaliacao, listarAvaliacoesPorAluno };
