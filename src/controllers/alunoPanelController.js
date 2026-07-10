const db = require('../config/database');

// --- GESTÃO DE TREINOS ---
const adicionarTreino = async (req, res) => {
    try {
        const { aluno_id } = req.params;
        const { dia_semana, nome_exercicio, series, repeticoes } = req.body;
        const pool = db.getPool();

        await pool.query(
            'INSERT INTO treinos (aluno_id, dia_semana, nome_exercicio, series, repeticoes) VALUES (?, ?, ?, ?, ?)',
            [aluno_id, dia_semana, nome_exercicio, series, repeticoes]
        );
        res.status(201).json({ mensagem: "Exercício adicionado ao treino com sucesso!" });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao adicionar treino" });
    }
};

const buscarTreinos = async (req, res) => {
    try {
        const { aluno_id } = req.params;
        const pool = db.getPool();
        // Traz os treinos do aluno específico
        const [treinos] = await pool.query('SELECT * FROM treinos WHERE aluno_id = ?', [aluno_id]);
        res.status(200).json(treinos);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao buscar treinos" });
    }
};

const atualizarCargaTreino = async (req, res) => {
    try {
        const { treino_id } = req.params;
        const { carga_kg } = req.body; // O peso que o aluno conseguiu levantar hoje
        const pool = db.getPool();
        
        await pool.query('UPDATE treinos SET carga_kg = ? WHERE id = ?', [carga_kg, treino_id]);
        res.status(200).json({ mensagem: "Carga registada com sucesso!" });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao atualizar carga" });
    }
};

// --- HISTÓRICO DE PESO CORPORAL ---
const registrarPeso = async (req, res) => {
    try {
        const { aluno_id } = req.params;
        const { peso, data_registro } = req.body;
        const pool = db.getPool();

        await pool.query(
            'INSERT INTO historico_peso (aluno_id, peso, data_registro) VALUES (?, ?, ?)',
            [aluno_id, peso, data_registro]
        );
        res.status(201).json({ mensagem: "Peso corporal registado!" });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao registar peso corporal" });
    }
};

const buscarHistoricoPeso = async (req, res) => {
    try {
        const { aluno_id } = req.params;
        const pool = db.getPool();
        // Ordena pela data mais recente primeiro
        const [historico] = await pool.query('SELECT * FROM historico_peso WHERE aluno_id = ? ORDER BY data_registro DESC', [aluno_id]);
        res.status(200).json(historico);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao buscar histórico" });
    }
};

module.exports = { adicionarTreino, buscarTreinos, atualizarCargaTreino, registrarPeso, buscarHistoricoPeso };