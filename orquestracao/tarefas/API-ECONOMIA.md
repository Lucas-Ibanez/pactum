# API da economia v1.1 — domínio (T-019 oráculo, T-020 motor) e etapa da jornada (T-021 e2e, T-022 interface)

Decisão do orquestrador em 01/12/2026; Parte A aprovada pelo Lucas e integrada (T-019 e T-020); Parte B aprovada pelo Lucas em 01/12/2026 (ECONOMIA-02). O oráculo escreve testes contra esta interface sem ver implementação, usando só os valores do roteiro. O motor a implementa a partir só dos parâmetros de entrada, sem ler o roteiro nem as colunas de resultado dos CSV. Mudar esta interface exige atualizar os dois contratos.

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

## Parte B — etapa "A conta para o proprietário" (T-021 e2e, T-022 interface)

Decisão do Lucas em 01/12/2026 (ECONOMIA-02): a economia entra na jornada como uma etapa nova, a cena S6 do roteiro, entre a Continuidade e a Conclusão. Esta parte complementa a [API-JORNADA](API-JORNADA.md) (v2 com v2.1 e v2.2) e a [API-EVIDENCIAS](API-EVIDENCIAS.md) (v2.3), que continuam valendo salvo o que está dito aqui. Fontes adicionais: docs/roteiro-v2.md §4.1 (S6), §11, §14, §18 e §20.1 item 11.

### Etapas

A jornada passa a ter oito etapas. A tabela de etapas da API-JORNADA fica assim nas duas últimas linhas (as seis primeiras não mudam):

| Etapa | Título da tela (h1) | Eventos | Assuntos em destaque | Destaque no palco |
| --- | --- | --- | --- | --- |
| 7 A conta | A conta para o proprietário | nenhum | a comparação de custos do caso | campus inteiro |
| 8 Conclusão | O que a Pactum entrega | nenhum | resumo dos quatro assuntos | campus inteiro |

Consequências, que substituem o texto correspondente da API-JORNADA e da API-EVIDENCIAS:

- **Progresso:** oito itens; o novo, entre "Continuidade" e "Conclusão", se chama "A conta". Mesmas regras de visitados, atual e futuros.
- **Cabeçalho:** a etapa 7 não tem "Posição", como as etapas 1 e 8.
- **Controles:** em E14, "Avançar história" leva à etapa 7. Na etapa 7: "Ir para a conclusão" (primário, leva à etapa 8), "Voltar" (leva a E14) e "Reiniciar caso". Etapa 8: "Reiniciar caso" (primário), como hoje.
- **URL:** etapa 7 é `?v=2.0&tela=conta`; etapa 8 continua `?v=2.0&tela=conclusao`. Avançar e voltar fazem `pushState`; `popstate` relê a URL.
- **Teclado:** ArrowRight faz a ação primária (exceto na etapa 8); ArrowLeft volta um passo (da 8 para a 7, da 7 para E14); Home volta à etapa 1. Mesmas exclusões (modificadores, campos editáveis, diálogo aberto).
- **Região viva:** ao chegar à etapa 7, anuncia "A conta para o proprietário. <fala>".
- **Evidências:** a etapa 7 tem a seção "Evidências deste passo" com um só item, o D18, com o mesmo botão, texto ("Disponível desde <instante>" do manifesto) e visor da API-EVIDENCIAS. As etapas 1 e 8 continuam sem a lista.
- **Retrato:** a pose da etapa 7 é `analisando`. A Conclusão continua `apresentando`.

### Fala da analista (etapa 7)

> Falta a pergunta de quem paga. Neste cenário hipotético, acompanhar o acordo sem a Pactum custa US$ 250 mil por ano. Com a Pactum, são US$ 120 mil de assinatura e US$ 50 mil de custos que o proprietário mantém, mais US$ 60 mil de implantação no primeiro ano. Em três anos, US$ 570 mil contra US$ 750 mil: US$ 60 mil por ano de economia equivalente, sem desconto financeiro. Se a alternativa custar US$ 190 mil, empata; a Pactum não faz sentido para todo acordo.

A fala da Conclusão não muda.

### Conteúdo da etapa 7

Na coluna da direita, no lugar de acontecimento e assuntos, na ordem do DOM abaixo, depois do guia. Todo número vem de `economiaDoCaso()` (`src/dominio/economia.ts`) e, nas premissas, dos `parametros` do cenário `base` de `cenariosEconomia` (`src/gerado/economia.ts`). A interface não soma, divide nem arredonda: só formata.

Formatos: dinheiro no formato do contrato v1 (`Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 1 })` sobre centavos ÷ 100, por exemplo "US$ 194,1 mil"); diferenças com o mesmo formato e `signDisplay: 'exceptZero'` ("+US$ 60 mil", "-US$ 60 mil", "US$ 0"); percentual com `Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 1 })` ("24%").

