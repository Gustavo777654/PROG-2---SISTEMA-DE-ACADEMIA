const { DatabaseSync } = require('node:sqlite');
const fs = require('fs');
const path = require('path');

const CAMINHO_BANCO = path.join(__dirname, '..', '..', 'database.sqlite');
const CAMINHO_SCRIPT_SQL = path.join(__dirname, '..', '..', 'database.sql');

class Database {
    constructor() {
        if (!Database.instance) {
            const bancoJaExiste = fs.existsSync(CAMINHO_BANCO);

            console.log('Iniciando conexão com o banco SQLite...');
            this.db = new DatabaseSync(CAMINHO_BANCO);
            this.db.exec('PRAGMA foreign_keys = ON;');

            // Zero configuração: se o arquivo do banco ainda não existe, ele é
            // criado e populado automaticamente a partir do dump (database.sql).
            if (!bancoJaExiste) {
                console.log('Banco de dados não encontrado. Criando e populando automaticamente a partir de database.sql...');
                const script = fs.readFileSync(CAMINHO_SCRIPT_SQL, 'utf8');
                this.db.exec(script);
                console.log(`Banco de dados criado com sucesso em: ${CAMINHO_BANCO}`);
            }

            Database.instance = this;
        }

        return Database.instance;
    }

    // Mantém compatibilidade com o restante do código, que faz:
    //   const pool = db.getPool();
    //   const [linhas] = await pool.query('SELECT ...', [param]);
    //   const [resultado] = await pool.query('INSERT/UPDATE/DELETE ...', [param]);
    getPool() {
        return this;
    }

    // Emula a interface do mysql2 (pool.query), mas por baixo dos panos usa o
    // módulo nativo node:sqlite (síncrono). Retorna sempre uma Promise para que
    // o restante do código (que usa async/await) continue funcionando igual.
    query(sql, params = []) {
        return new Promise((resolve, reject) => {
            try {
                const statement = this.db.prepare(sql);
                const comando = sql.trim().slice(0, 6).toUpperCase();

                if (comando === 'SELECT') {
                    const linhas = statement.all(...params);
                    resolve([linhas]);
                } else {
                    const info = statement.run(...params);
                    resolve([{
                        insertId: Number(info.lastInsertRowid),
                        affectedRows: info.changes
                    }]);
                }
            } catch (erro) {
                reject(erro);
            }
        });
    }
}

const instanciaUnica = new Database();
module.exports = instanciaUnica;
