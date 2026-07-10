// Testes unitários da regra de negócio de cálculo de mensalidade (Strategy Pattern).
// Não dependem de banco de dados, então podem rodar com: npm test
const test = require('node:test');
const assert = require('node:assert');

const {
    PlanoMensalStrategy,
    PlanoTrimestralStrategy,
    PlanoAnualStrategy,
    CalculadoraDeMensalidade
} = require('../src/patterns/CalculoPlanoStrategy');

test('Plano mensal não aplica desconto', () => {
    const calculadora = new CalculadoraDeMensalidade(new PlanoMensalStrategy());
    assert.strictEqual(calculadora.calcularTotal(100), 100);
});

test('Plano trimestral aplica 10% de desconto', () => {
    const calculadora = new CalculadoraDeMensalidade(new PlanoTrimestralStrategy());
    assert.strictEqual(calculadora.calcularTotal(100), 90);
});

test('Plano anual aplica 20% de desconto', () => {
    const calculadora = new CalculadoraDeMensalidade(new PlanoAnualStrategy());
    assert.strictEqual(calculadora.calcularTotal(200), 160);
});

test('É possível trocar a estratégia em tempo de execução', () => {
    const calculadora = new CalculadoraDeMensalidade(new PlanoMensalStrategy());
    assert.strictEqual(calculadora.calcularTotal(100), 100);

    calculadora.setEstrategia(new PlanoAnualStrategy());
    assert.strictEqual(calculadora.calcularTotal(100), 80);
});
