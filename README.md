# GymPro Manager – Sistema de Gestão de Academia

Projeto avaliativo da disciplina **Programação II – 2026/01** (Sistemas de Informação – UEMG, Unidade Passos).

Sistema web completo para gestão de uma academia, contemplando o cadastro de alunos (CRUD completo), controle financeiro de mensalidades, gestão de planos, área de login/treino do aluno e registro de avaliações físicas.

## Tema escolhido

Sistema de Gestão de Academia, com foco no cadastro de alunos e no controle de mensalidades/planos.

## Tecnologias utilizadas

- **Front-end:** HTML5, CSS3, JavaScript puro (Vanilla JS) + Bootstrap 5 (estilo e responsividade) + Bootstrap Icons
- **Back-end:** Node.js com Express
- **Banco de Dados:** SQLite, através do módulo nativo `node:sqlite` do próprio Node.js (nenhuma dependência externa de banco é necessária)

## Estrutura do projeto

```
SISTEMA DE ACADEMIA/
├── database.sql              # Script de criação e população do banco (dump SQLite)
├── database.sqlite           # Arquivo do banco de dados (gerado automaticamente, não versionado)
├── server.js                 # Ponto de entrada do back-end (Express)
├── package.json
├── public/                   # Front-end (arquivos estáticos servidos pelo Express)
│   ├── index.html            # Gestão de alunos (CRUD principal)
│   ├── app.js
│   ├── login.html            # Login da Área do Aluno
│   ├── painel-aluno.html     # Painel do aluno (treinos e peso)
│   ├── painel-aluno.js
│   ├── login-admin.html      # Login do Painel Financeiro
│   ├── painel-admin.html     # Painel financeiro/administrativo
│   └── painel-admin.js
├── src/                      # Back-end
│   ├── config/database.js    # Conexão com o SQLite (node:sqlite) - padrão Singleton
│   ├── controllers/          # Regras de negócio e acesso ao banco
│   ├── routes/                # Definição dos endpoints REST
│   └── patterns/              # Strategy Pattern (cálculo de mensalidade por plano)
└── testes/
    └── aluno.test.js         # Testes unitários (node:test) da regra de cálculo de planos
```

## Dependências necessárias

