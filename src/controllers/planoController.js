const db = require('../config/database');

// READ ALL: Lista os planos disponíveis e o valor base atual de cada um
const listarPlanos = async (req, res) => {
    try {
        const pool = db.getPool();
        const [linhas] = await pool.query('SELECT * FROM planos');
        res.status(200).json(linhas);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao listar planos", detalhes: erro.message });
    }
};

// UPDATE: Permite ao administrador alterar o valor base de um plano
const atualizarPlano = async (req, res) => {
    try {
        const { tipo } = req.params;
        const { valor } = req.body;

        if (valor === undefined || isNaN(valor)) {
            return res.status(400).json({ erro: "O campo 'valor' é obrigatório e deve ser numérico." });
        }

        const pool = db.getPool();
        const [resultado] = await pool.query('UPDATE planos SET valor = ? WHERE tipo = ?', [valor, tipo]);

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: "Plano não encontrado." });
        }

        res.status(200).json({ mensagem: `Valor do plano '${tipo}' atualizado com sucesso!` });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao atualizar plano", detalhes: erro.message });
    }
};

module.exports = { listarPlanos, atualizarPlano };
