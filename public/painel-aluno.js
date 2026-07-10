// Verifica se há um aluno logado no localStorage. Se não houver, expulsa para o login.
const alunoStr = localStorage.getItem('alunoLogado');
if (!alunoStr) {
    window.location.href = '/login.html';
}

const aluno = JSON.parse(alunoStr);

document.addEventListener('DOMContentLoaded', () => {
    // Preenche os dados do perfil
    document.getElementById('boasVindas').innerText = `Olá, ${aluno.nome}!`;
    document.getElementById('planoAluno').innerText = aluno.tipoPlano.toUpperCase();

    carregarTreinos();
    carregarPesos();
});

function terminarSessao() {
    localStorage.removeItem('alunoLogado');
    window.location.href = '/login.html';
}

// --- LÓGICA DE TREINOS ---
document.getElementById('formTreino').addEventListener('submit', async (e) => {
    e.preventDefault();
    const dadosTreino = {
        dia_semana: document.getElementById('diaSemana').value,
        nome_exercicio: document.getElementById('nomeExercicio').value,
        series: document.getElementById('series').value,
        repeticoes: document.getElementById('repeticoes').value
    };

    await fetch(`/api/painel/${aluno.id}/treinos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dadosTreino)
    });
    
    document.getElementById('formTreino').reset();
    carregarTreinos();
});

async function carregarTreinos() {
    const resposta = await fetch(`/api/painel/${aluno.id}/treinos`);
    const treinos = await resposta.json();
    const container = document.getElementById('listaTreinos');
    container.innerHTML = '';

    // Agrupar treinos por dia da semana para ficar organizado
    const dias = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
    
    dias.forEach((dia, index) => {
        const treinosDoDia = treinos.filter(t => t.dia_semana === dia);
        if (treinosDoDia.length === 0) return;

        let htmlExercicios = treinosDoDia.map(t => `
            <div class="d-flex justify-content-between align-items-center border-bottom py-2">
                <div>
                    <strong>${t.nome_exercicio}</strong><br>
                    <small class="text-muted">${t.series} séries de ${t.repeticoes}</small>
                </div>
                <div class="d-flex align-items-center gap-2">
                    <input type="number" id="carga-${t.id}" class="form-control form-control-sm" style="width: 70px;" value="${t.carga_kg}" placeholder="Kg">
                    <button class="btn btn-sm btn-outline-success" onclick="atualizarCarga(${t.id})">Salvar Kg</button>
                </div>
            </div>
        `).join('');

        container.innerHTML += `
            <div class="accordion-item">
                <h2 class="accordion-header">
                    <button class="accordion-button ${index === 0 ? '' : 'collapsed'}" type="button" data-bs-toggle="collapse" data-bs-target="#dia${index}">
                        ${dia}
                    </button>
                </h2>
                <div id="dia${index}" class="accordion-collapse collapse ${index === 0 ? 'show' : ''}">
                    <div class="accordion-body">
                        ${htmlExercicios}
                    </div>
                </div>
            </div>
        `;
    });
}

async function atualizarCarga(treino_id) {
    const carga_kg = document.getElementById(`carga-${treino_id}`).value;
    await fetch(`/api/painel/treinos/${treino_id}/carga`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ carga_kg })
    });
    alert('Carga atualizada com sucesso!');
}

// --- LÓGICA DE PESO CORPORAL ---
document.getElementById('formPeso').addEventListener('submit', async (e) => {
    e.preventDefault();
    const peso = document.getElementById('pesoAtual').value;
    const data_registro = new Date().toISOString().split('T')[0]; // Pega a data de hoje no formato YYYY-MM-DD

    await fetch(`/api/painel/${aluno.id}/peso`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ peso, data_registro })
    });
    
    document.getElementById('pesoAtual').value = '';
    carregarPesos();
});

async function carregarPesos() {
    const resposta = await fetch(`/api/painel/${aluno.id}/peso`);
    const historico = await resposta.json();
    const lista = document.getElementById('listaPesos');
    
    lista.innerHTML = historico.map(h => {
        // Formatar data para exibição PT (DD/MM/YYYY)
        const dataFormatada = new Date(h.data_registro).toLocaleDateString('pt-PT');
        return `
        <li class="list-group-item d-flex justify-content-between align-items-center">
            ${dataFormatada}
            <span class="badge bg-primary rounded-pill">${h.peso} Kg</span>
        </li>
        `;
    }).join('');
}