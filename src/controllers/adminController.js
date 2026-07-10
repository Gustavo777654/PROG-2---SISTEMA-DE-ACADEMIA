const db = require('../config/database');

// Credenciais fixas do administrador (projeto acadêmico - sem cadastro de múltiplos admins)
const ADMIN_USUARIO = 'admin';
const ADMIN_SENHA = 'admin123';

// Autenticação do administrador
const login = (req, res) => {
    const { usuario, senha } = req.body;

    if (usuario === ADMIN_USUARIO && senha === ADMIN_SENHA) {
        return res.status(200).json({ mensagem: "Login de administrador realizado com sucesso!" });
    }

    res.status(401).json({ erro: "Usuário ou senha inválidos!" });
};

// READ ALL: Lista os alunos com status financeiro (em dia / vencido)
const listarAlunosAdmin = async (req, res) => {
    try {
        const pool = db.getPool();
        const [linhas] = await pool.query(
            'SELECT id, nome, cpf, tipoPlano, valorMensalidade, ativo, data_matricula, data_vencimento FROM alunos ORDER BY data_vencimento ASC'
        );
        res.status(200).json(linhas);
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao listar alunos", detalhes: erro.message });
    }
};

// UPDATE: Registra o pagamento/renovação da mensalidade de um aluno (+30 dias)
const registrarPagamento = async (req, res) => {
    try {
        const { id } = req.params;
        const pool = db.getPool();

        const [resultado] = await pool.query(
            `UPDATE alunos
             SET ativo = 1,
                 data_vencimento = date(
                    CASE WHEN data_vencimento < date('now') THEN date('now') ELSE data_vencimento END,
                    '+30 days'
                 )
             WHERE id = ?`,
            [id]
        );

        if (resultado.affectedRows === 0) {
            return res.status(404).json({ erro: "Aluno não encontrado." });
        }

        res.status(200).json({ mensagem: "Pagamento registado e mensalidade renovada com sucesso!" });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao registar pagamento", detalhes: erro.message });
    }
};

module.exports = { login, listarAlunosAdmin, registrarPagamento };