- [Node.js](https://nodejs.org/) 22.5 ou superior (necessário para o módulo nativo `node:sqlite`)
- Pacotes NPM do projeto: apenas `express` (instalado via `npm install`)
- **Nenhum banco de dados externo precisa ser instalado ou configurado** — o SQLite é embutido no próprio Node.js e o arquivo do banco é criado automaticamente pela aplicação.

## Configuração do banco de dados

Zero configuração! Na primeira vez que o servidor for iniciado (`npm start`), a aplicação verifica se o arquivo `database.sqlite` já existe na raiz do projeto:

- Se **não existir**, ele é criado automaticamente e populado com todas as tabelas e dados de exemplo definidos em `database.sql`.
- Se **já existir**, a aplicação apenas se conecta a ele normalmente (preservando os dados já cadastrados).

Caso queira recriar o banco do zero manualmente (por exemplo, para "resetar" os dados), basta apagar o arquivo `database.sqlite` e iniciar o servidor novamente, ou, se tiver o CLI do SQLite instalado, rodar:

```bash
sqlite3 database.sqlite < database.sql
```

## Como executar o Back-end

```bash
# na raiz do projeto
npm install
npm start
```

O servidor Express sobe em `http://localhost:3000` e já serve o front-end estático (não é necessário nenhum servidor separado para o front-end, nem nenhum banco de dados separado).

> Observação: como o suporte a SQLite no Node.js ainda é uma feature experimental, um aviso (`ExperimentalWarning`) poderia aparecer no console — ele é apenas informativo e não afeta o funcionamento do sistema (o script `npm start` já roda com `--no-warnings` para manter o console limpo).

## Como executar o Front-end

O front-end é servido automaticamente pelo próprio back-end (arquivos da pasta `public/`). Basta abrir o navegador após rodar `npm start`.

## URLs do sistema

| URL | Descrição |
|---|---|
| `http://localhost:3000/` | Gestão de Alunos – CRUD completo (cadastrar, listar, editar, excluir) |
| `http://localhost:3000/login.html` | Login da Área do Aluno |
| `http://localhost:3000/painel-aluno.html` | Painel do aluno (treinos e histórico de peso), após login |
| `http://localhost:3000/login-admin.html` | Login do Painel Financeiro/Administrativo |
| `http://localhost:3000/painel-admin.html` | Painel financeiro (mensalidades e preços dos planos), após login |

**Credenciais de teste:**
- Administrador (Painel Financeiro): usuário `admin`, senha `admin123`
- Aluno de exemplo (Área do Aluno): CPF `111.222.333-44`, senha `123456` (criado pelo `database.sql`)

## Principais funcionalidades

- **CRUD completo de Alunos**: cadastro, listagem geral, consulta individual, edição e exclusão, com persistência em banco de dados (SQLite).
- **Cálculo automático de mensalidade**: o valor final é calculado no back-end (Strategy Pattern) a partir do valor base do plano (mensal, trimestral com 10% de desconto, anual com 20% de desconto), garantindo que a regra de negócio fique centralizada no servidor.
- **Gestão de Planos**: o administrador pode alterar o valor base de cada plano, refletindo automaticamente no cálculo de novas mensalidades.
- **Painel Financeiro (Admin)**: lista todos os alunos com status de pagamento (em dia/vencido) e permite registrar a renovação da mensalidade.
- **Área do Aluno**: login individual do aluno (CPF + senha), cadastro/consulta da própria rotina de treino (por dia da semana), atualização de carga levantada em cada exercício e registro/consulta do histórico de peso corporal.
- **Avaliações Físicas**: endpoint para registrar e consultar avaliações físicas (peso, altura, percentual de gordura e medidas) de um aluno, com persistência em banco.
- **Interface responsiva**: construída com Bootstrap 5, adaptando-se a diferentes tamanhos de tela.

## Endpoints disponíveis

Todos os endpoints retornam e recebem dados em formato **JSON**.

### Alunos (`/api/alunos`) – CRUD principal

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | `/api/alunos` | Lista todos os alunos cadastrados |
| GET | `/api/alunos/:id` | Consulta um aluno específico |
| POST | `/api/alunos` | Cadastra um novo aluno |
| PUT | `/api/alunos/:id` | Atualiza os dados de um aluno |
| DELETE | `/api/alunos/:id` | Exclui um aluno |

Exemplo de requisição `POST /api/alunos`:

```json
{
  "nome": "João da Silva",
  "cpf": "111.222.333-44",
  "senha": "123456",
  "tipoPlano": "mensal"
}
```

Exemplo de resposta:

```json
{
  "mensagem": "Aluno matriculado com sucesso!",
  "id_gerado": 3,
  "valorMensalidade": 100.00
}
```

### Planos (`/api/planos`) – consulta pública dos valores

| Método | Endpoint | Finalidade |
|---|---|---|
| GET | `/api/planos` | Lista os planos (`mensal`, `trimestral`, `anual`) e seus valores base |

### Avaliações Físicas (`/api/avaliacoes`)

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | `/api/avaliacoes` | Registra uma avaliação física (`alunoId`, `peso`, `altura`, `percentualGordura`, `medidas`) |
| GET | `/api/avaliacoes/aluno/:alunoId` | Lista o histórico de avaliações físicas de um aluno |

### Painel do Aluno (`/api/painel`)

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | `/api/painel/login` | Autentica o aluno por CPF e senha |
| GET | `/api/painel/:aluno_id/treinos` | Lista os exercícios da rotina de treino do aluno |
| POST | `/api/painel/:aluno_id/treinos` | Adiciona um exercício à rotina do aluno |
| PUT | `/api/painel/treinos/:treino_id/carga` | Atualiza a carga (kg) de um exercício |
| GET | `/api/painel/:aluno_id/peso` | Lista o histórico de peso corporal do aluno |
| POST | `/api/painel/:aluno_id/peso` | Registra um novo peso corporal |

### Administração (`/api/admin`)

| Método | Endpoint | Finalidade |
|---|---|---|
| POST | `/api/admin/login` | Autentica o administrador |
| GET | `/api/admin/alunos` | Lista os alunos com status financeiro (em dia/vencido) |
| PUT | `/api/admin/alunos/:id/pagar` | Registra o pagamento e renova a mensalidade (+30 dias) |
| GET | `/api/admin/planos` | Lista os planos e seus valores atuais |
| PUT | `/api/admin/planos/:tipo` | Atualiza o valor base de um plano (`{ "valor": 120.00 }`) |

## Testes

O projeto inclui testes unitários (usando o runner nativo `node:test`) para a regra de cálculo de mensalidade:

```bash
npm test
```

## Observações

- O sistema foi desenvolvido de forma autoral, com apoio de IA para organização, revisão e documentação (README), conforme permitido pelo enunciado do trabalho.
- Este README foi elaborado com o objetivo de refletir fielmente as funcionalidades implementadas no sistema.
