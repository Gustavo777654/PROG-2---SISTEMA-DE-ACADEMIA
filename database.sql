-- =========================================================
-- GymPro Manager - Script de Criação e População do Banco
-- Sistema de Gestão de Academia - Programação II
-- Banco de dados: SQLite
--
-- Este arquivo é executado AUTOMATICAMENTE pela aplicação na
-- primeira vez que o servidor sobe (caso o arquivo
-- "database.sqlite" ainda não exista), então normalmente você
-- não precisa rodar nada manualmente.
--
-- Caso queira (re)criar o banco manualmente, use o CLI do SQLite:
--   sqlite3 database.sqlite < database.sql
-- =========================================================

PRAGMA foreign_keys = OFF;

DROP TABLE IF EXISTS avaliacoes_fisicas;
DROP TABLE IF EXISTS historico_peso;
DROP TABLE IF EXISTS treinos;
DROP TABLE IF EXISTS alunos;
DROP TABLE IF EXISTS planos;

PRAGMA foreign_keys = ON;

-- ---------------------------------------------------------
-- Tabela de Planos (preços base administrados pelo Admin)
-- ---------------------------------------------------------
CREATE TABLE planos (
    tipo TEXT PRIMARY KEY,
    valor REAL NOT NULL
);

INSERT INTO planos (tipo, valor) VALUES
    ('mensal', 100.00),
    ('trimestral', 100.00),
    ('anual', 100.00);

-- ---------------------------------------------------------
-- Tabela de Alunos
-- ---------------------------------------------------------
CREATE TABLE alunos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cpf TEXT NOT NULL UNIQUE,
    senha TEXT NOT NULL DEFAULT '123456',
    tipoPlano TEXT NOT NULL,
    valorMensalidade REAL NOT NULL,
    ativo INTEGER NOT NULL DEFAULT 1,
    data_matricula TEXT NOT NULL DEFAULT (datetime('now', 'localtime')),
    data_vencimento TEXT NOT NULL DEFAULT (date('now', '+30 days'))
);

-- ---------------------------------------------------------
-- Tabela de Treinos (rotina de exercícios de cada aluno)
-- ---------------------------------------------------------
CREATE TABLE treinos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    aluno_id INTEGER NOT NULL,
    dia_semana TEXT NOT NULL,
    nome_exercicio TEXT NOT NULL,
    series INTEGER NOT NULL,
    repeticoes TEXT NOT NULL,
    carga_kg REAL NOT NULL DEFAULT 0,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- Tabela de Histórico de Peso Corporal
-- ---------------------------------------------------------
CREATE TABLE historico_peso (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    aluno_id INTEGER NOT NULL,
    peso REAL NOT NULL,
    data_registro TEXT NOT NULL,
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- Tabela de Avaliações Físicas
-- ---------------------------------------------------------
CREATE TABLE avaliacoes_fisicas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    aluno_id INTEGER NOT NULL,
    peso REAL NOT NULL,
    altura REAL NOT NULL,
    percentual_gordura REAL,
    medidas TEXT,
    data_avaliacao TEXT NOT NULL DEFAULT (date('now')),
    FOREIGN KEY (aluno_id) REFERENCES alunos(id) ON DELETE CASCADE
);

-- ---------------------------------------------------------
-- Dados de exemplo (facilita testes/avaliação)
-- ---------------------------------------------------------
INSERT INTO alunos (nome, cpf, senha, tipoPlano, valorMensalidade, data_vencimento) VALUES
    ('João da Silva', '111.222.333-44', '123456', 'mensal', 100.00, date('now', '+30 days')),
    ('Maria Oliveira', '222.333.444-55', '123456', 'trimestral', 90.00, date('now', '-5 days'));

INSERT INTO treinos (aluno_id, dia_semana, nome_exercicio, series, repeticoes, carga_kg) VALUES
    (1, 'Segunda-feira', 'Supino Reto', 3, '10 a 12', 40.00),
    (1, 'Segunda-feira', 'Agachamento', 4, '8 a 10', 60.00),
    (1, 'Quarta-feira', 'Puxada Frontal', 3, '10 a 12', 35.00);

INSERT INTO historico_peso (aluno_id, peso, data_registro) VALUES
    (1, 82.5, date('now', '-14 days')),
    (1, 81.0, date('now', '-7 days')),
    (1, 80.2, date('now'));
