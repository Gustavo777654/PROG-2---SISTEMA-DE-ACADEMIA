if (!localStorage.getItem('adminLogado')) {
    window.location.href = '/login-admin.html';
}

function sair() {
    localStorage.removeItem('adminLogado');
    window.location.href = '/login-admin.html';
}

document.addEventListener('DOMContentLoaded', () => {
    carregarAlunos();
    carregarPrecos();
});

async function carregarAlunos() {
    const res = await fetch('/api/admin/alunos');
    const alunos = await res.json();
    const tbody = document.getElementById('tabelaAlunos');
    tbody.innerHTML = '';

    const hoje = new Date();

    alunos.forEach(aluno => {
        const dataVenc = new Date(aluno.data_vencimento);
        const dataFormatada = dataVenc.toLocaleDateString('pt-PT');
        
        // Verifica se está atrasado
        let badgeStatus = '<span class="badge bg-success">Em dia</span>';
        let botãoPagar = `<button class="btn btn-sm btn-primary" onclick="registrarPagamento(${aluno.id})">Renovar</button>`;
        
        if (dataVenc < hoje) {
            badgeStatus = '<span class="badge bg-danger">Vencido</span>';
            botãoPagar = `<button class="btn btn-sm btn-warning" onclick="registrarPagamento(${aluno.id})">Quitar Dívida</button>`;
        }

        tbody.innerHTML += `
            <tr>
                <td><strong>${aluno.nome}</strong><br><small class="text-muted">${aluno.cpf}</small></td>
                <td><span class="badge bg-secondary">${aluno.tipoPlano.toUpperCase()}</span></td>
                <td>${dataFormatada}</td>
                <td>${badgeStatus}</td>
                <td>${botãoPagar}</td>
            </tr>
        `;
    });
}

async function registrarPagamento(id) {
    if (confirm("Confirmar o recebimento do pagamento deste aluno?")) {
        await fetch(`/api/admin/alunos/${id}/pagar`, { method: 'PUT' });
        carregarAlunos(); // Atualiza a tela
    }
}

async function carregarPrecos() {
    const res = await fetch('/api/admin/planos');
    const planos = await res.json();
    const div = document.getElementById('tabelaPrecos');
    div.innerHTML = '';

    planos.forEach(p => {
        div.innerHTML += `
            <div class="mb-3">
                <label class="form-label fw-bold text-capitalize">${p.tipo}</label>
                <div class="input-group">
                    <span class="input-group-text">R$</span>
                    <input type="number" id="preco-${p.tipo}" class="form-control" value="${p.valor}">
                    <button class="btn btn-success" onclick="salvarPreco('${p.tipo}')"><i class="bi bi-check2"></i></button>
                </div>
            </div>
        `;
    });
}

async function salvarPreco(tipo) {
    const valor = document.getElementById(`preco-${tipo}`).value;
    await fetch(`/api/admin/planos/${tipo}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ valor })
    });
    alert(`Preço do plano ${tipo} atualizado com sucesso! Novos alunos usarão este valor.`);
}