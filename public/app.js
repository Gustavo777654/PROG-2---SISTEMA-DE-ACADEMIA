const apiUrl = '/api/alunos';
let modalAluno;
let planosCache = [];

// Inicializa o modal do Bootstrap e carrega os dados quando a página abre
document.addEventListener('DOMContentLoaded', () => {
    modalAluno = new bootstrap.Modal(document.getElementById('alunoModal'));
    carregarAlunos();
    carregarPlanos();

    document.getElementById('tipoPlano').addEventListener('change', atualizarPreviaValor);
});

// Busca os valores base dos planos (definidos pelo administrador) para exibir a prévia do valor
async function carregarPlanos() {
    try {
        const resposta = await fetch('/api/planos');
        planosCache = await resposta.json();
        atualizarPreviaValor();
    } catch (erro) {
        console.error('Erro ao carregar planos:', erro);
    }
}

// Replica a regra de desconto apenas para exibir uma prévia (o cálculo oficial é feito no servidor)
function atualizarPreviaValor() {
    const tipoPlano = document.getElementById('tipoPlano').value;
    const plano = planosCache.find(p => p.tipo === tipoPlano);
    const campoValor = document.getElementById('valorCalculado');

    if (!plano) {
        campoValor.value = '';
        return;
    }

    const descontos = { mensal: 1, trimestral: 0.90, anual: 0.80 };
    const valorFinal = plano.valor * (descontos[tipoPlano] ?? 1);
    campoValor.value = `R$ ${valorFinal.toFixed(2)}`;
}

// READ ALL: Pede os alunos ao servidor e constrói a tabela
async function carregarAlunos() {
    try {
        const resposta = await fetch(apiUrl);
        const alunos = await resposta.json();
        
        const tbody = document.getElementById('tabelaAlunosBody');
        tbody.innerHTML = ''; // Limpa a tabela antes de preencher

        alunos.forEach(aluno => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${aluno.id}</td>
                <td>${aluno.nome}</td>
                <td>${aluno.cpf}</td>
                <td><span class="badge bg-info text-dark">${aluno.tipoPlano.toUpperCase()}</span></td>
                <td>R$ ${parseFloat(aluno.valorMensalidade).toFixed(2)}</td>
                <td class="text-center">
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="editarAluno(${aluno.id})">
                        <i class="bi bi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="excluirAluno(${aluno.id})">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (erro) {
        console.error('Erro ao carregar a lista:', erro);
    }
}

// Prepara o formulário para um NOVO registo (limpa os campos)
function prepararCadastro() {
    document.getElementById('alunoId').value = '';
    document.getElementById('alunoForm').reset();
    document.getElementById('modalTitle').innerText = 'Cadastrar Aluno';
    atualizarPreviaValor();
}

// CREATE e UPDATE: Envia os dados do formulário para o Back-end
async function salvarAluno() {
    const id = document.getElementById('alunoId').value;
    const nome = document.getElementById('nome').value;
    const cpf = document.getElementById('cpf').value;
    const senha = document.getElementById('senha').value;
    const tipoPlano = document.getElementById('tipoPlano').value;

    const dadosAluno = { nome, cpf, tipoPlano };
    if (senha) dadosAluno.senha = senha; // Só envia se o usuário informou algo

    // Se tiver um ID, é uma edição (PUT), senão, é um novo registo (POST)
    const metodo = id ? 'PUT' : 'POST';
    const url = id ? `${apiUrl}/${id}` : apiUrl;

    try {
        const resposta = await fetch(url, {
            method: metodo,
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(dadosAluno)
        });

        if (resposta.ok) {
            modalAluno.hide(); // Fecha a janela modal
            carregarAlunos();  // Atualiza a tabela com os novos dados
        } else {
            const erro = await resposta.json();
            alert(`Atenção: ${erro.erro}`);
        }
    } catch (erro) {
        console.error('Erro ao guardar:', erro);
    }
}

// READ ONE: Busca os dados de um aluno e preenche o modal para edição
async function editarAluno(id) {
    try {
        const resposta = await fetch(`${apiUrl}/${id}`);
        if (resposta.ok) {
            const aluno = await resposta.json();
            
            document.getElementById('alunoId').value = aluno.id;
            document.getElementById('nome').value = aluno.nome;
            document.getElementById('cpf').value = aluno.cpf;
            document.getElementById('senha').value = '';
            document.getElementById('tipoPlano').value = aluno.tipoPlano;
            atualizarPreviaValor();

            document.getElementById('modalTitle').innerText = 'Editar Aluno';
            modalAluno.show();
        }
    } catch (erro) {
        console.error('Erro ao buscar detalhes do aluno:', erro);
    }
}

// DELETE: Remove um aluno da base de dados
async function excluirAluno(id) {
    if (confirm('Tem a certeza que deseja eliminar este aluno?')) {
        try {
            const resposta = await fetch(`${apiUrl}/${id}`, {
                method: 'DELETE'
            });

            if (resposta.ok) {
                carregarAlunos(); // Atualiza a tabela após a eliminação
            }
        } catch (erro) {
            console.error('Erro ao eliminar:', erro);
        }
    }
}