1. **Selo de hipótese:** `section` com nome "Hipótese do caso", com o selo visível "Hipótese do caso" (texto e ícone, nunca só cor) e o texto "Custos ilustrativos de escopo equivalente, em USD constantes de 2026. Sem cotação, estudo de tempos nem ganho medido."
2. **Destaque:** "<diferença equivalente> por ano de economia equivalente neste cenário de três anos" e, abaixo, "<percentual> do custo alternativo · sem desconto financeiro". No caso: "US$ 60 mil por ano de economia equivalente neste cenário de três anos" e "24% do custo alternativo · sem desconto financeiro".
3. **Tabela** com legenda (`caption`) "Comparação em três anos". Colunas: célula vazia, "Ano 1", "Ano 2", "Ano 3", "Três anos". Linhas, com cabeçalho de linha (`th scope="row"`):
   - "Alternativa equivalente": `anos[i].alternativaCentavos` e `totalAlternativaCentavos`. No caso: US$ 250 mil, US$ 250 mil, US$ 250 mil, US$ 750 mil.
   - "Com Pactum, inclusive implantação": `anos[i].comPactumCentavos` e `totalComPactumCentavos`. No caso: US$ 230 mil, US$ 170 mil, US$ 170 mil, US$ 570 mil.
   - "Diferença a favor da Pactum", com sinal: `anos[i].diferencaCentavos` e `diferencaTotalCentavos`. No caso: +US$ 20 mil, +US$ 80 mil, +US$ 80 mil, +US$ 180 mil.
4. **Premissas:** lista com nome "Premissas do cenário": "Implantação: US$ 60 mil, uma vez"; "Assinatura: US$ 120 mil por ano"; "Custos que o proprietário mantém: US$ 50 mil por ano, nos dois caminhos"; "Alternativa sem a Pactum: US$ 250 mil por ano".
5. **Economia recorrente:** "Depois da implantação, a economia recorrente é de US$ 80 mil por ano. É outra medida: não se soma ao equivalente." (`economiaRecorrenteAnualCentavos`).
6. **Sensibilidades sob demanda:** botão "Ver sensibilidades", que abre um diálogo modal (Base UI Dialog, como o visor) com título "Sensibilidades do cenário".
   - Texto: "Valores anuais equivalentes, em USD constantes de 2026. Cada linha muda só o que está indicado em relação à base; a última combina mudanças."
   - Tabela com legenda "Dez cenários" e colunas "Cenário", "Com Pactum", "Alternativa", "Diferença a favor da Pactum" (com sinal), uma linha por item de `economiaDoCaso().sensibilidades`, na ordem, com `equivalenteAnualComPactumCentavos`, a alternativa anual (`anos[0].alternativaCentavos`, igual em todos os anos) e `diferencaEquivalenteAnualCentavos`. Rótulos por `id`:

     | id | Rótulo | Com Pactum | Alternativa | Diferença |
     | --- | --- | --- | --- | --- |
     | base | Base: implantação US$ 60 mil, assinatura US$ 120 mil, retidos US$ 50 mil, 3 anos | US$ 190 mil | US$ 250 mil | +US$ 60 mil |
     | alternativa190 | Alternativa de US$ 190 mil | US$ 190 mil | US$ 190 mil | US$ 0 |
     | alternativa130 | Alternativa de US$ 130 mil | US$ 190 mil | US$ 130 mil | -US$ 60 mil |
     | retidos80 | Retidos de US$ 80 mil | US$ 220 mil | US$ 250 mil | +US$ 30 mil |
     | implantacao120 | Implantação de US$ 120 mil | US$ 210 mil | US$ 250 mil | +US$ 40 mil |
     | dois_anos | Horizonte de 2 anos | US$ 200 mil | US$ 250 mil | +US$ 50 mil |
     | desconto10 | Desconto de 10% a.a. | US$ 194,1 mil | US$ 250 mil | +US$ 55,9 mil |
     | extra30 | Extraordinários de US$ 30 mil por ano | US$ 220 mil | US$ 250 mil | +US$ 30 mil |
     | preco150_retidos70 | Assinatura de US$ 150 mil e retidos de US$ 70 mil | US$ 240 mil | US$ 250 mil | +US$ 10 mil |
     | conjunto_desfavoravel | Conjunto: retidos US$ 80 mil, implantação US$ 120 mil, alternativa US$ 220 mil | US$ 240 mil | US$ 220 mil | -US$ 20 mil |

   - Abaixo da tabela: "No desconto, a implantação entra no início e os custos no fim de cada ano, com taxa real ilustrativa de 10% a.a.; não é taxa validada de financiamento." e "Com alternativa de US$ 190 mil há empate; abaixo disso, a Pactum custa mais. A Pactum não faz sentido para todo acordo."
   - Botão "Fechar sensibilidades"; Escape fecha; o foco volta ao botão "Ver sensibilidades"; foco contido; com o diálogo aberto, as teclas da jornada não navegam; qualquer troca de passo fecha o diálogo. Se a tabela não couber, ela rola numa região rotulada "Tabela de sensibilidades".
7. **Evidências deste passo:** o D18, como descrito acima.

Não aparece na tela a conta da própria Pactum (custo direto, contribuição): o roteiro §11 manda não anunciar margem. Ela continua no texto do D18, que o visor mostra inteiro.

### Visual, acessibilidade e vazamento

- Sem rolagem do documento nos três tamanhos; se a coluna da direita não couber, a rolagem fica contida numa região rotulada "Conta do cenário".
- Tabelas com `caption` e cabeçalhos de linha e coluna; números alinhados à direita com algarismos tabulares; tokens do kit; foco visível, alvos de 44 px, axe sem violação séria ou crítica na etapa e com o diálogo aberto; nada de animação contínua; `prefers-reduced-motion` respeitado.
- A fala, os valores e os rótulos da etapa 7 não aparecem em nenhum passo anterior (corpo, atributos `aria-label`/`alt`/`title`, região viva). A etapa 7 não mostra estado de evento nem valores de E00 a E14.
