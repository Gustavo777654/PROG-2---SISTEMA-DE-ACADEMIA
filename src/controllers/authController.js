const db = require('../config/database');

const login = async (req, res) => {
    try {
        const { cpf, senha } = req.body;
        const pool = db.getPool();

        // Procura o aluno pelo CPF (ignora espaços extras acidentais)
        const cpfLimpo = (cpf || '').trim();
        const [linhas] = await pool.query('SELECT * FROM alunos WHERE cpf = ?', [cpfLimpo]);

        if (linhas.length === 0) {
            return res.status(404).json({ erro: "Utilizador não encontrado! Verifique se digitou o CPF (e não o nome) corretamente." });
        }

        const aluno = linhas[0];

        // Verifica se a palavra-passe coincide
        if (aluno.senha !== senha) {
            return res.status(401).json({ erro: "Palavra-passe incorreta!" });
        }

        // Como é um projeto académico, em vez de usar tokens complexos (JWT), 
        // devolvemos os dados básicos para o Front-end guardar na sessão.
        res.status(200).json({
            mensagem: "Login realizado com sucesso!",
            aluno: {
                id: aluno.id,
                nome: aluno.nome,
                cpf: aluno.cpf,
                tipoPlano: aluno.tipoPlano
            }
        });
    } catch (erro) {
        res.status(500).json({ erro: "Erro ao realizar o login" });
    }
};

module.exports = { login };