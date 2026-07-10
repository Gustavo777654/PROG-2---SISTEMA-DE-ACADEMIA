const express = require('express');
const alunoRoutes = require('./src/routes/alunoRoutes');
const avaliacaoRoutes = require('./src/routes/avaliacaoRoutes');
const painelRoutes = require('./src/routes/alunoPanelRoutes');
const planoRoutes = require('./src/routes/planoRoutes');
const adminRoutes = require('./src/routes/adminRoutes');

const app = express();

app.use(express.json());
app.use(express.static('public'));

app.use('/api/alunos', alunoRoutes);
app.use('/api/avaliacoes', avaliacaoRoutes);
app.use('/api/painel', painelRoutes);
app.use('/api/planos', planoRoutes);
app.use('/api/admin', adminRoutes);

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000. Acesse http://localhost:3000');
});