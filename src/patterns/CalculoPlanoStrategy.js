class EstratégiaDePlano {
    calcular(valorBase) {
        throw new Error("O método calcular() deve ser implementado.");
    }
}

// Estratégia 1: Plano Mensal (sem desconto)
class PlanoMensalStrategy extends EstratégiaDePlano {
    calcular(valorBase) {
        return valorBase; 
    }
}

// Estratégia 2: Plano Trimestral (10% de desconto)
class PlanoTrimestralStrategy extends EstratégiaDePlano {
    calcular(valorBase) {
        return valorBase * 0.90; 
    }
}

// Estratégia 3: Plano Anual (20% de desconto)
class PlanoAnualStrategy extends EstratégiaDePlano {
    calcular(valorBase) {
        return valorBase * 0.80; 
    }
}

// O "Contexto" que vai usar a estratégia correta
class CalculadoraDeMensalidade {
    constructor(estrategia) {
        this.estrategia = estrategia;
    }

    // Permite trocar a estratégia em tempo de execução
    setEstrategia(estrategia) {
        this.estrategia = estrategia;
    }

    calcularTotal(valorBase) {
        return this.estrategia.calcular(valorBase);
    }
}

module.exports = {
    PlanoMensalStrategy,
    PlanoTrimestralStrategy,
    PlanoAnualStrategy,
    CalculadoraDeMensalidade
};