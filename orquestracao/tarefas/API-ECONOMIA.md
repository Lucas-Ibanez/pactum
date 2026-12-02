# API da economia v1 — contrato entre oráculo (T-019) e motor (T-020)

Decisão do orquestrador em 01/12/2026; Parte A aprovada pelo Lucas (Parte B pendente). O oráculo escreve testes contra esta interface sem ver implementação, usando só os valores do roteiro. O motor a implementa a partir só dos parâmetros de entrada, sem ler o roteiro nem as colunas de resultado dos CSV. Mudar esta interface exige atualizar os dois contratos.

Fontes: docs/roteiro-v2.md §11 (exemplo econômico principal) e §18 (economia ampliada e sensibilidades); docs/stack-v2.md §13.1 item 11 ("570 vs 750 mil em três anos; dez linhas de §18.2, inclusive desconto 10% = 194,1"); dados/canonico/dados/sensibilidades.csv e economia_tres_anos.csv (só colunas de entrada); dados/canonico/documentos/D18.md.

Natureza dos números: hipóteses do caso, em USD constantes de 2026, sem cotação, estudo de tempos nem ganho medido. O motor calcula a conta; não a valida comercialmente.

## Parte A — domínio

### Dados gerados

`ferramentas/compilar_dados.ts` passa a gerar `src/gerado/economia.ts` com **só parâmetros de entrada**, em centavos inteiros:

- `cenariosEconomia`: um item por linha de `sensibilidades.csv`, na ordem do arquivo, com `id` (coluna `scenario`) e `parametros` (`implantacaoCentavos` ← `setup_usd`, `assinaturaAnualCentavos` ← `annual_fee_usd`, `retidosAnualCentavos` ← `retained_usd`, `alternativaAnualCentavos` ← `alternative_annual_usd`, `anos` ← `years`, `taxaDesconto` ← `discount_rate`, `extraordinariosAnualCentavos` ← `extra_annual_usd`).
- As colunas `annual_equivalent_usd` e `difference_annual_equivalent_usd` de `sensibilidades.csv` e `total_with_pacto_usd` e `difference_usd` de `economia_tres_anos.csv` **não são lidas** pelo compilador nem chegam ao gerado.
- O compilador valida os CSV (inteiros em USD convertidos para centavos, anos inteiros positivos, taxa entre 0 e 1, `synthetic` verdadeiro) e confere que as colunas de entrada de `economia_tres_anos.csv` coincidem com o cenário `base` (alternativa, assinatura recorrente, retidos, implantação só no ano 1). Isso é consistência de entrada, não oráculo.
- Quem grava `src/gerado/economia.ts` é o orquestrador, rodando o compilador revisado, com revisão da baseline de proteção.

### Módulo

`src/dominio/economia.ts`, domínio puro (sem React, relógio, rede ou leitura de arquivo).

```ts
export interface ParametrosEconomia {
  readonly implantacaoCentavos: number;
  readonly assinaturaAnualCentavos: number;
  readonly retidosAnualCentavos: number;
  readonly alternativaAnualCentavos: number;
  readonly anos: number;
  readonly taxaDesconto: number;            // 0 = sem desconto; 0.1 = 10% a.a.
  readonly extraordinariosAnualCentavos: number;
}
export interface AnoEconomia {
  readonly ano: number;                     // 1..anos
  readonly alternativaCentavos: number;
  readonly comPactumCentavos: number;
  readonly diferencaCentavos: number;       // alternativa − com Pactum
}
export interface ResultadoEconomia {
  readonly anos: readonly AnoEconomia[];
  readonly totalAlternativaCentavos: number;
  readonly totalComPactumCentavos: number;
  readonly diferencaTotalCentavos: number;
  readonly equivalenteAnualComPactumCentavos: number;
  readonly diferencaEquivalenteAnualCentavos: number;  // alternativa anual − equivalente com Pactum
  readonly economiaRecorrenteAnualCentavos: number;    // alternativa − (assinatura + retidos + extraordinários)
  readonly percentualEquivalente: number;              // diferença equivalente ÷ alternativa anual (0.24 = 24%)
}
export function calcularEconomia(p: ParametrosEconomia): ResultadoEconomia;
export function economiaDoCaso(): {
  readonly base: ResultadoEconomia;
  readonly sensibilidades: readonly { readonly id: string; readonly resultado: ResultadoEconomia }[];
};
```

### Regras

- **Por ano:** com Pactum no ano `t` = assinatura + retidos + extraordinários, mais a implantação só no ano 1. Alternativa = alternativa anual. Diferença = alternativa − com Pactum.
- **Totais:** soma simples dos anos, sem desconto.
- **Equivalente anual com Pactum:** sem desconto (`taxaDesconto` = 0), `(implantação + anos × (assinatura + retidos + extraordinários)) ÷ anos`. Com desconto, implantação no instante zero e recorrência no fim de cada ano: `(assinatura + retidos + extraordinários) + implantação ÷ Σ(1 + taxa)^(−t)`, para t = 1..anos.
- **Arredondamento:** só os valores que resultam de divisão (equivalente anual e diferença equivalente) são arredondados ao centavo mais próximo, com meio centavo para cima; os demais já são inteiros.
- **`economiaDoCaso`:** `base` é o resultado do cenário `base`; `sensibilidades` traz os dez cenários na ordem de `cenariosEconomia`, inclusive o `base`.
- Ausência não é zero: um parâmetro ausente nos dados falha na compilação; o motor não completa com zero.

### Valores de referência (para o oráculo, do roteiro)

- §11: anos 1 a 3 com Pactum 230, 170 e 170 mil; alternativa 250 mil por ano; três anos 570 contra 750 mil; diferença 20, 80 e 80 mil, total 180 mil; equivalente anual 60 mil, ou 24%; economia recorrente 80 mil por ano.
- §18.2, em mil anuais equivalentes, com uma casa: base 190,0 / 250 / +60,0; alternativa190 190,0 / 190 / 0; alternativa130 190,0 / 130 / −60,0; retidos80 220,0 / 250 / +30,0; implantacao120 210,0 / 250 / +40,0; dois_anos 200,0 / 250 / +50,0; desconto10 194,1 / 250 / +55,9 (no texto, 194,1269 mil); extra30 220,0 / 250 / +30,0; preco150_retidos70 240,0 / 250 / +10,0; conjunto_desfavoravel 240,0 / 220 / −20,0.
- Comparação exata em centavos, salvo o cenário com desconto, em que o roteiro só dá 194,1269 mil: o oráculo aceita ±5 centavos em torno de 19.412.690 centavos (e o espelho na diferença).

## Parte B — tela (proposta, depende de decisão do Lucas)

A tabela de três anos, o destaque ("US$ 60 mil por ano de economia equivalente neste cenário de três anos; 24% do custo alternativo; sem desconto financeiro"), a economia recorrente e as dez sensibilidades sob demanda vêm de `economiaDoCaso()`, rotuladas como hipótese do caso. O lugar na jornada é decisão do Lucas (etapa 7 atual ou uma etapa nova "A conta para o proprietário", a cena S6 do roteiro). Os contratos de e2e e interface (T-021 e T-022) serão escritos depois dessa decisão e da integração da Parte A.
